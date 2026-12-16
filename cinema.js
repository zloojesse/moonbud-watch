/* The Moonbud paper theatre. No dependency on battle state or art assets. */
(() => {
 'use strict';
 const P=(d,fill='none',edge='',w=2)=>`<path d="${d}" fill="${fill}"${edge?` stroke="${edge}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
 const O=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
 const A=(x,y,s,body,cls='')=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}">${body}</g></g>`;
 const twinkle=(x,y,s=1)=>A(x,y,s,P('M0 -8 2 -2 8 0 2 2 0 8 -2 2 -8 0 -2 -2Z','#ffe8ae'));
 const stars=Array.from({length:36},(_,i)=>i%6===0?twinkle((i*139+49)%760,18+(i*67)%202,.4+i%3*.18):O((i*139+49)%760,18+(i*67)%202,i%3*.55+.5,i%4?'#b6c8d5':'#ffd598')).join('');
 const specks=(x,y)=>Array.from({length:15},(_,i)=>A(x+(i*29)%120-60,y+(i*17)%64-32,.4+(i%4)*.14,twinkle(0,0), 'mf-spark')).join('');
 const hill=(d,c,edge='#181e37')=>P(d,c,edge,3);
 function sky(t='night'){
  const colors={night:['#1a1935','#483956'],sea:['#13233e','#527582'],dawn:['#302641','#bb8389']};
  const [c1,c2]=colors[t];
  return `<defs><linearGradient id="mf-sky" x2="0" y2="1"><stop stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><radialGradient id="mf-halo"><stop stop-color="#ffe7a0" stop-opacity=".65"/><stop offset="1" stop-color="#ffc777" stop-opacity="0"/></radialGradient><pattern id="mf-grain" width="37" height="31" patternUnits="userSpaceOnUse"><path d="M3 4h1m9 10h2m14 9h1M6 24h1m27-16h1" stroke="#fff4db" stroke-opacity=".14"/><path d="M10 7h2m11 16h1m8-10h2" stroke="#17182e" stroke-opacity=".34"/></pattern></defs><rect width="800" height="450" fill="url(#mf-sky)"/>${stars}${A(611,87,1.2,O(0,0,77,'url(#mf-halo)')+P('M14 -43C-31 -27 -24 29 22 34C-17 64 -59 19 -38 -19Q-23 -45 14 -43Z','#f6dfa7')+P('M-31 -17Q-37 8 -23 28','none','#fff1c6',3))}`;
 }
 function house(x,y,s,c){
  return A(x,y,s,P('M-61 0-53-64 35-71 60 0Z',c,'#1e203b',4)+P('M-73-58-23-106 51-77 67-52 11-65Z','#373453','#1e203b',4)+P('M-33-53h15v20h-15zm44-1h19v23H11z','#bc8c90','#2a2743',3)+P('M-5 0v-24h18V0','#463650')+P('M-43-10l16 2M27-18l17 2','none','#d1a5a3',1.3));
 }
 const lamp=(x,y,s,lit=false,delay=0)=>A(x,y,s,P('M-5 0V-78H5V0Z','#44324b','#25223c')+`<g class="${lit?'mf-ignite':'mf-nightlight'}" style="--d:${delay}s">${O(0,-78,67,'url(#mf-halo)')}${P('M-15-95H15L11-66H-11Z','#ffd583','#352b45',3)}${P('M0-92l-5 16 6 7 5-10Z','#fff5cb')}</g>`+P('M-21-94L0-109 22-94ZM-17-65h34l-7 5h-20Z','#80566d','#29253e',3)+P('M-13-93l3 24m22-24l-3 24','none','#b0827a',2));
 const hilltown=()=>hill('M0 276Q91 161 222 222T402 222Q547 130 800 249V450H0Z','#343555')+hill('M0 306Q120 267 265 290T514 265Q634 202 800 284V450H0Z','#45516a')+house(161,303,.88,'#745568')+house(266,312,.68,'#8a6877')+house(444,295,.93,'#745568')+house(546,305,.68,'#896876')+hill('M0 337Q159 300 293 321T560 314Q692 290 800 337V450H0Z','#56516a')+P('M125 450Q464 326 643 319Q480 367 426 450Z','#685a73')+hill('M0 393Q83 391 165 450H0ZM585 450Q716 385 800 389V450Z','#292641');
 function hero(x,y,s,pose=''){
  return A(x,y,s,P('M-36 5Q0-6 38 4Q0 14-36 5Z','#22223a')+P('M-16-18l-4 20h12l7-20m11 0l3 20h11l-6-23','#434359','#23223c',3)+`<g class="${pose}">${P('M-11-62Q-26-48-33-25L-10-16 26-22Q21-52 12-66Z','#db796e','#432d47',4)}${P('M-22-42Q3-29 30-43L38-36Q18-20-6-29Z','#fbb18a')}${P('M-23-80Q-1-102 20-78L29-59 11-47-17-56Z','#ad5774','#352641',4)}${P('M-13-77Q-2-91 9-77L16-60Q4-49-12-58Z','#f2ba91')}${O(7,-67,2.5,'#302841')}${P('M-23-84Q-16-83-6-94l5 2-6 12-17 4Z','#ffc27e')}${P('M9-43q12 6 23-8','none','#f4b788',6)}${O(32,-51,4,'#ffd1a0')}</g>`);
 }
 function queen(x,y,s){
  return A(x,y,s,P('M-60 2Q-18-41-28-109L34-110Q24-51 67 2Z','#725a9d','#282541',4)+P('M-35-2Q-14-44-10-89H23Q24-46 41-2Z','#ada0c5')+P('M-22-103L-26-135-13-125 1-149 15-125 30-136 27-103Z','#dfbb85','#473854',4)+P('M-14-113Q1-128 17-113L14-90 3-82-12-91Z','#f2c6ab')+O(-6,-105,2.5,'#3d2d46')+O(7,-105,2.5,'#3d2d46')+P('M-22-84Q-37-68-55-63','none','#d7a9a6',8)+O(-57,-63,5,'#f2c6ab')+P('M-8-80L3-64 14-80 3-89Z','#fff0ab'),'mf-breath');
 }
 function keeper(x,y,s,light=false){
  return A(x,y,s,P('M-54 2Q-38-35-29-83L20-88Q35-41 47 2Z','#53788a','#26354d',4)+P('M-31-84Q-34-119-5-125Q20-124 28-91L18-79-16-75Z','#819499','#26354d',4)+P('M0-112Q15-108 18-91L6-81-9-90Z','#e1ad96')+O(13,-100,2.4,'#342b43')+P('M7-91q22 6 17 26L-2-83Z','#e0c5ac')+P('M18-72Q35-58 56-68','none','#e0ad92',8)+lamp(61,-23,.41,light,.9),'mf-breath');
 }
 function lily(x,y,s){
  return A(x,y,s,P('M-43 5Q-34-26-8-7Q7-29 48-17Q32 12-43 5Z','#70a99b','#34405b',3)+`<g class="mf-bloom">${P('M0 0Q-16-30-2-62Q12-84 30-62m-35 17Q-21-58-32-46','none','#a7bd9a',6)}${P('M17-64Q28-72 36-60L42-42Q34-33 18-40L12-46ZM-39-48Q-29-56-20-47L-15-33Q-25-25-39-33L-44-38Z','#ffd88e','#9a6276',3)}${O(27,-48,3,'#694653')}${O(34,-48,3,'#694653')}${O(28,-59,26,'url(#mf-halo)')}</g>`);
 }
 const map=(x,y,s)=>A(x,y,s,P('M-74-47L-19-52 12-47 68-56 76 47 22 53-14 43-74 49Z','#e8b886','#5c475b',4)+P('M-69-42L-18-47-13 37-69 43Z','#f3cf9d')+P('M16-41L64-50 71 42 24 47Z','#f3cf9d')+P('M-45 19l25-34 28 19 28-31 14 30','none','#7b586e',2.5)+[[-45,19],[-20,-15],[8,4],[36,-27],[50,3]].map(([a,b])=>O(a,b,4,'#ffefb1')).join('')+P('M-51-18Q-38-32-31-19Q-44-21-44-9Z','#875f75'),'mf-map');
 const letter=(x,y,s)=>A(x,y,s,P('M-47-25L41-31 48 26-44 30Z','#e8c7a2','#5b4863',4)+P('M-45-24L0 8 41-29','none','#9b7180',3)+P('M-43 27L-18-5M46 25L16-5','none','#b38c86',2)+O(0,5,8,'#a75069')+twinkle(0,5,.45),'mf-letter');
 function sea(){
  return hill('M0 251Q127 216 278 248T542 244Q638 209 800 236V450H0Z','#3e6577')+`<g class="mf-water">${P('M-50 306Q94 282 237 305T495 305T855 294V450H-50Z','#517a8a')}${P('M-50 349Q102 378 248 341T547 347T854 341V450H-50Z','#3e6179')}${P('M-40 393Q98 366 235 397T539 396T855 393V450H-40Z','#2d435e')}${P('M26 315l60-6m58 53 38-4m67-49 57 5m140 61 64 7m83-62 38-5m54 54 67 8M287 402l85 3','none','#9cb7b1',2.5)}</g>`;
 }
 const boat=(x,y,s,delay=0,paper=false)=>A(x,y,s,`<g class="${paper?'mf-paper':'mf-fleet'}" style="--d:${delay}s">`+(paper?P('M-65 12L-26-5 0-37 25-8 64 9 39 27-39 29Z','#edca9f','#44435e',3)+P('M-65 12L1 17 64 9 38 28-40 30Z','#f5dfb5','#665468',3)+P('M0-35l1 52-28-20Z','#b99294')+twinkle(2,-15,.7):P('M-58 8L-40 28 39 27 62 6 23 12Z','#7b5770','#2c2c46',3)+P('M0-71V15M-31 17V-24M28 15V-17','none','#343048',4)+P('M-3-66Q-35-43-37-13L-3-16ZM5-57Q43-37 42-17L5-20Z','#e3bd9f','#66566c',2)+`<g class="mf-ignite" style="--d:${delay}s">${O(0,2,58,'url(#mf-halo)')}${O(-31,-19,5,'#ffdc9a')}${O(28,-13,5,'#ffdc9a')}${O(0,1,7,'#fff6c1')}</g>`)+`</g>`);
 const palace=()=>hill('M0 291L58 233 167 237 226 207H578L667 244 800 241V450H0Z','#4a3b60')+P('M182 277V113H218V85H251V123H291V260H501V123H536V85H570V113H609V277Z','#64537d','#2c2846',4)+P('M249 263V163Q398 40 545 163V263H495V188Q399 93 300 188V263Z','#86769a','#342944',5)+P('M0 316Q199 274 402 300T800 316V450H0Z','#5e5275')+P('M197 344L604 344 680 419H129Z','#544360','#332942',4)+P('M245 329L560 329M194 360H610M176 382H628M153 405H650','none','#9a798f',3)+[0,1,2,3,4,5].map(i=>A(304+i*38,174-Math.sin(i/5*Math.PI)*49,1,twinkle(0,0,1.25),'mf-spark')).join('');
 const cliff=()=>hill('M0 342L110 318 205 339 272 331 249 375 218 385 193 450H0Z','#54495d')+P('M0 342L108 315 203 333 272 328 253 346 176 348 130 340 0 359Z','#918184','#3f3b57',3);
 const beast=()=>A(562,343,1,`<g class="mf-beast">${P('M-161 49Q-123 19-81 25Q-59-62 1-81L44-94 29-57Q94-64 124-15L151-27 136 9 157 23Q76 62 18 34L-25 61Z','#27384f','#28354f',4)}${P('M-47-6Q-12-58 40-47Q-6-37-23 16Z','#526a7d')}${P('M62-24 79-17 56-11 51-18Z','#eab498')}${P('M97 6l12-2 9 7','none','#a898a2',2)}${P('M-135 50Q-72 32-15 49T134 47','none','#93b6b4',4)}</g>`);
 const shots={
  opening:{name:'序幕｜月芽村的三盞燈', scenes:[
   ['夜才落下，月芽村的三盞燈就一盞接一盞熄了。','drift',()=>sky()+hilltown()+[245,392,527].map((x,i)=>lamp(x,327,1,true,0).replace('mf-ignite','mf-douse').replace('--d:0s','--d:'+(.55+i*.64)+'s')).join('')+hero(360,358,.7,'mf-step')],
   ['她拾起最後一點火星。泥土裡，鈴蘭先醒了。','close',()=>sky()+hilltown()+hill('M0 380Q230 311 424 341Q557 365 800 335V450H0Z','#515b63')+hero(319,339,1.55,'mf-kneel')+lily(460,339,1.55)+specks(442,257)],
   ['鈴聲點亮了燈芯，也照出藏在裡頭的半張星圖。','rise',()=>sky()+hilltown()+lamp(289,370,1.5,true,.32)+lily(382,348,.83)+hero(514,358,1.19,'mf-breath')+map(407,201,1.3)+specks(407,202)]
  ]},
  crossing:{name:'間章｜霧海來信', scenes:[
   ['星環后將濕透的信交給她：「海上還有第七盞燈。」','close',()=>sky('dawn')+palace()+queen(459,337,1.24)+hero(307,352,1.38,'mf-kneel')+letter(374,245,.74)],
   ['信紙迎風折成一艘船，沿著星光滑入霧海。','drift',()=>sky('sea')+sea()+cliff()+hero(181,326,.96,'mf-breath')+P('M300 322q91-42 203-28','none','#d5bcac',2)+boat(411,313,.97,0,true)+specks(476,285)],
   ['守燈人拉住她：「光能引船，也會把潮獸喚來。」','rise',()=>sky('sea')+sea()+beast()+cliff()+keeper(125,323,1.12,true)+hero(220,329,.78,'mf-breath')+boat(371,342,.5,0,true)]
  ]},
  ending:{name:'終幕｜第七盞燈', scenes:[
   ['守燈人把火種交給她。這一次，他們不再等一座燈塔。','close',()=>sky('sea')+sea()+cliff()+keeper(119,320,1.13,true)+hero(210,329,1.06,'mf-kneel')+A(189,257,1,O(0,0,45,'url(#mf-halo)')+twinkle(0,0,2),'mf-spark')+boat(402,324,.63,3.4)],
   ['近岸的船先亮起，再把光一艘一艘傳向海霧深處。','drift',()=>sky('dawn')+sea()+cliff()+keeper(122,326,.81)+hero(181,331,.73,'mf-breath')+boat(301,355,1.03,.55)+boat(427,326,.79,1.18)+boat(531,300,.62,1.83)+boat(611,283,.49,2.44)+boat(673,269,.38,3.04)+boat(719,257,.29,3.65)],
   ['船隊照亮歸途。整片海，成了第七盞燈。','rise',()=>sky('dawn')+sea()+boat(99,377,.96,.05)+boat(244,344,.8,.15)+boat(391,321,.64,.25)+boat(516,300,.52,.35)+boat(610,280,.44,.45)+boat(679,262,.32,.55)+boat(722,248,.25,.65)+`<g class="mf-title">${P('M180 192Q400 211 620 192M260 218Q400 226 540 218','none','#edbd95',1.5)}${twinkle(161,161,.8)}${twinkle(639,161,.8)}<text x="400" y="176" text-anchor="middle" fill="#fff0c7" stroke="#3b2d48" stroke-width="3" paint-order="stroke" font-size="63" letter-spacing="9" font-weight="800">月芽守夜</text><text x="400" y="210" text-anchor="middle" fill="#fff0c7" font-size="16" letter-spacing="7">第七盞燈</text></g>`]
  ]}
 };
 const duration=4700;
 let active=null;
 window.playFilm=(key,done)=>{
  const film=Object.hasOwn(shots,key)?shots[key]:null;
  const callback=typeof done==='function'?done:()=>{};
  if(!film){callback();return;}
  // If the old callback opened yet another film, that latest request wins.
  if(active){active.finish();if(active){callback();return;}}
  const dialog=document.createElement('dialog');
  dialog.className='mf-dialog';
  dialog.setAttribute('aria-label',film.name);
  dialog.innerHTML='<article class="mf-shell"><header><strong></strong><button type="button" data-mf="skip">跳過 <span aria-hidden="true">»</span></button></header><figure class="mf-stage"></figure><div class="mf-caption" aria-live="polite" aria-atomic="true"></div><footer><div class="mf-timeline"><span></span><progress></progress></div><div class="mf-controls"><button type="button" data-mf="replay">重播</button><button type="button" data-mf="auto" aria-pressed="true">自動：開</button><button type="button" data-mf="next" autofocus>下一幕 <span aria-hidden="true">→</span></button></div></footer></article>';
  const el=s=>dialog.querySelector(s), stage=el('.mf-stage'), progress=el('progress'), next=el('[data-mf=next]');
  const focus=document.activeElement;
  let index=0, autoplay=true, frame=0, started=0, elapsed=0, finished=false;
  const run={finish};
  active=run;
  function finish(){
   if(finished)return;
   finished=true;
   cancelAnimationFrame(frame);
   if(active===run)active=null;
   if(dialog.open)dialog.close();
   dialog.remove();
   if(focus?.isConnected && document.activeElement===document.body)focus.focus({preventScroll:true});
   callback();
  }
  function tick(now){
   if(finished||!autoplay)return;
   elapsed=Math.min(duration,now-started);
   progress.value=index*duration+elapsed;
   if(elapsed>=duration){advance();return;}
   frame=requestAnimationFrame(tick);
  }
  function render(){
   cancelAnimationFrame(frame);
   if(finished)return;
   const [caption,cam,draw]=film.scenes[index];
   stage.innerHTML=`<svg viewBox="0 0 800 450" aria-hidden="true"><g class="mf-camera mf-${cam}">${draw()}<rect width="800" height="450" fill="url(#mf-grain)" pointer-events="none"/></g></svg>`;
   el('.mf-caption').textContent=caption;
   el('.mf-timeline span').textContent=`第 ${index+1}／${film.scenes.length} 幕`;
   next.innerHTML=index===film.scenes.length-1?'結束 <span aria-hidden="true">✓</span>':'下一幕 <span aria-hidden="true">→</span>';
   elapsed=0;
   progress.value=index*duration;
   if(autoplay){started=performance.now();frame=requestAnimationFrame(tick);}
  }
  function advance(){if(index===film.scenes.length-1){finish();return;}index++;render();}
  el('header strong').textContent=film.name;
  progress.max=duration*film.scenes.length;
  progress.setAttribute('aria-label','故事播放進度');
  next.addEventListener('click',advance);
  stage.addEventListener('click',advance);
  el('[data-mf=skip]').addEventListener('click',finish);
  el('[data-mf=replay]').addEventListener('click',()=>{index=0;render();});
  el('[data-mf=auto]').addEventListener('click',e=>{
   autoplay=!autoplay;
   e.currentTarget.setAttribute('aria-pressed',String(autoplay));
   e.currentTarget.textContent=autoplay?'自動：開':'自動：關';
   cancelAnimationFrame(frame);
   if(autoplay){started=performance.now()-elapsed;frame=requestAnimationFrame(tick);}
  });
  dialog.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   e.preventDefault();
   e.stopPropagation();
   if(!e.repeat)finish();
  });
  // Do not remove the top close watcher while a native cancel is being dispatched.
  dialog.addEventListener('cancel',e=>{e.preventDefault();setTimeout(finish,0);});
  dialog.addEventListener('close',finish);
  document.body.append(dialog);
  try{dialog.showModal();}catch(err){finish();return;}
  render();
 };
})();
