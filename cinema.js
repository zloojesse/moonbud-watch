'use strict';
(()=>{
 const names={opening:'序幕　月芽村的三盞燈',crossing:'間章　霧海來信',ending:'終幕　第七盞燈'};
 const seconds=6;
 let active,ctx,withMusic=false;
 window.playFilm=(key,done)=>{
  const callback=typeof done==='function'?done:()=>{};
  if(!Object.hasOwn(names,key)){callback();return}
  if(active){active.finish();if(active){callback();return}}
  const focus=document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.className='mf-dialog';dialog.setAttribute('aria-label',names[key]);
  dialog.innerHTML='<article class="mf-shell">'+
   '<header><strong></strong><button type="button" data-mf="skip">跳過 ›</button></header>'+
   '<div class="mf-print"><figure class="mf-stage"></figure><div class="mf-caption" aria-live="polite"></div></div>'+
   '<div class="mf-timeline"><span></span><input aria-label="故事時間軸" type="range" min="0" max="18" step="0.01" value="0"></div>'+
   '<footer><button data-mf="replay" aria-label="從頭重播">↺ 重播</button><button data-mf="music" aria-pressed="false">♫ 開聲音</button><button data-mf="auto" aria-pressed="true">Ⅱ 暫停</button><button type="button" data-mf="next" autofocus>下一幕 ›</button></footer></article>';
  const el=s=>dialog.querySelector(s),btn=s=>el('[data-mf="'+s+'"]'),stage=el('.mf-stage'),slider=el('input');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run={finish};active=run;
  let scene,index=-1,playing=true,frame=0,elapsed=0,start=0,lastPaint=-1,finished=false,stop=()=>{},hiddenPause=false;
  function finish(){
   if(finished)return;
   finished=true;stop();cancelAnimationFrame(frame);
   document.removeEventListener('visibilitychange',visibility);
   if(active===run)active=null;
   if(dialog.open)dialog.close();
   dialog.remove();
   if(focus?.isConnected&&document.activeElement===document.body)focus.focus({preventScroll:true});
   callback();
  }
  function music(){
   stop();stop=()=>{};
   if(playing&&withMusic&&ctx?.state==='running'&&elapsed<seconds){
    stop=filmScore(ctx,key,index,ctx.currentTime+.015,elapsed)||stop;
   }
   btn('music').textContent=withMusic?'♫ 靜音':'♫ 開聲音';
   btn('music').setAttribute('aria-pressed',String(withMusic));
  }
  function paint(t){
   elapsed=t;slider.value=index*seconds+t;
   const drawTime=reduced?4.75:t;
   if(drawTime!==lastPaint){scene.seek(drawTime);lastPaint=drawTime}
   stage.style.opacity=reduced||!playing?'1':String(.12+.88*Math.min(1,t/.36,(seconds-t)/.28));
  }
  function tick(now){
   if(finished||!playing)return;
   const t=Math.min(seconds,Math.max(0,(now-start)/1000));
   if(t>=seconds){advance();return}
   paint(t);frame=requestAnimationFrame(tick);
  }
  function position(i,t){
   cancelAnimationFrame(frame);
   if(i!==index){
    index=i;lastPaint=-1;
    scene=directNight(key,i,stage);
    el('.mf-caption').textContent=scene.caption;
    el('.mf-timeline span').textContent='0'+(i+1)+' / 03';
    btn('next').textContent=i===2?'結束 ✓':'下一幕 ›';
   }
   paint(t);start=performance.now()-t*1000;
   btn('auto').textContent=playing?'Ⅱ 暫停':'▶ 播放';
   btn('auto').setAttribute('aria-pressed',String(playing));
   music();
   if(playing)frame=requestAnimationFrame(tick);
  }
  function advance(){if(index===2)finish();else position(index+1,playing?0:4.6)}
  function visibility(){
   if(document.hidden&&playing){hiddenPause=true;playing=false;position(index,elapsed)}
   else if(!document.hidden&&hiddenPause){hiddenPause=false;playing=true;position(index,elapsed)}
  }
  document.addEventListener('visibilitychange',visibility);
  el('header strong').textContent=names[key];
  btn('next').onclick=advance;stage.onclick=advance;
  btn('skip').onclick=finish;
  btn('replay').onclick=()=>{playing=true;position(0,0)};
  btn('auto').onclick=()=>{playing=!playing;position(index,elapsed)};
  btn('music').onclick=async()=>{
   if(withMusic){withMusic=false;music();return}
   try{
    ctx??=new (window.AudioContext||window.webkitAudioContext)();
    await ctx.resume();withMusic=true;
    if(!finished)music();
   }catch{btn('music').textContent='無法播放'}
  };
  slider.oninput=()=>{
   const v=Number(slider.value),i=Math.min(2,Math.floor(v/seconds));
   playing=false;position(i,v-i*seconds);
  };
  dialog.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   e.preventDefault();e.stopPropagation();if(!e.repeat)finish();
  });
  dialog.addEventListener('cancel',e=>{e.preventDefault();setTimeout(finish,0)});
  dialog.addEventListener('close',finish);
  document.body.append(dialog);
  try{dialog.showModal();position(0,0)}catch(err){console.error(err);finish()}
 };
})();
