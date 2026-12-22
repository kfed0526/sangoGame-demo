(()=>{
  'use strict';
  const gear=window.SangoGear,forge=window.TideRefinement;
  const $=id=>document.getElementById(id);
  const make=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  let ownerId='',targetRef='',snapshot=null,batchRef='',detailRef='',visibleItems=[];const selectedIds=new Set();
  const message=(id,text)=>{$(id).textContent=text;};
  const option=(value,label)=>{const node=make('option','',label);node.value=value;return node;};
  for(const slot of gear.keys)$('gear-slot-filter').append(option(slot,gear.slots[slot].name));
  for(const id of gear.setIds)$('gear-set-filter').append(option(id,gear.sets[id].name));
  function getOwned(){return window.sangoGenerals?.ownedGenerals?.()??[];}
  function describe(item){
    if(item.kind==='legacy')return ['攻擊力 '+item.attack,'暴擊率 '+item.crit+'%'];
    return Object.entries(gear.statsFor(item,forge.bonus)).map(([key,value])=>gear.attributes[key]+' +'+value+(key==='crit'?'%':''));
  }
  const exclusiveOrder=['zhang-fei','zhao-yun','guan-yu','zhuge-liang','cao-cao','sima-yi','zhang-liao','dian-wei','ma-chao','pang-tong','jiang-wei','zhou-yu','lu-xun','sun-quan','lu-bu'];
  function gearIcon(item){
    const treasureIndex=item.treasureId?['mirror','seal','bell','scroll','talisman'].indexOf(item.treasureId):-1;
    const exclusiveIndex=exclusiveOrder.indexOf(item.exclusiveFor);
    const node=make('div','gear-glyph gear-art-icon',gear.slots[item.slot].glyph),i=treasureIndex>=0?20+treasureIndex:exclusiveIndex>=0?5+exclusiveIndex:gear.keys.indexOf(item.slot);
    node.style.setProperty('--gear-x',((i%5)*25)+'%');node.style.setProperty('--gear-y',(Math.floor(i/5)*25)+'%');node.setAttribute('aria-hidden','true');return node;
  }
  const action=(name,label,fn,disabled=false)=>{const b=make('button','gear-action',label);b.type='button';b.dataset.action=name;b.disabled=disabled;b.addEventListener('click',fn);return b;};
  const fallback=()=>window.sangoGenerals?.team?.()?.[0]?.id===ownerId;
  const ownerName=(id,owned)=>owned.find(x=>x.id===id)?.name??id;
  function renderSummon(){
    const life=window.sangoGenerals?.perksState?.().lifetime,odds=gear.gearSummonRates(life);$('gear-odds').textContent='藍色 '+odds.blue+'% · 紫色 '+odds.purple+'% · 一般金色 '+odds.gold+'% · 金色專武 '+odds.exclusiveGold+'% · 橘色專武 '+odds.exclusiveOrange+'%'+(life?'（終生卡加成）':'');
    const tickets=snapshot.gearTickets??20;
    $('gear-tickets').textContent=tickets;
    $('gear-summon-one').disabled=tickets<1;$('gear-summon-ten').disabled=tickets<10;
    const last=(snapshot.gearLast??[]).map(id=>gear.find(snapshot,id)).filter(Boolean);
    $('gear-summon-summary').textContent=last.length?'取得 '+last.length+' 件裝備 · 專武 '+last.filter(x=>gear.exclusiveInfo(x)).length+' 件 · 已存入背包':'尚未招募裝備。';
    $('gear-summon-results').dataset.count=String(last.length);
    $('gear-summon-results').replaceChildren(...last.map(item=>{
      const exclusive=gear.exclusiveInfo(item);
      const card=make('article','gear-item gear-summon-result '+item.quality+(exclusive?' gear-exclusive-item':''));
      const glyph=gearIcon(item);
      card.append(glyph,make('strong','',gear.name(item)),make('small','gear-tier',gear.tiers[item.quality].name+(exclusive?'專武':'')+' · '+gear.stars(item)+' 星'));
      if(exclusive)card.append(make('small','gear-exclusive-tag',exclusive.general+' 專屬'),make('small','gear-exclusive-tag',gear.exclusiveSkillFor(item).name));
      return card;
    }));
    $('gear-exclusive-list').replaceChildren(...gear.exclusiveCatalog().map(entry=>{
      const row=make('div','gear-exclusive-entry '+entry.quality+' gear-exclusive-item');
      row.append(make('strong','',entry.name),make('small','',entry.general+' · 特技 +'+Math.round(entry.skillBonus*100)+'%'),make('strong','gear-exclusive-tag',entry.skill.name+' · '+entry.skill.cooldown+' 秒'),make('small','',entry.skill.description));
      return row;
    }));
  }
  function renderTreasures(){
    const rates=gear.treasureRates,tickets=snapshot.treasureTickets??10;
    $('treasure-odds').textContent='藍色 '+rates.blue+'% · 紫色 '+rates.purple+'% · 金色 '+rates.gold+'% · 橘色 '+rates.orange+'%';
    $('treasure-tickets').textContent=tickets;$('treasure-summon-one').disabled=tickets<1;$('treasure-summon-ten').disabled=tickets<10;
    $('treasure-refill').hidden=window.sangoGenerals?.isTestMode?.()===false;
    const last=(snapshot.treasureLast??[]).map(id=>gear.find(snapshot,id)).filter(Boolean);
    $('treasure-summon-summary').textContent=last.length?'尋得 '+last.length+' 件寶物，已存入裝備背包。':'尚未尋得寶物。';
    $('treasure-summon-results').dataset.count=String(last.length);
    $('treasure-summon-results').replaceChildren(...last.map(item=>{const info=gear.treasureInfo(item),card=make('article','gear-item gear-summon-result '+item.quality);card.append(gearIcon(item),make('strong','',info.name),make('small','gear-tier',gear.tiers[item.quality].name+' · '+gear.stars(item)+' 星'),make('small','gear-hint',info.description));return card;}));
    $('treasure-catalog').replaceChildren(...gear.treasureIds.map(id=>{const info=gear.treasures[id],card=make('article','treasure-catalog-card '+info.quality);const sample={slot:'treasure',treasureId:id};card.append(gearIcon(sample),make('div','',info.name),make('small','',gear.tiers[info.quality].name+' · '+info.description));return card;}));
  }
  function selectRefine(id){
    if(!gear.find(snapshot,id))return;
    targetRef=id;$('gear-luck').checked=false;$('gear-protection').checked=false;
    message('gear-refine-result','');message('gear-star-result','');if(window.location)window.location.hash='generals-upgrade';render();
  }
  function renderOwner(owned){
    const current=window.sangoGenerals?.team?.()??[],gm=window.SangoGenerals;
    const visible=gm.orderedGenerals(owned,current,$('gear-owner-quality').value||'all');
    if(!visible.some(x=>x.id===ownerId))ownerId=visible[0]?.id??'';
    const select=$('gear-owner');
    select.replaceChildren(option('',owned.length?'沒有符合品質的武將':'尚未獲得武將'),...visible.map(g=>{
      const node=option(g.id,gm.generalOptionLabel(g,current));node.className='general-option '+g.quality;return node;
    }));
    if(visible.length)select.firstElementChild.disabled=true;
    select.value=ownerId;select.disabled=!visible.length;
    const general=visible.find(x=>x.id===ownerId);$('gear-current-owner').textContent=general?'目前武將：'+general.name:'尚未選擇武將';$('gear-auto-equip').disabled=!general;
    const loadout=general?gear.loadout(snapshot,ownerId,{fallback:current[0]?.id===ownerId,bonus:forge.bonus}):null;
    const hero=$('gear-hero');
    if(general){
      const portrait=make('div','gear-hero-portrait');window.SangoGenerals.decoratePortrait(portrait,general);
      const detail=make('div','gear-hero-info');
      detail.append(make('strong','',general.name+'　Lv.'+general.level),make('small','', '穿戴 '+loadout.items.length+' / '+gear.keys.length+' · '+general.stars+' 星'));
      const attrs=make('div','gear-hero-stats');
      const total=gear.preview(snapshot,general,forge.bonus,current[0]?.id===ownerId).stats;
      for(const [key,base] of Object.entries(general.stats)){
        const extra=total[key]-base;const cell=make('div','');
        cell.append(make('span','',gear.attributes[key]),make('strong','',base+extra),make('small','',extra?' +'+extra:' —'));attrs.append(cell);
      }
      const crit=make('div','');crit.append(make('span','','暴擊率'),make('strong','',Math.round(loadout.weaponProfile.criticalChance*100)+'%'));attrs.append(crit);
      detail.append(attrs);hero.replaceChildren(portrait,detail);
    }else hero.replaceChildren(make('p','gear-hint',owned.length?'沒有符合品質的武將，請切換品質篩選。':'請先招募武將，才能配置裝備；仍可瀏覽或精煉背包裝備。'));
    $('gear-slots').replaceChildren(...gear.keys.map(slot=>{
      const item=loadout?.items.find(x=>x.slot===slot),assigned=snapshot.gearAssignments[ownerId]?.[slot];
      const box=make('div','gear-slot'+(item?' '+item.quality:' empty')+(gear.exclusiveInfo(item)?' gear-exclusive-item':''));
      box.append(make('span','gear-slot-title',gear.slots[slot].name));
      if(item){
        const ref=gear.ref(item),entry=make('button','gear-slot-refine'+(targetRef===ref?' selected':''));entry.type='button';entry.setAttribute('aria-label','精煉 '+gear.name(item));entry.append(gearIcon(item),make('strong','',gear.name(item)+' +'+item.level+' · '+gear.stars(item)+' 星'),make('small','','精煉'));entry.addEventListener('click',()=>selectRefine(ref));box.append(entry,make('small','',assigned?gear.tiers[item.quality].name:'預設試用'));
        const exclusive=gear.exclusiveInfo(item);if(exclusive){const ability=gear.exclusiveSkillFor(item);box.append(make('small','gear-exclusive-tag',exclusive.general+' 專武 · 特技 +'+Math.round(exclusive.skillBonus*100)+'%'),make('small','gear-exclusive-tag',ability.name));}
        if(gear.setFor(item))box.append(make('small','gear-set-tag',gear.setFor(item).name+'套裝'));
        if(gear.treasureInfo(item))box.append(make('small','gear-set-tag',gear.treasureInfo(item).description));
        if(assigned){
          const btn=make('button','gear-minor','卸下');btn.type='button';
          btn.addEventListener('click',()=>{if(window.tideForge.gearUnequip(ownerId,slot))message('gear-notice','已卸下 '+gear.name(item));});box.append(btn);
        }
      }else box.append(make('div','gear-glyph',gear.slots[slot].glyph),make('small','','未穿戴'));
      return box;
    }));
    renderSets(loadout);
  }
  function renderSets(loadout){
    const progress=loadout?.setProgress??gear.evaluateSets([]);
    $('gear-set-list').replaceChildren(...progress.map(set=>{
      const box=make('article','gear-set-card'+(set.active2?' active':''));
      const title=make('div','gear-set-title');
      title.append(make('strong','',set.name),make('span','',set.count+' / 5 件'));
      const two=make('p','gear-set-effect'+(set.active2?' enabled':''),'2 件 · '+set.two+(set.active2?'　已啟用':''));
      const four=make('p','gear-set-effect'+(set.active4?' enabled':''),'4 件 · '+set.four+(set.active4?'　已啟用':''));
      box.append(title,two,four);return box;
    }));
  }
  function renderDetail(owned){
    const box=$('gear-detail'),item=gear.find(snapshot,detailRef);
    if(!item){box.replaceChildren(make('p','gear-hint','點選左側裝備查看完整資訊'));return;}
    const id=gear.ref(item),current=gear.owner(snapshot,id),exclusive=gear.exclusiveInfo(item),set=gear.setFor(item),hero=owned.find(c=>c.id===ownerId);
    const header=make('div','gear-detail-header');header.append(gearIcon(item),make('div','gear-detail-title',gear.name(item)+' +'+item.level));const quality=make('p','gear-tier',gear.tiers[item.quality].name+' · '+gear.slots[item.slot].name+' · '+'★'.repeat(gear.stars(item)));
    const attrs=make('ul','gear-affixes');for(const line of describe(item))attrs.append(make('li','',line));
    if(item.slot==='weapon'&&item.kind!=='legacy')attrs.append(make('li','','武器攻擊力 '+gear.weaponAttack(item)));
    const nodes=[header,quality,make('p','gear-owner-label',(current?'穿戴：'+ownerName(current.who,owned):'未穿戴')+(item.locked?' · 已鎖定':'')+' · '+id),attrs];
    if(exclusive){const a=gear.exclusiveSkillFor(item);nodes.push(make('strong','gear-exclusive-tag',exclusive.general+' 專屬 · '+a.name),make('p','gear-hint',a.description));}
    if(set)nodes.push(make('strong','gear-set-tag',set.name+'套裝'),make('p','gear-hint','2 件：'+set.two+' · 4 件：'+set.four));
    if(gear.treasureInfo(item))nodes.push(make('strong','gear-set-tag','寶物效果'),make('p','gear-hint',gear.treasureInfo(item).description));
    const cmp=gear.compare(snapshot,hero,id,forge.bonus,fallback());
    if(cmp){
      const compareBox=make('section','gear-compare-box'),delta=cmp.delta;
      compareBox.append(make('strong','','配裝戰力 '+cmp.before.power.toLocaleString()+' → '+cmp.after.power.toLocaleString()),make('span',delta>=0?'gear-positive':'gear-negative',(delta>=0?'+':'')+delta));
      const details=make('div','gear-compare-stats');
      for(const k of Object.keys(cmp.before.stats)){const d=cmp.after.stats[k]-cmp.before.stats[k];if(d)details.append(make('span',d>0?'gear-positive':'gear-negative',gear.attributes[k]+' '+(d>0?'+':'')+d));}
      const oldSets=cmp.before.sets.map(x=>x.name+' '+(x.active4?'4':'2')).join('、')||'無',newSets=cmp.after.sets.map(x=>x.name+' '+(x.active4?'4':'2')).join('、')||'無';
      if(oldSets!==newSets)details.append(make('span','','套裝 '+oldSets+' → '+newSets));
      compareBox.append(details,make('small','gear-hint','未計陣容羈絆、城池及部隊加成；比較更換單件裝備後的配裝。'));nodes.push(compareBox);
    }else if(hero)nodes.push(make('p','gear-hint','此武將無法穿戴該專武。'));
    const controls=make('div','gear-detail-actions');
    controls.append(action('equip',current?.who===ownerId?'已穿戴':current?'轉移給目前武將':'穿戴',()=>{if(current&&current.who!==ownerId&&!window.confirm('確定從 '+ownerName(current.who,owned)+' 轉移此裝備？'))return;if(window.tideForge.gearEquip(ownerId,id))message('gear-notice',ownerName(ownerId,owned)+' 已穿戴 '+gear.name(item));},!ownerId||current?.who===ownerId||!gear.canEquip(item,ownerId)),action('refine','前往強化',()=>selectRefine(id)),action('lock',item.locked?'解除鎖定':'鎖定裝備',()=>{if(window.tideForge.gearLock(id,!item.locked)){selectedIds.delete(id);render();}}));
    const quote=gear.starQuote(snapshot,id);
    if(item.kind==='gear')controls.append(action('star',quote?'升星 '+quote.available+'/'+quote.cost:'已達 5 星',()=>selectRefine(id),!quote?.allowed));
    nodes.push(controls);box.replaceChildren(...nodes);
  }
  function renderInventory(owned){
    const items=gear.all(snapshot),slot=$('gear-slot-filter').value||'all',quality=$('gear-quality-filter').value||'all',setFilter=$('gear-set-filter').value||'all',query=($('gear-search').value||'').trim().toLowerCase(),sort=$('gear-sort').value||'quality';
    const slotTabs=$('gear-slot-tabs');slotTabs.replaceChildren(...[['all','全部'],...gear.keys.map(k=>[k,gear.slots[k].name])].map(([key,label])=>{const b=make('button','gear-slot-filter-btn',label);b.type='button';b.setAttribute('aria-pressed',String(slot===key));b.addEventListener('click',()=>{$('gear-slot-filter').value=key;render();});return b;}));
    const visible=items.filter(item=>(slot==='all'||item.slot===slot)&&(quality==='all'||(quality==='exclusive'?Boolean(gear.exclusiveInfo(item)):item.quality===quality))&&(setFilter==='all'||(gear.setFor(item)?.id??'none')===setFilter)&&(!$('gear-unassigned').checked||!gear.owner(snapshot,gear.ref(item)))&&(!$('gear-locked-filter').checked||item.locked)&&(!$('gear-star-filter').checked||gear.starQuote(snapshot,gear.ref(item))?.allowed)&&(!query||(gear.name(item)+' '+(gear.exclusiveInfo(item)?.general??'')+' '+gear.slots[item.slot].name+' '+(gear.setFor(item)?.name??'')).toLowerCase().includes(query)))
      .sort((a,b)=>(sort==='newest'?b.id-a.id:sort==='refine'?b.level-a.level:sort==='stars'?gear.stars(b)-gear.stars(a):0)||gear.tiers[b.quality].rank-gear.tiers[a.quality].rank||gear.stars(b)-gear.stars(a)||b.level-a.level||b.id-a.id);
    visibleItems=visible;
    for(const id of selectedIds)if(!gear.canDismantle(snapshot,gear.find(snapshot,id)))selectedIds.delete(id);
    if(!visible.some(x=>gear.ref(x)===detailRef))detailRef=visible.length?gear.ref(visible[0]):'';
    $('gear-count').textContent='（'+visible.length+' / '+items.length+'）';$('gear-empty').hidden=!visible.length;
    $('gear-grid').replaceChildren(...gear.groupItems(snapshot,visible).map(({item,ids})=>{
      const id=gear.ref(item),current=gear.owner(snapshot,id),exclusive=gear.exclusiveInfo(item);
      const tile=make('article','gear-item gear-compact-item '+item.quality+(exclusive?' gear-exclusive-item':'')+(ids.includes(detailRef)?' selected':''));
      tile.dataset.ref=id;
      const select=make('button','gear-icon-select');select.type='button';select.dataset.action='detail';select.setAttribute('aria-label','查看 '+gear.name(item));select.setAttribute('aria-pressed',String(ids.includes(detailRef)));
      select.append(gearIcon(item),make('strong','gear-compact-name',gear.name(item)),make('small','gear-compact-level','+'+item.level+' · '+gear.stars(item)+'★'));
      const badges=make('div','gear-compact-badges');if(item.locked)badges.append(make('span','gear-lock-badge','鎖'));if(current)badges.append(make('span','gear-equipped-badge','已穿戴'));if(ids.some(x=>snapshot.gearLast?.includes(x)||snapshot.treasureLast?.includes(x)))badges.append(make('span','gear-new-badge','NEW'));if(ids.length>1)badges.append(make('span','gear-stack-badge','×'+ids.length));select.append(badges);
      select.addEventListener('click',()=>{detailRef=id;renderInventory(owned);});tile.append(select);
      if(gear.canDismantle(snapshot,item)){const check=make('input','gear-check');check.type='checkbox';check.checked=ids.every(x=>selectedIds.has(x));check.indeterminate=ids.some(x=>selectedIds.has(x))&&!check.checked;check.setAttribute('aria-label','選取 '+gear.name(item)+' 分解');check.addEventListener('change',()=>{for(const x of ids)check.checked?selectedIds.add(x):selectedIds.delete(x);renderInventory(owned);});tile.append(check);}
      return tile;
    }));
    $('gear-dismantle').textContent='分解 '+selectedIds.size+' 件';$('gear-dismantle').disabled=!selectedIds.size;$('gear-batch-clear').disabled=!selectedIds.size;renderDetail(owned);
  }
  function renderBatch(item){
    const picker=$('gear-batch-target'),button=$('gear-batch-button'),id=item?gear.ref(item):'',old=batchRef===id?Number(picker.value):0;
    batchRef=id;const levels=item?Array.from({length:forge.maxLevel-item.level},(_,i)=>item.level+i+1):[];
    picker.replaceChildren(...levels.map(n=>option(String(n),'+'+n)));
    picker.value=levels.includes(old)?String(old):String(levels[0]??'');
    picker.disabled=!levels.length;button.disabled=!levels.length;button.textContent=levels.length?'一鍵精煉至 +'+picker.value:'一鍵精煉';
    for(const key of ['protection','luck'])$('gear-batch-'+key).disabled=!levels.length;
  }
  function renderStar(item){
    const progress=$('gear-star-progress'),info=$('gear-star-info'),btn=$('gear-star-button');
    if(!item||item.kind!=='gear'){progress.replaceChildren();info.textContent=item?'舊戰刀不支援升星。':'點選穿戴裝備或背包裝備。';btn.disabled=true;btn.textContent='升星';return;}
    const current=gear.stars(item),quote=gear.starQuote(snapshot,gear.ref(item));
    progress.replaceChildren(...Array.from({length:5},(_,i)=>make('span',i<current?'active':'','★')));
    progress.setAttribute('aria-label',current+' / 5 星');
    info.textContent=quote?'需要 '+quote.cost+' 件相同部位、品質、套裝或專武的未穿戴、未鎖定 +0 一星裝備 · 目前 '+quote.available+' 件。':'已達最高 5 星。';
    btn.textContent=quote?'升至 '+quote.next+' 星':'已達最高星級';btn.disabled=!quote?.allowed;
  }
  function renderRefine(){
    const item=gear.find(snapshot,targetRef);const picker=$('gear-upgrade-picker');picker.replaceChildren(option('','請選擇裝備'),...gear.all(snapshot).map(x=>option(gear.ref(x),gear.label(x))));picker.value=item?targetRef:'';renderBatch(item);renderStar(item);
    const baseRule=item && forge.refinementQuote(snapshot,item,{},window.sangoGenerals?.isTestMode?.());
    $('gear-gems').replaceChildren(...Object.entries(forge.gems).map(([key,name])=>{
      const cell=make('div','');
      const count=snapshot.gems[key] ?? 0;
      cell.dataset.current=String(key===baseRule?.gem);
      cell.append(make('dt','',name),make('dd',count?'':'empty',count+' 顆'));
      return cell;
    }));
    const protection=$('gear-protection'),luck=$('gear-luck'),btn=$('gear-refine-button');
    if(!item){
      $('gear-refine-target').textContent='';$('gear-refine-target').dataset.exclusive='false';
      $('gear-refine-info').replaceChildren(make('p','gear-hint','點選武將已穿戴的裝備，或從背包選擇精煉目標。'));
      protection.disabled=luck.disabled=btn.disabled=true;protection.checked=luck.checked=false;
      btn.textContent='選擇精煉目標';return;
    }
    $('gear-refine-target').textContent=gear.label(item);$('gear-refine-target').dataset.exclusive=String(Boolean(gear.exclusiveInfo(item)));
    if(!baseRule){
      $('gear-refine-info').replaceChildren(make('p','gear-hint','裝備已達最高 +12。'));
      protection.disabled=luck.disabled=btn.disabled=true;protection.checked=luck.checked=false;btn.textContent='已達最高精煉';return;
    }
    protection.disabled=!baseRule.canUse.protection;luck.disabled=!baseRule.canUse.luck;
    if(protection.disabled)protection.checked=false;if(luck.disabled)luck.checked=false;
    const rule=forge.refinementQuote(snapshot,item,{protection:protection.checked,luck:luck.checked},window.sangoGenerals?.isTestMode?.());
    const lines=make('dl','gear-refine-quote');
    const rows=[['目標',forge.grade(item.level)+' → '+forge.grade(rule.target)],['成功率',rule.chance+'%'],['材料',forge.gems[rule.gem]+' 1 顆 · 持有 '+snapshot.gems[rule.gem]],['失敗結果',forge.failureText(rule)],['保護卷 / 幸運卷',window.sangoGenerals?.isTestMode?.()?'測試模式免費使用':snapshot.scrolls.protection+' / '+snapshot.scrolls.luck]];
    for(const [key,value] of rows){const row=make('div','');row.append(make('dt','',key),make('dd','',value));lines.append(row);}
    $('gear-refine-info').replaceChildren(lines);btn.disabled=snapshot.gems[rule.gem]<1;
    btn.textContent=btn.disabled?'材料不足':'精煉至 +'+rule.target;
  }
  function render(){
    if($('summon-view').hidden&&$('generals-view').hidden){ownerId='';return;}
    if(!window.tideForge?.gearState)return;
    $('gear-refill').hidden=window.sangoGenerals?.isTestMode?.()===false;
    snapshot=window.tideForge.gearState();
    const owned=getOwned();
    renderSummon();renderTreasures();renderOwner(owned);renderInventory(owned);renderRefine();
  }
  $('gear-summon-one').addEventListener('click',()=>{window.tideForge?.gearSummon?.(1);render();});
  $('gear-summon-ten').addEventListener('click',()=>{window.tideForge?.gearSummon?.(10);render();});
  $('gear-refill').addEventListener('click',()=>{window.tideForge?.gearRefill?.();render();});
  $('treasure-summon-one').addEventListener('click',()=>{window.tideForge?.treasureSummon?.(1);render();});
  $('treasure-summon-ten').addEventListener('click',()=>{window.tideForge?.treasureSummon?.(10);render();});
  $('treasure-refill').addEventListener('click',()=>{window.tideForge?.treasureRefill?.();render();});
  $('gear-owner-quality').addEventListener('change',()=>{ownerId='';message('gear-notice','');render();});
  $('gear-owner').addEventListener('change',()=>{ownerId=$('gear-owner').value;message('gear-notice','');render();});
  for(const id of ['gear-slot-filter','gear-quality-filter','gear-set-filter','gear-unassigned','gear-sort','gear-locked-filter','gear-star-filter'])$(id).addEventListener('change',render);
  $('gear-search').addEventListener('input',render);
  $('gear-upgrade-picker').addEventListener('change',()=>{targetRef=$('gear-upgrade-picker').value;render();});
  $('gear-batch-blue').addEventListener('click',()=>{for(const item of visibleItems)if(item.quality==='blue'&&item.level===0&&gear.stars(item)===1&&gear.canDismantle(snapshot,item))selectedIds.add(gear.ref(item));render();});
  $('gear-batch-clear').addEventListener('click',()=>{selectedIds.clear();render();});
  $('gear-dismantle').addEventListener('click',()=>{const quote=gear.dismantleQuote(snapshot,[...selectedIds]);if(!quote)return;const materials=Object.entries(quote.totals).filter(([,n])=>n).map(([k,n])=>forge.gems[k]+' ×'+n).join('、');const rare=quote.items.filter(x=>['orange','gold'].includes(x.quality)||x.level||gear.stars(x)>1).length;if(!window.confirm('永久分解 '+quote.items.length+' 件裝備'+(rare?'（含 '+rare+' 件稀有或已強化裝備）':'')+'？獲得：'+materials))return;const result=window.tideForge.gearDismantle([...selectedIds]);if(result){selectedIds.clear();message('gear-notice','已分解 '+result.items.length+' 件，獲得 '+materials);render();}});
  $('gear-auto-equip').addEventListener('click',()=>{const hero=getOwned().find(c=>c.id===ownerId),quote=gear.recommend(snapshot,hero,forge.bonus,fallback());if(!quote?.changes.length){message('gear-notice','目前沒有更適合的未穿戴裝備。');return;}if(!window.confirm('更換 '+quote.changes.length+' 件裝備，預估配裝戰力 '+quote.before.power+' → '+quote.after.power+'？'))return;const result=window.tideForge.gearAutoEquip(ownerId);if(result)message('gear-notice','一鍵穿戴完成，配裝戰力 '+result.before.power+' → '+result.after.power);});

  for(const id of ['gear-protection','gear-luck'])$(id).addEventListener('change',()=>{if(snapshot)renderRefine();});
  $('gear-refine-button').addEventListener('click',()=>{
    const item=gear.find(snapshot,targetRef);if(!item)return;
    const selected={protection:$('gear-protection').checked,luck:$('gear-luck').checked};
    const rule=forge.refinementQuote(snapshot,item,selected,window.sangoGenerals?.isTestMode?.());
    if(rule?.failure==='break'&&!window.confirm('本次精煉失敗可能摧毀裝備，確定繼續？'))return;
    const result=window.tideForge.gearRefine(targetRef,selected);
    message('gear-refine-result',result?.text??'材料不足或裝備已變更。');
    $('gear-protection').checked=false;$('gear-luck').checked=false;render();
  });
  $('gear-batch-target').addEventListener('change',()=>{$('gear-batch-button').textContent='一鍵精煉至 +'+$('gear-batch-target').value;});
  $('gear-batch-button').addEventListener('click',()=>{
    const item=gear.find(snapshot,targetRef),target=Number($('gear-batch-target').value),selected={protection:$('gear-batch-protection').checked,luck:$('gear-batch-luck').checked};
    if(!item||target<=item.level||target>forge.maxLevel)return;
    if(target>=9&&!selected.protection&&!window.confirm('未選擇自動防爆符，+9 以上失敗可能永久摧毀裝備。確定繼續？'))return;
    const result=window.tideForge.gearRefineBatch(targetRef,target,selected);
    message('gear-refine-result',result?.text??'裝備或目標已變更。');render();
  });
  $('gear-star-button').addEventListener('click',()=>{
    const item=gear.find(snapshot,targetRef),quote=item?gear.starQuote(snapshot,targetRef):null;
    if(!quote?.allowed||!window.confirm('消耗 '+quote.cost+' 件重複裝備，將 '+gear.name(item)+' 升至 '+quote.next+' 星？保留精煉與詞綴。'))return;
    if(window.tideForge.gearStarUp(targetRef)){message('gear-star-result',gear.name(item)+' 已升至 '+quote.next+' 星！');render();}
    else message('gear-star-result','材料不足或裝備已變更。');
  });
  window.sangoGearView={render,openOwner(id){if(!getOwned().some(c=>c.id===id))return false;ownerId=id;$('gear-owner-quality').value='all';window.location.hash='generals-equip';render();return true;}};
  render();
})();
