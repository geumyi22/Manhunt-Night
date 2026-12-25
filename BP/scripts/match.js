// Timed games use the active round clock. Never rewrite the user's classic pacing.
export const MODES = ['classic','survival','speedrun'];
export const MODE_TITLES = ['클래식','생존','스피드런'];
export const validMinutes = n => Number.isInteger(n) && n >= 5 && n <= 180 && n % 5 === 0;

export function matchOptions(config = {}) {
  return {
    matchMode: MODES.includes(config.matchMode) ? config.matchMode : 'classic',
    matchMinutes: validMinutes(config.matchMinutes) ? config.matchMinutes : 60,
    scaleTracker: config.scaleTracker !== false,
    requireReady: config.requireReady === true
  };
}

export function matchLimit(config) {
  return (config.matchMode === 'survival' || config.matchMode === 'speedrun') && validMinutes(config.matchMinutes)
    ? config.matchMinutes * 60 : 0;
}
export function matchTitle(config) {
  return matchLimit(config) ? MODE_TITLES[MODES.indexOf(config.matchMode)] + ' ' + config.matchMinutes + '분' : '클래식';
}
export function matchGoal(config) {
  if (config.matchMode === 'survival') return '시간이 끝날 때까지 생존하거나 드래곤을 처치하면 러너 승리';
  if (config.matchMode === 'speedrun') return '제한 시간 안에 드래곤을 처치하면 러너 승리, 시간 만료 시 헌터 승리';
  return '시간 제한 없이 드래곤을 처치하면 러너 승리';
}
// Upper bounds only. An earlier configured unlock and disabled auto-grant always win.
export function pacedSeconds(config, normalSeconds, autoGrant = false) {
  const limit = matchLimit(config);
  if (!limit || config.scaleTracker === false) return normalSeconds;
  return Math.min(normalSeconds, Math.floor(limit * (autoGrant ? 2 : 1) / 3));
}
export function timedWinner(config, seconds) {
  const end = matchLimit(config);
  return end && seconds >= end ? (config.matchMode === 'survival' ? 'runner' : 'hunters') : null;
}
export function matchFormOptions(values) {
  if (!Array.isArray(values) || values.length !== 4) return null;
  const [mode,matchMinutes,scaleTracker,requireReady] = values;
  if (!Number.isInteger(mode) || !MODES[mode] || !validMinutes(matchMinutes) ||
      typeof scaleTracker !== 'boolean' || typeof requireReady !== 'boolean') return null;
  return {matchMode:MODES[mode],matchMinutes,scaleTracker,requireReady};
}
