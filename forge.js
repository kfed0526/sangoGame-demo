(() => {
  const model = TideRefinement;
  const key = 'tide-clock.refinement.v1' + (window.sangoSaveSuffix || '');
  const element = (id) => document.getElementById(id);
  const battleView = element('battle-view');
  const forgeView = element('forge-view');
  const rollButton = element('forge-roll');
  const card = element('weapon-card');
  const result = element('forge-result');
  const risk = element('forge-risk');
  const equipmentList = element('equipment-list');
  const equipmentSort = element('equipment-sort');
  const equipmentDirection = element('equipment-direction');
  const unlockedFilter = element('equipment-unlocked');
  const emptyEquipment = element('equipment-empty');
  const emptyEquipmentMessage = emptyEquipment.textContent;
  const batchButton = element('dismantle-batch');
  const equipmentNotice = element('equipment-notice');
  const clearList = element('clear-runs');
  const comparisonDialog = element('comparison-dialog');
  const comparisonLevel = element('comparison-level');
  const dismantleDialog = element('dismantle-dialog');
  const comparisonNumber = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 2 });
  const gemColors = { crystal: '#a4e2ea', ruby: '#f39797', diamond: '#9abdf1', pink: '#edb4e1' };
  const scrollControls = Object.fromEntries(Object.keys(model.scrollNames).map((name) => [name, element(`forge-scroll-${name}`)]));
  const checkedWeapons = new Set();
  let state = model.fresh();
  let canSave = true;
  let lastGear;
  let rolling = false;
  let shownTarget;
  let batchWeaponId=null;
  let comparison;
  let dismantleRequest;

  const { minAttack, maxAttack, critStep, maxCrit } = model.dropStats;
  element('drop-rules').textContent = `夏侯惇掉落的戰刀：攻擊力 ${minAttack}～${maxAttack}，暴擊率 ${critStep}～${maxCrit}%。暴擊傷害 ×${TideCombat.criticalMultiplier}。`;
  element('forge-protection-help').textContent = `有爆裝風險時可用，失敗保住武器並退回 ${model.grade(model.protectedLevel)}。`;
  element('forge-luck-help').textContent = `成功率 +${model.luckBoost} 個百分點。`;

  const gemCounters = Object.fromEntries(Object.entries(model.gems).map(([gem, name]) => {
    const cell = document.createElement('div');
    cell.style.setProperty('--gem', gemColors[gem]);
    const label = document.createElement('dt');
    const shape = document.createElement('span');
    shape.className = 'gem-shape';
    shape.setAttribute('aria-hidden', 'true');
    label.append(shape, name);
    const count = document.createElement('dd');
    cell.append(label, count);
    element('gem-list').append(cell);
    return [gem, { cell, count }];
  }));

  function storageBlocked() {
    canSave = false;
    window.sangoSaveBlocked=true;
    const banner=element('save-warning');
    if(banner)banner.hidden=false;
    element('forge-storage').hidden = false;
  }

  function load() {
    if (!canSave) return;
    let saved;
    try {
      saved = localStorage.getItem(key);
      if(saved===null&&lastGear!==null){
        const copy=localStorage.getItem('sango.backup.auto.v1'+(window.sangoSaveSuffix||''));
        if(lastGear!==undefined||(copy&&JSON.parse(copy)?.hasForge))throw Error('missing equipment save');
      }
    } catch {
      storageBlocked();
      return;
    }
    try {
      const data=saved===null?null:JSON.parse(saved);
      if(saved!==null&&!Array.isArray(data?.weapons)&&data?.level!==null&&!Number.isInteger(data?.level))throw Error('invalid gear save');
      state = model.restore(data);
      lastGear=saved;
    } catch {
      storageBlocked();
    }
  }

  function save() {
    if (!canSave||window.sangoSaveBlocked) return;
    try {
      if(localStorage.getItem(key)!==lastGear)throw Error('equipment changed');
      const next=JSON.stringify(state);
      localStorage.setItem(key,next);
      lastGear=next;
      window.sangoCheckpoint?.();
    } catch {
      storageBlocked();
    }
  }

  function updateBatchButton() {
    batchButton.disabled = checkedWeapons.size === 0;
    batchButton.textContent = checkedWeapons.size ? `批次分解（${checkedWeapons.size}）` : '批次分解';
  }

  function renderEquipment() {
    const { weapons, equippedId, targetId } = state;
    const eligible = new Set(weapons.filter((weapon) => !weapon.locked).map((weapon) => weapon.id));
    for (const id of checkedWeapons) {
      if (!eligible.has(id)) checkedWeapons.delete(id);
    }
    updateBatchButton();
    const focused = equipmentList.contains(document.activeElement) ? document.activeElement.dataset : null;
    const equipped = model.findWeapon(state, equippedId);
    const onlyUnlocked = unlockedFilter.checked;
    const sortKey = equipmentSort.value;
    const direction = equipmentDirection.value === 'desc' ? -1 : 1;
    const visible = weapons.filter((weapon) => !onlyUnlocked || !weapon.locked);
    visible.sort((left, right) => direction * (left[sortKey] - right[sortKey]) || left.id - right.id);
    element('equipment-equipped').textContent = `預設前陣武器：${model.weaponLabel(equipped)}`;
    element('equipment-count').textContent = onlyUnlocked ? `${visible.length} / ${weapons.length} 把` : `${weapons.length} 把`;
    emptyEquipment.hidden = visible.length > 0;
    if (!visible.length) emptyEquipment.textContent = weapons.length ? '目前沒有未鎖定的戰刀。' : emptyEquipmentMessage;
    const rows = visible.map((weapon) => {
      const row = document.createElement('li');
      row.className = 'equipment-item';
      row.dataset.selected = String(weapon.id === targetId);
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.dataset.action = 'check';
      checkbox.dataset.id = weapon.id;
      checkbox.checked = checkedWeapons.has(weapon.id);
      checkbox.disabled = weapon.locked;
      checkbox.setAttribute('aria-label', `勾選分解 ${model.weaponLabel(weapon)}${weapon.locked ? '（已鎖定）' : ''}`);
      const label = document.createElement('button');
      label.className = 'equipment-label';
      label.type = 'button';
      label.dataset.action = 'compare';
      label.dataset.id = weapon.id;
      label.setAttribute('aria-haspopup', 'dialog');
      label.setAttribute('aria-label', `比較 ${model.weaponLabel(weapon)}`);
      label.textContent = `${model.weaponName} ${model.itemNumber(weapon)}`;
      const grade = document.createElement('strong');
      grade.textContent = model.grade(weapon.level);
      const stats = document.createElement('small');
      stats.className = 'equipment-stats';
      stats.textContent = model.statsLabel(weapon);
      label.append(' ', grade, stats);
      const identity = document.createElement('div');
      identity.className = 'equipment-identity';
      identity.append(checkbox, label);
      const actions = document.createElement('div');
      actions.className = 'equipment-actions';
      const choices = [
        ['equip', equippedId === weapon.id, '設為預設', '已設預設'],
        ['target', targetId === weapon.id, '選來精鍊', '精鍊目標'],
        ['lock', weapon.locked, '鎖定', '已鎖定'],
        ['dismantle', false, '分解'],
      ];
      for (const [action, isActive, idle, active] of choices) {
        const button = document.createElement('button');
        button.className = 'quiet';
        button.type = 'button';
        button.dataset.action = action;
        button.dataset.id = weapon.id;
        button.textContent = isActive ? active : idle;
        if (action === 'dismantle') {
          button.disabled = weapon.locked;
          button.setAttribute('aria-haspopup', 'dialog');
        } else button.setAttribute('aria-pressed', String(isActive));
        button.setAttribute('aria-label', `${idle} ${model.weaponLabel(weapon)}`);
        actions.append(button);
      }
      row.append(identity, actions);
      return row;
    });
    const scroll = equipmentList.scrollTop;
    equipmentList.replaceChildren(...rows);
    equipmentList.scrollTop = scroll;
    if (focused?.id) {
      const control = equipmentList.querySelector(`[data-id="${focused.id}"][data-action="${focused.action}"]`);
      (control ?? unlockedFilter).focus({ preventScroll: true });
    }
  }

  function refreshEquipmentOrder() {
    renderEquipment();
    equipmentList.scrollTop = 0;
  }

  equipmentSort.addEventListener('change', () => {
    const byAcquisition = equipmentSort.value === 'id';
    equipmentDirection.options[0].textContent = byAcquisition ? '最早優先' : '由低到高';
    equipmentDirection.options[1].textContent = byAcquisition ? '最新優先' : '由高到低';
    equipmentDirection.value = byAcquisition ? 'asc' : 'desc';
    refreshEquipmentOrder();
  });
  equipmentDirection.addEventListener('change', refreshEquipmentOrder);
  unlockedFilter.addEventListener('change', refreshEquipmentOrder);

  function renderClears() {
    element('clear-count').textContent = `${state.clears.length} 場`;
    element('clear-empty').hidden = state.clears.length > 0;
    clearList.hidden = state.clears.length === 0;
    clearList.replaceChildren(...state.clears.map((run) => {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = run.loadoutLabel??model.weaponLabel(run.weapon);
      if (run.weapon) {
        const stats = document.createElement('small');
        stats.className = 'clear-weapon-stats';
        stats.textContent = model.statsLabel(run.weapon);
        label.append(stats);
      }
      const time = document.createElement('time');
      time.dateTime = `PT${run.time / 1000}S`;
      time.textContent = formatClearTime(run.time);
      row.append(label, time);
      return row;
    }));
  }

  function selectedScrolls() {
    return Object.fromEntries(Object.entries(scrollControls).map(([name, input]) => [name, input.checked]));
  }

  function clearScrolls() {
    for (const input of Object.values(scrollControls)) input.checked = false;
  }

  function renderBatchOffer(target){
    const select=element('forge-batch-target'),button=element('forge-batch-button'),old=batchWeaponId===target?.id?Number(select.value):0;
    batchWeaponId=target?.id??null;const levels=target?Array.from({length:model.maxLevel-target.level},(_,i)=>target.level+i+1):[];
    select.replaceChildren(...levels.map(n=>{const o=document.createElement('option');o.value=String(n);o.textContent='+'+n;return o;}));
    select.value=String(levels.includes(old)?old:levels[0]??'');select.disabled=button.disabled=!levels.length||rolling;
    button.textContent=levels.length?'一鍵精鍊至 +'+select.value:'一鍵精鍊';
    for(const key of ['protection','luck'])element('forge-batch-'+key).disabled=select.disabled;
  }
  function renderRefineOffer(target) {
    renderBatchOffer(target);
    const level = target?.level;
    const rule = model.refinementQuote(state, target, selectedScrolls(),window.sangoGenerals?.isTestMode?.());
    for (const [name, input] of Object.entries(scrollControls)) {
      const usable = rule?.canUse[name] ?? false;
      input.disabled = !usable || rolling;
      if (!usable) input.checked = false;
      element(`forge-${name}-count`).textContent = window.sangoGenerals?.isTestMode?.()?'測試免費':`${state.scrolls[name]} 張`;
    }
    const baseRate = element('forge-base-rate');
    baseRate.hidden = !rule?.used.includes('luck');
    baseRate.textContent = rule ? `原成功率 ${rule.baseChance}%` : '';
    element('forge-target').textContent = rule ? `${model.grade(level)} → ${model.grade(rule.target)}` : target ? '已達 +12' : '—';
    element('forge-damage-gain').textContent = rule ? `精鍊傷害 +${model.bonus(level)}% → +${model.bonus(rule.target)}%` : '';
    element('forge-rate').textContent = rule ? `${rule.chance}%` : '—';
    element('forge-cost').textContent = rule ? `${model.gems[rule.gem]} ×1` : '—';
    risk.dataset.risk = rule?.failure ?? '';
    if (!rule) risk.textContent = target ? '這把戰刀已精鍊至最高階。' : '在裝備背包按「選來精鍊」。';
    else if (rule.chance === 100) risk.textContent = '此階必定成功。';
    else if (rule.used.includes('protection')) risk.textContent = `失敗時防爆符會保住武器，並退回 ${model.grade(rule.failure)}。`;
    else risk.textContent = `失敗會消耗材料，${model.failureText(rule)}。`;
    const missing = Boolean(rule && state.gems[rule.gem] < 1);
    rollButton.textContent = missing ? `缺少${model.gems[rule.gem]}` : rule ? `精鍊至 ${model.grade(rule.target)}` : target ? '精鍊完成' : '請選擇武器';
    rollButton.setAttribute('aria-disabled', String(!rule || missing || rolling));
    return rule;
  }

  for (const input of Object.values(scrollControls)) {
    input.addEventListener('change', () => renderRefineOffer(model.findWeapon(state, state.targetId)));
  }

  function render() {
    const { best, gems, history } = state;
    const target = model.findWeapon(state, state.targetId);
    const level = target?.level;
    if (shownTarget?.id !== target?.id || shownTarget?.level !== level) clearScrolls();
    shownTarget = target && { ...target };
    element('forge-best').textContent = model.grade(best);
    element('weapon-target-label').textContent = target ? `精鍊目標 ${model.itemNumber(target)}` : '請從背包選擇精鍊目標';
    element('weapon-grade').textContent = target ? model.grade(level) : '未選擇';
    element('weapon-base-stats').hidden = !target;
    element('weapon-attack').textContent = target?.attack ?? '';
    element('weapon-crit').textContent = target ? `${target.crit}%` : '';
    element('weapon-bonus').textContent = target ? `精鍊傷害 +${model.bonus(level)}%` : '';
    card.dataset.tier = !target ? 'empty' : level >= 10 ? '4' : level >= 7 ? '3' : '1';
    const rule = renderRefineOffer(target);

    for (const [gem, { cell, count }] of Object.entries(gemCounters)) {
      count.textContent = gems[gem];
      cell.dataset.current = String(rule?.gem === gem);
    }
    const rows = history.length ? history : [{ text: '精鍊與分解結果會記在這裡。', kind: '' }];
    element('forge-history').replaceChildren(...rows.map(({ text, kind }) => {
      const row = document.createElement('li');
      row.dataset.kind = kind;
      row.textContent = text;
      return row;
    }));
    renderEquipment();
    renderClears();
    if (comparisonDialog.open) renderComparison();
    window.sangoGearView?.render();
  }

  function damagePreview(weapon, level) {
    const { attackMultiplier, criticalChance } = model.battleProfile(weapon);
    const { rendArmorDamage, weaponDamageMultiplier, damageForHit } = TideCombat;
    const multiplier = weaponDamageMultiplier(model.bonus(level), attackMultiplier);
    const normal = damageForHit(rendArmorDamage, multiplier);
    const critical = damageForHit(rendArmorDamage, multiplier, true);
    return { normal, average: normal + (critical - normal) * criticalChance };
  }

  function comparisonRow(label, equipped, candidate, unit = '', deltaUnit = unit) {
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    const baseline = document.createElement('td');
    const option = document.createElement('td');
    const difference = document.createElement('td');
    baseline.textContent = `${comparisonNumber.format(equipped)}${unit}`;
    option.textContent = `${comparisonNumber.format(candidate)}${unit}`;
    const delta = Math.round((candidate - equipped) * 100) / 100;
    difference.textContent = delta ? `${delta > 0 ? '+' : '−'}${comparisonNumber.format(Math.abs(delta))}${deltaUnit}` : '—';
    difference.dataset.trend = delta > 0 ? 'higher' : delta < 0 ? 'lower' : 'equal';
    row.append(heading, baseline, option, difference);
    return row;
  }

  function renderComparison() {
    const candidate = model.findWeapon(state, comparison.id);
    if (!candidate) {
      comparisonDialog.close();
      equipmentNotice.textContent = '這把戰刀已移出背包。';
      return;
    }
    const equipped = model.findWeapon(state, state.equippedId);
    const baseline = equipped ?? model.standardStats;
    element('comparison-equipped').textContent = model.weaponLabel(equipped);
    element('comparison-candidate').textContent = model.weaponLabel(candidate);

    if (comparison.previewLevel !== null && comparison.previewLevel < candidate.level) comparison.previewLevel = null;
    if (comparisonLevel.dataset.base !== String(candidate.level)) {
      comparisonLevel.dataset.base = candidate.level;
      const options = [new Option(`目前 ${model.grade(candidate.level)}`, '')];
      for (let level = candidate.level + 1; level <= model.maxLevel; level++) {
        options.push(new Option(model.grade(level), level));
      }
      comparisonLevel.replaceChildren(...options);
    }
    comparisonLevel.value = comparison.previewLevel ?? '';
    comparisonLevel.disabled = candidate.level === model.maxLevel;

    const live = damagePreview(equipped, equipped?.level);
    const trial = damagePreview(candidate, comparison.previewLevel ?? candidate.level);
    element('comparison-values').replaceChildren(
      comparisonRow('攻擊力', baseline.attack, candidate.attack),
      comparisonRow('暴擊率', baseline.crit, candidate.crit, '%', ' 個百分點'),
      comparisonRow('裂甲傷害', live.normal, trial.normal),
      comparisonRow('裂甲平均傷害', live.average, trial.average),
    );
  }

  comparisonLevel.addEventListener('change', () => {
    comparison.previewLevel = comparisonLevel.value === '' ? null : Number(comparisonLevel.value);
    renderComparison();
  });
  element('comparison-close').addEventListener('click', () => comparisonDialog.close());
  comparisonDialog.addEventListener('close', () => {
    if (!comparison || comparisonDialog.open) return;
    const { id } = comparison;
    comparison = undefined;
    if (forgeView.hidden) return;
    const trigger = equipmentList.querySelector(`[data-id="${id}"][data-action="compare"]`);
    (trigger ?? element('equipment-heading')).focus({ preventScroll: true });
  });

  function announce({ kind, text }) {
    result.dataset.kind = kind;
    result.textContent = text;
  }

  function sameWeapon(weapon, snapshot) {
    return weapon?.id === snapshot.id && weapon.level === snapshot.level &&
      weapon.attack === snapshot.attack && weapon.crit === snapshot.crit;
  }

  rollButton.addEventListener('click', () => {
    if (rolling || !shownTarget || rollButton.getAttribute('aria-disabled') === 'true') return;
    const requested = shownTarget;
    const scrolls = selectedScrolls();
    load();
    const target = model.findWeapon(state, requested.id);
    if (state.targetId !== requested.id || !sameWeapon(target, requested)) {
      render();
      announce({ kind: 'failure', text: '精鍊目標已變動，請確認目前選擇的武器。' });
      return;
    }
    const rule = model.refinementQuote(state, target, scrolls,window.sangoGenerals?.isTestMode?.());
    const outcome = model.roll(state, target.id, Math.random, scrolls,window.sangoGenerals?.isTestMode?.());
    if (!outcome) {
      render();
      if (rule && Object.keys(scrolls).some((name) => scrolls[name] && !rule.canUse[name])) {
        announce({ kind: 'failure', text: '輔助符已用完或目前無法使用，請確認這次的精鍊設定。' });
      }
      return;
    }
    unlockAudio();
    const sound = { success: 'forgeSuccess', failure: 'forgeFailure', break: 'forgeBreak' }[outcome.kind];
    playSound(sound);
    rolling = true;
    clearScrolls();
    save();
    window.sangoGenerals?.recordMission?.('refine');
    render();
    announce({ ...outcome, text: `${outcome.text}　${model.gems[rule.gem]}剩 ${state.gems[rule.gem]} 顆。` });
    card.dataset.effect = outcome.kind;
    window.setTimeout(() => {
      rolling = false;
      delete card.dataset.effect;
      render();
    }, 480);
  });

  element('forge-batch-target').addEventListener('change',()=>{element('forge-batch-button').textContent='一鍵精鍊至 +'+element('forge-batch-target').value;});
  element('forge-batch-button').addEventListener('click',()=>{
    if(rolling||!shownTarget)return;
    const requested=shownTarget,target=Number(element('forge-batch-target').value),selected={protection:element('forge-batch-protection').checked,luck:element('forge-batch-luck').checked};
    if(target<=requested.level||target>model.maxLevel)return;
    if(target>=9&&!selected.protection&&!window.confirm('未選擇自動防爆符，+9 以上失敗可能永久摧毀武器。確定繼續？'))return;
    load();const current=model.findWeapon(state,requested.id);
    if(state.targetId!==requested.id||!sameWeapon(current,requested)){render();announce({kind:'failure',text:'精鍊目標已變動，請重新確認。'});return;}
    const outcome=model.batchRefine(state,'w:'+requested.id,target,Math.random,selected,window.sangoGenerals?.isTestMode?.());
    if(!outcome)return;
    if(outcome.attempts){save();window.sangoGenerals?.recordMission?.('refine',outcome.attempts);}
    render();announce(outcome);window.sangoBattlePreview?.();
  });

  function showDismantle(quote, batch, changed = false) {
    const { weapons, totals, equippedId } = quote;
    dismantleRequest = { ...quote, batch };
    element('dismantle-title').textContent = batch ? `批次分解 ${weapons.length} 把戰刀` : '分解戰刀';
    element('dismantle-items').replaceChildren(...weapons.map((weapon) => {
      const row = document.createElement('li');
      const name = document.createElement('strong');
      const stats = document.createElement('p');
      name.textContent = `${model.weaponLabel(weapon)}${weapon.id === equippedId ? '（預設武器）' : ''}`;
      stats.textContent = model.statsLabel(weapon);
      row.append(name, stats);
      return row;
    }));
    element('dismantle-gems').replaceChildren(...Object.entries(totals).map(([gem, count]) => {
      const row = document.createElement('li');
      row.style.setProperty('--gem', gemColors[gem]);
      row.textContent = `${model.gems[gem]} ×${count}`;
      return row;
    }));
    element('dismantle-impact').textContent = equippedId
      ? '分解預設戰刀後，下次開戰不再試用該戰刀；若已分配給武將亦會卸下。'
      : '確認後，清單中的戰刀會從背包移除。';
    element('dismantle-update').textContent = changed ? '裝備狀態已更新，請重新確認。' : '';
    element('dismantle-confirm').textContent = batch ? `分解 ${weapons.length} 把` : '確認分解';
    if (!dismantleDialog.open) dismantleDialog.showModal();
  }

  function beginDismantle(ids, batch) {
    const quote = model.dismantleQuote(state, ids);
    if (!quote) {
      render();
      equipmentNotice.textContent = '部分戰刀已鎖定或移出背包，請重新勾選。';
      return;
    }
    equipmentNotice.textContent = '';
    showDismantle(quote, batch);
  }

  batchButton.addEventListener('click', () => {
    if (!checkedWeapons.size) return;
    load();
    beginDismantle(checkedWeapons, true);
  });

  equipmentList.addEventListener('change', (event) => {
    const checkbox = event.target.closest('input[data-action="check"]');
    if (!checkbox || checkbox.disabled) return;
    const id = Number(checkbox.dataset.id);
    if (checkbox.checked) checkedWeapons.add(id);
    else checkedWeapons.delete(id);
    updateBatchButton();
  });

  element('dismantle-cancel').addEventListener('click', () => dismantleDialog.close());
  dismantleDialog.addEventListener('close', () => {
    if (!dismantleRequest || dismantleDialog.open) return;
    const { weapons, batch } = dismantleRequest;
    dismantleRequest = undefined;
    if (forgeView.hidden) return;
    const trigger = batch ? batchButton : equipmentList.querySelector(`[data-id="${weapons[0].id}"][data-action="dismantle"]`);
    (trigger && !trigger.disabled ? trigger : element('equipment-heading')).focus({ preventScroll: true });
  });

  element('dismantle-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (!dismantleDialog.open || !dismantleRequest) return;
    const { weapons: requested, equippedId, batch } = dismantleRequest;
    const ids = requested.map((weapon) => weapon.id);
    load();
    const quote = model.dismantleQuote(state, ids);
    if (!quote) {
      dismantleDialog.close();
      render();
      equipmentNotice.textContent = '分解清單中有戰刀已鎖定或移出背包，請重新勾選。';
      return;
    }
    if (quote.equippedId !== equippedId || quote.weapons.some((weapon, index) => !sameWeapon(weapon, requested[index]))) {
      showDismantle(quote, batch, true);
      return;
    }
    const outcome = model.dismantle(state, ids);
    save();
    dismantleDialog.close();
    render();
    equipmentNotice.textContent = outcome.text;
  });

  equipmentList.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;
    load();
    const weapon = model.findWeapon(state, Number(button.dataset.id));
    if (weapon) {
      if (button.dataset.action === 'compare') {
        comparison = { id: weapon.id, previewLevel: null };
        renderComparison();
        comparisonDialog.showModal();
        return;
      }
      if (button.dataset.action === 'dismantle') {
        beginDismantle([weapon.id], false);
        return;
      }
      if (button.dataset.action === 'lock') {
        weapon.locked = !weapon.locked;
        save();
        render();
        equipmentNotice.textContent = `${weapon.locked ? '已鎖定' : '已解鎖'} ${model.weaponLabel(weapon)}。`;
        return;
      }
      const equip = button.dataset.action === 'equip';
      if (equip) state.equippedId = weapon.id;
      else {
        state.targetId = weapon.id;
        delete card.dataset.effect;
      }
      save();
      announce({ kind: '', text: `${equip ? '已設預設武器' : '精鍊目標'}：${model.weaponLabel(weapon)}。` });
    }
    render();
  });

  window.tideForge = {

    cityCraft(level){load();const result=model.cityCraft(state,level);save();render();return result;},
    gearState(){load();return JSON.parse(JSON.stringify(state));},
    gearLock(id,locked){load();if(!model.gear.setLock(state,id,locked))return false;save();render();return true;},
    gearDismantle(ids){load();const result=model.gear.dismantle(state,ids);if(result){save();render();}return result;},
    gearAutoEquip(who){load();const hero=window.sangoGenerals?.ownedGenerals().find(c=>c.id===who);if(!hero)return null;const result=model.gear.autoEquip(state,hero,model.bonus,window.sangoGenerals?.team()?.[0]?.id===who);if(result){save();render();window.sangoBattlePreview?.();}return result;},
    gearStarUp(id){load();if(!model.gear.starUp(state,id))return false;save();render();window.sangoBattlePreview?.();return true;},
    shopGrant(section,item){
      load();
      if(section==='goods'&&['luck','protection'].includes(item.id))state.scrolls[item.id]++;
      else if(section==='weapons'){if(!model.gear.shopWeapon(state,item))return false;}
      else return false;
      save();return true;
    },
    gearSummon(n){load();const result=model.gear.summonGear(state,n,Math.random,window.sangoGenerals?.perksState?.().lifetime);if(result){save();window.sangoGenerals?.recordMission?.('gear',result.length);render();}return result;},
    treasureSummon(n){load();const result=model.gear.summonTreasure(state,n,Math.random);if(result){save();render();}return result;},
    treasureRefill(){if(window.sangoGenerals?.isTestMode?.()===false)return false;load();state.treasureTickets+=10;save();render();return true;},
    refresh(){load();render();},
    roadWeapon(){
      load();
      if(!canSave||window.sangoSaveBlocked)return false;
      if(state.roadWeapon)return true;
      if(!model.gear.shopWeapon(state,{quality:'gold'}))return false;
      state.roadWeapon=true;
      save();
      return canSave;
    },
    testGems(){
      if(!window.sangoGenerals?.isTestMode?.())return false;
      load();
      model.restockGems(state);
      save();
      render();
      return {...state.gems};
    },
    testWeapons(){if(!window.sangoGenerals?.isTestMode?.())return false;load();state.gearTickets+=10;const result=model.gear.summonGear(state,10,Math.random,window.sangoGenerals?.perksState?.().lifetime);save();if(result)window.sangoGenerals?.recordMission?.('gear',result.length);render();return result;},
    gearRefill(){if(window.sangoGenerals?.isTestMode?.()===false)return;load();state.gearTickets+=10;save();render();},
    gearEquip(who,id){
      load();
      const owned=window.sangoGenerals?.ownedGenerals().map(x=>x.id)??[];
      if(!model.gear.equip(state,who,id,owned))return false;
      save();render();window.sangoBattlePreview?.();return true;
    },
    gearUnequip(who,slot){
      load();
      if(!model.gear.unequip(state,who,slot))return false;
      save();render();window.sangoBattlePreview?.();return true;
    },
    gearRefineBatch(id,target,selected){
      load();const outcome=model.batchRefine(state,id,target,Math.random,selected,window.sangoGenerals?.isTestMode?.());
      if(outcome?.attempts){save();window.sangoGenerals?.recordMission?.('refine',outcome.attempts);render();window.sangoBattlePreview?.();}
      return outcome;
    },
    gearRefine(id,selected){
      load();
      const outcome=model.refineGear(state,id,Math.random,selected,window.sangoGenerals?.isTestMode?.());
      if(outcome){save();window.sangoGenerals?.recordMission?.('refine');render();window.sangoBattlePreview?.();}
      return outcome;
    },
    gearTeam(team){load();return model.gear.applyTeam(state,team,window.SangoGenerals.duelProfile,model.bonus);},
    expeditionLoot(id,chapterIndex,count){load();if(!canSave)return null;const result=model.expeditionLoot(state,id,chapterIndex,count);if(!result)return null;save();if(!canSave)return null;render();return result;},
    rewardCampaign(chapterIndex,first){
      load();
      const reward=model.campaignLoot(state,chapterIndex,first);
      save();render();return reward;
    },
    loadout() {
      load();
      const weapon = model.findWeapon(state, state.equippedId);
      return weapon ? { ...weapon } : null;
    },
    reward(clear) {
      load();
      const reward = model.clearBoss(state, clear);
      save();
      render();
      return reward;
    },
  };

  function route(focus) {
    const navigation=window.SangoNavigation,route=navigation.resolve(location.hash),page=route.page;
    navigation.sync(route,document);
    if (page !== 'battle') pauseBattle();
    for (const name of navigation.pages) {
      element(name + '-view').hidden = page !== name;
      const link = element(name + '-link');
      if (page === name) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    element('restart').hidden = page !== 'battle';
    element('sound').hidden = page !== 'battle';
    if (page === 'forge') {
      load(); render();
    } else {
      if (comparisonDialog.open) comparisonDialog.close();
      if (dismantleDialog.open) dismantleDialog.close();
      load();
      renderClears();
    }
    window.sangoGenerals?.render();
    if (focus && page !== 'battle') {const tab=navigation.activeTab(route);(tab?element(tab.id):element(page+'-heading')).focus();}
  }

  window.SangoNavigation.bind(document,location);
  window.addEventListener('hashchange', () => route(true));
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    load();
    render();
  });
  route(false);
})();
