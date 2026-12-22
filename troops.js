(()=>{
  'use strict';
  const model=window.SangoTroops,$=id=>document.getElementById(id);
  const make=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
  };
  const fmt=n=>n.toLocaleString('zh-TW');
  const notice=text=>{$('troops-notice').textContent=text;};
  const button=(label,fn,disabled=false,cls='city-action')=>{
    const b=make('button',cls,label);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;
  };
  const tabs=['recruit','training','special','assign'];let activeTab='recruit';
  function selectTab(name){
    if(!tabs.includes(name))return;activeTab=name;
    for(const id of tabs){const tab=$('troops-tab-'+id),active=name===id;tab.setAttribute('aria-selected',String(active));tab.setAttribute('aria-pressed',String(active));tab.tabIndex=active?0:-1;$('troops-panel-'+id).hidden=!active;}
  }
  for(const id of tabs){const tab=$('troops-tab-'+id);tab.addEventListener('click',()=>selectTab(id));tab.addEventListener('keydown',e=>{let i=tabs.indexOf(id);if(e.key==='ArrowRight')i=(i+1)%tabs.length;else if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;e.preventDefault();selectTab(tabs[i]);$('troops-tab-'+tabs[i]).focus();});}
  selectTab(activeTab);
  function render(){
    if($('troops-view').hidden||!window.sangoGenerals?.armyState)return;
    const api=window.sangoGenerals,state=api.armyState(),city=api.cityState(),level=city.levels.barracks,bonus=city.troopCapacityBonus??0,ownedCities=api.worldState?.()?.owned??[];
    const total=model.total(state),cap=model.campCapacity(level);
    $('troops-total').textContent='全軍 '+fmt(total)+' / '+fmt(cap)+' 人';
    $('troops-grain').textContent=fmt(city.grain);$('troops-silver').textContent=fmt(city.silver);
    $('troops-barracks').textContent='Lv.'+level;
    const locked=Boolean(window.troopsLocked?.());
    $('troops-lock-status').textContent=locked?'目前戰鬥尚未結束，放棄或完成戰鬥後可重新編隊。':'每名武將可配置一種兵種，統率、等級、兵營及科技決定帶兵上限。';
    $('troops-abandon').hidden=!locked;
    $('troops-reserve').replaceChildren(...model.ids.map(type=>{
      const t=model.types[type],card=make('article','troop-type troop-'+type);
      const head=make('div','troop-head');
      const sigil=make('span','city-glyph',t.glyph);sigil.setAttribute('aria-hidden','true');
      const name=make('div','');name.append(make('h4','',t.name),make('strong','troop-reserve-count','預備兵 '+fmt(state.reserve[type])+' 人'));
      head.append(sigil,name);card.append(head,make('p','troop-effect',t.description),make('small','troop-counter','克制 '+model.types[t.counters].name));
      const controls=make('div','troop-recruit-actions');
      for(const n of [50,100]){
        const q=model.recruitQuote(state,city,type,n);
        const action=button('徵兵 '+n+' 人',()=>{
          if(api.recruitTroops(type,n))notice('已徵募 '+n+' 名'+t.name+'。');
        },!q.allowed,'city-primary');
        action.title='糧草 '+q.grain+' · 銀兩 '+q.silver;
        const row=make('div','troop-recruit-option');row.append(action,make('small','',q.grain+' 糧 / '+q.silver+' 銀'));controls.append(row);
      }
      card.append(controls);return card;
    }));
    $('troops-training').replaceChildren(...model.ids.map(family=>{
      const root=model.types[family],card=make('article','troop-type troop-'+family),head=make('div','troop-head'),title=make('div','');title.append(make('h4','',root.name+'系'),make('strong','troop-reserve-count','T1 預備 '+fmt(state.reserve[family]??0)+' 人'));head.append(make('span','city-glyph',root.glyph),title);card.append(head);
      const tree=make('div','troop-training-tree');
      for(const id of model.unitIds.filter(id=>model.types[id].family===family&&model.types[id].previous)){
        const t=model.types[id],prev=model.types[t.previous],ready=t.specialCity?ownedCities.includes(t.specialCity):model.unlocked(id,level),max=model.trainingMax(state,city,id,ownedCities);
        const tier=make('div','troop-training-tier'+(ready?'':' locked')+(t.specialCity?' troop-special':''));tier.dataset.trainingUnit=id;
        const title=make('div','troop-tier-heading');title.append(make('strong','',prev.name+' → '+t.name),make('small','',prev.tierLabel+' → '+t.tierLabel));tier.append(title,make('small','','前階 '+fmt(state.reserve[t.previous]??0)+' 人 · 已有 '+fmt(state.reserve[id]??0)+' 人'));
        if(t.specialCity)tier.append(make('small','special-source',t.cityName+'限定 · '+t.description));else tier.append(make('small','troop-tier-effect','滿編額外生命、傷害各 +'+(t.rank-1)*10+'%；承傷 −'+(t.rank-1)*4+'%'));
        const qty=make('input','troop-train-qty');qty.type='number';qty.min='1';qty.max=String(max);qty.step='1';qty.value=String(Math.min(50,max));qty.disabled=!max;qty.setAttribute('aria-label',t.name+'進階人數');
        const cost=make('small','troop-tier-cost'),train=button('進階',()=>{const n=Number(qty.value);if(api.trainTroops(id,n))notice('已將 '+fmt(n)+' 名'+prev.name+'進階為'+t.name+'。');},!max);
        const full=button('最大',()=>{qty.value=String(max);sync();},!max);
        const sync=()=>{const n=Number(qty.value),valid=Number.isSafeInteger(n)&&n>0&&n<=max,q=model.trainingQuote(state,city,id,valid?n:1,ownedCities);train.disabled=!ready||!valid;train.textContent=valid?'進階 '+fmt(n)+' 人':'進階';cost.textContent=!ready?(t.specialCity?'占領'+t.cityName+'解鎖':'兵營 Lv.'+t.requires+' 解鎖'):!max?'前階士兵或資源不足':valid?fmt(q.grain)+' 糧 / '+fmt(q.silver)+' 銀 · 可進階 '+fmt(max)+' 人':'請輸入 1～'+fmt(max)+' 人';};
        qty.addEventListener('input',sync);sync();const controls=make('div','troop-train-controls');controls.append(qty,full,train);tier.append(controls,cost);tree.append(tier);
      }
      card.append(tree);return card;
    }));
    $('troops-special').replaceChildren(...model.specialIds.map(id=>{
      const t=model.types[id],unlocked=ownedCities.includes(t.specialCity),card=make('article','troop-type troop-special'+(unlocked?'':' locked'));card.dataset.specialUnit=id;
      const head=make('div','troop-head'),sigil=make('span','city-glyph',t.glyph),title=make('div','');title.append(make('h4','',t.name+' · '+t.tierLabel),make('strong','troop-reserve-count','預備兵 '+fmt(state.reserve[id]??0)+' 人'));head.append(sigil,title);
      card.append(head,make('strong','special-source',t.cityName+'限定 · '+(unlocked?'已解鎖':'尚未占領')),make('p','troop-effect',t.description),make('small','troop-counter','克制 '+model.types[t.counters].name+' · '+t.tierLabel+' 基礎生命與傷害更高'));
      const controls=make('div','troop-recruit-actions');for(const n of [50,100]){const q=model.recruitQuote(state,city,id,n,ownedCities),b=button('招募 '+n+' 人',()=>{if(api.recruitTroops(id,n))notice('已招募 '+n+' 名'+t.name+'。');},!q.allowed,'city-primary');const row=make('div','troop-recruit-option');row.append(b,make('small','',fmt(q.grain)+' 糧 / '+fmt(q.silver)+' 銀'));controls.append(row);}card.append(controls);return card;
    }));
    const owned=api.ownedGenerals(),deployed=api.team();
    const heroes=window.SangoGenerals.orderedGenerals(owned,deployed,$('troops-quality-filter').value||'all');
    const squads=$('troops-squads');
    if(!heroes.length){squads.replaceChildren(make('p','gear-hint',owned.length?'沒有符合品質的武將。':'先招募武將，即可配置兵種與人數。'));return;}
    squads.replaceChildren(...heroes.map(hero=>{
      const squad=model.squad(state,hero,level,bonus),card=make('article','troop-squad '+hero.quality);card.dataset.general=hero.id;
      const head=make('div','troop-head');
      const portrait=make('div','troop-portrait');window.SangoGenerals.decoratePortrait(portrait,hero);
      const identity=make('div','');
      identity.append(make('h4','',hero.name+' · Lv.'+hero.level),make('small','', '統率 '+hero.stats.command+' · '+(api.isTraveling?.(hero.id)?'遊歷中':deployed.some(m=>!m.trial&&m.id===hero.id)?'已上陣':'待命')));
      const affinity=make('div','troop-affinities');
      for(const type of model.ids){const rank=model.aptitude(hero,type);affinity.append(make('span','affinity-grade grade-'+rank,model.types[type].name+' '+rank));}
      identity.append(affinity);head.append(portrait,identity);card.append(head);
      const count=make('div','troop-count');count.append(make('strong','',squad.count?model.types[squad.type].name+' '+fmt(squad.count):'未帶兵'),make('span','','上限 '+fmt(squad.capacity)+' 人'));
      const bar=make('div','troop-bar');const fill=make('i','');fill.style.width=(squad.count/squad.capacity*100)+'%';bar.append(fill);
      card.append(count,bar);
      const fields=make('div','troop-fields'),typeLabel=make('label','','兵種'),typeSelect=make('select','');
      for(const id of model.unitIds){const op=make('option','',model.types[id].name+' '+model.types[id].tierLabel+' · '+model.aptitude(hero,id)+'（預備 '+state.reserve[id]+'）');op.value=id;op.disabled=!model.unlocked(id,level)||Boolean(model.types[id].specialCity&&!ownedCities.includes(model.types[id].specialCity)&&!state.reserve[id]&&squad.type!==id);typeSelect.append(op);}
      typeSelect.value=squad.type;typeSelect.disabled=locked;typeLabel.append(typeSelect);
      const qtyLabel=make('label','','人數'),qty=make('input','');
      qty.type='number';qty.min='0';qty.step='1';qty.value=String(squad.count);qty.disabled=locked;qtyLabel.append(qty);fields.append(typeLabel,qtyLabel);card.append(fields);
      const available=make('small','troop-available');
      const apply=(type,n)=>{
        if(api.assignTroops(hero.id,type,n))notice(hero.name+(n?' 已配置 '+n+' 名'+model.types[type].name:' 已卸下全部士兵')+'。');
        else notice('無法配置，請確認預備兵、人數上限或目前戰鬥狀態。');
      };
      const controls=make('div','troop-squad-actions');
      const use=button('套用',()=>apply(typeSelect.value,Number(qty.value)),locked);
      const full=button('自動補兵',()=>apply(typeSelect.value,model.available(state,hero,typeSelect.value,level,bonus)),locked);
      const release=button('卸下',()=>apply(squad.type,0),locked||!squad.count);
      const update=()=>{
        const max=model.available(state,hero,typeSelect.value,level,bonus);
        qty.max=String(max);available.textContent='可配置 '+fmt(max)+' 人 · 適性 '+model.aptitude(hero,typeSelect.value)+'（含現有同兵種）';
        const n=Number(qty.value);use.disabled=locked||qty.value===''||!Number.isSafeInteger(n)||n<0||n>max;
        full.disabled=locked||max<=0;
      };
      typeSelect.addEventListener('change',()=>{qty.value=String(model.available(state,hero,typeSelect.value,level,bonus));update();});
      qty.addEventListener('input',update);update();
      controls.append(use,full,release);card.append(available,controls);return card;
    }));
  }
  $('troops-quality-filter').addEventListener('change',render);
  $('troops-abandon').addEventListener('click',()=>{
    if(window.abandonBattleForTroops?.()){render();notice('已放棄目前戰鬥，原有戰損仍保留。');}
  });
  window.sangoTroopsView={render};render();
})();
