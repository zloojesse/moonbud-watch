'use strict';
function book(k){
 const [name,hp,v,bite,note]=foes[k];
 const found=levels.filter(s=>s.waves.flat().some(a=>a[2]===k));
 dialog(name,'<div class="catalog">'+foes.map(([label],j)=>'<button aria-label="'+label+'" aria-pressed="'+(k===j)+'">'+art(j+6)+'</button>').join('')+
 '</div><strong>生命 '+hp+'　移速 '+v+'　秒傷 '+bite+'</strong><p>'+note+'</p><small>出沒地點 · '+found.map(s=>s.name).join('、')+'</small>',k+6,[['返回遊戲',null]]);
 document.querySelectorAll('.catalog button').forEach((b,j)=>b.onclick=()=>book(j));
}
$('book').onclick=()=>book(Math.max(...plan.map(a=>a[2])));
$('ranks').onclick=()=>rank(level);
const endpoint='https://moonbud-ranks.zloojesse.workers.dev/ranks?stage=';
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
function rank(l,submit=false){
 const back=submit?['回到結算',()=>finish(true)]:['返回遊戲',null];
 dialog(levels[l].name+' · 前十名',
 (submit?'<b>本局 '+game.score+' 分</b><form id="register"><input aria-label="公開暱稱" maxlength="12" required placeholder="輸入公開暱稱"><button>送出</button></form><small>僅送出後公開暱稱和成績。以瀏覽器識別碼區分玩家，傳送本局操作供驗分，每關保留個人最高分。</small>':
 '<div id="switcher">'+levels.map((s,i)=>'<button aria-pressed="'+(i===l)+'">'+(i+1)+'</button>').join('')+'</div>')+
 '<div id="notice" role="status">讀取中…</div><ol id="list"></ol><details><summary>分數怎麼算？</summary>每心 1000、擊退每隻 50、未用星落每次 100。比 120 秒快的部分，每秒加 20 分。暫停不計時，倍速不影響計分。</details>',levels[l].icon,[back]);
 document.querySelectorAll('#switcher button').forEach((b,j)=>b.onclick=()=>rank(j));
 const notice=$('notice'),list=$('list'),form=$('register');
 let sequence=0;
 async function load(data){
  const seq=++sequence;
  try{
   const res=await fetch(endpoint+(l+1),{signal:AbortSignal.timeout(10000),...(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});
   if(seq!==sequence)return;
   if(!res.ok){notice.textContent=res.status===429?'送出太頻繁，請稍後再試。':res.status===422?'無法驗證本局，請重新整理後再挑戰。':'排行榜暫時無法使用。';return}
   const payload=await res.json();
   if(seq!==sequence)return;
   const items=data?payload.rows:payload;
   notice.textContent=data?(payload.updated?'已登錄 '+payload.score+' 分！':'已保留先前更高的成績。'):items.length?'本關最佳成績':'還沒有人登榜，來搶第一！';
   if(data)form.hidden=true;
   list.replaceChildren();
   items.forEach(({name,score,hearts},i)=>{
    const li=document.createElement('li');
    for(const v of [i+1,name,'♥'.repeat(hearts),score]){const span=document.createElement('span');span.textContent=v;li.append(span)}
    list.append(li);
   });
  }catch{if(seq===sequence)notice.textContent='連不上排行榜，仍可離線玩。'}
  finally{if(form&&data)form.querySelector('button').disabled=false}
 }
 if(form){
  const input=form.querySelector('input');
  try{input.value=localStorage.getItem('moonbud-name')||''}catch{}
  form.onsubmit=e=>{
   e.preventDefault();const name=input.value.trim();
   if(!/^[\p{L}\p{N}_-]{1,12}$/u.test(name)){notice.textContent='暱稱限 1–12 個字母、數字、漢字、_ 或 -。';return}
   try{localStorage.setItem('moonbud-name',name)}catch{}
   form.querySelector('button').disabled=true;notice.textContent='正在驗證戰局…';
   load({name,id:playerKey(),board,log:game.log});
  };
 }
 load();
}
