import test from 'node:test';
import assert from 'node:assert/strict';
import {findSafeGroundStart,safeGroundAt,safeFloorId} from '../BP/scripts/start-ground.js';
function dimension({groundY=64,surface='minecraft:stone',blockOverride=()=>undefined,topOverride=null}={}){
 return {heightRange:{min:-64,max:320},
  getTopmostBlock({x,z}){return topOverride?topOverride(x,z):{location:{y:groundY}};},
  getBlock(pos){const extra=blockOverride(pos);
   if(extra!==undefined)return extra===null?undefined:{typeId:extra,isLiquid:extra==='minecraft:water'||extra==='minecraft:lava',isWaterlogged:false};
   const type=pos.y===groundY?surface:'minecraft:air';return {typeId:type,isLiquid:false,isWaterlogged:false};
  }};
}
test('Y100 above ground is corrected to standing Y65',()=>{
 assert.deepEqual(findSafeGroundStart(dimension(),{x:12.5,y:100,z:4.5}),{x:12.5,y:65,z:4.5});
});
test('old Y304 lobby platform is never chosen as ground for a match',()=>{
 const d=dimension({topOverride:()=>({location:{y:309}}),blockOverride:({x,y,z})=>
  y===304&&Math.abs(x-12)<11&&Math.abs(z-4)<11?'minecraft:cyan_concrete':undefined});
 assert.deepEqual(findSafeGroundStart(d,{x:12.5,y:100,z:4.5},{x:12.5,y:305,z:4.5}),{x:12.5,y:65,z:4.5});
});
test('unsafe terrain surfaces are not accepted as match landing',()=>{
 for(const type of ['minecraft:lava','minecraft:magma_block','minecraft:powder_snow','minecraft:oak_leaves',
  'minecraft:ice','minecraft:farmland','minecraft:oak_fence'])assert(!safeFloorId(type));
});
test('unloaded ground and no valid natural ground both fail closed',()=>{
 assert.equal(findSafeGroundStart(dimension({topOverride:()=>undefined}),{x:1,y:100,z:1}),null);
 assert.equal(findSafeGroundStart(dimension({surface:'minecraft:lava'}),{x:1,y:100,z:1}),null);
});
test('changed terrain selects the first safe nearby column without modifying blocks',()=>{
 const d=dimension({blockOverride:({x,y})=>x===10&&y===64?'minecraft:lava':undefined});
 assert.deepEqual(findSafeGroundStart(d,{x:10.5,y:100,z:10.5}),{x:12.5,y:65,z:10.5});
});
test('blocked head space, water and absent footing reject an otherwise valid start',()=>{
 const p={x:1.5,y:65,z:1.5};
 assert.equal(safeGroundAt(dimension({blockOverride:({x,y,z})=>x===1&&y===66&&z===1?'minecraft:stone':undefined}),p),false);
 assert.equal(safeGroundAt(dimension({blockOverride:({x,y,z})=>x===1&&y===65&&z===1?'minecraft:water':undefined}),p),false);
});

const origin={x:0.5,y:65,z:0.5};
test('v1.8: lava, obstructed heads and solid walls do not count as adjacent safe exits',()=>{
 for(const [level,hazard] of [[64,'minecraft:lava'],[64,'minecraft:water'],[64,'minecraft:cactus'],
  [65,'minecraft:stone'],[66,'minecraft:stone']]){
  const d=dimension({blockOverride:({x,y,z})=>y===63?'minecraft:stone':
   (x||z)&&y===level?hazard:undefined});
  assert.equal(safeGroundAt(d,origin),false,hazard+' at '+level);
 }
});
test('v1.8: two accessible exits including a step down remain enough',()=>{
 const d=dimension({blockOverride:({x,y,z})=>{
  if(z&&y===65)return 'minecraft:stone';
  if(x<0&&y===64)return 'minecraft:air';
  if(x<0&&y===63)return 'minecraft:sandstone';
 }});
 assert.equal(safeGroundAt(d,origin),true);
});
test('v1.8: stacked sand and gravel need physical support under the entire stack',()=>{
 for(const base of ['minecraft:air','minecraft:short_grass','minecraft:water',null,'minecraft:sandstone']){
  const d=dimension({surface:'minecraft:sand',blockOverride:({y})=>
   y===63?'minecraft:gravel':y===62?'minecraft:red_sand':y===61?base:undefined});
  assert.equal(safeGroundAt(d,origin),base==='minecraft:sandstone',String(base));
 }
});
test('v1.8: unsafe surfaces may not divert a start into a sealed cave below',()=>{
 for(const hazard of ['minecraft:lava','minecraft:powder_snow','minecraft:water','mod:unknown',null]){
  const d=dimension({blockOverride:({x,y,z})=>y===64&&!x&&!z?hazard:y===14?'minecraft:stone':undefined});
  assert.deepEqual(findSafeGroundStart(d,{x:0,y:100,z:0}),{x:2.5,y:65,z:0.5},String(hazard));
  // An explicit valid saved anchor is still respected.
  assert.deepEqual(findSafeGroundStart(d,{x:0,y:15,z:0}),{x:.5,y:15,z:.5});
 }
});
test('v1.8: dense leaf canopy and passable plants can still yield a natural start',()=>{
 const d=dimension({topOverride:()=>({location:{y:80}}),blockOverride:({y})=>
  y>=70&&y<=80?'minecraft:oak_leaves':y===65?'minecraft:short_grass':undefined});
 assert.deepEqual(findSafeGroundStart(d,{x:0,y:100,z:0}),origin);
});
test('v1.8: the lowest loaded floor and negative fractional anchors are handled',()=>{
 const d=dimension({groundY:-64,surface:'minecraft:bedrock'});
 assert.deepEqual(findSafeGroundStart(d,{x:-0.2,y:100,z:-3.7}),{x:-0.5,y:-63,z:-3.5});
});
test('v1.8: bad surface search costs one block per candidate instead of a full depth scan',()=>{
 let reads=0;
 const d=dimension({surface:'minecraft:lava',blockOverride:()=>{reads++;}});
 assert.equal(findSafeGroundStart(d,{x:1,y:100,z:1}),null);
 assert.ok(reads<=26,'block reads: '+reads);
});
test('v1.8: a step down still requires head clearance while leaving the central block',()=>{
 const d=dimension({blockOverride:({x,y,z})=>{
  if(x||z)return y===63||y===66?'minecraft:stone':'minecraft:air';
 }});
 assert.equal(safeGroundAt(d,origin),false);
});
test('v1.8: a mountain directly below the lobby is valid with exactly two blocks of clearance',()=>{
 const d=dimension({groundY:301,topOverride:()=>({location:{y:304}}),
  blockOverride:({y})=>y===304?'minecraft:cyan_concrete':undefined});
 assert.deepEqual(findSafeGroundStart(d,{x:0,y:100,z:0},{x:0,y:305,z:0}),{x:.5,y:302,z:.5});
});
