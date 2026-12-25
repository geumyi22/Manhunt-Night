// Host-independent contract mocks. Synthetic grass, in-memory inventories & dynamic properties only.
const env=globalThis.sim;
const noop=()=>{};
const events=(prefix,keys)=>Object.fromEntries(keys.split(' ').map(name=>[name,{subscribe(fn){
 const key=prefix+'.'+name;
 (env.handlers[key]??=[]).push(fn);
}}]));
const dims=Object.fromEntries(['overworld','nether','the_end'].map(key=>[key,{
 id:'minecraft:'+key,heightRange:{min:-64,max:320},runCommand:noop,
 getTopmostBlock:()=>({location:{y:64}}),
 getBlock:({x,y,z})=>({location:{x,y,z}, typeId:y===64?'minecraft:grass_block':'minecraft:air',isAir:y!==64,isLiquid:false,isWaterlogged:false,isSolid:y===64}),
}]));
export const GameMode={Adventure:'adventure',Survival:'survival',Spectator:'spectator'},
 ItemLockMode={none:'none',inventory:'inventory',slot:'slot'}, InputPermissionCategory={Movement:'Movement'},
 CommandPermissionLevel={Any:0,Host:3},CustomCommandStatus={Success:0,Failure:1},
 EquipmentSlot={Head:'Head',Chest:'Chest',Legs:'Legs',Feet:'Feet',Offhand:'Offhand'};
export class ItemStack {
 constructor(typeId,amount=1){Object.assign(this,{typeId,amount,keepOnDeath:false,lockMode:'none',lore:[]});}
 setLore(lines){this.lore=Array.from(lines);}
 getLore(){return this.lore;}
 getDynamicPropertyIds(){return [];}
 getComponent(){}
}
export class Player {
 constructor(index){
  this.name=index?'Hunter'+index:'Host';this.id='actor'+index;this.typeId='minecraft:player';this.isValid=true;this.selectedSlotIndex=0;
  this.effects=new Map();this.props=new Map();this.messages=[];this.enabled=true;
  this.dimension=dims.overworld;this.location={x:1,y:65,z:2};this.yaw=45*index;
  this.camera={clear:noop};this.inputPermissions={setPermissionCategory:(name,value)=>this.enabled=value};
  this.onScreenDisplay={setTitle:t=>this.title=t,setActionBar:t=>this.hud=t};
  const slots=this.slots=Array(36).fill(undefined);
  slots[17]=new ItemStack('minecraft:diamond',3);
  this.inv={size:36,get emptySlotsCount(){return slots.filter(x=>!x).length;},
   getItem:i=>slots[i],setItem:(i,v)=>slots[i]=v,clearAll:()=>slots.fill(undefined),
   addItem(v){const i=slots.indexOf(undefined);if(i<0)return v;slots[i]=v;}};
  this.health={currentValue:20,effectiveMax:20,setCurrentValue(v){this.currentValue=v;}};
 }
 getComponent(kind){
  switch(kind){
   case 'minecraft:inventory':return {container:this.inv};
   case 'minecraft:equippable':return {getEquipment:noop,setEquipment:noop};
   case 'minecraft:health':return this.health;
  }
 }
 setDynamicProperty(k,v){this.props.set(k,v);}
 getDynamicProperty(k){return this.props.get(k);}
 getGameMode(){return this.mode;}
 setGameMode(mode){this.mode=mode;}
 getRotation(){return {x:0,y:this.yaw};}
 getEffects(){return Array.from(this.effects.values());}
 getEffect(name){return this.effects.get(name);}
 addEffect(typeId,duration,opts){this.effects.set(typeId,{typeId,duration,...opts});}
 removeEffect(typeId){this.effects.delete(typeId);}
 setSpawnPoint(p){this.spawn=p;}
 teleport(p,opts){this.location={...p};if(opts?.dimension)this.dimension=opts.dimension;}
 playSound(){}
 resetLevel(){}
 extinguishFire(){}
 sendMessage(s){this.messages.push(s);}
}
env.actors=Array.from({length:env.n},(_,i)=>new Player(i));
export const world={
 afterEvents:events('after','worldLoad playerSpawn playerLeave playerDimensionChange entityDie entitySpawn entityItemDrop playerInventoryItemChange'),
 beforeEvents:events('before','entityHurt playerInteractWithBlock'),gameRules:{},setTimeOfDay:noop,getAllPlayers:()=>[...env.actors],
 getDynamicProperty:k=>env.props[k],setDynamicProperty:(k,v)=>{env.props[k]=v;env.writes++;},
 getDimension:name=>dims[name.replace('minecraft:','')],sendMessage:t=>env.broadcast.push(t)
};
export const system={
 beforeEvents:events('system','startup'),get currentTick(){return env.tick;},
 run:fn=>env.queue.push(fn),
 runInterval:(fn,n)=>env.intervals.push({fn,n})
};
