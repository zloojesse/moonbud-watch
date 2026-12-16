'use strict';
const rows=['上','中','下'];
let level,stage,plan,end,wave,wind,speed,boss,warning,breach;
const saveKey='moonbud-campaign-v1';
let records=levels.map(()=>0),saved=true;
try{
 const data=JSON.parse(localStorage.getItem(saveKey));
 records=records.map((_,i)=>[1,2,3].includes(data?.[i])?data[i]:0);
}catch{saved=false}
const cleared=()=>{const next=records.indexOf(0);return next<0?levels.length:next};
const unlocked=()=>Math.min(levels.length-1,cleared());
const bossLane=()=>plan.find(a=>[3,6,7,11,12].includes(a[2]))?.[1]??-1;
const currentStars=()=>records.reduce((a,b)=>a+b,0);
function chapters(){
 const nav=$('chapters');
 nav.setAttribute('aria-label','戰役進度');
 nav.innerHTML='<button id="showAtlas" aria-haspopup="dialog"><b>✧　世界地圖</b><span>'+chapterName(Math.floor(level/6))+'</span><small>'+cleared()+' / '+levels.length+' 關　❯</small></button><button id="storyBook">▶ 故事簿</button>';
 $('storyBook').onclick=()=>journalHome();
 $('showAtlas').onclick=()=>openAtlas();
 $('record').textContent='戰役星數 '+currentStars()+' / '+levels.length*3+'　·　'+(saved?'通關自動存檔':'僅本次有效');
}
function change(i){
 if(phase==='run'||plants.some(Boolean))dialog('切換到'+levels[i].name+'？','本局會重新開始，已獲得的星星會保留。',levels[i].icon,[['取消',null],['切換關卡',()=>reset(i)]]);
 else reset(i);
}
const plots=[],buttons=[],actors=$('actors'),modal=$('modal');
let game,board,plants,enemies,money,lives,stars,time,next,phase,selected,kills,toastUntil,last=0,paused=false;
let lastShot=0,lastCrit=0;
const yAt=r=>100*(r+.5)/rows.length;
const tone=MoonSound.tone;
function fx(cls,x,y,txt=''){
 const el=document.createElement('div');el.className=cls;el.textContent=txt;
 if(cls==='pop'||cls==='pop critical'){
  const slot=cls+'-'+y;
  actors.querySelector('[data-slot="'+slot+'"]')?.remove();
  el.dataset.slot=slot;
 }
 el.style.left=x+'%';el.style.top=y+'%';actors.append(el);
 el.onanimationend=()=>el.remove();
}
function actor(type,x,r,hp,cls=''){
 const el=document.createElement('div');el.className='actor '+cls;
 el.innerHTML=art(type===5&&cls==='plant'?19:type)+(hp?'<i hidden><b></b></i>':'');
 el.style.left=x+'%';el.style.top=yAt(r)+'%';el.style.zIndex=r*3+(cls==='enemy'?3:1);
 el.firstChild.style.animationDelay=(-Math.random()*1.9)+'s';
 actors.append(el);return {type,x,r,hp,max:hp,el,cd:0,slow:0,hit:0};
}
function say(text,seconds=3){$('tip').textContent=text;toastUntil=time+seconds*(speed||1)}
function guidance(){
 const missing=rows.map((_,i)=>i).filter(r=>!plants.some(p=>p&&p.r===r&&(p.type<2||p.type===5)));
 plots.forEach((p,i)=>p.classList.toggle('guide',phase==='prep'&&selected===0&&i%(stage.grove?5:6)===0&&missing.includes(rowOf(i))&&!plants[i]));
 $('quick').hidden=phase!=='prep'||!missing.length||missing.some(r=>plants[r*(stage.grove?5:6)])||money<35*missing.length;
 if(phase==='prep'){
  if(!missing.length){
   const fee=Math.min(...plants.filter(p=>p&&p.lv<3).map(upgradeCost));
   if(level===0&&money<fee&&Number.isFinite(fee))return '先開戰，再存 '+(fee-money)+' 滴可升級。';
   if(stage.grove)return stage.grove===6?'限時 100 秒！星落留給亮心。':'先升二、三排，點射手升級。';
   if(stage.ships)return '護船順序：'+stage.ships.map(r=>rows[r]).join(' → ')+' 排';
   return '點已種植物 ↑ 升級，查看時會暫停。';
  }
  if(money<35)return '還缺 '+missing.length+' 排，可移植或開戰再補。';
  if(selected!==0||missing.some(r=>plants[r*(stage.grove?5:6)]))return '還缺 '+missing.length+' 排，記得補射手。';
  return '點亮格種鈴蘭 · '+(rows.length-missing.length)+'/'+rows.length+' 排';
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
 if(buttons[i].hidden||buttons[i].disabled)return;
 if(i===selected&&i>=3){selected=0;refresh();say('已取消，選回鈴蘭。');return}
 selected=i;refresh();tone(390+i*52);
 say(['鈴蘭從左往右射擊，種在左側最安全。','霜花會凍慢整條路上的殭屍。','把岩莓種在右側，替後方植物擋傷害。',bossLane()>=0?'清一排小怪，對首領扣 300。':'點有殭屍的那一排，召喚流星！','點植物回收。開戰前全額，開戰後退一半。','跳豆命中後會彈向鄰排，種在二、三排。'][i],4);
}

const sprites=new Map();
function eventFx(kind,p,value){
 const y=yAt(p.r);
 if(kind==='fire'&&performance.now()-lastShot>95){lastShot=performance.now();tone(p.type?740:494,.09,'sine',.032)}
 if(stage.grove&&['crit','kill'].includes(kind)){
  $('grovePoints').textContent=kind==='crit'?'✦ 暴擊':'+'+p.points+' 分';
  return;
 }
 if(kind==='frenzy')say('狂化！生命 +1250，快用星落清掉！',4);
 if(kind==='bounce')fx('pop',p.x,y,'✦');
 if(kind==='king')tone(98,.8,'triangle',.18);
 if(kind==='burst'){fx('burst',0,p.r*100/rows.length);tone(196,.65,'triangle',.18)}
 if(kind==='kill'){fx('pop',Math.min(90,p.x),y,'+'+p.points+' 分');tone(740,.15)}
 if(kind==='crit'){
  fx('pop critical',Math.min(91,p.x),y-10,'暴擊！');
  if(performance.now()-lastCrit>230){lastCrit=performance.now();tone(880,.2);tone(1318,.21,'sine',.06,.045)}
 }
 if(kind==='refund')fx('pop',p.x,y,'+'+value);
 if(kind==='up'){fx('pop',p.x,y,'↑ Lv.'+p.lv);MoonSound.bells([587,740,880,1175],.075)}
 if(kind==='lost'){fx('pop',p.x,y,'✧');tone(135,.21)}
 if(kind==='leak'){if(stage.ships)updateDock(game.wave);breach=p.king;fx('pop',8,y,p.king?'−2 ♥':'−1 ♥');tone(100,.4)}
}
function render(force=false){
 const dirty=money!==game.money||stars!==game.stars||lives!==game.lives;
 ({plants,enemies,money,lives,stars,next,kills,boss}=game);time=game.tick/20;
 const active=new Set([...plants.filter(Boolean),...enemies,...game.shots]);
 for(const [p,el] of sprites)if(!active.has(p)){el.remove();sprites.delete(p);force=true}
 for(const p of active){
  let el=sprites.get(p);
  if(!el){
   if(p.hit instanceof Set){
    el=document.createElement('div');el.className=p.type?'shot ice':'shot';
    if(p.crit)el.classList.add('critical');
    el.style.top=(yAt(p.r)-1)+'%';el.style.zIndex=p.r*3+2;actors.append(el);
   }else if(p.k!=null)el=actor(p.k+6,p.x,p.r,p.hp,p.king?'enemy boss':'enemy').el;
   else el=actor(p.type,p.x,p.r,p.hp,'plant').el;
   sprites.set(p,el);
  }
  el.style.left=p.x+'%';
  if(stage.grove&&p.max){
   el.style.top=yAt(p.r)+'%';
   el.classList.toggle('frenzy',!!p.frenzy);
   el.classList.toggle('bloom',p.bloom>game.tick);
   el.classList.toggle('heartGlow',p.k===12);
   el.classList.toggle('guarded',(p.k===10||p.k===11)&&game.armoured.includes(p.r));
  }
  if(p.max){
   if(p.lv){
    if(+el.dataset.lv!==p.lv){
     el.dataset.lv=p.lv;
     if(p.lv>1)el.firstChild.outerHTML=art(p.type===5?19:p.type,p.lv);
    }
   }
   else{el.classList.toggle('hit',p.hit>0);el.classList.toggle('slow',p.slow>0)}
   const meter=el.lastChild;meter.hidden=p.hp===p.max;
   meter.firstChild.style.width=Math.max(0,100*p.hp/p.max)+'%';
  }
 }
 if(force){
  plots.forEach((b,i)=>{
   const p=plants[i];b.classList.toggle('full',!!p);
   b.setAttribute('aria-label',plotLabel(i)+(p?' '+cards[p.type][0]+' 等級 '+p.lv+'，點擊升級':''));
  });
 }
 if(force||dirty)refresh();
}
function place(i){
 if(paused||phase==='over')return;
 if(plants[i]&&(selected<3||selected===5)){showUpgrade(i);return}
 if(!game.act(selected===5?6:selected,i)){
  say(selected===3?'本排沒有敵人，星落保留。':selected===4?'點要移植的植物。':money<cards[selected][2]?'月露不足，開戰後每 2.5 秒補 5 滴。':'敵人站在這裡，換一格吧。');return;
 }
 const cast=selected===3;
 if(selected===3||selected===4)selected=0;
 render(true);tone(587,.21,'triangle',.12);
 if(phase==='prep')say(guidance());
 else if(cast)say('星落！清除小怪，首領受 300 傷害。');
}
function reset(i=level){
 level=i;stage=levels[i];
 rows.splice(0,rows.length,...(stage.grove?['一','二','三','四']:['上','中','下']));
 document.body.toggleAttribute('data-grove',!!stage.grove);
 buttons[5].hidden=!stage.grove;
 plots.forEach((b,j)=>{b.hidden=!stage.grove&&j>=18;b.classList.remove('soil')});
 MoonSound.stage(!!stage.ships);plan=stage.waves.flat();end=plan.at(-1)[0];
 wave=-1;wind=-1;speed=1;boss=null;warning=false;breach=false;
 document.body.dataset.level=i+1;
 document.body.toggleAttribute('data-sea',!!stage.ships);
 if(stage.ships)$('forest').innerHTML=seaSky(i+1);else scenery(i+1);
 buttons[3].querySelector('small').textContent=bossLane()>=0?'對王 −300':'清除一排';
 $('speed').textContent='1×';$('lane').hidden=true;
 $('stage').textContent=String(i+1).padStart(2,'0')+' '+stage.name;
 $('brief').textContent=stage.brief;
 actors.replaceChildren();sprites.clear();game=new Night(level,eventFx);
 ({plants,enemies,lives,stars,money}=game);
 selected=0;time=next=kills=0;phase='prep';paused=false;document.body.classList.remove('paused','playing');
 plots.forEach((p,j)=>{p.classList.remove('full');p.setAttribute('aria-label',plotLabel(j))});
 for(let r=0;r<rows.length;r++){if(!stage.grove||r===1||r===2)actor(5,4.5,r,0,'lamp');actor(stage.preview[r],93,r,0,'preview enemy'+([9,12,13].includes(stage.preview[r])?' boss':''))}
 updateDock(0);groveUI();
 if(stage.grove) say(stage.grove===1?'先升二、三排，跳豆能彈向鄰排。':stage.tips[0],5);
 $('wave').textContent='準備入夜';$('bar').style.width='0%';chapters();say(guidance());refresh();
}
$('quick').onclick=()=>{
 selected=0;
 for(let r=0;r<rows.length;r++)if(!plants.some(p=>p&&p.r===r&&(p.type<2||p.type===5)))place(r*(stage.grove?5:6));
 if(stage.grove){game.act(6,6);game.act(1,11);if(stage.grove>=2&&game.route!==(stage.grove!==5))turnRoot()}
 else for(const i of stage.frostSlots??[[],[7],[7],[1,13]][level]??[1,7,13])if(!plants[i]&&money>=55)game.act(1,i);
 render(true);say(guidance());
};
$('speed').onclick=()=>{speed=3-speed;$('speed').textContent=speed+'×';tone(480)};
function start(confirmed=false){
 if(phase!=='prep')return;
 if(!plants.some(p=>p&&(p.type<2||p.type===5))){
  if($('quick').hidden){
   dialog('還沒有射手','岩莓不會射擊。可以用移植回收，或重新布陣。',2,[['自行調整',null],['重新布陣',()=>{reset();$('quick').click()}]]);
   return;
  }
  dialog('還沒有射手','要先在每排左側種一株鈴蘭嗎？',0,[['自行布陣',null],['自動布陣',()=>$('quick').click()]]);
  return;
 }
 const gaps=rows.filter((_,r)=>!plants.some(p=>p&&p.r===r&&(p.type<2||p.type===5)));
 if(gaps.length&&!confirmed){
  dialog('還有 '+gaps.length+' 排沒守',gaps.join('、')+'排還沒有射手。',0,[['照樣開戰',()=>start(true)],['繼續布陣',null]]);
  return;
 }
 board=plants.map(p=>p?p.type*3+p.lv:0);game.start();
 $('chapters').replaceChildren(...stage.waves.map(()=>document.createElement('button')));
 actors.querySelectorAll('.preview').forEach(a=>a.remove());phase='run';document.body.classList.add('playing');
 $('chapters').setAttribute('aria-label','本關波次');
 for(const [i,b] of [...$('chapters').children].entries()){
  const group=stage.waves[i];
  b.disabled=true;
  b.innerHTML=art(6+Math.max(...group.map(a=>a[2])))+'<span>第 '+(i+1)+' 波<small>'+group.length+' 隻'+(stage.ships?' · '+rows[stage.ships[i]]+'排船':stage.wind?' · '+rows[stage.wind[i]]+'排風':'')+'</small></span>';
 }
 groveUI();last=performance.now();beginWave(0);tone(680,.4);refresh();
}
function beginWave(n){
 [...$('chapters').children].forEach((b,i)=>b.setAttribute('aria-current',i===n?'step':'false'));
 wave=n;warning=false;wind=stage.wind?.[n]??-1;
 $('lane').hidden=wind<0;
 if(wind>=0)$('lane').style.top=wind*100/3+'%';
 updateDock(n);say(stage.tips[n],5);
}
function forecast(){
 const upcoming=stage.waves[wave+1]?.[0][0];
 if(upcoming!==undefined&&time>=upcoming)beginWave(wave+1);
 const left=Math.ceil((stage.waves[wave+1]?.[0][0]??Infinity)-time);
 let info=wind>=0?'« '+rows[wind]+'排順風 +20%':bossLane()>=0?'末波：'+rows[bossLane()]+'排迎王':'擊退 '+kills+' / '+plan.length;
 if(left<=5){
  if(!warning){warning=true;tone(410,.25)}
  info=left+' 秒後 · '+(wind>=0?'風轉'+rows[stage.wind[wave+1]]+'排':bossLane()>=0&&wave===1?rows[bossLane()]+'排迎王':'第 '+(wave+2)+' 波');
 }
 if(stage.ships){
  const boat=rows[stage.ships[wave]]+'排';
  info=left<=5?left+' 秒後 · 船靠'+rows[stage.ships[wave+1]]+'排':
   (game.lostShips&(1<<wave)?'信件落海':'守住'+boat+'燈船')+(wind>=0?' · '+rows[wind]+'排順風':'');
 }
 if(boss)info=boss.hp>0?boss.name+' ♥ '+Math.ceil(boss.hp)+' / '+boss.max:boss.name+(boss.hp<=0?'已倒下！':'已闖入！');
 if($('brief').textContent!==info)$('brief').textContent=info;
}

function step(){
 const oldWave=game.wave;
 game.step();render(oldWave!==game.wave);forecast();
 if(stage.grove){
  if(stage.grove===6&&game.boss){
   let dim=$('dimHeart');
   if(!dim){dim=actor(18,91,2,0,'enemy boss').el;dim.id='dimHeart'}
   dim.hidden=game.boss.hp<=0;dim.style.top=yAt(3-game.boss.r)+'%';
  }
  if(game.tick%20===0||oldWave!==game.wave)groveUI();
  if(stage.grove>=2&&[500,1060].includes(game.tick)){
   const swap=game.swap;
   const waveNo=game.wave+1;
   const entry=stage.waves[waveNo].find(x=>x[2]===10||x[2]===11)[1];
   dialog('第 '+(waveNo+1)+' 波 · 轉枝',forkMap(entry,swap),19,[['保持原路',null],['轉動岔口',turnRoot]]);
  }
 }
 if(time>toastUntil&&stage.grove)say(stage.grove===6?'亮心在第 '+(game.wave===1?'三':'二')+' 排 · 限時 100 秒':stage.tips[game.wave],2);
 else if(time>toastUntil)say(selected===3?'點一排施放星落':selected===4?'點植物回收一半月露':boss?.hp>0?rows[boss.r]+'排補岩莓，星落扣王 300！':stage.ships?'護住'+rows[stage.ships[wave]]+'排燈船，通關收信。':'點植物 ↑ 升級　·　擊退 +8 月露',1);
 $('wave').textContent=next===plan.length?'最後 '+enemies.length+' 隻':'第 '+(wave+1)+' 波 / 3';
 $('bar').style.width=Math.min(100,Math.floor(time/end*100))+'%';
 if(game.over)finish(lives>0);
}
function dialog(title,copy,type,actions){
 paused=true;document.body.classList.add('paused');$('title').textContent=title;$('copy').innerHTML=copy;$('stamp').innerHTML=art(type);
 $('choices').replaceChildren();
 for(const [label,fn] of actions){
  const b=document.createElement('button');b.textContent=label;b.className=actions.at(-1)[0]===label?'primary':'alt';
  b.onclick=()=>{resume();if(fn)fn()};$('choices').append(b);
 }
 modal.showModal();modal.scrollTop=0;
}
function resume(){modal.close();paused=false;document.body.classList.remove('paused');last=performance.now()}
function finish(win,review=false){
 phase='over';refresh();if(!review)MoonSound.bells(win?[587,740,880,1318,1175]:[440,370,294],.15);
 const retry=()=>reset(level);
 if(win&&!review){
  if(stage.ships)collectMail();
  records[level]=Math.max(records[level],lives);
  try{
   // A different tab may have earned more stars or already seen a later chapter.
   const previous=JSON.parse(localStorage.getItem(saveKey)||'[]');
   records=records.map((v,i)=>Math.max(v,[1,2,3].includes(previous?.[i])?previous[i]:0));
   const tail=Array.isArray(previous)?previous.slice(records.length):[];
   localStorage.setItem(saveKey,JSON.stringify(records.concat(tail)));saved=true;
  }catch{saved=false}
  chapters();
 }
 if(win&&!review){
  recordNight();
  const key=level===5?'crossing':level===11?'ending':null;
  if(key&&!readLocal('seen-'+key)){
   screenFilm(key,()=>finish(true,true));return;
  }
 }
 const total=currentStars();
 const ending=stage.ending??epilogues[level]??'又一盞守夜燈亮了。';
 const advice=stage.grove?(stage.grove===1?'先升二、三排鈴蘭，補跳豆莢照顧兩路。':time>=100?'時間到！亮心還剩 '+Math.ceil(game.boss.hp)+' HP。星落每次扣 300，瞄準發光排。':time<29?'先升二、三排，在入夜前讓金苔衛與背苔獸分路。':stage.grove===5?'直行、直行、交叉。狂化獸破陣前用星落解圍。':stage.grove===2?'把金苔衛和背苔獸分路，先升二、三排。':stage.grove===3?'讓背苔王落單，星落留在末波打王。':'先防漏怪：金格換位會加速，星落可清掉整排護衛。'):breach?'首領突破了'+rows[bossLane()]+'排！下次用霜花拖慢牠，後方補三株鈴蘭。':level===1?'風道依序走中、上、下排，提前放霜花。':'每排補第二株鈴蘭，敵人聚集時用星落解圍。';
 const result=win?'<div class="rating">'+'★'.repeat(lives)+'☆'.repeat(3-lives)+'</div>'+ending+(stage.ships?'<br><button id="openLetters">✉ 本局護送 '+letterCount(7&~game.lostShips)+' / 3　拆信 ›</button>':''):advice;
 const stats='<br>擊退 '+kills+' / '+plan.length+'　·　剩餘 '+lives+' 顆心';
 const buttons=[['重試本關',retry]];
 if(win&&level+1<levels.length)buttons.push(['下一關 ▶',()=>reset(level+1)]);
 else buttons.push(['世界地圖',()=>{reset(level);openAtlas(level)}]);
 if(win)buttons.unshift(['闖關總榜',()=>rank(true)]);
 dialog(win?((level+1)%6===0?'第 '+Math.ceil((level+1)/6)+' 章守住了！':stage.name+'守住了！'):'燈火熄滅了',result+stats+
 (win?'<div class="points">'+game.score.toLocaleString('en-US')+' 分</div><small>擊退 '+kills*100+' ＋ 速殺 '+game.swift+' ＋ 收尾 '+game.closing+'<br>用時 '+time.toFixed(2)+' 秒 · 戰役最佳 '+total+' / '+levels.length*3+' 星　·　'+(saved?'已儲存':'僅本次有效')+'</small><div id="sync" role="status"></div>':''),win?3:breach?9:6,buttons);
 if(win){
  if($('openLetters'))$('openLetters').onclick=()=>readLetters(level,()=>finish(true,true));
  showSummary();
 }
}
function pause(){
 if(phase!=='run'||paused)return;
 const leave=()=>dialog('放棄本局？','本局布陣會清空，已獲得的星星會保留。',4,[['放棄本局',()=>{reset(level);openAtlas()}],['返回暫停',pause]]);
 dialog('暫停守夜',stage.name+' · 第 '+(wave+1)+' 波 · 擊退 '+kills+' 隻',5,[['世界地圖',leave],['繼續',null]]);
}
$('field').onclick=e=>{
 if(selected!==3||e.target.closest('.plot'))return;
 const rect=$('field').getBoundingClientRect();
 place(Math.max(0,Math.min(rows.length-1,Math.floor((e.clientY-rect.top)*rows.length/rect.height)))*(stage.grove?5:6));
};
const plotLabel=i=>'第 '+(Math.floor(i/(stage.grove?5:6))+1)+' 排，第 '+(i%(stage.grove?5:6)+1)+' 格';
for(let i=0;i<20;i++){
 const b=document.createElement('button');b.className='plot';b.onclick=()=>place(i);plots.push(b);$('plots').append(b);
}
cards.forEach(([name,role,cost],i)=>{
 const b=document.createElement('button');b.className='card';b.innerHTML=art(i===5?19:i)+'<div class="label">'+name+'<small>'+role+'</small><span class="price">'+(cost?'<span class="drop"></span>'+cost:'回收')+'</span></div>';
 b.onclick=()=>choose(i);buttons.push(b);$('deck').append(b);
});

$('help').onclick=()=>dialog('守夜指南','<p>每漏一隻扣一心，首領扣兩心。守完三波就能前往下一關。剩幾心就拿幾星。</p><p>點卡片再點空地。點場上植物會暫停，可花月露升到三級並回滿耐久。升級只在本局有效。</p><p>每 2.5 秒 +5 月露，擊退 +8。移植含升級費，開戰前全退、開戰後退一半。星落每關兩次，清一排小怪，對首領扣 300。</p><p>'+stage.brief+'</p>'+(stage.ships?'<p>每波護一艘船。敵人突破當下的燈船排，這波的信會落海。通關收信，重打可補，不影響解鎖。</p>':''),stage.icon,[['知道了',null]]);
$('restart').onclick=()=>dialog('重新開始？','這一局的進度會重置。',4,[['取消',null],['重新開始',()=>reset(level)]]);
$('start').onclick=()=>start();$('pause').onclick=pause;
modal.oncancel=e=>{e.preventDefault();if(phase!=='over'&&!$('register'))resume()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{
 if(paused||e.repeat)return;
 if(/^[1-5]$/.test(e.key))choose(+e.key-1);
 if(e.key==='Escape')pause();
});
let carry=0;
function frame(now){
 const dt=Math.min(.08,Math.max(0,(now-last)/1000));last=now;
 if(phase==='run'&&!paused){
  carry+=dt*speed;
  while(carry>=.05&&phase==='run'&&!paused){carry-=.05;step()}
 }else carry=0;
 requestAnimationFrame(frame);
}
function forkMap(entry,swap){
 const chart=cross=>{
  const dest=r=>r===0?1:r===3?2:cross?3-r:r;
  const safe=dest(1)!==dest(entry);
  return '<div><b>'+(cross?'交叉':'直行')+'</b><svg viewBox="0 0 152 94">'+[0,1,2,3].map(r=>{
   const y=12+r*23,d=dest(r),c=r===1?'#ffda76':r===entry?'#ffa4a4':'#99bad0';
   return '<path d="M112 '+y+' H94 L50 '+(12+23*d)+' H27" stroke="'+c+'" stroke-width="3" fill="none"/><text x="115" y="'+(y+5)+'" fill="'+c+'">'+(r===1?'衛':r===entry?'獸':r+1)+'</text>';
  }).join('')+'<text x="4" y="40" fill="white">二</text><text x="4" y="63" fill="white">三</text></svg><strong style="color:'+(safe?'#99ffd5':'#ffbe88')+'">'+(safe?'分路 · 破甲':stage.grove===5?'同路 · 狂化！':'同路 · 有甲')+'</strong></div>';
 };
 return '<div class="forkmap">'+chart(game.route)+chart(!game.route)+'</div>'+(swap?'金格第 '+(swap[0]%5+1)+' 欄互換 · 射手加速 12 秒':'金苔衛和背苔獸分路就能破甲')+(stage.grove===6?'<br>下波亮心：第 '+(game.wave===0?'三':'二')+' 排':'');
}

function turnRoot(){if(game.act(7,0)){groveUI();tone(620,.15)}}
function groveUI(){
 const box=$('rootbar');box.hidden=!stage.grove;
 if(!game.started)$('grovePoints').textContent='';if(!stage.grove)return;
 $('turn').hidden=stage.grove<2||game.started;
 $('turn').onclick=turnRoot;
 const entry=stage.waves[game.wave].find(x=>x[2]===10||x[2]===11)?.[1];
 $('roottext').textContent=stage.grove===1?'一、二 → 二排　｜　三、四 → 三排':(game.route?'交叉':'直行')+'　衛 → '+rows[game.branch(1)]+'　獸 → '+rows[game.branch(entry)]+'　'+(game.branch(1)===game.branch(entry)?(stage.grove===5?'狂化！':'同路有甲'):'分路破甲');
 $('grovePoints').hidden=!game.started||stage.grove===6;
 if(stage.grove===6&&game.started)$('roottext').textContent='♥ '+rows[game.wave===1?2:1]+'排亮心　'+Math.max(0,Math.ceil(game.boss?.hp??6350))+' HP　剩 '+Math.ceil(100-time)+' 秒';

 plots.forEach((b,i)=>b.classList.toggle('soil',!!game.swap?.includes(i)));
 $('roots').innerHTML=[0,1,2,3].map((r)=>'<path d="M100 '+(r*25+12.5)+' H78 L65 '+(game.branch(r)*25+12.5)+' H5" stroke="'+(game.branch(r)===1?'#aaffcf':'#ffd677')+'"/>').join('');
}
reset(unlocked());requestAnimationFrame(frame);