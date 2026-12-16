// Use a same-origin HTTP(S) server. Run from the repo root.
const pw=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:43219/';
async function check(engine){
 const b=await pw[engine].launch(engine==='chromium'?{channel:'chrome',args:['--autoplay-policy=user-gesture-required']}:{});
 const p=await b.newPage({...pw.devices['iPhone 13']});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.setDefaultTimeout(9000);
 const tap=s=>p.locator(s).tap();
 const state=()=>p.evaluate(()=>[moonMusic.dataset.key,moonMusic.currentTime,moonMusic.paused,moonMusic.readyState,moonMusic.error?.message,soundGate.open]);
 try{
  await p.addInitScript(()=>{
   // Tap the real game's effects mix; don't synthesize test signals.
   const connect=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(dest,...rest){
    if(dest===this.context.destination&&this instanceof GainNode){
     window._mbeffects=this.context.createAnalyser();connect.call(this,_mbeffects);
    }
    return connect.call(this,dest,...rest);
   };
   window._mbpeak=node=>{
    const a=new Float32Array(node.fftSize);node.getFloatTimeDomainData(a);
    return Math.max(...a.map(Math.abs));
   };
   // Inspect native player PCM in Chrome; WebKit may not support routing MP3
   // through a media element source so also measure decoded bytes in both.
   document.addEventListener('click',()=>{
    if(window._mbmix||!window.chrome)return;
    const ctx=new AudioContext();
    window._mbmix=ctx.createAnalyser();ctx.createMediaElementSource(moonMusic).connect(_mbmix);_mbmix.connect(ctx.destination);ctx.resume();
   },true);
  });
  const verify=async(name,loop)=>{
   await p.waitForFunction(()=>soundGate.open||(!moonMusic.paused&&moonMusic.currentTime>.1));
   if(await p.locator('#soundGate').isVisible()){
    console.log(engine,name,'prompt',await p.locator('#listen').textContent());
    await tap('#listen');
   }
   await p.waitForFunction(n=>moonMusic.dataset.key===n&&!moonMusic.paused&&moonMusic.currentTime>.27,name);
   const first=await state();await p.waitForFunction(t=>moonMusic.currentTime>t+.25,first[1]);
   const last=await state();assert(last[1]>first[1]+.08,JSON.stringify([first,last]));
   const stats=await p.evaluate(async()=>{
    const response=await fetch(moonMusic.currentSrc);
    const context=new OfflineAudioContext(2,44100,44100);
    const decoded=await context.decodeAudioData(await response.arrayBuffer());
    const samples=decoded.getChannelData(0);
    let sum=0;
    for(let i=0;i<samples.length;i++)sum+=samples[i]**2;
    return [moonMusic.loop,Math.sqrt(sum/samples.length),window._mbmix?_mbpeak(_mbmix):null,moonMusic.currentSrc];
   });
   console.log(engine,name,first[1],last[1],'rms',stats[1],'mix peak',stats[2]);
   assert.equal(stats[0],loop);assert(stats[1]>.01);
   if(stats[2]!=null)assert(stats[2]>.0001);
   const res=await p.request.get(stats[3]);assert((await res.body()).equals(fs.readFileSync('audio/'+name+'.mp3')));
  };
  await p.goto(url);assert.equal(p.url(),url);
  assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'true');
  await verify('opening',false);
  await tap('[data-mf=auto]');assert((await state())[2]);await tap('[data-mf=auto]');
  await tap('[data-mf=next]');await p.waitForFunction(()=>moonMusic.currentTime>6.01);
  await tap('[data-mf=skip]');await tap('#choices .alt');await verify('village',true);
  await p.waitForTimeout(850);await tap('#quick');
  await p.waitForFunction(()=>window._mbeffects&&_mbpeak(_mbeffects)>.001);
  console.log(engine,'plant effect',await p.evaluate(()=>[_mbeffects.context.state,_mbpeak(_mbeffects)]));
  await tap('#start');await p.waitForTimeout(300);assert.equal((await state())[2],false);
  await tap('#sound');assert((await state())[2]);await p.waitForTimeout(350);
  assert.equal(await p.evaluate(()=>_mbpeak(_mbeffects)),0);
  await p.reload();assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'false');
  assert((await state())[2]);await tap('#sound');await verify('village',true);
  await p.evaluate(()=>reset(6));await verify('sea',true);
  for(const name of ['crossing','ending']){
   await p.evaluate(n=>playFilm(n),name);await verify(name,false);
   await tap('[data-mf=music]');assert((await state())[2]);
   await tap('[data-mf=music]');await p.waitForFunction(()=>!moonMusic.paused);
   await tap('[data-mf=skip]');await p.waitForFunction(()=>moonMusic.dataset.key==='sea'&&!moonMusic.paused);
  }
  await p.reload();await verify('village',true);
  // Let the three timed cuts run, including the automatic handoff back to music.
  await tap('#storyBook');await tap('[data-reel=opening]');
  await p.waitForFunction(()=>moonMusic.dataset.key==='opening'&&!moonMusic.paused);
  await p.waitForFunction(()=>moonMusic.dataset.key==='village'&&!moonMusic.paused&&moonMusic.currentTime>.25,null,{timeout:26000});
  assert.equal(await p.locator('.mf-dialog').count(),0);
  assert.deepEqual(errors,[]);console.log(engine,'passed');
 }catch(e){console.error(engine,await state().catch(()=>null),errors);throw e}
 finally{await b.close()}
}
(async()=>{await Promise.all(['chromium','webkit'].map(check))})().catch(e=>{console.error(e);process.exitCode=1});
