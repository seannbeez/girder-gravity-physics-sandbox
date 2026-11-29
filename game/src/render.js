// render.js — draws the workshop yard: sky, blueprint grid, lit floor,
// piers, crane, and every simulated part with strain heat and rivets.
// One job: make the physics readable at a glance, even at 300px.
function drawSky(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1A2234');
  g.addColorStop(0.55, '#232E45');
  g.addColorStop(1, '#2E3A52');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Blueprint grid.
  ctx.strokeStyle = 'rgba(246,242,233,0.055)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y <= h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // Dusk glow band low over the yard so the sky is never dead navy.
  const dusk = ctx.createLinearGradient(0, 380, 0, 620);
  dusk.addColorStop(0, 'rgba(198,93,59,0)');
  dusk.addColorStop(1, 'rgba(198,93,59,0.20)');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 380, w, 240);
  // Distant workshop silhouettes with lit windows and chimneys.
  ctx.fillStyle = '#161D2E';
  ctx.fillRect(40, 300, 150, 320);
  ctx.fillRect(300, 360, 120, 260);
  ctx.fillRect(820, 330, 110, 290);
  ctx.fillRect(1050, 260, 190, 360);
  ctx.fillRect(470, 280, 26, 340); // chimney
  ctx.fillRect(900, 300, 22, 320); // chimney
  ctx.fillStyle = '#E8A33D';
  for (let i = 0; i < 4; i++) ctx.fillRect(62 + i * 32, 330, 14, 18);
  for (let i = 0; i < 4; i++) ctx.fillRect(1075 + i * 40, 290, 16, 20);
  for (let i = 0; i < 3; i++) ctx.fillRect(322 + i * 32, 390, 12, 16);
  for (let i = 0; i < 3; i++) ctx.fillRect(838 + i * 30, 360, 12, 16);
  for (let i = 0; i < 5; i++) ctx.fillRect(70 + i * 26, 470, 10, 14);
  for (let i = 0; i < 5; i++) ctx.fillRect(1080 + i * 34, 440, 10, 14);
  // Chimney smoke.
  ctx.fillStyle = 'rgba(246,242,233,0.14)';
  ctx.beginPath(); ctx.arc(483, 262, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(494, 244, 14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(911, 282, 9, 0, Math.PI * 2); ctx.fill();
}
function drawFloor(ctx, w) {
  // Warm steel-plate floor, lit from above; amber hazard stripe at edges.
  ctx.fillStyle = '#3A3F4A';
  ctx.fillRect(0, GROUND_Y, w, 100);
  ctx.fillStyle = '#444A57';
  for (let x = 0; x < w; x += 80) ctx.fillRect(x, GROUND_Y, 78, 6);
  ctx.fillStyle = '#2C313C';
  for (let x = 20; x < w; x += 80) {
    ctx.beginPath(); ctx.arc(x, GROUND_Y + 46, 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#E8A33D';
  for (let x = 0; x < w; x += 48) {
    ctx.save();
    ctx.translate(x + 24, GROUND_Y + 2);
    ctx.rotate(0.6);
    ctx.fillRect(-14, -3, 28, 5);
    ctx.restore();
  }
}
function drawCrane(ctx, t) {
  // Gantry crane silhouette across the top, with a warm lamp cone.
  ctx.strokeStyle = '#141A29';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(80, 0); ctx.lineTo(80, 120); ctx.lineTo(1200, 120); ctx.lineTo(1200, 0); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(80, 120); ctx.lineTo(200, 40); ctx.moveTo(1200, 120); ctx.lineTo(1080, 40); ctx.stroke();
  ctx.fillStyle = '#141A29';
  ctx.fillRect(600, 120, 80, 34);
  // Hanging chains with hooks, swaying gently.
  ctx.strokeStyle = '#141A29';
  ctx.lineWidth = 3;
  for (const cx of [300, 980]) {
    const sway = Math.sin(t * 0.02 + cx) * 8;
    ctx.beginPath(); ctx.moveTo(cx, 120); ctx.lineTo(cx + sway, 210); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + sway, 218, 8, 0, Math.PI * 1.5); ctx.stroke();
  }
  // Lamp cone (additive).
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(640, 154, 10, 640, 154, 260);
  g.addColorStop(0, 'rgba(232,163,61,0.30)');
  g.addColorStop(1, 'rgba(232,163,61,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(620, 154); ctx.lineTo(660, 154); ctx.lineTo(820, 620); ctx.lineTo(460, 620); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#E8A33D';
  ctx.beginPath(); ctx.arc(640, 154, 6, 0, Math.PI * 2); ctx.fill();
}
function drawPiers(ctx, piers) {
  for (const pier of piers) {
    ctx.fillStyle = '#B4552D';
    ctx.fillRect(pier.x, pier.y, pier.w, pier.h);
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 3;
    ctx.strokeRect(pier.x, pier.y, pier.w, pier.h);
    ctx.strokeStyle = 'rgba(28,25,23,0.5)';
    ctx.lineWidth = 1;
    for (let y = pier.y + 20; y < pier.y + pier.h; y += 20) {
      ctx.beginPath(); ctx.moveTo(pier.x, y); ctx.lineTo(pier.x + pier.w, y); ctx.stroke();
    }
    ctx.fillStyle = '#F6F2E9';
    ctx.font = 'bold 11px monospace';
    ctx.fillText('PIER', pier.x + 8, pier.y + 16);
  }
}
function beamColor(beam) {
  if (beam.mat === 'wood') return '#C98A4B';
  if (beam.mat === 'cable') return '#E8A33D';
  return '#C65D3B';
}
function drawBeams(ctx, world) {
  for (const beam of world.beams) {
    if (beam.broken) continue;
    const a = beam.a, b = beam.b;
    const heat = strainColor(beam.strain, beam.strength);
    ctx.strokeStyle = heat > 0.55 ? heatColor(heat) : beamColor(beam);
    ctx.lineWidth = beam.mat === 'cable' ? 2 : (beam.mat === 'steel' ? 7 : 6);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    // Highlight edge so beams read at thumbnail size.
    ctx.strokeStyle = 'rgba(246,242,233,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(a.x, a.y - 2); ctx.lineTo(b.x, b.y - 2); ctx.stroke();
    // Rivet dots at the ends.
    ctx.fillStyle = '#1C1917';
    ctx.beginPath(); ctx.arc(a.x, a.y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E8A33D';
    ctx.beginPath(); ctx.arc(a.x, a.y, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x, b.y, 1.5, 0, Math.PI * 2); ctx.fill();
    // Dimension line: length in metres, every 5th beam.
    if (beam.rest > 120) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      ctx.fillStyle = 'rgba(246,242,233,0.75)';
      ctx.font = '10px monospace';
      ctx.fillText((beam.rest / 40).toFixed(1) + 'm', mx + 4, my - 6);
    }
  }
}
function drawPoints(ctx, world, t) {
  for (const p of world.points) {
    if (p.kind === 'node') {
      ctx.fillStyle = '#F6F2E9';
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 2; ctx.stroke();
    } else if (p.kind === 'wheel') {
      ctx.fillStyle = '#1C1917';
      ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8A33D';
      ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#F6F2E9'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + Math.cos(t * 0.2 + p.x) * 12, p.y + Math.sin(t * 0.2 + p.x) * 12); ctx.stroke();
    } else if (p.kind === 'balloon') {
      ctx.fillStyle = '#E5484D';
      ctx.beginPath(); ctx.ellipse(p.x, p.y, 18, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(246,242,233,0.8)';
      ctx.beginPath(); ctx.ellipse(p.x - 6, p.y - 8, 5, 8, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'rocket') {
      ctx.fillStyle = '#F6F2E9';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 12); ctx.lineTo(p.x + 8, p.y + 8); ctx.lineTo(p.x - 8, p.y + 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 2; ctx.stroke();
      if (world.steamLeft > 0 && world.time > 0) {
        ctx.fillStyle = '#E8A33D';
        ctx.beginPath(); ctx.moveTo(p.x - 5, p.y + 8); ctx.lineTo(p.x, p.y + 22 + Math.sin(t * 0.8) * 4); ctx.lineTo(p.x + 5, p.y + 8); ctx.closePath(); ctx.fill();
      }
    } else if (p.kind === 'weight') {
      ctx.fillStyle = '#5A6478';
      ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#F6F2E9'; ctx.font = 'bold 10px monospace';
      ctx.fillText('5t', p.x - 7, p.y + 4);
    } else if (p.kind === 'crate') {
      ctx.fillStyle = '#C98A4B';
      ctx.fillRect(p.x - 16, p.y - 16, 32, 32);
      ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 3; ctx.strokeRect(p.x - 16, p.y - 16, 32, 32);
      ctx.beginPath(); ctx.moveTo(p.x - 16, p.y - 16); ctx.lineTo(p.x + 16, p.y + 16);
      ctx.moveTo(p.x + 16, p.y - 16); ctx.lineTo(p.x - 16, p.y + 16); ctx.stroke();
      ctx.fillStyle = '#1C1917'; ctx.font = 'bold 10px monospace';
      ctx.fillText('8t', p.x - 8, p.y + 4);
    } else if (p.kind === 'ball') {
      ctx.fillStyle = '#1C1917';
      ctx.beginPath(); ctx.arc(p.x, p.y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3A3F4A';
      ctx.beginPath(); ctx.arc(p.x - 6, p.y - 6, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8A33D'; ctx.font = 'bold 12px monospace';
      ctx.fillText('26t', p.x - 11, p.y + 4);
    } else if (p.kind === 'flag') {
      ctx.strokeStyle = '#F6F2E9'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y - 44); ctx.stroke();
      ctx.fillStyle = '#E5484D';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 44); ctx.lineTo(p.x + 30, p.y - 36); ctx.lineTo(p.x, p.y - 28); ctx.closePath(); ctx.fill();
    }
  }
}
function drawParticles(ctx, particles) {
  for (const d of particles.dust) {
    ctx.fillStyle = 'rgba(201,138,75,' + Math.max(0, d.life) + ')';
    ctx.beginPath(); ctx.arc(d.x, d.y, d.size * d.life, 0, Math.PI * 2); ctx.fill();
  }
  for (const s of particles.sparks) {
    ctx.fillStyle = 'rgba(232,163,61,' + Math.max(0, s.life) + ')';
    ctx.fillRect(s.x - s.size, s.y - s.size, s.size * 2, s.size * 2);
  }
  ctx.textAlign = 'center';
  for (const c of particles.callouts) {
    ctx.font = 'bold 22px "Arial Narrow", Arial, sans-serif';
    ctx.lineWidth = 5; ctx.strokeStyle = '#1C1917';
    ctx.strokeText(c.text, c.x, c.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, c.x, c.y);
  }
  ctx.textAlign = 'left';
}
function drawWorld(ctx, builder, piers, t) {
  drawSky(ctx, WORLD_W, WORLD_H);
  drawCrane(ctx, t);
  drawFloor(ctx, WORLD_W);
  drawPiers(ctx, piers);
  drawBeams(ctx, builder.world);
  drawPoints(ctx, builder.world, t);
  drawParticles(ctx, builder.particles);
}
