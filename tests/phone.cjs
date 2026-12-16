const pw=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
const b=await pw.chromium.launch({channel:'chrome'});
try{
const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844}}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.setDefaultTimeout(4000);
const url=process.argv[2]||'file://'+process.cwd()+'/index.html';
const tap=s=>p.locator(s).tap(),get=s=>p.evaluate(s),photo=key=>process.env.SHOTS?p.screenshot({path:require('node:path').join(process.env.SHOTS,'v6-'+key+'.png')}):null;
const film=async key=>{
 await p.waitForSelector('[data-mf=auto]');await tap('[data-mf=auto]');
 for(let j=0;j<3;j++){await p.waitForTimeout(300);await photo(key+j);console.log(key,j,await get('document.querySelector(".mf-caption").textContent'));await tap('[data-mf=next]')}
};
await p.addInitScript(()=>localStorage.setItem('moonbud-muted','1'));
await p.goto(url);
if(process.argv[2]){
 assert.equal(p.url(),url);
 const fs=require('node:fs');
 assert.equal(await p.evaluate('levels.length'),18);
 for(const path of await get('Array.from(document.querySelectorAll("script[src],link[rel=stylesheet]"),n=>n.src||n.href)')){
  const response=await p.request.get(path);assert(response.ok(),path);
  assert((await response.body()).equals(fs.readFileSync(new URL(path).pathname.split('/').pop())),path);
 }
}
await film('opening');
await tap('#choices .alt');await p.reload();
assert.equal(await get('modal.open'),false);
await tap('#storyBook');assert.equal(await get('document.querySelectorAll("[data-reel]:disabled").length'),2);await tap('#choices .primary');
let total=0;for(let l=0;l<12;l++){
 assert.equal(await get('level'),l);
 await tap('#quick');if(!l)assert.match(await get('$("tip").textContent'),/10 滴/);
 await tap('#start');
 const go=async sec=>get('while(time<'+sec+'&&phase==="run")step()');
 const order=[[0,6,12],[0,12,6],[0,12,6],[6,0,12],[6,0,12],[6,0,12],[6,0,12],[0,12,6],[12,0,6],[0,12,6],[12,0,6],[6,0,12]][l];
 const slot=i=>tap('.plot:nth-child('+(i+1)+')');
 const upgrade=async i=>{
  const field=p.locator('#field'),before=await field.boundingBox();
  await slot(i);
  assert.deepEqual(await field.boundingBox(),before);
  assert(await get('paused'));assert.match(await get('$("choices").lastChild.textContent'),/升級/);
  if(l===6&&i===6&&await get('time<15')){await photo('up');const t=await get('time');await p.waitForTimeout(200);assert.equal(await get('time'),t)}
  await tap('#choices .primary');
  assert.deepEqual(await field.boundingBox(),before);
 };
 for(let j=0;j<6;j++){
  await go((j+1)*10);await upgrade(order[j%3]);
  if(l===6&&j===0)await photo('bay');
 }
 if(l===11){await go(62);await upgrade(7);await go(63);await upgrade(7);await tap('.card:nth-child(3)');await slot(10)}
 for(const sec of l===5?[61,76]:l===8?[69]:l===11?[70,79]:[]){
  await go(sec);if(l===11&&sec===70)await photo('beast');
  await tap('.card:nth-child(4)');await slot(l===8?14:8);
 }
 await go(200);
 console.log(l+1,await get('[lives,kills,time,game.score,game.lostShips]'));
 assert.equal(await get('lives'),3);assert.equal(await get('game.lostShips'),0);
 total+=await get('game.score');
 if(l===5||l===11)await film(l===5?'crossing':'ending');
 if(l===6){await tap('#openLetters');await photo('post');await tap('#choices .primary')}
 if(l<11)await tap('#choices .primary');
}
await photo('final');await tap('#choices .primary');
await tap('#showAtlas');await tap('#prevPage');await photo('atlas');assert.equal(await get('document.querySelectorAll(".fleet svg").length'),18);
await tap('#nextPage');await tap('#nextPage');assert.equal(await get('document.querySelectorAll(".fog").length'),6);
await p.reload();assert.equal(await get('level'),12);assert.equal(await get('currentStars()'),36);
await tap('#storyBook');await photo('journal');assert.match(await get('$("copy").textContent'),/18 \/ 18/);
await tap('[data-reel=ending]');await tap('[data-mf=skip]');await tap('#choices .primary');
if(process.argv[2]){await tap('#ranks');await p.waitForFunction('document.querySelector("#list li")||document.querySelector("#notice")?.textContent.includes("搶第一")');console.log('loaded rankings',await get('$("list").childElementCount'))}
// Upgrade from a simulated old save. No requests to submit scores.
await get('localStorage.clear();localStorage.setItem(saveKey,"[3,3,3,3,3,2]");remember("name","")');
await p.reload();await tap('[data-mf=skip]');
assert.equal(await get('level'),6);assert.equal(await get('currentStars()'),17);
for(const [width,height] of [[320,568],[844,390],[390,844],[1280,800]]){
 await p.setViewportSize({width,height});
 await p.reload();await tap('#quick');
 const field=p.locator('#field'),before=await field.boundingBox();
 await tap('.plot:first-child');
 await p.waitForSelector('.mu-upgrade');
 assert(await get('paused'));
 const pos=await get('[$("field").getBoundingClientRect().bottom,modal.getBoundingClientRect().top,modal.scrollWidth,modal.clientWidth]');
 console.log('sheet',width,pos);assert.deepEqual(await field.boundingBox(),before);
 if(width>=900||width>height){
  assert((await p.locator('#modal').boundingBox()).x>=width/2);
 }else assert(pos[0]<=pos[1]+2);
 assert(pos[2]<=pos[3]+1);
 await p.keyboard.press('Escape');await p.waitForSelector('#modal',{state:'hidden'});
 assert.deepEqual(await field.boundingBox(),before);
 await tap('#showAtlas');assert.equal(await get('document.querySelectorAll(".locked").length'),6);
 await tap('#choices .alt');
}
assert.deepEqual(errors,[]);console.log('12 stages OK',total);
}finally{await b.close()}
})();
