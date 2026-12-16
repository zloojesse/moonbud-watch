'use strict';
// One bit per wave. A letter is a keepsake, not a second failure condition.
const seaPost=[
 ['阿沫的第一封信','我把信折成了小船。娘說紙會泡爛，我把外面塗了兩層蠟。','港口有三條水路。看見金燈的那條，就是我們要走的路。','你那邊的鈴蘭也會響嗎？我在船底聽見叮的一聲。'],
 ['舵手的潮汐表','今夜的潮水倒著走。出港的船，又回到原來那根繫纜柱。','我數到第三次浪頭，才發現有東西在海底推船。','舊燈塔下面有一口鐘。潮退的時候，去聽聽。'],
 ['鐘匠的拓印','鐘上的字已經磨平了，只剩下一排小小的手印。','我父親鑄鐘那年，家家戶戶都拿來一件舊銅器。','原來鐘響的時候，每個人都能聽見自己家裡的聲音。'],
 ['守燈人的手記','燈蛾每天黃昏來，一隻接一隻，停在塔窗外面。','我點亮塔頂那一刻，海底睜開了一雙眼。從那天起，我就把燈芯收了起來。','你問我怕不怕黑。怕啊。但我更怕有人朝著我的燈來，卻沒能靠岸。'],
 ['一張修船單','補帆兩幅、換桅一根。還有十八盞小燈，請用琥珀把它們封好。','守燈人說，一盞大燈太亮。我問，那很多盞小燈呢？','先把燈分給船上的孩子。他們比我們更知道，怎麼把光傳下去。'],
 ['寄回月芽村','守夜人，我是阿沫。我把第一盞燈舉高，對面的船也跟著亮了。','岸上有人數了六遍，總說少了一盞。其實他站得太近了。','等你回到山上，往海的方向看。那道會移動的光，就是我們。']
];
const lettersInMemory={};
const mailMask=i=>(Number(readLocal('mail-'+i))|lettersInMemory[i])&7;
const letterCount=mask=>(mask&1)+((mask>>1)&1)+((mask>>2)&1);
function collectMail(){
 const kept=mailMask(level)|(7&~game.lostShips);
 lettersInMemory[level]=kept;remember('mail-'+level,kept);
}
function updateDock(n){
 const row=stage.ships?.[n],dock=$('dock');
 dock.hidden=row===undefined;
 actors.querySelectorAll('.lamp').forEach((lamp,j)=>{
  lamp.classList.toggle('carrier',j===row);
  lamp.innerHTML=j===row?boatArt():art(5);
 });
 if(dock.hidden)return;
 dock.style.top=row*100/3+'%';
 const lost=!!(game.lostShips&(1<<n));
 dock.classList.toggle('adrift',lost);
 actors.querySelector('.carrier')?.classList.toggle('adrift',lost);
 dock.setAttribute('aria-label',rows[row]+'排燈船'+(lost?'失守':'靠岸'));
}
function screenFilm(key,after){
 paused=true;document.body.classList.add('paused');
 playFilm(key,()=>{
  remember('seen-'+key,true);
  paused=false;document.body.classList.remove('paused');last=performance.now();after();
 });
}
function journalHome(){
 const list=[['opening','序幕','月芽村的三盞燈',0],['crossing','幕間','星環后的來信',6],['ending','終幕','海上的第七盞燈',12]];
 const total=seaPost.reduce((sum,_,j)=>sum+letterCount(mailMask(j+6)),0);
 dialog('守夜故事簿','<div class="films">'+list.map(([key,tag,title,min])=>
  '<button data-reel="'+key+'" '+(cleared()<min?'disabled':'')+'><span>'+tag+'</span><b>'+title+'</b><small>'+(cleared()<min?'過第 '+min+' 關':'▶ 重看')+'</small></button>').join('')+
  '</div><div class="letterhead">霧海郵局　·　'+total+' / 18 封</div><div class="postbox">'+seaPost.map((_,j)=>
  '<button data-port="'+(j+6)+'" '+(records[j+6]?'':'disabled')+'>'+levels[j+6].name+'<small>'+ (records[j+6]?'✉ '+letterCount(mailMask(j+6))+' / 3':'第 '+(j+7)+' 關')+'</small></button>').join('')+
  '</div><small>每波守住燈船那一排，通關收信。漏信可重玩補齊。</small>',14,[['返回遊戲',null]]);
 for(const el of document.querySelectorAll('[data-reel]'))el.onclick=()=>{resume();screenFilm(el.dataset.reel,journalHome)};
 for(const el of document.querySelectorAll('[data-port]'))el.onclick=()=>readLetters(+el.dataset.port,journalHome);
}
function readLetters(i,back){
 const [subject,...letters]=seaPost[i-6],mask=mailMask(i);
 dialog(subject,'<div class="paper">'+letters.map((note,n)=>'<small>第 '+(n+1)+' 波　·　'+rows[levels[i].ships[n]]+'排</small><p>'+((mask&(1<<n))?note:'信件落海了。重玩守住這排，就能補收。')+'</p>').join('')+'</div>',14,[['返回',back]]);
}
