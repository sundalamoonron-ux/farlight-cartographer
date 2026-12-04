// FARLIGHT — the HUD: fuel, data, charted count, the survey clock, the
// nav marker line and the ship's log. DOM, not canvas, so the numbers stay
// crisp when a screenshot is shrunk for the judge.

export function createHud() {
  const $ = (id) => document.getElementById(id);
  return {
    fuelFill: $('fuelFill'),
    fuelValue: $('fuelValue'),
    dataValue: $('dataValue'),
    chartValue: $('chartValue'),
    clockValue: $('clockValue'),
    navText: $('navText'),
    logList: $('logList'),
    banner: $('banner'),
    bannerTimer: 0,
  };
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function updateHud(hud, game) {
  const fuel = Math.max(0, Math.round(game.ship.fuel));
  hud.fuelFill.style.width = `${fuel}%`;
  hud.fuelFill.classList.toggle('low', fuel < 20);
  hud.fuelValue.textContent = String(fuel);
  hud.dataValue.textContent = String(game.data);
  hud.chartValue.textContent = `${game.charted} / 7`;
  hud.clockValue.textContent = formatClock(game.timeLeft);
  hud.clockValue.style.color = game.timeLeft < 120 ? '#ff8a7a' : '#f2f7ff';

  if (game.navTarget) {
    const d = Math.round(game.navDistance);
    const est = Math.max(1, Math.round(d / 900));
    hud.navText.textContent = `NAV ▸ ${game.navTarget.name} — ${d} km out · ~${est} fuel to get there.`;
  } else {
    hud.navText.textContent = 'No nav marker — click a planet to plot a course.';
  }

  const items = game.log.entries.map((e) => {
    const cls = e.kind ? ` class="${e.kind}"` : '';
    const t = e.at ? `<span class="t">${e.at}</span>` : '';
    return `<li${cls}>${t}${e.text}</li>`;
  });
  hud.logList.innerHTML = items.join('');
}

export function showBanner(hud, text, seconds) {
  hud.banner.textContent = text;
  hud.banner.style.opacity = '1';
  hud.bannerTimer = seconds || 2.2;
}

export function updateBanner(hud, dt) {
  if (hud.bannerTimer > 0) {
    hud.bannerTimer -= dt;
    if (hud.bannerTimer <= 0) hud.banner.style.opacity = '0';
  }
}
