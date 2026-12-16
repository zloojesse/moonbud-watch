import '../levels.js';
import '../chapter2.js';
import '../chapter3.js';
import '../engine.js';

const origin='https://zloojesse.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
const json=(obj,status=200)=>Response.json(obj,{headers,status});

// The client never supplies a score. Rebuild the starting grid and replay legal inputs.
export function replay(level,board,log,legacy=false){
 if(!Array.isArray(board)||board.length!==(level>=12?20:18)||!Array.isArray(log)||log.length>256)return;
 const n=new globalThis.MoonNight(level);n.legacy=legacy;
 for(const [i,v] of board.entries()){
  if(v===0)continue;
  if(!Number.isInteger(v)||v<1||(v>9&&(level<12||v<16||v>18))||!n.act(v>=16?6:Math.floor((v-1)/3),i))return;
  for(let k=0;k<(v-1)%3;k++)if(!n.act(5,i))return;
 }
 if(!n.plants.some(p=>p&&(p.type<2||p.type===5)))return;
 n.start();
 for(const action of log){
  if(!Array.isArray(action)||action.length!==3)return;
  const [when,a,i]=action;
  if(!Number.isInteger(when)||when<n.tick||when>4800)return;
  while(n.tick<when&&!n.over)n.step();
  if(!n.act(a,i))return;
 }
 while(!n.over&&n.tick<4800)n.step();
 if(n.over&&n.lives)return n;
}
export default {async fetch(req,env){
 if(req.method==='OPTIONS')return new Response(null,{headers,status:204});
 const url=new URL(req.url),stage=Number(url.searchParams.get('stage'));
 const campaign=url.pathname==='/campaign';
 const totals=`SELECT MAX(name) name, MAX(stage) stage, SUM(score) score, SUM(ticks) ticks
  FROM campaign GROUP BY player ORDER BY stage DESC,score DESC,ticks ASC,MIN(rowid) LIMIT 10`;
 if(campaign&&req.method==='GET')return json((await env.DB.prepare(totals).all()).results);
 if((!campaign&&url.pathname!=='/ranks')||!Number.isInteger(stage)||stage<1||stage>globalThis.moonLevels.length)return json({},404);
 const select='SELECT name,score,hearts,ticks FROM best WHERE stage=? ORDER BY score DESC,ticks,rowid LIMIT 10';
 if(req.method==='GET')return json((await env.DB.prepare(select).bind(stage).all()).results);
 if(req.method!=='POST'||req.headers.get('Origin')!==origin)return json({},403);
 if(!(await env.SUBMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'})).success)return json({},429);
 if(!req.headers.get('Content-Type')?.startsWith('application/json')||!(Number(req.headers.get('Content-Length')||Infinity)<=8192))return json({},413);
 const data=await req.json().catch(()=>null);
 if(typeof data?.name!=='string'||!/^[\p{L}\p{N}_-]{1,12}$/u.test(data.name)||typeof data.id!=='string'||!/^[a-f0-9]{32}$/.test(data.id))return json({},400);
 const n=replay(stage-1,data.board,data.log,!campaign);
 if(!n)return json({},422);
 const player=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data.id))),b=>b.toString(16).padStart(2,'0')).join('');
 if(campaign){
  // Check the preceding stage inside the write. D1 batches are transactional.
  const [write,,summary]=await env.DB.batch([
   env.DB.prepare(`INSERT INTO campaign(player,stage,name,score,ticks)
    SELECT ?,?,?,?,? WHERE ?=1 OR EXISTS(SELECT 1 FROM campaign WHERE player=? AND stage=?)
    ON CONFLICT(player,stage) DO UPDATE SET score=excluded.score,ticks=excluded.ticks
    WHERE excluded.score>campaign.score OR (excluded.score=campaign.score AND excluded.ticks<campaign.ticks)`)
    .bind(player,stage,data.name,n.score,n.tick,stage,player,stage-1),
   env.DB.prepare('UPDATE campaign SET name=? WHERE player=? AND name<>? AND EXISTS(SELECT 1 FROM campaign WHERE player=? AND stage=?)')
    .bind(data.name,player,data.name,player,stage),
   env.DB.prepare('SELECT MAX(stage) stage, SUM(score) score FROM campaign WHERE player=?').bind(player)
  ]);
  const me=summary.results[0];
  if(!(me.stage>=stage))return json({next:(me.stage||0)+1},409);
  return json({me,score:n.score,updated:!!write.meta.changes});
 }
 // Older tabs still use the original per-stage rules.
 const legacy=n.lives*1000+n.kills*50+n.stars*100+Math.max(0,2400-n.tick);
 const [write,read]=await env.DB.batch([
  env.DB.prepare(`INSERT INTO best VALUES(?,?,?,?,?,?) ON CONFLICT(stage,player) DO UPDATE SET
   name=excluded.name,score=excluded.score,hearts=excluded.hearts,ticks=excluded.ticks
   WHERE excluded.score>best.score OR (excluded.score=best.score AND excluded.ticks<=best.ticks)`)
   .bind(stage,player,data.name,legacy,n.lives,n.tick),
  env.DB.prepare(select).bind(stage)]);
 return json({score:legacy,updated:!!write.meta.changes,rows:read.results});
}};
