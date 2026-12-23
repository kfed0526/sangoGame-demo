(()=>{
  'use strict';
  const $=id=>document.getElementById('guide-'+id);
  const shell=document.getElementById('game-shell'),dialog=document.getElementById('guide');
  const suffix=window.sangoSaveSuffix||'',key='sango.guide.v1'+suffix;
  // Read before generals.js creates the first save for this profile.
  let start=false;
  try{
    start=localStorage.getItem(key)==='pending'||(!localStorage.getItem(key)&&!localStorage.getItem('sango.generals.v1'+suffix));
    if(start)localStorage.setItem(key,'pending');
  }catch{/* The guide remains available through Settings. */}
  const steps=[
    ['city','#city-collect','主公，先安頓新野','城中會持續產出糧草、銀兩與兵書，最多累積 8 小時。等有了收成，點「收取資源」就能入庫。','看主城'],
    ['summon','#summon-one','招募第一位武將','點「招募 1 次」會花費一枚招募令。建議先招一位武將助陣，這段引導不會扣除招募令。','去招募'],
    ['generals','#formation-title','排好出戰順序','在武將管理選擇已招募的武將，最多三位上陣。前陣倒下，下一位接替。還沒招到人也能先試用趙雲。','去布陣'],
    ['campaign','#campaign-grid .campaign-challenge','挑戰首場戰役','在第一章點「開始征戰」，擊退所有波次就能解鎖下一章。每次進場會回滿生命，波次之間則要留意血量。','看主線'],
    ['city','#reign-open','回朝批閱奏摺','每日有三份奏摺。聽過眾將進言再批示，明日便能在帝御實錄查看成效。想再聽一次，可到設定重看新手引導。','去早朝']
  ];
  let index=0,origin,frame;
  function route(hash){
    if(location.hash===hash)return;
    const oldURL=location.href;
    history.replaceState(history.state,'',hash||location.pathname+location.search);
    window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:location.href}));
  }
  function position(){
    if(!dialog.open)return;
    const target=document.querySelector(steps[index][1]),ring=$('ring');
    const panel=dialog.querySelector('article');
    ring.hidden=!target?.getClientRects().length||panel.offsetHeight>innerHeight*.68;
    if(ring.hidden)return;
    const box=target.getBoundingClientRect();
    const space=panel.getBoundingClientRect().top;
    const height=Math.min(box.height,space*.45);
    const top=box.top+(box.height-height)/2;
    if(top<12||top+height>space-12)window.scrollBy({top:top+(height-space)/2,behavior:'instant'});
    const rect=target.getBoundingClientRect();
    const y=rect.top+(rect.height-height)/2;
    ring.hidden=y<0||y+height>space;
    Object.assign(ring.style,{top:y-4+'px',left:rect.left-4+'px',width:rect.width+8+'px',height:height+8+'px'});
  }
  function layout(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(position);
  }
  function show(i){
    index=i;
    const [page,,title,copy,action]=steps[i];
    route('#'+page);
    if(page==='city')document.getElementById('city-tab-main').click();
    $('step').textContent='諸葛亮 · 新手引導　'+(i+1)+' / '+steps.length;
    $('title').textContent=title;
    $('copy').textContent=copy;
    $('prev').disabled=i===0;
    $('go').textContent=action;
    $('next').textContent=i===steps.length-1?'完成':'下一步';
    $('next').focus({preventScroll:true});
    $('ring').hidden=true;
    layout();
  }
  function open(){
    if(dialog.open)return;
    origin={hash:location.hash,y:scrollY};
    dialog.showModal();
    show(0);
  }
  function finish(go=false){
    try{localStorage.setItem(key,'done');}catch{}
    dialog.close();
    if(go==='external')return;
    if(!go){
      route(origin.hash);
      requestAnimationFrame(()=>window.scrollTo(0,origin.y));
    }else{
      const target=document.querySelector(steps[index][1]);
      target?.scrollIntoView({block:'center',behavior:'instant'});
      if(index===steps.length-1)target?.click();
    }
  }
  $('replay').onclick=open;
  $('skip').onclick=()=>finish();
  $('prev').onclick=()=>show(index-1);
  $('next').onclick=()=>index===steps.length-1?finish():show(index+1);
  $('go').onclick=()=>finish(true);
  dialog.oncancel=e=>{e.preventDefault();finish();};
  window.addEventListener('resize',layout);
  window.addEventListener('hashchange',()=>{if(dialog.open&&location.hash!=='#'+steps[index][0])finish('external');});
  const model=window.SangoGenerals;
  model.decoratePortrait($('face'),model.cards.find(c=>c.id==='zhuge-liang'));
  const ready=new MutationObserver(()=>{
    if(shell.inert||shell.hidden)return;
    ready.disconnect();
    if(start)open();
  });
  ready.observe(shell,{attributes:true,attributeFilter:['inert','hidden']});
})();
