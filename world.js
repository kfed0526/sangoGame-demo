(()=>{
  'use strict';
  const model=window.SangoWorld,$=id=>document.getElementById(id);
  const names={home:'我軍',wei:'魏',shu:'蜀',wu:'吳',yuan:'袁'};
  const make=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
  const countdown=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  const fmt=n=>n.toLocaleString('zh-TW');
  const notice=text=>{$('world-notice').textContent=text;};
  const button=(label,fn,disabled=false,cls='city-primary')=>{const b=make('button',cls,label);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;};
  let selected=null,origin=null,guardQuality='all',tierFilter='all',kindFilter='all',marchTimer=null,marchReady=false,localTimer=null,alertTimer=null,alertKey='',localSpeed='',transferKey='',transferTimers=[],reportOpen=false;
  function updatePending(state){
    const p=model.preview(state);$('world-pending').textContent='糧 '+fmt(p.grain)+' · 銀 '+fmt(p.silver)+' · 兵書 '+fmt(p.manuals);
    $('world-collect').disabled=!Object.values(p).some(Boolean);
  }
  function renderAlert(state){
    const el=$('world-alert'),r=state.raid,last=state.lastRaid;alertTimer=null;
    alertKey=(r?.id??'')+':'+(r?.finishAt??state.nextRaidAt)+':'+(last?.at??'');el.dataset.active=String(Boolean(r));
    const reports=make('details','world-reports');reports.open=reportOpen;reports.addEventListener('toggle',()=>{reportOpen=reports.open;});reports.append(make('summary','','守城戰報（'+(state.raidReports?.length??0)+'）'));
    if(!state.raidReports?.length)reports.append(make('p','','目前沒有守城戰報。'));
    for(const report of [...(state.raidReports??[])].reverse()){const row=make('article','world-report');row.append(make('strong','',model.cities[report.id].name+' · '+(report.won?'守城成功':'守城失利')),make('small','',new Date(report.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})),make('span','',model.cities[report.from].name+'來襲 · 敵軍 '+fmt(report.strength)+' / 我軍 '+fmt(report.defense)),make('span','','駐軍損失 '+fmt(report.loss??0)+' 人'+(report.won?'':' · 城防受損、產量減半 30 分鐘')));reports.append(row);}
    if(r){const c=model.cities[r.id];alertTimer=make('strong','','敵軍反攻 · '+c.name+' · '+countdown(r.finishAt-Date.now()));const info=make('span','',model.cities[r.from].name+' 來襲　敵軍 '+r.strength+' / 守城戰力 '+model.defense(state,r.id));el.replaceChildren(alertTimer,info,button('查看防守',()=>openManagement(r.id),false,'city-action'),reports);return;}
    const next=state.nextRaidAt;alertTimer=next?make('strong','','下一次反攻預警 '+countdown(next-Date.now())):null;
    const line=make('span','',last?(model.cities[last.id].name+' 上次守城'+(last.won?'成功':'失利')+' · 守城 '+last.defense+' / 敵軍 '+last.strength+(last.loss?' · 駐軍損失 '+fmt(last.loss):'')):(next?'邊境警戒中，反攻前有 5 分鐘備戰時間。':'目前沒有邊境反攻威脅。'));
    el.replaceChildren(...(alertTimer?[alertTimer,line,reports]:[line,reports]));
  }
  function renderLocal(state,city,c){
    const api=window.sangoGenerals,local=state.territories[c.id],panel=make('section','world-local');localTimer=null;
    panel.append(make('h4','','領地建設'),make('p','','獨立於主城建築；每城 1 個施工隊列，最高 Lv.'+model.localMax+'。'));
    const defense=make('div','world-defense');defense.append(make('span','','守城戰力'),make('strong','',fmt(model.defense(state,c.id))),make('small','',local.disruptedUntil>Date.now()?'反攻損傷：產量減半 '+countdown(local.disruptedUntil-Date.now()):state.raid?.id===c.id?'敵軍戰力 '+state.raid.strength:'城防與太守、駐軍共同計算'));panel.append(defense);
    const grid=make('div','world-local-grid');
    for(const [key,b] of Object.entries(model.localBuildings)){const q=model.upgradeQuote(state,city,c.id,key),cell=make('article','world-local-building');cell.dataset.localBuilding=key;
      if(c.id!==state.capital)cell.append(branchPicture(branchArt[key]));
      const active=local.job?.key===key;cell.append(make('strong','',b.name+' Lv.'+q.level),make('small','',key==='wall'?'城防每級 +45 戰力':key==='barracks'?'每級增加基礎駐軍上限 10%':'每級提高本城對應產量 15%'));
      if(active)cell.append(make('small','world-building-active','施工至 Lv.'+local.job.target));
      else cell.append(make('small','','糧 '+fmt(q.cost.grain)+' · 銀 '+fmt(q.cost.silver)),button(q.allowed?'升級 · '+countdown(q.duration):q.reason==='max'?'已滿級':q.reason==='busy'?'隊列已滿':'資源不足',()=>{if(api.worldUpgrade(c.id,key))managementNotice(c.name+' '+b.name+' 開始施工。');},!q.allowed,'city-action'));
      grid.append(cell);
    }panel.append(grid);
    if(local.job){const job=local.job;localTimer=make('strong','world-local-timer',model.localBuildings[job.key].name+' · '+countdown(job.finishAt-Date.now()));panel.append(localTimer);
      const picks=window.SangoGenerals.speedOptions('constructionSpeed',api.shopState()),select=make('select','speed-select');select.setAttribute('aria-label','領地建設加速');for(const x of picks){const o=make('option','',x.minutes+' 分鐘（'+x.count+'）');o.value=x.id;o.disabled=!x.count;select.append(o);}select.value=picks.find(x=>x.id===localSpeed&&x.count)?.id??picks.find(x=>x.count)?.id??picks[0].id;select.disabled=!picks.some(x=>x.count);
      const use=button('領地建設加速',()=>{if(api.useSpeed(select.value,'territory:'+c.id))managementNotice(c.name+' 已使用建設加速符。');},false,'city-action');const sync=()=>{localSpeed=select.value;const p=picks.find(x=>x.id===select.value);use.disabled=!p?.count;use.textContent='領地加速 −'+(p?.minutes??1)+' 分鐘';};select.addEventListener('change',sync);sync();panel.append(select,use);
    }return panel;
  }
  function renderGarrison(state,c,heroes,team,city,locked){
    const api=window.sangoGenerals,troops=window.SangoTroops,l=state.territories[c.id],army=api.armyState(),panel=make('section','world-local world-station');
    const cap=model.garrisonCapacity(state,c.id),count=model.garrisonCount(state,c.id),incoming=model.incoming(state,c.id);
    panel.append(make('h4','','據點駐軍'),make('p','', '兵力 '+fmt(count)+' / '+fmt(cap)+(incoming?' · 調入中 '+fmt(incoming):'')+' · 守將 '+l.guards.length+' / '+model.guardLimit(c.id)));
    const progress=make('progress','world-garrison-progress');progress.max=cap;progress.value=count;panel.append(progress);
    const list=make('div','world-garrison-units');for(const [type,n] of Object.entries(l.army))if(n)list.append(make('span','',troops.types[type].name+' '+fmt(n)));if(!count)list.append(make('span','','尚未派駐兵力'));panel.append(list);
    const form=make('div','world-station-form'),type=make('select',''),qty=make('input',''),hint=make('small','');qty.type='number';qty.min='1';qty.value='100';qty.setAttribute('aria-label','駐軍人數');type.setAttribute('aria-label','駐軍兵種');
    for(const id of troops.unitIds){if(!army.reserve[id]&&!l.army[id])continue;const o=make('option','',troops.types[id].name+'（預備 '+fmt(army.reserve[id]??0)+'）');o.value=id;type.append(o);}if(!type.children.length){const o=make('option','','無可用士兵');o.value='';type.append(o);}type.value=type.children[0].value;
    const add=button('增派駐軍',()=>{if(api.worldGarrison(c.id,type.value,Number(qty.value)))managementNotice(c.name+' 已增派駐軍。');else managementNotice('無法增派，請確認人數及容量。');},locked,'city-action');
    const remove=button('撤回兵庫',()=>{if(api.worldGarrison(c.id,type.value,-Number(qty.value)))managementNotice(c.name+' 駐軍已撤回兵庫。');else managementNotice('無法撤回，請確認兵力及兵庫空間。');},locked,'city-action');
    const target=make('select','');target.setAttribute('aria-label','調兵目的地');const empty=make('option','','選擇調兵目的地');empty.value='';target.append(empty);for(const id of state.owned){if(id===c.id)continue;const o=make('option','',model.cities[id].name+'（可容 '+fmt(model.freeSpace(state,id))+'）');o.value=id;target.append(o);}target.value='';
    const transfer=button('出發調兵',()=>{if(api.worldTransfer(c.id,target.value,type.value,Number(qty.value)))managementNotice('調兵已出發，抵達後自動入城。');else managementNotice('無法調兵，請確認目的地及兵力。');},true,'city-action');
    const sync=()=>{const id=type.value,n=Number(qty.value),max=Math.min(model.freeSpace(state,c.id),army.reserve[id]??0),own=l.army[id]??0,back=Math.min(own,troops.campCapacity(city.levels.barracks)-troops.total(army)),valid=Number.isSafeInteger(n)&&n>0,q=model.transferQuote(state,c.id,target.value,id,n,state.transferSpeed??0);
      hint.textContent='可增派 '+fmt(max)+' · 可撤回 '+fmt(Math.max(0,back))+(q?.allowed?' · 調兵約 '+countdown(q.duration):'');add.disabled=locked||!valid||n>max;remove.disabled=locked||!valid||n>back;transfer.disabled=locked||!q?.allowed;};
    type.addEventListener('change',sync);qty.addEventListener('input',sync);target.addEventListener('change',sync);sync();form.append(type,qty,add,remove,target,transfer,hint);panel.append(form);
    const recruit=make('a','library-link','前往兵營招募預備兵 →');recruit.href='#troops';panel.append(recruit);
    const refill=make('label','world-auto-refill'),toggle=make('input','');toggle.type='checkbox';toggle.checked=l.autoRefill;toggle.addEventListener('change',()=>api.worldAutoRefill(c.id,toggle.checked));refill.append(toggle,make('span','','反攻後自動補充傷亡（消耗預備兵）'));panel.append(refill);
    const pending=Object.values(l.refill).reduce((a,b)=>a+b,0);if(pending)panel.append(make('small','','待補兵力 '+fmt(pending)));
    panel.append(make('h4','','守將'));
    const guards=make('div','world-guard-list');for(const id of l.guards){const h=heroes.find(h=>h.id===id),row=make('div','world-guard-row');row.append(make('strong','',h?.name??id),button('解除駐守',()=>api.worldGuard(c.id,id),locked,'city-action'));guards.append(row);}panel.append(guards);
    const picker=make('select','');picker.setAttribute('aria-label','選擇守將');const blank=make('option','','選擇未上陣武將');blank.value='';picker.append(blank);
    for(const h of window.SangoGenerals.orderedGenerals(heroes,team,'all','')){if(api.isTraveling?.(h.id)||model.stationed(state,h.id)||team.some(m=>!m.trial&&m.id===h.id))continue;const o=make('option','',window.SangoGenerals.generalOptionLabel(h,team));o.value=h.id;picker.append(o);}picker.value='';
    const assign=button('派任守將',()=>{if(api.worldGuard(c.id,picker.value))managementNotice('已派任守將。');},true,'city-action');picker.addEventListener('change',()=>{assign.disabled=locked||!picker.value||l.guards.length>=model.guardLimit(c.id);});panel.append(picker,assign);
    transferTimers=[];for(const t of state.transfers){if(t.from!==c.id&&t.to!==c.id)continue;const row=make('div','world-transfer-row'),time=make('small','',countdown(t.finishAt-Date.now()));row.append(make('span','',model.cities[t.from].name+' → '+model.cities[t.to].name+' · '+troops.types[t.type].name+' '+fmt(t.count)),time);transferTimers.push({time,finish:t.finishAt});panel.append(row);}
    return panel;
  }
  const managementNotice=text=>{$('city-notice').textContent=text;};
  let managementId=null,managementRoot=null,managementSnapshot='';
  function managementKey(state,id){return JSON.stringify([state.capital,state.owned,state.territories[id],state.garrisons[id],state.governors[id],state.royalFiefs?.[id],state.techProduction,state.transfers,state.raid,state.lastRaid]);}
  function openManagement(id){window.sangoCityView?.openTerritory(id);if(window.location)window.location.hash='city';}
  function renderSpecial(detail,state,c,city,recruit){
    const owned=state.owned.includes(c.id),api=window.sangoGenerals;
    const specialId=window.SangoTroops.specialIds.find(id=>window.SangoTroops.types[id].specialCity===c.id);
    if(specialId){const tm=window.SangoTroops,t=tm.types[specialId],panel=make('section','world-local world-special-recruit');panel.append(make('h4','','特殊兵種 · '+t.name+' '+t.tierLabel),make('p','',t.description+' · '+(owned?'已占領，可招募':'攻占'+c.name+'後解鎖招募')));
      if(owned&&recruit){const army=api.armyState(),actions=make('div','troop-recruit-actions');for(const n of [50,100]){const q=tm.recruitQuote(army,city,specialId,n,state.owned),row=make('div','troop-recruit-option');row.append(button('招募 '+n+' 人',()=>{if(api.recruitTroops(specialId,n))managementNotice('已招募 '+n+' 名'+t.name+'。');},!q.allowed,'city-action'),make('small','',fmt(q.grain)+' 糧 / '+fmt(q.silver)+' 銀'));actions.append(row);}panel.append(actions);}detail.append(panel);}
  }
  const branchArt={farm:'farm',market:'tavern',academy:'academy',wall:'overview',barracks:'barracks'};
  function branchPicture(art,hero){
    const frame=make('span','branch-picture');
    frame.setAttribute('aria-hidden','true');
    const picture=make('span',hero?'branch-governor':'city-atlas city-art-'+art);
    if(hero){
      window.SangoGenerals.decoratePortrait(picture,hero);
      if(window.SangoGenerals.portraitSpec(hero)?.key==='generals-reinforcements')picture.classList.add('square-frame');
    }
    frame.append(picture);
    return frame;
  }
  function branchScene(state,c,heroes,buildings,station,guard){
    const scene=make('section','branch-scene'),head=make('div','world-detail-head world-city-art');
    head.style.setProperty('--city-art','url("art/world-'+c.art+'.png")');
    head.dataset.city=c.id;
    const local=state.territories[c.id],raid=state.raid?.id===c.id;
    const status=make('span','world-status '+(raid?'branch-warning':'controlled'),raid?'敵軍來襲':'分城');
    head.append(status,make('h3','',c.name),make('span','world-city-tier','Lv.'+c.level+' · '+model.difficulty(c.id).name+' · 守城戰力 '+fmt(model.defense(state,c.id))));
    const links=make('div','branch-links');
    const governor=heroes.find(h=>h.id===state.garrisons[c.id]);
    function entrance(label,caption,art,target,hero){
      target.tabIndex=-1;
      const link=button('',()=>{
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
      },false,'branch-link');
      const copy=make('span','branch-caption');
      copy.append(make('strong','',label),make('small','',caption));
      link.append(branchPicture(art,hero),copy);
      links.append(link);
    }
    entrance('領地建設',local.job?model.localBuildings[local.job.key].name+'施工中':'可安排施工','overview',buildings);
    entrance('駐軍調度',fmt(model.garrisonCount(state,c.id))+' / '+fmt(model.garrisonCapacity(state,c.id)),'barracks',station);
    entrance('太守府',governor?governor.name+' · +'+model.governorBonus(state,c.id)+'%':'尚未委任','hall',guard,governor);
    scene.append(head,links);
    return scene;
  }
  function renderManagement(detail,id,state=window.sangoGenerals.worldState()){
    if(!state.owned.includes(id)){detail.replaceChildren();return;}
    const api=window.sangoGenerals,c=model.cities[id],city=api.cityState(),heroes=api.ownedGenerals(),team=api.team(),isCapital=state.capital===id,locked=Boolean(window.troopsLocked?.());
    managementId=id;managementRoot=detail;managementSnapshot=managementKey(state,id);localTimer=null;transferTimers=[];detail.replaceChildren();
    const buildings=renderLocal(state,city,c),station=renderGarrison(state,c,heroes,team,city,locked);
    const guard=make('div','world-garrison');
    if(!isCapital)detail.append(branchScene(state,c,heroes,buildings,station,guard));
    const prod=make('div','world-local');prod.append(make('h4','','每小時領地收益'));const grid=make('div','world-income-grid');for(const [key,label] of [['grain','糧草'],['silver','銀兩'],['manuals','兵書']]){const cell=make('div','');cell.append(make('small','',label),make('strong','',fmt(model.territoryRates(state,id)[key])));grid.append(cell);}prod.append(grid);if(id!==state.capital&&state.royalFiefs?.[id])prod.append(make('p','','皇室封地產量 +'+state.royalFiefs[id]+'%'));detail.append(prod);
    renderSpecial(detail,state,c,city,true);
    detail.append(buildings,station);
      if(!isCapital&&c.kind==='city'){const migration=make('div','world-relocation');const q=model.relocationQuote(state,city,c.id);migration.append(make('h4','','遷都'),make('p','','主城建築、庫存與宮廷完整保留，消耗糧草 '+q.cost.grain+'、銀兩 '+q.cost.silver+'。'));const messages={busy:'行軍、攻城或反攻預警中',resources:'資源不足'};migration.append(button(locked?'戰鬥中不可遷都':q.allowed?'遷都至 '+c.name:messages[q.reason]??'無法遷都',()=>{if(window.confirm('遷都至 '+c.name+'？消耗糧草與銀兩各 500。')&&api.worldRelocate(c.id)){window.sangoCityView?.openTerritory(c.id);managementNotice('主城已遷至 '+c.name+'。');}},locked||!q.allowed));detail.append(migration);}

      guard.append(make('h4','',isCapital?'主城總管':'委任太守'),make('p','',(isCapital?'主城總管產量 +25%':'太守產量 +25～50%，依統率與智力增加')+'；目前 +'+model.governorBonus(state,c.id)+'%。武將須先解除上陣。'));
      const filterLabel=make('label','general-picker-filter','武將品質'),filter=make('select','');
      for(const [value,text] of [['all','全部品質'],['orange','橘色'],['gold','金色'],['purple','紫色'],['blue','藍色']]){const op=make('option','',text);op.value=value;filter.append(op);}
      filter.value=guardQuality;filter.addEventListener('change',()=>{guardQuality=filter.value;renderManagement(detail,c.id,state);});filterLabel.append(filter);
      const select=make('select','');select.setAttribute('aria-label',isCapital?'主城總管':'太守武將');
      const option=make('option','',isCapital?'不任命總管':'不委任太守');option.value='';select.append(option);
      const current=state.garrisons[c.id]??'';
      for(const hero of window.SangoGenerals.orderedGenerals(heroes,team,guardQuality,current)){
        const elsewhere=Object.entries(state.garrisons).some(([id,g])=>id!==c.id&&g===hero.id);
        if(api.isTraveling?.(hero.id)||elsewhere||Object.values(state.territories).some(l=>l.guards.includes(hero.id))||team.some(m=>!m.trial&&m.id===hero.id))continue;
        const op=make('option','general-option '+hero.quality,window.SangoGenerals.generalOptionLabel(hero,team));op.value=hero.id;select.append(op);
      }
      select.value=current;select.disabled=locked;
      const apply=button(isCapital?'確認任命總管':'確認委任太守',()=>{if(api.worldStation(c.id,select.value||null))managementNotice(select.value?(isCapital?'已任命總管至 ':'已委任太守至 ')+c.name+'。':'已解除 '+c.name+(isCapital?' 總管。':' 太守。'));else managementNotice('目前無法變更駐守。');},locked,'city-action');
      guard.append(filterLabel,select,apply);if(locked)guard.append(make('small','','戰鬥中或暫停時不可變更駐守。'));
      const troopsLink=make('a','library-link','前往配置太守隨行部隊 →');troopsLink.href='#troops';guard.append(troopsLink);detail.append(guard);
  }
  function tickManagement(state){
    if(!managementId||!managementRoot)return;
    if(managementSnapshot!==managementKey(state,managementId)){window.sangoCityView?.render();return;}
    if(localTimer&&state.territories[managementId]?.job){const j=state.territories[managementId].job;localTimer.textContent=model.localBuildings[j.key].name+' · '+countdown(j.finishAt-Date.now());}
    for(const t of transferTimers)t.time.textContent=countdown(t.finish-Date.now());
  }
  function matches(c){
    return (tierFilter==='all'||Number(tierFilter)===c.level)&&(kindFilter==='all'||kindFilter===c.kind);
  }
  function renderMap(state){
    const map=$('world-map'),roads=model.links.map(([a,b])=>{
      const from=model.cities[a],to=model.cities[b],dx=to.x-from.x,dy=(to.y-from.y)/1.25;
      const own=state.owned.includes(a)&&state.owned.includes(b);
      const active=(!state.owned.includes(a)&&state.owned.includes(b))||(!state.owned.includes(b)&&state.owned.includes(a));
      const line=make('span','world-road'+(own?' controlled':active?' adjacent':''));
      line.style.left=from.x+'%';line.style.top=from.y+'%';line.style.width=Math.hypot(dx,dy)+'%';line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
      line.setAttribute('aria-hidden','true');return line;
    });
    const nodes=model.ids.map(id=>{
      const c=model.cities[id],owned=state.owned.includes(id),adjacent=model.origins(state,id).length>0;
      const b=button('',()=>{selected=id;origin=null;render();},false,'world-node '+(owned?'controlled':state.war.owners[c.id])+(adjacent?' adjacent':'')+(selected===id?' selected':'')+(state.capital===id?' capital':'')+(state.raid?.id===id?' under-attack':'')+(!matches(c)&&selected!==id?' dimmed':''));
      b.style.left=c.x+'%';b.style.top=c.y+'%';b.style.setProperty('--city-thumbnail','url("art/world-'+c.art+'.png")');b.dataset.city=id;b.dataset.kind=c.kind;b.dataset.mark={city:'城',pass:'關',fort:'寨',port:'港',ferry:'渡'}[c.kind];b.dataset.tier=String(c.level);
      b.setAttribute('aria-label',model.kinds[c.kind]+' '+c.name+'，'+(state.capital===id?'主城':owned?'我軍占領':adjacent?'可攻打':names[state.war.owners[c.id]]+'領地'));
      b.setAttribute('aria-pressed',String(selected===id));
      if(model.weakened(state,id))b.className+=' weakened';b.append(make('strong','',c.name),make('small','',state.capital===id?'主城 · Lv.'+c.level:owned?(state.raid?.id===id?'敵軍來襲':state.garrisons[id]?'太守 · Lv.'+c.level:'我軍 · Lv.'+c.level):names[state.war.owners[c.id]]+' · Lv.'+c.level));
      return b;
    });
    map.replaceChildren(...roads,...nodes);const picker=$('world-city-picker');picker.replaceChildren(...model.ids.filter(id=>id===selected||matches(model.cities[id])).sort((a,b)=>model.cities[a].level-model.cities[b].level).map(id=>{const c=model.cities[id],op=make('option','',model.kinds[c.kind]+' Lv.'+c.level+' '+c.name+(state.owned.includes(id)?'（我軍）':''));op.value=id;return op;}));picker.value=selected;$('world-tier-filter').value=tierFilter;
  }
  function renderDetail(state){
    const api=window.sangoGenerals,c=model.cities[selected],owned=state.owned.includes(c.id),adj=model.origins(state,c.id),city=api.cityState(),heroes=api.ownedGenerals(),team=api.team();
    const isCapital=state.capital===c.id,detail=$('world-detail'),status=make('span','world-status '+(owned?'controlled':state.war.owners[c.id]),isCapital?'主城 · 都城':owned?'已占領':names[state.war.owners[c.id]]+'領地');
    const title=make('h3','',c.name);const head=make('div','world-detail-head world-city-art');head.style.setProperty('--city-art','url("art/world-'+c.art+'.png")');head.dataset.city=c.id;head.append(status,title,make('span','world-city-tier','Lv.'+c.level+' · '+model.difficulty(c.id).name));
    const prod=make('div','world-detail-income');prod.append(make('h4','','每小時領地收益'));
    const grid=make('div','world-income-grid');
    for(const [key,label] of [['grain','糧草'],['silver','銀兩'],['manuals','兵書']]){
      const cell=make('div','');cell.append(make('small','',label),make('strong','',fmt(model.territoryRates(state,c.id)[key])));grid.append(cell);
    }
    prod.append(grid);
    const roads=make('div','site-routes');
    roads.append(make('strong','','相鄰據點'));
    for(const id of model.neighbors(c.id)){
      const n=model.cities[id];
      roads.append(button(n.name+' · '+(state.owned.includes(id)?'我軍':names[state.war.owners[id]]),()=>locate(id),false,'city-action'));
    }
    detail.replaceChildren(head,roads,prod);
    if(model.weakened(state,c.id))head.append(make('strong','war-tired','激戰後 · 守軍基礎生命 −15%'));
    renderSpecial(detail,state,c,city,false);
    marchTimer=null;if(state.march){const m=state.march,remaining=m.finishAt-Date.now(),panel=make('div','world-route');marchReady=remaining<=0;marchTimer=make('p','',remaining>0?'剩餘 '+countdown(remaining):'已抵達，等待攻城');panel.append(make('h4','', '行軍 · '+model.cities[m.from].name+' → '+model.cities[m.id].name),marchTimer);
      const choices=window.SangoGenerals.speedOptions('marchSpeed',api.shopState()),select=make('select','speed-select');select.setAttribute('aria-label','行軍加速時間');for(const x of choices){const op=make('option','',x.minutes+' 分鐘（'+x.count+'）');op.value=x.id;op.disabled=!x.count;select.append(op);}select.value=choices.find(x=>x.count)?.id??choices[0].id;select.disabled=remaining<=0||!choices.some(x=>x.count);const use=button('行軍加速',()=>{if(api.useSpeed(select.value))notice('已使用行軍加速符。');},false,'city-action');const update=()=>{const x=choices.find(x=>x.id===select.value);use.textContent='行軍加速 −'+(x?.minutes??1)+' 分鐘';use.disabled=!x?.count||remaining<=0;};select.addEventListener('change',update);update();panel.append(select,use,button('查看目標',()=>locate(m.id),false,'city-action'),button('取消行軍（不退糧草）',()=>{if(window.confirm('取消行軍？已消耗糧草不退還。')&&api.cancelMarch())notice('已取消行軍。');},false,'city-action'));detail.append(panel);}
    const locked=Boolean(window.troopsLocked?.());
    if(owned){
      const summary=make('div','world-defense');summary.append(make('span','','守城戰力'),make('strong','',fmt(model.defense(state,c.id))),make('small','','駐軍 '+fmt(model.garrisonCount(state,c.id))+' / '+fmt(model.garrisonCapacity(state,c.id))+' 人'));detail.append(summary,button(isCapital?'管理主城 →':c.kind==='city'?'管理分城 →':'管理'+model.kinds[c.kind]+' →',()=>openManagement(c.id),false,'city-primary'));return;
    }
    const enemy=make('div','world-enemy');
    const d=model.difficulty(c.id),encounter=model.encounter(c.id,model.neighbors(c.id)[0]);enemy.append(make('h4','','守軍情報'),make('p','',c.defender+' · 建議武將 Lv.'+c.recommendedLevel),make('p','world-difficulty','攻城難度：'+d.name+' · '+d.waves+' 波敵軍 · '+window.SangoTroops.types[c.troopType].name));const waveList=make('div','world-wave-list');for(const [i,w] of encounter.waves.entries()){const row=make('div','world-wave-row');row.append(make('strong','',String(i+1)+' · '+w.name),make('small','','生命 '+(model.weakened(state,c.id)?Math.round(w.hp*.85):w.hp)+' · 護甲 '+w.armor));waveList.append(row);}enemy.append(waveList);
    detail.append(enemy);
    if(!adj.length){detail.append(make('p','world-locked-copy','尚未連接我軍領地，請先占領相鄰據點。'));return;}
    if(state.march?.id===c.id)origin=state.march.from;
    if(!adj.includes(origin))origin=adj.slice().sort((a,b)=>model.supply(a,c.id)-model.supply(b,c.id))[0];
    const route=make('div','world-route'),label=make('label','','出發據點'),select=make('select','');
    for(const id of adj){const op=make('option','',model.cities[id].name+' · 糧草 '+model.supply(id,c.id,state.marchCostReduction??0));op.value=id;select.append(op);}
    select.value=origin;select.disabled=state.march?.id===c.id;select.addEventListener('change',()=>{origin=select.value;renderDetail(state);});label.append(select);route.append(label);
    const quote=api.worldQuote(c.id,origin);
    route.append(make('p','world-route-cost','行軍消耗 '+fmt(quote.grain)+' 糧草 · 出戰士兵 '+fmt(quote.soldiers)+' 人 · '+countdown(quote.duration)));
    const messages={general:'請先上陣武將',troops:'請先配置士兵',grain:'糧草不足',route:'道路未打通',owned:'已經占領',busy:'已有行軍任務',marching:'行軍途中',active:'戰鬥進行中'};
    const attack=button(locked?'目前戰鬥進行中':quote.allowed?(quote.ready?'進入攻城戰':'發兵行軍'):messages[quote.reason]??'無法攻打',()=>{
      if(quote.ready){if(window.selectWorldAssault(c.id,origin))location.hash='battle';else notice('條件已變更，請重新確認。');}
      else if(api.worldMarch(c.id,origin))notice('部隊已出發，抵達後可開始攻城。');else notice('無法出兵，請確認條件。');
    },locked||!quote.allowed);
    route.append(attack);
    if(locked){const link=make('a','library-link','返回戰場 →');link.href='#battle';route.append(link);}
    else if(quote.reason==='troops'||quote.reason==='general'){const link=make('a','library-link','前往部隊編成 →');link.href='#troops';route.append(link);}
    detail.append(route);
  }
  let lastTurn;
  function updateWarClock(state){
    $('war-clock').textContent=new Set(Object.values(state.war.owners)).size<2?'諸侯爭戰結束':'下回合 '+countdown(state.war.at+model.seasonMs-Date.now());
  }
  function renderWar(state){
    const {war}=state;
    lastTurn=war.at;
    updateWarClock(state);
    const cards=Object.entries(model.factions).map(([key,f])=>{
      const count=Object.values(war.owners).filter(owner=>owner===key).length;
      const army=war.forces[key],card=make('div','war-force');
      card.style.setProperty('--banner',f.color);
      card.append(make('strong','',f.name+' · '+(count?count+' 據點':'滅亡')),
        make('small','',count?f.general+'　兵 '+army.troops+'　糧 '+army.grain:'已失去全部領地'));
      return card;
    });
    $('war-forces').replaceChildren(...cards);
    const lines=war.reports.slice().reverse().map(r=>{
      const target=model.cities[r.to].name;
      return model.factions[r.attacker].name+'自'+model.cities[r.from].name+'出兵，'+
        (r.won?'攻下'+model.factions[r.defender].name+'的'+target:model.factions[r.defender].name+'守住'+target);
    });
    $('war-summary').textContent='軍情 · '+(lines[0]??'各軍整備中，展開查看規則');
    $('war-reports').replaceChildren(...lines.map((line,i)=>make('div','',
      new Date(war.reports[war.reports.length-1-i].at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})+'　'+line)));
  }
  function render(){
    if($('world-view').hidden||!window.sangoGenerals?.worldState)return;
    const api=window.sangoGenerals,state=api.worldState(),city=api.cityState(),first=!selected;transferKey=JSON.stringify(state.transfers);if(first)selected=state.capital??model.home;
    renderWar(state);
    $('world-capital').textContent='主城：'+model.cities[state.capital??model.home].name;
    $('world-progress').textContent=state.owned.length===model.ids.length?'天下統一！':'已占領 '+state.owned.length+' / '+model.ids.length+' 據點';
    $('world-grain').textContent=fmt(city.grain);$('world-silver').textContent=fmt(city.silver);
    updatePending(state);renderAlert(state);renderMap(state);renderDetail(state);if(first){const scroll=$('world-scroll'),map=$('world-map');if(scroll.clientHeight)scroll.scrollTop=map.clientHeight*model.cities[selected].y/100-scroll.clientHeight/2;if(scroll.clientWidth&&map.clientWidth)scroll.scrollLeft=Math.max(0,map.clientWidth*model.cities[selected].x/100-scroll.clientWidth/2);}
  }
  function locate(id){
    if(!model.cities[id])return;
    selected=id;origin=null;render();
    const scroll=$('world-scroll'),map=$('world-map'),c=model.cities[id];
    scroll.scrollTo?.({left:map.clientWidth*c.x/100-scroll.clientWidth/2,top:map.clientHeight*c.y/100-scroll.clientHeight/2,behavior:'smooth'});
  }
  $('world-city-picker').addEventListener('change',()=>locate($('world-city-picker').value));
  $('world-kind-filter').addEventListener('change',()=>{kindFilter=$('world-kind-filter').value;render();});
  $('world-tier-filter').addEventListener('change',()=>{tierFilter=$('world-tier-filter').value;render();});
  $('world-collect').addEventListener('click',()=>{
    const p=window.sangoGenerals.worldCollect();notice('收取糧草 +'+p.grain+'、銀兩 +'+p.silver+'、兵書 +'+p.manuals+'。');
  });
  window.sangoWorldView={render,renderManagement,tickManagement};
  window.setInterval?.(()=>{if(!$('world-view').hidden&&window.sangoGenerals?.worldState){const state=window.sangoGenerals.worldState();updateWarClock(state);if(lastTurn!==state.war.at){render();return;}updatePending(state);if(JSON.stringify(state.transfers)!==transferKey){render();return;}const key=(state.raid?.id??'')+':'+(state.raid?.finishAt??state.nextRaidAt)+':'+(state.lastRaid?.at??'');if(key!==alertKey){render();return;}if(alertTimer){if(state.raid)alertTimer.textContent='敵軍反攻 · '+model.cities[state.raid.id].name+' · '+countdown(state.raid.finishAt-Date.now());else if(state.nextRaidAt)alertTimer.textContent='下一次反攻預警 '+countdown(state.nextRaidAt-Date.now());}if(state.march){const remaining=state.march.finishAt-Date.now();if(!marchTimer||marchReady!==(remaining<=0))renderDetail(state);else if(remaining>0)marchTimer.textContent='剩餘 '+countdown(remaining);}}},1000);
  render();window.sangoCityView?.render();
})();
