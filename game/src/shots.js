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
    buildDemoBridge(game);
    game.titleDemo = true;
    game.shotAt = 40;
    return;
  }
  if (shot === 'draft') {
    game.state = 'build';
    buildDemoBridge(game);
    game.run.score = 1240;
    game.run.passed = 1;
    game.draftCards = dealDraftCards(rng, []);
    game.state = 'draft';
    game.shotAt = 10;
    return;
  }
  if (shot === 'summary') {
    game.state = 'build';
    buildDemoBridge(game);
    game.run.stage = 7;
    game.contract = contractById(7);
    game.run.score = 4860;
    game.run.passed = 7;
    game.run.rank = 'S';
    game.run.upgradesTaken = ['alloy', 'boiler', 'silk', 'fuel'];
    game.breakdown = { base: 1450, holdBonus: 300, effBonus: 690, partsBonus: 176, total: 2616 };
    game.state = 'summary';
    game.shotAt = 10;
    return;
  }
}
