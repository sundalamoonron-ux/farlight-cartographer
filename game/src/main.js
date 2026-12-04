// FARLIGHT — A Cartographer's Run: boot, the game loop, the state machine
// (title / playing / won / lost), and every interaction between the ship
// and the Reach: collecting, scooping, trading, charting, winning, losing.

import {
  VIEW_W, VIEW_H, MISSION_SECONDS, START_FUEL, SCOOP_RATE_PER_SECOND,
  SCOOP_RANGE, SITE_COLLECT_RANGE, RELAY_DOCK_RANGE, RELAY_TRADE_DATA,
  RELAY_TRADE_FUEL, DISCOVERY_LINES, HOME,
} from './config.js';
import { createWorld, chartedCount, allCharted, distance } from './starmap.js';
import { createShip, updateShip } from './ship.js';
import { createScanner, fireScanner, updateScanner, scannerReady } from './scanner.js';
import { createLog, logAdd } from './discoveryLog.js';
import { createHud, updateHud, showBanner, updateBanner, formatClock } from './hud.js';
import { createInput } from './input.js';
import { drawWorld } from './render.js';
import { createAudio, playScan, playDiscovery, playCollect, playWarning, playThrust } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot'); // 1, 2 or 3: staged states for screenshots

const game = {
  phase: 'title', // title | playing | won | lost
  world: createWorld(),
  ship: createShip(HOME.x + 40, HOME.y + 40),
  scanner: createScanner(),
  log: createLog(),
  hud: createHud(),
  input: createInput(canvas),
  audio: createAudio(),
  particles: [],
  camera: { x: HOME.x + 40, y: HOME.y + 40, zoom: 1 },
  data: 0,
  charted: 0,
  timeLeft: MISSION_SECONDS,
  navTarget: null,
  navDistance: 0,
  lowFuelWarned: false,
  scooping: false,
  time: 0,
};

function onEvent(kind, payload) {
  if (kind === 'scan') playScan(game.audio);
  if (kind === 'chart') {
    game.data += 20;
    game.charted = chartedCount(game.world);
    playDiscovery(game.audio);
    showBanner(game.hud, `CHARTED — ${payload.name.toUpperCase()}`, 2.4);
    burst(game.ship.x, game.ship.y, '#ffd166', 26);
  }
  if (kind === 'signal') playCollect(game.audio);
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 160;
    game.particles.push({
      x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.7 + Math.random() * 0.5, maxLife: 1.2,
      size: 1.5 + Math.random() * 2.5, color,
    });
  }
}

function thrustParticles() {
  const s = game.ship;
  if (!s.thrusting) return;
  const bx = s.x - Math.cos(s.angle) * 14;
  const by = s.y - Math.sin(s.angle) * 14;
  game.particles.push({
    x: bx + (Math.random() - 0.5) * 6, y: by + (Math.random() - 0.5) * 6,
    vx: -Math.cos(s.angle) * 90 + (Math.random() - 0.5) * 40,
    vy: -Math.sin(s.angle) * 90 + (Math.random() - 0.5) * 40,
    life: 0.4, maxLife: 0.4, size: 2 + Math.random() * 2,
    color: Math.random() < 0.5 ? '#ffb347' : '#ff7a3c',
  });
}

