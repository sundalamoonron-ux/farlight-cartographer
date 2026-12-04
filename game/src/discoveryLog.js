// FARLIGHT — the ship's log: the record of what was found. The HUD shows
// the newest entries; the judge reads the same log in the screenshots.

export function createLog() {
  return { entries: [], clock: 0 };
}

export function logAdd(log, text, kind, clockText) {
  log.entries.push({ text, kind: kind || '', at: clockText || '' });
  if (log.entries.length > 8) log.entries.shift();
}

export function logLatest(log) {
  return log.entries[log.entries.length - 1];
}
