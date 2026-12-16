'use strict';

function showUpgrade(i){
 const p=plants[i];
 if(!p||modal.open)return;
 const {type,lv}=p,nextLv=Math.min(lv+1,3),maxed=lv===3;
 const held=game.money,fee=maxed?0:upgradeCost(p),gap=Math.max(0,fee-held);
 const name=cards[type][0],every=critEvery[type];
 const tile=plots[i],sprite=sprites.get(p),scrollX=window.scrollX,scrollY=window.scrollY;
 const preview=(l,label)=>'<div class="mu-form"><span class="mu-art" aria-hidden="true">'+art(type===5?19:type,l)+'</span><span><small>'+label+' · Lv. '+l+'</small><b>'+forms[type][l-1]+'</b></span></div>';
 const compare=(a,b)=>maxed||a===b?b:a+' → '+b;
 const stat=(label,value)=>'<div><span>'+label+'</span><strong>'+value+'</strong></div>';
 const hp=Math.ceil(p.hp);
 const hpText=maxed?hp+' / '+p.max:(hp===p.max?hp:hp+' / '+p.max)+' → '+health(type,nextLv);
 const cost=maxed?'已達最高等級':gap?'還差 <b>'+gap+' 月露</b>':'升級後剩 <b>'+(held-fee)+' 月露</b>';
 const crit=every?'再 '+(every-p.fired%every)+' 發必暴擊':'岩莓不攻擊';
 const copy='<div class="mu-upgrade">'+
  '<div class="mu-forms'+(maxed?' mu-max':'')+'">'+preview(lv,'目前')+
   (maxed?'':'<span class="mu-arrow" aria-hidden="true">→</span>'+preview(nextLv,'升級後'))+'</div>'+
  '<div class="mu-stats">'+stat('攻擊',every?compare(damage(type,lv),damage(type,nextLv)):'—')+stat('耐久',hpText)+stat(every?'暴擊':'減傷',every?crit:compare(armor(type,lv)+'%',armor(type,nextLv)+'%'))+'</div>'+
  '<div class="mu-cost"><span>持有 <b>'+held+'</b> 月露'+(maxed?'':'　·　需 <b>'+fee+'</b> 月露')+'</span><span>'+cost+'</span></div>'+
  '<details class="mu-details"><summary>植物圖鑑細節</summary><div><b>'+roles[type]+'</b>'+plantStats(type,[1,2,3])+'<p>'+tactics[type]+'</p></div></details>'+
 '</div>';
 const actions=[['返回戰場',null]];
 if(!maxed)actions.push(['升級並回滿耐久 · '+fee+' 月露',()=>{
  if(game.act(5,i)){
   render(true);say(name+' 已升至 Lv.'+p.lv+'，耐久回滿！');
  }
 }]);
 tile?.classList.add('mu-selected');
 sprite?.classList.add('mu-selected');
 const measure=()=>modal.style.setProperty('--field-bottom',$('field').getBoundingClientRect().bottom+'px');
 measure();
 window.addEventListener('resize',measure);
 dialog(rows[p.r]+'排 · '+name,copy,type,actions);
 const title=$('title');
 const pauseTag=document.createElement('span');
 pauseTag.className='mu-pause';pauseTag.textContent='Ⅱ　戰鬥已暫停';
 title.append(pauseTag);
 $('stamp').replaceChildren();
 const primary=$('choices').querySelector('.primary');
 if(gap)primary.disabled=true;
 $('choices').firstElementChild.focus({preventScroll:true});
 modal.addEventListener('close',()=>{
  window.removeEventListener('resize',measure);
  modal.style.removeProperty('--field-bottom');
  tile?.classList.remove('mu-selected');
  sprite?.classList.remove('mu-selected');
  pauseTag.remove();
  // The shared dialog owns the game pause state and Escape handling.
  if(!modal.open)window.scrollTo({left:scrollX,top:scrollY,behavior:'instant'});
 },{once:true});
}
