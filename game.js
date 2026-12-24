const { TeamCombat, CampaignCombat, max, timings } = TideCombat;
const el = (id) => document.getElementById(id);
const hud = Object.fromEntries([...document.querySelectorAll('[id]')].map((node) => [node.id, node]));
const buttons = [...document.querySelectorAll('.skill')];
let armorPips = [...el('armor').children];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock = (ms) => `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
const formatClearTime = (ms) => `${clock(ms)}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`;
const seconds = (ms) => `${(Math.ceil(ms / 100) / 10).toFixed(1)} 秒`;
const eventColor = { hit: 0xf5c882, break: 0xffdb84, combo: 0x8bffe5, interrupt: 0xffa98f, guard: 0xb9d5ff, hurt: 0xff8e82, special: 0xffd17a, exclusive: 0xff9348, assist: 0xc9b6ed, heal: 0x80dfab, evade: 0xa9d6ff, buff: 0xd0b4ff };
const sounds = {
  hit: [[175, .12]], break: [[232, .13], [348, .18]], combo: [[330, .12], [494, .16], [660, .20]],
  critical: [[320, .09], [640, .18]],
  interrupt: [[260, .11], [410, .16]], guard: [[245, .13]], hurt: [[115, .18]],
  forgeSuccess: [[290, .12], [580, .16]], forgeFailure: [[180, .14], [130, .19]], forgeBreak: [[125, .22], [86, .30]],
  telegraph: [[150, .24]], victory: [[392, .22], [523, .22], [659, .38]], defeat: [[196, .25], [131, .34]],
};

let activeScene;
let battle;
let battleWeapon = null;
let mode = 'ready';
let soundOn = true;
let audio;
let notice = '';
let noticeUntil = 0;
let selectedChapter=null;
let nextChapterId=null;

function unlockAudio() {
  if (!soundOn || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
}

function playSound(type) {
  if (!soundOn || audio?.state !== 'running' || !sounds[type]) return;
  const start = audio.currentTime;
  sounds[type].forEach(([frequency, duration], index) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const at = start + index * .09;
    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, at);
    gain.gain.setValueAtTime(.001, at);
    gain.gain.exponentialRampToValueAtTime(.065, at + .013);
    gain.gain.exponentialRampToValueAtTime(.001, at + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);
    oscillator.stop(at + duration);
  });
}

function showOverlay(label, title, copy, button) {
  hud['overlay-label'].textContent = label;
  hud['overlay-title'].textContent = title;
  hud['overlay-copy'].textContent = copy;
  hud.start.firstChild.textContent = `${button} `;
  hud['loot-link'].hidden = true;
  hud['next-chapter-link'].hidden=true;nextChapterId=null;
  hud['overlay-loot'].hidden = true;
  hud['overlay-troop-loss'].hidden=true;hud['world-result-link'].hidden=true;
  hud['overlay-stats'].hidden = true;
  hud.overlay.hidden = false;
}

function log(message, type) {
  const row = document.createElement('li');
  row.textContent = `[${clock(battle.time)}] ${message}`;
  row.dataset.tone = ['break', 'combo', 'interrupt'].includes(type) ? 'break'
    : type === 'hurt' ? 'cast' : type === 'critical' ? 'critical' : '';
  hud.feed.prepend(row);
  while (hud.feed.children.length > 16) hud.feed.lastElementChild.remove();
}

function onBattleEvent(event) {
  if(event.type==='troopLoss')window.sangoGenerals?.loseTroops?.(event.memberId,event.troopType,event.amount);
  if(event.type==='wave')applyEnemyDisplay(battle.chapter,battle.waveIndex);
  if (event.type === 'hint' || event.type === 'recover'||event.type==='wave') {
    notice = event.message;
    noticeUntil = battle.time + 1700;
  }
  if (event.message && event.type !== 'hint') log(event.message, event.critical ? 'critical' : event.type);
  playSound(event.critical ? 'critical' : (event.type==='special'||event.type==='exclusive')?'combo':event.type==='assist'?'hit':event.type==='heal'||event.type==='buff'?'guard':event.type);
  activeScene.react(event);

  if (event.type === 'victory' || event.type === 'defeat') {
    mode='ended';
    const attempt=battle,weapon=battleWeapon,won=event.type==='victory';
    const chapter=attempt.chapter??null,participants=attempt.members.filter(m=>!m.trial).map(m=>m.id);
    const campaignReward=won&&chapter&&!chapter.mode?window.sangoGenerals?.rewardChapter(chapter.id,attempt.time,participants):null;
    if(campaignReward&&participants.length&&chapter.id===window.SangoCampaign.chapters[0].id)
      window.sangoGuide?.firstChapterWon();
    const worldReward=chapter?.mode==='territory'?window.sangoGenerals?.worldFinish?.(chapter,won):null;
    const sideReward=won&&chapter?.mode&&chapter.mode!=='territory'?window.sangoGenerals?.rewardChallenge?.(chapter,attempt.members.find(m=>!m.trial)?.id,participants):null;
    const reward=won&&!chapter?window.tideForge?.reward({time:attempt.time,weapon,loadoutLabel:attempt.initialWeaponLabel}):null;
    const equipmentReward=campaignReward?window.tideForge?.rewardCampaign?.(window.SangoCampaign.index(chapter.id),campaignReward.first):sideReward?.reward.gearLevel!==undefined?window.tideForge?.rewardCampaign?.(sideReward.reward.gearLevel,sideReward.reward.gearFirst):null;
    const practiceReward=won&&!chapter?window.sangoGenerals?.rewardVictory(participants):null;
    const manuals=typeof practiceReward==='number'?practiceReward:practiceReward?.manuals??0;
    if(reward)log(reward.loot.text,'combo');
    if(equipmentReward)log(equipmentReward.loot.text,'combo');
    if(manuals)log('獲得兵書 +'+manuals,'combo');
    const diamonds=worldReward?.won?100:campaignReward?(campaignReward.first?100:20):sideReward?30:won&&!chapter?20:0;
    if(diamonds)log('獲得鑽石 +'+diamonds,'combo');
    const earnedMerits=worldReward?.merits??campaignReward?.merits??sideReward?.merits??practiceReward?.merits??[];
    if(earnedMerits.length)log('參戰武將軍功：'+earnedMerits.map(x=>(attempt.members.find(m=>m.id===x.id)?.name??x.id)+' +'+x.gain).join('、'),'combo');
    if(campaignReward)log((campaignReward.first?'首次通關':'通關')+'：招募令 +'+campaignReward.reward.tickets+'、兵書 +'+campaignReward.reward.manuals,'combo');
    activeScene.time.delayedCall(510,()=>{
      if(mode!=='ended'||battle!==attempt)return;
      const {stats,time}=attempt;
      const summary=formatClearTime(Math.round(time))+'　'+(attempt.initialWeaponLabel??TideRefinement.weaponLabel(weapon));
      showOverlay(chapter?chapter.title:(won?'試煉完成':'試煉結束'),won?(chapter?'征戰成功':'挑戰成功'):'再接再厲',summary,'再挑戰一次');
      const troopsSent=attempt.members.reduce((n,m)=>n+(m.troops?.initialCount??0),0),troopsLeft=attempt.members.reduce((n,m)=>n+(m.troops?.count??0),0);
      if(troopsSent){hud['overlay-troop-loss'].textContent='戰損 '+(troopsSent-troopsLeft)+' 人 · 現存 '+troopsLeft+' / '+troopsSent+' 人';hud['overlay-troop-loss'].hidden=false;}
      if(reward){
        const {drop}=reward;
        hud['overlay-loot'].textContent='獲得戰刀 '+TideRefinement.itemNumber(drop)+' +0　'+TideRefinement.statsLabel(drop)+(manuals?'　兵書 +'+manuals:'');
        hud['overlay-loot'].hidden=false;
      }else if(manuals){
        hud['overlay-loot'].textContent='獲得兵書 +'+manuals;hud['overlay-loot'].hidden=false;
      }
      if(chapter?.mode==='territory'){
        hud['world-result-link'].hidden=false;
        if(worldReward?.won){
          const r=worldReward.reward;
          hud['overlay-title'].textContent=worldReward.unified?'天下統一！':'已占領 '+window.SangoWorld.cities[chapter.id].name;
          hud['overlay-loot'].textContent='占領獎勵：糧草 +'+r.grain+'、銀兩 +'+r.silver+'、兵書 +'+r.manuals+'、召喚令 +'+r.tickets;
          hud['overlay-loot'].hidden=false;hud.start.disabled=true;hud.restart.disabled=true;
        }else{
          hud['overlay-loot'].textContent=won?'戰役已失效，請返回地圖確認領地。':'未攻下城池，已消耗的糧草與戰損不退還。';hud['overlay-loot'].hidden=false;
        }
      }else if(sideReward){
        const r=sideReward.reward;
        const text=[r.manuals?'兵書 +'+r.manuals:'',r.tickets?'召喚令 +'+r.tickets:'',r.fragments?(attempt.members.find(m=>m.id===sideReward.target)?.name??'武將')+' 碎片 +'+r.fragments:'',equipmentReward?'裝備：'+equipmentReward.drops.map(x=>window.SangoGear.label(x)).join('、')+' · 裝備招募令 +'+equipmentReward.tickets:''].filter(Boolean).join(' · ');
        hud['overlay-loot'].textContent=text;hud['overlay-loot'].hidden=false;
        if(chapter.mode==='tower'){
          nextChapterId='tower';hud['next-chapter-link'].textContent='挑戰下一層';hud['next-chapter-link'].hidden=false;
        }else{hud.start.disabled=true;hud.restart.disabled=true;}
      }else if(won&&chapter?.mode){
        hud['overlay-loot'].textContent='本次獎勵已領取或挑戰已刷新，請返回副本列表。';hud['overlay-loot'].hidden=false;
      }
      if(campaignReward){
        hud['overlay-loot'].textContent=(campaignReward.first?'首通獎勵':'通關獎勵')+'：招募令 × '+campaignReward.reward.tickets+'　兵書 × '+campaignReward.reward.manuals;
        if(equipmentReward)hud['overlay-loot'].textContent+='　裝備：'+equipmentReward.drops.map(x=>window.SangoGear.label(x)).join('、')+' · 裝備招募令 +'+equipmentReward.tickets;
        hud['overlay-loot'].hidden=false;
        const next=window.SangoCampaign.next(chapter.id);
        if(next&&window.SangoCampaign.unlocked(window.sangoGenerals.campaignProgress(),next.id)){
          nextChapterId=next.id;hud['next-chapter-link'].textContent='挑戰下一章：'+next.title+' →';hud['next-chapter-link'].hidden=false;
        }
      }
      if(diamonds){hud['overlay-loot'].textContent+='　◆ 鑽石 +'+diamonds;hud['overlay-loot'].hidden=false;}
      if(earnedMerits.length){hud['overlay-loot'].textContent+='　軍功：'+earnedMerits.map(x=>(attempt.members.find(m=>m.id===x.id)?.name??x.id)+' +'+x.gain).join('、');hud['overlay-loot'].hidden=false;}
      hud['overlay-stats'].textContent='破甲 '+stats.break+' 次　追擊 '+stats.follow+' 次　打斷 '+stats.interrupt+' 次　特技 '+stats.special+' 次　專武技 '+(stats.exclusive??0)+' 次';
      hud['overlay-stats'].hidden=false;hud['loot-link'].hidden=!reward&&!equipmentReward;
      hud['loot-link'].href=equipmentReward?'#generals-bag':'#generals-equip';
      hud['loot-link'].textContent=equipmentReward?'查看裝備背包':'前往裝備精煉';
      if(!hud['battle-view'].hidden)hud.start.focus({preventScroll:true});
    });
  }
}


function setArmor(value,total){
  if(armorPips.length!==total){
    armorPips=Array.from({length:total},()=>document.createElement('i'));
    hud.armor.replaceChildren(...armorPips);
  }
  armorPips.forEach((pip,index)=>pip.classList.toggle('empty',index>=value));
  hud.armor.setAttribute('aria-label','戰甲數量 '+value+' / '+total);
}
function applyEnemyDisplay(chapter,waveIndex=0){
  const wave=chapter?.waves[waveIndex];
  hud['battle-context-title'].textContent=chapter?chapter.title:'首領試煉';
  hud['battle-context-detail'].textContent=chapter?'第 '+(waveIndex+1)+' / '+chapter.waves.length+' 波 · '+wave.name:'擊敗夏侯惇，取得裝備與兵書。';
  hud['enemy-name'].textContent=wave?.name??'夏侯惇';
  hud['enemy-type'].textContent=wave&&waveIndex<chapter.waves.length-1?'敵軍':'首領';
  const troopType=window.SangoTroops?.enemyType(chapter,waveIndex);
  if(troopType)hud['enemy-type'].textContent+=' · '+window.SangoTroops.types[troopType].name;
  const contextLink=hud['battle-context-link'];if(contextLink){contextLink.href=chapter?.mode==='territory'?'#world':'#campaign';contextLink.textContent=chapter?.mode==='territory'?'返回天下地圖 →':'戰役關卡 →';}
  hud['enemy-standard'].hidden=!wave;
  hud['enemy-standard'].classList.remove('defeated');
  if(wave){
    hud['enemy-standard'].style.setProperty('--enemy-color',wave.color);
    hud['enemy-sigil'].textContent=wave.sigil;
    hud['enemy-rank'].textContent=waveIndex===chapter.waves.length-1?'首領':'敵軍';
  }
}
window.selectCampaignChapter=id=>{
  const chapter=id===null?null:window.SangoCampaign.get(id);
  if(id!==null&&(!chapter||!window.SangoCampaign.unlocked(window.sangoGenerals?.campaignProgress()??window.SangoCampaign.initial(),id)))return false;
  return selectEncounter(chapter);
};
window.sangoGuideBattle=()=>({
  first:selectedChapter?.id===window.SangoCampaign.chapters[0].id&&!selectedChapter.mode,
  mode
});
window.selectSideChallenge=id=>{
  const chapter=window.SangoCampaign.getChallenge(window.sangoGenerals?.campaignProgress()??window.SangoCampaign.initial(),id);
  if(!chapter?.open||(chapter.reward.fragments&&!window.sangoGenerals?.team().some(m=>!m.trial)))return false;
  return selectEncounter(chapter);
};
window.selectWorldAssault=(id,from)=>{
  if(window.troopsLocked?.()||!window.sangoGenerals?.worldQuote?.(id,from)?.ready||!window.sangoGenerals?.worldQuote?.(id,from)?.allowed)return false;
  return selectEncounter(window.SangoWorld.encounter(id,from));
};
window.troopsLocked=()=>Boolean(battle&&!battle.result&&(mode==='fight'||mode==='paused'));
window.abandonBattleForTroops=()=>{if(!window.troopsLocked())return false;selectEncounter(selectedChapter);return true;};
function selectEncounter(chapter){
  if(battle?.chapter?.mode==='territory'&&!battle.result)window.sangoGenerals?.worldCancel?.(battle.chapter);
  mode='ready';battle=undefined;battleWeapon=null;selectedChapter=chapter;noticeUntil=0;hud.start.disabled=false;
  hud.restart.disabled=true;
  showOverlay(chapter?.mode?'副本挑戰':chapter?'主線戰役':'單人試煉',chapter?.title??'夏侯惇',
    chapter?'共 '+chapter.waves.length+' 波敵軍。擊破最後一波才可領取通關獎勵。':'擊破戰甲、追擊弱點，並在攻勢完成前打斷敵將。','開始挑戰');
  hud['arena-status'].textContent='等待開戰';
  hud.timer.textContent='00:00';
  for(const key of ['break','follow','interrupt','special','exclusive'])hud[key+'-count'].textContent='0';
  hud.cue.hidden=true;hud.phase.textContent='守勢';
  hud.feed.replaceChildren();
  const row=document.createElement('li');row.textContent='準備開戰。';hud.feed.append(row);
  buttons.forEach(button=>{button.disabled=true;button.dataset.state='waiting';button.querySelector('.skill-state').textContent='待開戰';});
  activeScene?.resetVisuals();
  window.sangoBattlePreview?.();
  return true;
}
hud['next-chapter-link'].addEventListener('click',event=>{
  event.preventDefault();
  if(nextChapterId==='tower')window.selectSideChallenge('tower');else if(nextChapterId)window.selectCampaignChapter(nextChapterId);
});

let teamControls=new Map();
function setGeneralActor(actor,general){
  const p=window.SangoGenerals.portraitSpec(general);if(!p)return;
  if(!p.frame||actor.texture?.key!==p.key&&actor.setTexture)actor.setTexture?.(p.key,p.frame??undefined);
  else actor.setFrame(p.frame);
}
function applyGeneralDisplay(general) {
  hud['battle-general-mark'].textContent=general?.faction??'—';
  hud['battle-general-name'].textContent=general?general.name+(general.trial?'（試用）':' Lv.'+general.level):'全隊倒下';
  if(general && activeScene){
    setGeneralActor(activeScene.player,general);
    activeScene.player.memberPosition=general.position;
  }
  if(general?.weaponProfile){
    hud['battle-weapon'].textContent=general.weaponLabel;
    hud['battle-weapon-stats'].hidden=false;
    hud['battle-weapon-stats'].textContent='裝備 '+general.gearCount+'/6 · 暴擊率 '+Math.round(general.weaponProfile.criticalChance*100)+'%';
  }
}

function renderBattleBonds(active){
  const root=hud['battle-bonds'];
  const heading=document.createElement('strong');heading.textContent='本場羈絆';
  const list=document.createElement('div');list.className='battle-bond-list';
  if(active.length){
    for(const bond of active){
      const chip=document.createElement('span');chip.className='battle-bond-chip';
      const title=document.createElement('b');title.textContent=bond.name;
      const effect=document.createElement('small');effect.textContent=bond.description;
      chip.append(title,effect);list.append(chip);
    }
  }else{const msg=document.createElement('small');msg.textContent='尚無啟用羈絆';list.append(msg);}
  root.replaceChildren(heading,list);
}

function renderTeam(team){
  const scores=team.map(m=>window.SangoGenerals.power(m));hud['battle-power'].textContent='隊伍戰力 '+scores.reduce((a,b)=>a+b,0).toLocaleString('zh-TW')+(team[0]?.cityBonus?.hp?' · 兵營生命 +'+Math.round(team[0].cityBonus.hp*100)+'% / 傷害 +'+Math.round(team[0].cityBonus.damage*100)+'%':'');
  teamControls=new Map();
  const controls=[];
  for(let position=0;position<3;position++){
    const member=team.find(m=>m.position===position);
    const box=document.createElement('article');
    box.className='battle-member'+(member?' '+member.quality:' empty');
    const button=document.createElement('button');
    button.className='team-special';button.type='button';button.disabled=true;
    const key=document.createElement('kbd');key.textContent=position+5;
    const head=document.createElement('div');head.className='team-member-head';
    if(member){
      const portrait=document.createElement('div');portrait.className='team-member-portrait';
      window.SangoGenerals.decoratePortrait(portrait,member);
      
      portrait.setAttribute('aria-hidden','true');
      const info=document.createElement('div');info.className='team-member-info';
      const name=document.createElement('strong');name.textContent=member.name+(member.trial?'（試用）':'');
      const role=document.createElement('small');role.textContent=['主將','副將一','副將二'][position]+' · Lv.'+member.level+' · 戰力 '+window.SangoGenerals.power(member).toLocaleString('zh-TW');
      const status=document.createElement('span');status.className='team-member-status';
      const troopText=document.createElement('small');troopText.className='team-troop-status';
      info.append(name,role,status);if(member.troops)info.append(troopText);
      if(member.equippedExclusive||member.exclusiveWeapon){const weapon=document.createElement('small');weapon.className='exclusive-weapon'+(member.equippedExclusive?' equipped-exclusive-weapon':'');weapon.textContent=member.equippedExclusive?member.equippedExclusive.name+'（專武裝備）':member.exclusiveWeapon+'（養成覺醒）';info.append(weapon);}head.append(portrait,info);
      const hp=document.createElement('div');hp.className='team-member-hp';hp.setAttribute('role','progressbar');hp.setAttribute('aria-label',member.name+' 生命');
      const fill=document.createElement('i');const value=document.createElement('span');hp.append(fill,value);
      const skill=document.createElement('strong');skill.textContent=member.skill.name+' Lv.'+(member.skill.level??1);
      const cooldown=document.createElement('small');cooldown.textContent=member.skill.cooldown?'開戰待命':'被動';
      button.title=member.skill.description;button.setAttribute('aria-label',member.name+' '+member.skill.name+'：'+member.skill.description);
      button.append(key,skill,cooldown);button.addEventListener('click',()=>use('special-'+position));
      const desc=document.createElement('p');desc.className='team-skill-desc';desc.textContent=member.skill.description;
      box.append(head,hp);
      if(member.activeSets?.length){
        const sets=document.createElement('div');sets.className='battle-member-sets';
        for(const set of member.activeSets){
          const tag=document.createElement('span');
          tag.textContent=set.name+' '+(set.active4?'4':'2')+' 件';
          tag.title=set.two+(set.active4?'；'+set.four:'');sets.append(tag);
        }
        box.append(sets);
      }
      box.append(button,desc);
      let exclusiveButton=null,exclusiveCooldown=null;
      if(member.exclusiveSkill){
        const exclusive=member.exclusiveSkill;
        exclusiveButton=document.createElement('button');exclusiveButton.type='button';exclusiveButton.disabled=true;
        exclusiveButton.className='team-special exclusive-skill-button';
        const kbd=document.createElement('kbd');kbd.textContent=[8,9,0][position];
        const title=document.createElement('strong');title.textContent='專武 · '+exclusive.name;
        exclusiveCooldown=document.createElement('small');exclusiveCooldown.textContent='開戰待命';
        exclusiveButton.title=exclusive.description;exclusiveButton.setAttribute('aria-label',member.name+' 專武 '+exclusive.name+'：'+exclusive.description);
        exclusiveButton.append(kbd,title,exclusiveCooldown);exclusiveButton.addEventListener('click',()=>use('exclusive-'+position));
        const detail=document.createElement('p');detail.className='team-skill-desc exclusive-skill-desc';detail.textContent=exclusive.description+' 冷卻 '+exclusive.cooldown+' 秒。';
        box.append(exclusiveButton,detail);
      }
      teamControls.set(position,{box,button,fill,value,hp,status,cooldown,troopText,exclusiveButton,exclusiveCooldown});
    }else{
      head.textContent=['主將','副將一','副將二'][position]+' · 未配置';
      button.append(key,document.createTextNode(' 未配置'));box.append(head,button);
    }
    controls.push(box);
  }
  hud['battle-team'].replaceChildren(...controls);
  updateTeamCards(team,0,team[0]?.position,false);
}
function updateTeamCards(members,time,frontPosition,fighting){
  for(const m of members){
    const ui=teamControls.get(m.position);
    if(!ui)continue;
    const maxHp=m.maxHp??m.profile.playerMax,hp=m.hp??maxHp;
    const left=Math.max(0,(m.readyAt??2000)-time);
    ui.fill.style.width=(hp/maxHp*100)+'%';ui.value.textContent=hp+' / '+maxHp;
    ui.hp.setAttribute('aria-valuemax',maxHp);ui.hp.setAttribute('aria-valuenow',hp);
    if(m.troops&&window.SangoTroops){
      const match=window.SangoTroops.matchup(m.troops.type,battle?.enemyTroopType??window.SangoTroops.enemyType(selectedChapter));
      ui.troopText.textContent=m.troops.count?(window.SangoTroops.types[m.troops.type].name+' '+(m.troops.aptitude??'B')+' · '+m.troops.count+' / '+m.troops.capacity+(match===1?' · 克制':match===-1?' · 被克制':'')):'未帶兵';
    }
    const effects=[];
    if(m.buffUntil>time)effects.push('增傷');
    if(m.evasionUntil>time)effects.push('閃避');
    if(m.reductionUntil>time)effects.push('減傷');
    ui.status.textContent=hp<=0?'倒下':[(m.position===frontPosition?'前陣':'援擊'),...effects].join(' · ');
    ui.box.classList.toggle('fallen',hp<=0);
    ui.box.classList.toggle('front',m.position===frontPosition&&hp>0);
    ui.cooldown.textContent=hp<=0?'已倒下':!m.skill.cooldown?'被動・自動觸發':!fighting?(mode==='paused'?'已暫停':mode==='ended'?'戰鬥結束':'開戰待命'):left>0?seconds(left):'可施放';
    ui.button.disabled=!fighting||hp<=0||!m.skill.cooldown||left>0;
    ui.button.classList.toggle('available',!ui.button.disabled);
    if(ui.exclusiveButton){
      const remaining=Math.max(0,(m.exclusiveReadyAt??6000)-time);
      ui.exclusiveCooldown.textContent=hp<=0?'已倒下':!fighting?(mode==='paused'?'已暫停':mode==='ended'?'戰鬥結束':'開戰待命'):remaining>0?seconds(remaining):'可施放';
      ui.exclusiveButton.disabled=!fighting||hp<=0||!m.exclusiveSkill||remaining>0;
      ui.exclusiveButton.classList.toggle('available',!ui.exclusiveButton.disabled);
    }
  }
}
function currentDeployment(){
  const team=window.sangoGenerals?.team()??window.SangoGenerals.deployment(window.SangoGenerals.initial());
  return window.tideForge?.gearTeam?.(team)??team;
}
window.sangoBattlePreview=()=>{
  if(!window.SangoGenerals)return;
  const prepared=window.SangoBonds.prepare(currentDeployment());
  const team=prepared.members;
  const score=team[0]?.trial?0:team.reduce((sum,m)=>sum+window.SangoGenerals.power(m),0);
  hud['formation-power'].textContent=score?'隊伍戰力 '+score.toLocaleString('zh-TW'):'尚未配置武將';
  window.imperialView?.power(score);
  if(mode!=='ready')return;
  renderBattleBonds(prepared.active);
  applyGeneralDisplay(team[0]);
  if(activeScene)activeScene.previewMembers=team;
  renderTeam(team);
  setMeter('player',team[0].profile.playerMax,team[0].profile.playerMax);
  applyEnemyDisplay(selectedChapter);
  const wave=selectedChapter?.waves[0];
  const capacity=wave?window.SangoCampaign.maxHp(wave,team.length):max.boss+120*(team.length-1);
  setMeter('boss',capacity,capacity);
  setArmor(wave?.armor??max.armor,wave?.armor??max.armor);
};

function start() {
  if (!activeScene) return;
  unlockAudio();
  if(selectedChapter?.mode==='territory'){
    const fresh=window.sangoGenerals?.worldBegin?.(selectedChapter.id,selectedChapter.from);
    if(!fresh){
      if(battle?.chapter?.mode==='territory')window.sangoGenerals?.worldCancel?.(battle.chapter);
      mode='ended';showOverlay('天下征戰','無法發兵','請返回地圖確認行軍已抵達，以及上陣武將與士兵。','返回地圖');hud.start.disabled=true;hud.restart.disabled=true;hud['world-result-link'].hidden=false;return;
    }
    selectedChapter=fresh;
  }else if(selectedChapter?.mode){
    const fresh=window.SangoCampaign.getChallenge(window.sangoGenerals.campaignProgress(),selectedChapter.id);
    if(!fresh?.open||fresh.date!==selectedChapter.date||fresh.floor!==selectedChapter.floor||
      (fresh.reward.fragments&&!window.sangoGenerals.team().some(m=>!m.trial))){
      showOverlay('副本挑戰','挑戰已刷新或完成','請返回副本列表重新選擇。','返回列表');hud.start.disabled=false;
      mode='ended';location.hash='campaign';return;
    }
  }
  const team=currentDeployment();
  battleWeapon=team[0].weaponProfile?(team[0].weapon?.kind==='legacy'?team[0].weapon:null):(window.tideForge?.loadout()??null);
  const weaponProfile=TideRefinement.battleProfile(battleWeapon);
  const BattleClass=selectedChapter?CampaignCombat:TeamCombat;
  battle=new BattleClass(onBattleEvent,TideRefinement.bonus(battleWeapon?.level),{...weaponProfile,team,chapter:selectedChapter});
  battle.initialWeaponLabel=team[0].weaponLabel??TideRefinement.weaponLabel(battleWeapon);
  applyEnemyDisplay(selectedChapter);
  applyGeneralDisplay(battle.front);
  renderBattleBonds(battle.bonds);
  renderTeam(battle.members);
  if(!team[0].weaponProfile){hud['battle-weapon'].textContent = battleWeapon ? `戰刀 ${TideRefinement.itemNumber(battleWeapon)} ${TideRefinement.grade(battleWeapon.level)}` : '制式武器';
  hud['battle-weapon-stats'].hidden = !battleWeapon;
  hud['battle-weapon-stats'].textContent = battleWeapon ? TideRefinement.statsLabel(battleWeapon) : '';}
  mode = 'fight';
  noticeUntil = 0;
  hud.feed.replaceChildren();
  for(const member of battle.members)for(const set of member.activeSets??[])log(member.name+'：'+set.name+'套裝 · '+set.two+(set.active4?'；'+set.four:''),'combo');
  for(const bond of battle.bonds)log('啟用羈絆：'+bond.name+' · '+bond.description,'combo');
  log((battle.enemyName??'夏侯惇')+' 現身。善用破甲削弱敵將的戰甲。');
  hud.overlay.hidden = true;
  hud.restart.disabled = selectedChapter?.mode==='territory';
  activeScene.resetVisuals();
  drawHUD();
  hud.arena.focus({ preventScroll: true });
}

function resumeOrStart() {
  if (mode !== 'paused') {
    start();
    return;
  }
  unlockAudio();
  mode = 'fight';
  hud.overlay.hidden = true;
  drawHUD();
  hud.arena.focus({ preventScroll: true });
}

function setMeter(name, value, total) {
  hud[`${name}-fill`].style.width = `${100 * value / total}%`;
  hud[`${name}-hp`].textContent = `${value} / ${total}`;
  hud[`${name}-meter`].setAttribute('aria-valuemax', total);
  hud[`${name}-meter`].setAttribute('aria-valuenow', value);
}

function drawHUD() {
  if (!battle) return;
  const { time, cast, openUntil, armor, guardUntil, cooldowns, enraged, stats } = battle;
  const fighting = mode === 'fight';
  setMeter('boss', battle.boss, battle.bossMax);
  if(activeScene?.player.memberPosition!==battle.frontPosition||!battle.front)applyGeneralDisplay(battle.front);
  updateTeamCards(battle.members,time,battle.frontPosition,fighting);
  setMeter('player', battle.player, battle.playerMax);
  setArmor(armor,battle.armorMax??max.armor);
  hud['enemy-standard'].classList.toggle('defeated',battle.result==='victory');
  hud.phase.textContent = battle.result === 'victory' ? '倒下' : battle.stunUntil>time ? '暈眩' : !armor ? '破防' : enraged ? '狂怒' : '守勢';
  hud.timer.textContent = clock(time);
  Object.entries(stats).forEach(([key, count]) => { hud[`${key}-count`].textContent = count; });

  const opened = openUntil > time;
  hud.cue.hidden = !fighting || (!cast && !opened);
  if (!hud.cue.hidden) {
    const bell = cast?.kind === 'bell';
    const left = cast ? cast.end - time : openUntil - time;
    hud.cue.dataset.tone = cast ? (bell ? 'cast' : 'sweep') : 'break';
    hud['cue-label'].textContent = cast ? (bell ? '可打斷' : '格擋預警') : '破防';
    hud['cue-title'].textContent = cast?.name ?? '弱點暴露';
    hud['cue-time'].textContent = seconds(left);
    hud['cue-fill'].style.width = `${100 * left / (cast?.duration ?? timings.opening)}%`;
  }

  const rendLeft = cooldowns.rend - time;
  const guardLeft = cooldowns.guard - time;
  const skillStates = {
    rend: rendLeft > 0 ? ['cooldown', seconds(rendLeft)] : ['ready', '可用'],
    follow: opened ? ['window', `接招 ${seconds(openUntil - time)}`]
      : battle.followQueued ? ['window', '已排入接招'] : ['waiting', '等待破防'],
    interrupt: cast?.kind === 'bell' ? ['window', '現在打斷'] : ['waiting', '等待蓄力'],
    guard: guardUntil > time ? ['window', `格擋 ${seconds(guardUntil - time)}`]
      : guardLeft > 0 ? ['cooldown', seconds(guardLeft)] : ['ready', '可用'],
  };
  buttons.forEach((button) => {
    const [state, label] = skillStates[button.dataset.action];
    button.disabled = !fighting;
    button.dataset.state = state;
    button.querySelector('.skill-state').textContent = label;
  });

  hud['arena-status'].textContent = battle.result === 'victory' ? '首領已擊倒'
    : battle.result === 'defeat' ? '戰鬥結束'
      : mode === 'paused' ? '已暫停'
        : time < noticeUntil ? notice : '戰鬥中';
}

function use(action) {
  if (mode !== 'fight') return;
  unlockAudio();
  battle.use(action);
  drawHUD();
}

hud.arena.tabIndex = -1;
hud.start.addEventListener('click', resumeOrStart);
hud.restart.addEventListener('click', start);
hud.sound.addEventListener('click', () => {
  soundOn = !soundOn;
  if (soundOn) unlockAudio();
  hud.sound.textContent = soundOn ? '音效開啟' : '音效關閉';
  hud.sound.setAttribute('aria-pressed', soundOn);
});
buttons.forEach((button) => button.addEventListener('click', () => use(button.dataset.action)));
const shortcuts = { 1: 'rend', 2: 'follow', 3: 'interrupt', 4: 'guard', 5:'special-0',6:'special-1',7:'special-2',8:'exclusive-0',9:'exclusive-1',0:'exclusive-2' };
window.addEventListener('keydown', (event) => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || !shortcuts[event.key] || mode !== 'fight') return;
  event.preventDefault();
  use(shortcuts[event.key]);
});
function pauseBattle() {
  if (mode !== 'fight') return;
  mode = 'paused';
  showOverlay('單人首領試煉', '戰鬥暫停', '繼續戰鬥會沿用開戰時的武器與出戰陣容。換裝後可重新挑戰。', '繼續戰鬥');
  drawHUD();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseBattle();
});

class Arena extends Phaser.Scene {
  preload() {
    for(const sheet of window.SangoGenerals.portraitSheets)this.load.image(sheet.key,sheet.path);
  }

  create() {
    for(const sheet of window.SangoGenerals.portraitSheets){
      if(sheet.count===1)continue;
      const atlas=this.textures.get(sheet.key),image=atlas.getSourceImage();
      for(let index=0;index<sheet.count;index++){
        const column=index%sheet.columns,row=Math.floor(index/sheet.columns);
        const x=Math.round(image.width*column/sheet.columns),end=Math.round(image.width*(column+1)/sheet.columns);
        const y=Math.round(image.height*row/sheet.rows),bottom=Math.round(image.height*(row+1)/sheet.rows);
        atlas.add('general-'+(sheet.start+index),0,x,y,end-x,bottom-y);
      }
    }
    this.rings = this.add.graphics();
    this.shadows = this.add.graphics();
    this.reserveActors=Array.from({length:2},()=>this.add.image(0,0,'generals','general-2').setOrigin(.51,.95).setVisible(false));
    this.player = this.add.image(0, 0, 'generals', 'general-2').setOrigin(.51, .95).setDepth(1);
    this.boss = this.add.image(0, 0, 'generals', 'general-4').setOrigin(.50, .96).setDepth(1);
    this.flashes = this.add.graphics().setDepth(2);
    this.floating = this.add.group();
    this.effects = [];
    this.motionTweens = {};
    this.heroMove = 0;
    this.bossMove = 0;
    this.lastHud = -100;
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = hud.stage;
      if (width && height && (width !== this.scale.width || height !== this.scale.height)) {
        this.scale.resize(width, height);
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(hud.stage);
    this.events.once('shutdown', () => observer.disconnect());
    resize();
    this.resetVisuals();
    activeScene = this;
    window.sangoBattlePreview?.();
    hud.start.disabled = false;
  }

  resetVisuals() {
    Object.values(this.motionTweens).forEach((tween) => tween.stop());
    this.motionTweens = {};
    this.floating.clear(true, true);
    this.effects.length = 0;
    this.heroMove = this.bossMove = 0;
    this.player.clearTint();
    this.boss.clearTint();
    this.placeActors(this.time.now);
  }

  placeActors(now) {
    const { width, height } = this.scale.gameSize;
    const bossHeight = Math.min(height * .61, width * .46);
    const heroHeight = Math.min(height * .57, width * .43);
    const bob = reducedMotion ? 0 : Math.sin(now / 350) * 2;
    const members=battle?.members??this.previewMembers??[];
    const frontPosition=battle?(battle.frontPosition??this.player.memberPosition):members[0]?.position;
    const reserves=members.filter(m=>m.position!==frontPosition).slice(0,2);
    const multi=members.length>1;
    this.player.setScale(heroHeight / this.player.height*(multi ? .88 : 1)).setPosition(width * (multi ? .41 : .31) + this.heroMove, height * .80 + bob);
    this.boss.setScale(bossHeight / this.boss.height).setPosition(width * (multi ? .76 : .68) + this.bossMove, height * .78 - bob / 2);
    this.reserveActors.forEach((actor,i)=>{
      const m=reserves[i];actor.setVisible(Boolean(m));if(!m)return;
      actor.memberPosition=m.position;setGeneralActor(actor,m);
      actor.setScale(heroHeight*.62/actor.height).setPosition(width*(.12+i*.14),height*(i ? .83 : .68)+bob/2);
      actor.setAlpha(m.hp===0 ? .28 : .9);
    });
    this.boss.setAlpha(selectedChapter?0:battle?.result === 'victory' ? .48 : 1);
    this.player.setAlpha(battle?.result === 'defeat' ? .48 : 1);
    this.shadows.clear().fillStyle(0x051214, .69);
    this.shadows.fillEllipse(this.player.x + 1, this.player.y - 1, heroHeight * .62, heroHeight * .16);
    this.shadows.fillEllipse(this.boss.x + 1, this.boss.y, bossHeight * 1.15, bossHeight * .26);
  }

  update(now, delta) {
    if (mode === 'fight') battle.advance(delta*(window.sangoBattleSpeed||1));
    if (now - this.lastHud >= 45) {
      drawHUD();
      this.lastHud = now;
    }
    this.placeActors(now);
    this.paintEffects(now);
  }

  move(property, distance) {
    if (reducedMotion) return;
    this.motionTweens[property]?.stop();
    this[property] = 0;
    this.motionTweens[property] = this.tweens.addCounter({ from: 0, to: distance, duration: 105, yoyo: true,
      onUpdate: (tween) => { this[property] = tween.getValue(); },
      onComplete: () => { this[property] = 0; delete this.motionTweens[property]; },
    });
  }

  react(event) {
    const { type, amount, blocked, critical } = event;
    const impact = critical ? 0xffd05f : eventColor[type];
    if (type === 'windup') {
      this.move('heroMove', -8);
      return;
    }
    if (!impact) return;
    const actor=event.position===this.player.memberPosition?this.player:this.reserveActors.find(a=>a.visible&&a.memberPosition===event.position)??this.player;
    const friendly=['hurt','guard','heal','evade','buff'].includes(type);
    const target=friendly?actor:this.boss;
    if (type === 'hurt') this.move('bossMove', -20);
    else if (!friendly&&actor===this.player) this.move('heroMove', 28);
    const { width } = this.scale.gameSize;
    const baseLabel = type === 'break' ? '破防！' : type === 'combo' ? '接招！' : type === 'interrupt' ? '打斷！'
      : type === 'guard' ? '格擋' : '';
    const label={exclusive:'專武技！',special:'特技！',assist:'援擊',heal:'回復',evade:'閃避',buff:'增益'}[type]||baseLabel;
    const message = [label, critical ? '暴擊' : '', amount ? (type === 'heal' ? `+${amount}` : type === 'hurt' ? `−${amount}${blocked ? ' · 格擋' : ''}` : `−${amount}`) : ''].filter(Boolean).join('  ');
    const text = this.add.text(target.x, target.y - target.displayHeight * .60, message, {
      fontFamily: 'Microsoft JhengHei, PingFang TC, sans-serif', fontSize: `${Math.max(15, Math.min(24, width / 36))}px`,
      fontStyle: 'bold', color: Phaser.Display.Color.IntegerToColor(impact).rgba,
      stroke: '#0e181a', strokeThickness: 4,
    }).setOrigin(.5).setDepth(3);
    this.floating.add(text);
    this.tweens.add({ targets: text, y: text.y - (reducedMotion ? 0 : 48), alpha: 0, duration: 710,
      ease: 'Cubic.easeOut', onComplete: () => text.destroy() });
    this.effects.push({ target, color: impact, start: this.time.now, heavy: critical || Boolean(label) });
  }

  paintEffects(now) {
    const { width, height } = this.scale.gameSize;
    const rings = this.rings.clear();
    const flashes = this.flashes.clear();
    if (battle && !battle.result) {
      const { cast, time, openUntil, guardUntil } = battle;
      if (cast) {
        const color = cast.kind === 'bell' ? 0xff744e : 0xefb786;
        const charge = (time - cast.start) / cast.duration;
        const size = Math.min(width * .62, height * 1.12);
        rings.fillStyle(color, .07 + charge * .12).fillEllipse(this.boss.x, this.boss.y, size, size * .38);
        rings.lineStyle(2, color, .48).strokeEllipse(this.boss.x, this.boss.y, size, size * .38);
        rings.lineStyle(3, color, .84).strokeEllipse(this.boss.x, this.boss.y, size * Math.max(.05, charge), size * .38 * Math.max(.05, charge));
      }
      if (openUntil > time) {
        const size = this.boss.displayWidth * .83;
        rings.lineStyle(3, 0x88ffdc, .94).strokeEllipse(this.boss.x, this.boss.y, size, size * .26);
        rings.fillStyle(0x88ffdc, .17).fillEllipse(this.boss.x, this.boss.y, size, size * .26);
      }
      if (guardUntil > time) {
        flashes.lineStyle(2, 0xb8d8ff, .8).strokeEllipse(this.player.x, this.player.y - this.player.displayHeight * .35,
          this.player.displayWidth * .72, this.player.displayHeight * .81);
      }
    }
    this.effects = this.effects.filter(({ start }) => now - start < 300);
    for (const { target, color, start, heavy } of this.effects) {
      const progress = Math.max(0, (now - start) / 300);
      const radius = (heavy ? 59 : 43) * (.34 + progress);
      const y = target.y - target.displayHeight * .39;
      flashes.lineStyle(heavy ? 4 : 2, color, (1 - progress) * .9);
      const rays = heavy ? 8 : 5;
      for (let ray = 0; ray < rays; ray++) {
        const angle = ray * Math.PI * 2 / rays + .3;
        const dx = Math.cos(angle) * radius;
        const dy = Math.sin(angle) * radius * .65;
        flashes.lineBetween(target.x + dx * .6, y + dy * .6, target.x + dx, y + dy);
      }
      if (heavy) flashes.strokeEllipse(target.x, y, radius * 1.5, radius * 1.05);
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'stage',
  width: 1040,
  height: 520,
  transparent: true,
  scale: { mode: Phaser.Scale.NONE },
  loader: { imageLoadType: 'HTMLImageElement' },
  scene: Arena,
});
