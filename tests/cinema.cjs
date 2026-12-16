const pw=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const b=await pw.chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844}});
  p.setDefaultTimeout(6000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'&&/svg|attribute/i.test(m.text()))errors.push(m.text())});
  await p.addInitScript(()=>localStorage.setItem('moonbud-muted','1'));
await p.goto(process.argv[2]||'file://'+process.cwd()+'/index.html');
  const tap=name=>p.locator('[data-mf='+name+']').tap();
  await tap('music');await p.waitForSelector('[data-mf=music][aria-pressed=true]');
  await tap('auto');
  const clock=()=>p.locator('.mf-timeline input').inputValue();
  const t=await clock();await p.waitForTimeout(200);assert.equal(await clock(),t);
  await tap('music');await tap('skip');await p.locator('#choices .alt').tap();
  for(const [key,width,height] of [['opening',320,568],['crossing',844,390],['ending',1280,800]]){
   await p.setViewportSize({width,height});
   await p.evaluate(k=>{window.calls=0;playFilm(k,()=>window.calls++)},key);
   await tap('auto');
   const info=await p.evaluate(()=>{
    const dialog=document.querySelector('.mf-dialog'),range=dialog.querySelector('input');
    const lines=new Set();let peak=0;
    for(let i=0;i<=72;i++){
     range.value=i/4;range.dispatchEvent(new Event('input'));
     const svg=dialog.querySelector('svg');
     lines.add(dialog.querySelector('.mf-caption').textContent);
     for(const g of svg.querySelectorAll('[data-cue]')){
      const m=g.transform.baseVal.consolidate().matrix;
      peak=Math.max(peak,Math.abs(m.a),Math.abs(m.d));
     }
    }
    return [lines.size,peak,dialog.scrollWidth-dialog.clientWidth,dialog.scrollHeight-dialog.clientHeight];
   });
   console.log(key,width,height,info);
   assert.equal(info[0],3);assert(info[1]<8);assert(info[2]<2);assert(info[3]<3);
   await tap('replay');await tap('next');
   if(key==='crossing')await p.keyboard.press('Escape');else await tap('skip');
   await p.waitForTimeout(60);assert.equal(await p.evaluate(()=>window.calls),1);
  }
  assert.deepEqual(errors,[]);console.log('Cinema controls and shot bounds OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
