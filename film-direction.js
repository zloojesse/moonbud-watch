'use strict';
// All shots are built once. Only the camera, puppet transforms and timed light cues move.
window.directNight=function(key,index,stage){
 const cues=[],ink='#231d3c',gold='#ffdb87',ivory='#fff4c7';
 const at=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
 const g=(body,attr)=>'<g '+attr+'>'+body+'</g>';
 const circle=(r,fill)=>'<circle r="'+r+'" fill="'+fill+'"/>';
 const path=(d,c,attr='')=>'<path d="'+d+'" fill="'+c+'" '+attr+'/>';
 const stroke=(d,c,w=2)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"');
 const light=(r,blue=false)=>circle(r,'url(#dm-'+(blue?'aqua':'sun')+')');
 const gem=(r=1)=>at(0,0,r,path('M0 -14 Q1 -2 10 0 Q1 2 0 14 Q-1 2 -10 0 Q-1 -2 0 -14Z',ivory));
 const named=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const smooth=x=>x*x*(3-2*x),clamp=x=>Math.max(0,Math.min(1,x)),ramp=(t,a,b)=>smooth(clamp((t-a)/(b-a)));
 function move(body,fn){
  const id=cues.length;cues.push(fn);return g(body,'data-cue="'+id+'"');
 }
 // Per-keyframe values: seconds, x, y, scale, angle, opacity, optional vertical scale.
 const tween=(body,...keys)=>move(body,t=>{
  let j=1;
  while(j<keys.length-1&&t>keys[j][0])j++;
  const a=keys[j-1],b=keys[j],f=ramp(t,a[0],b[0]);
  const v=(i,d)=> (a[i]??d)*(1-f)+(b[i]??d)*f;
  return [v(1,0),v(2,0),v(3,1),v(4,0),v(5,1),v(6,1)];
 });
 const float=(body,x,y,s,phase=0)=>move(body,t=>[x,y+4*Math.sin(t*2+phase),s,2*Math.sin(t*1.4+phase)]);
 const sprite=(id,size)=>at(-size/2,-size/2,size/100,art(id).replace('<svg ','<svg width="100" height="100" '));
 const foot=(pose,x,y,s=1,who='hero')=>at(x,y,s,'<ellipse cx="0" cy="-2" rx="68" ry="9" fill="#090e2f66"/>'+filmCast(who,pose));
 const fire=light(75)+light(30)+circle(5,ivory)+gem(.9);
 const seal=circle(13,ink)+circle(11,'#b34558')+circle(8,'#ec735d')+gem(.55);
 const compass=named(8,j=>g(path('M0 -23L4 0L0 7L-4 0Z',j%2?'#d09872':'#844d56')+path('M0 -23L4 0L0 7Z','#f9cb87'),'transform="rotate('+j*45+')"'))+
  '<circle fill="none" r="17" stroke="#814254" stroke-width="1.3" stroke-dasharray="2 2"/>'+circle(3,ivory);
 const letter=path('M-65-37L65-37L65 37H-65Z','#f2bf86','stroke="#422939" stroke-width="3"')+
  path('M-64 36L0-10L64 36Z','#ffe4ac')+path('M-64-36L0 9L64-36Z','#fff5cb','stroke="#b88159" stroke-width="2"')+at(0,6,1,seal);
 function sparkBurst(x,y,start,n=20,scale=1){
  return at(x,y,scale,named(n,j=>{
   const a=j*2.4,r=40+60*(j%5)/4;
   return move(j%3?circle(2,gold):gem(.5),t=>{
    const f=clamp((t-start-(j%4)*.12)/2.2);
    return [Math.sin(a)*r*f*(2-f),Math.cos(a)*r*f-50*f*f,1-f*.6,f*110,Math.sin(f*Math.PI)];
   });
  }));
 }
 function lampPost(x,y,s,d){
  const lamp=path('M-6 0V-88H6V0Z','#543751','stroke="#181735" stroke-width="3"')+stroke('M-3-6V-75','#bd7866',2)+at(0,-105,1,sprite(5,86));
  const shade=at(0,-105,1,path('M-16-8H16V15H-16Z','#2a2346')+stroke('M-7-8V15M7-8V15','#473354',2));
  const flame=tween(light(108)+light(52)+gem(.7),[0,0,-104,1],[d-.22,0,-104,.72],[d,0,-104,1.24],[d+.36,0,-111,.1,0,0]);
  return at(x,y,s,lamp+tween(shade,[d,0,0,1,0,0],[d+.27,0,0])+flame+sparkBurst(0,-108,d,7,.35));
 }
 function chart(){
  const paper=path('M-119-70L-48-82L31-64L121-83L115-1L124 68L31 84L-49 66L-121 79L-113 14Z','#ffe5aa','stroke="#613a56" stroke-width="4"')+
   path('M-48-82L31-64L31 84L-49 66Z','#eaa874')+
   stroke('M-114-64L-48-76L31-58L114-75L110 0L118 63L32 77L-49 60L-114 72L-107 13Z','#b06b67',1.8)+
   stroke('M-96 26L-76 5L-68 13L-53-8L-35 13M-80 34Q-48 21-27 37M23 51q8-6 17 0t17 0t17 0M53 42q9-6 18 0t18 0','#b47a62',2)+
   at(-80,-36,.95,compass)+
   stroke('M-25 58q4-3 8 0t8 0t8 0M45 27l14-16 8 7 7-10 18 20M-24-57L-15-59L4-56M-24-52L6-52M-24-47L-8-46','#af7360',1.4)+
   named(15,j=>at((j*77)%208-104,(j*37)%116-58,.2+(j%3)*.12,gem()))+
   at(75,-33,1,circle(13,'#ab5c56')+gem(1.5));
  const dots=[[-88,47],[-49,31],[-6,33],[17,5],[-6,-26],[37,-14],[75,-33]];
  const line=['<path d="M'+dots.map(q=>q.join(' ')).join('L')+'" fill="none" stroke="#87405a" stroke-width="3" stroke-dasharray="300" class="dm-trace" stroke-linecap="round"/>'];
  dots.forEach(([x,y],j)=>line.push(tween(circle(5,'#613551')+light(31)+gem(.7),[1.85+j*.33,x,y,.05,0,0],[2.27+j*.33,x,y,1.4],[2.6+j*.33,x,y,1])));
  return tween(paper+line.join(''),[.55,452,278,.01,-38,0],[1.2,446,197,.24,-12,1,4],[1.85,465,169,1.08,-4],[2.23,465,167,.95,-6],[6,465,151,1.04,2]);
 }
 function boat(x,y,w,when,j){
  const water=named(7,k=>move(stroke('M-16 0q9-3 17 0t18 0',k%2?ivory:'#ffba60',1.8),t=>[Math.cos(t*2+k)*6,34+k*5,.95-k*.09,0,(.48+.22*Math.cos(t*2+k))*ramp(t,when,when+.4)]));
  const hull=sprite(14,100);
  const flame=at(11,-10,1,light(90)+light(35)+gem(.6));
  const body=move(hull,t=>[0,0,1,0,.38+.62*ramp(t,when,when+.36)])+
   tween(flame,[when,0,0,.02,0,0],[when+.4,0,0,1.42],[when+.83,0,0,.95],[6,0,0,1.05]);
  return at(x,y,w/100,water+move(body,t=>[t*1.7,Math.sin(t*2.8+j)*3,1,3*Math.sin(t*1.7+j)]));
 }
 function paperBoat(){
  const fold=path('M-70 2L-52 40H54L73 2L0 18Z','#ffe3ae','stroke="#48324c" stroke-width="3"')+
   tween(path('M-70 2L0-37L2 19Z','#fff3cb','stroke="#bd7964" stroke-width="2"'),[1.8,0,0,1,0,1,.02],[2.5,0,0,1])+
   tween(path('M73 2L0-37L2 19Z','#dab392','stroke="#bd7964" stroke-width="2"'),[2.1,0,0,1,0,1,.01],[2.8,0,0,1]);
  return tween(letter,[0,291,240,.74,-9],[1,375,137,1,9],[1.7,404,141,1.18,0],[2.14,410,173,1,1,0,.01])+
   tween(fold,[1.7,410,173,1,1,0,.01],[2.12,410,172,1,1,1,.53],[2.65,424,181,1,3],[3.13,427,207,1,4,0])+
   tween(sprite(14,164)+at(18,-15,1,light(75)),[2.55,424,180,1,3,0],[3.15,427,207,1,4],[3.92,485,302,.84,7],[4.38,509,296,.79,-5],[6,596,278,.63,4])+
   sparkBurst(433,176,2.4,23)+sparkBurst(495,339,3.78,12,.6);
 }
 const cuts={
  opening:[
   ['village','月芽村的燈，從山腳開始，一盞盞熄滅。',()=>lampPost(627,338,.82,1)+lampPost(446,356,1,2)+lampPost(219,385,1.25,3)+
    tween(filmCast('hero','walk'),[0,62,393,.82],[3.65,278,393,.98],[6,285,393,.98])+
    tween(fire,[2.92,219,253,.03,0,0],[3.42,323,194,.62],[4.65,382,249,.86],[6,343,331,.54]),[1.035,1.23,348,261]],
   ['village','她護住最後一點火。泥土深處，傳來鈴聲。',()=>foot('kneel',270,383,1.32)+
    tween(fire,[0,365,294,.9],[1.72,448,355,.4],[2.05,448,353,1.8],[2.8,448,330,.04,0,0])+
    tween(light(185),[1.42,449,341,.1,0,0],[2.45,451,314,1.24],[4.4,450,301,.92,0,.63])+
    tween(at(0,-70,1,sprite(0,170)),[1.7,451,379,.01,18,0],[2.3,451,379,.68,-13,1,.65],[3.02,451,379,1.05,8,1,1.17],[3.72,451,379,.98,-4],[5.96,451,379,1.02,4])+
    sparkBurst(450,339,1.85,25,1.32)+sparkBurst(460,263,3.32,14,.83),[1.26,1.46,356,268]],
   ['village','鈴蘭搖落半張星圖。第七點光，在海上。',()=>foot('lift',235,380,1.15)+float(sprite(0,110),435,338,1)+
    tween(light(224),[.2,453,277,.2,0,0],[1.8,450,180,1],[5.99,450,164,1.12,0,.72])+chart()+sparkBurst(519,136,4,19),[1.18,1.32,393,207]]
  ],
  crossing:[
   ['palace','星環后交出一封濕透的信。「去找守燈人。」',()=>foot('reach',234,380,1.08)+float(light(215,true)+sprite(12,260),563,228,1)+
    tween(letter+at(0,6,1,light(34)),[0,514,255,.39,8],[1,482,241,.6,-6],[2.9,354,231,.77,8],[4,328,285,.55,-8],[6,327,283,.56,-6])+sparkBurst(360,241,2.35,12,.6),[1.035,1.22,387,238]],
   ['sea','紙上的字遇了風，折成一艘認得路的船。',()=>foot('lift',172,363,1.1)+paperBoat(),[1.13,1.055,370,262]],
   ['sea','「收起燈！」守燈人喊道。「牠也看得見。」',()=>foot('look',135,372,.94)+foot('reach',259,373,1.04,'keeper')+
    g(tween(light(207,true)+sprite(13,265),[1.4,536,499,.81,-10,0],[2.96,538,225,1.06,3],[3.8,541,244,1,0],[6,526,227,1.04,-3]),'clip-path="url(#dm-surf)"')+
    at(525,330,1,stroke('M-164 9Q-120-6-84 4T0 6T87 1T170 0','#79bfcd',5))+boat(375,333,89,0,1)+sparkBurst(488,326,2.05,24),[1.06,1.17,422,263]]
  ],
  ending:[
   ['sea','「假如每艘船，只亮一瞬呢？」她攤開手心。',()=>foot('reach',122,378,1)+foot('reach',279,378,1,'keeper')+
    tween(fire,[0,199,295,.64],[2,199,266,1.38],[3.2,212,235,.97],[4.3,353,179,.72],[5.99,475,279,.83])+boat(460,296,124,5,2)+sparkBurst(199,270,1.7,18),[1.3,1.06,245,255]],
   ['sea','一艘，兩艘。燈火越過黑潮，傳到看不見的地方。',()=>foot('look',144,373,.8)+foot('look',250,373,.9,'keeper')+[[725,243,37],[680,251,46],[619,264,56],[553,283,72],[482,303,88],[389,338,117]].map(([x,y,w],j)=>boat(x,y,w,4.5-j*.85,j)).join(''),[1.26,1.04,441,294]],
   ['dawn','從山上回望，整片海，成了第七盞燈。',()=>[[717,249,50],[651,265,63],[576,273,74],[490,306,90],[380,328,108],[255,349,130],[105,385,162]].map(([x,y,w],j)=>boat(x,y,w,.2+j*.27,j)).join('')+
    tween('<g text-anchor="middle" fill="#ffedbb" stroke="#362346" stroke-width="4" paint-order="stroke" font-family="Songti TC,serif"><text x="0" y="0" font-weight="900" font-size="66" letter-spacing="9">月芽守夜</text><text x="0" y="44" font-size="21" letter-spacing="7">第七盞燈</text></g>'+stroke('M-142 32H-89M89 32H142',gold,1)+at(-154,32,.54,gem())+at(154,32,.54,gem()),[.8,405,202,.9,0,0],[2.9,405,161,1],[6,405,157,1.02]),[1.13,1.025,438,243]]
  ]
 };
 const [place,caption,draw,[a,b,cx,cy]]=cuts[key][index];
 const camera=(body,depth)=>move(body,t=>{
  const u=t/6,s=a+(b-a)*u;
  return [(1-s)*cx+depth*(.5-u)*16,(1-s)*cy,s];
 });
 const defs='<defs><clipPath id="dm-surf"><path d="M280 0H800V326Q700 315 620 330T453 326T280 330Z"/></clipPath>'+[['sun','#ffbf54'],['aqua','#63f3e5']].map(([id,color])=>'<radialGradient id="dm-'+id+'"><stop stop-color="'+color+'" stop-opacity=".8"/><stop offset=".42" stop-color="'+color+'" stop-opacity=".28"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></radialGradient>').join('')+
  '<radialGradient id="dm-edge"><stop offset=".48" stop-color="#151536" stop-opacity="0"/><stop offset="1" stop-color="#090b23" stop-opacity=".51"/></radialGradient></defs>';
 const motes=named(32,j=>move(j%8===0?gem(.43):circle(.9+j%3*.45,j%3?ivory:'#8dffe1'),t=>[(j*193%831)+Math.sin(t*.71+j)*14,455-(j*79%474)-t*(4+j%5),1,t*21,.35+.3*Math.sin(j+2*t)]));
 const dust=named(10,j=>move(circle(2+j%4,ivory),t=>[(j*131+30)%843+19*Math.sin(.6*t+j),440-12*t-39*(j%3),1,0,.1+.08*Math.cos(t+j)]));
 const world=camera(filmWorld(place,'sky'),.12)+camera(filmWorld(place,'far'),.55)+camera(filmWorld(place,'near'),1)+camera(draw(),1)+
  '<rect width="800" height="450" fill="url(#dm-edge)"/>'+motes+dust;
 stage.innerHTML='<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+defs+world+'</svg>';
 const nodes=[...stage.querySelectorAll('[data-cue]')].map(el=>[el,cues[+el.dataset.cue]]);
 // The same small tile is reused for every frame, rather than a live SVG noise filter.
 if(!stage.style.getPropertyValue('--grain')){
  const tile=document.createElement('canvas');tile.width=tile.height=112;
  const ctx=tile.getContext('2d');
  if(ctx){
   const grain=ctx.createImageData(112,112);
   let seed=173;
   for(let j=0;j<grain.data.length;j+=4){
    seed=seed*16807%2147483647;grain.data.fill(seed%256,j,j+3);grain.data[j+3]=130;
   }
   ctx.putImageData(grain,0,0);stage.style.setProperty('--grain','url('+tile.toDataURL()+')');
  }
 }
 const anim=stage.getAnimations({subtree:true});
 anim.forEach(item=>item.pause());
 const trace=stage.querySelector('.dm-trace');
 return {caption,seek(t){
  for(const [el,fn] of nodes){
   const [x,y,s=1,rot=0,alpha=1,h=1]=fn(t);
   el.setAttribute('transform','translate('+x+' '+y+') rotate('+rot+') scale('+s+' '+s*h+')');
   if(alpha!==1||el.hasAttribute('opacity'))el.setAttribute('opacity',alpha);
  }
  if(trace)trace.setAttribute('stroke-dashoffset',300*(1-ramp(t,1.9,4.6)));
  anim.forEach(item=>item.currentTime=t*1000);
 }};
};
