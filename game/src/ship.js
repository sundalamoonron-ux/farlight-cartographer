// FARLIGHT — the survey skiff Kestrel. Newtonian-lite flight: thrust adds
// velocity, a whisper of drag keeps it honest, and the ship keeps drifting
// after the burn stops. Every burn costs fuel, so a route is a decision.

import { SHIP_THRUST, SHIP_TURN, SHIP_DRAG, SHIP_MAX_SPEED, FUEL_BURN_PER_SECOND, START_FUEL } from './config.js';

export function createShip(x, y) {
  return {
    x, y,
    vx: 0, vy: 0,
    angle: -Math.PI / 2, // nose up
    fuel: START_FUEL,
    thrusting: false,
    flame: 0, // 0..1, how hard the engine shows
  };
}

export function updateShip(ship, input, dt) {
  const turningLeft = input.isDown('a', 'ArrowLeft');
  const turningRight = input.isDown('d', 'ArrowRight');
  if (turningLeft) ship.angle -= SHIP_TURN * dt;
  if (turningRight) ship.angle += SHIP_TURN * dt;

  const wantThrust = input.isDown('w', 'ArrowUp');
  const braking = input.isDown('s', 'ArrowDown');
  ship.thrusting = false;
  if (wantThrust && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP_THRUST * dt;
    ship.vy += Math.sin(ship.angle) * SHIP_THRUST * dt;
    ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_PER_SECOND * dt);
    ship.thrusting = true;
    ship.flame = Math.min(1, ship.flame + dt * 8);
  } else {
    ship.flame = Math.max(0, ship.flame - dt * 6);
  }
  if (braking) {
    // Retro burn: kills velocity fast, costs the same fuel as thrust.
    const sp = Math.hypot(ship.vx, ship.vy);
    if (sp > 1 && ship.fuel > 0) {
      const kill = Math.min(sp, SHIP_THRUST * 1.4 * dt);
      ship.vx -= (ship.vx / sp) * kill;
      ship.vy -= (ship.vy / sp) * kill;
      ship.fuel = Math.max(0, ship.fuel - FUEL_BURN_PER_SECOND * dt);
      ship.flame = Math.min(1, ship.flame + dt * 4);
    }
  }

  // Gentle drag, then a hard speed cap so the ship never outruns the map.
  const drag = Math.max(0, 1 - SHIP_DRAG * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_MAX_SPEED) {
    ship.vx = (ship.vx / speed) * SHIP_MAX_SPEED;
    ship.vy = (ship.vy / speed) * SHIP_MAX_SPEED;
  }

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  return ship;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
