import test from 'node:test';
import assert from 'node:assert/strict';
import {newState} from '../BP/scripts/core.js';
import {recordResult, cleanRecentResults, recentResultsText, lastResultText} from '../BP/scripts/results.js';

function match(overrides = {}) {
  return {...newState(), phase:'running', roster:['가람','별','온'], runner:'별',
    round:1, seconds:3674, runnerRespawns:2, deaths:{'별':2,'가람':2,'온':1,'관전자':7}, ...overrides};
}

test('legacy cumulative wins stay intact without synthetic results', () => {
  const state = match({round:33,wins:{'별':11}});
  delete state.recentResults;
  assert.deepEqual(cleanRecentResults(state),[]);
  assert.equal(lastResultText(state),'');
  assert.match(recentResultsText(state,'별'), /아직 기록된 정식 경기가 없습니다/);
  assert.ok(recordResult(state,'runner'));
  assert.deepEqual(state.wins,{'별':11});
  assert.match(recentResultsText(state,'별'), /러너§r 1전 1승/);
});

test('recap stores an independent snapshot and counts only roster hunter deaths', () => {
  const state = match({routes:{nether:{x:8017}}, lobby:{x:506}, phase:'paused'});
  assert.ok(recordResult(state,'hunters'));
  state.roster.length = 0;
  state.deaths = {};
  state.runner = '다른 러너';
  const saved = JSON.parse(JSON.stringify(state));
  assert.deepEqual(saved.recentResults,[{round:1,seconds:3674,winner:'hunters',
    roster:['별','가람','온'],revives:2,hunterDeaths:3,mode:'classic',minutes:0,cause:'death'}]);
  assert.match(lastResultText(saved), /#1.*헌터 승리.*61:14.*3인/);
  const body = recentResultsText(saved,'가람');
  assert.match(body,/별.*부활 2회/);
  assert.match(body,/가람, 온.*사망 합계 3회/);
  assert.doesNotMatch(body,/8017|506|관전자|다른 러너/);
});

test('timed modes retain their original goal, limit and end reason after lobby settings change', () => {
  const state = match({config:{matchMode:'survival',matchMinutes:20},seconds:1200,resultCause:'timeout'});
  assert.ok(recordResult(state,'runner'));
  assert.match(lastResultText(state),/생존 20분.*러너 승리.*시간 만료/);
  state.round++;
  state.config = {matchMode:'speedrun',matchMinutes:30};
  state.seconds = 1800;
  assert.ok(recordResult(state,'hunters'));
  state.config = {};
  assert.match(lastResultText(state),/스피드런 30분.*헌터 승리.*시간 만료/);
  const text = recentResultsText(state,'별');
  assert.match(text,/스피드런 30분.*헌터 승리.*시간 만료/);
  assert.match(text,/생존 20분.*러너 승리.*시간 만료/);
  assert.doesNotMatch(text,/러너 최종 사망|드래곤 처치/);
});

test('legacy rows get classic labels and invalid mode data cannot inject form text', () => {
  const row = {round:1,roster:['가람','별'],seconds:65,winner:'runner',revives:0,hunterDeaths:0};
  const state = match({recentResults:[row]});
  assert.match(recentResultsText(state,'별'),/클래식.*드래곤 처치/);
  for (const bad of [{mode:'§a'}, {cause:'constructor'}, {mode:'survival',minutes:-1},
    {mode:'speedrun',minutes:13}, {mode:'classic',cause:'timeout'}]){
    assert.deepEqual(cleanRecentResults({...state,recentResults:[{...row,...bad}]}),[]);
  }
});

test('practice, reset, duplicate callbacks and invalid rosters do not create or replace a result', () => {
  const state = match();
  assert.ok(recordResult(state,'runner'));
  const first = structuredClone(state.recentResults);
  assert.equal(recordResult(state,'hunters'),false);
  for (const extra of [{practice:true}, {phase:'lobby'}, {phase:'ended'}, {roster:['별']},
    {roster:['별','별']}, {runner:'미참가'}, {roster:['별',...Array.from({length:8},(_,i)=>String(i))]},
    {seconds:NaN}, {round:2.5}, {roster:['별',null]}]) {
    assert.equal(recordResult({...state,round:2,...extra},'runner'),false);
  }
  assert.equal(recordResult({...state,round:2},'draw'),false);
  assert.deepEqual(state.recentResults,first);
});

test('last five official results track role changes and skip absences when computing a personal streak', () => {
  const state = match();
  function play(runner,winner,roster=['별','가람','온']){
    Object.assign(state,{runner,roster});
    assert.ok(recordResult(state,winner));
    state.round++;
  }
  play('별','runner');      // #1 drops out
  play('별','hunters');     // loss
  play('온','runner');      // loss
  play('별','runner');      // win
  play('온','runner',['온','가람']);
  play('가람','hunters');   // win
  assert.deepEqual(state.recentResults.map(row=>row.round),[6,5,4,3,2]);
  const text = recentResultsText(state,'별');
  assert.match(text,/2승 2패  ·  2연승/);
  assert.match(text,/러너§r 2전 1승.*헌터§r 2전 1승/);
  assert.doesNotMatch(text,/#1\b/);
  assert.match(recentResultsText(state,'가람'),/4연패/);
  assert.match(recentResultsText(state,'관전'),/참가한 기록이 없습니다/);
});

test('corrupt rows are dropped, ordered and stripped of unrelated fields on load', () => {
  const state = match();
  recordResult(state,'runner');
  const [row] = state.recentResults;
  assert.deepEqual(cleanRecentResults({...state,recentResults:'broken'}), []);
  state.round = 9;
  state.recentResults = [null, {...row,round:10}, {...row,round:3,seconds:-1}, {...row,round:4,practice:true},
    {...row,round:8,roster:['별','별']}, {...row,round:5,winner:'draw'}, {...row,id:123,location:{x:9}},
    {...row,round:6}, {...row,round:6,winner:'hunters'}, {...row,round:7}];
  assert.deepEqual(cleanRecentResults(state), [{...row,round:7},{...row,round:6},row]);
});

test('names cannot inject formatting, hide line breaks or trigger object prototype lookups', () => {
  for(const name of ['','  ','§c합격','환영\n축하','가\u202e','a'.repeat(33),'\ud800']){
    assert.equal(recordResult(match({roster:['별',name]}),'runner'),false);
  }
  const state = match({roster:['별','__proto__','constructor','💎']});
  assert.ok(recordResult(state,'hunters'));
  assert.equal(state.recentResults[0].hunterDeaths,0);
  assert.match(recentResultsText(state,'__proto__'),/1승 0패/);
});

test('worst-case eight-player, five-match history stays under five KiB of serialized state', () => {
  const roster = Array.from({length:8},(_,i)=>'가'.repeat(31)+String.fromCharCode(0xac00+i));
  const state = match({roster,runner:roster[0],seconds:Number.MAX_SAFE_INTEGER,
    deaths:{[roster[1]]:Number.MAX_SAFE_INTEGER},runnerRespawns:Number.MAX_SAFE_INTEGER});
  for(let n=5;n>=0;n--){
    state.round=Number.MAX_SAFE_INTEGER-n;
    assert.ok(recordResult(state,'hunters'));
  }
  assert.equal(state.recentResults.length,5);
  assert.ok(Buffer.byteLength(JSON.stringify({recentResults:state.recentResults})) < 5120);
});
