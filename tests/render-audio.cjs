// Rebuild the mobile soundtrack from the original, deterministic Web Audio score.
// Run from repository root with playwright-core, Chrome and ffmpeg.
const {chromium}=require('playwright-core'),{execFileSync}=require('node:child_process');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage();
  await page.addScriptTag({path:resolve('film-audio.js')});
  for(const key of ['opening','crossing','ending']){
   const s=await page.evaluate(async key=>{
    const ctx=new OfflineAudioContext(2,48000*18,48000);
    for(let j=0;j<3;j++)filmScore(ctx,key,j,j*6,0);
    const buf=await ctx.startRendering(),arr=new Int16Array(buf.length*2);
    for(let c=0;c<2;c++){
     const ch=buf.getChannelData(c);
     for(let i=0;i<buf.length;i++)arr[i*2+c]=32767*Math.max(-1,Math.min(1,ch[i]));
    }
    const bytes=new Uint8Array(arr.buffer);let code='';
    for(let i=0;i<bytes.length;i+=16384)code+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return btoa(code);
   },key);
   execFileSync('ffmpeg',['-v','error','-y','-f','s16le','-ar','48000','-ac','2','-i','pipe:0','-af','loudnorm=I=-16:TP=-1.5:LRA=9','-ar','44100','-c:a','libmp3lame','-b:a','160k','audio/'+key+'.mp3'],{input:Buffer.from(s,'base64')});
  }
 }finally{await browser.close()}
})();
