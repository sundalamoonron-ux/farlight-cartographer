// FARLIGHT — A Cartographer's Run: every tunable number and every world
// of the Veridian Reach lives here, so a balance pass touches one file.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const WORLD_W = 4200;
export const WORLD_H = 3200;
export const WORLD_SEED = 20261204;

export const MISSION_SECONDS = 720; // 12:00 survey window
export const START_FUEL = 100;
export const FUEL_BURN_PER_SECOND = 2.4; // thrusting
export const SCOOP_RATE_PER_SECOND = 7; // inside Ember's scoop ring
export const RELAY_TRADE_DATA = 10; // data spent per trade
export const RELAY_TRADE_FUEL = 30; // fuel gained per trade
export const SCAN_RADIUS = 430;
export const SCAN_COOLDOWN_SECONDS = 2.5;
export const CHART_RANGE = 300; // scan must reach a planet to chart it
export const SITE_COLLECT_RANGE = 78;
export const RELAY_DOCK_RANGE = 110;
export const SCOOP_RANGE = 300; // distance from Ember's centre

export const SHIP_THRUST = 260; // px per second squared
export const SHIP_TURN = 3.4; // radians per second
export const SHIP_DRAG = 0.1; // per second, gentle so drift is felt
export const SHIP_MAX_SPEED = 340;

// Home: the Farlight Relay, where the survey starts and must end.
export const HOME = { x: 2100, y: 1650, name: 'Farlight Relay' };

// The seven chartable worlds. Positions are hand-placed so the map reads
// as a route: a near pair to learn on, a far rim that rewards going further.
export const PLANETS = [
  { name: 'Vell', kind: 'ocean world', color: '#2fa8a0', glow: '#5fe8dc', radius: 64, x: 2480, y: 1330, blurb: 'a teal ocean under thin cloud' },
  { name: 'Threnody', kind: 'frozen world', color: '#bcd8ee', glow: '#e8f4ff', radius: 52, x: 1690, y: 1180, blurb: 'ice plains that sing in the wind' },
  { name: 'Cinder', kind: 'volcanic world', color: '#e05a2a', glow: '#ff9a5c', radius: 58, x: 2920, y: 1980, blurb: 'lava rivers under a sulphur sky' },
  { name: 'Marrow', kind: 'ringed ruin', color: '#9a86c8', glow: '#cbb8f2', radius: 46, x: 1330, y: 1960, blurb: 'a dead ring station, still warm' },
  { name: 'Halcyon', kind: 'garden world', color: '#58b368', glow: '#8fe8a4', radius: 60, x: 3260, y: 1150, blurb: 'green valleys and slow rivers' },
  { name: 'Pale', kind: 'ice giant', color: '#7fc4d8', glow: '#b8e8f2', radius: 84, x: 1150, y: 2680, blurb: 'pale bands over a frozen heart', ringed: true },
  { name: 'Ember', kind: 'gas giant', color: '#e8a33c', glow: '#ffd166', radius: 96, x: 3050, y: 2690, blurb: 'amber storms — scoop fuel here', ringed: true, scoop: true },
];

// Sites worth reaching: one or two near each world. Found by scanning,
// collected by flying close. Each carries its own discovery line.
export const SITES = [
  { type: 'anomaly', near: 'Vell', dx: 150, dy: -120, data: 12, text: 'Anomaly: a signal that answers back in your own voice.' },
  { type: 'cache', near: 'Vell', dx: -170, dy: 140, data: 8, fuel: 18, text: 'Cache: a sealed fuel drum, left by a surveyor before you.' },
  { type: 'derelict', near: 'Threnody', dx: 130, dy: 110, data: 16, text: 'Derelict: the freighter Sable, crew gone, logs intact.' },
  { type: 'anomaly', near: 'Cinder', dx: -140, dy: -130, data: 14, text: 'Anomaly: lava that flows uphill, against the magnetics.' },
  { type: 'derelict', near: 'Marrow', dx: 120, dy: -90, data: 18, text: 'Derelict: the ring station Marrow, its gardens still lit.' },
  { type: 'cache', near: 'Halcyon', dx: -150, dy: 120, data: 8, fuel: 18, text: 'Cache: seed vaults, cold and patient, worth the detour.' },
  { type: 'anomaly', near: 'Halcyon', dx: 160, dy: -100, data: 12, text: 'Anomaly: a river that runs in a perfect circle.' },
  { type: 'derelict', near: 'Pale', dx: 170, dy: 130, data: 16, text: 'Derelict: an ice hauler, its hold full of frozen charts.' },
  { type: 'anomaly', near: 'Ember', dx: -190, dy: -140, data: 14, text: 'Anomaly: lightning that spells out old coordinates.' },
  { type: 'cache', near: 'Ember', dx: 200, dy: 150, data: 8, fuel: 22, text: 'Cache: a tanker’s spare bladder, still three-quarters full.' },
];

export const DISCOVERY_LINES = {
  chart: (p) => `Charted ${p.name} — ${p.blurb}.`,
  trade: (d, f) => `Relay trade: ${d} survey data for +${f} fuel.`,
  scoop: 'Scooping Ember’s upper clouds — fuel rising.',
  lowFuel: 'Warning: fuel below 20. Plot a course to Ember or the relay.',
  start: 'Survey window open. Chart all seven worlds, then come home.',
};
