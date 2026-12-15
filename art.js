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
function art(type){
 const shape=[flower,frost,block,star,spade,lamp][type]??undead(type-6);
 return '<svg aria-hidden="true" viewBox="0 0 100 100" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round"><ellipse stroke="none" fill="#11152e55" cx="50" cy="87" rx="37" ry="8"/>'+shape+'</svg>';
}
function scenery(){
 let seed=378,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 let html='';
 for(let i=0;i<89;i++)html+=dot(rand()*1000,rand()*138,rand()*1.5+.5,'#ffeab6aa');
 for(let i of [405,613,852,945,134,259])html+='<path transform="translate('+i+' '+(20+rand()*85)+')" d="M0 -7L2 -1L6 0L2 1L0 7L-2 1L-6 0L-2 -1Z" fill="#fff6c8"/>';
 for(let j=0;j<3;j++){
 let c=['#755387','#49396d','#282748'][j];
 for(let i=-15;i<1050;i+=20+rand()*30){
 const y=128+j*17-rand()*34-25*Math.cos(i*.012);
 html+=path('M'+i+' '+y+'l-18 27h8l-24 24h10l-30 39h108l-31 -39h10l-23 -24h8Z',c,0);
 }}
 $('forest').innerHTML='<svg viewBox="0 0 1000 265" preserveAspectRatio="none">'+html+'</svg>';
}
scenery();