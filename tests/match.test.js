import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeConfig,unlockAfter} from '../BP/scripts/core.js';
import {matchOptions,matchFormOptions,matchLimit,matchTitle,timedWinner,matchGoal} from '../BP/scripts/match.js';
import {recipeTimes} from '../BP/scripts/tracker-crafting.js';

test('old world defaults do not silently introduce timed victory, readiness or revised pacing',()=>{
 const legacy=normalizeConfig({grace:120,features:{craftCompass:false},trackerDelayMinutes:25},true);
 assert.equal(legacy.trackerMode,'hud');assert.equal(unlockAfter(legacy),1500);
 assert.equal(legacy.requireReady,false);assert.equal(legacy.grace,120);assert.equal(legacy.wildRespawnBase,3);
 assert.equal(matchLimit(legacy),0);assert.equal(timedWinner(legacy,100000),null);assert.equal(matchTitle(legacy),'클래식');
 assert.deepEqual(recipeTimes(legacy),{reveal:1200,auto:2400});
});
test('all 36 selectable deadlines have exact second boundaries in both timed modes',()=>{
 for(const matchMode of ['speedrun','survival'])for(let m=5;m<=180;m+=5){
  const config=normalizeConfig({matchMode,matchMinutes:m});
  assert.equal(matchLimit(config),m*60);assert.equal(timedWinner(config,m*60-1),null);
  assert.equal(timedWinner(config,m*60),matchMode==='speedrun'?'hunters':'runner');
  assert.match(matchTitle(config),new RegExp(m+'분'));assert.ok(matchGoal(config).length>10);
 }
});
test('malformed form responses are rejected, malformed persisted match options recover safely',()=>{
 for(const v of [null,[],[0,5,true],[1,181,false,true],[1,13,true,false],['1',15,true,true],[3,30,true,false],[2,30,1,true],[2,30,true,'true'],[1,0,true,false],[-1,10,true,false]])
  assert.equal(matchFormOptions(v),null);
 assert.deepEqual(matchFormOptions([1,5,true,false]),{matchMode:'survival',matchMinutes:5,scaleTracker:true,requireReady:false});
 assert.deepEqual(matchOptions({matchMode:'oops',matchMinutes:NaN,requireReady:1}),matchOptions());
});
test('timed random, compass and HUD pacing respect disabled/earlier choices and restore classic values',()=>{
 const c=normalizeConfig({matchMode:'speedrun',matchMinutes:5});
 assert.deepEqual(recipeTimes(c),{reveal:100,auto:200});assert.equal(unlockAfter(c),100);
 assert.deepEqual(recipeTimes({...c,trackerRevealMinutes:1,trackerAutoMinutes:2}),{reveal:60,auto:120});
 assert.equal(unlockAfter({...c,features:{trackerDelay:false}}),0);
 for(const original of [{...c,scaleTracker:false},{...c,matchMode:'classic'}]){
  assert.deepEqual(recipeTimes(original),{reveal:1200,auto:2400});assert.equal(unlockAfter(original),900);
 }
 assert.equal(c.trackerRevealMinutes,20);assert.equal(c.trackerAutoMinutes,40);
});
