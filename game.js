'use strict';
const cards=[
 ['鈴蘭','單體連射',35,90,17,1.12],
 ['霜花','緩速穿透',55,85,10,1.65],
 ['岩莓','阻擋敵人',25,310],
 ['星落','清除一排',0],
 ['移植','回收月露',0]
];
const foes=[['夜行屍',115,4.5,23],['疾風屍',83,7.1,20],['樹冠屍',295,3.5,32],['蝕月王',1450,3.1,49]];
const rows=['上','中','下'];
let level,stage,plan,end,wave,wind,speed,boss,warning,breach;
const saveKey='moonbud-campaign-v1';
let records=[0,0,0],saved=true;
try{
 const data=JSON.parse(localStorage.getItem(saveKey));
 records=records.map((_,i)=>[1,2,3].includes(data?.[i])?data[i]:0);
}catch{saved=false}
const unlocked=()=>records[0]?(records[1]?2:1):0;
function chapters(){
 $('chapters').setAttribute('aria-label','選擇關卡');
 $('chapters').replaceChildren();
 levels.forEach((l,i)=>{
  const b=document.createElement('button');
  b.disabled=i>unlocked();
  b.setAttribute('aria-current',i===level?'step':'false');
  b.innerHTML=art(l.icon)+'<span>0'+(i+1)+' '+l.name+'<small>'+(b.disabled?'尚未解鎖':records[i]?'★'.repeat(records[i])+'☆'.repeat(3-records[i]):'可挑戰')+'</small></span>';
  b.onclick=()=>{if(i!==level)change(i)};
  $('chapters').append(b);
 });
 $('record').textContent='戰役星數 '+records.reduce((a,b)=>a+b,0)+' / 9　·　'+(saved?'通關自動存檔':'僅本次有效');
}
function change(i){
 if(phase==='run'||plants.some(Boolean))dialog('切換到'+levels[i].name+'？','本局會重新開始，已獲得的星星會保留。',levels[i].icon,[['取消',null],['切換關卡',()=>reset(i)]]);
 else reset(i);
}
const plots=[],buttons=[],actors=$('actors'),modal=$('modal');
let plants,enemies,shots,money,lives,stars,time,next,phase,selected,kills,drops,toastUntil,last=0,paused=false;
let audio,sound=false;
const xAt=i=>9+(i%6+.5)*77/6, rowOf=i=>Math.floor(i/6), yAt=r=>100*(r+.5)/3;
function tone(hz,length=.1,kind='sine',gain=.05){
 if(!sound||!audio)return;
 const a=audio,o=a.createOscillator(),g=a.createGain();
 o.frequency.value=hz;o.type=kind;g.gain.value=gain;
 g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+length);
 o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+length);
}
function fx(cls,x,y,txt=''){
 const el=document.createElement('div');el.className=cls;el.textContent=txt;
 el.style.left=x+'%';el.style.top=y+'%';actors.append(el);
 el.onanimationend=()=>el.remove();
}
function actor(type,x,r,hp,cls=''){
 const el=document.createElement('div');el.className='actor '+cls;
 el.innerHTML=art(type)+(hp?'<i hidden><b></b></i>':'');
 el.style.left=x+'%';el.style.top=yAt(r)+'%';el.style.zIndex=r*3+(cls==='enemy'?3:1);
 el.firstChild.style.animationDelay=(-Math.random()*1.9)+'s';
 actors.append(el);return {type,x,r,hp,max:hp,el,cd:0,slow:0,hit:0};
}
function hurt(obj,n){
 obj.hp-=n;
 const meter=obj.el.lastChild;meter.hidden=false;meter.firstChild.style.width=Math.max(0,100*obj.hp/obj.max)+'%';
}
function say(text,seconds=3){$('tip').textContent=text;toastUntil=time+seconds*(speed||1)}
function guidance(){
 const missing=[0,1,2].filter(r=>!plants.some(p=>p&&p.r===r&&p.type<2));
 plots.forEach((p,i)=>p.classList.toggle('guide',phase==='prep'&&selected===0&&i%6===0&&missing.includes(rowOf(i))&&!plants[i]));
 $('quick').hidden=phase!=='prep'||!missing.length||missing.some(r=>plants[r*6])||money<35*missing.length;
 if(phase==='prep'){
  if(!missing.length)return '起手陣就緒，開戰後記得補第二株。';
  if(money<35)return '還缺 '+missing.length+' 排，可移植或開戰再補。';
  if(selected!==0||missing.some(r=>plants[r*6]))return '還缺 '+missing.length+' 排，記得補射手。';
  return '點亮格種鈴蘭 · '+(3-missing.length)+'/3 排';
 }
}
function refresh(){
 guidance();
 $('field').classList.toggle('aiming',selected===3);
 $('money').textContent=money;
 $('hearts').textContent='♥ '.repeat(lives).trim()+'♡'.repeat(3-lives);
 $('hearts').setAttribute('aria-label','剩餘 '+lives+' 顆心');
 buttons.forEach((b,i)=>{
  b.classList.toggle('selected',i===selected);b.setAttribute('aria-pressed',i===selected);
  b.classList.toggle('poor',money<cards[i][2]);
 });
 buttons[3].querySelector('.price').textContent='剩 '+stars+' 次';
 buttons[3].disabled=stars===0||phase!=='run';
 $('start').hidden=phase!=='prep';$('pause').disabled=phase!=='run';
}
function choose(i){
 if(paused||phase==='over')return;
 if(buttons[i].disabled)return;
 if(i===selected&&i>=3){selected=0;refresh();say('已取消，選回鈴蘭。');return}
 selected=i;refresh();tone(390+i*52);
 say(['鈴蘭從左往右射擊，種在左側最安全。','霜花會凍慢整條路上的殭屍。','把岩莓種在右側，替後方植物擋傷害。',level===2?'點一排清小怪，對蝕月王只扣 80。':'點有殭屍的那一排，召喚流星！','點植物回收。開戰前全額，開戰後退一半。'][i],4);
}
function removePlant(i){
 plants[i].el.remove();plants[i]=null;plots[i].classList.remove('full');plots[i].setAttribute('aria-label',plotLabel(i));
}
function clearDead(){
 enemies=enemies.filter(e=>{
  if(e.hp>0)return true;
  e.el.remove();kills++;money+=8;fx('pop',e.x,yAt(e.r),'✦ +8');tone(730,.15);return false;
 });refresh();
}
function place(i){
 if(paused||phase==='over')return;
 const r=rowOf(i),x=xAt(i),p=plants[i],cost=cards[selected][2];
 if(selected===3){
  if(!stars||phase!=='run')return;
  const targets=enemies.filter(e=>e.r===r&&e.x<=100);
  if(!targets.length){say('這一排還沒有殭屍，星落保留。');return}
  targets.forEach(e=>hurt(e,e===boss?80:e.hp));stars--;fx('burst',0,r*100/3);tone(196,.65,'triangle',.18);clearDead();selected=0;say(targets.includes(boss)&&boss.hp>0?'星落擊中蝕月王！−80':'星落！這一排暫時安全了。');
 }else if(selected===4){
  if(!p){say('請點要回收的植物。');return}
  const refund=Math.floor(cards[p.type][2]*(phase==='prep'?1:.5));money+=refund;
  removePlant(i);selected=0;fx('pop',x,yAt(r),'+'+refund);tone(300);
 }else{
  if(p){say('這裡有植物了，選「移植」可以收回。');return}
  if(enemies.some(e=>e.r===r&&Math.abs(e.x-x)<6)){say('殭屍站在這裡，換一格吧。');return}
  if(cost>money){say(phase==='prep'?'月露不足，開始守夜後會自動補充。':'月露不足，每 2.5 秒補充 5 滴。');tone(120);return}
  money-=cost;plants[i]=actor(selected,x,r,cards[selected][3],'plant');plots[i].classList.add('full');
  plots[i].setAttribute('aria-label',plotLabel(i)+' '+cards[selected][0]);tone(530,.17,'triangle',.1);
 }
 if(phase==='prep')say(guidance());
 refresh();
}
function reset(i=level){
 level=i;stage=levels[i];plan=stage.waves.flat();end=plan.at(-1)[0];
 wave=-1;wind=-1;speed=1;boss=null;warning=false;breach=false;
 document.body.dataset.level=i+1;scenery(i+1);
 buttons[3].querySelector('small').textContent=level===2?'對王 −80':'清除一排';
 $('speed').textContent='1×';$('lane').hidden=true;
 $('stage').textContent='0'+(i+1)+' '+stage.name;
 $('brief').textContent=stage.brief;
 actors.replaceChildren();plants=Array(18).fill(null);shots=[];enemies=[];lives=3;stars=2;money=stage.money;
 selected=0;time=next=kills=drops=0;phase='prep';paused=false;document.body.classList.remove('paused','playing');
 plots.forEach((p,j)=>{p.classList.remove('full');p.setAttribute('aria-label',plotLabel(j))});
 for(let r=0;r<3;r++){actor(5,4.5,r,0,'lamp');actor(stage.preview[r],93,r,0,'preview enemy'+(stage.preview[r]===9?' boss':''))}
 $('wave').textContent='準備入夜';$('bar').style.width='0%';chapters();say(guidance());refresh();
}
$('quick').onclick=()=>{
 selected=0;
 for(let r=0;r<3;r++)if(!plants.some(p=>p&&p.r===r&&p.type<2))place(r*6);
};
$('speed').onclick=()=>{speed=3-speed;$('speed').textContent=speed+'×';tone(480)};
function start(confirmed=false){
 if(phase!=='prep')return;
 if(!plants.some(p=>p&&p.type<2)){
  if($('quick').hidden){
   dialog('還沒有射手','岩莓不會射擊。可以用移植回收，或重新布陣。',2,[['自行調整',null],['重新布陣',()=>{reset();$('quick').click()}]]);
   return;
  }
  dialog('還沒有射手','要先在每排左側種一株鈴蘭嗎？',0,[['自行布陣',null],['自動布陣',()=>$('quick').click()]]);
  return;
 }
 const gaps=rows.filter((_,r)=>!plants.some(p=>p&&p.r===r&&p.type<2));
 if(gaps.length&&!confirmed){
  dialog('還有 '+gaps.length+' 排沒守',gaps.join('、')+'排還沒有射手。',0,[['照樣開戰',()=>start(true)],['繼續布陣',null]]);
  return;
 }
 actors.querySelectorAll('.preview').forEach(a=>a.remove());phase='run';document.body.classList.add('playing');
 $('chapters').setAttribute('aria-label','本關波次');
 for(const [i,b] of [...$('chapters').children].entries()){
  const group=stage.waves[i];
  b.disabled=true;
  b.innerHTML=art(6+Math.max(...group.map(a=>a[2])))+'<span>第 '+(i+1)+' 波<small>'+group.length+' 隻'+(stage.wind?' · '+rows[stage.wind[i]]+'排風':'')+'</small></span>';
 }
 beginWave(0);tone(680,.4);refresh();
}
function beginWave(n){
 [...$('chapters').children].forEach((b,i)=>b.setAttribute('aria-current',i===n?'step':'false'));
 wave=n;warning=false;wind=stage.wind?.[n]??-1;
 $('lane').hidden=wind<0;
 if(wind>=0)$('lane').style.top=wind*100/3+'%';
 say(stage.tips[n],5);
}
function forecast(){
 const upcoming=stage.waves[wave+1]?.[0][0];
 if(upcoming!==undefined&&time>=upcoming)beginWave(wave+1);
 const left=Math.ceil((stage.waves[wave+1]?.[0][0]??Infinity)-time);
 let info=wind>=0?'« '+rows[wind]+'排順風 +35%':level===2?'末波：中排迎王':'擊退 '+kills+' / '+plan.length;
 if(left<=5){
  if(!warning){warning=true;tone(410,.25)}
  info=left+' 秒後 · '+(wind>=0?'風轉'+rows[stage.wind[wave+1]]+'排':level===2&&wave===1?'中排迎王，注意下排':'第 '+(wave+2)+' 波');
 }
 if(boss)info=boss.hp>0?'蝕月王 ♥ '+Math.ceil(boss.hp)+' / '+boss.max:'蝕月王已倒下！';
 if($('brief').textContent!==info)$('brief').textContent=info;
}
function fire(p){
 const el=document.createElement('div');el.className=p.type?'shot ice':'shot';
 el.style.top=(yAt(p.r)-1)+'%';el.style.zIndex=p.r*3+2;actors.append(el);
 shots.push({el,x:p.x+2,r:p.r,type:p.type,hit:new Set()});tone(p.type?760:510,.07,'sine',.012);
}
function step(dt){
 time+=dt;
 if(time>toastUntil){const hint=selected===3?'點一排施放星落':selected===4?'點一株植物回收一半月露':boss?.hp>0?'別讓王闖入！中排放岩莓拖時間。':'每 2.5 秒 +5 月露　·　擊退 +8';if($('tip').textContent!==hint)say(hint,1)}
 if(Math.floor(time/2.5)>drops){drops++;money+=5;refresh()}
 forecast();
 const status=next===plan.length?'最後 '+enemies.length+' 隻':'第 '+(wave+1)+' 波 / 3';
 if($('wave').textContent!==status)$('wave').textContent=status;
 const progress=Math.min(100,Math.floor(time/end*100))+'%';
 if($('bar').style.width!==progress)$('bar').style.width=progress;
 while(next<plan.length&&time>=plan[next][0]){
  const [,r,k]=plan[next++];
  const e=actor(k+6,98,r,foes[k][1],k===3?'enemy boss':'enemy');
  if(k===3){boss=e;tone(98,.8,'triangle',.18)}
  e.speed=foes[k][2];e.bite=foes[k][3];enemies.push(e);
 }
 for(const p of plants){
  if(!p||p.type===2)continue;p.cd-=dt;
  if(p.cd<=0&&enemies.some(e=>e.r===p.r&&e.x>p.x)){fire(p);p.cd=cards[p.type][5]}
 }
 shots=shots.filter(s=>{
  s.x+=dt*57;s.el.style.left=s.x+'%';
  for(const e of enemies){
   if(e.hp<=0||s.hit.has(e)||s.r!==e.r||Math.abs(e.x-s.x)>4)continue;
   hurt(e,cards[s.type][4]);e.hit=.1;s.hit.add(e);
   if(s.type===1)e.slow=2.3;else{s.el.remove();return false}
  }
  if(s.x>101){s.el.remove();return false}return true;
 });
 if(enemies.some(e=>e.hp<=0))clearDead();
 for(const e of enemies){
  e.hit-=dt;e.slow-=dt;e.el.classList.toggle('hit',e.hit>0);e.el.classList.toggle('slow',e.slow>0);
  const i=plants.findIndex(p=>p&&p.r===e.r&&e.x>=p.x&&e.x-p.x<8.3);
  if(i<0){e.x-=dt*e.speed*(e.r===wind?1.35:1)*(e.slow>0?.55:1);e.el.style.left=e.x+'%'}
  else{const p=plants[i];hurt(p,e.bite*dt);if(p.hp<=0){removePlant(i);tone(135,.21);fx('pop',p.x,yAt(p.r),'✧')}}
  if(e.x<6){e.el.remove();breach=e===boss;lives=breach?0:lives-1;tone(100,.4,'triangle',.14);fx('pop',8,yAt(e.r),breach?'破城':'−1 ♥');refresh();if(!lives){finish(false);return}}
 }
 enemies=enemies.filter(e=>e.x>=6);
 if(next===plan.length&&!enemies.length)finish(true);
}
function dialog(title,copy,type,actions){
 paused=true;document.body.classList.add('paused');$('title').textContent=title;$('copy').innerHTML=copy;$('stamp').innerHTML=art(type);
 $('choices').replaceChildren();
 for(const [label,fn] of actions){
  const b=document.createElement('button');b.textContent=label;b.className=actions.at(-1)[0]===label?'primary':'alt';
  b.onclick=()=>{resume();if(fn)fn()};$('choices').append(b);
 }
 modal.showModal();
}
function resume(){modal.close();paused=false;document.body.classList.remove('paused');last=performance.now()}
function finish(win){
 phase='over';refresh();tone(win?880:130,.6,'triangle',.13);
 const retry=()=>reset(level);
 if(win){
  records[level]=Math.max(records[level],lives);
  try{localStorage.setItem(saveKey,JSON.stringify(records));saved=true}catch{saved=false}
  chapters();
 }
 const total=records.reduce((a,b)=>a+b,0);
 const story=['村裡的燈火照亮了通往霜橋的路。','風雪停了。峰頂傳來一聲低吼。','蝕月王消散，晨光越過山峰，照亮月芽村。'];
 const advice=breach?'蝕月王突破了中排！下次用霜花拖慢牠，後方補三株鈴蘭。':level===1?'風道依序走中、上、下排，提前放霜花。':'每排補第二株鈴蘭，敵人聚集時用星落解圍。';
 const result=win?'<div class="rating">'+'★'.repeat(lives)+'☆'.repeat(3-lives)+'</div>'+story[level]:advice;
 const stats='<br>擊退 '+kills+' / '+plan.length+'　·　剩餘 '+lives+' 顆心';
 const buttons=[['重試本關',retry]];
 if(win&&level<2)buttons.push(['下一關 ▶',()=>reset(level+1)]);
 else buttons.unshift(['回到選關',()=>reset(level)]);
 dialog(win?(level===2?'三關全破！':stage.name+'守住了！'):'燈火熄滅了',result+stats+
 (win?'<br>戰役最佳 '+total+' / 9 星　·　'+(saved?'已儲存':'僅本次有效'):''),win?3:breach?9:6,buttons);
}
function pause(){
 if(phase!=='run'||paused)return;
 const leave=()=>dialog('放棄本局？','本局布陣會清空，已獲得的星星會保留。',4,[['放棄本局',()=>reset(level)],['返回暫停',pause]]);
 dialog('暫停守夜',stage.name+' · 第 '+(wave+1)+' 波 · 擊退 '+kills+' 隻',5,[['回到選關',leave],['繼續',null]]);
}
$('field').onclick=e=>{
 if(selected!==3||e.target.closest('.plot'))return;
 const rect=$('field').getBoundingClientRect();
 place(Math.max(0,Math.min(2,Math.floor((e.clientY-rect.top)*3/rect.height)))*6);
};
const plotLabel=i=>'第 '+(rowOf(i)+1)+' 排，第 '+(i%6+1)+' 格';
for(let i=0;i<18;i++){
 const b=document.createElement('button');b.className='plot';b.onclick=()=>place(i);plots.push(b);$('plots').append(b);
}
cards.forEach(([name,role,cost],i)=>{
 const b=document.createElement('button');b.className='card';b.innerHTML=art(i)+'<div class="label">'+name+'<small>'+role+'</small><span class="price">'+(cost?'<span class="drop"></span>'+cost:'回收')+'</span></div>';
 b.onclick=()=>choose(i);buttons.push(b);$('deck').append(b);
});
$('help').onclick=()=>dialog('守夜指南','<p>守住左側的燈，每漏一隻扣一顆心。撐過三波就解鎖下一關，每顆剩餘愛心換一星。</p><p>點卡片再點草地。鈴蘭連射、霜花穿透減速、岩莓擋路。星落每關兩次，點一排清怪。</p><p>每 2.5 秒 +5 月露，擊退 +8。移植在開戰前全退，開戰後退一半。</p><p>'+['先點三個亮格，或用一鍵布陣。','風道每波換排：中、上、下。順風敵人快 35%。','蝕月王走中排，突破即失敗。星落只扣王 80 點。'][level]+'</p><small>本機儲存通關星數，不保存戰鬥中進度。</small>',stage.icon,[['知道了',()=>{}]]);
$('restart').onclick=()=>dialog('重新開始？','這一局的進度會重置。',4,[['取消',null],['重新開始',()=>reset(level)]]);
$('start').onclick=()=>start();$('pause').onclick=pause;
$('sound').onclick=()=>{
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();sound=!sound;$('sound').setAttribute('aria-pressed',sound);tone(630,.25)}catch{say('此瀏覽器無法播放音效。')}
};
modal.oncancel=e=>{e.preventDefault();if(phase!=='over')resume()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{
 if(paused||e.repeat)return;
 if(/^[1-5]$/.test(e.key))choose(+e.key-1);
 if(e.key==='Escape')pause();
});
function frame(now){
 const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
 for(let i=0;i<speed&&phase==='run'&&!paused;i++)step(dt);
 requestAnimationFrame(frame);
}
reset(unlocked());requestAnimationFrame(frame);