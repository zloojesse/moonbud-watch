// From the repository root: node backend/chapter2-test.mjs
import assert from 'node:assert/strict';
import '../levels.js';
import '../chapter2.js';
import '../engine.js';

const orders=[[6,0,12],[0,12,6],[12,0,6],[0,12,6],[12,0,6],[6,0,12]];
const names=['紙船灣','逆潮堤','沉鐘礁','燈蛾港','琥珀渡','第七燈'];
const stages=globalThis.moonLevels.slice(6,12);
assert.deepEqual(stages.map(s=>s.name),names);

for(const [i,stage] of stages.entries()){
 const label=stage.name;
 assert.equal(stage.waves.length,3,label);
 assert.equal(stage.ships.length,3,label);
 assert(stage.ships.every(r=>[0,1,2].includes(r)),label);
 assert.equal(stage.preview.length,3,label);
 assert.equal(stage.tips.length,3,label);
 assert(stage.intro&&stage.ending&&stage.brief,label);
 assert(new Set(stage.frostSlots.map(slot=>Math.floor(slot/6))).size===stage.frostSlots.length,label);
 for (const [w,wave] of stage.waves.entries()){
  assert.deepEqual([...new Set(wave.map(([,r])=>r))].sort(),[0,1,2],label);
  if(w)assert.equal(wave[0][0]-stage.waves[w-1].at(-1)[0],7,label);
  for(const [j,[t,r,k]] of wave.entries()){
   if(j)assert(t>=wave[j-1][0],label);
   assert(Number.isInteger(k)&&k>=0&&k<=7,label);
  }
 }

 for(const offset of [0,-2,2]){
  const {n,events}=play(i,offset,true);
  if(!offset)console.log(label+': '+n.tick/20+' 秒，'+n.kills+'/'+n.plan.length+' 擊退，'+n.lives+' 心');
  assert(n.over&&n.tick>=1400&&n.tick<=1900,label+' 通關時間限 70–95 秒');
  assert.equal(n.lives,3,label);
  assert.equal(n.lostShips,0,label+'：保住每波停靠船隻');
  assert.equal(n.kills,n.plan.length,label);
  assert.deepEqual(events.filter(([kind])=>kind==='king'),i===2?[['king',2,3]]:i===5?[['king',1,7]]:[],label);
 }
}

// Simple upgrades alone do not defend the last ship; combine control and burst.
const {n:withoutFinalPlan}=play(5,0,false);
assert(withoutFinalPlan.over);
assert.equal(withoutFinalPlan.lives,0);
assert(withoutFinalPlan.lostShips&4);

// A normal leak always costs one heart; only a docking lane also loses trust.
for(const row of [0,1,2]){
 const n=new globalThis.MoonNight(6);
 const board=n.plants.map(p=>p?p.type*3+p.lv:0);
 n.start();
 n.enemies=[{born:0,k:0,r:row,x:6.01,hp:115,speed:4.5,bite:23,king:false,slow:0,hit:0}];
 n.step();
 assert.equal(n.lives,2);
 assert.equal(n.lostShips,row===1?1:0);
}

export function play(i,offset,finalPlan){
 const label=names[i];
 const events=[];
 const n=new globalThis.MoonNight(i+6,(kind,e)=>{
  if(['king','leak','lost'].includes(kind))events.push([kind,e?.r,e?.k]);
 });
 const act=(action,slot)=>assert(n.act(action,slot),label+' '+n.tick/20+' 秒：操作 '+action+' @ '+slot+'，月露 '+n.money);
 // Mirror the in-game one-click formation on a fresh board.
 for(const slot of [0,6,12])act(0,slot);
 for(const slot of n.stage.frostSlots)act(1,slot);
 const board=n.plants.map(p=>p?p.type*3+p.lv:0);
 n.start();
 while(!n.over&&n.tick<2400){
  n.step();
  if(n.over)break;
  const elapsed=n.tick/20-offset;
  if(elapsed>0&&elapsed<=60&&elapsed%10===0)act(5,orders[i][(elapsed/10-1)%3]);
  if(i===2&&elapsed===69)act(3,12);
  if(i===5&&finalPlan){
   if([62,63].includes(elapsed))act(5,7);
   if(elapsed===63)act(2,10);
   if([70,79].includes(elapsed)){
    const hp=n.boss?.hp;
    assert(hp>300,label+'：施放星落時潮獸王仍在場');
    act(3,6);
    assert.equal(n.boss.hp,hp-300,label+'：星落對潮獸王扣 300');
   }
  }
 }
 return {n,events,board};
}
console.log('六關皆通過 ±2 秒操作容錯，並驗證失信不額外扣心。');
