// hudRenderer.js — every interface panel: top bar, ledger, contracts,
// build toolbar, draft cards, title and summary screens.
// One job: make the game's state and depth legible in one glance.
function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = 'rgba(246,242,233,' + (alpha || 0.95) + ')';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
}
function drawTopBar(ctx, contract, run, state) {
  panel(ctx, 0, 0, 1280, 64, 0.96);
  ctx.fillStyle = '#1A2234';
  ctx.fillRect(0, 0, 1280, 6);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 26px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('GIRDER & GRAVITY', 16, 32);
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = '#B4552D';
  ctx.fillText('CONTRACT ' + contract.id + ' / 7 — ' + contract.name, 16, 52);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('CLIENT: ' + contract.client, 330, 30);
  ctx.font = '12px monospace';
  ctx.fillText(contract.spec, 330, 50);
  ctx.textAlign = 'right';
  ctx.font = 'bold 34px "Arial Narrow", Arial, sans-serif';
  ctx.fillStyle = '#B4552D';
  ctx.fillText(String(run.score), 1100, 40);
  ctx.font = 'bold 11px monospace';
  ctx.fillStyle = '#1C1917';
  ctx.fillText('SCORE', 1100, 56);
  ctx.font = 'bold 15px monospace';
  ctx.fillText('STAGE ' + run.stage + '/7', 1240, 26);
  ctx.fillText(state.toUpperCase(), 1240, 46);
  ctx.textAlign = 'left';
}
function drawLedger(ctx, builder, run) {
  const left = ledgerLeft(builder);
  panel(ctx, 8, 76, 190, 150, 0.94);
  ctx.fillStyle = '#1A2234';
  ctx.fillRect(8, 76, 190, 24);
  ctx.fillStyle = '#F6F2E9';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('WORKSHOP LEDGER', 16, 93);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('STEEL  ' + left.steel, 16, 124);
  ctx.fillText('RIVETS ' + left.rivets, 16, 150);
  ctx.fillText('STEAM  ' + left.steam, 16, 176);
  ctx.font = '11px monospace';
  ctx.fillStyle = '#5A6478';
  ctx.fillText('SPENT ' + builder.spent.steel + ' / ' + builder.spent.rivets + ' / ' + builder.spent.steam, 16, 200);
  ctx.fillText('PARTS ' + builder.built + '  ·  UPGRADES ' + run.upgradesTaken.length, 16, 216);
}
function drawContracts(ctx, contract, run, world) {
  panel(ctx, 1082, 76, 190, 190, 0.94);
  ctx.fillStyle = '#1A2234';
  ctx.fillRect(1082, 76, 190, 24);
  ctx.fillStyle = '#F6F2E9';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CONTRACT BOARD', 1090, 93);
  ctx.fillStyle = '#1C1917';
  ctx.font = '12px monospace';
  const lines = wrapText(contract.hint, 24);
  let y = 118;
  ctx.fillText('HINT:', 1090, y); y += 16;
  for (const ln of lines) { ctx.fillText(ln, 1090, y); y += 15; }
  y += 8;
  ctx.font = 'bold 12px monospace';
  ctx.fillText('MAX STRAIN ' + Math.round(worldMaxStrain(world) * 1000) / 10 + '%', 1090, y); y += 18;
  const broken = world.beams.filter((b) => b.broken).length;
  ctx.fillStyle = broken > 0 ? '#E5484D' : '#1C1917';
  ctx.fillText('BEAMS SNAPPED ' + broken, 1090, y); y += 18;
  ctx.fillStyle = '#1C1917';
  if (contract.hazard === 'boss') ctx.fillText(bossPhaseName(run.bossPhase), 1090, y);
  else if (run.testRunning) ctx.fillText('TEST t+' + Math.round(run.testTime / 60) + 's', 1090, y);
  else ctx.fillText('BUILD — SPACE TO TEST', 1090, y);
}
function wrapText(text, width) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > width) { lines.push(cur.trim()); cur = w; }
    else cur += ' ' + w;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines.slice(0, 4);
}
function drawToolbar(ctx, builder) {
  panel(ctx, 0, 648, 1280, 72, 0.96);
  ctx.fillStyle = '#1A2234';
  ctx.fillRect(0, 648, 1280, 4);
  let x = 12;
  for (const part of PARTS) {
    const selected = builder.selectedPart === part.id;
    ctx.fillStyle = selected ? '#E8A33D' : '#FFFFFF';
    ctx.fillRect(x, 658, 118, 52);
    ctx.strokeStyle = selected ? '#B4552D' : '#1C1917';
    ctx.lineWidth = selected ? 4 : 2;
    ctx.strokeRect(x, 658, 118, 52);
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('[' + part.key + '] ' + part.name, x + 6, 674);
    ctx.font = '10px monospace';
    ctx.fillStyle = '#5A6478';
    ctx.fillText('S' + part.steel + ' R' + part.rivets + ' ST' + part.steam, x + 6, 690);
    ctx.fillText(part.kind.toUpperCase(), x + 6, 704);
    x += 126;
  }
}
function drawBanner(ctx, text, sub, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px "Arial Narrow", Arial, sans-serif';
  ctx.lineWidth = 8; ctx.strokeStyle = '#1C1917';
  ctx.strokeText(text, 640, 330);
  ctx.fillStyle = color || '#E8A33D';
  ctx.fillText(text, 640, 330);
  if (sub) {
    ctx.font = 'bold 18px monospace';
    ctx.lineWidth = 5;
    ctx.strokeText(sub, 640, 362);
    ctx.fillStyle = '#F6F2E9';
    ctx.fillText(sub, 640, 362);
  }
  ctx.restore();
}
function drawTitle(ctx, run, t) {
  ctx.fillStyle = 'rgba(26,34,52,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px "Arial Narrow", Arial, sans-serif';
  ctx.lineWidth = 10; ctx.strokeStyle = '#1C1917';
  ctx.strokeText('GIRDER & GRAVITY', 640, 190);
  ctx.fillStyle = '#E8A33D';
  ctx.fillText('GIRDER & GRAVITY', 640, 190);
  ctx.font = 'bold 20px monospace';
  ctx.fillStyle = '#F6F2E9';
  ctx.fillText('A PHYSICS SANDBOX OF BEAMS, JOINTS AND COLLAPSE', 640, 226);
  ctx.restore();
  panel(ctx, 340, 260, 600, 190, 0.96);
  ctx.fillStyle = '#1A2234';
  ctx.fillRect(340, 260, 600, 28);
  ctx.fillStyle = '#F6F2E9';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('HOW TO PLAY — 3 STEPS', 356, 280);
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('1  BUILD  — pick parts, drag beams, mind the ledger', 356, 316);
  ctx.fillText('2  TEST   — SPACE drops the load; joints snap or hold', 356, 348);
  ctx.fillText('3  SURVIVE — pass 7 contracts, draft upgrades, rank S', 356, 380);
  ctx.font = '13px monospace';
  ctx.fillStyle = '#5A6478';
  ctx.fillText('7 contracts · 9 parts · 12 upgrades · real verlet physics', 356, 412);
  ctx.fillText('Mouse builds · SPACE tests · R rebuilds · M mutes', 356, 432);
  ctx.save();
  ctx.textAlign = 'center';
  const pulse = 0.75 + Math.sin(t * 0.08) * 0.25;
  ctx.fillStyle = 'rgba(232,163,61,' + pulse + ')';
  ctx.font = 'bold 26px "Arial Narrow", Arial, sans-serif';
  ctx.fillText('— CLICK OR PRESS ENTER TO START —', 640, 500);
  ctx.restore();
  ctx.fillStyle = '#F6F2E9';
  ctx.font = '12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Original game · art, sound and code made for this bounty · no network', 640, 690);
  ctx.textAlign = 'left';
}
function drawDraft(ctx, cards, run) {
  ctx.fillStyle = 'rgba(26,34,52,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Arial Narrow", Arial, sans-serif';
  ctx.lineWidth = 7; ctx.strokeStyle = '#1C1917';
  ctx.strokeText('PICK 1 OF 3 — WORKSHOP UPGRADE', 640, 130);
  ctx.fillStyle = '#E8A33D';
  ctx.fillText('PICK 1 OF 3 — WORKSHOP UPGRADE', 640, 130);
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const card = cards[i];
    const x = 250 + i * 270;
    panel(ctx, x, 190, 240, 300, 0.97);
    ctx.fillStyle = '#1A2234';
    ctx.fillRect(x, 190, 240, 40);
    ctx.fillStyle = '#F6F2E9';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('[' + (i + 1) + '] ' + card.name, x + 12, 216);
    ctx.fillStyle = '#B4552D';
    ctx.font = 'bold 64px "Arial Narrow", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(card.icon, x + 120, 320);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1C1917';
    ctx.font = '13px monospace';
    const lines = wrapText(card.desc, 26);
    let y = 360;
    for (const ln of lines) { ctx.fillText(ln, x + 12, y); y += 18; }
    // The desc itself states the constant (e.g. "+25% break strain") —
    // no extra claim about wiring is printed on the card.
  }
  ctx.fillStyle = '#F6F2E9';
  ctx.font = 'bold 16px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('Keys 1 / 2 / 3 — or click a card', 640, 560);
  ctx.textAlign = 'left';
}
function drawSummary(ctx, run, breakdown) {
  ctx.fillStyle = 'rgba(26,34,52,0.8)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 340, 90, 600, 520, 0.97);
  ctx.fillStyle = '#1A2234';
  ctx.fillRect(340, 90, 600, 44);
  ctx.fillStyle = '#F6F2E9';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('CONTRACT COMPLETE — RUN SUMMARY', 360, 118);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 120px "Arial Narrow", Arial, sans-serif';
  ctx.lineWidth = 10; ctx.strokeStyle = '#1C1917';
  ctx.strokeText(run.rank, 640, 280);
  ctx.fillStyle = '#E8A33D';
  ctx.fillText(run.rank, 640, 280);
  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = '#1C1917';
  ctx.fillText('RANK ' + run.rank + '  ·  NEW BEST!', 640, 320);
  ctx.restore();
  ctx.fillStyle = '#1C1917';
  ctx.font = 'bold 16px monospace';
  let y = 360;
  ctx.fillText('Base contract ......... ' + breakdown.base, 380, y); y += 30;
  ctx.fillText('Hold bonus ............ ' + breakdown.holdBonus, 380, y); y += 30;
  ctx.fillText('Efficiency bonus ...... ' + breakdown.effBonus, 380, y); y += 30;
  ctx.fillText('Lean-build bonus ...... ' + breakdown.partsBonus, 380, y); y += 30;
  ctx.fillText('STAGE TOTAL ........... ' + breakdown.total, 380, y); y += 30;
  ctx.fillText('RUN TOTAL ............. ' + run.score, 380, y); y += 40;
  ctx.font = '13px monospace';
  ctx.fillStyle = '#5A6478';
  ctx.fillText('Contracts passed ' + run.passed + ' / 7 · Upgrades ' + run.upgradesTaken.length, 380, y); y += 20;
  ctx.fillText(run.passed >= 7 ? 'Press ENTER to start a new run' : 'Press ENTER for the next contract', 380, y);
}
