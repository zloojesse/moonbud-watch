'use strict';
function book(k){
 const [name,hp,v,bite,note]=foes[k];
 const found=levels.filter(s=>s.waves.flat().some(a=>a[2]===k));
 dialog(name,'<div class="catalog">'+foes.map(([label],j)=>'<button aria-label="'+label+'" aria-pressed="'+(k===j)+'">'+art(j+6)+'</button>').join('')+
 '</div><strong>生命 '+hp+'　移速 '+v+'　秒傷 '+bite+'</strong><p>'+note+'</p><small>出沒地點 · '+found.map(s=>s.name).join('、')+'</small>',k+6,[['返回遊戲',null]]);
 document.querySelectorAll('.catalog button').forEach((b,j)=>b.onclick=()=>book(j>=8?j+1:j));
}
$('book').onclick=()=>book(Math.max(...plan.map(a=>a[2])));
$("ranks").onclick=()=>rank();
const endpoint="https://moonbud-ranks.zloojesse.workers.dev/campaign";
let device;
function playerKey(){
 if(device)return device;
 try{device=localStorage.getItem('moonbud-id')}catch{}
 if(!device||!(/^[a-f0-9]{32}$/).test(device)){
  device=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  try{localStorage.setItem('moonbud-id',device)}catch{}
 }
 return device;
}

