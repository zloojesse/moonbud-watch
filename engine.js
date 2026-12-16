'use strict';
// Shared fixed-timestep simulation. No DOM, timers or network in a replay.
const cards=[
 ['鈴蘭','單體連射',35,90,17,1.15],
 ['霜花','緩速穿透',55,85,10,1.65],
 ['岩莓','阻擋敵人',25,310],
 ['星落','清除一排',0],['移植','回收月露',0]
];
const foes=[
 ['夜行屍',115,4.5,23,'步伐平穩，常成群出現。把鈴蘭放在最左側，拉長射擊距離。'],
 ['疾風屍',83,7.1,20,'衝得快但血少。提前種鈴蘭，或用岩莓攔住。'],
 ['樹冠屍',295,3.5,32,'厚樹冠能替後排掩護。霜花可穿透整排，搭配鈴蘭集火。'],
 ['蝕月王',850,3.1,49,'第三關末波走中排。漏掉扣兩心，星落扣 300。先種霜花，再補兩株鈴蘭。'],
 ['燈蛾',120,8,16,'會飛越岩莓，仍會攻擊射手。用霜花減速，升級鈴蘭補傷害。'],
 ['晶甲獸',390,3.6,38,'晶甲讓鈴蘭傷害減少 30%。霜花能穿甲，星落可以直接清除。'],
 ['星環后',1850,3.3,58,'第六關末波走中排。半血以下加速 50%，漏掉扣兩心。升級岩莓阻擋，星落每次扣 300。'],
 ['潮獸王',2400,3,60,'追著燈火而來的深海巨獸。會吞掉兩顆心，星落每次扣 300。先升級鈴蘭，再用霜花和岩莓延長集火時間。']
];
const xAt=i=>9+(i%6+.5)*77/6, rowOf=i=>Math.floor(i/6);
const upgradeCost=p=>[25,40,20][p.type]+(p.lv-1)*15;
const damage=(type,lv)=>[[17,31,48],[10,19,30]][type]?.[lv-1]??0;
const health=(type,lv)=>type===2?[310,620,1050][lv-1]:cards[type][3]+40*(lv-1);
// Shot count survives upgrades, but not removal. Same rules on server and client.
const intervalTicks=type=>Math.round(cards[type][5]*20);
const armor=(type,lv)=>[[0,5,10],[0,5,10],[20,30,40]][type][lv-1];
const critEvery=[5,6,0],critMultiplier=[2,1.5,1];
class Night {
 constructor(level,emit=()=>{}){
  this.stage=globalThis.moonLevels[level];this.plan=this.stage.waves.flat();
  Object.assign(this,{emit,plants:Array(18).fill(null),enemies:[],shots:[],money:this.stage.money,
   lostShips:0,lives:3,stars:2,kills:0,swift:0,tick:0,next:0,wave:0,started:false,over:false,log:[]});
 }
 get wind(){return this.stage.wind?.[this.wave]??-1}
 get closing(){
  return this.over&&this.lives?Math.max(0,600-(this.tick-Math.ceil(this.plan.at(-1)[0]*20))):0;
 }
 get score(){return this.kills*100+this.swift+this.closing}
 start(){this.started=true;this.log=[]}
 // Action 5 upgrades the existing plant. Preparation is encoded as final board.
 act(a,i){
  if(this.over||!Number.isInteger(i)||i<0||i>=18||!Number.isInteger(a)||a<0||a>5)return false;
  const p=this.plants[i],r=rowOf(i),x=xAt(i);
  if(a===3){
   const targets=this.enemies.filter(e=>e.r===r);
   if(!this.started||!this.stars||!targets.length)return false;
   this.stars--;for(const e of targets)e.hp-=e.king?300:e.hp;
   this.emit('burst',{x:0,r});this.clear();
  }else if(a===4){
   if(!p)return false;
   const refund=Math.floor(p.paid*(this.started?.5:1));
   this.money+=refund;this.emit('refund',p,refund);this.plants[i]=null;
  }else if(a===5){
   if(!p||p.lv>=3||this.money<upgradeCost(p))return false;
   const fee=upgradeCost(p);this.money-=fee;p.paid+=fee;p.lv++;
   p.max=p.hp=health(p.type,p.lv);this.emit('up',p);
  }else{
   const cost=cards[a][2];
   if(p||this.money<cost||this.enemies.some(e=>e.r===r&&Math.abs(e.x-x)<6))return false;
   this.money-=cost;
   this.plants[i]={type:a,x,r,lv:1,paid:cost,hp:cards[a][3],max:cards[a][3],cd:0,fired:0};
  }
  if(this.started)this.log.push([this.tick,a,i]);
  return true;
 }
 clear(){
  this.enemies=this.enemies.filter(e=>{
   if(e.hp>0)return true;
   e.points=100+Math.max(0,400-(this.tick-e.born));
   this.swift+=e.points-100;this.kills++;this.money+=8;this.emit('kill',e);return false;
  });
 }
 step(){
  if(this.over||!this.started)return;
  const dt=.05,t=++this.tick/20;
  if(this.tick%50===0)this.money+=5;
  if(t>=this.stage.waves[this.wave+1]?.[0][0])this.wave++;
  while(this.next<this.plan.length&&t>=this.plan[this.next][0]){
   const [,r,k]=this.plan[this.next++], [name,hp,speed,bite]=foes[k];
   const e={born:this.tick,name,k,r,x:98,hp,max:hp,speed,bite,king:k===3||k===6||k===7,slow:0,hit:0};
   this.enemies.push(e);if(e.king){this.boss=e;this.emit('king',e)}
  }
  for(const p of this.plants){
   if(!p||p.type===2)continue;
   if(--p.cd<=0&&this.enemies.some(e=>e.r===p.r&&e.x>p.x)){
    const crit=!this.legacy&&++p.fired%critEvery[p.type]===0;
    this.shots.push({crit,x:p.x+2,r:p.r,type:p.type,lv:p.lv,hit:new Set()});
    p.cd=intervalTicks(p.type);this.emit('fire',p);
   }
  }
  this.shots=this.shots.filter(s=>{
   s.x+=dt*57;
   for(const e of this.enemies){
    if(e.hp<=0||s.hit.has(e)||s.r!==e.r||Math.abs(e.x-s.x)>4)continue;
    e.hp-=Math.round(damage(s.type,s.lv)*(s.crit?critMultiplier[s.type]:1)*(e.k===5&&!s.type?.7:1));e.hit=3;s.hit.add(e);
    if(s.crit&&s.hit.size===1)this.emit('crit',e);
    if(s.type===1)e.slow=46;else return false;
   }
   return s.x<=101;
  });
  if(this.enemies.some(e=>e.hp<=0))this.clear();
  for(const e of this.enemies){
   e.hit--;e.slow--;
   const i=this.plants.findIndex(p=>p&&p.r===e.r&&!(e.k===4&&p.type===2)&&e.x>=p.x&&e.x-p.x<8.3);
   if(i<0)e.x-=dt*e.speed*(e.r===this.wind?1.2:1)*(e.slow>0?.55:1)*(e.k===6&&e.hp<=e.max/2?1.5:1);
   else{
    const p=this.plants[i];p.hp-=e.bite*dt*(this.legacy?1:1-armor(p.type,p.lv)/100);
    if(p.hp<=0){this.emit('lost',p);this.plants[i]=null}
   }
   if(e.x<6){
    if(this.stage.ships?.[this.wave]===e.r)this.lostShips|=1<<this.wave;
    this.lives=Math.max(0,this.lives-(e.king?2:1));this.emit('leak',e);
    if(!this.lives){this.over=true;return}
   }
  }
  this.enemies=this.enemies.filter(e=>e.x>=6);
  if(this.next===this.plan.length&&!this.enemies.length)this.over=true;
 }
}
globalThis.MoonNight=Night;
