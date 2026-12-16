// Small cut-paper characters, built from paths so the game works offline.
const $ = id => document.getElementById(id);
const path = (d,fill,sw=3)=>'<path d="'+d+'" fill="'+fill+'" stroke-width="'+sw+'"/>';
const dot = (x,y,r,c,sw=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke-width="'+sw+'"/>';
const ink='#231c42',none='none';
const eyes=(x,y,gap)=>[x,x+gap].map(n=>dot(n,y,4,ink)+dot(n+1,y-1,1.5,'white')).join('')+
 path('M'+(x+gap/2-3)+' '+(y+5)+'q3 4 6 0',none,2);
const leaves=path('M46 88Q16 89 10 62Q36 55 48 76Q64 51 91 62Q86 88 53 89Z','#60c988')+
 path('M26 72L47 83L75 70',none,2)+path('M47 86Q35 67 49 42L60 45Q48 65 58 84Z','#61b578');
const flower=leaves+path('M23 56Q17 23 41 16Q69 7 77 36L90 44L79 51L77 66L60 60L46 70L38 59L22 65Z','#ffb459')+
 path('M23 54Q22 23 47 20Q71 18 75 41L84 45L68 51L65 45L48 57L43 50L31 56Z','#ffe693',0)+
 path('M30 24Q14 25 14 9Q31 6 41 17Q46 2 66 5Q60 20 47 22Q36 38 26 37Z','#72e0a3')+
 eyes(43,40,19)+dot(35,46,4,'#ffa373')+dot(70,45,4,'#ffa373');
const frost=leaves+path('M36 63L12 49L26 38L23 14L42 20L56 4L67 24L87 16L82 41L95 49L70 66Z','#8a94f5')+
 path('M30 55L20 32L43 36L55 16L63 37L84 33L73 57Q57 82 30 55Z','#8ce6ff')+
 path('M40 37L54 21L60 37L54 43Z','#e5ffff',0)+eyes(44,49,18)+path('M12 7L14 14L21 16L14 18L12 26L10 18L3 16L10 14Z','#ddffff',0);
const block=path('M17 85L9 64L20 37L34 32L40 17L58 29L78 26L86 48L91 77L76 89Z','#a85575')+
 path('M15 74Q7 51 30 34Q58 15 78 42Q87 59 80 79Q46 89 15 74Z','#e68686',0)+
 path('M12 44Q14 13 42 14L55 5L62 18Q78 17 89 40L73 49L60 42L45 52L34 44L21 52Z','#b4d878')+
 path('M39 21Q20 18 20 5Q37 3 43 16Q52 2 66 5Q62 20 49 23','#78cc93')+
 eyes(40,62,24)+path('M35 55L45 58M60 58L70 55',none)+dot(30,69,4,'#ffc19a')+dot(74,69,4,'#ffc19a');
const star=path('M23 37Q3 83 60 89Q25 100 10 74Q-1 52 23 37Z','#eb9a64')+
 path('M70 11L71 35L94 48L70 56L61 80L46 59L20 58L37 37L32 13L54 23Z','#ffd76d')+
 path('M63 23L63 38L79 46L60 50L54 63L48 48L33 47L45 39L43 24L54 32Z','#fff4ac',0)+dot(16,21,5,'#fff0a9')+dot(82,80,4,'#fff0a9');
const spade=path('M39 58L69 25L77 32L46 68Z','#cd8465')+path('M57 19L71 5L94 26L80 42Q56 39 57 19Z M68 19L73 15L84 26L78 31Q68 29 68 19Z','#fcae75')+path('M9 89Q3 56 31 41L59 67Q45 95 9 89Z','#a6cce0')+path('M16 82L39 59',none,4);
const lamp=path('M14 87L26 75V36H74V75L86 87Z','#694e79')+path('M30 40H70V68H30Z','#ffbd69')+path('M44 42V68M57 42V68M20 74H80',none)+
 path('M6 42Q34 29 42 13H58Q67 30 95 42Q65 50 50 41Q34 51 6 42Z','#6861a2')+dot(50,12,7,'#ffd887',3)+dot(50,55,8,'#ffffb1');
function undead(type){
 const big=type===2,fast=type===1;
 return path('M38 69L29 84L40 89L52 72M62 68L70 83L58 88L52 66','#7e87a9',6)+
 path('M37 47L64 44L78 74L63 72L53 81L42 72L27 75Z',big?'#ce6570':fast?'#5999b0':'#816dbe')+
 path('M42 52L24 52L16 46L8 53L22 62L41 63','#9ec5b5')+
 path('M25 36Q19 13 48 11Q80 8 79 37L71 49L55 54L52 61L27 56Z','#9fcabb')+
 path('M31 44L47 46L46 54L32 52Z',ink,1)+path('M35 45V49',none,3)+dot(35,33,7,'#f9eda7',2)+dot(59,35,7,'#f9eda7',2)+dot(33,33,3,ink)+dot(57,36,3,ink)+
 path('M68 40L71 45M69 42L66 44',none,2)+
 (big?path('M20 29L23 8L32 15L40 3L51 14L68 5L68 15L83 11L78 32Z','#c47c59')+path('M22 27L79 30',none,6)+dot(48,21,5,'#ffda79',2):
 fast?path('M23 24L38 9L69 12L86 1L81 20L95 30L68 27Z','#fa8b68'):
 path('M20 24L33 9L52 12L70 5L83 28Z','#624886')+path('M45 4L59 8L54 30L41 27Z','#ffce88')+path('M47 12L55 14M51 10L48 22',none,1.8));
}
// Frayed royal cloak, gilded bone mask, and a captured eclipse.
const eclipseKing =
 path('M28 45Q18 41 6 58L13 66L4 82L20 77L25 90L41 82L53 93L63 81L79 89L81 75L96 79L86 64L94 57Q79 43 68 45Z','#482349')+
 path('M34 47L17 62L25 63L17 77L32 72L37 83L49 69L60 81L67 70L83 76L76 62L82 58L65 46Z','#9d355e',1.7)+
 path('M39 58L35 82L44 86L52 76L57 86L68 83L62 58Z','#271c3d')+
 path('M30 46L40 48L50 59L61 48L72 45L66 64L53 77L39 65Z','#f28d75')+
 path('M45 61L51 55L58 61L52 71Z','#ffdb8b',2)+
 path('M26 31Q26 17 49 16Q77 17 75 34L69 49L61 51L58 58L42 58L39 50L31 47Z','#f0c8a7')+
 path('M29 31L40 36L48 34L44 44L33 42ZM53 34L62 36L72 31L68 42L57 44Z','#3f1a3a',1.7)+
 `<path d="M35 37L44 39M58 39L67 37" fill="none" stroke="#ff674d" stroke-width="1.5"/>`+
 path('M49 45L52 45L54 49H47ZM43 53H58M48 54V57M53 54V57',ink,1.3)+
 path('M25 30L16 12L31 17L34 6L45 13L50 2L57 13L68 6L72 17L85 12L76 30Q52 23 25 30Z','#d99859')+
 path('M24 20L36 24L50 11L63 24L78 20L74 25Q52 20 27 26Z','#ffd287',0)+
 dot(50,21,6,'#fa5959',1.7)+dot(51.5,19.5,4.2,'#311c3b')+
 path('M16 48L20 91M12 48L16 91',none,2.6)+
 dot(14,44,11,'#f69a73',2.5)+dot(16.4,42.4,8.1,'#321b3c')+
 path('M14 29L16 33L14 35L12 33ZM1 43L5 45L1 47ZM25 43L29 45L25 47Z','#ffd298',0)+
 path('M15 62Q20 57 25 63L23 68L16 68Z','#f0c8a7',2);
const moonbudExtraArt=(()=>{
 // Lantern moth: high flight silhouette, cassia lantern, trailing wake.
 const moth=
  `<path d="M5 66Q14 61 30 62M9 74L24 71M3 52L22 52" fill="none" stroke="#c3fdd0" stroke-width="2" opacity=".8"/>`+
  path('M55 57Q18 55 11 12Q38 9 54 29Q54 11 74 5Q80 27 65 52Z','#50a69a')+
  path('M54 53Q25 44 18 19Q44 24 57 46Q56 26 70 14Q70 37 60 52Z','#acf5c0',0)+
  path('M48 46Q36 30 22 25M58 44Q59 30 67 24',none,1.7)+
  path('M49 54Q26 50 18 62Q19 73 35 75Q52 71 59 62Z','#278378')+
  dot(35,65,11,'#ffbf62',2)+dot(35,65,7,'#fff7a1')+
  path('M43 59Q49 47 60 47L76 53L68 63L57 68Z','#684d80')+
  path('M62 54Q56 45 62 37Q69 31 80 35Q91 41 85 52Q77 62 62 54Z','#868fba')+
  path('M66 36Q64 22 56 23M78 35Q82 24 91 24',none,2)+
  dot(56,23,2.5,'#f9ef8b',1)+dot(91,24,2.5,'#f9ef8b',1)+
  dot(78,43,4,'#201d3f')+dot(79,42,1.5,'#fffbea')+path('M80 51L85 49',none,1.5)+
  path('M30 49L31 53L35 54L31 55L30 59L29 55L25 54L29 53Z','#fcffaf',0);
 // Crystalback: two overlapping tiers, with a visibly inset lower shell.
 const crystalBeast=
  path('M12 67L4 58L8 48L21 52L32 48L48 41L74 48L87 59L95 69L86 77L76 79L71 91H58L55 81L40 80L34 91H21L19 78Z','#494875')+
  path('M23 70L30 78L26 87H20L17 75ZM70 76L66 87H59L55 79Z','#7f79a2',0)+
  path('M12 61L20 39L37 44L48 31L66 42L78 40L84 60L73 73L47 78L24 74Z','#3b82a0')+
  path('M16 62L29 54L41 64L56 60L68 55L77 61L70 70L47 75L24 71Z','#7cbbb9',0)+
  path('M29 55L25 71M41 64L47 75M57 59L60 72M70 54L71 69',none,1.8)+
  path('M15 53L15 37L25 23L36 30L43 12L57 7L65 28L76 18L86 32L80 52L66 60L43 64L28 61Z','#7999e2')+
  path('M18 48L25 27L26 55ZM33 56L45 17L56 11L51 37L64 54ZM67 51L76 23L81 32Z','#c9faf1',0)+
  path('M15 37L26 42L28 61M43 12L50 36L43 64M50 36L65 28L66 60M76 18L76 40L86 32M76 40L80 52',none,1.5)+
  path('M64 71Q72 55 85 58L94 65L96 72L90 77L74 78Z','#a29dc8')+
  path('M78 65L89 65L85 72L79 71Z','#242042',1.5)+dot(85,67,1.6,'#ecfdc9')+
  path('M89 73L92 73',none,1.5);
 // Queen: armillary halo, eight-point crown and a constellation train.
 const queen=
  `<g transform="rotate(-16 52 44)">
   <ellipse cx="52" cy="44" rx="46" ry="16" fill="none" stroke="#a88bf9" stroke-width="4"/>
   <ellipse cx="52" cy="44" rx="46" ry="16" fill="none" stroke="#f5d7ff" stroke-width="1.2"/>
   <ellipse cx="52" cy="44" rx="29" ry="31" fill="none" stroke="#a88bf9" stroke-width="1.4" stroke-dasharray="1.5 3"/>
  </g>`+
  dot(13,57,4,'#b0eeff',1.3)+dot(88,28,5,'#ffc3ed',1.5)+
  path('M45 44Q26 47 21 63L9 78L23 77L19 87L39 81L46 94L54 85L64 94L69 82L88 86L82 76L96 77L84 63Q75 46 58 44Z','#594897')+
  path('M45 47L35 55L20 75L34 71L30 79L45 75L51 88L54 78L62 87L63 74L78 79L75 72L86 75L66 50Z','#8268c2',0)+
  path('M35 55L39 67L28 73M66 54L67 64L77 71M53 62L59 71L55 79',none,1.5)+
  dot(35,55,2,'#ffe4ff')+dot(39,67,2.2,'#dcf9ff')+dot(67,64,2.1,'#dcf9ff')+dot(77,71,1.8,'#ffe4ff')+
  path('M36 30Q38 19 52 19Q70 19 70 33L65 47L55 52L46 49L38 42Z','#d0b3e7')+
  path('M38 33L49 36L50 40L44 43L39 39ZM55 36L66 32L65 40L60 43L54 40Z','#392455',1.3)+
  dot(46,38,1.7,'#c4eeff')+dot(60,38,1.7,'#c4eeff')+path('M50 45L56 45',none,1.5)+
  path('M35 32L24 18L38 21L39 12L47 16L52 3L58 16L66 12L67 21L81 18L70 32Q53 26 35 32Z','#f3bdea')+
  path('M52 12L58 22L52 28L46 22Z','#7064c9',1.5)+dot(52,21,2.5,'#e3f9ff')+
  path('M44 59L53 51L62 59L53 69Z','#b5e9ff',2)+dot(53,59,2.7,'#ffeffe')+
  `<path d="M10 54Q40 69 90 38" fill="none" stroke="#efd7ff" stroke-width="1.5" opacity=".85"/>`;
 return [moth,crystalBeast,queen];
})();
// Evolution silhouettes read first; large eyes and flat color accents survive board scale.
const moonbudEvolutions=(()=>{
 const face=(x,y,gap,blush)=>eyes(x,y,gap)+dot(x-8,y+7,3.5,blush)+dot(x+gap+8,y+7,3.5,blush);

 // 雙鈴引路：彎枝上掛著小鈴，主花像一盞垂下的提燈。
 const twinBell=
  path('M51 86Q20 90 10 65Q36 62 50 77Q63 59 86 65Q81 87 51 86Z','#61ca8a')+
  path('M49 81Q36 61 30 40Q24 19 35 12Q53 2 69 19L62 27Q50 14 41 23Q34 31 45 53L58 80Z','#78d79a')+
  path('M32 28Q23 30 19 39L24 44Q28 36 35 35Z','#69c993')+
  path('M17 38Q25 35 30 45L34 51L27 52L24 58L18 54L11 56L13 47Q13 42 17 38Z','#ffe093')+
  path('M56 25Q67 19 76 27Q84 35 83 46L92 56L82 58L78 66L68 62L58 68L51 61L42 63L46 50Q45 33 56 25Z','#ffb756')+
  path('M55 31Q69 22 77 35L79 47Q68 56 50 51Q47 40 55 31Z','#ffe99d',0)+
  face(56,45,17,'#ffa877');

 // 月冠鈴姬：王冠形三鐘與長葉披風，主鐘抬高、兩側下垂。
 const moonBell=
  path('M43 52Q28 55 22 71L7 79Q21 88 40 80L49 91L59 80Q80 89 93 79L79 70Q70 53 58 52Z','#36a782')+
  path('M21 79Q37 62 47 61L48 83Q35 76 21 79ZM55 62Q67 64 80 79Q68 76 56 83Z','#94e4a4',0)+
  path('M46 58Q19 46 11 37Q18 21 36 29L50 41L62 29Q80 21 89 37Q81 46 56 58Z','#66cc8d')+
  path('M16 35Q28 31 32 43L36 55L28 53L22 60L16 54L8 55L11 43Q12 38 16 35Z','#ffc173')+
  path('M68 43Q72 31 84 35Q88 38 89 43L92 55L84 54L78 60L72 53L64 55Z','#ffc173')+
  path('M36 25Q30 19 28 11Q42 12 47 19L50 5L57 19Q65 10 74 11Q70 24 63 29Z','#91e6a3')+
  path('M35 32Q37 20 50 20Q65 20 68 32Q71 39 71 50L79 61L66 62L60 69L50 63L40 69L34 62L21 61L29 50Q30 39 35 32Z','#ffb759')+
  path('M39 31Q50 24 61 31Q66 39 66 51Q50 59 34 51Q34 39 39 31Z','#fff1a6',0)+
  face(40,45,20,'#ffa275');

 // 旋雪風車：三枚水滴晶翼向同方向旋轉，中間留一張大臉。
 const blade=path('M48 46Q15 41 15 15L30 22L40 7Q62 10 66 27Q68 40 48 46Z','#777ded')+
  path('M43 35Q32 33 24 22L32 27L42 13Q57 18 57 28Z','#c7f5ff',0);
 const snowWheel=[0,120,240].map(a=>'<g transform="rotate('+a+' 50 48)">'+blade+'</g>').join('')+
  path('M27 49Q28 32 50 31Q71 31 73 49Q75 69 51 73Q27 70 27 49Z','#9eeaff')+
  path('M34 45Q36 37 49 36Q63 36 67 45Q57 42 50 44Q43 42 34 45Z','#edffff',0)+
  face(41,51,18,'#809be3');

 // 極光雪冠：六支分岔的大冰晶，包住圓潤雪精。
 const arm=path('M45 34L44 23L34 17L36 9L43 13L50 4L57 13L64 9L66 17L56 23L55 34Z','#9499f2',2.5)+
  path('M50 10L54 17L51 30L46 21Z','#e1ffff',0);
 const auroraCrown=[0,60,120,180,240,300].map(a=>'<g transform="rotate('+a+' 50 48)">'+arm+'</g>').join('')+
  path('M24 47Q24 29 40 27L50 18L60 27Q76 29 76 47Q77 65 65 72L50 80L35 72Q23 65 24 47Z','#69cbe9')+
  path('M29 47Q29 36 43 32L50 25L57 32Q71 36 71 47L66 63L50 71L34 63Z','#b6f5ff',0)+
  path('M44 35L50 28L56 35L50 42Z','#fcffff',0)+face(39,49,22,'#8fa5ee');

 // 苔盾莓將：方肩、左右岩拳和小石靴，低重心像一面盾。
 const mossGuard=
  path('M24 72L13 78L15 89L35 91L43 80H57L65 91L85 89L87 78L76 72Z','#9a536d')+
  path('M15 44L5 49L3 71L13 80L31 76H69L87 80L97 71L95 49L85 44Z','#c6797e')+
  path('M24 33L35 24L64 23L78 34L85 60L76 78L50 86L24 78L15 60Z','#bd6e77')+
  path('M21 58L30 39L71 39L79 58L71 73L50 80L29 73Z','#f09b88',0)+
  path('M15 47L21 27L36 22L47 8L58 19L77 21L86 42L76 50L61 45L50 52L36 45L25 51Z','#b3d979')+
  path('M47 26Q34 23 30 12Q43 10 49 20Q56 9 69 12Q66 23 55 27Z','#6bc891')+
  face(38,62,24,'#ffc49a')+path('M33 54L42 57M58 57L67 54',none,2.4);

 // 山莓岩龜：低伏的龜身托著山形背甲，山巔結出一顆大莓果。
 const berryTortoise=
  path('M9 67L3 60L7 53L24 62L65 67L78 62L91 65L96 74L91 83L78 84L74 91L60 91L56 84L35 84L30 91L16 90L16 82Z','#a85f70')+
  path('M8 69L14 53L26 47L31 35L40 30L49 21L63 32L74 53L80 68L63 79L32 81L15 76Z','#8b5369')+
  path('M14 63L24 53L40 55L51 45L70 51L77 65L63 74L33 76L18 72Z','#dd8681',0)+
  path('M12 62L20 48L30 43L35 32L49 22L65 32L71 45L79 53L66 59L55 53L45 62L34 56L24 62Z','#a9d775')+
  path('M38 26Q32 21 37 14Q44 7 50 13Q58 7 63 14Q68 22 59 28L49 32Z','#f47686')+
  path('M48 17Q39 14 39 6Q48 6 51 12Q55 5 63 7Q62 14 54 17Z','#61c88f',2)+
  dot(42,19,2.2,'#ffe6a5')+
  path('M62 69Q64 56 77 56Q90 55 95 67L96 76Q92 85 78 84Q64 84 62 76Z','#f1a28a')+
  eyes(74,70,13)+dot(67,76,3,'#ffc395');
 return [[twinBell,moonBell],[snowWheel,auroraCrown],[mossGuard,berryTortoise]];
})();
function art(type,lv=1){
 if(type>=15)return rootArt(type,lv);
 if(type===13)return tideArt();
 if(type===14)return boatArt();
 const extra=moonbudExtraArt[type-10];
 const evolution=(lv===2||lv===3)?moonbudEvolutions[type]?.[lv-2]:undefined;
 const shape=evolution??extra??(type===9?eclipseKing:([flower,frost,block,star,spade,lamp][type]??undead(type-6)));
 const tag=extra?' data-moonbud-art="'+type+'"':'';
 const shadow=type===10?'<ellipse stroke="none" fill="#11152e38" cx="52" cy="89" rx="24" ry="5"/>':'<ellipse stroke="none" fill="#11152e55" cx="50" cy="87" rx="37" ry="8"/>';
 return '<svg aria-hidden="true" viewBox="0 0 100 100" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round"'+tag+'>'+shadow+shape+'</svg>';
}

const paper=(x,y,s,shape)=>`<g transform="translate(${x} ${y}) scale(${s})">${shape}</g>`;
const spark=(x,y,r,c)=>paper(x,y,r,path('M0 -1L.23 -.23L1 0L.23 .23L0 1L-.23 .23L-1 0L-.23 -.23Z',c,0));
const fir=(x,y,s,body,cap)=>paper(x,y,s,
 path('M-4 3H4V-11H-4Z',body,0)+path('M0 -73L-19 -41H-11L-29 -19H-18L-37 0H37L18 -19H29L11 -41H19Z',body,0)+
 (cap?path('M0 -73L-17 -44L-5 -48L5 -45L17 -44ZM-13 -33L-26 -21L-9 -24L1 -21L12 -25L26 -21L14 -34L16 -26L1 -29L-11 -28Z',cap,0):''));
const cottage=(x,y,s,wall,roof)=>paper(x,y,s,
 path('M23 -63H38V-35H23Z',wall,0)+path('M-40 -35L-38 0H40L38 -35L0 -66Z',wall,0)+
 path('M-51 -31L-32 -44L0 -73L32 -44L51 -31L35 -31L0 -61L-35 -31Z',roof,0)+
 path('M-11 0V-21Q0 -32 11 -21V0Z','#36263f',0)+dot(5,-12,1.5,'#f9cb7b')+
 dot(0,-45,7,'#e79e65')+dot(0,-45,4,'#ffe8ae')+
 [-26,25].map(w=>paper(w,-20,1,`<rect x="-8" y="-10" width="16" height="20" rx="4" fill="#ffc47c"/>`+
 path('M-5 -6H4V6H-5Z','#ffedbb',0)+path('M-1 -8H1V8H-1ZM-7 -1H7V1H-7Z','#986080',0))).join(''));
const village=()=>
 path('M0 97Q99 35 221 73T424 83Q598 25 740 71T1000 86V140H0Z','#8a668d',0)+
 path('M0 121Q143 62 294 102T535 104Q706 59 800 96T1000 99V140H0Z','#5a5076',0)+
 [[5,127,1.03],[49,123,.73],[332,125,.57],[449,124,.76],[777,120,.58],[965,121,1.06],[998,118,.74]].map(([x,y,s])=>fir(x,y,s,'#4e496c')).join('')+
 cottage(121,125,.72,'#a7738e','#4d365f')+cottage(218,122,1.12,'#b4818f','#63416b')+cottage(306,130,.63,'#9c6683','#493754')+
 cottage(865,126,.88,'#94738e','#4c3c67')+
 path('M0 129Q125 113 190 128T408 128Q509 113 612 125T835 127Q931 111 1000 123V140H0Z','#384961',0)+
 path('M226 122Q258 132 339 134L383 140H305Q263 134 222 123Z','#c196a1',0)+
 [[72,129],[350,129],[810,129],[926,126]].map(([x,y])=>paper(x,y,1,path('M-1 2H1V-13H-1Z','#43364d',0)+dot(0,-14,3.5,'#ffbd7e')+dot(0,-14,1.8,'#fff2ba'))).join('');
const frostValley=()=>
 path('M0 104L86 48L119 72L219 11L312 79L362 55L444 96L516 67L565 84L649 51L685 71L790 15L878 77L923 42L1000 95V140H0Z','#6177a9',0)+
 path('M140 58L219 11L283 59L240 43L229 50L210 33L194 49L179 46ZM727 49L790 15L843 53L814 45L801 50L779 34L765 45L753 42ZM894 63L923 42L957 65L931 57L920 60L914 55Z','#cfecf2',0)+
 path('M0 94Q155 61 297 104L413 125L431 140H0ZM1000 91Q840 65 738 99L630 123L598 140H1000Z','#6586a9',0)+
 path('M0 104Q133 78 272 108L408 129L415 140H0ZM1000 103Q845 82 733 110L640 129L630 140H1000Z','#aac7da',0)+
 path('M422 140Q488 123 575 113L608 114Q522 126 511 140Z','#81bfda',0)+
 [[42,117,1.03],[105,112,.64],[284,127,.58],[807,124,.8],[922,116,1.04],[980,123,.66]].map(([x,y,s])=>fir(x,y,s,'#365877','#c9edf1')).join('')+
 path('M296 113Q495 22 702 115L696 129Q495 42 303 129Z','#465b85',0)+
 path('M296 113Q495 22 702 115L697 119Q493 35 297 118Z','#e0f9f7',0)+
 Array.from({length:11},(_,i)=>{const x=309+i*37,y=73+41*((x-495)/195)**2;return paper(x,y,1,path('M-2 0H2V-15H-2ZM-4 -16H4V-13H-4Z','#a3d6e5',0));}).join('')+
 `<path d="M308 96Q493 11 679 95" fill="none" stroke="#eefcff" stroke-width="2" opacity=".8"/>`+
 path('M0 132Q175 119 300 131L372 140H0ZM1000 132Q824 118 716 133L676 140H1000Z','#7cacc6',0);
const tower=(x,y,h,w,c)=>`<g transform="translate(${x} ${y-h}) scale(${w/50} 1)">`+
 path(`M-18 ${h}V4H-24V-9H-15V-4H-7V-9H3V-4H12V-9H22V4H17V${h}Z`,c,0)+
 path('M-3 20V12Q0 5 3 12V20Z','#f8937a',0)+'</g>';
const peak=()=>
 path('M0 95L85 51L117 63L177 28L217 59L265 54L326 95L406 56L459 63L518 40L585 79L645 47L692 67L795 38L824 51L896 28L940 66L1000 50V140H0Z','#733e60',0)+
 path('M0 124L116 95L185 109L281 85L375 113L434 99L499 105L565 76L672 78L718 67L773 91L853 91L926 120L1000 108V140H0Z','#432a4c',0)+
 path('M557 83L585 66V52L617 51V60H640V39H660V47H679V44H709V51H728V62H749L779 93Z','#35223f',0)+
 tower(571,87,41,57,'#35223f')+tower(631,75,53,51,'#32213e')+
 tower(681,77,65,66,'#2e1e38')+tower(727,78,48,45,'#33213c')+tower(767,96,35,51,'#37223e')+
 path('M660 81V62Q670 44 680 62V81Z','#150f25',0)+path('M669 58H671V78H669ZM666 66H674V68H666Z','#c8515c',0)+
 path('M680 10H683V-1H680ZM683 0Q696 5 705 1L700 9L683 7Z','#dc6a73',0)+
 path('M0 129L112 117L169 122L270 104L312 112L341 108L428 130L514 112L584 119L645 96L683 83L744 100L774 104L819 129L881 120L1000 131V140H0Z','#2f2343',0)+
 path('M675 85L657 101L693 104L665 117L707 115L647 140H615L685 119L643 121L677 108L642 104Z','#925064',0)+
 path('M27 138L46 101L55 108L60 97L65 99L59 118L76 111L78 116L58 129L59 140ZM944 140L950 114L942 109L944 103L955 108L963 87L968 93L964 113L981 109L978 116L965 122L974 140Z','#231a34',0);
const moonbudExtraScenery=(()=>{
 const trace=(d,stroke,sw,opacity=1)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" opacity="${opacity}"/>`;
 const reeds=(x,y,s)=>paper(x,y,s,
  trace('M0 0Q-9 -18 -12 -42M1 0Q9 -22 19 -40M-1 0Q0 -33 4 -54','#1f514e',2.8)+
  path('M0 1Q-17 -16 -23 -14Q-18 -4 0 3Q16 -12 23 -9Q16 -1 1 4Z','#409274',0)+
  path('M-14 -51Q-10 -55 -8 -50L-7 -41Q-11 -37 -14 -41ZM17 -48Q22 -51 24 -46L21 -37Q17 -35 15 -39ZM2 -63Q6 -66 9 -61L7 -51Q4 -48 1 -52Z','#4e9a79',0));
 const pad=(x,y,s)=>paper(x,y,s,
  path('M-21 1Q-23 -6 -8 -10Q8 -15 20 -8L5 -2L24 -2Q23 8 3 10Q-15 12 -21 1Z','#3f997a',0)+
  trace('M-16 3Q-6 8 12 4','#8fc995',1.5,.8));
 const swamp=()=>
  path('M0 75Q76 34 153 69Q251 27 327 71Q448 43 502 77Q580 34 643 71Q740 36 814 67Q925 28 1000 66V140H0Z','#376766',0)+
  path('M0 102Q104 73 209 89T383 86T590 93T778 91Q888 59 1000 85V140H0Z','#448681',0)+
  path('M0 110Q180 84 319 101T610 103T1000 100V140H0Z','#367b79',0)+
  trace('M81 106Q190 92 349 107T669 104M295 121Q507 132 710 113M642 125Q757 113 912 125M453 107Q569 110 683 100','#96d8b5',2.4,.67)+
  path('M0 118Q82 103 154 112Q209 118 279 113Q251 124 161 126Q134 130 193 140H0ZM1000 108Q901 107 877 117Q855 126 745 133L711 140H1000Z','#245454',0)+
  path('M0 118Q40 112 81 113L108 119L188 118Q98 129 0 128ZM1000 111Q917 112 877 130Q853 132 815 134L876 135Q913 121 1000 120Z','#3d846b',0)+
  [[47,125,.88],[114,120,.56],[175,115,.46],[800,134,.64],[912,124,.88],[956,119,.53],[992,132,1.13]].map(a=>reeds(...a)).join('')+
  [[182,133,.74],[315,122,.8],[425,133,1.1],[468,119,.59],[589,126,.8],[671,119,.58],[738,129,.85]].map(a=>pad(...a)).join('')+
  [[137,85],[248,102],[305,77],[418,93],[589,86],[784,98],[851,80],[923,90]].map(([x,y],i)=>dot(x,y,6+i%3,'#d8f48c43')+dot(x,y,2.1,'#f5ffaf')+dot(x+10,y+5,1.25,'#caffb0')).join('');
 const autumnTree=(x,y,s,foliage)=>paper(x,y,s,
  path('M-3 0L-1 -21L-14 -32L-12 -37L1 -27L9 -50L14 -48L7 -24L14 -29L18 -25L5 -14L4 0Z','#62404e',0)+
  path('M-30 -37Q-20 -46 -12 -44Q-10 -63 8 -54Q16 -67 34 -54Q42 -47 33 -41Q54 -38 44 -32Q33 -23 17 -28Q3 -19 -2 -29Q-26 -25 -30 -37Z',foliage,0)+
  trace('M-24 -37Q-10 -43 -3 -40M13 -50Q24 -53 33 -47M20 -34Q30 -36 39 -34','#ffe0a3',1.7,.63));
 const leaf=(x,y,s,c)=>paper(x,y,s,path('M-6 -1Q-2 -6 7 -2Q5 3 -5 2L-8 4Z',c,0));
 const amberRidge=()=>
  path('M0 83L68 53L116 48L153 34L217 33L266 55L334 61L411 91L490 86L543 67L596 62L644 42L712 45L749 37L836 53L909 29L970 28L1000 39V140H0Z','#b97364',0)+
  path('M0 100L59 83L139 80L167 64L235 63L297 77L347 81L385 107L459 113L519 102L545 91L607 83L671 68L743 70L773 84L835 74L871 57L934 52L1000 63V140H0Z','#ce8e5b',0)+
  path('M0 114L63 110L111 96L198 89L271 99L293 108L326 110L373 140H0ZM1000 82L926 86L871 100L800 102L750 93L684 97L661 112L624 120L602 140H1000Z','#925750',0)+
  path('M0 119L63 114L111 101L198 94L271 104L289 114L321 115L346 136L301 125L270 122L245 112L121 108L85 119L0 128ZM1000 85L925 91L875 105L800 109L750 98L685 102L666 117L632 126L647 133L676 122L695 110L746 106L798 115L901 109L937 99L1000 97Z','#e9aa67',0)+
  [[55,112,.69,'#d78259'],[147,96,.85,'#e6a558'],[229,96,.64,'#f1b761'],[283,109,.64,'#c96959'],[736,98,.7,'#e8ae5e'],[855,106,.62,'#d97c57'],[931,92,.84,'#f5b766'],[986,90,.73,'#d98055']].map(a=>autumnTree(...a)).join('')+
  path('M0 131L107 124L206 118L264 120L318 128L368 140H0ZM1000 111L929 116L861 122L781 124L703 118L638 129L610 140H1000Z','#6e4549',0)+
  trace('M17 83Q165 43 340 75T609 66Q697 48 793 53Q818 55 822 50Q826 42 809 42M281 106Q361 92 460 101T695 87Q781 67 944 72M353 133Q466 119 551 123T728 105','#fff0ad',2,.75)+
  [[126,56,.72],[250,65,.75],[304,111,.84],[367,86,1],[421,104,.72],[517,95,.6],[592,102,.88],[650,86,.95],[750,52,.7],[796,72,.92],[892,63,.7],[955,71,.68]].map(([x,y,s],i)=>leaf(x,y,s,i%2?'#ffe3a0':'#ef9a63')).join('');
 const spire=(x,y,s,c)=>paper(x,y,s,
  path('M-16 0V-38L-11 -43L0 -71L11 -43L16 -38V0Z',c,0)+
  path('M-16 -38L0 -44L16 -38L0 -50ZM0 -68L4 -54L0 -50L-4 -54Z','#b2a0e1',0)+
  path('M-5 -17V-29L0 -35L5 -29V-17Z','#937ad0',0)+
  path('M-2 -19V-28L0 -31L2 -28V-19Z','#f4d3ff',0)+
  trace('M-11 -9H11','#a483dc',1.7));
 const starCity=()=>
  path('M0 94L56 77L94 79L125 64L174 78L244 70L299 79L353 66L413 83L470 79L509 58L580 75L632 69L678 83L736 67L791 80L851 60L904 78L969 67L1000 72V140H0Z','#56538b',0)+
  trace('M94 34L167 46L220 23L276 50M762 27L811 42L886 25L940 42','#cbb6ff',1.3,.59)+
  [[94,34,3],[167,46,2.6],[220,23,4.2],[276,50,2.7],[762,27,3.8],[811,42,2.5],[886,25,3.3],[940,42,2.3]].map(([x,y,r])=>spark(x,y,r,'#ead7ff')).join('')+
  path('M233 107L338 82L412 79L440 66H578L601 78L669 82L763 107L713 119L605 123L546 137H459L404 123L290 119Z','#474079',0)+
  trace('M246 107L347 89L405 87M595 87L674 89L751 107M284 114L425 119L463 128H542L587 119L718 114','#af96eb',2,.7)+
  path('M405 86V64L441 55V48H468V34L501 16L535 34V49H564V55L599 65V86L541 96H457Z','#4d4183',0)+
  [[363,90,.69,'#4b447d'],[405,83,.85,'#564990'],[454,91,.74,'#6853a1'],[549,91,.74,'#6853a1'],[599,84,.85,'#564990'],[644,90,.69,'#4b447d'],[501,89,1.16,'#5e4b97']].map(a=>spire(...a)).join('')+
  `<ellipse cx="501" cy="57" rx="112" ry="16" transform="rotate(-7 501 57)" fill="none" stroke="#bc9af9" stroke-width="3" opacity=".65"/>`+
  trace('M391 66Q448 80 604 48','#f8d6ff',2,.85)+spark(501,44,7,'#ffeaff')+dot(594,45,3.5,'#b9f3ff')+
  path('M480 100V86Q501 64 523 86V100Z','#2d2759',0)+
  trace('M489 96V88Q501 74 514 88V96M502 79V97','#ebbbff',1.5,.8)+
  path('M0 127L98 102L177 105L223 97L266 106L317 128L348 140H0ZM1000 122L925 105L880 111L823 95L779 108L727 131L698 140H1000Z','#342e61',0)+
  trace('M32 130L98 114L179 117L224 109L275 122M968 124L922 115L879 118L823 107L789 117','#9981d2',2,.58)+
  [[99,111,.53,'#4b447c'],[212,111,.44,'#574788'],[781,118,.44,'#544581'],[915,116,.57,'#4b437c']].map(a=>spire(...a)).join('')+
  path('M465 140L495 120H507L539 140Z','#7660a1',0)+trace('M498 126H505M488 132H515M478 138H525','#c7aafd',1.5,.76);
 return [swamp,amberRidge,starCity];
})();
function scenery(level){
 const n=Number(level);
 const scene=Number.isInteger(n)&&n>=1&&n<=6?n-1:0;
 const forest=$('forest');
 if(!forest)return;
 let seed=378+scene*719;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const color=['#ffdfae','#def8ff','#ffad8c','#daffb4','#ffe4ae','#e6c6ff'][scene];
 let html='';
 for(let i=0;i<55;i++)html+=dot(rand()*1000,rand()*132,rand()*1.5+.55,color+(i%3?'80':'c0'));
 for(let i of [57,154,366,456,606,849,946])html+=spark(i,12+rand()*38,3+rand()*4,color);
 html+=(scene<3?[village,frostValley,peak][scene]:moonbudExtraScenery[scene-3])();
 for(let i=0;i<24;i++){
  const x=rand()*1000,y=46+rand()*85;
  if(i%6===0)html+=spark(x,y,2.3+rand()*2.4,color+'a0');
  else html+=dot(x,y,.8+rand()*1.1,color+'80');
 }
 forest.innerHTML='<svg aria-hidden="true" focusable="false" viewBox="0 0 1000 140" preserveAspectRatio="none">'+html+'</svg>';
}

function rootArt(t,l){
 const bean=t===19,heart=t===18;
 const color=bean?['','#b6ee67','#80f2cb','#ffdc70'][l]:['#ffcd58','#69bc88','#ce8851','#fb7bac'][t-15];
 const crown=path('M21 34L13 9L36 20L50 3L64 20L87 9L79 34Z','#ffcf66');
 return '<svg viewBox="0 0 100 100" stroke="#241b3f" stroke-linejoin="round" stroke-width="4">'+
 path('M50 84Q10 101 6 63Q27 59 50 79Q73 59 94 63Q90 101 50 84','#419e72')+
 (bean?path('M48 82L50 50M38 26Q9 19 20 5Q41 5 38 26','#73d367'):path('M24 53L3 25L37 34L66 33L97 25L76 53','#50856d'))+
 (t===17||bean&&l===3?crown:'')+
 path(heart?'M50 91Q-18 38 20 18Q38 10 50 30Q62 10 80 18Q118 38 50 91':bean?'M11 55Q13 18 62 27L90 17Q94 66 55 73Q13 79 11 55':'M10 59L21 31L49 23L79 31L90 59L75 80H25Z',color,4)+
 dot(35,49,5,ink)+dot(65,49,5,ink)+path(bean?'M42 55Q49 65 58 55':'M25 37L43 43M75 37L57 43M41 63Q49 54 59 63',none)+
 (heart||t===15?path('M50 6L61 19L50 32L39 19Z','#fff9b4'):'')+'</svg>';
}
