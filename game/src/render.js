// FARLIGHT — everything the eye sees: nebulae, parallax stars, the seven
// worlds with their own palettes, the Kestrel's silhouette and engine
// flame, scan rings, drifting particles, and the edge arrow that points
// at the nearest uncharted world.

import { VIEW_W, VIEW_H } from './config.js';
import { distance } from './starmap.js';

export function drawWorld(ctx, game, camera, time) {
  const { world, ship, scanner, particles } = game;
  ctx.save();
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);

  // Deep space.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#050914');
  bg.addColorStop(0.6, '#070d1f');
  bg.addColorStop(1, '#04060d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  ctx.translate(VIEW_W / 2, VIEW_H / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // Nebulae, far layer.
  for (const n of world.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    g.addColorStop(0, n.color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stars, two parallax layers.
  for (const s of world.stars) {
    const px = camera.x + (s.x - camera.x) * s.layer;
    const py = camera.y + (s.y - camera.y) * s.layer;
    const a = 0.45 + 0.4 * Math.sin(time * 1.4 + s.tw);
    ctx.globalAlpha = Math.max(0.15, Math.min(1, a));
    ctx.fillStyle = '#dfeaff';
    ctx.beginPath();
    ctx.arc(px, py, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawHome(ctx, world.home, time);
  for (const planet of world.planets) drawPlanet(ctx, planet, time);
  for (const site of world.sites) if (site.found && !site.collected) drawSite(ctx, site, time);
  drawNavLine(ctx, game);
  for (const pulse of scanner.pulses) drawPulse(ctx, pulse);
  drawParticles(ctx, particles);
  drawShip(ctx, ship, time);

  ctx.restore();

  drawEdgeArrow(ctx, game, camera);
  ctx.restore();
}

function drawHome(ctx, home, time) {
  // The Farlight Relay: a small station with a slow beacon blink.
  const blink = 0.55 + 0.45 * Math.sin(time * 2.2);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(home.x, home.y, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(255, 209, 102, ${0.25 + blink * 0.5})`;
  ctx.beginPath();
  ctx.arc(home.x, home.y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '600 13px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARLIGHT RELAY', home.x, home.y - 36);
  ctx.fillStyle = '#8fb4d8';
  ctx.font = '11px "Segoe UI", Arial, sans-serif';
  ctx.fillText('home · dock to trade data for fuel', home.x, home.y + 42);
}

function drawPlanet(ctx, planet, time) {
  const { x, y, radius: r } = planet;
  const glow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.1);
  glow.addColorStop(0, planet.glow + '33');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
  ctx.fill();

  if (planet.ringed) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.42);
    ctx.strokeStyle = planet.glow + 'aa';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.7, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const body = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  body.addColorStop(0, planet.glow);
  body.addColorStop(0.55, planet.color);
  body.addColorStop(1, '#0a0f1e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Surface marks: a few darker patches so each world reads as a place.
  ctx.fillStyle = 'rgba(4, 8, 18, 0.28)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y + r * 0.2, r * 0.34, 0, Math.PI * 2);
  ctx.arc(x + r * 0.42, y - r * 0.28, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = planet.charted ? '#ffd166' : 'rgba(190, 220, 250, 0.55)';
  ctx.lineWidth = planet.charted ? 2.5 : 1.2;
  ctx.beginPath();
  ctx.arc(x, y, r + 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f2f7ff';
  ctx.font = '700 15px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(planet.name.toUpperCase(), x, y - r - 14);
  ctx.fillStyle = planet.charted ? '#ffd166' : '#9dbcd8';
  ctx.font = '11px "Segoe UI", Arial, sans-serif';
  ctx.fillText(planet.charted ? '✓ CHARTED' : planet.kind, x, y + r + 20);

  if (planet.scoop) {
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.5)';
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(x, y, 300, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd166';
    ctx.font = '11px "Segoe UI", Arial, sans-serif';
    ctx.fillText('SCOOP RING — fuel +7/s', x, y - r - 30);
  }
}

function drawSite(ctx, site, time) {
  const pulse = 0.6 + 0.4 * Math.sin(time * 3 + site.x);
  ctx.save();
  ctx.translate(site.x, site.y);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = `rgba(255, 233, 168, ${pulse})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(-7, -7, 14, 14);
  ctx.restore();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '600 11px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(site.type.toUpperCase(), site.x, site.y - 16);
}

function drawNavLine(ctx, game) {
  if (!game.navTarget) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(74, 163, 255, 0.55)';
  ctx.setLineDash([4, 10]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(game.ship.x, game.ship.y);
  ctx.lineTo(game.navTarget.x, game.navTarget.y);
  ctx.stroke();
  ctx.restore();
}

function drawPulse(ctx, pulse) {
  const t = pulse.r / pulse.maxR;
  ctx.save();
  ctx.strokeStyle = `rgba(120, 200, 255, ${0.85 * (1 - t)})`;
  ctx.lineWidth = 3 * (1 - t) + 1;
  ctx.beginPath();
  ctx.arc(pulse.x, pulse.y, pulse.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  // Engine flame, scaled by thrust.
  if (ship.flame > 0.05) {
    const len = 14 + ship.flame * 22 + Math.sin(time * 40) * 3;
    const fg = ctx.createLinearGradient(0, 8, 0, 8 + len);
    fg.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
    fg.addColorStop(0.5, 'rgba(255, 140, 60, 0.8)');
    fg.addColorStop(1, 'rgba(255, 80, 40, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.lineTo(0, 8 + len);
    ctx.lineTo(5, 8);
    ctx.closePath();
    ctx.fill();
  }
  // The Kestrel's silhouette: a dart hull with swept wings.
  ctx.fillStyle = '#e8f0fa';
  ctx.strokeStyle = '#4a6a8a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(9, 10);
  ctx.lineTo(4, 6);
  ctx.lineTo(0, 10);
  ctx.lineTo(-4, 6);
  ctx.lineTo(-9, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4aa3ff';
  ctx.beginPath();
  ctx.arc(0, -2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEdgeArrow(ctx, game, camera) {
  // When the nearest uncharted world is off-screen, point at it.
  const target = game.world.planets.find((p) => !p.charted);
  if (!target || game.phase !== 'playing') return;
  const sx = (target.x - camera.x) * camera.zoom + VIEW_W / 2;
  const sy = (target.y - camera.y) * camera.zoom + VIEW_H / 2;
  if (sx > 60 && sx < VIEW_W - 60 && sy > 90 && sy < VIEW_H - 60) return;
  const cx = Math.max(50, Math.min(VIEW_W - 50, sx));
  const cy = Math.max(80, Math.min(VIEW_H - 50, sy));
  const ang = Math.atan2(sy - cy, sx - cx);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(ang);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.9)';
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(-8, -8);
  ctx.lineTo(-4, 0);
  ctx.lineTo(-8, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd166';
  ctx.font = '600 11px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(target.name.toUpperCase(), cx, cy + 24);
}
