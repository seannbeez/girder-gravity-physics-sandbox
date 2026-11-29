// physicsEngine.js — the real simulation: verlet points, breakable beams,
// pistons, balloons, rockets, wheels, crates, wrecking ball, quake, wind.
// One job: advance the world one fixed step and report what broke.
// Units are pixels; gravity is tuned so a 40px beam reads as ~1 metre.
const GRAVITY = 0.42;
const GROUND_Y = 620;
const WORLD_W = 1280;
const WORLD_H = 720;

function makePoint(x, y, invMass, kind) {
  return { x: x, y: y, px: x, py: y, inv: invMass, kind: kind || 'node', r: 4, broken: false };
}
function stressLimitFor(part) {
  // Sustained-load rating: how much resting weight a beam can carry.
  // One 8t crate presses ~0.16/frame; stress equilibrates near mass*0.02/0.03.
  if (part.mat === 'wood') return 4;
  if (part.mat === 'cable') return 8;
  return 12; // steel girder / piston
}
function makeBeam(a, b, part) {
  const dx = b.x - a.x, dy = b.y - a.y;
  return {
    a: a, b: b, rest: Math.hypot(dx, dy), part: part,
    strength: partStrength(part), strain: 0, broken: false,
    kind: part.kind, mat: part.mat, phase: 0,
    stress: 0, stressLimit: stressLimitFor(part),
  };
}

// A world holds everything the simulation touches.
function makeWorld() {
  return {
    points: [], beams: [], crates: [], ball: null,
    time: 0, shake: 0, wind: 0, steamLeft: 0, slowMo: 1,
    events: [], // {type:'snap'|'land'|'creak', x, y, mag}
  };
}
function addPoint(world, x, y, invMass, kind) {
  const p = makePoint(x, y, invMass, kind);
  world.points.push(p);
  return p;
}
function addBeam(world, a, b, part) {
  const beam = makeBeam(a, b, part);
  world.beams.push(beam);
  return beam;
}
function addCrate(world, x, y, mass) {
  // A crate is one heavy point; render draws the box around it.
  const c = makePoint(x, y, 1 / mass, 'crate');
  c.r = 16;
  world.crates.push(c);
  world.points.push(c);
  return c;
}
function addWreckingBall(world, craneX, craneY) {
  const anchor = makePoint(craneX, craneY, 0, 'anchor');
  const ball = makePoint(craneX - 260, craneY + 200, 1 / 26, 'ball');
  ball.r = 26;
  world.points.push(anchor, ball);
  const cable = makeBeam(anchor, ball, partById('cable'));
  cable.rest = 320;
  world.beams.push(cable);
  world.ball = { anchor: anchor, ball: ball, cable: cable, swing: 0 };
  return world.ball;
}

