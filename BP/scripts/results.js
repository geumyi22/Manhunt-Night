import {clock, MAX_PLAYERS, MIN_PLAYERS} from './core.js';

// Stored with the round so one save commits the outcome, wins and recap together.
// A history row is an allowlist. Never persist live positions, route hints, or IDs.
const LIMIT = 5;
const MODE_LABEL = {classic:'클래식', survival:'생존', speedrun:'스피드런'};
const CAUSE_LABEL = {dragon:'드래곤 처치', death:'러너 최종 사망', timeout:'시간 만료'};
const count = n => Number.isSafeInteger(n) && n >= 0;
const validName = name => typeof name === 'string' && name.length <= 32 &&
  name.trim().length > 0 &&
  !/[\u0000-\u001f\u007f-\u009f§\u2028-\u202e\u2066-\u2069\ud800-\udfff]/u.test(name);
const validRoster = names => Array.isArray(names) &&
  names.length >= MIN_PLAYERS && names.length <= MAX_PLAYERS &&
  Array.from(names).every(validName) && new Set(names).size === names.length;

function readRow(row, currentRound) {
  if (!row || row.practice || !count(row.round) || row.round < 1 || row.round > currentRound ||
      !count(row.seconds) || !['runner', 'hunters'].includes(row.winner) ||
      !validRoster(row.roster) || !count(row.revives) || !count(row.hunterDeaths)) return null;
  const {round, seconds, winner, roster, revives, hunterDeaths} = row;
  const mode = row.mode ?? 'classic';
  const minutes = mode === 'classic' ? 0 : row.minutes;
  const cause = row.cause || (winner === 'runner' ? 'dragon' : 'death');
  if (!Object.keys(MODE_LABEL).includes(mode) || !Object.keys(CAUSE_LABEL).includes(cause) ||
      (mode !== 'classic' && (!count(minutes) || minutes < 5 || minutes > 180 || minutes % 5)) ||
      (cause === 'timeout' && mode === 'classic')) return null;
  return {round, seconds, winner, roster: [...roster], revives, hunterDeaths, mode, minutes, cause};
}

// Legacy worlds have only lifetime win totals. Never infer match details from them.
export function cleanRecentResults(state) {
  if (!Array.isArray(state?.recentResults) || !count(state.round)) return [];
  const unique = new Map();
  for (const raw of state.recentResults.slice(0, LIMIT * 2)) {
    const row = readRow(raw, state.round);
    if (row && !unique.has(row.round)) unique.set(row.round, row);
  }
  return [...unique.values()].sort((a,b) => b.round - a.round).slice(0, LIMIT);
}

export function recordResult(state, winner) {
  if (!state || state.practice || !['countdown','grace','running','paused'].includes(state.phase) ||
      !validRoster(state.roster) || !state.roster.includes(state.runner)) return false;
  const hunters = state.roster.filter(name => name !== state.runner);
  const hunterDeaths = hunters.reduce((sum, name) => {
    const n = state.deaths?.[name];
    return count(n) && Object.prototype.hasOwnProperty.call(state.deaths, name) ? sum + n : sum;
  }, 0);
  const row = readRow({
    round: state.round, seconds: state.seconds, winner, cause: state.resultCause,
    mode: state.config?.matchMode, minutes: state.config?.matchMinutes,
    roster: [state.runner, ...hunters], revives: state.runnerRespawns ?? 0, hunterDeaths
  }, state.round);
  if (!row) return false;
  const previous = cleanRecentResults(state);
  if (previous.some(match => match.round === row.round)) return false;
  state.recentResults = [row, ...previous].slice(0, LIMIT);
  return true;
}

function headline(row) {
  const winner = row.winner === 'runner' ? '§b러너 승리' : '§c헌터 승리';
  const mode = MODE_LABEL[row.mode] + (row.minutes ? ` ${row.minutes}분` : '');
  const timeout = row.cause === 'timeout' ? ' (시간 만료)' : '';
  return `§7#${row.round}§r  ${mode}  ·  ${winner}§r${timeout}  ·  ${clock(row.seconds)}  ·  ${row.roster.length}인`;
}

export function lastResultText(state) {
  const latest = cleanRecentResults(state)[0];
  return latest ? headline(latest) : '';
}

export function recentResultsText(state, playerName) {
  const rows = cleanRecentResults(state);
  if (!rows.length)
    return '아직 기록된 정식 경기가 없습니다.\n정식 경기가 끝나면 이 월드의 최근 5경기가 표시됩니다.\n\n§7연습과 중도 초기화는 제외됩니다. 기존 누적 승수는 전적에서 확인하세요.§r';

  const played = [];
  const reports = rows.map(row => {
    const [runner, ...hunters] = row.roster;
    const detail = row.cause === 'timeout' ? '' : '  ·  ' + CAUSE_LABEL[row.cause];
    const lines = [headline(row) + detail, `§b러너§r ${runner}  ·  부활 ${row.revives}회`,
      `§c헌터§r ${hunters.join(', ')}  ·  사망 합계 ${row.hunterDeaths}회`];
    if (row.roster.includes(playerName)) {
      const isRunner = playerName === runner;
      const won = (row.winner === 'runner') === isRunner;
      played.push({isRunner, won});
    }
    return lines.join('\n');
  });
  const header = [`§e최근 정식 ${rows.length}경기§r  ·  이 월드 기준`];
  if (!played.length) header.push('최근 경기 중 참가한 기록이 없습니다.');
  else {
    const wins = played.filter(game => game.won).length;
    const asRunner = played.filter(game => game.isRunner);
    const runnerWins = asRunner.filter(game => game.won).length;
    const current = played[0].won;
    let streak = 1;
    while (streak < played.length && played[streak].won === current) streak++;
    const trend = streak > 1 ? `${streak}연${current ? '승' : '패'}` : `직전 ${current ? '승리' : '패배'}`;
    header.push(`내 전적  ${wins}승 ${played.length - wins}패  ·  ${trend}`,
      `§b러너§r ${asRunner.length}전 ${runnerWins}승  ·  §c헌터§r ${played.length - asRunner.length}전 ${wins - runnerWins}승`,
      '§7위 통계는 아래에서 내가 참가한 경기만 집계합니다.§r');
  }
  return [header.join('\n'), ...reports].join('\n\n');
}
