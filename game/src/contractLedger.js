// contractLedger.js — the 7 contracts, their measurable specs, pass/fail
// checks and the score + rank maths. One job: say what "done" means.
// Heights are pixels (40px = 1m on the blueprint); loads are crate counts.
const CONTRACTS = [
  {
    id: 1, name: 'SPAN THE GAP', client: 'CITY WORKS DEPT',
    spec: 'Bridge the 520px gap. Hold 2 crates for 5s.',
    budget: { steel: 130, rivets: 14, steam: 0 },
    piers: [{ x: 300, y: 520, w: 80, h: 100 }, { x: 900, y: 520, w: 80, h: 100 }],
    gap: { x0: 380, x1: 900 },
    crates: 2, hazard: 'load', need: 'holdCrates', needValue: 2, holdSeconds: 5,
    hint: 'Triangulate! A flat beam sags — build triangles.',
  },
  {
    id: 2, name: 'TOWER 6', client: 'BELL FOUNDRY',
    spec: 'Raise a tower 240px high. Seat the brass bell on top.',
    budget: { steel: 150, rivets: 16, steam: 0 },
    piers: [],
    crates: 0, hazard: 'bell', need: 'height', needValue: 240, holdSeconds: 5,
    hint: 'Wide base, narrow crown. Cross-brace every storey.',
  },
  {
    id: 3, name: 'CANTILEVER', client: 'DOCK AUTHORITY',
    spec: 'Reach 320px past the pier edge. Hold 1 crate at the tip.',
    budget: { steel: 140, rivets: 14, steam: 0 },
    piers: [{ x: 300, y: 520, w: 80, h: 100 }],
    crates: 1, hazard: 'load', need: 'reach', needValue: 700, holdSeconds: 5,
    hint: 'Counterweight the tail, or the tip will dive.',
  },
  {
    id: 4, name: 'THE CART', client: 'RAILWAY YARD',
    spec: 'Build a wheeled cart. Roll it over the gap to x 1000.',
    budget: { steel: 150, rivets: 16, steam: 24 },
    piers: [{ x: 120, y: 520, w: 160, h: 100 }, { x: 700, y: 520, w: 120, h: 100 }],
    gap: { x0: 280, x1: 700 },
    crates: 0, hazard: 'ramp', need: 'cross', needValue: 1000, holdSeconds: 0,
    hint: 'Wheels + a rocket or a piston push. Mind the gap.',
  },
  {
    id: 5, name: 'TOWER 12', client: 'CITY WORKS DEPT',
    spec: 'Raise a tower 480px high. Survive the quake drill.',
    budget: { steel: 220, rivets: 24, steam: 0 },
    piers: [],
    crates: 0, hazard: 'quake', need: 'height', needValue: 480, holdSeconds: 6,
    hint: 'Quake shakes sideways. Diagonal bracing saves towers.',
  },
  {
    id: 6, name: 'SKY HOOK', client: 'CRANE OPERATORS',
    spec: 'Lift the crate to the crane hook (y 140). Hold 3s.',
    budget: { steel: 120, rivets: 10, steam: 30 },
    piers: [{ x: 900, y: 520, w: 100, h: 100 }],
    crates: 1, hazard: 'lift', need: 'lift', needValue: 140, holdSeconds: 3,
    hint: 'Balloons lift, rockets shove. Cable the crate, not the sky.',
  },
  {
    id: 7, name: 'THE WRECKING CREW', client: 'DEMOLITION CO.',
    spec: 'BOSS — survive ball, quake and gale. Keep the flag up.',
    budget: { steel: 260, rivets: 30, steam: 20 },
    piers: [{ x: 240, y: 520, w: 100, h: 100 }, { x: 940, y: 520, w: 100, h: 100 }],
    crates: 0, hazard: 'boss', need: 'survive', needValue: 3, holdSeconds: 0,
    hint: 'Boss, three phases: BALL, QUAKE, GALE. Build low and wide.',
  },
];

