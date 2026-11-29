// main.js — the game itself: state machine, loop, test/restore, scoring.
// One job: own the loop and the rules that connect every other module.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function snapshotWorld(builder) {
  const idx = new Map();
  builder.world.points.forEach((p, i) => idx.set(p, i));
  return {
    points: builder.world.points.map((p) => ({ x: p.x, y: p.y, px: p.px, py: p.py, inv: p.inv, kind: p.kind, r: p.r })),
    beams: builder.world.beams.map((b) => ({ ai: idx.get(b.a), bi: idx.get(b.b), partId: b.part.id, broken: b.broken })),
  };
}
function restoreWorld(builder, snap) {
  const world = makeWorld();
  const pts = snap.points.map((s) => {
    const p = makePoint(s.x, s.y, s.inv, s.kind);
    p.px = s.px; p.py = s.py; p.r = s.r;
    return p;
  });
  world.points = pts;
  world.beams = snap.beams
    .filter((s) => !s.broken)
    .map((s) => makeBeam(pts[s.ai], pts[s.bi], partById(s.partId)));
  builder.world = world;
  builder.particles = makeParticles();
}

function makeGame() {
  const run = makeRunState();
  const contract = contractById(1);
  const game = {
    state: 'title',
    run: run,
    contract: contract,
    builder: makeBuilder(contract),
    rng: makeRng(7),
    status: 'PICK A PART — DRAG BEAMS BETWEEN RIVETS',
    frame: 0,
    muted: false,
    draftCards: [],
    breakdown: null,
    lastSnapFrame: -999,
    banner: null,
    snapshot: null,
    shotAt: 0,
    titleDemo: false,
  };
  return game;
}

const game = makeGame();

game.startGame = function () {
  audio.startHum();
  // Fresh yard: the title attract-mode demo bridge must not carry over.
  game.builder = makeBuilder(game.contract);
  game.titleDemo = false;
  game.state = 'build';
  game.status = 'CONTRACT 1 — SPAN THE GAP. BUILD, THEN SPACE TO TEST.';
};
game.toggleTest = function () {
  if (game.state === 'build') {
    if (game.builder.built === 0) { game.status = 'BUILD SOMETHING FIRST!'; return; }
    game.snapshot = snapshotWorld(game.builder);
    setupStageTest(game.builder, game.contract, game.run, game.rng);
    game.run.testRunning = true;
    game.run.testResult = null;
    game.run.holdTimer = 0;
    game.state = 'test';
    game.status = 'TEST RUNNING — WATCH THE STRAIN';
    audio.rumble();
  } else if (game.state === 'test') {
    game.run.testRunning = false;
    restoreWorld(game.builder, game.snapshot);
    game.state = 'build';
    game.status = 'BACK TO THE DRAWING BOARD';
  }
};
game.stagePass = function () {
  const breakdown = scoreStage(game.contract, game.builder, game.run, game.run.holdTimer / 60);
  game.breakdown = breakdown;
  game.run.score += breakdown.total;
  game.run.passed++;
  game.run.rank = rankForScore(game.run.score);
  game.run.testRunning = false;
  audio.chime();
  if (game.run.stage >= 7) {
    game.state = 'summary';
    return;
  }
  game.draftCards = dealDraftCards(game.rng, game.run.upgradesTaken);
  game.state = 'draft';
};
game.stageFail = function (reason) {
  game.run.testRunning = false;
  game.run.failed++;
  audio.fail();
  game.failReason = reason || 'THE STRUCTURE GAVE WAY';
  game.state = 'gameover';
};
game.retryStage = function () {
  const contract = game.contract;
  game.builder = makeBuilder(contract);
  game.state = 'build';
  game.status = 'RETRY — ' + contract.name + '. THE YARD REMEMBERS NOTHING.';
};
game.nextStage = function () {
  if (game.state === 'summary') {
    // New run after the final summary.
    const fresh = makeGame();
    game.run = fresh.run;
    game.contract = fresh.contract;
    game.builder = fresh.builder;
    game.titleDemo = false;
    game.state = 'title';
    return;
  }
};
game.pickDraft = function (i) {
  const card = game.draftCards[i];
  if (!card) return;
  applyUpgrade(card, game.run);
  game.run.stage++;
  game.contract = contractById(game.run.stage);
  game.builder = makeBuilder(game.contract);
  game.state = 'build';
  game.status = card.name + ' FITTED — CONTRACT ' + game.run.stage + ': ' + game.contract.name;
  audio.chime();
};
game.pickDraftAt = function (x, y) {
  for (let i = 0; i < 3; i++) {
    const cx = 250 + i * 270;
    if (x >= cx && x <= cx + 240 && y >= 190 && y <= 490) { game.pickDraft(i); return; }
  }
};
game.pickToolbarAt = function (x) {
  let px = 12;
  for (const part of PARTS) {
    if (x >= px && x <= px + 118) {
      game.builder.selectedPart = part.id;
      game.builder.beamStart = null;
      game.status = part.name + ' SELECTED — ' + part.desc;
      return;
    }
    px += 126;
  }
};

