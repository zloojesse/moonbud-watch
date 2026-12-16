'use strict';
// One native player keeps the mobile playback grant across reel and chapter changes.
// Web Audio is only for short, overlapping game cues.
window.MoonSound=(()=>{
 const player=document.createElement('audio'),button=document.getElementById('sound');
 player.id='moonMusic';player.setAttribute('playsinline','');player.preload='auto';
 const gate=document.createElement('dialog');
 gate.id='soundGate';gate.setAttribute('aria-label','音樂與音效');
 gate.innerHTML='<strong>✦　月芽守夜　✦</strong><p></p><button id="listen" autofocus>♫ 點一下，有聲開始</button><button id="quiet">靜音繼續</button>';
 document.body.append(player,gate);
 let enabled=true,ctx,bus,track='',chapter='',ready=false,reel=null,wanted=false,serial=0,timeout;
 try{enabled=localStorage.getItem('moonbud-muted')!=='1'}catch{}
 function labels(){
  button.textContent=enabled?'🔊':'🔇';
  button.title=enabled?'音樂與音效：開啟，點按靜音':'音樂與音效：關閉，點按開聲';
  button.setAttribute('aria-label',button.title);
  button.setAttribute('aria-pressed',String(enabled));
  const toggle=document.querySelector('[data-mf=music]');
  if(toggle){
   toggle.textContent=enabled?'♫ 靜音':'♫ 開聲音';
   toggle.setAttribute('aria-pressed',String(enabled));
  }
 }
 function session(){
  try{if(navigator.audioSession)navigator.audioSession.type=enabled?'playback':'auto'}catch{}
 }
 function unlock(){
  if(!enabled||document.hidden)return;
  try{
   if(!ctx)session();
   if(!ctx||ctx.state==='closed'){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    bus=ctx.createGain();bus.connect(ctx.destination);
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{} // Native music can still play without Web Audio.
 }
 for(const ev of ['pointerdown','touchend','keydown','click'])document.addEventListener(ev,unlock,{capture:true,passive:true});
 function tone(hz,length=.15,kind='sine',gain=.065,delay=0){
  if(!enabled||document.hidden||!bus)return;
  const start=ctx.currentTime+delay;
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.frequency.value=hz;o.type=kind;
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(gain,start+.006);
  g.gain.exponentialRampToValueAtTime(.0001,start+length);
  o.connect(g);g.connect(bus);o.start(start);o.stop(start+length+.01);
 }
 function bells(notes,step=.1){
  notes.forEach((n,i)=>{
   tone(n,.62,'sine',.11,i*step);tone(n*2,.25,'sine',.028,i*step);
  });
 }
 function stop(){
  ++serial;clearTimeout(timeout);player.pause();if(gate.open)gate.close();
 }
 function prompt(id,error){
  if(id!==serial||!enabled||!wanted||document.hidden)return;
  stop();
  const denied=error?.name==='NotAllowedError';
  gate.querySelector('p').textContent=denied?'開啟故事配樂與遊戲音效':'音樂尚未載入，可重試或靜音繼續。';
  gate.querySelector('#listen').textContent=denied?'♫ 點一下，有聲開始':'♫ 重試播放';
  gate.showModal();
 }
 function play(){
  if(!enabled||!wanted||document.hidden||!track)return;
  session();
  const id=++serial;
  clearTimeout(timeout);
  timeout=setTimeout(()=>prompt(id),10000);
  try{
   if(player.error)player.load();
   const task=player.play();
   Promise.resolve(task).then(()=>{if(id===serial)clearTimeout(timeout)},e=>prompt(id,e));
  }catch(e){prompt(id,e)}
 }
 function select(name,loop,run,offset){
  const changed=track!==name;
  wanted=run;
  if(changed||!run||!enabled||document.hidden)stop();
  track=name;
  if(!enabled)return;
  if(player.dataset.key!==name){
   player.dataset.key=name;player.loop=loop;
   player.src='audio/'+name+'.mp3?v=6.2';
  }
  if(offset!=null)try{player.currentTime=offset}catch{}
  if(run&&!document.hidden&&(player.paused||changed))play();
 }
 function gameMusic(){
  if(ready&&!reel)select(chapter,true,true);
 }
 function toggle(){
  enabled=!enabled;
  try{localStorage.setItem('moonbud-muted',enabled?'0':'1')}catch{}
  if(bus)bus.gain.value=enabled?1:0;
  labels();session();
  if(!enabled){stop();return}
  unlock();if(reel)reel.sync();else gameMusic();
  bells([587,740,880]);
 }
 button.onclick=toggle;
 gate.querySelector('#listen').onclick=()=>{gate.close();unlock();play();bells([587,740,880])};
 gate.querySelector('#quiet').onclick=toggle;
 gate.oncancel=e=>{e.preventDefault();toggle()};
 gate.onkeydown=e=>e.stopPropagation();
 document.addEventListener('visibilitychange',()=>{
  if(bus)bus.gain.value=enabled&&!document.hidden?1:0;
  if(document.hidden)stop();
  else{unlock();if(!reel)gameMusic()}
 });
 // Re-offer playback if a mobile connection fails after the initial play promise.
 player.addEventListener('error',()=>{if(player.error&&!gate.open)prompt(serial,player.error)});
 player.addEventListener('waiting',()=>{
  if(player.paused||gate.open||!wanted)return;
  const id=serial;
  clearTimeout(timeout);timeout=setTimeout(()=>prompt(id),10000);
 });
 player.addEventListener('playing',()=>{if(!player.paused)clearTimeout(timeout)});
 player.addEventListener('pause',()=>{
  if(enabled&&wanted&&!document.hidden&&player.paused&&!player.ended&&!gate.open){
   const id=serial;
   setTimeout(()=>{if(id===serial&&player.paused&&!player.ended)prompt(id,{name:'NotAllowedError'})},350);
  }
 });
 labels();
 return {
  tone,bells,toggle,
  stage(sea){chapter=sea?'sea':'village';gameMusic()},
  enter(){ready=true;gameMusic()},
  film(name,run,t,sync){reel={sync};labels();select(name,false,run,t)},
  clock(){return enabled?(player.ended?18:player.currentTime):null},
  leave(){stop();reel=null;gameMusic()}
 };
})();
