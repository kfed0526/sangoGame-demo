((root)=>{
  'use strict';
  const slots=Object.freeze({
    weapon:{name:'武器',glyph:'刃',main:'might',names:['青鋼劍','玄鐵戰刀','鎏金龍戟']},
    helmet:{name:'頭盔',glyph:'冠',main:'intelligence',names:['鐵羽盔','紫霄冠','天策金冠']},
    armor:{name:'鎧甲',glyph:'甲',main:'command',names:['鎖環甲','玄鱗鎧','金麟戰鎧']},
    boots:{name:'戰靴',glyph:'靴',main:'agility',names:['輕騎靴','踏雲靴','御風戰靴']},
    accessory:{name:'飾品',glyph:'佩',main:'vitality',names:['青玉佩','紫珀墜','龍紋金璽']},
    treasure:{name:'寶物',glyph:'寶',main:'vitality',names:['古卷','靈寶','傳國重器']}
  });
  const keys=Object.keys(slots);
  const equipmentKeys=keys.filter(k=>k!=='treasure');
  const treasures=Object.freeze({
    scroll:Object.freeze({id:'scroll',name:'山河古卷',quality:'blue',stat:'intelligence',description:'計策傷害 +5%。',effect:Object.freeze({strategy:.05})}),
    mirror:Object.freeze({id:'mirror',name:'龍紋古鏡',quality:'purple',stat:'agility',description:'暴擊率 +8%。',effect:Object.freeze({critical:.08})}),
    bell:Object.freeze({id:'bell',name:'鎮魂銅鐘',quality:'purple',stat:'vitality',description:'受到傷害 -8%。',effect:Object.freeze({taken:-.08})}),
    seal:Object.freeze({id:'seal',name:'傳國玉璽',quality:'gold',stat:'command',description:'全能力 +8%。',effect:Object.freeze({allStats:.08})}),
    talisman:Object.freeze({id:'talisman',name:'天命兵符',quality:'orange',stat:'might',description:'特技傷害 +15%，冷卻時間 -10%。',effect:Object.freeze({special:.15,cooldown:-.1})})
  });
  const treasureIds=Object.keys(treasures),treasureInfo=item=>item?.treasureId?treasures[item.treasureId]??null:null;
  const sets=Object.freeze(Object.fromEntries([
    ['warlord','戰神','武力 +10%','物理傷害 +20%',{might:.1},{physical:.2}],
    ['strategist','軍師','智力 +10%','計策傷害 +20%',{intelligence:.1},{strategy:.2}],
    ['guardian','虎衛','統率 +10%','受到傷害 -15%',{command:.1},{taken:-.15}],
    ['swift','疾風','敏捷 +10%','特技冷卻時間 -15%',{agility:.1},{cooldown:-.15}],
    ['benevolent','仁德','生命上限 +10%','治療效果 +25%',{hp:.1},{healing:.25}]
  ].map(([id,name,two,four,bonus2,bonus4])=>[id,Object.freeze({id,name,two,four,bonus2:Object.freeze(bonus2),bonus4:Object.freeze(bonus4)})])));
  const setIds=Object.keys(sets);
  function setFor(item){return item?.kind!=='legacy'&&!item?.exclusiveFor&&!item?.treasureId&&Object.hasOwn(sets,item?.setId)?sets[item.setId]:null;}
  function evaluateSets(items){
    const seen=new Set(),counts=Object.fromEntries(setIds.map(id=>[id,0]));
    for(const item of items){
      if(!item||!Object.hasOwn(slots,item.slot)||seen.has(item.slot))continue;
      seen.add(item.slot);
      const set=setFor(item);if(set)counts[set.id]++;
    }
    return setIds.map(id=>({...sets[id],count:counts[id],active2:counts[id]>=2,active4:counts[id]>=4}));
  }
  function setBonuses(progress){
    const out={might:0,intelligence:0,command:0,agility:0,hp:0,physical:0,strategy:0,taken:0,cooldown:0,healing:0};
    for(const set of progress)for(const effects of [set.active2?set.bonus2:{},set.active4?set.bonus4:{}])
      for(const [key,value] of Object.entries(effects))out[key]+=value;
    return out;
  }
  function statsWithSets(base,attributes,bonuses){
    return Object.fromEntries(Object.entries(base).map(([key,value])=>[key,Math.round((value+(attributes[key]??0))*(1+(bonuses[key]??0)))]));
  }
  const tiers=Object.freeze({blue:{name:'藍色',rank:0,affixes:1},purple:{name:'紫色',rank:1,affixes:2},gold:{name:'金色',rank:2,affixes:3},orange:{name:'橘色',rank:3,affixes:4}});
  const attributes=Object.freeze({might:'武力',intelligence:'智力',command:'統率',agility:'敏捷',vitality:'體力',crit:'暴擊率'});
  const generalModel=()=>typeof module==='object'?require('./generals-model'):root.SangoGenerals;
  function exclusiveCatalog(){
    const m=generalModel();if(!m)return [];
    return m.cards.filter(c=>['gold','orange'].includes(c.quality)).map(c=>{
      const a=m.advancements[c.id];
      return {id:c.id,name:a.weapon,general:c.name,quality:c.quality,stat:a.stat,skillBonus:c.quality==='orange'?.20:.15,skill:m.exclusiveSkill(c.id)};
    });
  }
  function exclusiveInfo(item){return item?.exclusiveFor?exclusiveCatalog().find(x=>x.id===item.exclusiveFor)??null:null;}
  const exclusiveSkillFor=item=>exclusiveInfo(item)?generalModel().exclusiveSkill(item.exclusiveFor,item.level,item.stars??1):null;
  const canEquip=(item,who)=>!item?.exclusiveFor||item.exclusiveFor===who;
  const mainStat=item=>exclusiveInfo(item)?.stat??treasureInfo(item)?.stat??slots[item.slot].main;
  const stars=item=>item?.stars??1;
  const starBonus=item=>1+(stars(item)-1)*.10;
  const weaponAttack=item=>item?.kind==='legacy'?item.attack:(exclusiveInfo(item)?(item.quality==='orange'?18:16):item?10+tiers[item.quality].rank*2:10)+(item?stars(item)-1:0);
  const summonRates=Object.freeze({blue:60,purple:30,gold:7,exclusiveGold:2,exclusiveOrange:1});
  const stats=Object.keys(attributes).filter(k=>k!=='crit');
  const rates=Object.freeze([[75,23,2],[68,28,4],[60,33,7],[50,40,10],[40,45,15],[35,45,20],[30,45,25],[25,45,30],[20,45,35],[15,45,40]].map(Object.freeze));
  // Smith levels above 10 improve rarity without changing campaign drops or item base limits.
  function craftRates(level){
    const n=Math.min(20,Math.max(1,Math.floor(level)||1));
    return n<=10?rates[n-1]:[25-n,55-n,20+2*n];
  }
  const choice=(items,random)=>items[Math.min(items.length-1,Math.max(0,Math.floor(random()*items.length)))];
  const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;
  const validId=id=>Number.isSafeInteger(id)&&id>0;
  const ref=item=>item.kind==='legacy'?'w:'+item.id:'g:'+item.id;
  const name=item=>exclusiveInfo(item)?.name??treasureInfo(item)?.name??(item.kind==='legacy'?'青鋒刀':(setFor(item)?setFor(item).name+'・':'')+slots[item.slot].names[tiers[item.quality].rank]);
  const label=item=>name(item)+' #'+String(item.id).padStart(2,'0')+' +'+item.level+(item.stars>1?' · '+item.stars+' 星':'');
  const fresh=()=>({
    gear:equipmentKeys.map((slot,i)=>({id:i+1,slot,quality:'blue',level:0,base:4,affixes:[{key:stats[(i+1)%stats.length],value:2}]})),
    nextGearId:equipmentKeys.length+1,
    gearAssignments:{},gearTickets:20,gearDrawTotal:0,gearLast:[],treasureTickets:10,treasureDrawTotal:0,treasureLast:[]
  });
  function all(state){
    return [...state.gear.map(x=>({...x,kind:'gear'})),...state.weapons.map(x=>({...x,slot:'weapon',quality:'blue',kind:'legacy'}))];
  }
  function find(state,id){
    if(typeof id!=='string')return null;
    const match=/^(g|w):([1-9][0-9]*)$/.exec(id);
    if(!match)return null;
    const n=Number(match[2]),raw=(match[1]==='g'?state.gear:state.weapons).find(x=>x.id===n);
    return raw?{...raw,kind:match[1]==='g'?'gear':'legacy',slot:match[1]==='g'?raw.slot:'weapon',quality:match[1]==='g'?raw.quality:'blue'}:null;
  }
  function owner(state,id){
    for(const [who,items] of Object.entries(state.gearAssignments))for(const [slot,value] of Object.entries(items))if(value===id)return {who,slot};
    return null;
  }
  function unequip(state,who,slot){
    if(!state.gearAssignments[who]?.[slot])return false;
    delete state.gearAssignments[who][slot];
    if(!Object.keys(state.gearAssignments[who]).length)delete state.gearAssignments[who];
    return true;
  }
  function removeRef(state,id){
    const current=owner(state,id);
    if(current)unequip(state,current.who,current.slot);
  }
  function equip(state,who,id,owned){
    if(!Array.isArray(owned)||!owned.includes(who))return false;
    const item=find(state,id);
    if(!item||!canEquip(item,who))return false;
    const current=owner(state,id);
    if(current)unequip(state,current.who,current.slot);
    state.gearAssignments[who]??={};
    state.gearAssignments[who][item.slot]=id;
    return true;
  }
  function restore(state,raw){
    Object.assign(state,fresh());
    if(Array.isArray(raw?.gear)){
      const unique=new Map();
      for(const item of raw.gear){
        const tier=tiers[item?.quality];
        const exclusive=exclusiveInfo(item),treasure=treasureInfo(item);
        const promoted=item?.quality==='gold'&&['guan-yu','zhao-yun','zhang-fei','zhuge-liang'].includes(item.exclusiveFor);
        if(item?.exclusiveFor&&(!exclusive||item.slot!=='weapon'||(item.quality!==exclusive.quality&&!promoted))||item?.treasureId&&(!treasure||item.slot!=='treasure'||item.quality!==treasure.quality)||item?.slot==='treasure'&&!treasure||item?.quality==='orange'&&!exclusive&&!treasure)continue;
        if(!validId(item?.id)||!Object.hasOwn(slots,item.slot)||!tier||!int(item.level,0,12)||!int(item.base,1,24)||!Array.isArray(item.affixes))continue;
        const affixes=[];
        for(const a of item.affixes){
          if(Object.hasOwn(attributes,a?.key)&&int(a.value,1,15)&&!affixes.some(x=>x.key===a.key))affixes.push({key:a.key,value:a.value});
        }
        if(affixes.length!==tier.affixes)continue;
        // Preserve saved gold weapons when their owners move to orange.
        if(promoted)affixes.push({key:stats.find(key=>!affixes.some(a=>a.key===key)),value:10});
        unique.set(item.id,{id:item.id,slot:item.slot,quality:promoted?'orange':item.quality,level:item.level,base:promoted?24:item.base,affixes,...(item.locked===true?{locked:true}:{}),...(int(item.stars,2,5)?{stars:item.stars}:{}),...(exclusive?{exclusiveFor:exclusive.id}:{}),...(treasure?{treasureId:treasure.id}:{}),...(setFor(item)?{setId:item.setId}:{})});
      }
      state.gear=[...unique.values()];
      state.nextGearId=state.gear.reduce((n,x)=>Math.max(n,x.id+1),validId(raw.nextGearId)?raw.nextGearId:1);
    }
    if(raw?.gearAssignments&&typeof raw.gearAssignments==='object'){
      const used=new Set();
      for(const [who,items] of Object.entries(raw.gearAssignments)){
        if(!/^[a-z][a-z0-9-]{0,40}$/.test(who)||who==='constructor'||!items||typeof items!=='object')continue;
        for(const slot of keys){
          const id=items[slot],item=find(state,id);
          if(!item||item.slot!==slot||used.has(id)||!canEquip(item,who))continue;
          used.add(id);
          (state.gearAssignments[who]??={})[slot]=id;
        }
      }
    }
    if(Number.isSafeInteger(raw?.gearTickets)&&raw.gearTickets>=0)state.gearTickets=raw.gearTickets;
    if(Number.isSafeInteger(raw?.gearDrawTotal)&&raw.gearDrawTotal>=0)state.gearDrawTotal=raw.gearDrawTotal;
    if(Array.isArray(raw?.gearLast))state.gearLast=[...new Set(raw.gearLast.filter(id=>find(state,id)?.kind==='gear'))].slice(0,10);
    if(Number.isSafeInteger(raw?.treasureTickets)&&raw.treasureTickets>=0)state.treasureTickets=raw.treasureTickets;
    if(Number.isSafeInteger(raw?.treasureDrawTotal)&&raw.treasureDrawTotal>=0)state.treasureDrawTotal=raw.treasureDrawTotal;
    if(Array.isArray(raw?.treasureLast))state.treasureLast=[...new Set(raw.treasureLast.filter(id=>treasureInfo(find(state,id))))].slice(0,10);
    return state;
  }
  function drop(state,chapterIndex,random=Math.random,guarantee=false,odds=null){
    const n=Math.max(0,Math.min(rates.length-1,Math.floor(chapterIndex)||0));
    const [blue,purple,gold]=odds??rates[n];
    const chance=random()*(guarantee?purple+gold:100);
    const quality=guarantee?(chance<purple?'purple':'gold'):(chance<blue?'blue':chance<blue+purple?'purple':'gold');
    const tier=tiers[quality],slot=choice(equipmentKeys,random);
    const base=4+tier.rank*3+n+Math.floor(random()*3);
    const pool=Object.keys(attributes),affixes=[];
    for(let i=0;i<tier.affixes;i++){
      const key=choice(pool,random);pool.splice(pool.indexOf(key),1);
      affixes.push({key,value:2+tier.rank*2+Math.floor(random()*3)});
    }
    const item={id:state.nextGearId++,slot,quality,level:0,base,affixes,setId:choice(setIds,random)};
    state.gear.push(item);
    return {...item,kind:'gear'};
  }
  function gearSummonRates(lifetime=false){return lifetime?{blue:55,purple:30,gold:10.5,exclusiveGold:3,exclusiveOrange:1.5}:summonRates;}
  function summonGear(state,n,random=Math.random,lifetime=false){
    if(![1,10].includes(n)||state.gearTickets<n)return null;
    const result=[];let high=false;const odds=gearSummonRates(lifetime);
    for(let i=0;i<n;i++){
      const outcomes=Object.keys(odds).filter(k=>!(n===10&&i===9&&!high&&k==='blue'));
      let roll=random()*outcomes.reduce((sum,k)=>sum+odds[k],0),type=outcomes.at(-1);
      for(const k of outcomes){if(roll<odds[k]){type=k;break;}roll-=odds[k];}
      const isExclusive=type.startsWith('exclusive');
      const quality=isExclusive?(type==='exclusiveOrange'?'orange':'gold'):type;
      const exclusive=isExclusive?choice(exclusiveCatalog().filter(x=>x.quality===quality),random):null;
      const slot=exclusive?'weapon':choice(equipmentKeys,random),tier=tiers[quality];
      const base=exclusive?(quality==='orange'?24:20):4+tier.rank*3+Math.floor(random()*3);
      const pool=Object.keys(attributes),affixes=[];
      for(let j=0;j<tier.affixes;j++){
        const key=choice(pool,random);pool.splice(pool.indexOf(key),1);
        affixes.push({key,value:Math.min(15,2+tier.rank*2+(exclusive?2:0)+Math.floor(random()*3))});
      }
      const item={id:state.nextGearId++,slot,quality,level:0,base,affixes,...(exclusive?{exclusiveFor:exclusive.id}:{setId:choice(setIds,random)})};
      state.gear.push(item);result.push({...item,kind:'gear'});high||=quality!=='blue';
    }
    state.gearTickets-=n;state.gearDrawTotal+=n;state.gearLast=result.map(ref);return result;
  }
  const treasureRates=Object.freeze({blue:55,purple:30,gold:12,orange:3});
  function summonTreasure(state,n,random=Math.random){
    if(![1,10].includes(n)||state.treasureTickets<n)return null;
    const result=[];let high=false;
    for(let i=0;i<n;i++){
      const pool=Object.keys(treasureRates).filter(q=>!(n===10&&i===9&&!high&&q==='blue'));
      let roll=random()*pool.reduce((sum,q)=>sum+treasureRates[q],0),quality=pool.at(-1);
      for(const q of pool){if(roll<treasureRates[q]){quality=q;break;}roll-=treasureRates[q];}
      const available=treasureIds.map(id=>treasures[id]).filter(x=>x.quality===quality),info=choice(available,random),tier=tiers[quality];
      const affixPool=Object.keys(attributes),affixes=[];
      for(let j=0;j<tier.affixes;j++){const key=choice(affixPool,random);affixPool.splice(affixPool.indexOf(key),1);affixes.push({key,value:Math.min(15,2+tier.rank*2+Math.floor(random()*3))});}
      const item={id:state.nextGearId++,slot:'treasure',quality,level:0,base:5+tier.rank*4,affixes,treasureId:info.id};
      state.gear.push(item);result.push({...item,kind:'gear'});high||=quality!=='blue';
    }
    state.treasureTickets-=n;state.treasureDrawTotal+=n;state.treasureLast=result.map(ref);return result;
  }
  const mainValue=(item,bonus)=>Math.round(item.base*(1+bonus(item.level)/100)*starBonus(item));
  const affixValue=(item,a)=>Math.round(a.value*starBonus(item));
  function starQuote(state,id){
    const item=find(state,id);
    if(!item||item.kind!=='gear'||stars(item)>=5)return null;
    const equivalents=state.gear.filter(x=>x.id!==item.id&&x.slot===item.slot&&x.quality===item.quality&&(x.exclusiveFor??null)===(item.exclusiveFor??null)&&(x.treasureId??null)===(item.treasureId??null)&&(x.setId??null)===(item.setId??null)&&x.level===0&&stars(x)===1&&!x.locked&&!owner(state,'g:'+x.id));
    const cost=stars(item);return {current:stars(item),next:stars(item)+1,cost,available:equivalents.length,allowed:equivalents.length>=cost,materials:equivalents.slice(0,cost).map(x=>'g:'+x.id)};
  }
  function starUp(state,id){
    const q=starQuote(state,id);if(!q?.allowed)return false;
    const target=state.gear.find(x=>'g:'+x.id===id);
    target.stars=q.next;
    state.gear=state.gear.filter(x=>!q.materials.includes('g:'+x.id));
    state.gearLast=state.gearLast.filter(x=>!q.materials.includes(x));
    state.treasureLast=(state.treasureLast??[]).filter(x=>!q.materials.includes(x));
    return true;
  }
  function shopWeapon(state,offer){
    const exclusive=offer?.exclusiveFor?exclusiveCatalog().find(x=>x.id===offer.exclusiveFor):null;
    if(!offer||offer.exclusiveFor&&!exclusive||exclusive&&exclusive.quality!==offer.quality||!exclusive&&!['purple','gold'].includes(offer.quality))return null;
    const quality=offer.quality,tier=tiers[quality],main=exclusive?.stat??'might';
    const affixes=[...new Set([main,'crit','command','vitality','agility','intelligence','might'])].slice(0,tier.affixes).map(key=>({key,value:2+tier.rank*2+(exclusive?2:0)}));
    const item={id:state.nextGearId++,slot:'weapon',quality,level:0,base:exclusive?(quality==='orange'?24:20):4+tier.rank*3+2,affixes,...(exclusive?{exclusiveFor:exclusive.id}:{setId:offer.setId??'warlord'})};
    state.gear.push(item);return {...item,kind:'gear'};
  }
  function statsFor(item,bonus){
    if(!item||item.kind==='legacy')return {};
    const result={[mainStat(item)]:mainValue(item,bonus)};
    for(const a of item.affixes)result[a.key]=(result[a.key]??0)+affixValue(item,a);
    return result;
  }
  function loadout(state,who,{fallback=false,bonus=()=>0}={}){
    const items=keys.map(slot=>find(state,state.gearAssignments[who]?.[slot])).filter(item=>item&&canEquip(item,who));
    if(fallback&&!items.some(x=>x.slot==='weapon')){
      const id='w:'+state.equippedId,legacy=find(state,id);
      if(legacy&&!owner(state,id))items.push(legacy);
    }
    const attributes=Object.fromEntries(stats.map(key=>[key,0]));attributes.crit=0;
    for(const x of items)for(const [key,val] of Object.entries(statsFor(x,bonus)))attributes[key]+=val;
    const weapon=items.find(x=>x.slot==='weapon')??null;
    const attack=weaponAttack(weapon);
    const criticalChance=Math.min(.85,((weapon?.kind==='legacy'?weapon.crit:0)+attributes.crit)/100);
    const setProgress=evaluateSets(items),setBonus=setBonuses(setProgress),treasure=items.find(x=>x.slot==='treasure')??null,treasureBonus=treasureInfo(treasure)?.effect??{};
    return {items,attributes,setProgress,setBonus,treasure,treasureBonus,weapon,weaponProfile:{attackMultiplier:attack/10,criticalChance:Math.min(.85,criticalChance+(treasureBonus.critical??0)),bonus:bonus(weapon?.level)}};
  }

  function applyTeam(state,team,duelProfile,bonus){
    return team.map((member,i)=>{
      const equipped=loadout(state,member.id,{fallback:i===0,bonus});
      let stats=statsWithSets(member.stats,equipped.attributes,equipped.setBonus);
      if(equipped.treasureBonus.allStats)stats=Object.fromEntries(Object.entries(stats).map(([k,v])=>[k,Math.round(v*(1+equipped.treasureBonus.allStats))]));
      const profile=duelProfile({...member,stats});
      profile.playerMax=Math.round(profile.playerMax*(1+equipped.setBonus.hp));
      const setProfile=Object.fromEntries(['physical','strategy','taken','cooldown','healing'].map(key=>[key,1+equipped.setBonus[key]+(equipped.treasureBonus[key]??0)]));
      setProfile.special=1+(equipped.treasureBonus.special??0);
      const exclusive=member.trial?null:exclusiveInfo(equipped.weapon);
      const skill=exclusive&&member.skill?{...generalModel().effectiveSkill({skill:{...member.skill,ratio:member.skill.ratio*(1+exclusive.skillBonus)}},{skillLevel:1,stars:1,exclusive:false}),level:member.skill.level}:member.skill;
      return {...member,stats,skill,profile,setProfile,equippedExclusive:exclusive,exclusiveSkill:exclusive?exclusiveSkillFor(equipped.weapon):null,activeSets:equipped.setProgress.filter(x=>x.active2),weaponProfile:equipped.weaponProfile,weapon:equipped.weapon,
        weaponLabel:equipped.weapon?label(equipped.weapon):'制式武器',treasure:equipped.treasure,treasureBonus:equipped.treasureBonus,gearCount:equipped.items.length,gearItems:equipped.items};
    });
  }
  function setLock(state,id,locked){
    const item=find(state,id);if(!item)return false;
    const raw=(item.kind==='legacy'?state.weapons:state.gear).find(x=>x.id===item.id);
    raw.locked=Boolean(locked);return true;
  }
  const canDismantle=(state,item)=>Boolean(item?.kind==='gear'&&!item.locked&&!owner(state,ref(item)));
  function dismantleQuote(state,ids){
    if(!Array.isArray(ids)||!ids.length)return null;
    const items=[...new Set(ids)].map(id=>find(state,id));
    if(items.some(item=>!canDismantle(state,item)))return null;
    const totals={crystal:0,ruby:0,diamond:0,pink:0};
    for(const item of items){
      const rank=tiers[item.quality].rank;totals.crystal+=rank+1;totals.ruby+=Number(rank>=1)+Number(item.level>=4);totals.diamond+=Number(rank>=2)+Number(item.level>=7);totals.pink+=Number(rank>=3)+Number(item.level>=10);
    }
    return {items,totals};
  }
  function dismantle(state,ids){
    const q=dismantleQuote(state,ids);if(!q)return null;
    const removed=new Set(q.items.map(x=>x.id));
    state.gear=state.gear.filter(x=>!removed.has(x.id));state.gearLast=state.gearLast.filter(x=>!removed.has(Number(x.slice(2))));
    state.treasureLast=(state.treasureLast??[]).filter(x=>!removed.has(Number(x.slice(2))));
    for(const [key,n] of Object.entries(q.totals))state.gems[key]=(state.gems[key]??0)+n;
    return q;
  }
  function groupItems(state,items){
    const grouped=new Map();
    for(const item of items){
      const id=ref(item),stackable=item.kind==='gear'&&!item.locked&&!owner(state,id)&&item.level===0&&stars(item)===1;
      const key=stackable?JSON.stringify([item.slot,item.quality,item.base,item.setId??'',item.exclusiveFor??'',item.treasureId??'',item.affixes.map(a=>[a.key,a.value]).sort((a,b)=>a[0].localeCompare(b[0]))]):id;
      if(!grouped.has(key))grouped.set(key,{item,ids:[]});grouped.get(key).ids.push(id);
    }
    return [...grouped.values()];
  }
  function preview(state,hero,bonus,fallback=false){
    if(!hero)return null;
    const model=generalModel(),s=fallback?state:{...state,equippedId:null};
    const member=applyTeam(s,[hero],model.duelProfile,bonus)[0];return {stats:member.stats,power:model.power(member),weaponProfile:member.weaponProfile,sets:member.activeSets,exclusive:member.equippedExclusive};
  }
  function compare(state,hero,id,bonus,fallback=false){
    const item=find(state,id);if(!hero||!item||!canEquip(item,hero.id))return null;
    const before=preview(state,hero,bonus,fallback),sim={...state,gearAssignments:{...state.gearAssignments,[hero.id]:{...state.gearAssignments[hero.id],[item.slot]:id}}},after=preview(sim,hero,bonus,fallback);
    return {before,after,delta:after.power-before.power};
  }
  function recommend(state,hero,bonus,fallback=false){
    if(!hero)return null;
    const who=hero.id,original={...state.gearAssignments[who]},choices={...original},sim={...state,gearAssignments:{...state.gearAssignments,[who]:choices}};
    const available=all(state).filter(item=>canEquip(item,who)&&(!owner(state,ref(item))||owner(state,ref(item)).who===who)&&!(item.kind==='legacy'&&item.id===state.equippedId&&!fallback));
    const before=preview(state,hero,bonus,fallback);
    for(let pass=0;pass<2;pass++)for(const slot of keys){
      let best=choices[slot],score=preview(sim,hero,bonus,fallback).power;
      let candidates=available.filter(x=>x.slot===slot);
      if(slot==='weapon'&&candidates.some(x=>x.exclusiveFor===who)){candidates=candidates.filter(x=>x.exclusiveFor===who);if(!candidates.some(x=>ref(x)===best))score=-Infinity;}
      for(const item of candidates){
        const id=ref(item);choices[slot]=id;const power=preview(sim,hero,bonus,fallback).power;
        if(power>score){best=id;score=power;}
      }
      if(best)choices[slot]=best;else delete choices[slot];
    }
    const after=preview(sim,hero,bonus,fallback),changes=keys.filter(slot=>choices[slot]&&choices[slot]!==original[slot]).map(slot=>({slot,id:choices[slot]}));
    return {before,after,changes};
  }
  function autoEquip(state,hero,bonus,fallback=false){
    const q=recommend(state,hero,bonus,fallback);if(!q)return null;
    for(const change of q.changes)equip(state,hero.id,change.id,[hero.id]);return q;
  }

  const api={equipmentKeys,treasures,treasureIds,treasureInfo,treasureRates,summonTreasure,setLock,canDismantle,dismantleQuote,dismantle,groupItems,preview,compare,recommend,autoEquip,stars,starBonus,mainValue,affixValue,starQuote,starUp,shopWeapon,exclusiveSkillFor,summonRates,gearSummonRates,summonGear,exclusiveCatalog,exclusiveInfo,canEquip,mainStat,weaponAttack,sets,setIds,setFor,evaluateSets,setBonuses,statsWithSets,applyTeam,slots,keys,tiers,attributes,rates,craftRates,fresh,restore,all,find,owner,equip,unequip,removeRef,drop,statsFor,loadout,ref,name,label};
  if(typeof module==='object')module.exports=api;else root.SangoGear=api;
})(globalThis);
