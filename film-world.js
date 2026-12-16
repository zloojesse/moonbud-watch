/* Moonbud Watch • deterministic hand-cut scenery, split into three camera planes. */
'use strict';
(() => {
 const ink='#151932', indigo='#464370', aqua='#58d8c8', amber='#ffb760', cream='#fff0bc';
 let serial=0;
 const P=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
 const L=(d,s,w=1,o=1)=>P(d,'none',`stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"`);
 const R=(x,y,w,h,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${a}/>`;
 const E=(x,y,rx,ry,f,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
 const C=(x,y,r,f,a='')=>E(x,y,r,r,f,a);
 const at=(x,y,s,b)=>`<g transform="translate(${x} ${y}) scale(${s})">${b}</g>`;
 const alpha=(o,b)=>`<g opacity="${o}">${b}</g>`;
 const motion=(n,b)=>`<g class="fw-${n}">${b}</g>`;
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const random=seed=>()=>((seed=seed*16807%2147483647)/2147483647);
 const q=n=>Number(n.toFixed(2));
 const cut='stroke="#222541" stroke-width="1.4" stroke-linejoin="round"';
 const smallStar=(x,y,s,col=cream)=>at(x,y,s,P('M0-5Q.65-.7 3.8 0Q.65.7 0 5Q-.65.7-3.8 0Q-.65-.7 0-5Z',col));
 const arch=(x,y,w,h,f)=>P(`M${x} ${y+h}v-${h*.62}q0 -${h*.22} ${w/2} -${h*.38}q${w/2} ${h*.16} ${w/2} ${h*.38}v${h*.62}z`,f);
 const styles=`<style>
  .fw-cloud{animation:fw-cloud 32s ease-in-out infinite alternate}
  .fw-mist{animation:fw-mist 19s ease-in-out infinite alternate}
  .fw-glint{animation:fw-glint 5s ease-in-out infinite alternate}
  .fw-window{animation:fw-glint 7s -2s ease-in-out infinite alternate}
  .fw-wave{animation:fw-wave 9s ease-in-out infinite alternate}
  @keyframes fw-cloud{to{transform:translate(21px,-4px);opacity:.67}}
  @keyframes fw-mist{to{transform:translate(-18px,2px);opacity:.42}}
  @keyframes fw-glint{0%,20%{opacity:.47}75%,100%{opacity:1}}
  @keyframes fw-wave{to{transform:translate(11px,1px);opacity:.59}}
  @media(prefers-reduced-motion:reduce){.fw-cloud,.fw-mist,.fw-glint,.fw-window,.fw-wave{animation:none}}
 </style>`;
 function scenery(place,layer) {
  if (!['village','palace','sea','dawn'].includes(place)||!['sky','far','near'].includes(layer)) return '<g/>';
  const id=`fw-${place}-${layer}-${++serial}`, u=n=>`url(#${id}-${n})`;
  const dawn=place==='dawn', maritime=dawn||place==='sea', city=place==='palace';
  let defs='';
  const linear=(name,stops,x2='0%',y2='100%')=>{
   defs+=`<linearGradient id="${id}-${name}" x1="0%" y1="0%" x2="${x2}" y2="${y2}">${stops.map(([x,c,o=1])=>`<stop offset="${x}" stop-color="${c}" stop-opacity="${o}"/>`).join('')}</linearGradient>`;
   return u(name);
  };
  const radial=(name,c,o)=>{
   defs+=`<radialGradient id="${id}-${name}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset=".42" stop-color="${c}" stop-opacity="${o*.57}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
   return u(name);
  };
  const gold=linear('gold',[[0,cream],[.48,amber],[1,'#9c6776']],'72%');
  const warm=radial('warm',amber,.61);
  const cool=radial('cool',aqua,.32);
  const paper=linear('paper',[[0,'#7a719a'],[.3,indigo],[.67,'#2d3354'],[1,ink]],'12%');
  const earth=linear('earth',[[0,dawn?'#809598':'#566978'],[.36,'#3e5368'],[1,'#242642']],'78%');
  const roof=linear('roof',[[0,'#c38da3'],[.39,'#796885'],[1,'#3d3559']],'36%');
  const plaster=linear('plaster',[[0,'#a98ca1'],[.45,'#7b678a'],[1,'#484263']],'60%');
  const front=linear('front',[[0,'#455771'],[.38,'#303d5b'],[1,'#1a1d36']]);
  defs+=`<pattern id="${id}-grain" width="43" height="33" patternUnits="userSpaceOnUse">${L('M3 7h1m14 4h1m9-7h.6m9 19h1m-29 4h.7m11-7h.6m-19-3h1m30-6h.6m9-7h.5m-22 25h.6',cream,.52,.2)}${L('M4 13h1m19 6h1M8 32h1m22-3h1m9-17h1m-27 5h1',ink,1,.24)}</pattern>`;
  const grain=(d,o=.55)=>P(d,u('grain'),`opacity="${o}"`);
  const windowLight=(x,y,w,h)=>motion('window',E(x+w/2,y+h*.63,w*2,h*1.8,warm,'opacity=".44"')+arch(x-1,y-1,w+2,h+2,'#40324f')+arch(x,y,w,h,gold)+L(`M${x+w/2} ${y+h*.25}v${h*.75}m-${w/2} -${h*.36}h${w}`,'#795366',.65,.93)+L(`M${x-1} ${y+h+.9}h${w+2}`,'#e1a7a0',.8,.68));
  function sky(){
   const sk=linear('sky',dawn?[[0,'#171c38'],[.42,'#4d4c73'],[.68,'#8e728e'],[.78,'#d6a09a'],[.89,'#efbe9e'],[1,'#777a97']]:[[0,'#10162f'],[.4,'#202344'],[.68,city?'#4f3e6a':'#423d67'],[.87,'#696184'],[1,'#3d526d']]);
   const band=radial('band',city?'#c0a1cc':'#9cadd4',dawn?.27:.36);
   const moonHalo=radial('moon-halo',dawn?'#ffd6a9':'#f6d4bc',dawn?.67:.57);
   const moon=linear('moon',[[0,'#fff8da'],[.5,cream],[1,'#d9a5a8']],'65%');
   const veil=linear('veil',[[0,'#d3b4ca',0],[.5,'#c3a7c3',dawn?.29:.17],[1,'#64839c',0]],'100%','0%');
   const rnd=random(city?149:maritime?103:71), mX=dawn?663:649, mY=dawn?237:83;
   return R(-115,-85,1030,620,sk)+E(396,116,493,102,band,'transform="rotate(-14 396 116)"')+
    E(448,136,416,45,band,'transform="rotate(-14 448 136)" opacity=".54"')+
    E(225,201,365,84,cool,'transform="rotate(-12 225 201)" opacity=".44"')+
    E(mX,mY,dawn?230:119,dawn?85:119,moonHalo)+
    many(254,i=>{
     const x=q(-75+rnd()*970), y=q(i<149?16+rnd()*220-x*.143:-34+rnd()*270), r=q(.22+rnd()*(i%9===0?1.47:.8)), o=q((.16+rnd()*.7)*(dawn?.6:1));
     return C(x,y,r,i%4===0?'#c0d4e8':i%11===0?amber:cream,`opacity="${o}"`);
    })+
    motion('glint',alpha(dawn?.43:.84,[[38,58,1.2],[146,111,1.12],[220,55,.89],[281,132,1.19],[376,82,.72],[494,52,1.3],[542,106,.82],[723,56,.92],[767,151,.89],[819,76,1.2]].map(v=>smallStar(...v)).join('')))+
    (dawn?C(mX,mY,24,moon):at(mX,mY,1,
      P('M11-36C-9-31-19-15-17 1C-15 21 2 32 22 29C10 42-12 43-27 29C-44 14-43-8-32-24C-23-37-5-44 11-36Z',moon)+
      P('M-31-20C-43 1-33 24-13 34Q2 42 17 32C8 43-13 43-27 29C-44 14-43-8-31-20Z','#ae809c','opacity=".47"')+
      L('M-24-26q-10 7-13 17m2 18q4 14 18 22m6-61 3-2','#fff5d4',.7,.72)))+
    motion('cloud',P('M-105 130Q-25 132 17 123Q54 114 104 121T194 129Q245 126 296 139Q239 146 189 145T32 142T-105 147Z',veil)+
     P('M418 180Q479 168 513 171Q550 174 576 166Q615 153 664 161Q695 170 735 166Q788 159 902 174Q811 178 748 183T557 183T418 180Z',veil)+
     P('M-103 220Q-13 202 55 204T175 192T323 201Q379 206 441 211Q382 211 332 216T128 211T-103 230Z',veil)+
     P('M404 232Q492 221 556 229Q592 234 628 222Q674 208 706 221Q752 235 891 227L896 237Q798 246 719 237Q672 229 632 238Q593 249 542 238Q479 231 404 232Z',veil)+
     L('M34 127q43-10 92 0m407 46q25 2 47-5m-51 64q56 12 94 1',cream,.8,.16))+
    R(-100,-70,1000,580,u('grain'),'opacity=".39"');
  }
  function pine(x,y,s,f='#435570',rim='#80929b'){
   const shape='M0-43Q5-33 11-29L5-30Q9-23 15-19L8-20Q13-13 20-9Q10-4 2-7L2 1H-2V-7Q-12-4-20-9Q-13-14-8-20L-14-18Q-7-24-5-30L-10-28Q-4-34 0-43Z';
   return at(x,y,s,P(shape,f,cut)+P('M0-39Q1-28 6-26L0-27Q2-19 10-14L1-16Q1-11 5-9Q-8-5-17-9Q-11-12-7-19L-11-19Q-4-26 0-39Z',rim,'opacity=".39"')+
    L('M0-33v28m-7-11 7 4m-11 1 6 1m5-8 5 2m2 5 7 1',rim,.63,.53));
  }
  function cottage(x,y,s,variant=0){
   const size=variant%2===0?0:8, d=`M-27-24L-9-${39+size}L30-23V-4L7 4L-27-3Z`;
   return at(x,y,s,E(1,2,38,8,ink,'opacity=".51"')+P(d,plaster,cut)+grain(d)+
    P('M5-29L30-23V-4L7 4Z','#554761')+
    P(`M-33-23Q-19-${32+size} -11-${52+size}Q1-${40+size} 18-${37+size*.4}L35-22L8-16L-11-${44+size}L-26-19Z`,roof,cut)+
    P(`M-11-${49+size}L16-${36+size*.4}L31-23L8-18Q-2-${29+size} -11-${49+size}Z`,'#aa7895','opacity=".58"')+
    L(`M-10-${46+size}L15-${35+size*.4}L31-23M-2-${34+size*.6}q9-1 17 1m-12 4q8-2 18 1m-12 4 18-1m-39-14-9 13`,cream,.74,.42)+
    P('M16-36l1-10 6-2 4 4v12z',plaster,cut)+L('M16-45l7-3 5 4','#d3a9b0',1.25,.73)+
    arch(-5,-15,10,17,'#42344f')+L('M-2 1v-9q1-3 4-4m-30 6 15 4m24-3 15-4','#c497a3',.6,.48)+
    windowLight(-22,-20,7,12)+windowLight(17,-15,7,9)+smallStar(-11,-53-size,.53,cream));
  }
  function spire(x,y,s,variant=0){
   return at(x,y,s,E(1,1,27,7,ink,'opacity=".45"')+
    P('M-15-53L11-57L17 0L2 5L-18-1Z',plaster,cut)+
    P('M1-54L11-56L17 0L2 5Z','#59496b')+
    P('M-22-49Q-8-69 0-90Q6-67 20-50L8-45L-13-46Z',roof,cut)+
    P('M-17-51Q-8-67 0-87Q0-71 6-51L-3-48Z','#b982a1','opacity=".73"')+
    L('M0-91v-9m-19 48 15 3 19-2m-28 19 24-2m-26 19 1 13m7-5 13 2',cream,.78,.53)+
    smallStar(0,-101,.69,cream)+windowLight(-7,-44,9,16)+windowLight(variant?4:-5,-18,6,10));
  }
  function village(){
   const back='M-90 254Q-12 225 48 223Q108 218 154 241Q200 258 251 240Q311 218 365 233Q391 241 432 234Q502 207 549 224Q617 243 654 219Q709 179 759 211Q841 244 900 219V515H-90Z';
   const valley='M-92 289Q-45 262 34 266Q92 253 132 272Q171 292 219 304Q261 313 302 315Q361 316 399 300Q461 279 511 292Q564 296 609 275Q687 239 735 254Q797 278 903 258V512H-92Z';
   const hills='M-95 332Q-12 296 48 298Q87 291 145 313Q184 325 216 342Q273 369 322 359Q384 347 447 333Q505 316 563 332Q599 337 637 318Q693 291 735 302Q799 319 904 296V510H-95Z';
   const rnd=random(977);
   const bridge=at(417,324,1,
    P('M-128 12Q-65-17 0-20Q66-22 129 6L125 18Q64-7 4-6Q-41-5-61 26L-75 29Q-60 10-45 5Q-88 10-122 23Z',paper,cut)+
    L('M-128 11Q-60-18 0-21Q66-23 129 5M-125 19Q-72-2-25-6m53-6q47 3 96 23',cream,.9,.66)+
    L('M-125 4Q-67-26 0-29Q64-31 126-2',amber,.9,.64)+
    many(15,i=>{const x=i*17-119,y=q(-28+(x/126)**2*29-x*.024);return L(`M${x} ${y}v8`,cream,.6,.67)+(i%3===0?smallStar(x,y-1,.59):C(x,y,.94,cream));}));
   return P(back,linear('v-back',[[0,'#665879'],[1,'#343d62']]))+grain(back)+
    alpha(.52,many(32,i=>{const x=-65+i*30;const y=243+Math.sin(i*.66)*16+rnd()*12;return pine(x,y,.36+rnd()*.4,'#535478','#9b87a0');}))+
    P(valley,paper)+grain(valley)+
    L('M-82 291Q21 251 89 266T222 306M483 292Q579 298 639 264T745 260t155 3','#b3a5c4',.8,.42)+
    [[13,272,.55],[61,270,.43],[111,276,.48],[162,291,.56],[490,298,.54],[550,296,.45],[641,263,.52],[692,254,.52],[749,270,.57],[796,266,.43],[837,273,.54]].map((v,i)=>i%3===1?spire(...v,i%2):cottage(...v,i%3)).join('')+
    P(hills,earth)+grain(hills)+E(343,367,226,37,cool,'opacity=".48"')+
    L('M-83 331Q27 288 104 304T215 344M574 337Q626 332 660 313T746 307t145-5','#a2b6b6',1,.52)+
    [[-20,315,.8],[13,302,.61],[74,305,.51],[164,329,.76],[218,353,.7],[559,340,.45],[644,323,.58],[754,313,.76],[829,313,.78]].map(v=>pine(...v)).join('')+
    [[24,325,.81],[92,313,1.06],[159,328,.79],[222,353,.62],[565,337,.71],[617,333,.68],[702,309,1.01],[775,325,.87],[830,317,.9]].map((v,i)=>i===1||i===6?spire(...v,i%2):cottage(...v,i%2)).join('')+
    bridge;
  }
  function palace(){
   const ridge='M-90 305Q16 251 72 265Q133 276 187 260Q257 226 296 247T423 247Q501 228 546 254T682 261Q749 238 902 258V498H-90Z';
   const terrace='M-65 325L17 314L135 314L170 286H633L660 309L770 309L863 330V490H-65Z';
   const columns=many(10,i=>{
    const x=264+i*30;
    return at(x,285,1,P('M-6-79h12l3 73H-9z',paper,cut)+P('M-6-75h4v66h-5z','#b49ab0','opacity=".37"')+
     R(-8,-80,16,5,gold,'opacity=".69"')+R(-10,-9,20,5,gold,'opacity=".62"')+
     L('M2-73v58m2-59v63',cream,.6,.43));
   });
   const orrery=at(405,172,1,
    E(0,0,127,120,warm,'opacity=".64"')+C(0,0,82,'#372f55','opacity=".29"')+
    C(0,0,80,'none',`stroke="${u('gold')}" stroke-width="4.4"`)+C(0,0,82,'none','stroke="#fff0bc" stroke-width=".55" opacity=".7"')+
    C(0,0,73,'none','stroke="#e6ab90" stroke-width=".75" opacity=".62"')+
    E(0,0,80,29,'none',`transform="rotate(-29)" stroke="${u('gold')}" stroke-width="3.7"`)+
    E(0,0,76,27,'none','transform="rotate(-29)" stroke="#fff0bc" stroke-width=".66" opacity=".83"')+
    E(0,0,79,33,'none',`transform="rotate(57)" stroke="${u('gold')}" stroke-width="2.4"`)+
    E(0,0,47,46,'none','stroke="#d9b5a5" stroke-width=".65" opacity=".62"')+
    many(48,i=>{const a=i*Math.PI/24,r=i%4===0?76:78;return L(`M${q(Math.sin(a)*r)} ${q(Math.cos(a)*r)}L${q(Math.sin(a)*81)} ${q(Math.cos(a)*81)}`,cream,i%4===0?1:.54,i%4===0?.9:.53);})+
    motion('glint',C(0,0,31,warm)+C(0,0,6,gold)+smallStar(0,0,2.47)+smallStar(-68,34,1.17)+smallStar(52,-57,.9)+smallStar(71,-33,1.51,amber))+
    C(-36,-32,4,gold)+C(58,37,3.8,gold)+C(26,67,3.4,gold)+C(0,-80,3.1,gold)+
    L('M0 81v15m-32 1h64m-44 6h88',cream,1,.61));
   return P(ridge,paper)+grain(ridge)+
    alpha(.6,[[40,272,.56],[75,277,.65],[136,271,.4],[163,267,.56],[636,272,.4],[691,274,.58],[764,261,.51],[803,263,.6],[850,268,.58]].map((v,i)=>i%2?spire(...v):cottage(...v)).join(''))+
    P(terrace,earth,cut)+grain(terrace)+L('M-63 327l85-11h115l36-27h455l34 23h106l94 19','#b2a4bb',1,.62)+
    [[78,313,.92],[149,307,1.17],[217,288,1.35],[590,288,1.25],[659,309,1.13],[727,312,.81],[814,327,.74]].map((v,i)=>spire(...v,i%2)).join('')+
    P('M237 280V210H273L285 191H525L537 208H568V281Z',paper,cut)+
    many(8,i=>arch(278+i*33,221,21,58,'#2a2948'))+
    many(8,i=>alpha(.71,windowLight(284+i*33,234,10,21)))+
    P('M225 213Q288 202 336 205L403 194L472 204Q537 202 578 213L569 222H231Z',roof,cut)+
    L('M233 213Q316 203 343 207L403 198L476 207Q541 205 568 214',cream,1,.57)+columns+orrery+
    P('M357 270L368 258H441L451 270L443 282H364Z',paper,cut)+L('M361 268h87m-80-8h72',gold,1.65,.81)+
    many(11,i=>{
     const x=q(344-i*10.1),y=282+i*5.24,w=q(124+i*20.2);
     return P(`M${x} ${y}h${w}l4 3H${x-4}Z`,i%2?'#93809b':'#7e738e')+R(x-4,y+3,w+8,2.24,'#443d5f')+L(`M${x-3} ${y+3}h${w+6}`,cream,.58,i%3?.35:.66);
    })+L('M233 337L344 282m235 55L468 282M245 337L352 283m215 54L461 283',gold,1.1,.64);
  }
  function farSea(){
   const sea=linear('water',dawn?[[0,'#82859d'],[.15,'#707f98'],[.45,'#435f7b'],[.7,'#354c70'],[1,'#242c52']]:[[0,'#586985'],[.16,'#405670'],[.48,'#304a68'],[.78,'#253858'],[1,'#1b2848']]);
   const sheen=radial('sheen',dawn?'#ffcb9e':'#b7e1da',dawn?.74:.52);
   const mist=linear('mist',[[0,'#b0b7ce',0],[.46,dawn?'#ecc8bf':'#bec4dd',.38],[.8,'#c0d1da',.25],[1,'#c4ccd8',0]],'100%','0%');
   const rng=random(5091);
   const wavelets=many(213,i=>{
    const t=rng()**1.4,y=q(247+t*240),x=q(-88+rng()*1000),len=q((2+rng()*(13+t*41)));
    return L(`M${x} ${y}q${q(len*.34)} -${q(.28+t*(i%3))} ${len} 0`,i%6===0?cream:i%3===0?aqua:'#b6c6db',i%9===0?.98:.59,q((.11+rng()*.31)*(1-.38*t)));
   });
   const reflections=many(73,i=>{
    const y=q(247+i*2.1),spread=12+i*1.38,x=q(650+(rng()-.5)*spread*2.2),l=q(4+rng()*spread*.81);
    return L(`M${x} ${y}q${q(l*.52)} -${q(.13+i*.023)} ${l} 0`,i%5===0?(dawn?amber:aqua):cream,i%6===0?1.46:.68,q((.11+rng()*.6)*(1-i/95)));
   });
   function sail(x,y,s,flip=1){
    return at(x,y,s,`<g transform="scale(${flip} 1)">`+
     E(-2,3,21,3,sheen,'opacity=".66"')+P('M-17-2Q0 1 17-3L11 3H-11Z','#333451')+
     P('M-1-29Q5-17 14-6Q7-6-1-2Z',dawn?'#e1b29f':'#a1a1b9','opacity=".83"')+
     P('M-3-24Q-9-16-13-7Q-7-7-3-5Z','#747b9b')+L('M-2-31V0m-11 5 21-1',cream,.86,.51)+'</g>');
   }
   return P('M-95 240Q-15 229 58 239Q103 239 125 231Q167 216 202 230Q250 247 304 243Q355 230 404 241L419 248H-95Z','#545a78')+
    P('M-91 246Q9 241 68 246T176 241Q206 233 248 242Q293 253 344 247L386 252H-91Z','#78809b','opacity=".56"')+
    R(-100,245,1000,279,sea)+L('M-88 246Q131 244 336 246T712 246T890 246',dawn?'#ffe1b7':'#c5d5df',.86,.61)+
    E(665,264,dawn?133:97,27,sheen)+E(664,307,dawn?130:80,44,sheen,'opacity=".48"')+
    R(-100,245,1000,266,u('grain'),'opacity=".55"')+
    alpha(.75,wavelets)+motion('wave',reflections)+
    sail(419,262,.47)+sail(758,275,.68,-1)+sail(833,259,.4)+
    motion('mist',P('M-115 268Q-22 263 39 266Q98 273 179 266Q252 258 334 265Q392 268 466 264Q417 272 342 273T190 274T31 273L-115 276Z',mist)+
     P('M289 291Q347 285 393 289Q459 292 529 283Q569 277 610 284Q687 295 754 284Q802 281 904 286Q871 288 792 291Q745 296 675 293Q597 287 562 292T436 295T289 291Z',mist));
  }
  function grasses(x,y,s,flip){
   return at(x,y,s,`<g transform="scale(${flip} 1)">`+
    L('M0 3Q-3-14-16-17M0 2Q-1-22-6-30M1 1Q5-14 13-23M1 2Q12-6 20-4M1 2Q8-11 6-16','#749a9d',.9,.8)+
    P('M-15-17q-7-11-13-8q4 8 13 8zm9-12q-4-13 0-14q4 7 0 14zm19 6q4-12 12-11q-3 6-12 11zm7 19q7-5 11-2q-4 5-11 2z','#659795','opacity=".8"')+
    C(-6,-42,1.2,cream,'opacity=".7"')+C(23,-32,1.1,amber,'opacity=".7"')+'</g>');
  }
  function rock(x,y,s){
   const d='M-27 5L-22-5L-12-7L-8-19L3-23L14-15L17-5L28 2L21 9L-6 11Z';
   return at(x,y,s,P(d,paper,cut)+P('M-27 5L-17-6L-8-7L-6-17L3-21L0-7L9 0L-7 3L-6 10Z','#8794a9','opacity=".62"')+grain(d)+L('M-20-4l9-3 4-9m19 2 5 8m-33 13 10 1m18-7 6 2','#b6c1c6',.8,.68));
  }
  function foreground(){
   const land=maritime?'M-100 353Q-36 338 13 348Q52 342 94 348Q153 344 185 348Q220 348 246 350Q270 350 288 355L277 369L281 381L265 393L245 394L236 413L201 421L186 445L167 451L152 480L139 510H-100Z':'M-100 367Q-47 343 15 351Q74 355 114 347Q161 348 205 358Q257 370 305 364Q347 365 390 362Q443 360 490 364Q547 369 599 359Q645 346 693 350Q746 359 786 347Q846 332 912 352V519H-100Z';
   const surface=maritime?'M-100 353Q-36 338 13 348Q52 342 94 348Q153 344 185 348Q220 348 246 350Q270 350 288 355L277 369L260 375L244 377L226 391L194 389L163 401L130 401L88 412L36 408L-100 423Z':'M-100 367Q-47 343 15 351Q74 355 114 347Q161 348 205 358Q257 370 305 364Q347 365 390 362Q443 360 490 364Q547 369 599 359Q645 346 693 350Q746 359 786 347Q846 332 912 352L914 402Q867 391 818 398Q755 409 701 393Q656 384 610 397Q522 414 462 395Q407 387 352 398Q300 406 253 392Q194 382 140 393Q68 403 39 392Q-14 380-100 410Z';
   const rnd=random(286);
   const flecks=many(maritime?40:113,i=>{
    const x=q(-55+rnd()*(maritime?296:938)),y=q(367+rnd()*(maritime?24:101)),s=q(2+rnd()*8);
    return i%8===0?E(x,y,s*.5,s*.22,i%16===0?'#bba3ad':'#728692',`opacity="${q(.25+rnd()*.3)}"`):L(`M${x} ${y}q${q(s*.43)} -${q(rnd()*2)} ${s} -1`,i%5===0?cream:'#9ca9b4',.59,q(.13+rnd()*.32));
   });
   if(maritime){
    const beam=linear('beam',[[0,cream,dawn?.32:.62],[.28,amber,.17],[1,amber,0]],'100%','0%');
    const cliffs=P('M-91 345Q-49 330-19 330L8 315L37 306L62 282L93 276L119 288L136 312L162 325Q196 332 217 350L163 360L117 365L-91 368Z',front,cut)+
     P('M-38 344L8 317L40 308L64 283L93 279L116 290L90 291L75 312L54 315L35 331L73 324L82 329L66 342L27 349Z',earth)+
     P('M80 335L98 315L116 302L136 319L164 331L199 339L212 349L172 349L144 358L106 353Z',paper)+
     L('M8 317l33-9 22-23 30-7 19 9m-79 45 22-17 18-2m24 3 17-13m30 43 25-9 23 3','#abbdc4',1.04,.64);
    const lighttower=at(76,285,1.37,
     P('M4-79Q97-108 188-92L193-67Q86-67 4-68Z',beam)+
     E(0,-74,47,38,warm)+
     P('M-9-64L8-64L15 1L8 5L-16 2Z',linear('limestone',[[0,'#ebd0b5'],[.5,'#ad8fa4'],[1,'#55506d']],'95%'),cut)+
     P('M-11-46L10-45L11-36L-12-37ZM-14-18L13-17L14-7L-15-8Z','#8a5775','opacity=".83"')+
     P('M6-63h3l6 64-7 4z','#5c5171','opacity=".61"')+
     R(-12,-79,25,14,gold,cut)+motion('window',C(1,-72,4.4,cream)+E(1,-72,18,14,warm))+
     P('M-16-79Q-6-86 0-94Q6-86 17-79L10-77H-10Z',roof,cut)+
     L('M0-94v-6m-10 21h20m-13 1v11m7-11v11m-18 3h28m-30 3h31m-29 13 20 1m-23 30 27 1',cream,.69,.64)+
     arch(-5,-15,7,17,'#36324e')+windowLight(-2,-59,5,11)+smallStar(0,-100,.61,cream));
    return cliffs+lighttower+
     motion('wave',L('M203 413q44-18 61-30t29-27m-58 63 29-14 15-18m-91 55q8-11 27-17m14-84q50-3 75 13',aqua,1.3,.46)+L('M259 393l16-11 10-21m-51 53 15-10m-51 33 15-10','#c6ddd8',.78,.59))+
     P(land,front)+P(surface,earth)+grain(land)+flecks+
     L('M-79 352q51-10 87-4t76-1m11 2q81-4 132 2t60 5M4 405l46 2 34-4 6-6 43 2 31-4 21-7m39 4 19-14 20-5 14-6m-67 44 26-9m-58 36 18-16','#94b5ba',.96,.51)+
     [[-18,413,1.88],[14,393,1.07],[116,404,.75],[161,390,.6],[222,378,.58],[261,363,.53]].map(v=>rock(...v)).join('')+
     [[1,406,1.33,1],[39,403,1.06,-1],[95,414,.85,1],[156,400,.75,-1],[211,382,.74,1]].map(v=>grasses(...v)).join('');
   }
   const route='M173 357Q301 369 404 362Q499 366 602 357L636 371Q521 388 454 382Q384 378 326 386Q243 390 155 377Z';
   return P(land,front)+P(surface,earth)+grain(land)+P(route,city?'#91809a':'#71808e','opacity=".48"')+
    L('M168 358Q274 368 328 364T404 362Q504 369 600 358m-132 23q73 9 154-8m-446 4q63 11 132 7','#c5b4bf',.78,.64)+
    (city?many(13,i=>{
      const x=182+i*33,y=369+Math.sin(i*.69)*3;
      return L(`M${x} ${q(y)}h24l4 4m-17 0 3 5m-4-10 2-4`,'#d3acac',.66,.55);
     }):L('M175 381q62 21 138 14m154-2q66 4 104-7m-353-17 34 1m42 3 22-1m197 3 26-2','#cbd0ba',.63,.47))+
    flecks+
    [[-21,405,2.23],[45,398,1.45],[97,424,1.55],[150,396,.78],[177,417,.59],[654,398,.94],[707,424,1.59],[752,389,1.61],[835,409,2.45]].map(v=>rock(...v)).join('')+
    [[-23,409,2.65],[26,365,1.63],[92,381,.94],[128,398,.77],[671,394,.88],[728,379,1.12],[781,359,1.89],[840,396,2.62]].map((v,i)=>pine(...v,i<3?'#28364f':'#333c59','#788c9e')).join('')+
    [[21,416,1.41,1],[64,423,1.19,-1],[116,431,1,1],[148,418,.79,-1],[198,423,.58,1],[621,416,.64,-1],[669,418,.84,1],[725,431,1.19,-1],[775,427,1.23,1],[825,408,1.99,-1]].map(v=>grasses(...v)).join('')+
    motion('glint',alpha(.63,[[36,326,.51],[96,363,.51],[133,372,.43],[158,349,.4],[621,368,.37],[688,366,.48],[740,328,.61],[775,356,.45]].map(v=>smallStar(...v,amber)).join('')));
  }
  const body=layer==='sky'?sky():layer==='near'?foreground():maritime?farSea():city?palace():village();
  return `<g class="fw-${layer}" data-fw-place="${place}"><defs>${defs}${layer==='sky'?styles:''}</defs>${body}</g>`;
 }
 window.filmWorld=scenery;
})();
