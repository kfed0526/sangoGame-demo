(()=>{
  'use strict';
  const $=id=>document.getElementById('guide-'+id);
  const shell=document.getElementById('game-shell'),panel=document.getElementById('guide');
  const suffix=window.sangoSaveSuffix||'',key='sango.guide.v1'+suffix;
  const progress=()=>window.sangoGenerals.guideProgress();
  let active=false,won=false,last='',target=null,frame;
  // This script runs before generals.js creates a new profile.
  let saved=null;
  try{
    saved=localStorage.getItem(key);
    if(!saved&&!localStorage.getItem('sango.generals.v1'+suffix)){
      saved='pending';
      localStorage.setItem(key,saved);
    }
  }catch{/* Settings still allows a manual start. */}
  function remember(value){
    try{localStorage.setItem(key,value);}catch{}
  }
  function stop(outcome){
    active=false;
    target?.classList.remove('guide-target');
    target=null;
    panel.hidden=true;
    remember(outcome);
  }
  function locate(){
    if(!target?.isConnected||panel.hidden)return;
    const rect=target.getBoundingClientRect();
    const limit=panel.getBoundingClientRect().top;
    const bar=document.getElementById('capital-bar');
    const top=['fixed','sticky'].includes(getComputedStyle(bar).position)?bar.getBoundingClientRect().bottom:0;
    const desired=top+(limit-top-rect.height)/2;
    if(rect.top<top+8||rect.bottom>limit-8)
      window.scrollBy({top:rect.top-desired,behavior:'instant'});
  }
  function locateSoon(){
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>requestAnimationFrame(locate));
  }
  function point(selector){
    const next=selector?document.querySelector(selector):null;
    if(next===target)return;
    target?.classList.remove('guide-target');
    target=next;
    target?.classList.add('guide-target');
  }
  function show(step,title,copy,action,callback,selector){
    const signature=[step,title,copy,action,selector].join('|');
    panel.hidden=false;
    point(selector);
    if(last===signature)return;
    last=signature;
    $('step').textContent='諸葛亮 · '+step;
    $('title').textContent=title;
    $('copy').textContent=copy;
    $('go').textContent=action;
    $('go').onclick=callback;
    locateSoon();
  }
  function go(page){
    if(location.hash==='#'+page){locateSoon();return;}
    location.hash=page;
  }
  function task(step,title,copy,label,page,selector){
    const here=window.SangoNavigation.resolve(location.hash).hash===page;
    show(step,title,copy,here?'定位操作位置':label,()=>go(page),here?selector:null);
  }
  function refresh(){
    if(!active)return;
    const p=progress(),battle=window.sangoGuideBattle();
    const inBattle=location.hash==='#battle';
    if(inBattle&&battle.mode==='fight'){
      panel.hidden=true;point(null);last='';return;
    }
    if(won&&p.wins){
      const pending=window.sangoGenerals.reignStatus().pending;
      show('四 / 四','批閱第一份奏摺',pending?
        '黃巾之亂告捷！請回朝聽取進言，選好方略後按「御批」。批完一份即可完成引導。':
        '今日三份奏摺已批完。引導會保留在這一步，台灣時間午夜換奏後，批閱一份即可完成。',
        pending?'回朝看奏摺':'查看今日批示',()=>{
        go('city');
        document.getElementById('city-tab-main').click();
        document.getElementById('reign-open').click();
      });
      return;
    }
    if(!p.hasHero){
      if(!p.tickets){
        task('一 / 四','先取得招募令','目前沒有招募令。可先到任務查看可領取的獎勵，再回來招募。','查看任務','missions','#missions-heading');
        return;
      }
      task('一 / 四','招募第一位武將','在招募頁點「招募 1 次」，會消耗 1 枚招募令。抽到武將後，我再帶您布陣。','前往招募','summon','#summon-one');
      return;
    }
    if(!p.deployed){
      task('二 / 四','已有武將，請點將','點主將下方的「未配置」，選一位武將上陣。已有武將可直接使用，不必重抽。','前往布陣','generals','#formation-slot-0');
      return;
    }
    if(inBattle&&battle.first){
      const retry=battle.mode==='ended';
      show('三 / 四',retry?'再整旗鼓，重戰黃巾':'擊破兩波敵軍',
        '用「裂甲」破防，再接「龍膽斬」。敵將蓄力怒斬時，用「震擊」打斷。勝利才算完成。',
        '定位開戰按鈕',locateSoon,'#start');
      return;
    }
    task('三 / 四',p.deployed+'已上陣',p.wins?'這次重溫第一章，請點「再次挑戰」。原有進度會保留。':'到主線第一章「黃巾之亂」，點「開始征戰」。打贏兩波敵軍後回朝議政。','前往第一章','campaign','#campaign-grid .campaign-challenge');
  }
  function start(completed=false){
    active=true;
    won=completed;
    last='';
    remember(won?'victory':'active');
    refresh();
  }
  $('skip').onclick=()=>stop('skipped');
  $('replay').onclick=()=>start();
  const model=window.SangoGenerals;
  model.decoratePortrait($('face'),model.cards.find(c=>c.id==='zhuge-liang'));
  window.sangoGuide={
    refresh,
    firstChapterWon(){if(active)start(true);},
    awaitingDecree(){return active&&won&&progress().wins>0;},
    decreeIssued(){
      if(!this.awaitingDecree())return false;
      stop('done');
      return true;
    }
  };
  const ready=new MutationObserver(()=>{
    if(shell.inert||shell.hidden)return;
    ready.disconnect();
    if(saved==='pending'||saved==='active')start();
    else if(saved==='victory')start(true);
  });
  ready.observe(shell,{attributes:true,attributeFilter:['inert','hidden']});
  window.addEventListener('hashchange',()=>{last='';refresh();});
  window.addEventListener('resize',locateSoon);
  // Start, pause and defeat change the battle overlay independently of the roster.
  new MutationObserver(refresh).observe(document.getElementById('overlay'),{attributes:true,attributeFilter:['hidden']});
})();
