import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {getQuickJS} from 'quickjs-emscripten';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=process.argv[2]?path.resolve(process.argv[2]):path.join(here,'../../BP/scripts');
const engine=await getQuickJS();
const real=Object.fromEntries(fs.readdirSync(root).filter(n=>n.endsWith('.js')).sort().map(n=>[n,fs.readFileSync(path.join(root,n),'utf8')]));
const files={...real,'@minecraft/server':fs.readFileSync(path.join(here,'mock-server.js'),'utf8'),'@minecraft/server-ui':fs.readFileSync(path.join(here,'mock-ui.js'),'utf8')};
const digest=crypto.createHash('sha256').update(JSON.stringify(real)).digest('hex');
function testRound(mode,n,portable){
 const rt=engine.newRuntime(), loaded=[];
 rt.setMemoryLimit(64*1024*1024);
 rt.setMaxStackSize(768*1024);
 rt.setModuleLoader(name=>{loaded.push(name);if(!Object.hasOwn(files,name))throw Error('Missing: '+name);return files[name];});
 const vm=rt.newContext();
 function run(text,module=false){
  const obj=vm.unwrapResult(vm.evalCode(text,module?'entry.js':'sim.js',{type:module?'module':'global'}));
  try{
   const result=vm.dump(obj);
   while(rt.hasPendingJob())vm.unwrapResult(rt.executePendingJobs());
   return result;
  } finally{obj.dispose();}
 }
 const cmd=(command,i=0,...answers)=>run('sim.send('+JSON.stringify(command)+','+i+','+JSON.stringify(answers)+')');
 const state=()=>JSON.parse(run("sim.props['mh:state']"));
 const tick=n=>run('sim.advance('+n+')');
 const last=()=>run('sim.forms[sim.forms.length-1]');
 const pick=selection=>({selection,canceled:false});
 try{
  const fixture={schema:1,config:{configVersion:2,grace:60},phase:'lobby',round:1,choice:'Host',host:'Host',
   wins:{Host:3},worldMode:portable?'portable':'classic',lobbyBuilt:true,lobby:{x:0.5,y:305,z:0.5},start:{x:0.5,y:portable?100:65,z:0.5}};
  run(`
   globalThis.sim={n:${n},tick:0,handlers:{},queue:[],intervals:[],broadcast:[],forms:[],answers:[],logs:[],writes:0,
    props:{'mh:state':${JSON.stringify(JSON.stringify(fixture))}},cmds:{},items:{},
    emit(k,e){for(const fn of this.handlers[k])fn(e);},
    send(name,id,choices){
     this.answers.push(...choices);
     const ans=this.cmds['mh:'+name]({sourceEntity:this.actors[id]});
     if(ans.status!==0)throw Error('command rejected '+name);
     this.flush();
    },
    flush(){const work=this.queue.splice(0);for(const fn of work)fn();},
    advance(count){while(count-->0){this.tick++;this.flush();for(const timer of this.intervals)if(this.tick%timer.n===0)timer.fn();}}
   };
   globalThis.console={warn:(...args)=>sim.logs.push(args.join(' '))};void 0;
  `);
  // No imports removed, no internal functions exposed, no source replacements.
  run("import './main.js'",true);
  assert.deepEqual([...new Set(loaded)].sort(),Object.keys(files).sort());
  run(`
   sim.emit('system.startup',{itemComponentRegistry:{registerCustomComponent(k,v){if(k in sim.items)throw Error('duplicate item');sim.items[k]=v;}},
   customCommandRegistry:{registerCommand(spec,fn){if(spec.name in sim.cmds)throw Error('duplicate command');sim.cmds[spec.name]=fn;}}});
   sim.emit('after.worldLoad',{});
  `);
  const totals=run('[Object.keys(sim.cmds).length,Object.keys(sim.items).length,Object.keys(sim.handlers).length,sim.intervals.length]');
  assert.deepEqual(totals,[13,3,11,5]);
  cmd('menu',0,pick(1),{canceled:false,formValues:[mode==='survival'?1:2,5,true,true]});
  assert.equal(state().config.matchMode,mode);
  cmd('brief',1);
  assert.match(last().body,/01:40.*03:20/);
  cmd('menu',0,pick(0),pick(1));
  assert.equal(state().phase,'lobby');
  assert(run("sim.actors.every(p=>p.slots[17]?.amount===3)"));
  for(let i=0;i<n;i++)cmd('ready',i);
  cmd('menu',0,pick(0),pick(1));
  assert.equal(state().phase,'countdown');
  tick(99);assert.equal(state().phase,'countdown');tick(1);assert.equal(state().phase,'grace');
  assert.equal(run('sim.actors[0].location.y'),65);
  tick(60*20);assert.equal(state().phase,'running');
  assert(run('sim.actors.every(p=>p.location.y===65&&p.enabled)'));
  tick(39*20);assert.equal(state().seconds,99);
  cmd('trackerrecipe',1);assert.match(last().body,/비공개/);
  tick(20);assert.equal(state().seconds,100);
  cmd('trackerrecipe',1);assert.match(last().body,/내 가방/);
  cmd('menu',0,pick(0));assert.equal(state().phase,'paused');
  tick(40);assert.equal(state().seconds,100);
  cmd('menu',0,pick(0));assert.equal(state().phase,'running');
  tick(99*20);assert.equal(state().trackerCraft.completion,null);
  tick(20);assert.equal(state().trackerCraft.completion,'auto');
  const counts=run("sim.actors.map(p=>p.slots.filter(it=>it?.typeId.startsWith('mh:tracker_')).length)");
  assert.deepEqual(counts,[0,...Array(n-1).fill(1)]);
  tick(99*20+19);assert.equal(state().phase,'running');assert.equal(state().seconds,299);
  tick(2);assert.equal(state().phase,'ended');assert.equal(state().seconds,300);
  assert.equal(state().recentResults.length,1);assert.equal(state().recentResults[0].cause,'timeout');
  assert.equal(state().recentResults[0].winner,mode==='survival'?'runner':'hunters');
  assert.equal(state().wins.Host,mode==='survival'?4:3);
  if(mode==='speedrun')for(let i=1;i<n;i++)assert.equal(state().wins['Hunter'+i],1);
  cmd('history',1);assert.match(last().body,/시간 만료/);assert.match(last().body,/05:00/);
  assert.equal(run('sim.answers.length'),0);
  const logs=run('sim.logs');assert.equal(logs.length,1,logs.join('\n'));assert.match(logs[0],/LOADED/);
  return {mode,n,portable,modules:Object.keys(real).length,commands:totals[0],components:totals[1],events:totals[2],intervals:totals[3],
    trackerCounts:counts,ticks:run('sim.tick'),forms:run('sim.forms.length'),saves:run('sim.writes'),winner:state().recentResults[0].winner,errors:logs.length-1};
 } catch(e){
  console.error('Unexpected result',String(e),run('JSON.stringify({logs:sim.logs,forms:sim.forms.slice(-1),messages:sim.broadcast.slice(-3)})'));
  throw e;
 } finally{vm.dispose();rt.dispose();}
}
console.log(JSON.stringify({engine:'quickjs-emscripten',version:JSON.parse(fs.readFileSync(path.join(here,'node_modules/quickjs-emscripten/package.json'))).version,
 modulesSha256:digest,results:[testRound('survival',2,true),testRound('speedrun',8,false)]},null,2));
