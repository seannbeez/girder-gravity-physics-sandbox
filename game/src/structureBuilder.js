// structureBuilder.js — build mode: grid snap, part placement, the coupled
// ledger (steel / rivets / steam), delete and rebuild.
// One job: turn mouse + keys into a structure the engine can simulate.
const GRID = 20;
function snapGrid(v) { return Math.round(v / GRID) * GRID; }

function makeBuilder(stage) {
  return {
    stage: stage,
    ledger: { steel: stage.budget.steel + UPGRADE_STATE.steelBonus, rivets: stage.budget.rivets, steam: stage.budget.steam },
    spent: { steel: 0, rivets: 0, steam: 0 },
    selectedPart: 'beamSteel',
    beamStart: null,      // first endpoint while dragging a beam
    hover: { x: 0, y: 0 },
    world: makeWorld(),
    particles: makeParticles(),
    built: 0,             // parts placed this stage
  };
}
function ledgerLeft(builder) {
  return {
    steel: builder.ledger.steel - builder.spent.steel,
    rivets: builder.ledger.rivets - builder.spent.rivets,
    steam: builder.ledger.steam - builder.spent.steam,
  };
}
function canAfford(builder, part) {
  const cost = partCost(part);
  const left = ledgerLeft(builder);
  return left.steel >= cost.steel && left.rivets >= cost.rivets && left.steam >= cost.steam;
}
function chargeBuilder(builder, part) {
  const cost = partCost(part);
  builder.spent.steel += cost.steel;
  builder.spent.rivets += cost.rivets;
  builder.spent.steam += cost.steam;
  builder.built++;
}
function refundBuilder(builder, part) {
  const cost = partCost(part);
  builder.spent.steel = Math.max(0, builder.spent.steel - cost.steel);
  builder.spent.rivets = Math.max(0, builder.spent.rivets - cost.rivets);
  builder.spent.steam = Math.max(0, builder.spent.steam - cost.steam);
  builder.built = Math.max(0, builder.built - 1);
}
function findPointNear(world, x, y, radius) {
  let best = null, bestD = radius;
  for (const p of world.points) {
    if (p.kind === 'crate' || p.kind === 'ball' || p.kind === 'anchor') continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}
function placeNode(builder, x, y, kind, invMass) {
  const p = addPoint(builder.world, snapGrid(x), snapGrid(y), invMass, kind);
  // Anchor rule: a node set on the floor or on a pier top is pinned to the
  // yard — that is how a bridge meets its piers and a tower meets the ground.
  if (p.y >= GROUND_Y - 24) p.inv = 0;
  const piers = (builder.stage && builder.stage.piers) || [];
  for (const pier of piers) {
    if (p.x >= pier.x - 6 && p.x <= pier.x + pier.w + 6 && p.y >= pier.y - 6 && p.y <= pier.y + 10) {
      p.inv = 0;
    }
  }
  return p;
}
// Place one part at the cursor. Beams need two clicks (drag start -> end).
// Returns a short status string for the HUD ticker.
function buildClick(builder, x, y, audio) {
  const part = partById(builder.selectedPart);
  if (!part) return 'NO PART';
  const sx = snapGrid(x), sy = snapGrid(y);
  if (sy > GROUND_Y && part.kind !== 'wheel') return 'TOO LOW';
  if (part.kind === 'beam' || part.kind === 'cable' || part.kind === 'piston') {
    if (!builder.beamStart) {
      builder.beamStart = findPointNear(builder.world, sx, sy, 26) || placeNode(builder, sx, sy, 'node', 1);
      if (audio) audio.tick();
      return 'ANCHOR SET — DRAG TO SPAN';
    }
    const a = builder.beamStart;
    const b = findPointNear(builder.world, sx, sy, 26) || placeNode(builder, sx, sy, 'node', 1);
    builder.beamStart = null;
    if (a === b) return 'TOO SHORT';
    if (!canAfford(builder, part)) return 'NOT ENOUGH ' + (ledgerLeft(builder).steel < partCost(part).steel ? 'STEEL' : 'RIVETS');
    chargeBuilder(builder, part);
    addBeam(builder.world, a, b, part);
    if (audio) audio.clank();
    return part.name + ' PLACED';
  }
  // Single-point parts.
  if (!canAfford(builder, part)) return 'NOT ENOUGH ' + (ledgerLeft(builder).steam < partCost(part).steam ? 'STEAM' : 'STEEL');
  chargeBuilder(builder, part);
  if (part.kind === 'joint') {
    placeNode(builder, sx, sy, 'node', 1);
  } else if (part.kind === 'wheel') {
    const w = addPoint(builder.world, sx, Math.min(sy, GROUND_Y - 14), 1 / 3, 'wheel');
    w.r = 14;
    // Axle: a short stiff beam to the nearest node above, if any.
    const above = findPointNear(builder.world, sx, sy - 30, 60);
    if (above && above !== w) addBeam(builder.world, above, w, partById('beamSteel'));
  } else if (part.kind === 'balloon') {
    const bal = addPoint(builder.world, sx, sy - 46, 1 / 2, 'balloon');
    bal.r = 18;
    const below = findPointNear(builder.world, sx, sy, 30) || placeNode(builder, sx, sy, 'node', 1);
    addBeam(builder.world, below, bal, partById('cable'));
  } else if (part.kind === 'rocket') {
    const r = addPoint(builder.world, sx, sy, 1 / 2, 'rocket');
    r.r = 9;
    const host = findPointNear(builder.world, sx, sy, 26) || placeNode(builder, sx, sy, 'node', 1);
    if (host !== r) addBeam(builder.world, host, r, partById('beamSteel'));
  } else if (part.kind === 'weight') {
    const w = addPoint(builder.world, sx, sy, 1 / 6, 'weight');
    w.r = 12;
    const host = findPointNear(builder.world, sx, sy, 30);
    if (host && host !== w) addBeam(builder.world, host, w, partById('beamSteel'));
  }
  if (audio) audio.clank();
  return part.name + ' PLACED';
}
function deleteNear(builder, x, y) {
  const world = builder.world;
  // Prefer beams first (nearest segment), then points.
  let bestBeam = null, bestD = 22;
  for (const b of world.beams) {
    if (b.broken) continue;
    const mx = (b.a.x + b.b.x) / 2, my = (b.a.y + b.b.y) / 2;
    const d = Math.hypot(mx - x, my - y);
    if (d < bestD) { bestD = d; bestBeam = b; }
  }
  if (bestBeam) {
    bestBeam.broken = true;
    refundBuilder(builder, bestBeam.part);
    world.beams = world.beams.filter((b) => b !== bestBeam);
    return 'REMOVED ' + bestBeam.part.name;
  }
  const p = findPointNear(world, x, y, 22);
  if (p) {
    world.beams = world.beams.filter((b) => {
      if (b.a === p || b.b === p) { refundBuilder(builder, b.part); return false; }
      return true;
    });
    world.points = world.points.filter((q) => q !== p);
    return 'REMOVED NODE';
  }
  return '';
}
function clearBuild(builder) {
  builder.world = makeWorld();
  builder.spent = { steel: 0, rivets: 0, steam: 0 };
  builder.built = 0;
  builder.beamStart = null;
}
