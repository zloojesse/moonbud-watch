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
function art(type){
 const shape=type===9?eclipseKing:([flower,frost,block,star,spade,lamp][type]??undead(type-6));
 return '<svg aria-hidden="true" viewBox="0 0 100 100" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round"><ellipse stroke="none" fill="#11152e55" cx="50" cy="87" rx="37" ry="8"/>'+shape+'</svg>';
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
function scenery(level){
 const n=Number(level);
 const scene=n===2?1:n===3?2:0;
 const forest=$('forest');
 if(!forest)return;
 let seed=378+scene*719;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const color=['#ffdfae','#def8ff','#ffad8c'][scene];
 let html='';
 for(let i=0;i<55;i++)html+=dot(rand()*1000,rand()*132,rand()*1.5+.55,color+(i%3?'80':'c0'));
 for(let i of [57,154,366,456,606,849,946])html+=spark(i,12+rand()*38,3+rand()*4,color);
 html+=[village,frostValley,peak][scene]();
 for(let i=0;i<24;i++){
  const x=rand()*1000,y=46+rand()*85;
  if(i%6===0)html+=spark(x,y,2.3+rand()*2.4,color+'a0');
  else html+=dot(x,y,.8+rand()*1.1,color+'80');
 }
 forest.innerHTML='<svg aria-hidden="true" focusable="false" viewBox="0 0 1000 140" preserveAspectRatio="none">'+html+'</svg>';
}
