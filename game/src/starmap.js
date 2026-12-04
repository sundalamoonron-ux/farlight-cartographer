// FARLIGHT — the Veridian Reach itself: starfield, nebulae, the seven
// worlds and their sites, and the home relay. Built once from the fixed
// seed, so the map is the same Reach on every load.

import { WORLD_W, WORLD_H, WORLD_SEED, PLANETS, SITES, HOME } from './config.js';
import { mulberry32, range } from './random.js';

export function createWorld() {
  const rng = mulberry32(WORLD_SEED);

  const stars = [];
  for (let i = 0; i < 520; i++) {
    stars.push({
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      r: range(rng, 0.5, 1.9),
      tw: range(rng, 0, Math.PI * 2),
      layer: rng() < 0.5 ? 0.35 : 1, // parallax depth
    });
  }

  const nebulae = [];
  const nebulaColors = ['rgba(74, 60, 140, 0.20)', 'rgba(30, 90, 110, 0.18)', 'rgba(140, 60, 90, 0.14)', 'rgba(40, 70, 140, 0.16)'];
  for (let i = 0; i < 14; i++) {
    nebulae.push({
      x: rng() * WORLD_W,
      y: rng() * WORLD_H,
      r: range(rng, 260, 620),
      color: nebulaColors[i % nebulaColors.length],
    });
  }

  const planets = PLANETS.map((def) => ({
    ...def,
    charted: false,
    sites: [],
  }));
  const byName = new Map(planets.map((p) => [p.name, p]));
  const sites = SITES.map((def) => {
    const planet = byName.get(def.near);
    const site = {
      ...def,
      x: planet.x + def.dx,
      y: planet.y + def.dy,
      found: false, // revealed by a scan
      collected: false,
    };
    planet.sites.push(site);
    return site;
  });

  return {
    stars,
    nebulae,
    planets,
    sites,
    home: { ...HOME },
    bounds: { w: WORLD_W, h: WORLD_H },
  };
}

export function planetByName(world, name) {
  return world.planets.find((p) => p.name === name);
}

export function chartedCount(world) {
  return world.planets.filter((p) => p.charted).length;
}

export function allCharted(world) {
  return world.planets.every((p) => p.charted);
}

export function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}
