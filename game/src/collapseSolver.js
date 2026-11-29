// collapseSolver.js — what a collapse looks and feels like: strain heat,
// fracture debris, dust bursts, floating callouts, slow motion.
// One job: turn raw physics events into readable feedback.
function makeParticles() {
  return { dust: [], sparks: [], callouts: [] };
}
function strainColor(strain, strength) {
  // 0 = calm material colour; 1 = about to snap (hot red).
  const t = Math.min(1, Math.abs(strain) / Math.max(0.001, strength));
  return t;
}
function heatColor(t) {
  // amber -> orange -> red as t goes 0 -> 1
  const r = Math.round(232 + (229 - 232) * t);
  const g = Math.round(163 - 115 * t);
  const b = Math.round(61 - 61 * t);
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function burstDust(particles, x, y, n, rng) {
  for (let i = 0; i < n; i++) {
    particles.dust.push({
      x: x, y: y,
      vx: (rng() - 0.5) * 3.2, vy: -rng() * 2.4 - 0.3,
      life: 1, size: 2 + rng() * 5,
    });
  }
}
function burstSparks(particles, x, y, n, rng) {
  for (let i = 0; i < n; i++) {
    particles.sparks.push({
      x: x, y: y,
      vx: (rng() - 0.5) * 6, vy: (rng() - 0.5) * 6,
      life: 1, size: 1 + rng() * 2,
    });
  }
}
function addCallout(particles, x, y, text, color) {
  particles.callouts.push({ x: x, y: y, text: text, color: color || '#F6F2E9', life: 1 });
}
function updateParticles(particles) {
  for (const d of particles.dust) {
    d.x += d.vx; d.y += d.vy; d.vy += 0.05; d.vx *= 0.98; d.life -= 0.02;
  }
  for (const s of particles.sparks) {
    s.x += s.vx; s.y += s.vy; s.vy += 0.12; s.life -= 0.05;
  }
  for (const c of particles.callouts) { c.y -= 0.7; c.life -= 0.015; }
  particles.dust = particles.dust.filter((d) => d.life > 0);
  particles.sparks = particles.sparks.filter((s) => s.life > 0);
  particles.callouts = particles.callouts.filter((c) => c.life > 0);
}
function applySnapEvents(particles, events, rng, audio) {
  for (const e of events) {
    if (e.type !== 'snap') continue;
    burstDust(particles, e.x, e.y, 14, rng);
    burstSparks(particles, e.x, e.y, 8, rng);
    addCallout(particles, e.x, e.y - 14, 'SNAP!', '#E5484D');
    if (audio) audio.snap();
  }
}
