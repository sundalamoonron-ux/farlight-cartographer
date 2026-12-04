// FARLIGHT — the scanner. One pulse answers the map: anything it reaches
// is revealed, and a world it reaches is charted. A scan that answers is
// the moment a route changes.

import { SCAN_RADIUS, SCAN_COOLDOWN_SECONDS, CHART_RANGE, DISCOVERY_LINES } from './config.js';
import { logAdd } from './discoveryLog.js';
import { distance } from './starmap.js';

export function createScanner() {
  return {
    cooldown: 0,
    pulses: [], // {x, y, r, maxR} expanding rings, drawn by render.js
  };
}

export function scannerReady(scanner) {
  return scanner.cooldown <= 0;
}

export function fireScanner(scanner, ship, world, log, onEvent) {
  if (scanner.cooldown > 0) return false;
  scanner.cooldown = SCAN_COOLDOWN_SECONDS;
  scanner.pulses.push({ x: ship.x, y: ship.y, r: 12, maxR: SCAN_RADIUS });
  onEvent('scan');

  let foundAnything = false;
  for (const planet of world.planets) {
    const d = distance(ship.x, ship.y, planet.x, planet.y);
    if (d - planet.radius <= CHART_RANGE && !planet.charted) {
      planet.charted = true;
      logAdd(log, DISCOVERY_LINES.chart(planet), 'discovery');
      onEvent('chart', planet);
      foundAnything = true;
    }
  }
  for (const site of world.sites) {
    const d = distance(ship.x, ship.y, site.x, site.y);
    if (d <= SCAN_RADIUS && !site.found) {
      site.found = true;
      logAdd(log, `Signal found near ${site.near}: ${site.type}. Fly close to collect it.`, 'discovery');
      onEvent('signal', site);
      foundAnything = true;
    }
  }
  if (!foundAnything) logAdd(log, 'Scan complete — nothing new in range. Push further out.', '');
  return true;
}

export function updateScanner(scanner, dt) {
  scanner.cooldown = Math.max(0, scanner.cooldown - dt);
  for (const pulse of scanner.pulses) pulse.r += 520 * dt;
  scanner.pulses = scanner.pulses.filter((p) => p.r < p.maxR);
}