function collideCircleGround(p) {
  if (p.y + p.r > GROUND_Y) {
    p.y = GROUND_Y - p.r;
    // friction: damp horizontal drift on contact
    p.px += (p.x - p.px) * 0.25;
  }
  if (p.x - p.r < 0) { p.x = p.r; }
  if (p.x + p.r > WORLD_W) { p.x = WORLD_W - p.r; }
  if (p.y - p.r < 0) { p.y = p.r; p.py = p.y; }
}
function collidePier(p, pier) {
  // pier: {x, y, w, h} — axis-aligned block, top is a standing surface.
  if (p.x > pier.x && p.x < pier.x + pier.w && p.y + p.r > pier.y && p.y - p.r < pier.y + pier.h) {
    const pushTop = (p.y + p.r) - pier.y;
    const pushLeft = (p.x + p.r) - pier.x;
    const pushRight = (pier.x + pier.w) - (p.x - p.r);
    if (pushTop <= pushLeft && pushTop <= pushRight && p.py <= p.y) {
      p.y = pier.y - p.r;
      p.px += (p.x - p.px) * 0.3;
    } else if (pushLeft < pushRight) {
      p.x = pier.x - p.r;
    } else {
      p.x = pier.x + pier.w + p.r;
    }
  }
}
// A solid point (crate, wrecking ball, wheel) resting on a beam segment:
// push the point out along the segment normal, and push the beam's
// endpoints a little the other way — that push IS the load on the bridge.
// Without this, crates would fall straight through a deck.
function collidePointBeam(p, beam) {
  if (beam.broken || p === beam.a || p === beam.b) return;
  const ax = beam.a.x, ay = beam.a.y, bx = beam.b.x, by = beam.b.y;
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 0.001;
  let t = ((p.x - ax) * dx + (p.y - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + dx * t, cy = ay + dy * t;
  let nx = p.x - cx, ny = p.y - cy;
  const dist = Math.hypot(nx, ny) || 0.001;
  const min = p.r + 4;
  if (dist >= min) return;
  nx /= dist; ny /= dist;
  const push = min - dist;
  p.x += nx * push * 0.8;
  p.y += ny * push * 0.8;
  // Sustained load: a resting weight stresses the beam every frame it
  // touches it. A beam whose stress passes its rating snaps — this is
  // what makes a flat wood deck fail under crates while a steel truss
  // holds. Mass is 1/inv; pinned points (inv 0) weigh nothing here.
  if (p.inv > 0) beam.stress += (1 / p.inv) * 0.02;
  // Load transfer: the beam sags under the point.
  const wA = (1 - t) * beam.a.inv, wB = t * beam.b.inv;
  const wSum = wA + wB;
  if (wSum > 0) {
    const share = push * 0.2;
    beam.a.x -= nx * share * (wA / wSum);
    beam.a.y -= ny * share * (wA / wSum);
    beam.b.x -= nx * share * (wB / wSum);
    beam.b.y -= ny * share * (wB / wSum);
  }
  // Contact friction: kill most of the point's sideways drift.
  p.px += (p.x - p.px) * 0.15;
}
function collideCircles(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 0.001;
  const min = a.r + b.r;
  if (dist >= min) return;
  const overlap = (min - dist) / dist;
  const total = a.inv + b.inv;
  if (total === 0) return;
  const ax = dx * overlap * (a.inv / total);
  const ay = dy * overlap * (a.inv / total);
  const bx = dx * overlap * (b.inv / total);
  const by = dy * overlap * (b.inv / total);
  a.x -= ax; a.y -= ay;
  b.x += bx; b.y += by;
}

function stepPhysics(world, piers, dtScale) {
  const dt = dtScale || 1;
  world.time += dt;
  const steamBurn = world.steamLeft > 0;
  // 1. Forces + verlet integration.
  for (const p of world.points) {
    if (p.inv === 0) continue;
    const vx = (p.x - p.px) * 0.985;
    const vy = (p.y - p.py) * 0.985;
    p.px = p.x; p.py = p.y;
    let ax = 0, ay = GRAVITY;
    if (world.shake > 0) ax += (Math.sin(world.time * 0.9) * 0.55) * world.shake;
    ax += world.wind * 0.12;
    if (p.kind === 'balloon') ay -= 0.95 * UPGRADE_STATE.balloonLift;
    if (p.kind === 'rocket' && steamBurn) ay -= 1.35 * UPGRADE_STATE.rocketThrust;
    if (p.kind === 'crate') ay = GRAVITY * 0.9;
    p.x += vx * dt + ax * dt * dt;
    p.y += vy * dt + ay * dt * dt;
  }
  if (steamBurn) world.steamLeft = Math.max(0, world.steamLeft - 0.35 * dt);
  // 2. Constraints, iterated so trusses hold their shape.
  for (let iter = 0; iter < 3; iter++) {
    for (const beam of world.beams) {
      if (beam.broken) continue;
      const a = beam.a, b = beam.b;
      let rest = beam.rest;
      if (beam.kind === 'piston' && steamBurn) {
        // A powered piston extends toward 1.6x its rest length.
        rest = beam.rest * (1 + 0.6 * Math.min(1, world.time / 90));
      }
      let dx = b.x - a.x, dy = b.y - a.y;
      let dist = Math.hypot(dx, dy) || 0.001;
      const strain = (dist - rest) / rest;
      beam.strain = strain;
      if (beam.kind === 'cable' && strain <= 0) continue; // cables slack
      if (Math.abs(strain) > beam.strength) {
        beam.broken = true;
        world.events.push({ type: 'snap', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, mag: Math.abs(strain) });
        continue;
      }
      const diff = (dist - rest) / dist;
      const total = a.inv + b.inv;
      if (total === 0) continue;
      const k = 0.5 * (beam.kind === 'piston' ? 0.9 : 1);
      const ox = dx * diff * k, oy = dy * diff * k;
      a.x += ox * (a.inv / total); a.y += oy * (a.inv / total);
      b.x -= ox * (b.inv / total); b.y -= oy * (b.inv / total);
    }
  }
  // 3. Collisions: ground, piers, ball vs structure, crates vs structure.
  for (const p of world.points) {
    collideCircleGround(p);
    for (const pier of piers) collidePier(p, pier);
  }
  for (let i = 0; i < world.points.length; i++) {
    for (let j = i + 1; j < world.points.length; j++) {
      const a = world.points[i], b = world.points[j];
      if (a.kind === 'ball' || b.kind === 'ball' || a.kind === 'crate' || b.kind === 'crate') {
        collideCircles(a, b);
      }
    }
  }
  // Solid points rest on (and load) the beams they touch.
  for (const p of world.points) {
    if (p.kind !== 'crate' && p.kind !== 'ball' && p.kind !== 'wheel') continue;
    for (const beam of world.beams) collidePointBeam(p, beam);
  }
  // Sustained-load failure: stress decays slowly; a beam held over its
  // rating long enough snaps even without an impact.
  for (const beam of world.beams) {
    if (beam.broken) continue;
    beam.stress *= 0.97;
    if (beam.stress > beam.stressLimit) {
      beam.broken = true;
      world.events.push({ type: 'snap', x: (beam.a.x + beam.b.x) / 2, y: (beam.a.y + beam.b.y) / 2, mag: beam.stress });
    }
  }
  // Wrecking ball swing: drive the anchor-side pendulum with an impulse.
  if (world.ball && world.ball.swing > 0) {
    const b = world.ball.ball;
    b.px -= 0.9 * world.ball.swing;
    world.ball.swing *= 0.985;
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - 0.01 * dt);
  if (world.wind !== 0) world.wind *= 0.995;
  return world.events.splice(0);
}
function worldMaxStrain(world) {
  let m = 0;
  for (const b of world.beams) if (!b.broken) m = Math.max(m, Math.abs(b.strain));
  return m;
}
function worldStanding(world) {
  // A structure still stands if at least one unbroken beam holds two live points.
  for (const b of world.beams) if (!b.broken) return true;
  return false;
}
