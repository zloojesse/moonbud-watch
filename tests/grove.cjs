const {webkit}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try{
  const p=await browser.newPage({viewport:{width:390,height:740},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().method()==='POST'?r.abort():r.continue());
  await p.goto(process.argv[2]||'file://'+process.cwd()+'/index.html');
  await p.evaluate(()=>{
   localStorage.setItem(saveKey,JSON.stringify(Array(12).fill(3)));
   remember('name','');remember('seen-crossing','1');remember('seen-ending','1');
   localStorage.setItem('moonbud-muted','1');
  });
  await p.reload();
  for(let i=12;i<18;i++){
   assert.equal(await p.evaluate(()=>level),i);
   await p.locator('#quick').tap();
   await p.locator('#start').tap();
   const result=await p.evaluate(()=>{
    while(phase==='run'&&game.tick<2400){
     if(paused){
      const turn=level!==16||game.tick!==500;
      $('choices').children[+turn].click();
      if(paused)throw Error('stuck');
     }
     if(game.tick%20===0){
      if(level===17&&[1280,1440].includes(game.tick)){buttons[3].click();plots[5].click()}
      for(const i of [5,10,6,11]){
       const p=plants[i];
       if(p&&p.lv<3&&money>=upgradeCost(p)){plots[i].click();$('choices').lastElementChild.click();break}
      }
      if(money>60)for(const i of [7,12,8,13])if(!plants[i]){buttons[0].click();plots[i].click();break}
     }
     step();
    }
    return [stage.name,lives,game.tick,game.score];
   });
   console.log(...result);assert.equal(result[1],3);
   if(i<17)await p.locator('#choices .primary').tap();
  }
  await p.reload();assert.equal(await p.evaluate(()=>currentStars()),54);
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})();
