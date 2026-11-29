// input.js — mouse + keyboard: build, delete, test, draft picks, menus.
// One job: translate raw events into game actions, nothing else.
function attachInput(canvas, game) {
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }
  canvas.addEventListener('mousedown', (e) => {
    const p = pos(e);
    if (game.state === 'title') { game.startGame(); return; }
    if (game.state === 'draft') { game.pickDraftAt(p.x, p.y); return; }
    if (game.state === 'summary') { game.nextStage(); return; }
    if (game.state !== 'build') return;
    if (p.y > 648) { game.pickToolbarAt(p.x); return; }
    if (e.button === 2) { game.status = deleteNear(game.builder, p.x, p.y) || game.status; return; }
    game.status = buildClick(game.builder, p.x, p.y, audio);
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    game.builder.hover = p;
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'm') { game.muted = audio.toggleMute(); return; }
    if (game.state === 'title' && (k === 'enter' || k === ' ')) { game.startGame(); return; }
    if (game.state === 'draft' && (k === '1' || k === '2' || k === '3')) {
      game.pickDraft(Number(k) - 1);
      return;
    }
    if (game.state === 'summary' && k === 'enter') { game.nextStage(); return; }
    if (game.state === 'gameover' && k === 'enter') { game.retryStage(); return; }
    if (game.state === 'build' || game.state === 'test') {
      if (k === ' ') { e.preventDefault(); game.toggleTest(); return; }
      if (k === 'r') { clearBuild(game.builder); game.status = 'YARD CLEARED — REBUILD'; return; }
      if (k === 'x') {
        const h = game.builder.hover;
        game.status = deleteNear(game.builder, h.x, h.y) || game.status;
        return;
      }
      const part = PARTS.find((pt) => pt.key === k);
      if (part) { game.builder.selectedPart = part.id; game.status = part.name + ' SELECTED'; }
    }
  });
}
