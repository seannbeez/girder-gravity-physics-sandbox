// shots.js — deterministic screenshot scenes (?shot=cover|title|draft|summary).
// One job: put the real game into the exact moment each screenshot needs,
// then raise window.__shotReady when the frame is ready to capture.
// These are real renders of the game's own code, never composited images.
function shotParams() {
  const q = new URLSearchParams(window.location.search);
  return { shot: q.get('shot') || '', seed: Number(q.get('seed') || 7) };
}
function buildDemoBridge(game) {
  // A deliberately lean timber bridge: triangulated at the ends, flat and
  // weak in the middle — it holds for a breath, then snaps under the load.
  const b = game.builder;
  const w = b.world;
  const nodes = {};
  function node(x, y, inv) {
    const key = x + ',' + y;
    if (!nodes[key]) nodes[key] = addPoint(w, x, y, inv === undefined ? 1 : inv, 'node');
    return nodes[key];
  }
  function beam(x1, y1, x2, y2, partId) {
    addBeam(w, node(x1, y1), node(x2, y2), partById(partId));
    b.built++;
  }
  // Piers are anchors: pin the end nodes to the world.
  node(380, 520, 0); node(900, 520, 0);
  node(440, 520, 0); node(840, 520, 0);
  // Deck.
  beam(380, 520, 500, 520, 'beamSteel');
  beam(500, 520, 640, 520, 'beamWood');
  beam(640, 520, 780, 520, 'beamWood');
  beam(780, 520, 900, 520, 'beamSteel');
  // Triangles at both ends (strong) — middle left flat (weak).
  beam(380, 520, 500, 460, 'beamSteel');
  beam(500, 460, 500, 520, 'beamSteel');
  beam(500, 460, 640, 520, 'beamWood');
  beam(900, 520, 780, 460, 'beamSteel');
  beam(780, 460, 780, 520, 'beamSteel');
  beam(780, 460, 640, 520, 'beamWood');
  beam(500, 460, 640, 460, 'beamWood');
  beam(640, 460, 780, 460, 'beamWood');
  beam(640, 460, 640, 520, 'beamWood');
  b.spent.steel = 96; b.spent.rivets = 9; b.spent.steam = 0;
}
function buildDemoTower(game, dx) {
  // A tall cross-braced tower, wide base to narrow crown — the second
  // structure type, so the screenshots prove depth beyond the bridge.
  // Steel low, timber high; it stands on its own in the attract loop.
  // dx shifts it sideways so it stays visible beside the centred panels.
  dx = dx || 0;
  const b = game.builder;
  const w = b.world;
  const nodes = {};
  function node(x, y, inv) {
    const key = (x + dx) + ',' + y;
    if (!nodes[key]) nodes[key] = addPoint(w, x + dx, y, inv === undefined ? 1 : inv, 'node');
    return nodes[key];
  }
  let steel = 0, rivets = 0;
  function beam(x1, y1, x2, y2, partId) {
    const p = partById(partId);
    addBeam(w, node(x1, y1), node(x2, y2), p);
    b.built++;
    steel += p.steel; rivets += p.rivets;
  }
  node(560, 600, 0); node(720, 600, 0); // pinned feet
  // Storey 0 — steel.
  beam(560, 600, 580, 500, 'beamSteel'); beam(720, 600, 700, 500, 'beamSteel');
  beam(580, 500, 700, 500, 'beamSteel');
  beam(560, 600, 700, 500, 'beamSteel'); beam(720, 600, 580, 500, 'beamSteel');
  // Storey 1 — steel.
  beam(580, 500, 600, 400, 'beamSteel'); beam(700, 500, 680, 400, 'beamSteel');
  beam(600, 400, 680, 400, 'beamSteel');
  beam(580, 500, 680, 400, 'beamSteel'); beam(700, 500, 600, 400, 'beamSteel');
  // Storey 2 — timber.
  beam(600, 400, 620, 300, 'beamWood'); beam(680, 400, 660, 300, 'beamWood');
  beam(620, 300, 660, 300, 'beamWood');
  beam(600, 400, 660, 300, 'beamWood'); beam(680, 400, 620, 300, 'beamWood');
  // Crown.
  beam(620, 300, 640, 200, 'beamWood'); beam(660, 300, 640, 200, 'beamWood');
  b.spent.steel = steel; b.spent.rivets = rivets; b.spent.steam = 0;
}
function buildDemoCantilever(game) {
  // A cantilever reaching past the pier edge, crate at the tip, ballast
  // counterweight on the tail — the third distinct structure type.
  const b = game.builder;
  const w = b.world;
  const nodes = {};
  function node(x, y, inv) {
    const key = x + ',' + y;
    if (!nodes[key]) nodes[key] = addPoint(w, x, y, inv === undefined ? 1 : inv, 'node');
    return nodes[key];
  }
  function beam(x1, y1, x2, y2, partId) {
    addBeam(w, node(x1, y1), node(x2, y2), partById(partId));
    b.built++;
  }
  node(300, 520, 0); node(380, 520, 0); // pier top, pinned
  // Long reach: the deck runs past the right edge of the draft cards so
  // the tip and its crate stay visible beside the modal.
  beam(380, 520, 560, 500, 'beamSteel');
  beam(560, 500, 740, 480, 'beamSteel');
  beam(740, 480, 920, 465, 'beamSteel');
  beam(920, 465, 1100, 450, 'beamSteel');
  beam(300, 520, 560, 500, 'beamSteel'); // support diagonal
  beam(300, 520, 740, 480, 'beamSteel'); // second diagonal
  beam(380, 520, 260, 500, 'beamSteel'); // counterweight tail
  addPoint(w, 260, 500, 1, 'weight'); // ballast on the tail
  addCrate(w, 1080, 425, 8); // the load, resting on the tip
  b.spent.steel = 70; b.spent.rivets = 7; b.spent.steam = 0;
}
function applyShot(game, shot, seed) {
  const rng = makeRng(seed);
  game.rng = rng;
  if (shot === 'cover') {
    // Stage 1, bridge mid-collapse under three crates (the third is a
    // 14t overload so the weak timber middle snaps on schedule).
    game.state = 'build';
    buildDemoBridge(game);
    game.toggleTest();
    addCrate(game.builder.world, 640, 60, 14);
    // Event-driven capture (see main.js loop): the frame when the third
    // beam snaps, while the crates are still above the floor.
    game.shotAt = 0;
    game.coverArmed = true;
    return;
  }
  if (shot === 'title') {
    game.state = 'title';
    buildDemoTower(game, 330); // right of the centred How-To panel
    game.contract = contractById(2); // top bar matches the tower backdrop
    game.run.stage = 2; // stage counter must agree with the contract
    game.titleDemo = true;
    game.shotAt = 40;
    return;
  }
  if (shot === 'draft') {
    // Draft after passing stage 3: the backdrop is the cantilever just
    // built, not the stage-1 bridge again.
    game.state = 'build';
    buildDemoCantilever(game);
    game.contract = contractById(3);
    // The builder starts life with stage 1's ledger; this is a stage-3
    // scene, so give it stage 3's budget before the draft opens.
    game.builder.ledger = { steel: 140, rivets: 14, steam: 0 };
    game.run.stage = 3;
    game.run.score = 1240;
    game.run.passed = 3;
    game.draftCards = dealDraftCards(rng, []);
    game.state = 'draft';
    game.shotAt = 10;
    return;
  }
  if (shot === 'summary') {
    game.state = 'build';
    buildDemoTower(game, -320); // left of the centred summary modal
    game.run.stage = 7;
    game.contract = contractById(7);
    // The builder starts life with stage 1's ledger; the summary is a
    // stage-7 scene, so give it stage 7's budget before scoring.
    game.builder.ledger = { steel: 260, rivets: 30, steam: 20 };
    game.run.passed = 7;
    game.run.upgradesTaken = ['alloy', 'boiler', 'silk', 'fuel'];
    // The breakdown is computed LIVE from the tower's real ledger, so the
    // numbers on screen reconcile with the ledger visible behind the modal.
    // Stage 1-6 totals are the earlier stages of this simulated run.
    game.run.stageScores = [420, 610, 580, 720, 690, 540];
    game.breakdown = scoreStage(game.contract, game.builder, game.run, game.contract.holdSeconds);
    game.run.score = game.run.stageScores.reduce((a, s) => a + s, 0) + game.breakdown.total;
    game.run.rank = rankForScore(game.run.score);
    game.state = 'summary';
    game.shotAt = 10;
    return;
  }
}
