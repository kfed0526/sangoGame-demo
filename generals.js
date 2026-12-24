(() => {
  'use strict';
  const model=window.SangoGenerals;
  const key='sango.generals.v1' + (window.sangoSaveSuffix || '');
  const $=id=>document.getElementById(id);
  let storageAvailable=true,lastSaved;
  function blockSave(){
    storageAvailable=false;
    window.sangoSaveBlocked=true;
    const banner=$('save-warning');
    if(banner)banner.hidden=false;
  }
  let filter='all';
  function load(){
    for(let attempt=0;attempt<2;attempt++){
      try {
        const raw=localStorage.getItem(key);
        if(raw===null){
          if(lastSaved!=null||localStorage.getItem('sango.backup.auto.v1'+(window.sangoSaveSuffix||'')))throw Error('missing save');
          lastSaved=null;
          return model.initial();
        }
        const data=JSON.parse(raw);
        if(!data?.owned||typeof data.owned!=='object'||Array.isArray(data.owned))throw Error('invalid save');
        const loaded=model.restore(data);
        if(data.total>0&&!loaded.total)throw Error('empty roster');
        lastSaved=raw;
        return loaded;
      }catch{ /* Retry a transient storage read once before entering read-only mode. */ }
    }
    blockSave();
    return model.initial();
  }
  let state=load();
  const imperial=window.SangoImperial;
  let departed=null,report=null;
  if(imperial){
    const raw=lastSaved&&JSON.parse(lastSaved);
    if(raw?.city?.levels&&raw.research?.levels&&raw.palace?.children)
      departed={at:raw.imperial?.last||raw.city.lastAt,stats:imperial.snapshot(raw)};
    imperial.sync(state);
  }
  function save(){
    if(!storageAvailable||window.sangoSaveBlocked)return false;
    try {
      if(localStorage.getItem(key)!==lastSaved)throw Error('save changed');
      if(state.imperial&&window.imperialView)state.imperial.last=Date.now();
      const next=JSON.stringify(state);
      localStorage.setItem(key,next);
      lastSaved=next;
      window.sangoCheckpoint?.();
      return true;
    }catch{blockSave();return false;}
  }
  save(); // Persist the city start time even before the first player action.
  const qualityRank={orange:0,gold:1,purple:2,blue:3};

  function updateGrowth(c,action){
    const actions={level:model.levelUp,star:model.starUp,breakthrough:model.breakThrough,skill:model.skillUp,exclusive:model.awakenWeapon,nobility:model.nobilityPromote};
    if(!actions[action]?.(state,c.id))return;
    save();render();
    const p=model.progress(state,c.id);
    const messages={level:'提升至 Lv. '+p.level,star:'提升至 '+p.stars+' 星',breakthrough:'突破完成，上限 Lv. '+p.levelCap,skill:'特技提升至 Lv. '+p.skillLevel,exclusive:'已覺醒 '+model.advancementFor(c).weapon,nobility:'已冊封為 '+model.nobilityQuote(state,c.id).current.title};
    $('training-status').textContent=c.name+' · '+messages[action];
    const next=document.querySelector('#collection-grid [data-general="'+c.id+'"][data-growth="'+action+'"]');
    if(next&&!next.disabled)next.focus({preventScroll:true});
    else document.querySelector('#collection-grid [data-general="'+c.id+'"][data-growth]')?.closest('article')?.focus({preventScroll:true});
  }
  function renderFormation(){
    $('training-manuals').textContent=state.manuals;
    $('formation-count').textContent=state.lineup.filter(Boolean).length+' / '+model.rules.slots;
    const deployed=model.deployment(state),heroes=model.ownedGenerals(state),quality=$('formation-quality-filter').value||'all';
    $('formation-grid').replaceChildren(...state.lineup.map((id,i)=>{
      const slot=document.createElement('div');slot.className='formation-slot';
      const label=document.createElement('label');label.htmlFor='formation-slot-'+i;
      label.textContent=['主將','副將一','副將二'][i];
      const select=document.createElement('select');select.id=label.htmlFor;
      const empty=document.createElement('option');empty.value='';empty.textContent='未配置';select.append(empty);
      for(const c of model.orderedGenerals(heroes,deployed,quality,id)){
        if(model.isStationed(state,c.id)||(state.lineup.includes(c.id)&&id!==c.id))continue;
        const option=document.createElement('option');option.value=c.id;option.className='general-option '+c.quality;option.textContent=model.generalOptionLabel(c,deployed)+' · '+c.stars+' 星';select.append(option);
      }
      select.value=id||'';
      const c=model.allCards(state).find(x=>x.id===id);
      const display=document.createElement('div');display.className='formation-member'+(c?' '+c.quality:' empty');
      if(c){
        const p=model.progress(state,id), stats=model.effectiveStats(c,p.level,p.stars,p.exclusive,model.nobilityQuote(state,id).current.stats);
        const portrait=document.createElement('div');portrait.className='formation-portrait';
        model.decoratePortrait(portrait,c);
        portrait.setAttribute('aria-hidden','true');
        const detail=document.createElement('div');
        const name=document.createElement('strong');name.textContent=c.name;
        const stars=document.createElement('span');stars.textContent='★'.repeat(p.stars)+'☆'.repeat(model.rules.maxStars-p.stars);
        const meta=document.createElement('small');meta.textContent='Lv. '+p.level+' · 五維 '+Object.values(stats).reduce((a,b)=>a+b,0);
        detail.append(name,stars,meta);display.append(portrait,detail);
      }else{display.textContent=state.owned&&Object.keys(state.owned).length?'選擇已持有的武將':'召募武將後配置';}
      select.addEventListener('change',()=>{
        if(model.assign(state,i,select.value||null)){save();render();}
        $('formation-slot-'+i)?.focus({preventScroll:true});
      });
      slot.append(label,display,select);return slot;
    }));
  }
  // The draw view deliberately omits training, stats and skill details.
  function summonCard(c,fresh){
    const article=document.createElement('article');
    article.className='general-card summon-result-card '+c.quality;
    article.dataset.general=c.id;
    const portrait=document.createElement('div');
    portrait.className='general-portrait';
    model.decoratePortrait(portrait,c);
    portrait.setAttribute('role','img');
    portrait.setAttribute('aria-label',c.name+'立繪');
    if(fresh){
      const badge=document.createElement('span');
      badge.className='summon-new';badge.textContent='NEW';
      badge.setAttribute('aria-label','首次取得');
      portrait.append(badge);
    }
    const info=document.createElement('div');info.className='summon-result-info';
    const name=document.createElement('h3');name.textContent=c.name;
    const quality=document.createElement('span');quality.className='summon-result-quality';
    quality.textContent=model.tiers[c.quality].name;
    info.append(name,quality);article.append(portrait,info);
    return article;
  }

  function card(c,{result=false,fresh=false}={}){
    const article=document.createElement('article');
    const count=state.owned[c.id]||0;
    const progress=model.progress(state,c.id);
    const nobility=model.nobilityQuote(state,c.id),attributes=model.effectiveStats(c,progress.level,progress.stars,progress.exclusive,nobility.current.stats);
    const trainedSkill=model.effectiveSkill(c,progress),adv=model.advancementFor(c);
    article.tabIndex=-1;
    article.className='general-card '+c.quality+(!count&&!result?' unowned':'');
    const portrait=document.createElement('div');
    portrait.className='general-portrait';
    model.decoratePortrait(portrait,c);
    if(model.portraitSpec(c)?.key==='generals-reinforcements')portrait.classList.add('square-frame');
    portrait.setAttribute('role','img');
    portrait.setAttribute('aria-label',c.name+'立繪');
    const mark=document.createElement('span');mark.className='general-faction';mark.textContent=c.faction;portrait.append(mark);
    const quality=document.createElement('span');quality.className='general-quality';quality.textContent=model.tiers[c.quality].name;portrait.append(quality);
    if(result&&fresh){const badge=document.createElement('span');badge.className='general-new';badge.textContent='NEW';portrait.append(badge);}
    const info=document.createElement('div');info.className='general-info';
    const name=document.createElement('h3');name.textContent=c.name;
    const role=document.createElement('span');role.textContent=c.role;
    const top=document.createElement('div');top.className='general-name';top.append(name,role);
    const title=document.createElement('p');title.textContent=c.title+(count&&nobility.rank?' · '+nobility.current.title:'');
    if(count&&!result&&model.reign){
      const persona=model.reign.profile(state.reign||model.reign.initial(),c);
      title.textContent+=' · '+persona.name+' · 信任 '+persona.trust;
    }

    const level=document.createElement('div');level.className='general-growth';
    const levelValue=document.createElement('strong');levelValue.textContent=count?'Lv. '+progress.level+' / '+progress.levelCap:'未解鎖';
    const stars=document.createElement('span');stars.className='general-stars';
    stars.setAttribute('aria-label',count?progress.stars+' 星':'尚未解鎖');
    stars.textContent='★'.repeat(count?progress.stars:0)+'☆'.repeat(model.rules.maxStars-(count?progress.stars:0));
    level.append(levelValue,stars);
    const owned=document.createElement('p');owned.className='general-owned';
    owned.textContent=count?(c.royal?'皇室培育取得 · 武將碎片 '+progress.fragments:'累計取得 '+count+' 張 · 武將碎片 '+progress.fragments):'尚未取得 · 碎片 '+progress.fragments+' / '+model.fragmentUnlockCost;

    const stats=document.createElement('dl');stats.className='general-stats';
    stats.setAttribute('aria-label','目前能力值，能力條上限 350');
    for(const stat of model.statDefinitions){
      const row=document.createElement('div');row.className='general-stat';
      row.title=stat.hint;
      const label=document.createElement('dt');label.textContent=stat.name;
      const value=document.createElement('dd');
      const track=document.createElement('span');track.className='stat-track';track.setAttribute('aria-hidden','true');
      const fill=document.createElement('i');fill.style.width=(Math.min(100,attributes[stat.key]/350*100))+'%';track.append(fill);
      const number=document.createElement('strong');number.textContent=attributes[stat.key];
      value.append(track,number);row.append(label,value);stats.append(row);
    }
    const skill=document.createElement('div');skill.className='general-skill';
    const heading=document.createElement('div');heading.className='general-skill-heading';
    const skillName=document.createElement('h4');skillName.textContent=trainedSkill.name+' Lv.'+progress.skillLevel;
    const type=document.createElement('span');type.className='general-skill-type';type.textContent=c.skill.cooldown?c.skill.type+' · '+c.skill.cooldown+' 秒':c.skill.type;
    heading.append(skillName,type);
    const description=document.createElement('p');description.textContent=trainedSkill.description;
    skill.append(heading,description);

    if(count&&!result){const score=document.createElement('p');score.className='general-card-power';const hero={...c,stats:attributes,skill:trainedSkill};score.textContent='養成戰力 '+model.power(hero).toLocaleString('zh-TW')+'（未計裝備與羈絆）';info.append(top,title,level,score,stats,skill,owned);}else info.append(top,title,level,stats,skill,owned);
    if(!result){
      const talent=document.createElement('div');talent.className='general-advancement';
      const statName=model.statDefinitions.find(x=>x.key===adv.stat).name;
      const add=(label,detail,active,exclusive=false)=>{
        const row=document.createElement('div');row.className='advancement-row'+(active?' active':'')+(exclusive?' exclusive-equipment-row':'');
        const title=document.createElement('strong');title.textContent=label;
        const text=document.createElement('small');text.textContent=detail;
        row.append(title,text);talent.append(row);
      };
      add('3 星 · '+adv.talent+' '+(count&&progress.stars>=3?'已解鎖':'未解鎖'),statName+' +8%',count&&progress.stars>=3);
      add('5 星 · 覺醒 '+(count&&progress.stars>=5?'已解鎖':'未解鎖'),'特技基礎效果 +15%',count&&progress.stars>=5);
      add('武魂覺醒 · '+adv.weapon+' '+(progress.exclusive?'已覺醒':'未覺醒'),statName+' +10% · 特技基礎效果 +10%',progress.exclusive);
      if(!c.royal&&['gold','orange'].includes(c.quality)){const ability=model.exclusiveSkill(c.id);add('專武裝備 · '+adv.weapon,'裝備招募取得，只限本人穿戴',false,true);add('專武技 · '+ability.name,ability.description+' 冷卻 '+ability.cooldown+' 秒，穿戴後啟用。',false,true);}
      info.append(talent);
    }
    if(count&&!result){
      const controls=document.createElement('div');controls.className='general-growth-actions';
      function grow(action,label,disabled){
        const button=document.createElement('button');button.type='button';button.dataset.general=c.id;button.dataset.growth=action;
        button.textContent=label;button.disabled=disabled;button.addEventListener('click',()=>updateGrowth(c,action));controls.append(button);
      }
      const price=model.levelCost(progress.level);
      const atCap=progress.level>=progress.levelCap;
      grow('level',atCap?'等級已達上限':'升級 · 兵書 '+price,atCap||state.manuals<price);
      if(progress.breakthrough<model.rules.maxBreakthrough){
        const cost=model.breakthroughCost(progress.breakthrough);
        grow('breakthrough',atCap?'突破至 Lv. '+(progress.levelCap+20)+' · 兵書 '+cost:'Lv. '+progress.levelCap+' 可突破',!atCap||state.manuals<cost);
      }
      grow('star',progress.stars>=model.rules.maxStars?'星級已滿':'升星 · 碎片 '+model.starCost(progress.stars),progress.stars>=model.rules.maxStars||progress.fragments<model.starCost(progress.stars));
      const skillPrice=model.skillCost(progress.skillLevel);
      grow('skill',progress.skillLevel>=model.rules.maxSkillLevel?'特技已滿':progress.skillLevel>=progress.skillCap?'Lv. '+(progress.skillLevel*5)+' 解鎖下級特技':'特技升級 · 兵書 '+skillPrice,progress.skillLevel>=progress.skillCap||state.manuals<skillPrice);
      grow('exclusive',progress.exclusive?'武魂已覺醒':progress.level<20||progress.stars<3?'Lv.20 / 3 星解鎖武魂':'覺醒武魂 · 兵書 '+model.rules.exclusiveCost,progress.exclusive||progress.level<20||progress.stars<3||state.manuals<model.rules.exclusiveCost);
      const nobilityPanel=document.createElement('div');nobilityPanel.className='general-nobility';
      const rankName=document.createElement('strong');rankName.textContent='軍功爵位 · '+nobility.current.title;
      const merit=document.createElement('small');merit.textContent='累積軍功 '+nobility.merit+(nobility.next?' / '+nobility.next.merit:' · 已達最高爵位');
      const bonus=document.createElement('small');bonus.textContent='五維 +'+nobility.current.stats+'% · 帶兵上限 +'+nobility.current.capacity+'%';
      nobilityPanel.append(rankName,merit,bonus);
      if(nobility.next){
        const bar=document.createElement('progress');bar.max=nobility.next.merit;bar.value=Math.min(nobility.merit,nobility.next.merit);bar.setAttribute('aria-label',c.name+' 軍功');nobilityPanel.append(bar);
        const req=document.createElement('small');req.textContent='下一階 '+nobility.next.title+' · 需 Lv.'+nobility.next.level+'、銀兩 '+nobility.next.silver+' · 五維 +'+nobility.next.stats+'%、帶兵 +'+nobility.next.capacity+'%';
        const promote=document.createElement('button');promote.type='button';promote.dataset.general=c.id;promote.dataset.growth='nobility';promote.textContent=nobility.allowed?'冊封 '+nobility.next.title:nobility.reason==='merit'?'軍功不足':nobility.reason==='level'?'等級不足':'銀兩不足';promote.disabled=!nobility.allowed;promote.addEventListener('click',()=>updateGrowth(c,'nobility'));nobilityPanel.append(req,promote);
      }
      info.append(nobilityPanel);
      const equip=document.createElement('button');equip.type='button';equip.className='general-equip-link';equip.textContent='武將穿戴 →';equip.addEventListener('click',()=>window.sangoGearView?.openOwner(c.id));controls.append(equip);
      info.append(controls);
    }
    article.append(portrait,info);
    return article;
  }

  function renderBonds(){
    const evaluated=window.SangoBonds.evaluate(model.deployment(state));
    const enabled=evaluated.filter(b=>b.active);
    $('formation-bond-count').textContent=enabled.length+' / '+evaluated.length+' 組已啟用';
    $('formation-bond-list').replaceChildren(...evaluated.map(b=>{
      const box=document.createElement('article');box.className='bond-card'+(b.active?' active':'');
      const top=document.createElement('div');top.className='bond-card-top';
      const name=document.createElement('h4');name.textContent=b.name;
      const status=document.createElement('span');status.className='bond-status';status.textContent=b.active?'已啟用':b.progress+' / '+b.count;
      top.append(name,status);
      const requirement=document.createElement('p');requirement.className='bond-requirement';requirement.textContent=b.requirement;
      const progress=document.createElement('div');progress.className='bond-progress';
      progress.setAttribute('aria-label','已配置 '+b.progress+' / '+b.count+' 位所需武將');
      for(let i=0;i<b.count;i++){const pip=document.createElement('i');pip.className=i<b.progress?'filled':'';progress.append(pip);}
      const effect=document.createElement('p');effect.className='bond-effect';effect.textContent=b.description;
      box.append(top,requirement,progress,effect);return box;
    }));
  }

  function settleState(){
    const trained=model.palaceModel.settle(state.palace),researched=model.settleResearch(state),built=window.SangoCity?.settle(state.city),territory=model.settleWorld(state),daily=model.syncMissions(state);
    const reports=model.reign?.settle(state);
    const stories=model.settleChronicles(state);
    const journey=imperial?.sync(state);
    const changed=Boolean(trained||researched||built||territory||daily||reports||stories||journey);
    if(changed)save();
    return changed;
  }
  function gearDrawTotal(){return window.tideForge?.gearState?.()?.gearDrawTotal??0;}
  function renderMissionBadge(){const q=model.missionStatus(state,gearDrawTotal()),n=q.dailyClaimable+q.achievementClaimable;$('mission-badge').textContent=n?' '+n:'';$('mission-badge').hidden=!n;}
  function render(drawOnly=false){
    settleState();renderMissionBadge();
    const perks=model.perksStatus(state);const odds=model.generalRates(perks.lifetime);
    $('summon-odds').textContent='藍色 '+odds.blue+'% · 紫色 '+odds.purple+'% · 金色 '+odds.gold+'% · 橘色 '+odds.orange+'%'+(perks.lifetime?'（終生卡加成）':'');
    $('vip-badge').textContent='VIP '+perks.level;
    $('summon-tickets').textContent=state.tickets;
    $('diamond-balance').textContent=state.diamonds;
    const blocked=!storageAvailable||!!window.sangoSaveBlocked;
    $('summon-one').disabled=blocked||state.tickets<1;
    $('summon-ten').disabled=blocked||state.tickets<10;
    $('summon-storage').hidden=!blocked;
    $('summon-refill').disabled=blocked;
    $('summon-refill').hidden=!state.testMode;
    const found=Object.keys(state.owned).length;
    $('collection-count').textContent='已收錄 '+found+' / '+model.allCards(state).length+' 位武將　·　累計招募 '+state.total+' 次';
    $('summon-summary').textContent=state.last.length?'最近招募 '+state.last.length+' 次，獲得 '+state.last.filter(x=>x.fresh).length+' 位新武將。':'尚未招募武將。';
    $('summon-view').dataset.hasResults=String(state.last.length>0);
    $('summon-results').dataset.count=String(state.last.length);
    $('summon-results').replaceChildren(...state.last.map(r=>summonCard(model.cards.find(c=>c.id===r.id),r.fresh)));
    if(drawOnly===true&&window.location?.hash==='#summon'){
      window.sangoGuide?.refresh();
      return;
    }
    renderFormation();
    renderBonds();
    const visible=model.allCards(state).filter(c=>(filter==='all'||c.quality===filter)&&(!$('owned-only').checked||state.owned[c.id])).sort((a,b)=>qualityRank[a.quality]-qualityRank[b.quality]);
    $('collection-grid').replaceChildren(...visible.map(c=>card(c)));
    $('collection-empty').hidden=visible.length>0;
    window.sangoBattlePreview?.();
    window.sangoCampaignView?.render();
    window.sangoGearView?.render();
    window.sangoCityView?.render();
    window.sangoPalaceView?.render();
    window.sangoTravelView?.render();
    window.sangoTroopsView?.render();
    window.sangoWorldView?.render();
    window.sangoShopView?.render();
    window.sangoSettingsView?.render();
    window.sangoResearchView?.render();
    window.sangoMissionView?.render();
    window.reignView?.render();
    window.imperialView?.refresh();
    window.sangoGuide?.refresh();
  }
  function summon(n){
    if(!storageAvailable||window.sangoSaveBlocked||!model.draw(state,n))return;
    if(!save()){
      if(lastSaved)state=model.restore(JSON.parse(lastSaved));
      render(true);
      return;
    }
    render(true);
    $('summon-results').classList.remove('revealed');
    // Restart the short reveal animation without delaying the actual result.
    void $('summon-results').offsetWidth;
    $('summon-results').classList.add('revealed');
  }
  $('summon-one').addEventListener('click',()=>summon(1));
  $('summon-ten').addEventListener('click',()=>summon(10));
  $('summon-refill').addEventListener('click',()=>{if(!state.testMode||!storageAvailable)return;state.tickets+=10;save();render(true);});
  for(const b of document.querySelectorAll('[data-filter]')){
    b.addEventListener('click',()=>{filter=b.dataset.filter;for(const other of document.querySelectorAll('[data-filter]'))other.setAttribute('aria-pressed',String(other===b));render();});
  }
  $('formation-quality-filter').addEventListener('change',renderFormation);
  $('owned-only').addEventListener('change',render);
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){state=load();render();}});
  window.sangoGenerals={render,isTraveling:id=>model.isTraveling(state,id),travelState:()=>{settleState();return model.travelStatus(state);},travelStart:(id,region)=>{if(window.troopsLocked?.()||!model.travelStart(state,id,region))return false;save();render();return true;},travelClaim:()=>{const result=model.travelClaim(state);if(result){save();render();}return result;},inviteImmortal:id=>{if(!model.inviteImmortal(state,id))return false;save();render();return true;},castImmortal:(id,target)=>{const result=model.castImmortal(state,id,target);if(result){save();render();}return result;},palaceState:()=>{settleState();return model.palaceStatus(state);},nationState:()=>{settleState();return model.nationStatus(state);},nationPromote:()=>{const result=model.nationPromote(state);if(result){save();render();}return result;},nationRename:(field,text)=>{if(!model.nationRename(state,field,text))return false;save();render();return true;},courtAppoint:(office,id)=>{if(!model.courtAppoint(state,office,id))return false;save();render();return true;},palaceSelection:()=>{const result=model.palaceSelection(state);if(result){save();render();}return result;},palaceLeisure:(action,id,target)=>{const result=model.palaceLeisure(state,action,id,target);if(result){save();render();}return result;},palaceTreasure:(action,id,target)=>{const result=model.palaceTreasure(state,action,id,target);if(result){save();render();}return result;},palaceAbility:(id,key)=>{if(!model.palaceAbility(state,id,key))return false;save();render();return true;},palaceDuty:(id,action)=>{const result=model.palaceDuty(state,id,action);if(result){save();render();}return result;},palaceInvest:(id,action)=>{if(!model.palaceInvest(state,id,action))return false;save();render();return true;},palaceClan:(id,action,target)=>{if(!model.palaceClan(state,id,action,target))return false;save();render();return true;},palaceFief:(id,city)=>{if(!model.palaceFief(state,id,city))return false;save();render();return true;},palacePromote:id=>{if(!model.palacePromote(state,id))return false;save();render();return true;},palaceConceive:id=>{if(!model.palaceConceive(state,id))return false;save();render();return true;},palaceRecruit:id=>{if(!model.palaceRecruit(state,id))return false;save();render();return true;},palaceInteract:(id,action)=>{const result=model.palaceInteract(state,id,action);if(result){save();render();}return result;},startPalaceTraining:(id,subject)=>{if(!model.startPalaceTraining(state,id,subject))return false;save();render();return true;},graduatePalace:(id,role)=>{if(!model.graduatePalace(state,id,role))return false;save();render();return true;},missionState:()=>{settleState();return model.missionStatus(state,gearDrawTotal());},recordMission:(id,n=1)=>{if(!model.recordMission(state,id,n))return false;save();renderMissionBadge();window.sangoMissionView?.render();return true;},claimMission:(type,id)=>{settleState();const reward=model.claimMission(state,type,id,gearDrawTotal());if(reward){save();render();}return reward;},claimAllMissions:kind=>{settleState();const result=model.claimAllMissions(state,kind,gearDrawTotal());if(result){save();render();}return result;},researchState:()=>{settleState();return model.researchStatus(state);},startResearch:id=>{settleState();if(!model.startResearch(state,id))return false;save();render();return true;},perksState:()=>{settleState();return model.perksStatus(state);},buyCard:type=>{if(!model.buyCard(state,type))return false;save();render();return true;},claimCard:type=>{const amount=model.claimCard(state,type);if(amount){save();render();}return amount;},testVip:()=>{if(!state.testMode)return false;model.addVipExp(state,1000);save();render();return true;},isTestMode:()=>state.testMode,setTestMode:value=>{state.testMode=Boolean(value);save();render();window.tideForge?.refresh?.();},testResources:()=>{if(!state.testMode)return false;state.city.grain+=1000;state.city.silver+=1000;state.manuals+=100;save();render();return true;},testDiamonds:()=>{if(!state.testMode)return false;state.diamonds+=1000;save();render();return true;},testGenerals:()=>{if(!state.testMode)return false;state.tickets+=10;summon(10);return true;},worldMarch:(id,from)=>{if(!model.worldMarch(state,id,from))return false;save();render();return true;},cancelMarch:()=>{if(!window.SangoWorld.cancelMarch(state.world))return false;save();render();return true;},useSpeed:(id,building)=>{if(!model.useSpeed(state,id,Date.now(),building))return false;save();render();return true;},shopState:()=>({diamonds:state.diamonds,accelerators:state.shop.accelerators,constructionSpeed:state.shop.constructionSpeed,marchSpeed:state.shop.marchSpeed,researchSpeed:state.shop.researchSpeed,speedStocks:Object.fromEntries(Object.keys(model.speedItems).map(id=>[id,state.shop[id]])),goods:model.shopOffers(state,'goods'),fragments:model.shopOffers(state,'fragments').map(o=>({...o,owned:!!state.owned[o.id],fragments:model.progress(state,o.id).fragments})),weapons:model.shopOffers(state,'weapons')}),shopBuy:(section,id)=>{if(!model.shopBuy(state,section,id,(kind,item)=>window.tideForge?.shopGrant?.(kind,item)))return false;save();render();return true;},shopRefresh:section=>{if(!model.shopRefresh(state,section))return false;save();render();return true;},useAccelerator:()=>{const reward=model.cityAccelerate(state);if(!reward)return null;save();render();return reward;},worldState:()=>{settleState();return JSON.parse(JSON.stringify({...state.world,marchCostReduction:model.techBenefits(state).marchCost,transferSpeed:model.perksStatus(state).benefits.march+model.techBenefits(state).marchSpeed}));},worldQuote:(id,from)=>{settleState();return model.worldQuote(state,id,from);},worldBegin:(id,from)=>{const result=model.worldBegin(state,id,from);if(result){save();render();}return result;},worldCancel:attempt=>{if(!model.worldCancel(state,attempt))return false;save();render();return true;},worldFinish:(attempt,won)=>{const result=model.worldFinish(state,attempt,won);if(result){save();render();}return result;},worldUpgrade:(id,key)=>{if(!model.worldUpgrade(state,id,key))return false;save();render();return true;},worldRelocate:id=>{if(window.troopsLocked?.()||!model.worldRelocate(state,id))return false;save();render();return true;},worldGarrison:(id,type,n)=>{if(window.troopsLocked?.()||!model.worldGarrison(state,id,type,n))return false;save();render();return true;},worldGuard:(id,who)=>{if(window.troopsLocked?.()||!model.worldGuard(state,id,who))return false;save();render();return true;},worldTransfer:(from,to,type,n)=>{if(window.troopsLocked?.()||!model.worldTransfer(state,from,to,type,n))return false;save();render();return true;},worldAutoRefill:(id,on)=>{if(!model.worldAutoRefill(state,id,on))return false;save();render();return true;},worldStation:(id,general)=>{if(window.troopsLocked?.()||!model.worldStation(state,id,general))return false;save();render();return true;},worldCollect:()=>{const result=model.worldCollect(state);save();render();return result;},armyState:()=>JSON.parse(JSON.stringify(state.army)),trainTroops:(type,n)=>{if(!model.trainTroops(state,type,n))return false;save();render();return true;},recruitTroops:(type,n)=>{if(!model.recruitTroops(state,type,n))return false;save();render();return true;},assignTroops:(id,type,n)=>{if(window.troopsLocked?.()||!model.assignTroops(state,id,type,n))return false;save();render();return true;},loseTroops:(id,type,n)=>{const lost=model.loseTroops(state,id,type,n);if(lost)save();return lost;},cityState:()=>{settleState();const p=model.perksStatus(state),b=model.techBenefits(state);return JSON.parse(JSON.stringify({...state.city,capital:state.world.capital,queueLimit:p.queueLimit,buildReduction:p.benefits.construction+b.buildSpeed,buildCostReduction:b.buildCost,troopCapacityBonus:b.capacity,researchQueue:!!b.engineering}));},cityCollect:()=>{const result=model.cityCollect(state);save();render();return result;},cityUpgrade:id=>{if(!model.cityUpgrade(state,id))return false;save();render();return true;},cityTavern:()=>{const result=model.cityTavern(state);if(result){save();render();}return result;},cityCraft:()=>{settleState();const q=window.SangoCity.craftQuote(state.city);if(!q.allowed||!window.tideForge?.cityCraft)return null;const result=window.tideForge.cityCraft(q.level);if(!result)return null;window.SangoCity.spendCraft(state.city);save();render();return result;},leader:()=>model.leader(state),team:()=>{settleState();return model.deployment(state);},ownedGenerals:()=>model.ownedGenerals(state),campaignProgress:()=>state.campaign,expeditionState:()=>{settleState();return model.expeditionStatus(state);},expeditionQuote:(id,n,mode)=>model.expeditionQuote(state,id,n,mode),startExpedition:(id,n,mode)=>{if(!storageAvailable||window.troopsLocked?.()||!model.startExpedition(state,id,n,mode))return false;save();if(storageAvailable&&mode==='sweep'){const reward=model.claimExpedition(state,(...args)=>window.tideForge?.expeditionLoot?.(...args));if(reward)save();}render();return true;},claimExpedition:()=>{if(!storageAvailable)return null;const reward=model.claimExpedition(state,(...args)=>window.tideForge?.expeditionLoot?.(...args));if(reward){save();render();}return reward;},rewardChallenge:(attempt,target,participants)=>{const result=model.rewardChallenge(state,attempt,target,Date.now(),participants);if(result){save();render();}return result;},rewardChapter:(id,time,participants)=>{const result=model.clearChapter(state,id,time,participants);if(result){save();render();}return result;},rewardVictory:participants=>{const merits=model.awardMerit(state,participants,model.nobilityModel.rewards.trial);model.recordMission(state,'wins');state.diamonds+=20;state.manuals+=model.rules.manualsPerWin;save();render();return Array.isArray(participants)?{manuals:model.rules.manualsPerWin,merits}:model.rules.manualsPerWin;}};

  window.sangoGenerals.reignStatus=()=>({...model.reign.status(state,model.ownedGenerals(state)),stories:model.chronicles.status(state)});
  if(imperial){
    const safe=()=>storageAvailable&&!window.sangoSaveBlocked;
    const canArrange=()=>safe()&&!window.troopsLocked?.();
    window.imperialGame={
      resume(){
        settleState();
        const now=Date.now(),r=state.imperial;
        if(!report||departed)report=imperial.report(state,departed?.stats,departed?.at||now,now);
        const newDay=r.seen<imperial.day(now);
        const popup=Boolean(departed&&newDay);
        departed=null;
        r.last=now;r.seen=Math.max(r.seen,imperial.day(now));
        if(newDay)save();
        return popup;
      },
      pause(){
        if(!safe()||departed)return;
        state.imperial.last=Date.now();
        departed={at:state.imperial.last,stats:imperial.snapshot(state)};
      },
      road:()=>imperial.road(state),
      summary(){
        settleState();
        const now=Date.now(),s=state;
        return {report,resources:imperial.available(s,now),missions:model.missionStatus(s,gearDrawTotal()),
          raid:s.world.raid&&window.SangoWorld.cities[s.world.raid.id].name,
          travel:s.travel.job?.finishAt<=now,expedition:s.expedition.job?.finishAt<=now,
          court:model.reign.status(s,[],now).pending,stories:s.chronicles?.threads.filter(t=>t.phase==='choice').length||0,
          perks:model.perksStatus(s),safe:safe()};
      },
      claim(id,choice){
        if(!safe())return null;
        const reward=imperial.claim(state,id,choice,model,()=>window.tideForge.roadWeapon());
        if(!reward||!save())return null;
        render();return reward;
      },
      collect(){
        if(!safe())return null;
        settleState();
        const now=Date.now(),total={};
        function add(values){for(const [k,n] of Object.entries(values||{}))if(n)total[k]=(total[k]||0)+n;}
        add(model.cityCollect(state,now));add(model.worldCollect(state,now));
        for(const kind of ['daily','achievement'])add(model.claimAllMissions(state,kind,gearDrawTotal(),now)?.reward);
        for(const card of ['monthly','lifetime'])add({diamonds:model.claimCard(state,card,now)});
        if(!save())return null;
        render();return total;
      },
      recommend(){
        if(!canArrange())return null;
        const gear=window.tideForge.gearState();
        return imperial.recommend(state,model,team=>window.TideRefinement.gear.applyTeam(gear,team,model.duelProfile,window.TideRefinement.bonus));
      },
      deploy(ids){
        if(!canArrange()||!Array.isArray(ids)||!ids.length||ids.length>3)return false;
        const trial={...state,lineup:[null,null,null]};
        if(!ids.every((id,i)=>id&&model.assign(trial,i,id)))return false;
        state.lineup=trial.lineup;
        if(!save())return false;
        render();return true;
      }
    };
  }
  window.sangoGenerals.resolveStory=(id,path)=>{
    settleState();
    const ok=model.chronicles.decide(state,id,path);
    if(ok)save();
    render();
    return ok;
  };
  window.sangoGenerals.guideProgress=()=>{
    const chapter=window.SangoCampaign.chapters[0];
    const deployed=state.lineup.find(id=>id&&state.owned[id]);
    return {
      hasHero:Object.keys(state.owned).some(id=>state.owned[id]>0),
      tickets:state.tickets,
      deployed:deployed?model.allCards(state).find(h=>h.id===deployed)?.name:null,
      wins:state.campaign.clears[chapter.id]?.count||0
    };
  };
  window.sangoGenerals.issueDecree=(date,id,index)=>{
    settleState();
    const result=model.issueDecree(state,date,id,index);
    if(result)save();
    render();
    return result;
  };
  window.setInterval?.(()=>{if(settleState())render();},1000);
  render();
})();
