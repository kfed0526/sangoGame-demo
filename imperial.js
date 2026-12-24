(()=>{
  'use strict';
  const api=window.imperialGame,$=id=>document.getElementById('edict-'+id);
  const dialog=document.getElementById('edict'),body=$('body'),shell=document.getElementById('game-shell');
  const labels={grain:'糧草',silver:'銀兩',manuals:'兵書',tickets:'招募令',diamonds:'鑽石',constructionSpeed:'建設加速符',researchSpeed:'研究加速符',marchSpeed:'行軍加速符',accelerators:'產量加速符'};
  const routes={world:'天下',generals:'武將',palace:'皇宮',campaign:'征戰',missions:'任務',summon:'招募',travel:'遊歷',troops:'部隊',research:'科技',shop:'商城','generals-equip':'裝備',settings:'設定'};
  const dock=[...document.querySelectorAll('#mobile-dock a')].filter(a=>a.hash!=='#city');
  const original=dock.map(a=>a.innerHTML);
  let tab='daily',lastPower=null,delta=0,started=false;
  const prefKey='sango.mobile.v1'+(window.sangoSaveSuffix||'');
  const defaults=['world','generals','palace'];
  let prefs={};
  try{prefs=JSON.parse(localStorage.getItem(prefKey))||{};}catch{}
  if(!Array.isArray(prefs.links)||prefs.links.length!==3||new Set(prefs.links).size!==3||prefs.links.some(k=>!Object.hasOwn(routes,k)))prefs.links=[...defaults];
  function preferences(save=false){
    window.sangoLite=prefs.lite===true;
    window.sangoBattleSpeed=[1,2,3].includes(prefs.speed)?prefs.speed:1;
    $('speed').textContent=window.sangoBattleSpeed+'×';
    $('speed').setAttribute('aria-label','戰鬥速度 '+window.sangoBattleSpeed+' 倍，點選切換');
    document.body.classList.toggle('imperial-lite',window.sangoLite);
    dock.forEach((a,i)=>{
      const k=prefs.links[i];a.href='#'+k;
      if(k===defaults[i])a.innerHTML=original[i];
      else a.replaceChildren(el('span',routes[k][0],'edict-sigil'),document.createTextNode(routes[k]));
    });
    window.dispatchEvent(new Event('dockchange'));
    if(save)try{localStorage.setItem(prefKey,JSON.stringify(prefs));}catch{$('note').textContent='裝置設定無法保存。';}
  }
  function el(tag,text,cls=''){
    const e=document.createElement(tag);e.className=cls;
    if(text!==undefined)e.textContent=text;return e;
  }
  function button(label,fn,cls){
    const b=el('button',label,cls);b.type='button';b.onclick=fn;return b;
  }
  function go(route,sub){
    dialog.close();
    location.hash=route;
    if(sub)document.getElementById(sub)?.click();
    requestAnimationFrame(()=>window.scrollTo(0,0));
  }
  function row(title,copy,control){
    const r=el('article'),d=el('div');
    d.append(el('strong',title),el('p',copy));r.append(d);if(control)r.append(control);body.append(r);return r;
  }
  const textReward=reward=>Object.entries(reward).filter(([,n])=>n).map(([k,n])=>(labels[k]||k)+' +'+n.toLocaleString('zh-TW')).join('　');
  function daily(){
    const s=api.summary(),r=s.report;
    const mins=Math.max(0,Math.floor((r.at-r.since)/60000));
    body.append(el('h3',mins?'離朝 '+Math.floor(mins/60)+' 小時 '+mins%60+' 分鐘':'主公，今日朝務如下'));
    const wallet=el('div',undefined,'edict-wallet');
    for(const [k,n] of Object.entries(s.resources)){
      const item=button('',()=>view('sources'));item.append(el('small',labels[k]),el('strong',n.toLocaleString('zh-TW')));wallet.append(item);
    }
    body.append(el('p','主城與領地現可收取 · 含先前未領產出'),wallet);
    const claimable=s.missions.dailyClaimable+s.missions.achievementClaimable+Number(s.perks.monthlyClaimable)+Number(s.perks.lifetimeClaimable);
    const collect=button('一鍵收取資源與獎勵',()=>{
      const reward=api.collect();
      view('daily',reward?textReward(reward)||'現無可領項目':'存檔異常，請先檢查設定。');
    },'edict-primary');
    collect.disabled=!s.safe||(!claimable&&!Object.values(s.resources).some(Boolean));
    body.append(collect,el('p','含任務、活躍寶箱、成就與卡片每日獎勵。七日獎勵請另領。'));
    body.append(el('h3','軍師進言'));
    if(s.raid)row('敵軍來襲',s.raid+'正在遭受反攻，請查看駐防。',button('看天下',()=>go('world')));
    if(s.stories)row('天下風雲',s.stories+' 件地方事件等待裁決。',button('處理',()=>{dialog.close();document.getElementById('reign-stories').click();}));
    if(s.court)row('早朝奏摺','尚有 '+s.court+' 份奏摺待批。',button('上朝',()=>{dialog.close();document.getElementById('reign-open').click();}));
    if(s.travel)row('遊歷歸來','武將已回城，請聽取見聞。',button('遊歷',()=>go('travel')));
    if(s.expedition)row('大軍回師','征戰獎勵可以領取。',button('領取',()=>go('campaign')));
    const next=api.road().find(x=>!x.claimed);
    if(next)row('第 '+(next.id+1)+' 日 · '+next.name,next.ready?'已有獎勵可以領取。':next.goal,button('查看',()=>view('road')));
    row('任務與成就','目前可領 '+(s.missions.dailyClaimable+s.missions.achievementClaimable)+' 項。',button('查看',()=>go('missions')));
    body.append(el('h3','離朝紀事'));
    for(const line of [...r.lines,...r.events])body.append(el('p',line,'edict-log'));
    if(!r.lines.length&&!r.events.length)body.append(el('p','這次離朝期間沒有新的紀事。'));
  }
  function road(){
    const list=api.road();
    body.append(el('h3','已領取 '+list.filter(t=>t.claimed).length+' / 7'),el('p','台灣時間每日零時開放下一關。可提前達成、日後補領，未登入也不會重置。'));
    for(const t of list){
      const card=el('article',undefined,'edict-day'+(t.ready?' ready':''));
      const copy=el('div');
      copy.append(el('strong','第 '+(t.id+1)+' 日 · '+t.name),el('p',t.goal+(t.met?' ✓':'')),el('small',t.reward));
      const action=el('div');let select;
      if(t.ready&&t.quality){
        select=el('select');select.setAttribute('aria-label',t.reward);
        select.add(new Option('選擇武將',''));
        const owned=new Set(window.sangoGenerals.ownedGenerals().map(h=>h.id));
        for(const h of window.SangoGenerals.cards.filter(h=>h.quality===t.quality))
          select.add(new Option(h.name+(owned.has(h.id)?' · 已有':''),h.id));
        copy.append(select);
      }
      if(t.claimed)action.append(el('span','已領取'));
      else if(t.remaining)action.append(el('span',t.remaining+' 天後開放'));
      else if(!t.met||t.full)action.append(button(t.full?'騰出兵位':'前往完成',()=>go(t.route,t.id===4?'palace-tab-court':t.id===5?'palace-tab-garden':t.route==='city'?'city-tab-main':null)));
      else action.append(button('領取',()=>{
        if(select&&!select.value){$('note').textContent='請先選擇武將，重複武將可用來升星。';select.focus();return;}
        if(select&&!confirm('確定領取「'+select.selectedOptions[0].text+'」？每關限領一次。'))return;
        const result=api.claim(t.id,select?.value);
        view('road',result?'已領取　'+result:'未能領取，請確認進度與存檔狀態。');
      }));
      card.append(copy,action);body.append(card);
    }
  }
  function team(){
    const q=api.recommend();
    body.append(el('h3','軍師薦將'));
    if(!q){body.append(el('p','戰鬥中無法調整陣容。請確認有未駐防、未遠征且未遊歷的武將。'));return;}
    row(q.names.join(' · '),'預估戰力 '+q.power.toLocaleString()+'　'+(q.bonds.join('、')||'無額外羈絆'));
    body.append(el('p','依戰力與羈絆逐位選將。套用後會替換原有出戰陣容，裝備維持不變。'),
      button('套用推薦陣容',()=>{
        if(!api.deploy(q.ids)){$('note').textContent='目前無法調整陣容。';return;}
        go('generals');
      },'edict-primary'));
  }
  function tools(){
    body.append(el('h3','手機底部捷徑'),el('p','保留主城和更多，其他三格可自行調整。設定只保存在此裝置。'));
    const group=el('div',undefined,'edict-wallet');
    prefs.links.forEach((k,i)=>{
      const select=el('select');select.setAttribute('aria-label','捷徑 '+(i+1));
      for(const [key,name] of Object.entries(routes))select.add(new Option(name,key));
      select.value=k;select.onchange=()=>{
        const other=prefs.links.indexOf(select.value);
        if(other!==-1)prefs.links[other]=k;
        prefs.links[i]=select.value;preferences(true);toolsRefresh();
      };group.append(select);
    });
    body.append(group);
    row('低效能模式','降低主城、宮苑和遊歷的動畫更新頻率。',button(prefs.lite?'已開啟':'已關閉',()=>{prefs.lite=!prefs.lite;preferences(true);toolsRefresh();}));
    row('戰鬥速度','適用主線、攻城及試煉。敵方招式也會加快。',button(window.sangoBattleSpeed+'×',()=>{$('speed').click();toolsRefresh();}));
    row('隊伍戰力',delta?'最近變動 '+(delta>0?'+':'')+delta:'查看武將搭配與羈絆。',button('推薦上陣',()=>view('team')));
    row('存檔狀態',window.sangoCloud?document.getElementById('cloud-status').textContent:'目前使用本機存檔，建議定期匯出。',button('設定',()=>go('settings')));
  }
  function toolsRefresh(){body.replaceChildren();tools();}
  function sources(){
    body.append(el('h3','資源取得途徑'));
    for(const [name,copy,route] of [
      ['糧草、銀兩','升級農田和金庫，收取主城與領地產出。','city'],
      ['兵書','升級書院，或領取主線通關獎勵。','campaign'],
      ['招募令','完成每日任務、開活躍寶箱和征戰。','missions'],
      ['水晶、紅寶石、鑽石、粉紅鑽石','挑戰首領試煉取得材料。精煉鑽石與商城貨幣分開。','battle'],
      ['加速符','領取任務獎勵，或到鑽石商城選購。','shop']
    ])row(name,copy,button('前往',()=>{if(route==='battle'){dialog.close();document.getElementById('campaign-trial').click();}else go(route);}));
  }
  function view(section,note=''){
    tab=section;
    $('title').textContent=({daily:'帝王日報',road:'七日帝王之路',tools:'御用捷徑',sources:'資源取得',team:'推薦陣容'})[section];
    $('date').textContent=window.SangoCampaign.dayKey()+'　御前要務';
    $('note').textContent=note;
    dialog.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===section)));
    body.replaceChildren();({daily,road,tools,sources,team})[section]();body.scrollTop=0;
    if(!dialog.open)dialog.showModal();
  }
  function badge(id,value){$(id).classList.toggle('edict-dot',Boolean(value));}
  function refresh(){
    if(!started)return;
    const list=api.road(),s=api.summary();
    badge('road',list.some(t=>t.ready));
    badge('open',s.missions.dailyClaimable||s.missions.achievementClaimable||s.stories||s.raid||s.travel||s.expedition);
    document.getElementById('mobile-more').classList.toggle('edict-dot',$('road').classList.contains('edict-dot')||$('open').classList.contains('edict-dot'));
  }
  function power(score){
    if(lastPower!==null&&score!==lastPower)delta=score-lastPower;
    if(delta)document.getElementById('formation-power').append(el('span','　最近 '+(delta>0?'+':'')+delta.toLocaleString(),delta>0?'edict-up':'edict-down'));
    lastPower=score;
  }
  function resume(){
    if(document.hidden||shell.inert||shell.hidden)return;
    started=true;
    const popup=api.resume();refresh();
    if(popup&&!document.querySelector('dialog[open]')&&document.getElementById('guide').hidden&&!window.troopsLocked?.())view('daily');
  }
  for(const [id,section] of Object.entries({open:'daily',road:'road',tools:'tools',settings:'tools',source:'sources',team:'team'}))$(id).onclick=()=>view(section);
  $('close').onclick=()=>dialog.close();
  for(const b of dialog.querySelectorAll('[data-section]'))b.onclick=()=>view(b.dataset.section);
  $('speed').onclick=()=>{prefs.speed=window.sangoBattleSpeed%3+1;preferences(true);};
  preferences();
  const report=button('帝王日報',()=>{document.getElementById('mobile-menu').close();view('daily');});
  report.id='edict-menu';document.querySelector('.view-nav').append(report);
  const link=button('七日帝王之路',()=>view('road'));
  document.getElementById('mission-tab-daily').parentElement.append(link);
  const cloud=document.getElementById('cloud-status');
  if(window.sangoCloud){
    const indicator=el('a','','edict-cloud');indicator.href='#settings';
    document.querySelector('.city-hero-copy').append(indicator);
    const update=()=>{indicator.textContent=cloud.textContent.startsWith('已同步')?'☁ 已同步':document.getElementById('cloud-warning').hidden?'☁ 待同步':'☁ 異常';};
    new MutationObserver(update).observe(cloud,{childList:true});update();
  }
  window.imperialView={refresh,power};
  new MutationObserver(()=>{if(!started)resume();}).observe(shell,{attributes:true,attributeFilter:['inert','hidden']});
  document.addEventListener('visibilitychange',()=>{if(started&&document.hidden)api.pause();else resume();});
  resume();
})();