const validName=s=>typeof s==='string'&&/^[\p{L}\p{N}_-]{1,12}$/u.test(s);
function readLocal(k){
 try{return JSON.parse(localStorage.getItem('night4-'+k))}catch{return null}
}
function remember(k,value){
 try{localStorage.setItem('night4-'+k,JSON.stringify(value));return true}catch{return false}
}
let nickname=readLocal('name'),me=readLocal('me'),pending=readLocal('queue')||{};
let syncing=false,statusText='';
function showSummary(){
 $('profile').textContent=nickname?'✎ '+nickname:'✎ 訪客';
 const el=$('sync');
 if(el)el.textContent=!nickname?'訪客模式 · 不登榜':[
  me?'已過 '+me.stage+' 關 · 累積 '+me.score.toLocaleString('en-US')+' 分':'',
  statusText
 ].filter(Boolean).join('｜');
}
function identify(){
 dialog('你的守夜人名字','<b>先比通過幾關，再比累積分數</b>'+
  '<form id="register"><input maxlength="12" aria-label="公開暱稱" placeholder="輸入公開暱稱" autocomplete="off" required></form>'+
  '<div id="notice" role="status"></div><small>本瀏覽器會記住你。通關自動公開暱稱、進度和分數，並傳送操作供驗分。改名沿用紀錄，下次通關更新。</small>'+
  (unlocked()&&!me?'<p>舊星星保留。可直接續玩，總榜從第一關起依序計分。</p>':''),
  5,[['訪客試玩',()=>{nickname='';remember('name','');showSummary()}],['開始闖關',null]]);
 const form=$('register'),input=form.querySelector('input');
 try{input.value=nickname||localStorage.getItem('moonbud-name')||''}catch{}
 $('choices').lastChild.onclick=()=>form.requestSubmit();
 form.onsubmit=e=>{
  e.preventDefault();const name=input.value.trim();
  if(!validName(name)){$('notice').textContent='限 1–12 個字母、漢字、數字、_ 或 -';return}
  nickname=name;resume();

  if(!remember('name',name))say('目前瀏覽器無法記住名字。');
  showSummary();sync();
 };
}
function recordNight(){
 if(!nickname)return;
 const s=level+1,old=pending[s];
 if(!old||game.score>old.score||(game.score===old.score&&game.tick<old.tick)){
  pending[s]={board,log:game.log,score:game.score,tick:game.tick};
  remember('queue',pending);
 }
 sync();
}
async function sync(){
 if(syncing||!nickname||!Object.keys(pending).length)return;
 syncing=true;statusText='驗分中…';showSummary();
 try{
  while(nickname&&Object.keys(pending).length){
   const s=Math.min(...Object.keys(pending)),entry=pending[s];
   const res=await fetch(endpoint+'?stage='+s,{method:'POST',signal:AbortSignal.timeout(10000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({name:nickname,id:playerKey(),board:entry.board,log:entry.log})});
   if(res.status===409){statusText='待補第 '+(await res.json()).next+' 關';break}
   if(res.status===422||res.status===413){
    delete pending[s];remember('queue',pending);statusText='第 '+s+' 關驗分失敗，請重試本關';break;
   }
   if(!res.ok)throw Error();
   const result=await res.json();
   me=result.me;remember('me',me);
   if(pending[s]===entry)delete pending[s];
   remember('queue',pending);
   statusText=result.updated?'已登榜':'保留最佳';
  }
 }catch{statusText='待同步，開總榜重試'}
 finally{syncing=false;showSummary()}
}
async function rank(fromResult=false){
 dialog('闖關總榜 · 前十名','<b>先比通關數，再比各關最佳分數總和</b><div id="sync"></div>'+
 '<div id="notice" role="status">讀取中…</div><ol id="list"></ol>'+
 '<details><summary>分數怎麼算？</summary><p>從第一關依序通過，每關只取最高分。重打可刷新，不會重複加分。同關同分比累積用時，越短越前面。</p>'+
 '<p>每隻擊退 100 分，出場時另有 400 速殺分，每秒減 20，最低 0。漏怪不得分。最後一隻出場後，收尾分從 600 每秒減 20，最低 0。暫停不計時，倍速不加分。</p></details>',3,
 [fromResult?['回到結算',()=>finish(true,true)]:['返回遊戲',null]]);
 const notice=$('notice'),list=$('list');
 showSummary();await sync();
 try{
  const res=await fetch(endpoint,{signal:AbortSignal.timeout(10000)});
  if(!res.ok)throw Error();
  const items=await res.json();
  notice.textContent=items.length?'名次　　守夜人　　通關　　總分':'還沒有人登榜，來搶第一！';
  items.forEach(({name,score,stage},i)=>{
   const li=document.createElement('li');
   for(const v of [i+1,name,stage+' 關',score.toLocaleString('en-US')]){
    const span=document.createElement('span');span.textContent=v;li.append(span);
   }
   list.append(li);
  });
 }catch{notice.textContent='連不上總榜，仍可繼續遊玩。'}
}
$('profile').onclick=()=>identify();
window.addEventListener('online',sync);
const forms=[['鈴蘭','雙鈴引路','月冠鈴姬'],['霜花','旋雪風車','極光雪冠'],['岩莓','苔盾莓將','山莓岩龜']];
const roles=['單體連射 · 擅長集火首領','整排穿透 · 擅長群體緩速','前排防禦 · 擅長攔截地面敵人'];
const tactics=[
 '種在左側，讓每一發都能追上敵人。遇到晶甲獸時，傷害降低 30%。',
 '一發能打中同排多隻，讓牠們慢 45%，持續 2.3 秒。放在鈴蘭前方，對晶甲獸也能打出完整傷害。',
 '種在射手右邊，用厚甲擋住敵人。燈蛾會飛過去，記得搭配霜花。耐久快耗盡時升級，立刻回滿。'
];
forms[5]=['跳豆莢','雙翼跳豆','金冠跳豆'];roles[5]='鄰排彈射 · 擅長兩路合擊';tactics[5]='命中後再彈向隔壁排一隻敵人，彈射不暴擊。';
function plantStats(t,lvs){
 const row=(label,stat)=>'<tr><th>'+label+'</th>'+lvs.map(l=>'<td>'+stat(l)+'</td>').join('')+'</tr>';
 return '<table class="stats">'+row('造型',l=>art(t===5?19:t,l)+'Lv.'+l+'<br>'+forms[t][l-1])+
  row('攻擊力',l=>t===2?'不攻擊':damage(t,l))+
  row('秒／發',()=>t===2?'—':(intervalTicks(t)/20).toFixed(2))+
  row('暴擊傷害',l=>t===2?'無':Math.round(damage(t,l)*critMultiplier[t]))+
  row('耐久',l=>health(t,l))+row('防禦減傷',l=>armor(t,l)+'%')+
  row('花費',l=>l===1?'種 '+cards[t][2]:'升 '+upgradeCost({type:t,lv:l-1}))+
  '</table>'+(critEvery[t]?'<div class="critline">每 '+critEvery[t]+' 發必暴擊 · '+critMultiplier[t]+' 倍傷害</div>':'');
}
function flora(t){
 dialog('植物圖鑑','<div id="switcher">'+forms.map(([name],j)=>'<button aria-pressed="'+(j===t)+'">'+name+'</button>').join('')+
  '</div><b>'+roles[t]+'</b>'+plantStats(t,[1,2,3])+'<p>'+tactics[t]+'</p>',t,[['返回遊戲',null]]);
 $('stamp').replaceChildren();
 [...$('switcher').children].forEach((b,j)=>b.onclick=()=>flora(j===3?5:j));
}
$('flora').onclick=()=>flora(selected<3||selected===5?selected:0);

function enterNight(){
 MoonSound.enter();
 if(validName(nickname)){showSummary();sync()}
 else if(nickname==='')showSummary();
 else{nickname='';showSummary();identify()}
}
if(cleared()>=6&&!readLocal('seen-crossing'))screenFilm('crossing',enterNight);
else if(!cleared()&&!readLocal('seen-opening'))screenFilm('opening',enterNight);
else enterNight();
