(()=>{
  'use strict';
  const city=window.SangoCity;
  const $=id=>document.getElementById(id);
  const make=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
  };
  const fmt=n=>n.toLocaleString('zh-TW');
  const notice=text=>{$('city-notice').textContent=text;if($('town-detail').open)$('town-note').textContent=text;};
  let lastDate='',lastJob='',lastLimit=1,timers=[],activeTab='main',branchId='',lastNationKey='';
  const jobKey=state=>state.constructions.map(j=>j.id+':'+j.target+':'+j.finishAt).join('|');
  const countdown=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  function updateTimers(state){
    for(const timer of timers){const job=state.constructions.find(j=>j.id===timer.id);if(job)timer.node.textContent=timer.prefix+countdown(job.finishAt-Date.now());}
  }
  function timerLabel(tag,cls,job,prefix){const node=make(tag,cls,prefix+countdown(job.finishAt-Date.now()));timers.push({id:job.id,prefix,node});return node;}
  function updatePending(state){
    const pending=city.preview(state),production=city.rates(state);
    $('city-grain').textContent=fmt(state.grain);
    $('city-silver').textContent=fmt(state.silver);
    $('city-pending-manuals').textContent=fmt(pending.manuals);
    $('city-pending').textContent='糧草 +'+fmt(pending.grain)+' / '+fmt(production.grain*city.maxHours)+'　銀兩 +'+fmt(pending.silver)+' / '+fmt(production.silver*city.maxHours)+'　兵書 +'+fmt(pending.manuals)+' / '+fmt(production.manuals*city.maxHours);
    $('city-collect').disabled=!Object.values(pending).some(Boolean);
    const count=window.sangoGenerals?.shopState?.().accelerators??0;$('city-accelerator-count').textContent=count;$('city-accelerate').disabled=!count;
  }
  function button(label,fn,disabled=false,cls='city-action'){
    const b=make('button',cls,label);b.type='button';b.disabled=disabled;
    b.addEventListener('click',fn);return b;
  }
  function effect(state,id){
    const level=state.levels[id],r=city.rates(state);
    switch(id){
      case 'hall':return '其他建築最高 Lv.'+level;
      case 'farm':return '糧草 '+fmt(r.grain)+' / 小時';
      case 'treasury':return '銀兩 '+fmt(r.silver)+' / 小時';
      case 'academy':return '兵書 '+fmt(r.manuals)+' / 小時';
      case 'smith':{
        const odds=window.SangoGear.craftRates(level);return '打造機率：藍 '+odds[0]+'% · 紫 '+odds[1]+'% · 金 '+odds[2]+'%';
      }
      case 'barracks':{
        const bonus=city.barracksBonus(state);
        return '全隊生命 +'+Math.round(bonus.hp*100)+'% · 傷害 +'+Math.round(bonus.damage*100)+'% · '+(level>=6?'已解鎖三階兵種':level>=3?'已解鎖二階兵種':'Lv.3 解鎖二階兵種');
      }
      case 'tavern':{const q=city.tavernQuote(state);return '今日免費召喚 '+q.remaining+' / '+q.limit+' 次';}
    }
  }
  const tabs=['main','branch','nation'];
  function selectTab(id,paint=true){
    if(!tabs.includes(id))return;activeTab=id;
    for(const name of tabs){const active=name===id,b=$('city-tab-'+name);b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;$('city-panel-'+name).hidden=!active;}
    if(paint)render();
  }
  function openTerritory(id){
    const world=window.sangoGenerals?.worldState?.();if(!world?.owned.includes(id))return false;
    if(id===world.capital)selectTab('main');else{branchId=id;selectTab('branch');}return true;
  }
  function updateBranchPending(world){const p=window.SangoWorld.preview(world);$('city-branch-pending').textContent='全部領地待領：糧草 '+fmt(p.grain)+' · 銀兩 '+fmt(p.silver)+' · 兵書 '+fmt(p.manuals);$('city-branch-collect').disabled=!Object.values(p).some(Boolean);}
  function renderTerritory(){
    const api=window.sangoGenerals,world=api.worldState?.(),model=window.SangoWorld,view=window.sangoWorldView;
    if(!world||!model||!view?.renderManagement)return;
    if(activeTab==='main'){view.renderManagement($('city-capital-management'),world.capital,world);return;}
    updateBranchPending(world);
    const owned=world.owned.filter(id=>id!==world.capital),picker=$('city-branch-picker'),detail=$('city-branch-management');
    if(!owned.includes(branchId))branchId=owned[0]??'';
    picker.replaceChildren(...owned.map(id=>{const c=model.cities[id],o=make('option','','Lv.'+c.level+' '+c.name+(world.raid?.id===id?'（敵軍來襲）':''));o.value=id;return o;}));
    picker.value=branchId;picker.disabled=!owned.length;$('city-branch-count').textContent='已占領 '+owned.length+' 座分城';
    if(!branchId){const p=make('p','gear-hint','目前尚無分城，請先在天下征戰占領其他城池。');detail.replaceChildren(p);return;}
    view.renderManagement(detail,branchId,world);
  }
  for(const name of tabs){const b=$('city-tab-'+name);b.addEventListener('click',()=>selectTab(name));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?tabs[0]:e.key==='End'?tabs.at(-1):tabs[(tabs.indexOf(name)+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];selectTab(next);$('city-tab-'+next).focus();});}
  $('city-branch-picker').addEventListener('change',()=>{branchId=$('city-branch-picker').value;renderTerritory();});
  $('city-branch-collect').addEventListener('click',()=>{const p=window.sangoGenerals.worldCollect();notice('領地收益已收取：糧草 +'+fmt(p.grain)+'、銀兩 +'+fmt(p.silver)+'、兵書 +'+fmt(p.manuals)+'。');});
  selectTab('main',false);
  const nationKey=n=>JSON.stringify([n?.level,n?.metrics,n?.resources,n?.name,n?.era]);
  function renderNation(){
    const api=window.sangoGenerals,n=api.nationState?.(),content=$('nation-content');if(!n)return;lastNationKey=nationKey(n);
    const hero=make('div','nation-hero'),head=make('div','nation-heading');head.append(make('small','','當前爵位'),make('h3','',(n.name?n.name+' · ':'')+n.rank.title),make('p','',n.era?'年號：'+n.era:'領有 '+n.metrics.cities+' 座城池 · 主城 Lv.'+n.metrics.hall+' · 兵營 Lv.'+n.metrics.barracks));hero.append(head);
    const stats=make('div','nation-stat-grid'),b=n.benefits;
    for(const [label,num] of [['全國產量',b.production],['部隊攻擊',b.attack],['部隊防禦',b.defense],['行軍速度',b.march],['主城建設減免',b.construction],['研究減免',b.research]]){const cell=make('div','nation-stat');cell.append(make('small','',label),make('strong','','+'+num+'%'));stats.append(cell);}hero.append(stats);
    const track=make('div','nation-track');
    for(const [i,r] of n.ranks.entries()){const item=make('div','nation-rank '+(i===n.level?'current':i<n.level?'achieved':'locked'));item.append(make('strong','',r.title),make('small','',i===n.level?'當前':i<n.level?'已晉升':i===n.level+1?'下一階':'未解鎖'));track.append(item);}
    const detail=make('article','nation-panel'),q=n.quote;
    if(q.next){
      detail.append(make('h3','','晉升 '+q.next.title));const requirements=make('div','nation-requirements');
      for(const x of q.checks){const row=make('div','nation-check '+(x.met?'met':'')),caption=make('div','');caption.append(make('span','',x.label),make('strong','',x.actual+' / '+x.target+(x.met?' ✓':'')));const progress=make('progress','');progress.max=x.target;progress.value=Math.min(x.actual,x.target);progress.setAttribute('aria-label',x.label);row.append(caption,progress);requirements.append(row);}detail.append(requirements);
      detail.append(make('p','','消耗：銀兩 '+fmt(q.next.cost.silver)+'（持有 '+fmt(n.resources.silver)+'） · 兵書 '+fmt(q.next.cost.manuals)+'（持有 '+fmt(n.resources.manuals)+'）'),make('p','nation-reward','首次晉升獎勵：鑽石 +'+fmt(q.next.reward)));
      const next=q.next.benefits;detail.append(make('small','','晉升後：產量 +'+next.production+'% · 攻擊 +'+next.attack+'% · 防禦 +'+next.defense+'% · 行軍 +'+next.march+'% · 建設 -'+next.construction+'% · 研究 -'+next.research+'%'));
      const unlock=q.next.id==='king'?'解鎖國號、尚書令':q.next.id==='emperor'?'解鎖年號、御史大夫':'';if(unlock)detail.append(make('strong','nation-reward',unlock));
      detail.append(button(q.allowed?(q.next.id==='emperor'?'登基稱帝':'確認晉升'):q.reason==='requirements'?'尚未達成晉升條件':'晉升資源不足',()=>{const result=api.nationPromote();if(result)notice('成功晉升為'+result.title+'，獲得 '+fmt(result.diamonds)+' 鑽石。');},!q.allowed,'city-primary'));
    }else detail.append(make('h3','','已登基稱帝'),make('p','','爵位已達最高，可前往宮廷冊封皇室與任命百官。'));
    const manage=make('article','nation-panel');manage.append(make('h3','','王朝名號'));
    for(const [field,label,min,max] of [['name','國號',4,8],['era','年號',5,6]]){
      const row=make('div','nation-name-row'),labelNode=make('label','',label);labelNode.htmlFor='nation-input-'+field;
      if(n.level<min){row.append(labelNode,make('span','',min===4?'晉升為王後解鎖':'登基稱帝後解鎖'));}
      else{
        const input=make('input','');input.id='nation-input-'+field;input.type='text';input.maxLength=max;input.value=n[field];input.placeholder='輸入 '+label;row.append(labelNode,input,button('設定',()=>{if(api.nationRename(field,input.value))notice(label+'已更新。');else notice('請輸入新的'+label+'（1–'+max+' 個文字或數字，不含空格或符號）。');},false,'city-action'));
      }manage.append(row);
    }
    const link=make('a','city-text-link','前往皇宮與朝廷 →');link.href='#palace';manage.append(link);
    const notes=make('p','nation-note','爵位永久保留；晉升條件需在當下達成，獎勵僅能領取一次。所有建設時間減免合計上限 80%。');
    content.replaceChildren(hero,track,detail,manage,notes);
  }
  function updateCapital(state){
    const capital=state.capital??'xinye',name=window.SangoWorld?.cities[capital]?.name??'新野';$('city-capital-name').textContent=name+'主城';const capitalArt=$('city-capital-art');capitalArt.dataset.capital=capital;capitalArt.style.setProperty('--capital-art','url("art/world-'+capital+'.png")');
    const nation=window.sangoGenerals.nationState?.();$('city-nation-title').textContent=nation?(nation.name?nation.name+' · ':'')+nation.rank.title:'';
    $('city-hall-level').textContent='城池 Lv.'+(window.SangoWorld?.cities[capital]?.level??1)+' · 主城建築 Lv.'+state.levels.hall+' / '+city.maxLevel;
    updatePending(state);
  }
  function render(){
    if(!window.sangoGenerals?.cityState)return;
    const state=window.sangoGenerals.cityState();
    updateCapital(state);
    if($('city-view').hidden)return;
    if(activeTab==='nation'){renderNation();return;}if(activeTab==='branch'){renderTerritory();return;}
    lastDate=city.tavernQuote(state).date;lastJob=jobKey(state);lastLimit=state.queueLimit??1;timers=[];
    $('city-queue-status').textContent='建設隊列 '+state.constructions.length+' / '+lastLimit+'（最多 4 隊）'+(state.constructions.length>lastLimit?' · 月卡到期，既有建設繼續':'');
    const slots=[['基礎隊列',true],['月卡隊列',Boolean(window.sangoGenerals.perksState?.().monthly)],['終生卡隊列',Boolean(window.sangoGenerals.perksState?.().lifetime)],['科技隊列',Boolean(state.researchQueue)]];
    let used=0; $('city-queue-grid').replaceChildren(...slots.map(([name,active])=>{const item=make('div','city-queue-slot '+(active?'unlocked':'locked')),job=active?state.constructions[used++]:null;item.append(make('strong','',name),job?timerLabel('small','city-queue-timer',job,city.buildings[job.id].name+' Lv.'+job.target+' · '):make('small','',active?'可用':(name==='科技隊列'?'工部擴編解鎖':'未解鎖')));return item;}));
    $('city-buildings').replaceChildren(...city.ids.map(id=>buildingCard(state,id)));
    window.sangoTown?.render(state,buildingCard);
    renderTerritory();
  }
  function buildingCard(state,id){
      const definition=city.buildings[id],q=city.upgradeQuote(state,id);
      const job=state.constructions.find(j=>j.id===id);
      const card=make('article','city-building city-'+id+(job?' is-building':''));card.dataset.building=id;
      const art=make('div','city-building-art'),picture=make('div','city-atlas city-art-'+id);picture.setAttribute('aria-hidden','true');art.append(picture);
      if(job)art.append(make('span','city-construction-badge','建設中'));
      const head=make('div','city-building-head');
      const glyph=make('span','city-glyph',definition.glyph);glyph.setAttribute('aria-hidden','true');
      const title=make('div','city-building-title');
      title.append(make('h3','',definition.name),make('small','','Lv.'+q.level+' / '+q.cap));head.append(glyph,title);
      art.append(head);card.append(art,make('p','city-description',definition.description),make('strong','city-effect',effect(state,id)));
      const actions=make('div','city-building-actions');
      if(q.reason==='max')actions.append(make('small','city-cost','已達最高等級'));
      else {
        actions.append(make('small','city-cost','升級消耗：糧草 '+fmt(q.cost.grain)+' · 銀兩 '+fmt(q.cost.silver)));
        actions.append(button(q.reason==='busy'?'建設中':q.reason==='queue'?'隊列已滿':q.reason==='hall'?'先升級主城':q.reason==='resources'?'資源不足':'升級至 Lv.'+q.next+' · '+countdown(q.duration),()=>{
          if(window.sangoGenerals.cityUpgrade(id))notice(definition.name+' 開始建設，完成後升至 Lv.'+q.next+'。');
        },!q.allowed));
      }
      if(job){
        actions.append(timerLabel('strong','city-effect city-construction-timer',job,'建設 Lv.'+job.target+' · 剩餘 '));
        const choices=window.SangoGenerals.speedOptions('constructionSpeed',window.sangoGenerals.shopState()),select=make('select','speed-select');select.setAttribute('aria-label',definition.name+' 建設加速時間');for(const x of choices){const op=make('option','',x.minutes+' 分鐘（'+x.count+'）');op.value=x.id;op.disabled=!x.count;select.append(op);}select.value=choices.find(x=>x.count)?.id??choices[0].id;select.disabled=!choices.some(x=>x.count);
        const use=button('使用建設加速符',()=>{if(window.sangoGenerals.useSpeed(select.value,id))notice('已使用建設加速符。');},false);const update=()=>{const x=choices.find(x=>x.id===select.value);use.textContent='建設加速 −'+(x?.minutes??1)+' 分鐘';use.disabled=!x?.count;};select.addEventListener('change',update);update();actions.append(select,use);
      }
      if(id==='smith'){
        const quote=city.craftQuote(state);
        actions.append(make('small','city-cost','打造：糧草 '+quote.grain+' · 銀兩 '+quote.silver));
        actions.append(button('打造裝備',()=>{
          const result=window.sangoGenerals.cityCraft();
          if(result)notice('獲得 '+window.SangoGear.label(result.item)+'，水晶 +'+result.crystals+'。');
          else notice('目前無法打造，請確認資源。');
        },!quote.allowed,'city-primary'));
        const link=make('a','city-text-link','前往裝備精煉 →');link.href='#generals-upgrade';actions.append(link);
      }
      if(id==='barracks'){const link=make('a','city-text-link','前往徵兵與編隊 →');link.href='#troops';actions.append(link);}
      if(id==='tavern'){
        const quote=city.tavernQuote(state);
        actions.append(button(quote.remaining?'免費召喚 1 次':'今日免費次數已用完',()=>{
          const result=window.sangoGenerals.cityTavern();
          if(result){
            const general=window.SangoGenerals.cards.find(c=>c.id===result[0].id);
            notice('酒館召喚：'+general.name+' · '+window.SangoGenerals.tiers[general.quality].name+(result[0].fresh?'（新武將）':'（重複武將）'));
          }
        },!quote.remaining,'city-primary'));
        const link=make('a','city-text-link','查看武將 →');link.href='#generals';actions.append(link);
      }
      card.append(actions);return card;
  }
  $('city-go-branch').addEventListener('click',()=>{
    selectTab('branch');
    $('city-branch-collect').scrollIntoView({block:'center'});
    $('city-branch-collect').focus({preventScroll:true});
  });
  if(window.ResizeObserver)new ResizeObserver(([entry])=>{
    document.documentElement.style.setProperty('--capital-height',(entry.target.offsetHeight+8)+'px');
  }).observe($('capital-bar'));
  let feedbackTimer;
  function feedback(text){
    const out=$('capital-feedback');
    out.textContent=text;out.hidden=false;
    window.clearTimeout?.(feedbackTimer);
    feedbackTimer=window.setTimeout?.(()=>{out.hidden=true;},3000);
  }
  $('city-accelerate').addEventListener('click',()=>{
    const reward=window.sangoGenerals?.useAccelerator?.();if(reward)feedback('已使用產量加速符：糧草 +'+fmt(reward.grain)+'、銀兩 +'+fmt(reward.silver)+'、兵書 +'+fmt(reward.manuals)+'。');
  });
  $('city-collect').addEventListener('click',()=>{
    const earned=window.sangoGenerals.cityCollect();
    feedback('收取成功：糧草 +'+fmt(earned.grain)+'、銀兩 +'+fmt(earned.silver)+'、兵書 +'+fmt(earned.manuals)+'。');
  });
  window.sangoCityView={render,openTerritory};
  window.setInterval?.(()=>{
    if(!window.sangoGenerals?.cityState)return;
    const state=window.sangoGenerals.cityState();
    updatePending(state);
    if($('city-view').hidden)return;
    const world=window.sangoGenerals.worldState?.();
    if(activeTab==='nation'){const n=window.sangoGenerals.nationState?.();if(n&&nationKey(n)!==lastNationKey)renderNation();return;}
    if(activeTab==='branch'){if(world&&window.SangoWorld){updateBranchPending(world);if(branchId)window.sangoWorldView?.tickManagement(world);else if(world.owned.length>1)renderTerritory();}return;}
    if(world)window.sangoWorldView?.tickManagement(world);
    if(city.tavernQuote(state).date!==lastDate||jobKey(state)!==lastJob||state.queueLimit!==lastLimit)render();else updateTimers(state);
  },1000);
  render();
})();
