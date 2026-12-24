((root) => {
  const gear=typeof module==="object"?require("./gear-model"):root.SangoGear;
  const gems = Object.freeze({ crystal: '水晶', ruby: '紅寶石', diamond: '鑽石', pink: '粉紅鑽石' });
  const scrollNames = Object.freeze({ protection: '防爆符', luck: '成功率符' });
  const supplies = Object.freeze({ crystal: 12, ruby: 16, diamond: 9, pink: 4 });
  const bossLoot = Object.freeze({ crystal: 2, ruby: 3, diamond: 2, pink: 1 });
  const scrollSupply = Object.freeze({ protection: 2, luck: 4 });
  const bossScrolls = Object.freeze({ protection: 1, luck: 1 });
  const protectedLevel = 6;
  const luckBoost = 10;
  const standardStats = Object.freeze({ attack: 10, crit: 0 });
  const dropStats = Object.freeze({ minAttack: 10, maxAttack: 13, critStep: 5, maxCrit: 25 });
  const rules = [
    ['crystal', 100, 'keep'], ['crystal', 100, 'keep'], ['crystal', 100, 'keep'],
    ['ruby', 70, 'keep'], ['ruby', 60, 'keep'], ['ruby', 50, 'keep'],
    ['diamond', 40, 3], ['diamond', 36, 2], ['diamond', 32, 'break'],
    ['pink', 25, 'break'], ['pink', 20, 'break'], ['pink', 15, 'break'],
  ].map(([gem, chance, failure], index) => Object.freeze({ target: index + 1, gem, chance, failure }));
  Object.freeze(rules);
  const maxLevel = rules.length;
  const damageBonus = Object.freeze([0, 4, 8, 12, 18, 24, 30, 39, 48, 57, 69, 81, 93]);

  const grade = (level) => level === null ? '碎裂' : `+${level}`;
  const bonus = (level) => damageBonus[level] ?? 0;
  const weaponName = '青鋒刀';
  const validId = (id) => Number.isSafeInteger(id) && id > 0;
  const validLevel = (level) => Number.isInteger(level) && level >= 0 && level <= maxLevel;
  const itemNumber = (weapon) => `#${String(weapon.id).padStart(2, '0')}`;
  const weaponLabel = (weapon) => weapon ? `${weaponName} ${itemNumber(weapon)} ${grade(weapon.level)}` : '制式武器';
  const statsLabel = (weapon) => `攻擊力 ${weapon.attack}・暴擊率 ${weapon.crit}%`;
  const findWeapon = (state, id) => state.weapons.find((weapon) => weapon.id === id);
  const nextRule = (weapon) => rules[weapon?.level];
  const failureText = (rule) => rule.failure === 'break' ? '武器碎裂'
    : rule.failure === 'keep' ? '保留精鍊等級' : `武器退到 ${grade(rule.failure)}`;

  function restoreWeapon(weapon) {
    const { attack, crit } = weapon;
    return {
      id: weapon.id, level: weapon.level,
      attack: Number.isInteger(attack) && attack >= dropStats.minAttack && attack <= dropStats.maxAttack ? attack : standardStats.attack,
      crit: Number.isInteger(crit) && crit >= 0 && crit <= dropStats.maxCrit && crit % dropStats.critStep === 0 ? crit : standardStats.crit,
    };
  }

  function battleProfile(weapon) {
    return {
      attackMultiplier: (weapon?.attack ?? standardStats.attack) / standardStats.attack,
      criticalChance: (weapon?.crit ?? standardStats.crit) / 100,
    };
  }

  function fresh() {
    return {
      weapons: [{ id: 1, level: 0, ...standardStats, locked: false }], equippedId: 1, targetId: 1, nextWeaponId: 2,
      best: 0, expeditionReceipts:[], gems: { ...supplies }, scrolls: { ...scrollSupply }, history: [], clears: [], ...gear.fresh(),
    };
  }

  function restore(value) {
    if (!value || !(Array.isArray(value.weapons) || value.level === null || validLevel(value.level))) return fresh();
    const clean = fresh();
    if(value.roadWeapon===true)clean.roadWeapon=true;
    if (Array.isArray(value.weapons)) {
      const unique = new Map();
      for (const weapon of value.weapons) {
        if (validId(weapon?.id) && validLevel(weapon.level)) {
          unique.set(weapon.id, { ...restoreWeapon(weapon), locked: weapon.locked === true });
        }
      }
      clean.weapons = [...unique.values()];
      clean.equippedId = unique.has(value.equippedId) ? value.equippedId : null;
      clean.targetId = unique.has(value.targetId) ? value.targetId : null;
      clean.nextWeaponId = clean.weapons.reduce((next, weapon) => Math.max(next, weapon.id + 1),
        validId(value.nextWeaponId) ? value.nextWeaponId : 1);
    } else if (value.level === null) {
      clean.weapons = [];
      clean.equippedId = clean.targetId = null;
    } else {
      clean.weapons[0].level = value.level;
    }
    clean.best = clean.weapons.reduce((best, weapon) => Math.max(best, weapon.level), validLevel(value.best) ? value.best : 0);
    for (const gem of Object.keys(gems)) {
      const count = value.gems?.[gem];
      if (Number.isSafeInteger(count) && count >= 0) clean.gems[gem] = count;
    }
    for (const scroll of Object.keys(scrollNames)) {
      const count = value.scrolls?.[scroll];
      if (Number.isSafeInteger(count) && count >= 0) clean.scrolls[scroll] = count;
    }
    if (Array.isArray(value.history)) {
      clean.history = value.history.filter((item) => item && typeof item.text === 'string'
        && ['success', 'failure', 'break', 'reward', 'dismantle'].includes(item.kind)).slice(0, 8);
    }
    if (Array.isArray(value.clears)) {
      clean.clears = value.clears.filter((run) => run && Number.isSafeInteger(run.time) && run.time >= 0 &&
        (run.weapon === null || validId(run.weapon?.id) && validLevel(run.weapon.level)))
        .map(({ time, weapon, loadoutLabel }) => ({ time, weapon: weapon ? restoreWeapon(weapon) : null, ...(typeof loadoutLabel==="string"?{loadoutLabel:loadoutLabel.slice(0,120)}:{}) }));
    }
    if(Array.isArray(value.expeditionReceipts))clean.expeditionReceipts=[...new Set(value.expeditionReceipts.filter(x=>typeof x==='string'&&/^exp-\d+-\d+$/.test(x)))].slice(-1000);
    gear.restore(clean,value);
    return clean;
  }

  function record(state, kind, text) {
    state.history = [{ kind, text }, ...state.history].slice(0, 8);
    return state.history[0];
  }

  function removeWeapons(state, ids) {
    for(const id of ids)gear.removeRef(state,"w:"+id);
    state.weapons = state.weapons.filter((weapon) => !ids.has(weapon.id));
    if (ids.has(state.equippedId)) state.equippedId = null;
    if (ids.has(state.targetId)) state.targetId = null;
  }

  function refinementQuote(state, weapon, selected = {}, testMode=false) {
    const rule = nextRule(weapon);
    if (!rule) return null;
    const canUse = {
      protection: rule.failure === 'break' && (testMode || state.scrolls.protection > 0),
      luck: rule.chance < 100 && (testMode || state.scrolls.luck > 0),
    };
    const used = Object.keys(scrollNames).filter((name) => selected[name] && canUse[name]);
    return {
      ...rule, canUse, used, baseChance: rule.chance,
      chance: used.includes('luck') ? Math.min(100, rule.chance + luckBoost) : rule.chance,
      failure: used.includes('protection') ? protectedLevel : rule.failure,
    };
  }

  function roll(state, id, random = Math.random, selected = {}, testMode=false) {
    const weapon = findWeapon(state, id);
    const rule = refinementQuote(state, weapon, selected,testMode);
    if (!rule || state.gems[rule.gem] < 1 || Object.keys(scrollNames).some((name) => selected[name] && !rule.canUse[name])) return null;
    const success = rule.chance === 100 || random() * 100 < rule.chance;
    const before = weapon.level;
    const label = `戰刀 ${itemNumber(weapon)}`;
    const cost = rule.used.length ? `（使用${rule.used.map((name) => scrollNames[name]).join('、')}）` : '';
    state.gems[rule.gem]--;
    if(!testMode)for (const name of rule.used) state.scrolls[name]--;
    if (success) {
      weapon.level = rule.target;
      state.best = Math.max(weapon.level, state.best);
      return record(state, 'success', `${label}　${grade(before)} → ${grade(weapon.level)}　精鍊成功${cost}`);
    }
    if (rule.failure === 'break') {
      removeWeapons(state, new Set([id]));
      return record(state, 'break', `${label} 挑戰 ${grade(rule.target)} 失敗，武器碎裂${cost}。`);
    }
    if (rule.failure !== 'keep') weapon.level = rule.failure;
    const protectedMessage = rule.used.includes('protection') ? '防爆符生效，' : '';
    return record(state, 'failure', `${label} 挑戰 ${grade(rule.target)} 失敗，${protectedMessage}${failureText(rule)}${cost}。`);
  }

  function giveWeapon(state, stats = standardStats) {
    const weapon = { id: state.nextWeaponId++, level: 0, ...stats, locked: false };
    state.weapons.push(weapon);
    return weapon;
  }

  function addMaterials(inventory, amount, names) {
    return Object.entries(amount).map(([name, count]) => {
      inventory[name] += count;
      return `${names[name]} ×${count}`;
    }).join('、');
  }

  function grantSupplies(state, gemDrops, scrollDrops) {
    return [addMaterials(state.gems, gemDrops, gems), addMaterials(state.scrolls, scrollDrops, scrollNames)].join('、');
  }

  function dismantleRewards(weapon) {
    const amount = { crystal: 1, ruby: 1 };
    if (weapon.level >= 4) amount.diamond = 1;
    if (weapon.level >= 7) amount.pink = 1;
    return amount;
  }

  function dismantleQuote(state, ids) {
    const uniqueIds = new Set(ids);
    if (!uniqueIds.size) return null;
    const weapons = [];
    const totals = {};
    for (const id of uniqueIds) {
      const weapon = findWeapon(state, id);
      if (!weapon || weapon.locked) return null;
      weapons.push({ ...weapon });
      for (const [gem, count] of Object.entries(dismantleRewards(weapon))) {
        totals[gem] = (totals[gem] ?? 0) + count;
      }
    }
    const equippedId = uniqueIds.has(state.equippedId) ? state.equippedId : null;
    return { weapons, totals, equippedId };
  }

  function dismantle(state, ids) {
    const quote = dismantleQuote(state, ids);
    if (!quote) return null;
    const { weapons, totals } = quote;
    const label = weapons.length === 1 ? weaponLabel(weapons[0])
      : `${weapons.length} 把戰刀（${weapons.map(itemNumber).join('、')}）`;
    removeWeapons(state, new Set(weapons.map((weapon) => weapon.id)));
    return record(state, 'dismantle', `分解 ${label}，獲得 ${addMaterials(state.gems, totals, gems)}。`);
  }

  function restock(state) {
    const materials = grantSupplies(state, supplies, scrollSupply);
    if (state.weapons.length) return record(state, 'reward', `領取補給：${materials}。`);
    const weapon = giveWeapon(state);
    state.equippedId = state.targetId = weapon.id;
    return record(state, 'reward', `領取 ${weaponLabel(weapon)} 與補給：${materials}。`);
  }

  function clearBoss(state, { time, weapon, loadoutLabel }, random = Math.random) {
    const snapshot = weapon ? restoreWeapon(weapon) : null;
    state.clears.unshift({ time: Math.round(time), weapon: snapshot, ...(typeof loadoutLabel==="string"?{loadoutLabel:loadoutLabel.slice(0,120)}:{}) });
    const { minAttack, maxAttack, critStep, maxCrit } = dropStats;
    state.gearTickets++;
    const drop = giveWeapon(state, {
      attack: minAttack + Math.floor(random() * (maxAttack - minAttack + 1)),
      crit: critStep * (1 + Math.floor(random() * (maxCrit / critStep))),
    });
    const materials = grantSupplies(state, bossLoot, bossScrolls);
    const loot = record(state, 'reward', `夏侯惇掉落：${weaponLabel(drop)}（${statsLabel(drop)}）、${materials}；裝備招募令 +1。`);
    return { drop, loot };
  }


  function refineGear(state,id,random=Math.random,selected={},testMode=false){
    const item=gear.find(state,id);
    if(!item)return null;
    if(item.kind==='legacy')return roll(state,item.id,random,selected,testMode);
    const rule=refinementQuote(state,item,selected,testMode);
    if(!rule||state.gems[rule.gem]<1||Object.keys(scrollNames).some(key=>selected[key]&&!rule.canUse[key]))return null;
    const actual=state.gear.find(x=>x.id===item.id);
    const before=actual.level, title=gear.label(item);
    state.gems[rule.gem]--;
    if(!testMode)for(const key of rule.used)state.scrolls[key]--;
    if(rule.chance===100||random()*100<rule.chance){
      actual.level=rule.target;
      return record(state,'success',title+' → '+grade(actual.level)+'　精煉成功');
    }
    if(rule.failure==='break'){
      state.gear=state.gear.filter(x=>x.id!==item.id);
      gear.removeRef(state,id);
      return record(state,'break',title+' 精煉 '+grade(rule.target)+' 失敗，裝備損毀。');
    }
    if(rule.failure!=='keep')actual.level=rule.failure;
    return record(state,'failure',title+' 精煉失敗：'+grade(before)+' → '+grade(actual.level));
  }
  const batchLimit=100;
  function batchRefine(state,id,target,random=Math.random,selected={},testMode=false){
    const item=gear.find(state,id);
    if(!item||!validLevel(target)||target<=item.level)return null;
    const start=item.level,label=gear.label(item),beforeGems={...state.gems},beforeScrolls={...state.scrolls};
    let attempts=0,successes=0,failures=0,reason='limit';
    while(attempts<batchLimit){
      const current=gear.find(state,id);
      if(!current){reason='break';break;}
      if(current.level>=target){reason='target';break;}
      const base=nextRule(current),use={protection:Boolean(selected.protection&&base.failure==='break'),luck:Boolean(selected.luck&&base.chance<100)};
      const quote=refinementQuote(state,current,use,testMode);
      if(use.protection&&!quote.canUse.protection){reason='protection';break;}
      if(use.luck&&!quote.canUse.luck){reason='luck';break;}
      if(state.gems[quote.gem]<1){reason='materials';break;}
      const outcome=refineGear(state,id,random,use,testMode);
      if(!outcome){reason='materials';break;}
      attempts++;if(outcome.kind==='success')successes++;else failures++;
      if(outcome.kind==='break'){reason='break';break;}
      if(gear.find(state,id)?.level>=target){reason='target';break;}
    }
    const level=gear.find(state,id)?.level??null,spentGems=Object.fromEntries(Object.keys(gems).map(k=>[k,beforeGems[k]-state.gems[k]])),spentScrolls=Object.fromEntries(Object.keys(scrollNames).map(k=>[k,beforeScrolls[k]-state.scrolls[k]]));
    const stops={target:'已達目標',break:'裝備損毀',protection:'防爆符不足，已安全停止',luck:'幸運符不足，已停止',materials:'材料不足，已停止',limit:'已達本輪 100 次上限'};
    const spent=[...Object.entries(spentGems).filter(([,n])=>n).map(([k,n])=>gems[k]+' ×'+n),...Object.entries(spentScrolls).filter(([,n])=>n).map(([k,n])=>scrollNames[k]+' ×'+n)].join('、');
    return {kind:reason==='target'?'success':reason==='break'?'break':'failure',reason,start,target,level,attempts,successes,failures,spentGems,spentScrolls,text:label+' · '+stops[reason]+'（目標 '+grade(target)+'，結果 '+grade(level)+'）｜共 '+attempts+' 次，成功 '+successes+'、失敗 '+failures+'。'+(spent?' 消耗 '+spent+'。':'')};
  }
  function campaignLoot(state,chapterIndex,first,random=Math.random){
    const n=Math.max(0,Math.min(gear.rates.length-1,Math.floor(chapterIndex)||0));
    state.gearTickets+=first?2:1;
    state.treasureTickets=(state.treasureTickets??10)+(first?2:1);
    const drops=[gear.drop(state,n,random)];
    if(first)drops.push(gear.drop(state,n,random,true));
    const mats={crystal:2+n,ruby:2+n,diamond:1+Math.floor(n/2)};
    if(n>=2)mats.pink=1;
    const scrolls=first?{protection:1,luck:1}:{luck:1};
    const materials=grantSupplies(state,mats,scrolls);
    const loot=record(state,'reward','征戰裝備：'+drops.map(gear.label).join('、')+'；'+materials+'；裝備招募令 +'+(first?2:1)+'；尋寶令 +'+(first?2:1)+'。');
    return {drops,loot,materials,tickets:first?2:1,treasureTickets:first?2:1};
  }

  function expeditionLoot(state,id,chapterIndex,count,random=Math.random){
    if(typeof id!=='string'||!/^exp-\d+-\d+$/.test(id)||!Number.isInteger(chapterIndex)||chapterIndex<0||chapterIndex>=gear.rates.length||!Number.isInteger(count)||count<1||count>10)return null;
    state.expeditionReceipts??=[];if(state.expeditionReceipts.includes(id))return {duplicate:true,count};
    for(let i=0;i<count;i++)campaignLoot(state,chapterIndex,false,random);
    state.expeditionReceipts.push(id);state.expeditionReceipts=state.expeditionReceipts.slice(-1000);return {duplicate:false,count};
  }
  function cityCraft(state,level,random=Math.random){
    const n=Math.max(0,Math.min(19,Math.floor(level)-1||0));
    const item=gear.drop(state,n,random,false,gear.craftRates(n+1));
    const crystals=1+Math.floor(n/3);state.gems.crystal+=crystals;
    const loot=record(state,'reward','城池打造：'+gear.label(item)+'，水晶 +'+crystals+'。');
    return {item,crystals,loot};
  }
  const api = { supplies, restockGems:state=>addMaterials(state.gems,supplies,gems), cityCraft, gear, refineGear, batchRefine,batchLimit, campaignLoot, expeditionLoot, gems, scrollNames, luckBoost, protectedLevel, grade, bonus, weaponName, itemNumber, weaponLabel, statsLabel,
    battleProfile, dropStats, standardStats, maxLevel, findWeapon, nextRule, refinementQuote, failureText,
    fresh, restore, roll, restock, clearBoss, dismantleQuote, dismantle };
  if (typeof module === 'object') module.exports = api;
  else root.TideRefinement = api;
})(globalThis);