function contractById(id) {
  for (const c of CONTRACTS) if (c.id === id) return c;
  return CONTRACTS[0];
}
function makeRunState() {
  return {
    stage: 1, score: 0, best: 0, passed: 0, failed: 0,
    stageScores: [], upgradesTaken: [],
    testTime: 0, testRunning: false, testResult: null, // 'pass' | 'fail'
    holdTimer: 0, bossPhase: 0,
  };
}
// Score maths — every term is visible in the summary screen.
function scoreStage(contract, builder, run, holdSeconds) {
  const left = ledgerLeft(builder);
  const efficiency = left.steel + left.rivets * 2 + left.steam;
  const parts = Math.max(1, builder.built);
  const base = 400 + contract.id * 150;
  // Holding a heavier load pays more — this is what HEAVY BALLAST buys:
  // crates are harder to hold, but the hold bonus scales with their mass.
  const holdBonus = Math.round(holdSeconds * 60 * UPGRADE_STATE.crateMass);
  const effBonus = Math.round(efficiency * 3);
  const partsBonus = Math.max(0, 200 - parts * 4); // lean builds pay
  const total = base + holdBonus + effBonus + partsBonus;
  return { base: base, holdBonus: holdBonus, effBonus: effBonus, partsBonus: partsBonus, total: total };
}
function rankForScore(score) {
  if (score >= 5200) return 'S';
  if (score >= 4200) return 'A';
  if (score >= 3000) return 'B';
  return 'C';
}
function checkContract(contract, world, run, builder) {
  // Returns 'pass' | 'fail' | 'testing' — pure geometry, no guessing.
  if (contract.need === 'holdCrates') {
    // A crate that reaches the yard floor is a dropped load: fail.
    for (const c of world.crates) if (c.y >= GROUND_Y - 30) return 'fail';
    let held = 0;
    for (const c of world.crates) {
      if (c.y < GROUND_Y - 30 && c.y > 300) held++;
    }
    return held >= contract.needValue ? 'pass' : 'testing';
  }
  if (contract.need === 'height') {
    // The bell crate on the floor means the tower dropped it: fail.
    for (const c of world.crates) if (c.y >= GROUND_Y - 30) return 'fail';
    let top = GROUND_Y;
    for (const p of world.points) {
      if (p.kind === 'crate' || p.kind === 'ball' || p.kind === 'balloon') continue;
      if (p.y < top && p.y > 60) top = p.y;
    }
    const height = GROUND_Y - top;
    return height >= contract.needValue ? 'pass' : 'testing';
  }
  if (contract.need === 'reach') {
    let far = 0;
    for (const p of world.points) far = Math.max(far, p.x);
    return far >= contract.needValue ? 'pass' : 'testing';
  }
  if (contract.need === 'cross') {
    let far = 0;
    for (const p of world.points) {
      if (p.kind === 'wheel' || p.kind === 'node') far = Math.max(far, p.x);
    }
    return far >= contract.needValue ? 'pass' : 'testing';
  }
  if (contract.need === 'lift') {
    for (const c of world.crates) if (c.y <= contract.needValue + 40) return 'pass';
    return 'testing';
  }
  if (contract.need === 'survive') {
    // Pass only after all 3 boss phases AND the flag still flies AND
    // the player built real structure around it (the flag's own beam
    // counts as one — at least 2 player beams must hold low near it,
    // so standing by with an empty yard fails).
    if (run.bossPhase < 3) return 'testing';
    let flag = null;
    for (const p of world.points) if (p.kind === 'flag') flag = p;
    let near = 0;
    for (const b of world.beams) {
      if (b.broken) continue;
      const mx = (b.a.x + b.b.x) / 2, my = (b.a.y + b.b.y) / 2;
      if (mx >= 480 && mx <= 800 && my >= 400 && my <= 620) near++;
    }
    if (!flag || flag.y > 520 || near < 3) return 'fail';
    return worldStanding(world) ? 'pass' : 'fail';
  }
  return 'testing';
}
