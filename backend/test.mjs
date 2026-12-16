import assert from 'node:assert/strict';
import worker,{replay} from './worker.mjs';
const games=[];
for(let level=0;level<6;level++){
 const n=new globalThis.MoonNight(level);
 for(const i of [0,6,12])assert(n.act(0,i));
 for(const i of [[],[7],[7],[1,13],[1,7,13],[1,7,13]][level])assert(n.act(1,i));
 const board=n.plants.map(p=>p?p.type*3+p.lv:0);
 const order=[[0,6,12],[0,12,6],[0,12,6],[6,0,12],[6,0,12],[6,0,12]][level];
 n.start();
 while(!n.over&&n.tick<4000){
  n.step();
  if(n.tick%200===0&&n.tick<=1200)assert(n.act(5,order[(n.tick/200-1)%3]));
  if(level===5&&[1220,1520].includes(n.tick))assert(n.act(3,6));
 }
 assert.equal(n.lives,3);
 assert.equal(n.kills,n.plan.length);
 assert.equal(replay(level,board,n.log).score,n.score);
 assert(!replay(level,Array(18).fill(9),[]));
 assert(!replay(level,board,[[0,3,0]]));
 assert(!replay(level,board,[[999999,0,0]]));
 games.push({board,log:n.log,score:n.score});
 console.log(n.stage.name,n.kills,n.score);
}
for(const type of [0,1,2]){
 const n=new globalThis.MoonNight(5);
 assert(n.act(type,0));assert(n.act(5,0));assert(n.act(5,0));assert(!n.act(5,0));
 assert(n.act(4,0));assert.equal(n.money,n.stage.money);
}

// D1-compatible query tests on local SQLite (Node 22.13+).
const {DatabaseSync}=await import('node:sqlite');
const {readFileSync}=await import('node:fs');
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const env={SUBMIT:{limit:()=>({success:true})},DB:{
 prepare(sql){
  const stmt=db.prepare(sql);
  return {all:()=>({results:stmt.all()}),bind:(...args)=>()=>sql.startsWith('SELECT')?
   {results:stmt.all(...args)}:{meta:stmt.run(...args)}};
 },
 batch:q=>q.map(run=>run())
}};
const send=async(stage,id='a',name='晴')=>{
 const body=JSON.stringify({...games[stage-1],id:id.repeat(32),name,score:999999});
 return worker.fetch(new Request('https://example.org/campaign?stage='+stage,{method:'POST',body,
  headers:{Origin:'https://zloojesse.github.io','Content-Type':'application/json','Content-Length':Buffer.byteLength(body)}}),env);
};
assert.equal((await send(2)).status,409);
let sum=0;
for(let s=1;s<=6;s++){
 sum+=games[s-1].score;
 const result=await (await send(s)).json();
 assert.deepEqual(result.me,{stage:s,score:sum});
}
assert.equal((await (await send(1,'a','月')).json()).updated,false);
await send(1,'b');
const list=await (await worker.fetch(new Request('https://example.org/campaign'),env)).json();
assert.equal(list.length,2);
assert.equal(list[0].name,'月');
assert.equal(list[0].score,sum);
assert.equal(list[1].stage,1);
for(const age of [0,20,400,500]){
 const n=new globalThis.MoonNight(0);
 n.enemies=[{hp:0,born:0}];n.tick=age;n.clear();
 assert.equal(n.score,100+Math.max(0,400-age));
}
console.log('Campaign verification, ordering, rename, replay and speed tests passed.');

// A newly published chapter must accept the previous campaign without wiping it.
const old=new DatabaseSync(':memory:');
old.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8').replace('stage >= 1','stage BETWEEN 1 AND 6'));
old.exec("INSERT INTO campaign VALUES('a',6,'旅人',900,88)");
old.exec(readFileSync(new URL('./expand-campaign.sql',import.meta.url),'utf8'));
assert.equal(old.prepare('SELECT score FROM campaign WHERE stage=6').get().score,900);
old.exec("INSERT INTO campaign VALUES('a',7,'旅人',800,89)");
const {play}=await import('./chapter2-test.mjs');
for(let i=0;i<6;i++){
 const {n,board}=play(i,0,true);
 const stage=i+7;
 games.push({board,log:n.log,score:n.score});
 assert.equal((await send(stage,'b')).status,409);
 sum+=n.score;
 const result=await (await send(stage)).json();
 assert.deepEqual(result.me,{stage,score:sum});
}
for(let i=12;i<18;i++){
 const n=new globalThis.MoonNight(i);
 for(const x of [0,5,10,15])assert(n.act(0,x));
 assert(n.act(6,6));assert(n.act(1,11));
 if(i>12&&i!==16)assert(n.act(7,0));
 const board=n.plants.map(p=>p?p.type*3+p.lv:0);
 n.start();
 while(!n.over&&n.tick<2400){
  if(i===17&&[1280,1440].includes(n.tick))n.act(3,5);
  if(i>12&&[500,1060].includes(n.tick)&&!(i===16&&n.tick===500))assert(n.act(7,0));
  if(n.tick%20===0){
   for(const x of [5,10,6,11])if(n.act(5,x))break;
   if(n.money>60)for(const x of [7,12,8,13])if(n.act(0,x))break;
  }
  n.step();
 }
 assert(n.over);assert.equal(n.lives,3);assert.equal(n.kills,n.plan.length);
 assert.equal(replay(i,board,n.log)?.score,n.score);
 assert(!replay(i,board,[[120,7,0]]));
 assert(!replay(i,board.slice(0,18),n.log));
 games.push({board,log:n.log,score:n.score});
 assert.equal((await send(i+1,'b')).status,409);
 sum+=n.score;
 assert.deepEqual((await (await send(i+1)).json()).me,{stage:i+1,score:sum});
 console.log(n.stage.name,n.lives,n.score);
}
assert.equal((await send(19)).status,404);
console.log('Eighteen stages verified; stage 19 denied; total:',sum);