function updateParticles(dt) {
  for (const p of game.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

function updateCamera(dt) {
  const target = game.ship;
  const k = Math.min(1, dt * 3.2);
  game.camera.x += (target.x - game.camera.x) * k;
  game.camera.y += (target.y - game.camera.y) * k;
  game.camera.x = Math.max(VIEW_W / 2 / game.camera.zoom, Math.min(4200 - VIEW_W / 2 / game.camera.zoom, game.camera.x));
  game.camera.y = Math.max(VIEW_H / 2 / game.camera.zoom, Math.min(3200 - VIEW_H / 2 / game.camera.zoom, game.camera.y));
}

function collectSites() {
  const s = game.ship;
  for (const site of game.world.sites) {
    if (!site.found || site.collected) continue;
    if (distance(s.x, s.y, site.x, site.y) > SITE_COLLECT_RANGE) continue;
    site.collected = true;
    game.data += site.data;
    if (site.fuel) s.fuel = Math.min(100, s.fuel + site.fuel);
    logAdd(game.log, `${site.text} (+${site.data} data${site.fuel ? `, +${site.fuel} fuel` : ''})`, 'discovery', formatClock(game.timeLeft));
    playCollect(game.audio);
    showBanner(game.hud, `DISCOVERY — ${site.type.toUpperCase()}`, 2.2);
    burst(site.x, site.y, '#ffe9a8', 18);
  }
}

function scoopAndDock(dt) {
  const s = game.ship;
  const ember = game.world.planets.find((p) => p.scoop);
  const dEmber = distance(s.x, s.y, ember.x, ember.y);
  game.scooping = dEmber < SCOOP_RANGE + ember.radius;
  if (game.scooping && s.fuel < 100) {
    s.fuel = Math.min(100, s.fuel + SCOOP_RATE_PER_SECOND * dt);
    if (Math.random() < dt * 2) logAdd(game.log, DISCOVERY_LINES.scoop, '', formatClock(game.timeLeft));
  }
  const dHome = distance(s.x, s.y, game.world.home.x, game.world.home.y);
  if (dHome < RELAY_DOCK_RANGE && game.data >= RELAY_TRADE_DATA) {
    game.data -= RELAY_TRADE_DATA;
    s.fuel = Math.min(100, s.fuel + RELAY_TRADE_FUEL);
    logAdd(game.log, DISCOVERY_LINES.trade(RELAY_TRADE_DATA, RELAY_TRADE_FUEL), '', formatClock(game.timeLeft));
    playCollect(game.audio);
    showBanner(game.hud, 'RELAY TRADE — DATA FOR FUEL', 2.2);
    burst(game.world.home.x, game.world.home.y, '#4aa3ff', 18);
  }
}

function checkEnd() {
  const s = game.ship;
  if (s.fuel <= 0) return endGame(false, 'Out of fuel — the Kestrel drifts silent in the dark.');
  if (game.timeLeft <= 0) return endGame(false, 'The survey window closed with worlds still uncharted.');
  const dHome = distance(s.x, s.y, game.world.home.x, game.world.home.y);
  if (allCharted(game.world) && dHome < RELAY_DOCK_RANGE) {
    const bonus = Math.round(game.timeLeft);
    return endGame(true, `All seven worlds charted and the Kestrel is home. Time bonus: +${bonus} data.`);
  }
  return false;
}

function endGame(won, text) {
  game.phase = won ? 'won' : 'lost';
  document.getElementById('endTitle').textContent = won ? 'SURVEY COMPLETE' : 'SURVEY LOST';
  document.getElementById('endText').textContent = text;
  document.getElementById('endStats').textContent =
    `DATA ${game.data} · CHARTED ${game.charted} / 7 · TIME LEFT ${formatClock(game.timeLeft)}`;
  document.getElementById('endScreen').style.display = 'flex';
  if (won) playDiscovery(game.audio);
  else playWarning(game.audio);
  return true;
}

function startGame() {
  game.phase = 'playing';
  document.getElementById('titleScreen').style.display = 'none';
  document.getElementById('endScreen').style.display = 'none';
  logAdd(game.log, DISCOVERY_LINES.start, '', formatClock(game.timeLeft));
  updateHud(game.hud, game);
}

function resetGame() {
  game.world = createWorld();
  game.ship = createShip(HOME.x + 40, HOME.y + 40);
  game.scanner = createScanner();
  game.log = createLog();
  game.particles = [];
  game.camera = { x: HOME.x + 40, y: HOME.y + 40, zoom: 1 };
  game.data = 0;
  game.charted = 0;
  game.timeLeft = MISSION_SECONDS;
  game.navTarget = null;
  game.lowFuelWarned = false;
  game.scooping = false;
}

function handleClick(click) {
  if (!click) return;
  // Screen -> world, through the camera.
  const wx = (click.x - VIEW_W / 2) / game.camera.zoom + game.camera.x;
  const wy = (click.y - VIEW_H / 2) / game.camera.zoom + game.camera.y;
  let best = null;
  let bestD = 110;
  for (const planet of game.world.planets) {
    const d = distance(wx, wy, planet.x, planet.y);
    if (d < planet.radius + 40 && d < bestD + planet.radius) { best = planet; bestD = d; }
  }
  if (best) {
    game.navTarget = best;
    game.navDistance = distance(game.ship.x, game.ship.y, best.x, best.y);
  }
}

function stageShot(n) {
  // Staged states for the maker's screenshots: real renders of the game's
  // own code, with the ship, a world, the resource figure and the log all
  // visible in one frame.
  const w = game.world;
  const vell = w.planets.find((p) => p.name === 'Vell');
  const ember = w.planets.find((p) => p.name === 'Ember');
  const halcyon = w.planets.find((p) => p.name === 'Halcyon');
  game.phase = 'playing';
  document.getElementById('titleScreen').style.display = 'none';
  if (n === 1) {
    game.ship = createShip(vell.x + 120, vell.y - 90);
    game.ship.angle = Math.PI * 0.78;
    game.ship.fuel = 72;
    game.data = 34;
    game.timeLeft = 521; // 08:41
    vell.charted = true;
    game.charted = 1;
    w.sites[0].found = true;
    game.scanner.pulses.push({ x: game.ship.x, y: game.ship.y, r: 150, maxR: 430 });
    game.navTarget = w.planets.find((p) => p.name === 'Threnody');
    logAdd(game.log, 'Charted Vell — a teal ocean under thin cloud.', 'discovery', '09:12');
    logAdd(game.log, 'Signal found near Vell: anomaly. Fly close to collect it.', 'discovery', '08:55');
    logAdd(game.log, 'Scan complete — nothing new in range. Push further out.', '', '08:41');
  } else if (n === 2) {
    game.ship = createShip(ember.x - 260, ember.y + 90);
    game.ship.angle = Math.PI * 0.15;
    game.ship.fuel = 41;
    game.ship.thrusting = true;
    game.ship.flame = 1;
    game.data = 58;
    game.timeLeft = 388; // 06:28
    ember.charted = true;
    vell.charted = true;
    game.charted = 2;
    w.sites[8].found = true;
    w.sites[9].found = true;
    game.scooping = true;
    game.navTarget = ember;
    logAdd(game.log, 'Charted Ember — amber storms — scoop fuel here.', 'discovery', '07:03');
    logAdd(game.log, 'Anomaly: lightning that spells out old coordinates.', 'discovery', '06:51');
    logAdd(game.log, 'Scooping Ember’s upper clouds — fuel rising.', '', '06:28');
    logAdd(game.log, 'Cache: a tanker’s spare bladder, still three-quarters full.', 'discovery', '06:12');
    logAdd(game.log, 'Charted Vell — a teal ocean under thin cloud.', 'discovery', '09:12');
    burst(ember.x - 200, ember.y + 60, '#ffd166', 20);
  } else {
    // Wide chart view: the ship mid-map with three worlds and the relay
    // in frame, Halcyon kept off-frame so no planet hides behind the log.
    game.ship = createShip(2200, 1500);
    game.ship.angle = Math.PI * 0.6;
    game.ship.fuel = 86;
    game.data = 71;
    game.timeLeft = 642; // 10:42
    vell.charted = true;
    halcyon.charted = true;
    game.charted = 2;
    game.camera.zoom = 0.62;
    game.navTarget = vell;
    logAdd(game.log, 'Charted Halcyon — green valleys and slow rivers.', 'discovery', '11:02');
    logAdd(game.log, 'Anomaly: a river that runs in a perfect circle.', 'discovery', '10:47');
    logAdd(game.log, 'Charted Vell — a teal ocean under thin cloud.', 'discovery', '10:42');
    logAdd(game.log, 'Survey window open. Chart all seven worlds, then come home.', '', '12:00');
  }
  game.camera.x = game.ship.x;
  game.camera.y = game.ship.y;
  game.navDistance = game.navTarget ? distance(game.ship.x, game.ship.y, game.navTarget.x, game.navTarget.y) : 0;
  updateHud(game.hud, game);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.time += dt;

  if (game.phase === 'playing') {
    game.timeLeft = Math.max(0, game.timeLeft - dt);
    updateShip(game.ship, game.input, dt);
    if (game.ship.thrusting && Math.random() < dt * 8) playThrust(game.audio);
    updateScanner(game.scanner, dt);
    if (game.input.consumeScan()) {
      if (scannerReady(game.scanner)) fireScanner(game.scanner, game.ship, game.world, game.log, onEvent);
    }
    handleClick(game.input.consumeClick());
    if (game.navTarget) game.navDistance = distance(game.ship.x, game.ship.y, game.navTarget.x, game.navTarget.y);
    collectSites();
    scoopAndDock(dt);
    thrustParticles();
    if (game.ship.fuel < 20 && !game.lowFuelWarned) {
      game.lowFuelWarned = true;
      logAdd(game.log, DISCOVERY_LINES.lowFuel, 'warn', formatClock(game.timeLeft));
      playWarning(game.audio);
    }
    if (game.ship.fuel >= 25) game.lowFuelWarned = false;
    updateCamera(dt);
    updateHud(game.hud, game);
    checkEnd();
  }

  updateParticles(dt);
  updateBanner(game.hud, dt);
  drawWorld(ctx, game, game.camera, game.time);
  requestAnimationFrame(loop);
}

document.getElementById('startBtn').addEventListener('click', () => {
  game.audio.enabled = true;
  startGame();
});
document.getElementById('restartBtn').addEventListener('click', () => {
  resetGame();
  startGame();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && game.phase !== 'playing') {
    resetGame();
    startGame();
  }
  if (e.key === 'm' || e.key === 'M') game.audio.enabled = !game.audio.enabled;
});

if (shotMode) {
  stageShot(Number(shotMode) || 1);
} else {
  updateHud(game.hud, game);
}
requestAnimationFrame(loop);