function updateTest() {
  const run = game.run;
  run.testTime++;
  updateHazards(game.builder, game.contract, run, game.rng, audio);
  const events = stepPhysics(game.builder.world, game.contract.piers, 1);
  if (events.length > 0) {
    game.lastSnapFrame = game.frame;
    applySnapEvents(game.builder.particles, events, game.rng, audio);
  }
  // Giant event banner once the collapse is under way — the focal moment
  // the cover screenshot is built around.
  const snapped = game.builder.world.beams.filter((b) => b.broken).length;
  if (snapped >= 3 && (!game.banner || game.banner.text !== snapped + ' SNAPPED!')) {
    game.banner = { text: snapped + ' SNAPPED!', sub: 'THE MIDDLE GIVES WAY', color: '#E5484D', until: game.frame + 150 };
  }
  updateParticles(game.builder.particles);
  // Strain creak warning before anything snaps.
  const strain = worldMaxStrain(game.builder.world);
  if (strain > 0.07 && game.frame % 90 === 0) audio.creak();
  const verdict = checkContract(game.contract, game.builder.world, run, game.builder);
  if (verdict === 'pass') {
    run.holdTimer++;
    const need = game.contract.holdSeconds * 60;
    if (run.holdTimer >= need) game.stagePass();
  } else if (verdict === 'fail') {
    const reason = game.contract.need === 'survive'
      ? 'THE FLAG FELL — THE CREW WINS THIS ROUND'
      : game.contract.need === 'height'
        ? 'THE BELL HIT THE YARD FLOOR'
        : 'THE LOAD HIT THE YARD FLOOR';
    game.stageFail(reason);
  } else {
    run.holdTimer = Math.max(0, run.holdTimer - 2);
    if (game.builder.built > 0 && !worldStanding(game.builder.world) && run.testTime > 60) {
      game.stageFail('TOTAL COLLAPSE — NOTHING LEFT STANDING');
    }
    if (run.testTime > 1500) game.stageFail('TIME — THE CONTRACT LAPSED');
  }
}

function render() {
  const t = game.frame;
  ctx.save();
  if (game.builder.world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * 6 * game.builder.world.shake, (Math.random() - 0.5) * 6 * game.builder.world.shake);
  }
  drawWorld(ctx, game.builder, game.contract.piers, t);
  ctx.restore();
  drawTopBar(ctx, game.contract, game.run, game.state);
  if (game.state === 'title') {
    drawTitle(ctx, game.run, t);
  } else {
    drawLedger(ctx, game.builder, game.run);
    drawContracts(ctx, game.contract, game.run, game.builder.world);
    drawToolbar(ctx, game.builder);
    // Status ticker above the toolbar.
    ctx.fillStyle = '#F6F2E9';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('▶ ' + game.status, 12, 640);
    // Beam-drag preview.
    if (game.state === 'build' && game.builder.beamStart) {
      const a = game.builder.beamStart;
      const h = game.builder.hover;
      ctx.strokeStyle = 'rgba(232,163,61,0.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(snapGrid(h.x), snapGrid(h.y)); ctx.stroke();
      ctx.setLineDash([]);
    }
    if (game.state === 'test' && game.contract.hazard === 'boss') {
      ctx.fillStyle = '#F6F2E9';
      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(bossPhaseName(game.run.bossPhase), 640, 92);
      ctx.textAlign = 'left';
    }
    if (game.banner && t < game.banner.until) {
      drawBanner(ctx, game.banner.text, game.banner.sub, game.banner.color);
    }
    if (game.state === 'draft') {
      ctx.fillStyle = '#F6F2E9';
      ctx.font = 'bold 15px monospace';
      ctx.textAlign = 'center';
      if (game.breakdown) ctx.fillText('STAGE CLEARED — +' + game.breakdown.total + '  ·  RUN TOTAL ' + game.run.score, 640, 164);
      ctx.textAlign = 'left';
      drawDraft(ctx, game.draftCards, game.run);
    }
    if (game.state === 'summary') drawSummary(ctx, game.run, game.breakdown);
    if (game.state === 'gameover') {
      ctx.fillStyle = 'rgba(26,34,52,0.72)';
      ctx.fillRect(0, 0, 1280, 720);
      drawBanner(ctx, 'CONTRACT FAILED', game.failReason + ' — PRESS ENTER TO RETRY', '#E5484D');
    }
  }
}

function loop() {
  game.frame++;
  if (game.state === 'test' && game.run.testRunning) updateTest();
  if (game.state === 'title') {
    // Attract mode: the demo bridge sways in the wind behind the title.
    if (!game.titleDemo) {
      buildDemoBridge(game);
      game.titleDemo = true;
    }
    game.builder.world.wind = Math.sin(game.frame * 0.02) * 0.25;
    stepPhysics(game.builder.world, game.contract.piers, 1);
    updateParticles(game.builder.particles);
    if (game.builder.world.beams.filter((b) => !b.broken).length < 4) {
      game.builder = makeBuilder(contractById(1));
      game.titleDemo = false;
    }
  }
  render();
  if (game.shotAt > 0 && game.frame >= game.shotAt && !window.__shotReady) {
    window.__shotReady = true;
  }
  if (game.coverArmed && !window.__shotReady) {
    const snapped = game.builder.world.beams.filter((b) => b.broken).length;
    if ((snapped >= 3 && game.state === 'test') || game.frame >= 110) {
      window.__shotReady = true;
    }
  }
  requestAnimationFrame(loop);
}

attachInput(canvas, game);
const params = shotParams();
if (params.shot) applyShot(game, params.shot, params.seed);
requestAnimationFrame(loop);
