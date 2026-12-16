'use strict';
// Chapter II: cut-paper seascapes. All textures are deterministic and offline.
const seaArtwork = (() => {
 const p=(d,fill,more='')=>`<path d="${d}" fill="${fill}" ${more}/>`;
 const c=(x,y,r,fill,more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
 const e=(x,y,rx,ry,fill,more='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
 const line=(d,color,w=1,o=1)=>p(d,'none',`stroke="${color}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"`);
 const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
 const star=(x,y,s,color)=>at(x,y,s,p('M0-5Q.8-.8 4 0Q.8.8 0 5Q-.8.8-4 0Q-.8-.8 0-5Z',color));
 const randFrom=start=>()=>((start=start*16807%2147483647)/2147483647);
 const grad=(id,a,b)=>`<linearGradient id="${id}" x2="0%" y2="100%"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
 const halo=(id,color,strength)=>`<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${strength}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
 const url=id=>`url(#${id})`;
 const svg=(view,body,more='')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" aria-hidden="true" focusable="false" ${more}>${body}</svg>`;
 const cut='stroke="#172740" stroke-width="1.35" stroke-linejoin="round"';
 const ink='stroke="#1c2646" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"';
 const waves=(count,w,y0,h,seed,color)=> {
  const r=randFrom(seed);
  return Array.from({length:count},(_,i)=>{
   const x=(r()*w).toFixed(1),y=(y0+r()*h).toFixed(1),len=(4+r()*(w/17)).toFixed(1);
   return line(`M${x} ${y}q${(+len*.48).toFixed(1)} -${i%3+1} ${len} 0`,color,i%10===0?1.1:.57,i%7===0?.54:.22);
  }).join('');
 };
 const shoal=(x,y,s,top='#406974')=>at(x,y,s,
  e(0,4,48,10,'#c0efd9','opacity=".25"')+
  p('M-51 1L-40-7L-24-9L-9-22L11-20L22-13L43-9L52 0L45 9L23 13L1 11L-20 16L-42 10Z','#203650',cut)+
  p('M-49 0L-40-7L-23-9L-9-22L11-20L22-13L43-9L50-1L40 6L20 9L-1 7L-22 12L-41 6Z',top)+
  p('M-41 0L-25-6L-9-19L9-17L22-11L11-8L-5-9L-20 1L-35 3Z','#7f9b89','opacity=".74"')+
  line('M-47 5L-39 9L-23 12M23 10L43 7L49 3','#d1ebce',1.05,.66));
 const rock=(x,y,s)=>at(x,y,s,
  p('M-22 3L-12-7L-8-21L0-28L9-14L15-13L21 1L12 7L-4 9Z','#334561',cut)+
  p('M-20 3L-10-7L-7-20L0-26L1-14L-6-1L-3 6Z','#768da4')+
  line('M-23 7q11 2 17 0M12 7l9-2','#acdfda',1,.78));
 const grass=(x,y,s)=>at(x,y,s,line('M0 0q-2-9-7-12M0 0q0-12 3-16M0 0q3-9 8-10','#9bd0a1',1.8,.82));
 const pier=(x,y,s)=>at(x,y,s,
  p('M-37 0L19-11L38 0L-15 16Z','#966d76',cut)+
  p('M-36-3L18-14L37-3L-15 12Z','#cf9b7e',cut)+
  line('M-28-5l21 12m-9-14L4 4m-8-13L17 1M7-12L28-2M-30 2v12m20-4v12M32-2v12M12 3v13','#493956',2,.95)+
  line('M-33 0l51-11m-33 20L33-4','#f3c9a2',.75,.68));
 const lantern=(x,y,s)=>at(x,y,s,
  e(0,-10,11,11,'#ffc977','opacity=".18"')+line('M0 3V-11h5','#473953',1.7)+
  p('M2-11H8L7-5H3Z','#ffe3a3',cut)+line('M2-11h6','#fff0b6',1));
 const beacon=(x,y,s,light='#ffdf9c')=>at(x,y,s,
  p('M-13 3L-8-24H8L13 3L3 7Z','#d0b9ab',cut)+
  p('M-10-7L-8-16L9-14L11-6Z','#a76478')+
  p('M4-23H8L13 3L3 7Z','#746582','opacity=".66"')+
  p('M-11-25V-34H11V-25Z',light,cut)+
  p('M-14-34L0-46L14-34L10-32H-10Z','#7c5374',cut)+
  line('M0-34v8M-11-24h22M-3 3v-7q2-4 4 0v8','#3d3753',1.2)+c(0,-46,1.5,light)+c(-5,-30,2,'#fff4c7'));
 const bell=(x,y,s)=>at(x,y,s,
  p('M-30 8L-24-18L-15-20L-14-42L-5-47L3-44L4-35L18-31L24-18L30 4L20 8L15-16L11-22L-10-23L-15-13L-18 8Z','#48617b',cut)+
  line('M-27 0l7-17m-2 6l7 1m3-29l7-4 4 1m18 15l5 10','#95a7b3',1.2,.83)+
  p('M-12-6Q-6-12-6-17Q-5-23 0-24Q7-23 8-17Q9-10 15-6Q3 0-12-6Z','#b18a79',cut)+
  p('M-9-8Q-4-13-4-17Q-1-20 1-19L-2-10Z','#f0c795')+
  e(2,-5,11,2.8,'#4a435f')+c(2,-3,2.8,'#e0b182')+
  line('M-8 3q8 3 16 0M-15 8q15 5 30 0','#b6dfda',.8,.67));
 const mothLight=(x,y,s)=>at(x,y,s,
  c(0,0,8,'#ffe4a1','opacity=".26"')+
  p('M0 1Q-9 0-7-5Q-2-5 0-1Q2-5 7-5Q9 0 0 1Z','#dfebc4')+c(0,1,1.7,'#ffdb84'));
 const amber=(x,y,s)=>at(x,y,s,
  p('M-13 3L-11-8L-5-9L-3-20L4-24L9-18L10-10L16-13L18-7L14 2L7 5Z','#b87b81',cut)+
  p('M-2-18L4-22L3-12L5 3L-1 1ZM10-7L15-11L16-7L10 1Z','#f8ca8a')+
  line('M4-22l4 7-5 3m-13 6l7 4','#ffe0ac',.8,.83));
 const crescent=(x,y,s,color)=>at(x,y,s,p('M7-23Q-13-19-12-1Q-10 15 9 19Q-3 28-16 16Q-29 5-23-10Q-17-25 1-25Z',color));
 function atlas() {
  const seed=randFrom(314159);
  const ground=
   shoal(40,356,1.32,'#467375')+shoal(171,305,1.02,'#497482')+
   shoal(323,251,1.28,'#4c6a83')+shoal(194,207,.91,'#486882')+
   shoal(36,145,1.22,'#597d79')+shoal(170,103,1.08,'#45697a')+
   shoal(326,80,1.19,'#576882')+shoal(343,371,.77,'#435e77')+
   shoal(117,254,.4)+shoal(256,326,.43)+shoal(258,166,.63)+shoal(19,219,.31);
  const stamps=
   pier(45,361,.84)+pier(19,342,.75)+lantern(26,337,.92)+lantern(7,340,.68)+
   pier(163,304,.85)+rock(139,308,.58)+rock(160,295,.67)+grass(145,306,.58)+
   bell(320,249,1.02)+grass(342,250,.72)+
   rock(200,206,.85)+pier(223,210,.73)+lantern(224,203,.63)+mothLight(222,186,.74)+mothLight(243,198,.61)+
   amber(26,139,1.06)+amber(9,145,.72)+lantern(43,148,.55)+grass(7,142,.82)+
   beacon(155,102,1.10)+rock(132,106,.61)+rock(171,104,.72)+
   beacon(325,79,1.19)+rock(347,83,.68)+rock(339,371,.88)+
   grass(17,357,.68)+grass(295,245,.57);
  return svg('0 0 360 430',`
   <defs>
    ${grad('sea-atlas-sky','#101b37','#798298')}
    ${grad('sea-atlas-water','#587d94','#172e4d')}
    ${halo('sea-atlas-halo','#f3e2ad',.51)}
    ${halo('sea-atlas-moonwash','#ace7de',.42)}
   </defs>
   <rect width="360" height="109" fill="${url('sea-atlas-sky')}"/>
   ${Array.from({length:57},(_,i)=>c((seed()*359).toFixed(1),(seed()*104).toFixed(1),i%9===0?1:.54,'#fff0c5',`opacity="${i%3===0?.83:.38}"`)).join('')}
   ${c(103,44,47,url('sea-atlas-halo'))}${crescent(105,45,.83,'#ffe7b2')}
   ${star(52,35,.7,'#c7f4ee')+star(141,55,.8,'#fff4cb')+star(218,27,.62,'#d9f5ff')+star(15,74,.58,'#c7f4ee')}
   ${p('M0 80Q24 67 61 82T122 83Q162 75 180 82T245 85Q300 64 360 76V109H0Z','#bcc5cd','opacity=".30"')}
   ${p('M0 88Q67 98 114 88T214 90Q290 103 360 88V430H0Z',url('sea-atlas-water'))}
   ${e(113,147,60,124,url('sea-atlas-moonwash'),'transform="rotate(-10 113 147)"')}
   <g class="sea-shimmer">
    ${waves(144,360,89,338,116,'#a3e0de')}
    <g transform="translate(67 0)">${waves(36,95,89,154,712,'#e4f4d7')}</g>
    ${line('M95 92h20m-26 5h42m-34 6h30m-43 5h30m-20 9h43m-28 8h21m-34 8h17','#f3edca',.95,.59)}
   </g>
   ${p('M155 69L39 83L155 72Z M325 44L209 62L330 53Z','#ffdb96','class="sea-beam" opacity=".23"')}
   ${ground+stamps}
   <g class="sea-mist">
    ${p('M-17 196Q39 183 93 198T204 196Q153 214 92 207T-17 211Z','#b3ded9','opacity=".12"')}
    ${p('M114 269Q186 241 255 263T379 256Q320 276 256 273T114 279Z','#b0d2e6','opacity=".12"')}
    ${p('M-19 398Q43 371 101 390T228 390Q185 406 120 400T-19 411Z','#add1df','opacity=".12"')}
   </g>`,'data-sea-art="atlas"');
 }
 const palettes=[
  ['#162d50','#ca969b','#62829a','#2b4d65','#ffe5b1',690],
  ['#223b58','#a4bfc2','#698c9a','#405b72','#ddf6e8',240],
  ['#202745','#8a8099','#5c7895','#283f65','#e8c7aa',790],
  ['#172d4e','#8fa4b8','#537f96','#2c4862','#d3fcf2',490],
  ['#2f294e','#c295a9','#776c8d','#424b76','#ffdba1',760],
  ['#1b2548','#605b94','#4c6891','#273a64','#bfecff',500]
 ];
 const scenes=[
  // Shoreline: jetties, breakwater, and a fishing sail.
  ()=>shoal(88,114,2.3)+shoal(889,126,2.5,'#496a81')+pier(205,122,2.07)+pier(889,110,2.24)+
   lantern(173,106,1.35)+lantern(893,105,1.35)+
   p('M487 97l33 2-8 8h-17Z','#512f50')+p('M506 70v27h-18Z','#f3c7b0')+p('M509 75l11 21h-11Z','#ac889e'),
  // Countercurrent embankment: squared seawall behind the drifting fog.
  ()=>shoal(295,111,1.85)+shoal(779,128,1.85)+rock(270,107,1.30)+rock(737,121,1.40)+
   p('M310 118L400 92L537 96L652 81L694 84L682 93L538 112L411 107L333 130Z','#536880',cut)+
   line('M331 119l79-22 128 5 144-17M381 112l-4-8m84 5v-10m78 11v-7m82-4-2-8','#a8b2b6',1.1,.75)+
   lantern(395,96,1.2)+lantern(649,80,1.16)+
   p('M-95 56Q30 36 177 61T457 59Q574 45 705 63T1100 58V74Q943 95 709 80T400 78Q306 96 148 79T-95 85Z','#d6eeea','class="sea-mist" opacity=".31"'),
  // Flooded belfry: open arches make the hanging bell silhouette readable.
  ()=>shoal(536,122,3.25,'#465d79')+bell(561,122,1.75)+rock(418,114,1.70)+rock(650,119,1.62)+
   p('M96 117L110 94L132 93L148 115ZM927 124L939 101L954 102L982 125Z','#38496b'),
  // Lantern moth harbor: clustered lanterns and pale moths on either quay.
  ()=>shoal(193,128,3.20)+shoal(813,125,2.90)+rock(151,115,1.8)+rock(865,128,1.74)+
   pier(223,122,1.74)+pier(785,121,1.65)+lantern(245,103,1.62)+lantern(756,104,1.26)+
   mothLight(215,79,1.18)+mothLight(267,88,.81)+mothLight(754,81,1.12)+mothLight(810,65,.95)+
   line('M38 132q53 13 110 2m117 1q20-4 51-5m379 5q39 4 67-4m98 1q53 8 111-7','#c1f6e5',1.5,.8),
  // Amber crossing: facets glow at the landing on both sides of the inlet.
  ()=>shoal(745,122,2.45,'#6f637e')+pier(661,119,1.62)+lantern(682,102,1.4)+
   amber(751,115,1.95)+amber(796,116,2.05)+amber(831,116,1.62)+
   shoal(116,119,1.82)+amber(105,113,1.59)+amber(144,121,.95)+rock(69,113,.98),
  // Seventh light: a lone beacon holds the edge of the cold tide basin.
  ()=>p('M820 44L375 23L391 49L816 55Z','#ffda9b','class="sea-beam" opacity=".26"')+
   shoal(120,131,2.62,'#424d73')+shoal(880,131,2.63,'#424d73')+
   rock(107,128,2.60)+rock(909,133,1.6)+beacon(820,120,2.46)+
   e(500,103,111,15,'none','stroke="#89c9ec" stroke-width="1.4" opacity=".45" class="sea-shimmer"')+
   e(500,104,70,8,'none','stroke="#c0f0fe" stroke-width="1.2" opacity=".57" class="sea-shimmer"')+
   p('M499 106Q468 88 463 72Q489 74 501 94Q512 72 539 70Q535 90 503 107Z','#696da5','opacity=".72"')
 ];
 function sky(i) {
  const n=Number(i)-7,j=Number.isInteger(n)&&n>=0&&n<=5?n:0;
  const [night,haze,bay,deep,light,mx]=palettes[j],id='sea-sky-'+j;
  const r=randFrom(81973+j*2369);
  const reflection=Array.from({length:13},(_,k)=>{
   const y=79+k*4,x=mx-6-k*4+r()*29,w=13+k*8;
   return line(`M${x.toFixed(1)} ${y}h${w}`,light,.7+(k%3)*.37,.18+(k%4)*.1);
  }).join('');
  return svg('0 0 1000 140',`
   <defs>${grad(id+'-air',night,haze)}${grad(id+'-bay',bay,deep)}${halo(id+'-glow',light,.41)}</defs>
   <rect width="1000" height="140" fill="${url(id+'-air')}"/>
   ${Array.from({length:52},(_,k)=>c((r()*1000).toFixed(1),(r()*76).toFixed(1),k%8===0?1.45:.78,light,`opacity="${k%4===0?.8:.40}"`)).join('')}
   ${c(mx,42,51,url(id+'-glow'))}
   ${j===5?c(mx,42,21,'#92bad7')+c(mx-6,38,22,night)+line(`M${mx+16} 31q10 17-2 28`,light,1.4,.82):crescent(mx,42,j===1?.58:.83,light)}
   ${[113,356,618,915].map((x,k)=>star(x,14+k*10,r()*.5+.5,light)).join('')}
   ${p('M0 84Q76 51 156 76T315 77Q421 56 509 79T693 72Q841 48 1000 76V107H0Z',deep,'opacity=".48"')}
   ${p('M0 88Q132 78 223 86T425 84Q532 79 625 85T797 86Q917 79 1000 83V140H0Z',url(id+'-bay'))}
   <g class="sea-shimmer">${waves(65,1000,82,56,459+j*17,light)+reflection}</g>
   ${scenes[j]()}
   ${p('M0 137Q115 131 238 139T535 137Q666 130 830 137T1000 136V140H0Z',deep,'opacity=".72"')}
  `,'preserveAspectRatio="none" data-sea-art="sky"');
 }
 function boat() {
  return svg('0 0 100 100',
   e(51,83,37,7,'#203955','opacity=".72"')+
   line('M13 84q14 4 25 0m30 2q8 1 18-3M6 76q9 3 15 1','#7ad8d5',2,.8)+
   c(56,41,29,'#fcbe70','class="sea-lamplight" opacity=".18"')+
   c(56,41,22,'#ffcf85','class="sea-lamplight" opacity=".22"')+
   p('M8 57L33 60L49 33L73 59L93 52L74 78Q53 87 28 79Z','#eadbb8',ink)+
   p('M33 60L49 33L55 66L53 79L20 66L8 57Z','#fff0ca',ink)+
   p('M49 33L73 59L93 52L74 77L53 79L55 66Z','#b4c8d3',ink)+
   p('M11 59L53 69L91 54L74 78Q53 87 28 79Z','#e0b48d',ink)+
   p('M12 60L52 72L87 57L76 67L53 78L25 74Z','#fff0ca')+
   line('M31 78q20 6 38-1M22 65l20 5','#95697a',1.6,.86)+
   line('M52 61V29q1-4 7-4h6','#563f62',3)+
   p('M54 35L58 30H66L71 36L67 51H57Z','#ffc675',ink)+
   p('M58 37H67L65 48H59Z','#fff2a5')+
   line('M55 36h15m-12 15h8m-3-14v12','#784f69',1.2)+
   star(77,27,1.1,'#fff2b5')+star(36,38,.72,'#ffe4a0')+c(79,40,1.4,'#ffdfa0'),
  'data-sea-art="boat"');
 }
 function tide() {
  return svg('0 0 100 100',
   e(50,89,44,7,'#1b2851','opacity=".62"')+
   p('M31 67Q21 71 14 62Q6 53 4 64Q2 83 23 87Q40 92 48 81M68 69Q80 70 87 58Q93 50 96 61Q101 80 80 88Q67 92 55 82','#5083af',ink)+
   p('M20 49Q6 48 5 31Q18 31 31 44M70 43Q85 30 96 32Q96 48 81 51','#765fa1',ink)+
   line('M8 35l12 7m73-7l-12 8','#b390c3',1.6)+
   p('M27 30L23 12L35 21L40 8L51 19L61 6L68 20L80 11L76 35Z','#8c79c6',ink)+
   p('M31 27L30 19L36 23L40 13L50 23L60 11L64 23L75 17L72 28Z','#d1aade')+
   p('M16 61Q13 34 35 28Q50 22 69 28Q87 33 87 60Q87 83 63 86Q16 90 16 61Z','#56adaf',ink)+
   p('M20 59Q21 35 39 31Q57 26 72 34Q81 42 80 57Q53 49 20 59Z','#85d2cb')+
   p('M29 73Q49 63 71 72Q73 84 51 84Q32 85 29 73Z','#a6d3c9')+
   p('M20 64Q11 72 24 81Q32 89 41 85Q48 86 51 81Q54 89 66 86Q79 88 85 76Q88 70 81 64','#6599ba',ink)+
   line('M27 77q5 5 10 5m21 0q6 3 10 0M11 68q0 7 6 10m74-11q1 6-5 10','#a5d7db',1.75)+
   e(35,55,8,9,'#233456')+e(65,55,8,9,'#233456')+
   c(37,52,2.8,'#edffff')+c(67,52,2.8,'#edffff')+
   c(32,58,1.25,'#a8ddff')+c(62,58,1.25,'#a8ddff')+
   e(25,64,5.8,2.8,'#df9fbc')+e(75,64,5.8,2.8,'#df9fbc')+
   p('M44 64Q50 67 56 64Q54 72 50 72Q46 72 44 64Z','#314064')+
   p('M47 69q3-3 6 0q-2 5-6 0Z','#f6abcb')+
   p('M50 29L56 35L50 43L44 35Z','#b8f8e5',ink)+star(50,35,.77,'#f8ffdf')+
   c(11,21,3.6,'none','stroke="#a7dff0" stroke-width="1.3"')+c(88,18,2.5,'none','stroke="#c2f3f8" stroke-width="1.25"')+
   c(93,24,1,'#bcf0f4'),
  'data-sea-art="tide"');
 }
 return {atlas,sky,boat,tide};
})();
function seaAtlas(){return seaArtwork.atlas();}
function seaSky(i){return seaArtwork.sky(i);}
function boatArt(){return seaArtwork.boat();}
function tideArt(){return seaArtwork.tide();}
