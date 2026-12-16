'use strict';
// Chapter pages have six stops and a seventh portal. Only levels[] can start battles.
const chapterName=page=>['星環之夜','霧海來信','會走路的森林'][page]??'第 '+(page+1)+' 章';
const epilogues=[
 '最後一盞村燈亮起，燈芯裡竟藏著半張星圖。另一半，在霜橋對岸。',
 '橋下的冰裂開了。兩張星圖在風中合攏，指向一座沒有月光的山。',
 '蝕月王倒下，山谷裡亮起成千上萬隻螢火蟲。牠們排成一支向南的箭。',
 '螢火蟲把你帶到一棵琥珀樹下。樹心裡，封著星環城的鑰匙。',
 '琥珀在掌心融化。城門開了，門後的星環后卻一直望著海。',
 '六盞燈連成星環。星環后交給你一封濕透的信：「海上還有第七盞燈。別讓它熄了。」'
];
const prologues=[
 '今夜，三盞村燈接連熄滅。守住月芽村，找出藏在燈芯裡的線索。',
 '半張星圖引你走上結霜的橋。聽風聲，風會帶著敵人換排。',
 '星圖上的月亮突然消失。守住中排，別讓蝕月王吞下最後一線光。',
 '山腳的螢火忽明忽暗，裡面混著不怕岩莓的燈蛾。',
 '琥珀嶺上，晶甲獸守著一把透明的鑰匙。讓霜花穿過晶甲。',
 '星環城的鐘停在午夜。越過城牆，你聽見一陣不該出現在山頂的潮聲。'
];
const atlasPoints=[[68,355],[183,314],[286,252],[170,206],[66,149],[182,97],[290,45]];
const trails=['C100 308 139 347 183 314','C219 279 275 319 286 252','C284 192 225 237 170 206','C132 178 76 216 66 149','C64 94 138 133 182 97','C218 64 265 99 290 45'];
function atlasRoute(base){
 return '<svg class="trail" viewBox="0 0 360 430" aria-hidden="true">'+trails.map((curve,j)=>{
  if(j===5&&base+6>levels.length)return '';
  const d='M'+atlasPoints[j].join(' ')+curve;
  const color=base+j>=levels.length-1?'#c8d6ec77':base+j<cleared()?'#ffe194':'#c7c3e0';
  return '<path d="'+d+'" stroke="#221d4088" stroke-width="6"/><path d="'+d+'" stroke="'+color+'" stroke-width="3" stroke-dasharray="2 6"/>';
 }).join('')+'</svg>';
}
function openAtlas(focus=level){
 const page=Math.floor(focus/6),base=page*6;
 const lastPage=Math.floor(levels.length/6);
 const pager='<div class="pager"><button id="prevPage" aria-label="上一章" '+(!page?'disabled':'')+'>‹</button><strong>第 '+(page+1)+' 章 · '+chapterName(page)+'</strong><button id="nextPage" aria-label="下一章" '+(page>=lastPage?'disabled':'')+'>›</button></div>';
 const chart='<div class="chart '+(base>=levels.length?'misty':'')+'">'+(page===1?seaAtlas():atlasLandscape(page))+atlasRoute(base)+'</div>';
 dialog('世界地圖',pager+chart+'<div id="journal" aria-live="polite"></div>',5,[['返回',null],['出發',null]]);
 $('stamp').replaceChildren();
 $('prevPage').onclick=()=>openAtlas(Math.max(base-6,Math.min(base-1,unlocked())));
 $('nextPage').onclick=()=>openAtlas(base+6);
 const map=document.querySelector('.chart');
 const go=$('choices').lastChild;
 function inspect(i){
  const s=levels[i],done=records[i],locked=i>unlocked();
  for(const b of map.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.index===i));
  let copy=done?(s.ending??epilogues[i]??'這一站已點燈。'):(s?.intro??prologues[i]??s?.brief);
  if(!s)copy=i===6?'潮水送來一隻紙船，船底寫著：「循著第七盞燈，來霧海找我。」':'遠方尚在霧中。新的航線會隨故事逐段開放。';
  else if(locked)copy='先守住第 '+i+' 關「'+levels[i-1].name+'」，這一站就會亮起。';
  $('journal').innerHTML='<b>第 '+(i+1)+' 關 · '+(s?s.name:'迷霧區')+'　'+(!s?'尚未開放':locked?'未解鎖':done?'★'.repeat(done)+'☆'.repeat(3-done):'可挑戰')+'</b><div>'+copy+'</div>';
  if(s?.ships&&done){
   const letter=document.createElement('button');letter.className='mapLetter';
   letter.textContent='✉ '+letterCount(mailMask(i))+' / 3　讀信';
   letter.onclick=()=>readLetters(i,()=>openAtlas(i));$('journal').append(letter);
  }
  go.disabled=!s||locked;
  go.textContent=!s?'等待開放':locked?'尚未解鎖':i===level&&plants.some(Boolean)?'繼續布陣':done?'再次挑戰':'前往布陣';
  go.onclick=()=>{if(go.disabled)return;resume();if(i!==level)change(i)};
 }
 atlasPoints.forEach(([x,y],j)=>{
  const i=base+j,s=levels[i],done=records[i],locked=i>unlocked(),portal=j===6;
  if(portal&&page===lastPage)return;
  const b=document.createElement('button');
  b.className='stop '+(!s?'fog':locked?'locked':done?'lit':'nextStop');
  b.style.left=x/360*100+'%';b.style.top=y/430*100+'%';
  b.dataset.index=i;
  const label=portal?(s?'下一章 ›':'迷霧 ›'):s?s.name:'未開放';
  b.setAttribute('aria-label','第 '+(i+1)+' 關 '+(s?s.name:'尚未開放')+(portal?'，查看下一章':done?'，'+done+' 星':locked&&s?'，尚未解鎖':''));
  b.innerHTML='<span class="pin">'+(s?art(s.icon):'?')+'<i>'+(i+1)+'</i></span><span class="town">'+label+'</span>'+(done?'<span class="earned">'+'★'.repeat(done)+'☆'.repeat(3-done)+'</span>':'');
  b.onclick=()=>portal?openAtlas(i):inspect(i);
  map.append(b);
  if(!portal&&s?.ships&&done){
   const fleet=document.createElement('span');fleet.className='fleet';
   fleet.style.left=((x>250?x-70:x+31)/360*100)+'%';fleet.style.top=y/430*100+'%';
   fleet.innerHTML=boatArt().repeat(letterCount(mailMask(i)));map.append(fleet);
  }
 });
 inspect(focus);
}
