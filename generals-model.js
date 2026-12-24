((root) => {
  'use strict';
  const campaign=typeof module==='object'?require('./campaign-model'):root.SangoCampaign;
  const cityModel=typeof module==='object'?require('./city-model'):root.SangoCity;
  const troopsModel=typeof module==='object'?require('./troops-model'):root.SangoTroops;
  const worldModel=typeof module==='object'?require('./world-model'):root.SangoWorld;
  const researchModel=typeof module==='object'?require('./research-model'):root.SangoResearch;
  const palaceModel=typeof module==='object'?require('./palace-model'):root.SangoPalace;
  const expeditionModel=typeof module==='object'?require('./expedition-model'):root.SangoExpedition;
  const nobilityModel=typeof module==='object'?require('./nobility-model'):root.SangoNobility;
  const nationModel=typeof module==='object'?require('./nation-model'):root.SangoNation;
  const courtModel=typeof module==='object'?require('./court-model'):root.SangoCourt;
  const reign=typeof module==='object'?require('./reign-model'):root.SangoReign;
  const chronicles=typeof module==='object'?require('./chronicles-model'):root.SangoChronicles;
  const imperial=typeof module==='object'?require('./imperial-model'):root.SangoImperial;
  const travelModel=typeof module==='object'?require('./travel-model'):root.SangoTravel;
  const missionModel=typeof module==='object'?require('./mission-model'):root.SangoMission;
  const tiers = Object.freeze({blue:{name:'藍色',rate:60},purple:{name:'紫色',rate:30},gold:{name:'金色',rate:9},orange:{name:'橘色',rate:1}});
  // New generals: id, name, faction, rarity, role, title, stats, skill, effect, ratio, auxiliary effect, duration, cooldown, talent, talent stat, exclusive weapon.
  const expansion = [
    ["xu-huang","徐晃","魏","purple","猛將","長驅直入",[89,76,91,76,88],"破圍斬","pierce",1.85,0.18,0,12,"長驅","command","開山大斧"],
    ["yu-jin","于禁","魏","purple","統帥","治軍嚴整",[79,78,91,73,86],"整軍固守","guard",0.38,0,7,13,"軍紀","command","玄鐵鎮軍刀"],
    ["yue-jin","樂進","魏","purple","猛將","先登之將",[90,66,82,89,87],"先登連斬","multi",0.88,2,0,10,"先登","agility","先鋒雙刃"],
    ["cao-ren","曹仁","魏","purple","護衛","鐵壁守將",[85,73,94,68,93],"不動鐵壁","guard",0.42,0,6,12,"堅城","vitality","鐵壁重盾"],
    ["guan-ping","關平","蜀","purple","猛將","勇承父志",[89,66,82,82,88],"青鋒破陣","stun",1.75,0,1.5,12,"武勇","might","青鋒刀"],
    ["ma-dai","馬岱","蜀","purple","突擊","西涼驍騎",[86,75,83,92,82],"西涼奔襲","evade",1.7,0.22,6,11,"疾馳","agility","西涼飛槍"],
    ["zhou-tai","周泰","吳","purple","護衛","百戰不屈",[89,58,86,71,95],"浴血反擊","counter",0.85,0.36,0,0,"不屈","vitality","百戰戰刀"],
    ["ling-tong","凌統","吳","purple","突擊","江東飛將",[88,73,81,92,82],"疾風突刺","multi",0.92,2,0,11,"疾風","agility","飛燕長槍"],
    ["huang-gai","黃蓋","吳","purple","統帥","江東宿將",[84,79,88,70,92],"烈膽振軍","buff",0.23,0,8,14,"烈膽","command","赤鱗鐵鞭"],
    ["chen-gong","陳宮","群","purple","軍師","剛直謀臣",[52,94,84,72,77],"奇策困敵","strategy",1.05,0.18,6,13,"識破","intelligence","玄策兵書"],
    ["cao-cao","曹操","魏","gold","統帥","亂世雄主",[86,97,100,83,94],"雄略號令","buff",0.32,0,9,14,"雄略","command","倚天劍"],
    ["sima-yi","司馬懿","魏","gold","軍師","深謀之士",[56,100,98,80,83],"深謀反制","strategy",1.45,0.28,7,14,"深謀","intelligence","玄冥羽扇"],
    ["zhang-liao","張遼","魏","gold","突擊","威震逍遙津",[98,81,96,97,93],"威震八方","stun",2.2,0,2,12,"威震","might","月牙戰戟"],
    ["dian-wei","典韋","魏","gold","護衛","古之惡來",[100,48,87,77,100],"惡來護主","counter",1.05,0.45,0,0,"惡來","vitality","玄鐵雙戟"],
    ["ma-chao","馬超","蜀","gold","突擊","錦馬超",[99,66,92,98,96],"錦騎奔雷","pierce",2.35,0.32,0,12,"錦騎","might","白銀龍槍"],
    ["pang-tong","龐統","蜀","gold","軍師","鳳雛",[54,99,94,81,80],"鳳雛連策","strategy",1.5,0.24,6,14,"鳳雛","intelligence","鳳羽兵法"],
    ["jiang-wei","姜維","蜀","gold","統帥","天水麒麟",[92,95,94,91,88],"麒麟破軍","evade",2.2,0.3,7,12,"麒麟","command","麒麟槍"],
    ["zhou-yu","周瑜","吳","gold","軍師","江東都督",[75,99,98,90,86],"赤壁烈略","strategy",1.55,0.23,6,14,"都督","intelligence","赤羽琴"],
    ["lu-xun","陸遜","吳","gold","軍師","江東儒將",[68,98,99,86,84],"焚營奇謀","strategy",1.4,0.3,7,14,"儒將","intelligence","朱雀兵書"],
    ["sun-quan","孫權","吳","gold","統帥","江東之主",[79,93,98,82,94],"江東同心","heal",0.29,0,0,12,"碧眼","command","碧玉鎮江劍"],
    ["lu-bu","呂布","群","orange","無雙","飛將無雙",[110,65,105,104,110],"無雙破天","pierce",3.1,0.45,0,13,"天下無雙","might","方天畫戟"],
    ["guo-jia","郭嘉","魏","gold","軍師","鬼才",[47,103,90,86,74],"十勝奇謀","strategy",1.4,0.26,7,13,"先見","intelligence","洞玄策"],
    ["taishi-ci","太史慈","吳","gold","弓將","神射無雙",[98,75,91,96,94],"連珠穿雲","multi",0.76,3,0,12,"神射","might","逐日弓"],
    ["wei-yan","魏延","蜀","purple","猛將","漢中之虎",[94,75,89,85,91],"子午奇襲","pierce",1.88,0.2,0,12,"奇兵","might","斬岳刀"],
    ["hua-xiong","華雄","群","purple","先鋒","汜水雄風",[95,51,79,80,94],"雄關怒斬","stun",1.85,0,1.5,13,"驍勇","might","裂石斧"],
    ["cao-hong","曹洪","魏","blue","護衛","捨馬救主",[81,63,78,76,85],"護主","guard",0.28,0,5,13,"忠勇","command","護主刀"],
    ["li-dian","李典","魏","blue","統帥","好學儒將",[76,81,83,73,79],"明策","strategy",0.9,0.12,5,13,"慎戰","intelligence","博聞劍"],
    ["liao-hua","廖化","蜀","blue","先鋒","老當益壯",[78,71,77,77,82],"前鋒破陣","pierce",1.55,0.1,0,12,"堅毅","might","先鋒槍"],
    ["zhou-cang","周倉","蜀","blue","護衛","赤膽力士",[86,48,71,72,89],"力震山河","stun",1.55,0,1,13,"鐵臂","might","鎮山刀"],
    ["han-dang","韓當","吳","blue","弓將","江東勁弓",[83,65,80,78,81],"雙矢齊發","multi",0.84,2,0,12,"勁射","might","逐浪弓"],
    ["cheng-pu","程普","吳","blue","統帥","江東宿將",[80,77,86,70,84],"列陣江岸","guard",0.3,0,5,13,"宿將","command","鐵脊蛇矛"]
  ];
  const cards = Object.freeze([
    {id:'liu-bei',name:'劉備',faction:'蜀',quality:'purple',role:'統帥',title:'仁德之主',slot:0},
    {id:'zhang-fei',name:'張飛',faction:'蜀',quality:'orange',role:'猛將',title:'萬夫莫敵',slot:1},
    {id:'zhao-yun',name:'趙雲',faction:'蜀',quality:'orange',role:'突擊',title:'一身是膽',slot:2},
    {id:'sun-ce',name:'孫策',faction:'吳',quality:'purple',role:'先鋒',title:'江東小霸王',slot:3},
    {id:'xiahou-dun',name:'夏侯惇',faction:'魏',quality:'gold',role:'護衛',title:'剛烈之將',slot:4},
    {id:'huang-zhong',name:'黃忠',faction:'蜀',quality:'gold',role:'弓將',title:'百步穿楊',slot:5},
    {id:'gan-ning',name:'甘寧',faction:'吳',quality:'purple',role:'突擊',title:'錦帆猛將',slot:6},
    {id:'xu-chu',name:'許褚',faction:'魏',quality:'blue',role:'護衛',title:'虎癡',slot:7},
    {id:'guan-yu',name:'關羽',faction:'蜀',quality:'orange',role:'猛將',title:'武聖',slot:8},
    {id:'zhuge-liang',name:'諸葛亮',faction:'蜀',quality:'orange',role:'軍師',title:'臥龍',slot:9},
    ...expansion.map(([id,name,faction,quality,role,title],i)=>({id,name,faction,quality,role,title,slot:i<21?i+10:i+14}))
  ].map(Object.freeze));
  // Base attributes use a 0–110 scale.
  const statDefinitions = Object.freeze([
    {key:'might',name:'武力',hint:'影響物理攻擊威力'},
    {key:'intelligence',name:'智力',hint:'影響謀略攻擊與計策'},
    {key:'command',name:'統率',hint:'影響防禦與承傷能力'},
    {key:'agility',name:'敏捷',hint:'影響行動速度與閃避'},
    {key:'vitality',name:'體力',hint:'影響生命上限'}
  ].map(Object.freeze));
  const profiles = {
    'liu-bei': {values:[78,84,93,76,86],skill:{name:'仁德',type:'主動',description:'為自己及生命最低的隊友回復各自最大生命的 20%。',target:'selfAndLowestHpAlly',effect:'healMaxHp',ratio:.20}},
    'zhang-fei': {values:[100,53,91,84,100],skill:{name:'燕人怒吼',type:'主動',description:'對單一敵人造成 220% 武力傷害，並使其暈眩 2 秒。',target:'singleEnemy',effect:'physicalDamageAndStun',ratio:2.2,seconds:2}},
    'zhao-yun': {values:[99,82,96,100,96],skill:{name:'長坂突圍',type:'主動',description:'對單一敵人造成 210% 武力傷害，自身閃避率提升 30 個百分點，持續 6 秒。',target:'singleEnemy',effect:'physicalDamageAndEvasion',ratio:2.1,evasionBonus:.30,seconds:6}},
    'sun-ce': {values:[92,79,91,88,88],skill:{name:'江東霸業',type:'主動',description:'自身與全體隊友的物理傷害提高 20%，持續 8 秒。',target:'allAllies',effect:'physicalDamageBuff',ratio:.20,seconds:8}},
    'xiahou-dun': {values:[85,67,86,69,87],skill:{name:'剛烈',type:'被動',description:'受到直接傷害時，有 30% 機率反擊攻擊者，造成 70% 武力傷害。',trigger:'onDirectDamageTaken',effect:'counterattack',chance:.30,ratio:.70}},
    'huang-zhong': {values:[88,72,76,73,78],skill:{name:'百步穿楊',type:'主動',description:'對單一敵人造成 150% 武力傷害，本次攻擊暴擊率提高 30 個百分點。',target:'singleEnemy',effect:'physicalDamageWithCrit',ratio:1.5,critBonus:.30}},
    'gan-ning': {values:[86,66,73,89,76],skill:{name:'錦帆夜襲',type:'主動',description:'攻擊單一敵人 2 次，每次造成 80% 武力傷害。',target:'singleEnemy',effect:'multiHitPhysical',ratio:.80,hits:2}},
    'xu-chu': {values:[91,43,79,60,94],skill:{name:'虎癡護體',type:'主動',description:'受到的傷害降低 35%，持續 6 秒。',target:'self',effect:'damageReduction',ratio:.35,seconds:6}},
    'guan-yu': {values:[100,80,97,90,96],skill:{name:'青龍偃月',type:'主動',description:'對單一敵人造成 240% 武力傷害，並忽略目標 30% 防禦。',target:'singleEnemy',effect:'armorPiercingPhysical',ratio:2.4,defenseIgnore:.30}},
    'zhuge-liang': {values:[58,100,98,85,79],skill:{name:'八陣圖',type:'主動',description:'對全體敵人造成 120% 智力傷害，並使其造成的傷害降低 20%，持續 6 秒。',target:'allEnemies',effect:'strategyDamageAndWeaken',ratio:1.2,weaken:.20,seconds:6}}
  };
  const skillCooldowns={'liu-bei':12,'zhang-fei':13,'zhao-yun':11,'sun-ce':14,'xiahou-dun':0,'huang-zhong':10,'gan-ning':10,'xu-chu':12,'guan-yu':13,'zhuge-liang':14};
  const pct=value=>Math.round(value*1000)/10+'%';
  for(const [id,,,,,,values,name,kind,ratio,extra,seconds,cooldown] of expansion){
    const base={name,type:kind==='counter'?'被動':'主動',ratio};
    const effects={
      pierce:{target:'singleEnemy',effect:'armorPiercingPhysical',defenseIgnore:extra},
      guard:{target:'self',effect:'damageReduction',seconds},
      multi:{target:'singleEnemy',effect:'multiHitPhysical',hits:extra},
      stun:{target:'singleEnemy',effect:'physicalDamageAndStun',seconds},
      evade:{target:'singleEnemy',effect:'physicalDamageAndEvasion',evasionBonus:extra,seconds},
      counter:{trigger:'onDirectDamageTaken',effect:'counterattack',chance:extra},
      buff:{target:'allAllies',effect:'physicalDamageBuff',seconds},
      strategy:{target:'allEnemies',effect:'strategyDamageAndWeaken',weaken:extra,seconds},
      heal:{target:'selfAndLowestHpAlly',effect:'healMaxHp'}
    };
    const skill={...base,...effects[kind]};
    profiles[id]={values,skill:effectiveSkill({skill},{skillLevel:1,stars:1,exclusive:false})};
    delete profiles[id].skill.level;
    skillCooldowns[id]=cooldown;
  }
  const roster = Object.freeze(cards.map(card=>{
    const profile=profiles[card.id];
    return Object.freeze({...card,
      stats:Object.freeze(Object.fromEntries(statDefinitions.map((stat,i)=>[stat.key,profile.values[i]]))),
      skill:Object.freeze({...profile.skill,cooldown:skillCooldowns[card.id]})
    });
  }));

  const rules=Object.freeze({maxLevel:60,maxStars:5,maxBreakthrough:2,maxSkillLevel:10,fragmentsPerCopy:10,exclusiveCost:300,initialManuals:100,manualsPerDraw:5,manualsPerWin:20,slots:3});
  const advancements=Object.freeze(Object.fromEntries([
    ['liu-bei','仁心','command','雌雄雙劍'],
    ['zhang-fei','虎威','might','丈八蛇矛'],
    ['zhao-yun','龍膽','agility','龍膽銀槍'],
    ['sun-ce','江東霸氣','might','霸王槍'],
    ['xiahou-dun','剛烈','command','折鋒長刀'],
    ['huang-zhong','神射','might','落日弓'],
    ['gan-ning','破浪','agility','錦帆雙刃'],
    ['xu-chu','鐵壁','vitality','虎衛重錘'],
    ['guan-yu','武聖','might','青龍偃月刀'],
    ['zhuge-liang','神算','intelligence','臥龍羽扇'],
    ...expansion.map(row=>[row[0],row[13],row[14],row[15]])
  ].map(([id,talent,stat,weapon])=>[id,Object.freeze({talent,stat,weapon})])));
  const defaults=()=>({level:1,stars:1,breakthrough:0,skillLevel:1,exclusive:false});
  const levelCap=breakthrough=>20+20*breakthrough;
  const skillCap=level=>Math.min(rules.maxSkillLevel,1+Math.floor(level/5));
  const breakthroughCost=stage=>200*(stage+1);
  const skillCost=level=>20*level;
  const starCost=stars=>stars*rules.fragmentsPerCopy;
  const initial = () => ({travel:travelModel.initial(),palace:palaceModel.initial(),court:courtModel.initial(),nation:nationModel.initial(),nobility:nobilityModel.initial(),expedition:expeditionModel.initial(),testMode:true,perks:perksInitial(),research:researchModel.initial(),missions:missionModel.initial(),diamonds:1000,shop:shopInitial(),tickets:20, owned:{}, total:0, last:[], manuals:rules.initialManuals, growth:{}, earnedFragments:{}, lineup:[null,null,null], campaign:campaign.initial(),city:cityModel.initial(),army:troopsModel.initial(),world:worldModel.initial()});
  const count = (value, fallback=0) => Number.isSafeInteger(value) && value>=0 ? value : fallback;
  const vipThresholds=Object.freeze([0,100,300,600,1000,1500,2200,3000,4000,5500,7500]);
  const dayMs=86400000,taipeiDay=now=>Math.floor((now+28800000)/dayMs),dayStart=day=>day*dayMs-28800000;
  const perksInitial=()=>({monthlyUntil:0,monthlyPurchased:false,lifetime:false,monthlyClaimDay:-1,lifetimeClaimDay:-1,vipExp:0});
  function perksRestore(raw){const p=perksInitial();p.monthlyUntil=count(raw?.monthlyUntil);p.monthlyPurchased=raw?.monthlyPurchased===true||p.monthlyUntil>0;p.lifetime=raw?.lifetime===true;p.vipExp=count(raw?.vipExp);for(const k of ['monthlyClaimDay','lifetimeClaimDay'])p[k]=Number.isSafeInteger(raw?.[k])?Math.max(-1,raw[k]):-1;return p;}
  function vipBenefits(level){return {production:level*5,march:level*3,construction:level*3,attack:level*2};}
  function perksStatus(state,now=Date.now()){const p=state.perks??perksInitial(),level=vipThresholds.reduce((n,v,i)=>p.vipExp>=v?i:n,0),monthly=p.monthlyUntil>now,day=taipeiDay(now);return {...p,monthly,level,nextExp:vipThresholds[level+1]??null,benefits:vipBenefits(level),queueLimit:Math.min(4,1+Number(monthly)+Number(p.lifetime)+Number(techBenefits(state).engineering)),researchQueueLimit:1+Number(p.lifetime),monthlyClaimable:monthly&&p.monthlyClaimDay<day,lifetimeClaimable:p.lifetime&&p.lifetimeClaimDay<day};}
  function syncVip(state,now=Date.now()){const b=perksStatus(state,now).benefits.production;if(state.city.productionBonus!==b){cityModel.accrue(state.city,now);state.city.productionBonus=b;}if(state.world.productionBonus!==b){worldModel.accrue(state.world,now);state.world.productionBonus=b;}}
  function addVipExp(state,amount,now=Date.now()){if(!Number.isSafeInteger(amount)||amount<=0)return false;settleResearch(state,now);state.perks.vipExp=Math.min(Number.MAX_SAFE_INTEGER,state.perks.vipExp+amount);syncVip(state,now);return true;}
  function buyCard(state,type,now=Date.now()){if(!state.testMode||!['monthly','lifetime'].includes(type))return false;const p=state.perks;if(type==='lifetime'){if(p.lifetime)return false;p.lifetime=true;state.diamonds+=30000;addVipExp(state,3000,now);}else{if(!p.monthlyPurchased){state.diamonds+=3000;p.monthlyPurchased=true;}p.monthlyUntil=Math.max(dayStart(taipeiDay(now)),p.monthlyUntil)+30*dayMs;addVipExp(state,300,now);}return true;}
  function claimCard(state,type,now=Date.now()){const p=state.perks,q=perksStatus(state,now);if(type==='monthly'&&q.monthlyClaimable){p.monthlyClaimDay=taipeiDay(now);state.diamonds+=100;return 100;}if(type==='lifetime'&&q.lifetimeClaimable){p.lifetimeClaimDay=taipeiDay(now);state.diamonds+=300;return 300;}return 0;}
  function officeHeroes(state){
    return Object.values(state.court??{}).map(id=>findCard(id,state)).filter(c=>c&&state.owned[c.id]).map(c=>trained(state,c));
  }
  function officeBenefits(state){return courtModel.benefits(state.court??{},officeHeroes(state));}
  function techBenefits(state){const base=researchModel.benefits(state.research),court=palaceModel.courtBenefits(state.palace),office=officeBenefits(state),nation=nationModel.benefits(state.nation),duty=palaceModel.dutyBenefits(state.palace);return {...base,grain:base.grain+court.production+office.grain+nation.production+duty.grain,silver:base.silver+court.production+office.silver+nation.production+duty.silver,manuals:base.manuals+court.production+office.manuals+nation.production+duty.manuals,buildSpeed:base.buildSpeed+court.construction+office.buildSpeed+nation.construction+duty.buildSpeed,attack:base.attack+office.attack+nation.attack+duty.attack,defense:base.defense+office.defense+nation.defense+duty.defense,marchSpeed:base.marchSpeed+office.marchSpeed+nation.march+duty.marchSpeed};}
  function techProduction(state){const b=techBenefits(state);return {grain:b.grain,silver:b.silver,manuals:b.manuals};}
  function settleResearch(state,now=Date.now()){
    const jobs=state.research.jobs.filter(j=>j.finishAt<=now).sort((a,b)=>a.finishAt-b.finishAt);if(!jobs.length)return false;
    for(const job of jobs){cityModel.accrue(state.city,job.finishAt);worldModel.accrue(state.world,job.finishAt);state.research.levels[job.id]=job.target;state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);}
    state.research.jobs=state.research.jobs.filter(j=>j.finishAt>now);return true;
  }
  function researchQuote(state,id,limit){const q=researchModel.quote(state.research,state.city,state.manuals,id,limit);if(!q)return null;return {...q,duration:Math.ceil(q.duration*(1-(palaceModel.courtBenefits(state.palace).research+officeBenefits(state).research+nationModel.benefits(state.nation).research+palaceModel.dutyBenefits(state.palace).research)/100))};}
  function researchStatus(state,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const limit=perksStatus(state,now).researchQueueLimit;return {hall:state.city.levels.hall,levels:{...state.research.levels},jobs:state.research.jobs.map(j=>({...j})),queueLimit:limit,benefits:techBenefits(state),quotes:Object.fromEntries(researchModel.ids.map(id=>[id,researchQuote(state,id,limit)])),grain:state.city.grain,silver:state.city.silver,manuals:state.manuals,accelerators:state.shop.researchSpeed};}
  function startResearch(state,id,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const q=researchQuote(state,id,perksStatus(state,now).researchQueueLimit);if(!q?.allowed)return false;state.city.grain-=q.cost.grain;state.city.silver-=q.cost.silver;state.manuals-=q.cost.manuals;state.research.jobs.push({id,target:q.next,finishAt:now+q.duration});recordMission(state,'research',1,now);return true;}
  function syncMissions(state,now=Date.now()){return missionModel.sync(state.missions,now);}
  function recordMission(state,id,n=1,now=Date.now()){return missionModel.record(state.missions,id,n,now);}
  function missionMetrics(state,gearDrawTotal=0){return {heroes:Object.keys(state.owned).length,rare:allCards(state).filter(c=>state.owned[c.id]&&['gold','orange'].includes(c.quality)).length,level:Math.max(0,...Object.values(state.growth).map(g=>g.level)),hall:state.city.levels.hall,tech:Object.values(state.research.levels).reduce((a,b)=>a+b,0),sites:state.world.owned.length-1,territory:state.world.owned.filter(id=>worldModel.cities[id]?.kind==="city").length-1,chapter:Object.keys(state.campaign.clears).length,gear:count(gearDrawTotal),vip:perksStatus(state).level};}
  function missionStatus(state,gearDrawTotal=0,now=Date.now()){return missionModel.status(state.missions,missionMetrics(state,gearDrawTotal),now);}
  function grantMissionReward(state,reward){for(const [key,value] of Object.entries(reward)){if(['diamonds','tickets','manuals'].includes(key))state[key]+=value;else if(['grain','silver'].includes(key))state.city[key]+=value;else if(['constructionSpeed','researchSpeed','marchSpeed','accelerators'].includes(key))state.shop[key]+=value;}}
  function claimMission(state,type,id,gearDrawTotal=0,now=Date.now()){const reward=missionModel.claim(state.missions,type,id,missionMetrics(state,gearDrawTotal),now);if(reward)grantMissionReward(state,reward);return reward;}
  function claimAllMissions(state,kind,gearDrawTotal=0,now=Date.now()){const total={};let claimed=0;const add=(type,id)=>{const reward=claimMission(state,type,id,gearDrawTotal,now);if(reward){claimed++;for(const [k,v] of Object.entries(reward))total[k]=(total[k]??0)+v;}};const s=missionStatus(state,gearDrawTotal,now);if(kind==='daily'){for(const d of s.tasks)if(d.claimable)add('daily',d.id);for(const b of missionStatus(state,gearDrawTotal,now).chests)if(b.claimable)add('box',b.id);}else if(kind==='achievement'){for(const a of s.achievements)if(a.claimable)add('achievement',a.id);}return claimed?{claimed,reward:total}:null;}
  function generalRates(lifetime=false){return lifetime?{blue:55,purple:30,gold:13.5,orange:1.5}:Object.fromEntries(Object.entries(tiers).map(([k,v])=>[k,v.rate]));}
  function royalCards(state){
    return (state?.palace?.children??[]).filter(c=>c.stage==='adult'&&['warrior','strategist'].includes(c.role)).map((c,i)=>{
      const quality=palaceModel.quality(c),bonus={blue:0,purple:4,gold:8,orange:12}[quality],stat=n=>Math.min(110,Math.round(n+20+bonus));
      const warrior=c.role==='warrior',ratio=(warrior?1.65:1.05)+bonus/40;
      const skill=effectiveSkill({skill:warrior?{name:'皇裔破陣',type:'主動',target:'singleEnemy',effect:'physicalDamageAndStun',ratio,seconds:1.5,cooldown:13}:{name:'皇庭奇謀',type:'主動',target:'allEnemies',effect:'strategyDamageAndWeaken',ratio,weaken:.18,seconds:6,cooldown:14}},{skillLevel:1,stars:1,exclusive:false});
      return {id:c.id,name:c.name,quality,faction:'皇室',role:palaceModel.roles[c.role],title:'皇室培育 · '+palaceModel.titleName(state.palace,c),slot:31+i,royal:true,portrait:palaceModel.portrait(c),stats:{might:stat(c.stats.might),intelligence:stat(c.stats.intelligence),command:stat(c.stats.command),agility:stat(c.stats.charm),vitality:stat((c.stats.politics+c.stats.command)/2)},skill};
    });
  }
  function allCards(state){return [...roster,...royalCards(state)];}
  const findCard=(id,state)=>roster.find(c=>c.id===id)??royalCards(state).find(c=>c.id===id);
  const advancementFor=card=>advancements[card.id]??(card.royal?{talent:'皇裔天賦',stat:card.role==='軍師'?'intelligence':'might',weapon:'皇室武魂'}:null);
  function palaceResources(state){return {grain:state.city.grain,silver:state.city.silver,manuals:state.manuals};}
  function palaceContext(state){return {owned:state.world.owned,capital:state.world.capital,cities:state.world.owned.map(id=>({id,name:worldModel.cities[id].name})),academy:state.city.levels.academy,journeys:state.travel.history.length};}
  function syncRoyalFiefs(state){const context=palaceContext(state);palaceModel.syncFiefs(state.palace,context);state.world.royalFiefs=palaceModel.fiefBonuses(state.palace,context);}
  function palaceInvest(state,id,action,now=Date.now()){
    settleResearch(state,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);const resources=palaceResources(state);
    if(!palaceModel.invest(state.palace,id,action,resources))return false;
    state.city.silver=resources.silver;state.manuals=resources.manuals;state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);return true;
  }
  function palaceClan(state,id,action,target,now=Date.now(),random=Math.random){
    settleResearch(state,now);palaceModel.settle(state.palace,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);const resources=palaceResources(state);
    if(!palaceModel.clanAction(state.palace,id,action,target,resources,now,random))return false;
    state.city.grain=resources.grain;state.city.silver=resources.silver;state.manuals=resources.manuals;syncRoyalFiefs(state);return true;
  }
  function palaceFief(state,id,city,now=Date.now()){
    settleResearch(state,now);worldModel.accrue(state.world,now);if(!palaceModel.assignFief(state.palace,id,city,palaceContext(state)))return false;syncRoyalFiefs(state);return true;
  }
  function nationMetrics(state){return {cities:state.world.owned.filter(id=>worldModel.cities[id]?.kind==="city").length,hall:state.city.levels.hall,barracks:state.city.levels.barracks,cityLevel:Math.max(0,...state.world.owned.map(id=>worldModel.cities[id]?.level??0))};}
  function nationStatus(state,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);return nationModel.status(state.nation??nationModel.initial(),nationMetrics(state),palaceResources(state));}
  function nationPromote(state,now=Date.now()){
    settleResearch(state,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);
    state.nation??=nationModel.initial();const resources=palaceResources(state),result=nationModel.promote(state.nation,nationMetrics(state),resources);
    if(!result)return null;state.city.silver=resources.silver;state.manuals=resources.manuals;state.diamonds+=result.diamonds;
    reign.record(state,'王朝','晉封'+result.title,'朝廷晉階，獲賜鑽石 '+result.diamonds+'。',now);
    state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);return result;
  }
  function nationRename(state,field,text){return !!state.nation&&nationModel.rename(state.nation,field,text);}
  function courtStatus(state,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);return courtModel.status(state.court??{},ownedGenerals(state),state.city.levels.hall,state.nation?.level??0);}
  function courtAppoint(state,office,id,now=Date.now()){
    settleResearch(state,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);
    const former=state.court?.[office];
    state.court??=courtModel.initial();if(!courtModel.appoint(state.court,office,id,ownedGenerals(state),state.city.levels.hall,state.nation?.level??0))return false;
    const post=courtModel.definitions.find(o=>o.id===office).name;
    reign.record(state,'人事',post+'任免',(former?findCard(former,state).name+'卸任。':'')+(id?'授'+findCard(id,state).name+post+'之職。':''),now);
    state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);return true;
  }
  function palaceLeisure(state,action,id,target,now=Date.now(),random=Math.random){
    settleResearch(state,now);palaceModel.settle(state.palace,now);cityModel.settle(state.city,now);
    const resources={...palaceResources(state),diamonds:state.diamonds};
    const result=action==='visit'?palaceModel.visitGarden(state.palace,target,id,resources,now,random):action==='banquet'?palaceModel.holdBanquet(state.palace,id,resources,now):action==='upgrade'?palaceModel.upgradeFacility(state.palace,id,resources,now):false;
    if(!result)return result;state.city.grain=resources.grain;state.city.silver=resources.silver;state.manuals=resources.manuals;state.diamonds=resources.diamonds;return result;
  }
  function palaceTreasure(state,action,id,target,now=Date.now(),random=Math.random){
    settleResearch(state,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);
    const resources={...palaceResources(state),diamonds:state.diamonds};
    const result=action==='draw'?palaceModel.drawPalaceTreasure(state.palace,id,false,resources,now,random):action==='free'?palaceModel.drawPalaceTreasure(state.palace,1,true,resources,now,random):action==='equip'?palaceModel.equipPalaceTreasure(state.palace,id,target):action==='remove'?palaceModel.unequipPalaceTreasure(state.palace,id):action==='star'?palaceModel.starPalaceTreasure(state.palace,id,resources):false;
    if(!result)return result;state.city.silver=resources.silver;state.diamonds=resources.diamonds;
    state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);return result;
  }
  function palaceAbility(state,id,key,now=Date.now()){
    settleResearch(state,now);cityModel.settle(state.city,now);const resources=palaceResources(state);
    if(!palaceModel.trainAbility(state.palace,id,key,resources,now))return false;
    state.city.silver=resources.silver;state.manuals=resources.manuals;return true;
  }
  function palaceDuty(state,id,action,now=Date.now()){
    settleResearch(state,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);
    const resources=palaceResources(state);
    const result=action==='train'?palaceModel.trainTalent(state.palace,id,resources):action==='assign'?palaceModel.assignDuty(state.palace,id,true):action==='remove'?palaceModel.assignDuty(state.palace,id,false):action==='claim'?palaceModel.claimDutyGift(state.palace,resources,now):false;
    if(!result)return result;
    state.city.grain=resources.grain;state.city.silver=resources.silver;state.manuals=resources.manuals;
    state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);return result;
  }
  function palacePromote(state,id,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const resources=palaceResources(state);if(!palaceModel.promote(state.palace,id,resources))return false;state.city.silver=resources.silver;return true;}
  function palaceConceive(state,id,now=Date.now(),random=Math.random){settleResearch(state,now);cityModel.settle(state.city,now);const resources=palaceResources(state);if(!palaceModel.conceive(state.palace,id,resources,now,random))return false;state.city.grain=resources.grain;state.city.silver=resources.silver;return true;}
  function palaceSelection(state,now=Date.now(),random=Math.random){const resources={diamonds:state.diamonds},result=palaceModel.drawSelection(state.palace,resources,now,random);if(result)state.diamonds=resources.diamonds;return result;}
  function palaceRecruit(state,id,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const resources=palaceResources(state);if(!palaceModel.recruitBeauty(state.palace,id,palaceContext(state),resources,now))return false;state.city.silver=resources.silver;state.manuals=resources.manuals;return true;}
  function palaceStatus(state,now=Date.now()){palaceModel.settle(state.palace,now);return {...palaceModel.status(state.palace,{...palaceResources(state),diamonds:state.diamonds},now,palaceContext(state)),court:courtStatus(state,now)};}
  function palaceInteract(state,id,action,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const resources=palaceResources(state),result=palaceModel.interact(state.palace,id,action,resources,now);if(!result)return null;state.city.grain=resources.grain;state.city.silver=resources.silver;state.manuals=resources.manuals;return result;}
  function startPalaceTraining(state,id,subject,now=Date.now(),random=Math.random){settleResearch(state,now);cityModel.settle(state.city,now);const resources=palaceResources(state);if(!palaceModel.start(state.palace,id,subject,resources,now,random))return false;state.city.grain=resources.grain;state.city.silver=resources.silver;state.manuals=resources.manuals;return true;}
  function graduatePalace(state,id,role,now=Date.now()){
    settleResearch(state,now);palaceModel.settle(state.palace,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);
    if(!palaceModel.graduate(state.palace,id,role))return false;
    if(role!=='court'){state.owned[id]=1;state.growth[id]=defaults();}
    state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);return true;
  }
  const spentCopies=stars=>stars*(stars-1)/2;
  const maxStarsFor=copies=>{
    let stars=1;
    while(stars<rules.maxStars && spentCopies(stars+1)<copies)stars++;
    return stars;
  };
  const speedItems=Object.freeze(Object.fromEntries([['researchSpeed','科技研究',50],['constructionSpeed','建設',50],['marchSpeed','行軍',40],['palaceSpeed','培育',50]].flatMap(([kind,name,base])=>[1,5,60].map(min=>[kind+(min===1?'':min),Object.freeze({kind,minutes:min,name:name+'加速符（'+min+' 分鐘）',price:base*(min===1?1:min===5?4:40),description:'減少'+name+'剩餘時間 '+min+' 分鐘'})]))));
  function speedOptions(kind,stock){return Object.entries(speedItems).filter(([,v])=>v.kind===kind).map(([id,v])=>({id,minutes:v.minutes,count:stock.speedStocks?.[id]??stock[id]??0}));}
  const shopGoods=Object.freeze({researchSpeed:speedItems.researchSpeed,constructionSpeed:speedItems.constructionSpeed,marchSpeed:speedItems.marchSpeed,palaceSpeed:speedItems.palaceSpeed,accelerator:{name:'產量加速符',price:80,description:'立即領取城池 2 小時產量（含 VIP 加成）'},luck:{name:'幸運符',price:30,description:'精煉成功率 +10 個百分點'},protection:{name:'防爆符',price:60,description:'精煉失敗時防止裝備損毀，仍可能降級'},...Object.fromEntries(Object.entries(speedItems).filter(([,v])=>v.minutes!==1))}); 
  const shopRefreshCost=Object.freeze({fragments:50,weapons:80});
  const fragmentPrices={blue:50,purple:80,gold:120,orange:200};
  function weaponOffers(){
    const regular=[['warlord','戰將'],['strategist','軍師'],['guardian','守護'],['swift','疾風'],['benevolent','仁德']].flatMap(([setId,setName])=>['purple','gold'].map(quality=>({id:'weapon-'+quality+(setId==='warlord'?'':'-'+setId),name:(quality==='gold'?'金色':'紫色')+setName+'武器',quality,price:quality==='gold'?300:150,setId})));
    return [...regular,...roster.filter(c=>['gold','orange'].includes(c.quality)).map(c=>({id:'weapon-'+c.id,name:advancements[c.id].weapon,quality:c.quality,exclusiveFor:c.id,price:c.quality==='orange'?1000:600}))];
  }
  function fragmentOffers(){return roster.map(c=>({id:c.id,name:c.name+'碎片',quality:c.quality,amount:10,price:fragmentPrices[c.quality]}));}
  function shopInitial(){return {accelerators:0,...Object.fromEntries(Object.keys(speedItems).map(id=>[id,0])),fragments:{offers:['liu-bei','zhang-fei','zhao-yun','guan-yu','cao-cao','lu-bu'],sold:[]},weapons:{offers:['weapon-purple','weapon-gold','weapon-guan-yu','weapon-zhao-yun','weapon-lu-bu'],sold:[]}};}
  function shopRestore(raw){
    const state=shopInitial();state.accelerators=count(raw?.accelerators,0);for(const id of Object.keys(speedItems))state[id]=count(raw?.[id],0);
    for(const key of ['fragments','weapons']){
      const valid=new Set((key==='fragments'?fragmentOffers():weaponOffers()).map(x=>x.id)),limit=key==='fragments'?6:5;
      const offers=Array.isArray(raw?.[key]?.offers)?[...new Set(raw[key].offers.filter(x=>valid.has(x)))].slice(0,limit):[];
      if(offers.length===limit)state[key]={offers,sold:[...new Set((Array.isArray(raw[key].sold)?raw[key].sold:[]).filter(x=>offers.includes(x)))]};
    }
    return state;
  }
  function shopOffers(state,section){
    if(section==='goods')return Object.entries(shopGoods).map(([id,x])=>({id,...x,sold:false}));
    const items=section==='fragments'?fragmentOffers():section==='weapons'?weaponOffers():[];
    return state.shop[section]?.offers?.map(id=>({...items.find(x=>x.id===id),sold:state.shop[section].sold.includes(id)}))??[];
  }
  function shopRefresh(state,section,random=Math.random){
    const cost=shopRefreshCost[section];if(!Object.hasOwn(shopRefreshCost,section)||state.diamonds<cost)return false;
    const old=state.shop[section].offers,items=(section==='fragments'?fragmentOffers():weaponOffers().filter(x=>x.exclusiveFor)).map(x=>x.id);
    const fresh=items.filter(id=>!old.includes(id)),n=section==='fragments'?6:3,offers=[];
    const pool=fresh.length>=n?fresh:items.slice();
    while(offers.length<n){const i=Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)));offers.push(pool.splice(i,1)[0]);}
    if(section==='weapons'){const regular=weaponOffers().filter(x=>!x.exclusiveFor&&!old.includes(x.id));for(const quality of ['gold','purple']){const choices=regular.filter(x=>x.quality===quality);offers.unshift(choices[Math.min(choices.length-1,Math.floor(random()*choices.length))].id);}}
    state.diamonds-=cost;state.shop[section]={offers,sold:[]};return true;
  }
  const fragmentUnlockCost=30;
  function addFragments(state,id,amount){
    if(!findCard(id,state)||!Number.isSafeInteger(amount)||amount<=0)return false;
    state.earnedFragments[id]=(state.earnedFragments[id]??0)+amount;
    if(!state.owned[id]&&state.earnedFragments[id]>=fragmentUnlockCost){
      state.earnedFragments[id]-=fragmentUnlockCost;if(!state.earnedFragments[id])delete state.earnedFragments[id];
      state.owned[id]=1;state.total++;state.growth[id]=defaults();
    }
    return true;
  }
  function shopBuy(state,section,id,grant=()=>false){
    const item=shopOffers(state,section).find(x=>x.id===id);
    if(!item||item.sold||state.diamonds<item.price)return false;
    if(section==='fragments'){if(!addFragments(state,id,item.amount))return false;}
    else if(section==='goods'&&id==='accelerator')state.shop.accelerators++;
    else if(section==='goods'&&Object.hasOwn(speedItems,id))state.shop[id]++;
    else if(!grant(section,item))return false;
    state.diamonds-=item.price;if(section!=='goods')state.shop[section].sold.push(id);recordMission(state,'shop');return true;
  }
  function cityAccelerate(state){settleResearch(state);cityModel.settle(state.city);
    if(state.shop.accelerators<1)return null;
    const rates=cityModel.rates(state.city),earned=Object.fromEntries(Object.entries(rates).map(([k,v])=>[k,v*2]));
    state.shop.accelerators--;recordMission(state,'speed');state.city.grain+=earned.grain;state.city.silver+=earned.silver;state.manuals+=earned.manuals;return earned;
  }
  function progress(state,id){
    const copies=state.owned[id]||0;
    const growth=copies?{...defaults(),...state.growth[id]}:defaults();
    const fragments=copies?Math.max(0,(copies-1-spentCopies(growth.stars))*rules.fragmentsPerCopy+(state.earnedFragments?.[id]??0)):(state.earnedFragments?.[id]??0);
    const duplicates=Math.floor(fragments/rules.fragmentsPerCopy);
    return {...growth,copies,duplicates,fragments,levelCap:levelCap(growth.breakthrough),skillCap:skillCap(growth.level)};
  }
  function effectiveStats(card,level=1,stars=1,exclusive=false,titleBonus=0){
    const multiplier=1+(level-1)*.02+(stars-1)*.10;
    const talent=advancementFor(card);
    return Object.fromEntries(statDefinitions.map(({key})=>{
      const bonus=talent?.stat===key?((stars>=3?.08:0)+(exclusive?.10:0)):0;
      return [key,Math.round(card.stats[key]*multiplier*(1+bonus)*(1+titleBonus/100))];
    }));
  }
  function effectiveSkill(card,p){
    const skill={...card.skill,level:p.skillLevel};
    const factor=1+(p.skillLevel-1)*.05+(p.stars>=5?.15:0)+(p.exclusive?.10:0);
    skill.ratio=Number((skill.ratio*factor).toFixed(6));
    const ratio=pct(skill.ratio),seconds=skill.seconds+' 秒';
    switch(skill.effect){
      case 'healMaxHp':skill.description='自己及生命比例最低的隊友，各恢復最大生命 '+ratio+'。';break;
      case 'physicalDamageAndStun':skill.description='造成 '+ratio+' 武力傷害，暈眩 '+seconds+'。';break;
      case 'physicalDamageAndEvasion':skill.description='造成 '+ratio+' 武力傷害，自身閃避 +'+pct(skill.evasionBonus)+'，持續 '+seconds+'。';break;
      case 'physicalDamageBuff':skill.description='全隊物理傷害 +'+ratio+'，持續 '+seconds+'。';break;
      case 'counterattack':skill.description='受到直接傷害時有 '+pct(skill.chance)+' 機率反擊，造成 '+ratio+' 武力傷害。';break;
      case 'physicalDamageWithCrit':skill.description='造成 '+ratio+' 武力傷害，本次暴擊率 +'+pct(skill.critBonus)+'。';break;
      case 'multiHitPhysical':skill.description='攻擊 '+skill.hits+' 次，每次造成 '+ratio+' 武力傷害。';break;
      case 'damageReduction':skill.description='自身受到傷害降低 '+ratio+'，持續 '+seconds+'。';break;
      case 'armorPiercingPhysical':skill.description='造成 '+ratio+' 武力傷害，無視 '+pct(skill.defenseIgnore)+' 防禦。';break;
      case 'strategyDamageAndWeaken':skill.description='造成 '+ratio+' 智力傷害，敵方傷害降低 '+pct(skill.weaken)+'，持續 '+seconds+'。';break;
    }
    return skill;
  }
  const exclusiveSkillDefinitions=Object.freeze(Object.fromEntries([
    ["zhang-fei","蛇矛震天","physicalDamageAndStun",2.6,21,{"seconds":2.5}],
    ["zhao-yun","龍膽穿雲","multiHitAndEvasion",0.95,20,{"hits":3,"evasionBonus":0.35,"seconds":5}],
    ["guan-yu","偃月斬龍","armorPiercingPhysical",3,22,{"defenseIgnore":0.5}],
    ["zhuge-liang","東風天機","strategyDamageAndWeaken",1.85,22,{"weaken":0.28,"seconds":7}],
    ["cao-cao","倚天號令","physicalDamageBuff",0.34,22,{"seconds":8}],
    ["sima-yi","玄冥封策","strategyDamageAndWeaken",1.7,22,{"weaken":0.38,"seconds":8}],
    ["zhang-liao","逍遙破陣","multiHitPhysical",1.05,20,{"hits":3}],
    ["dian-wei","雙戟護陣","teamDamageReduction",0.45,23,{"seconds":6}],
    ["ma-chao","銀槍奔雷","physicalDamageWithCrit",2.7,21,{"critBonus":0.45}],
    ["pang-tong","鳳羽連環","strategyDamageAndStun",1.8,23,{"seconds":2}],
    ["jiang-wei","麒麟軍勢","physicalDamageBuff",0.28,20,{"seconds":9}],
    ["zhou-yu","赤羽燎原","strategyDamageAndWeaken",2.15,22,{"weaken":0.22,"seconds":6}],
    ["lu-xun","朱雀焚營","strategyDamageAndWeaken",1.95,21,{"weaken":0.32,"seconds":6}],
    ["sun-quan","碧玉鎮江","teamHeal",0.3,23,{}],
    ["huang-zhong","定軍破甲","armorPiercingPhysical",2.75,22,{"defenseIgnore":0.45}],
    ["xiahou-dun","剛烈鐵壁","teamDamageReduction",0.42,22,{"seconds":6}],
    ["guo-jia","遺計定遼","strategyDamageAndWeaken",1.85,22,{"weaken":0.3,"seconds":7}],
    ["taishi-ci","流星逐日","multiHitPhysical",1.02,20,{"hits":3}],
    ["lu-bu","鬼神破世","piercingDamageAndStun",3.8,24,{"defenseIgnore":0.6,"seconds":2.5}]
  ].map(([id,name,effect,ratio,cooldown,extra])=>[id,Object.freeze({name,effect,ratio,cooldown,type:'主動',...extra})])));
  function exclusiveSkill(id,weaponLevel=0,weaponStars=1){
    const base=exclusiveSkillDefinitions[id];if(!base)return null;
    const level=Math.max(0,Math.min(12,Number.isInteger(weaponLevel)?weaponLevel:0));
    const stars=Math.max(1,Math.min(5,Number.isInteger(weaponStars)?weaponStars:1));
    const skill=effectiveSkill({skill:{...base,ratio:base.ratio*(1+level*.02+(stars-1)*.05)}},{skillLevel:1,stars:1,exclusive:false});
    const ratio=pct(skill.ratio);
    switch(skill.effect){
      case 'multiHitAndEvasion':skill.description='連擊 '+skill.hits+' 次，每次 '+ratio+' 武力傷害，自身閃避 +'+pct(skill.evasionBonus)+'，持續 '+skill.seconds+' 秒。';break;
      case 'teamDamageReduction':skill.description='存活全隊承受傷害降低 '+ratio+'，持續 '+skill.seconds+' 秒。';break;
      case 'strategyDamageAndStun':skill.description='造成 '+ratio+' 智力傷害，暈眩 '+skill.seconds+' 秒。';break;
      case 'teamHeal':skill.description='全體存活武將各恢復最大生命 '+ratio+'。';break;
      case 'piercingDamageAndStun':skill.description='造成 '+ratio+' 武力傷害，無視 '+pct(skill.defenseIgnore)+' 防禦，暈眩 '+skill.seconds+' 秒。';break;
    }
    return {...skill,weaponLevel:level,weaponStars:stars};
  }
  function trained(state,card){
    const p=progress(state,card.id),a=advancementFor(card),rank=nobilityModel.bonus(state.nobility,card.id);
    return {...card,level:p.level,stars:p.stars,breakthrough:p.breakthrough,skillLevel:p.skillLevel,
      exclusiveWeapon:p.exclusive?a.weapon:null,nobilityTitle:rank.title,nobilityCapacity:rank.capacity,stats:effectiveStats(card,p.level,p.stars,p.exclusive,rank.stats),skill:effectiveSkill(card,p)};
  }
  function nobilityQuote(state,id){const card=findCard(id,state);return nobilityModel.quote(state.nobility??{},id,card&&state.owned[id]?{level:progress(state,id).level}:null,state.city.silver);}
  function nobilityPromote(state,id,now=Date.now()){
    if(!nobilityQuote(state,id).allowed)return false;
    settleResearch(state,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);
    state.nobility??=nobilityModel.initial();const resources={silver:state.city.silver};
    if(!nobilityModel.promote(state.nobility,id,{level:progress(state,id).level},resources))return false;
    state.city.silver=resources.silver;state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);
    if(worldModel.stationed(state.world,id))worldModel.syncGovernors(state.world,ownedGenerals(state),state.army,now);return true;
  }
  function awardMerit(state,participants,amount){
    const ids=Array.isArray(participants)?participants:state.lineup.filter(Boolean);
    state.nobility??=nobilityModel.initial();
    return nobilityModel.award(state.nobility,ids,amount,Object.keys(state.owned).filter(id=>state.owned[id]&&findCard(id,state)));
  }
  function ownedGenerals(state){return allCards(state).filter(c=>state.owned[c.id]).map(c=>trained(state,c));}
  function levelCost(level){return level*10;}
  function update(state,id,patch){const appointed=Object.values(state.court??{}).includes(id);if(appointed){const now=Date.now();settleResearch(state,now);cityModel.accrue(state.city,now);worldModel.accrue(state.world,now);}const p=progress(state,id);state.growth[id]={level:p.level,stars:p.stars,breakthrough:p.breakthrough,skillLevel:p.skillLevel,exclusive:p.exclusive,...patch};if(appointed){state.city.techProduction=techProduction(state);state.world.techProduction=techProduction(state);}if(worldModel.stationed(state.world,id))worldModel.syncGovernors(state.world,ownedGenerals(state),state.army); }
  function levelUp(state,id){
    const p=progress(state,id);
    if(!findCard(id,state)||!p.copies||p.level>=p.levelCap||state.manuals<levelCost(p.level))return false;
    state.manuals-=levelCost(p.level);update(state,id,{level:p.level+1});recordMission(state,'growth');return true;
  }
  function starUp(state,id){
    const p=progress(state,id);
    if(!findCard(id,state)||!p.copies||p.stars>=rules.maxStars||p.fragments<starCost(p.stars))return false;
    update(state,id,{stars:p.stars+1});recordMission(state,'growth');return true;
  }
  function breakThrough(state,id){
    const p=progress(state,id);
    if(!findCard(id,state)||!p.copies||p.breakthrough>=rules.maxBreakthrough||p.level!==p.levelCap||state.manuals<breakthroughCost(p.breakthrough))return false;
    state.manuals-=breakthroughCost(p.breakthrough);update(state,id,{breakthrough:p.breakthrough+1});recordMission(state,'growth');return true;
  }
  function skillUp(state,id){
    const p=progress(state,id);
    if(!findCard(id,state)||!p.copies||p.skillLevel>=p.skillCap||state.manuals<skillCost(p.skillLevel))return false;
    state.manuals-=skillCost(p.skillLevel);update(state,id,{skillLevel:p.skillLevel+1});recordMission(state,'growth');return true;
  }
  function awakenWeapon(state,id){
    const p=progress(state,id);
    if(!findCard(id,state)||!p.copies||p.exclusive||p.level<20||p.stars<3||state.manuals<rules.exclusiveCost)return false;
    state.manuals-=rules.exclusiveCost;update(state,id,{exclusive:true});recordMission(state,'growth');return true;
  }
  function assign(state,slot,id){
    if(!Number.isInteger(slot)||slot<0||slot>=rules.slots)return false;
    if(id!==null&&(!findCard(id,state)||!state.owned[id]||worldModel.stationed(state.world,id)||travelModel.busy(state.travel,id)||state.lineup.some((x,i)=>i!==slot&&x===id)))return false;
    state.lineup[slot]=id;
    return true;
  }
  function leader(state){
    const card=findCard(state.lineup[0],state);
    if(!card||!state.owned[card.id])return null;
    return trained(state,card);
  }
  function deployment(state,now=Date.now()){
    settleResearch(state,now);const tech=techBenefits(state),vip=perksStatus(state,now).benefits;
    const team=state.lineup.flatMap((id,position)=>{
      const card=findCard(id,state);
      if(!card||!state.owned[id])return [];
      const hero=trained(state,card);
      return [{...hero,position,cityBonus:{hp:(1+cityModel.barracksBonus(state.city).hp)*(1+tech.health/100)-1,damage:(1+cityModel.barracksBonus(state.city).damage)*(1+(vip.attack+tech.attack)/100)-1,defense:tech.defense/100},troops:troopsModel.squad(state.army,hero,state.city.levels.barracks,tech.capacity)}];
    });
    if(!team.length){
      const card=findCard('zhao-yun');
      team.push({...card,position:0,level:1,stars:1,trial:true,stats:{...card.stats}});
    }
    return team.map(member=>({...member,profile:duelProfile(member)}));
  }
  function duelProfile(general){
    if(!general)return {attackMultiplier:1,playerMax:100,damageTakenMultiplier:1,cooldownMultiplier:1};
    const {might,intelligence,command,agility,vitality}=general.stats;
    return {
      attackMultiplier:Math.max(might,intelligence)/94,
      playerMax:Math.max(1,Math.round(100*vitality/90)),
      damageTakenMultiplier:Math.max(.45,90/command),
      cooldownMultiplier:Math.max(.6,96/agility)
    };
  }

  function restore(raw) {
    if (!raw || typeof raw !== 'object') return initial();
    const s=initial();
    s.testMode=raw.testMode!==false;s.tickets=count(raw.tickets,20);s.diamonds=count(raw.diamonds,1000);s.shop=shopRestore(raw.shop);
    s.palace=palaceModel.restore(raw.palace);s.nation=nationModel.restore(raw.nation);s.perks=perksRestore(raw.perks);s.research=researchModel.restore(raw.research,1+Number(s.perks.lifetime));s.missions=missionModel.restore(raw.missions);s.campaign=campaign.restore(raw.campaign);
    const now=Date.now(),before=Math.min(now,...s.research.jobs.map(j=>j.finishAt));palaceModel.settle(s.palace,now);
    for(const c of allCards(s)) { const n=c.royal?1:count(raw.owned?.[c.id]); if(n) s.owned[c.id]=n; }
    s.total=roster.reduce((n,c)=>n+(s.owned[c.id]??0),0);
    s.manuals=count(raw.manuals,Math.min(Number.MAX_SAFE_INTEGER,rules.initialManuals+s.total*rules.manualsPerDraw));
    for(const c of allCards(s)){
      if(!s.owned[c.id]){const pending=Math.min(fragmentUnlockCost-1,count(raw.earnedFragments?.[c.id]));if(pending)s.earnedFragments[c.id]=pending;continue;}
      const earned=count(raw.earnedFragments?.[c.id]);if(earned)s.earnedFragments[c.id]=earned;
      const growth=raw.growth?.[c.id];
      const savedLevel=Math.max(1,Math.min(rules.maxLevel,count(growth?.level,1)));
      const breakthrough=Math.min(rules.maxBreakthrough,count(growth?.breakthrough),Math.floor(savedLevel/20));
      const level=Math.min(levelCap(breakthrough),savedLevel);
      const stars=Math.max(1,Math.min(maxStarsFor(s.owned[c.id]+Math.floor((s.earnedFragments[c.id]??0)/rules.fragmentsPerCopy)),count(growth?.stars,1)));
      s.growth[c.id]={level,stars,breakthrough,skillLevel:Math.max(1,Math.min(skillCap(level),count(growth?.skillLevel,1))),exclusive:growth?.exclusive===true&&level>=20&&stars>=3};
    }
    s.expedition=expeditionModel.restore(raw.expedition,campaign.chapters,s.campaign.clears,Object.keys(s.owned));
    s.nobility=nobilityModel.restore(raw.nobility,allCards(s).filter(c=>s.owned[c.id]).map(c=>({id:c.id,level:progress(s,c.id).level})));
    const savedHall=Number.isSafeInteger(raw.city?.levels?.hall)?Math.max(1,raw.city.levels.hall):1;
    s.court=courtModel.restore(raw.court,ownedGenerals(s),savedHall,s.nation.level);
    s.city=cityModel.restore(raw.city,before,perksStatus(s).benefits.production,techProduction(s));
    s.army=troopsModel.restore(raw.army,ownedGenerals(s),s.city.levels.barracks,techBenefits(s).capacity);
    if(Array.isArray(raw.lineup))raw.lineup.slice(0,rules.slots).forEach((id,i)=>assign(s,i,id));

    s.world=worldModel.restore(raw.world,ownedGenerals(s),s.lineup,before,perksStatus(s).benefits.production,techProduction(s),s.army,world=>{palaceModel.syncFiefs(s.palace,world);return palaceModel.fiefBonuses(s.palace,world);},now);s.travel=travelModel.restore(raw.travel,ownedGenerals(s).filter(h=>!s.lineup.includes(h.id)&&!worldModel.stationed(s.world,h.id)).map(h=>h.id));settleResearch(s,now);cityModel.settle(s.city,now);
    s.last=Array.isArray(raw.last)?raw.last.filter(x=>roster.some(c=>c.id===x?.id)).slice(0,10).map(x=>({id:x.id,fresh:Boolean(x.fresh)})):[];
    if(raw.reign)s.reign=reign.restore(raw.reign,ownedGenerals(s));
    if(raw.imperial)s.imperial=imperial.restore(raw.imperial);
    if(raw.chronicles&&s.reign)s.chronicles=chronicles.restore(raw.chronicles);
    else chronicles.migrateToday(s,now);
    return s;
  }
  function roll(random=Math.random, guaranteed=false,lifetime=false) {
    const rates=generalRates(lifetime),offered=Object.keys(tiers).filter(t=>!guaranteed||t!=='blue');
    let chance=random()*offered.reduce((sum,t)=>sum+rates[t],0);
    let tier=offered[offered.length-1];
    for(const t of offered){if(chance<rates[t]){tier=t;break;}chance-=rates[t];}
    const pool=roster.filter(c=>c.quality===tier);
    return pool[Math.min(pool.length-1,Math.max(0,Math.floor(random()*pool.length)))];
  }
  function draw(state,n,random=Math.random,now=Date.now()) {
    if(![1,10].includes(n)) throw new RangeError('Only one or ten draws are supported');
    if(state.tickets<n) return null;
    const results=[];
    let high=false;
    for(let i=0;i<n;i++){
      const c=roll(random,n===10 && i===9 && !high,state.perks?.lifetime);
      high ||= c.quality!=='blue';
      results.push({id:c.id,fresh:!state.owned[c.id]});
      state.owned[c.id]=(state.owned[c.id]||0)+1;
      state.growth[c.id]??=defaults();
    }
    state.tickets-=n;
    state.total+=n;
    state.manuals+=n*rules.manualsPerDraw;
    state.last=results;recordMission(state,'generals',n,now);
    const joined=results.filter(h=>h.fresh).map(h=>findCard(h.id,state).name);
    if(joined.length)reign.record(state,'人事','招賢納士',joined.join('、')+'前來投效。',now);
    return results;
  }
  function expeditionHeroes(state){return state.lineup.filter(id=>id&&state.owned[id]&&findCard(id,state));}
  function expeditionQuote(state,id,count,mode,now=Date.now()){return expeditionModel.quote(state.expedition??expeditionModel.initial(),campaign.get(id),!!state.campaign.clears[id],count,mode,state.city.grain,expeditionHeroes(state),now);}
  function expeditionStatus(state,now=Date.now()){
    const exp=state.expedition??expeditionModel.initial();
    return {rules:expeditionModel.rules,remaining:expeditionModel.rules.dailyLimit-expeditionModel.usage(exp,now),job:exp.job?{...exp.job,heroes:[...exp.job.heroes],ready:expeditionModel.ready(exp,now)}:null,last:exp.last?{...exp.last}:null,grain:state.city.grain,heroes:expeditionHeroes(state).map(id=>({id,name:findCard(id,state).name})),chapters:campaign.chapters.filter(c=>state.campaign.clears[c.id]).map(c=>({id:c.id,title:c.title,level:c.level,repeat:c.repeat}))};
  }
  function startExpedition(state,id,count,mode,now=Date.now()){
    settleResearch(state,now);cityModel.settle(state.city,now);state.expedition??=expeditionModel.initial();
    return expeditionModel.start(state.expedition,campaign.get(id),!!state.campaign.clears[id],count,mode,state.city,expeditionHeroes(state),now);
  }
  function claimExpedition(state,deliver,now=Date.now()){
    const exp=state.expedition,j=exp?.job;if(!j||!expeditionModel.ready(exp,now)||typeof deliver!=='function')return null;
    const chapter=campaign.get(j.chapter),clear=state.campaign.clears[j.chapter];if(!chapter||!clear)return null;
    if(!deliver(j.id,campaign.index(j.chapter),j.count))return null;
    const reward={chapter:j.chapter,count:j.count,mode:j.mode,claimedAt:now,tickets:chapter.repeat.tickets*j.count,manuals:chapter.repeat.manuals*j.count,diamonds:20*j.count,gear:j.count,merit:nobilityModel.rewards.repeat*j.count};
    clear.count+=j.count;state.tickets+=reward.tickets;state.manuals+=reward.manuals;state.diamonds+=reward.diamonds;recordMission(state,'wins',j.count,now);
    awardMerit(state,j.heroes,reward.merit);exp.last=reward;exp.job=null;return reward;
  }
  function clearChapter(state,id,time,participants){
    const result=campaign.clear(state.campaign,id,time);
    if(result?.first)reign.record(state,'征戰','首捷 · '+campaign.get(id).title,'我軍首次攻克此役，戰功錄入軍冊。');
    if(result){state.tickets+=result.reward.tickets;state.manuals+=result.reward.manuals;state.diamonds+=result.first?100:20;recordMission(state,'wins');result.merits=awardMerit(state,participants,result.first?nobilityModel.rewards.first:nobilityModel.rewards.repeat);}
    return result;
  }
  function rewardChallenge(state,attempt,target,now=Date.now(),participants){
    const challenge=campaign.getChallenge(state.campaign,attempt?.id,now);
    if(challenge?.reward.fragments&&(!findCard(target,state)||!state.owned[target]))return null;
    const result=campaign.clearChallenge(state.campaign,attempt,now);
    if(!result)return null;
    const {reward}=result;
    state.diamonds+=30;recordMission(state,'wins',1,now);state.manuals+=reward.manuals??0;state.tickets+=reward.tickets??0;
    if(reward.fragments){state.earnedFragments??={};state.earnedFragments[target]=(state.earnedFragments[target]??0)+reward.fragments;result.target=target;}
    result.merits=awardMerit(state,participants,nobilityModel.rewards.challenge);return result;
  }
  // A relative combat rating, not a guaranteed damage or victory prediction.
  function power(member){
    if(!member)return 0;
    const p=member.profile??duelProfile(member),w=member.weaponProfile??{attackMultiplier:1,criticalChance:0,bonus:0};
    const b=member.bondProfile??{damage:1,physical:1,special:1},g=member.setProfile??{physical:1,strategy:1,taken:1,cooldown:1,healing:1};
    const ratio=member.skill?.ratio??1,base=profiles[member.id]?.skill.ratio??ratio;
    const offense=Object.values(member.stats).reduce((a,b)=>a+b,0)*p.attackMultiplier*w.attackMultiplier*(1+w.bonus/100)*(1+w.criticalChance*.5)*b.damage*b.physical*g.physical*(member.cityProfile?.damage??1)*troopsModel.damageFactor(member.troops,null);
    const sustain=p.playerMax/(p.damageTakenMultiplier*g.taken*troopsModel.takenFactor(member.troops,null));
    const skill=100*(ratio/base)*b.special*b.damage*(member.cityProfile?.damage??1)*troopsModel.damageFactor(member.troops,null,{special:true})*(g.strategy+g.healing)/2*(g.special??1)/(p.cooldownMultiplier*g.cooldown);
    const extra=member.exclusiveSkill?90*(1+(member.exclusiveSkill.weaponLevel??0)*.02)*b.special*b.damage*(g.special??1)/(p.cooldownMultiplier*g.cooldown):0;
    return Math.max(1,Math.round(offense+sustain+skill+extra));
  }
  function cityCollect(state,now=Date.now()){
    settleResearch(state,now);const earned=cityModel.collect(state.city,now);state.manuals+=earned.manuals;if(Object.values(earned).some(Boolean))recordMission(state,'collect',1,now);return earned;
  }
  function cityUpgrade(state,id,now=Date.now()){settleResearch(state,now);const q=perksStatus(state,now),b=techBenefits(state);const ok=cityModel.upgrade(state.city,id,now,q.queueLimit,q.benefits.construction+b.buildSpeed,b.buildCost);if(ok)recordMission(state,'build',1,now);return ok;}
  function cityTavern(state,now=Date.now(),random=Math.random){
    if(!cityModel.useTavern(state.city,now))return null;
    state.tickets++;return draw(state,1,random,now);
  }
  function trainTroops(state,type,n){return troopsModel.train(state.army,state.city,type,n,state.world.owned);}
  function recruitTroops(state,type,n){const ok=troopsModel.recruit(state.army,state.city,type,n,state.world.owned);if(ok)recordMission(state,'recruit',n);return ok;}
  function assignTroops(state,id,type,n){settleResearch(state);
    const hero=ownedGenerals(state).find(c=>c.id===id);if(!hero)return false;
    const result=troopsModel.assign(state.army,hero,type,n,state.city.levels.barracks,techBenefits(state).capacity);if(result&&worldModel.stationed(state.world,id))worldModel.syncGovernors(state.world,ownedGenerals(state),state.army);return result;
  }
  function loseTroops(state,id,type,amount){const result=troopsModel.lose(state.army,id,type,amount);if(result&&worldModel.stationed(state.world,id))worldModel.syncGovernors(state.world,ownedGenerals(state),state.army);return result;}
  function worldQuote(state,id,from,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const b=techBenefits(state);return worldModel.quote(state.world,state.city,deployment(state,now),id,from,now,perksStatus(state,now).benefits.march+b.marchSpeed,b.marchCost);}
  function worldMarch(state,id,from,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const b=techBenefits(state);return worldModel.march(state.world,state.city,deployment(state,now),id,from,now,perksStatus(state,now).benefits.march+b.marchSpeed,b.marchCost);}
  function useSpeed(state,id,now=Date.now(),building){
    settleResearch(state,now);const item=Object.hasOwn(speedItems,id)?speedItems[id]:null;if(!item||!state.shop[id])return false;const ms=item.minutes*60000;
    if(item.kind==='palaceSpeed'){if(!palaceModel.accelerate(state.palace,building,ms,now))return false;state.shop[id]--;recordMission(state,'speed',1,now);return true;}
    if(item.kind==='researchSpeed'){const job=building?state.research.jobs.find(j=>j.id===building):state.research.jobs[0];if(!job)return false;job.finishAt=Math.max(now,job.finishAt-ms);state.shop[id]--;settleResearch(state,now);recordMission(state,'speed',1,now);return true;}
    if(item.kind==='constructionSpeed'&&typeof building==='string'&&building.startsWith('estate:')){if(!palaceModel.accelerateClan(state.palace,building.slice(7),ms,now))return false;state.shop[id]--;recordMission(state,'speed',1,now);return true;}
    if(item.kind==='constructionSpeed'&&typeof building==='string'&&building.startsWith('palace:')){if(!palaceModel.accelerateFacility(state.palace,building.slice(7),ms,now))return false;state.shop[id]--;recordMission(state,'speed',1,now);return true;}
    const ok=item.kind==='constructionSpeed'?(typeof building==='string'&&building.startsWith('territory:')?worldModel.accelerateTerritory(state.world,building.slice(10),ms,now):cityModel.accelerate(state.city,ms,now,building)):worldModel.accelerate(state.world,ms,now);
    if(ok){state.shop[id]--;recordMission(state,'speed',1,now);}return ok;
  }
  function worldBegin(state,id,from,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const team=deployment(state,now),attempt=worldModel.begin(state.world,state.city,team,id,from,now);if(attempt)state.world.active.heroes=team.filter(h=>!h.trial).map(h=>h.id);return attempt;}
  function worldCancel(state,attempt){return worldModel.cancel(state.world,attempt);}
  function worldFinish(state,attempt,won,now=Date.now()){settleResearch(state,now);
    const participants=state.world.active?.heroes??state.lineup;const result=worldModel.finish(state.world,attempt,won,now);
    if(result&&worldModel.cities[result.id])reign.record(state,'征戰',worldModel.cities[result.id].name+'之戰',result.won?'大軍得勝，據點歸入版圖。':'我軍失利，收兵整備。',now);
    if(result?.won){recordMission(state,'wins',1,now);state.diamonds+=100;state.city.grain+=result.reward.grain;state.city.silver+=result.reward.silver;state.manuals+=result.reward.manuals;state.tickets+=result.reward.tickets;result.merits=awardMerit(state,participants,nobilityModel.rewards.territoryBase+nobilityModel.rewards.territoryLevel*worldModel.cities[result.id].level);}
    return result;
  }
  function settleWorld(state,now=Date.now()){const advanced=worldModel.advanceWar(state.world,now),changed=worldModel.settle(state.world,now),governors=worldModel.syncGovernors(state.world,ownedGenerals(state),state.army,now);const refilled=worldModel.refillGarrisons(state.world,state.army);return advanced||changed||governors||refilled;}
  function worldUpgrade(state,id,key,now=Date.now()){settleResearch(state,now);cityModel.settle(state.city,now);const ok=worldModel.upgradeTerritory(state.world,state.city,id,key,now);if(ok)recordMission(state,'build',1,now);return ok;}
  function worldRelocate(state,id,now=Date.now()){settleResearch(state,now);settleWorld(state,now);cityModel.settle(state.city,now);const ok=worldModel.relocate(state.world,state.city,id,now);if(ok)syncRoyalFiefs(state);return ok;}
  function worldGarrison(state,id,type,amount,now=Date.now()){settleResearch(state,now);settleWorld(state,now);return worldModel.adjustGarrison(state.world,state.army,state.city,id,type,amount,now);}
  function worldGuard(state,id,who,now=Date.now()){if(travelModel.busy(state.travel,who))return false;settleResearch(state,now);settleWorld(state,now);return worldModel.setGuard(state.world,id,who,ownedGenerals(state),state.lineup,now);}
  function worldTransfer(state,from,to,type,n,now=Date.now()){settleResearch(state,now);settleWorld(state,now);return worldModel.transfer(state.world,from,to,type,n,now,perksStatus(state,now).benefits.march+techBenefits(state).marchSpeed);}
  function worldAutoRefill(state,id,on,now=Date.now()){settleWorld(state,now);return worldModel.toggleRefill(state.world,id,on,now);}
  function worldStation(state,id,general,now=Date.now()){if(general&&travelModel.busy(state.travel,general))return false;settleResearch(state,now);return worldModel.station(state.world,id,general,ownedGenerals(state),state.lineup,now,state.army);}
  function worldCollect(state,now=Date.now()){
    settleResearch(state,now);const earned=worldModel.collect(state.world,now);state.city.grain+=earned.grain;state.city.silver+=earned.silver;state.manuals+=earned.manuals;if(Object.values(earned).some(Boolean))recordMission(state,'collect',1,now);return earned;
  }
  // Stable portrait routing: preserve original slots and group new portraits by card order.
  const portraitSheets=Object.freeze([
    Object.freeze({key:'generals',path:'art/generals-atlas.png',start:0,count:10,columns:5,rows:2}),
    Object.freeze({key:'generals-purple',path:'art/generals-purple.png',start:10,count:10,columns:5,rows:2}),
    Object.freeze({key:'generals-gold',path:'art/generals-gold.png',start:20,count:10,columns:5,rows:2}),
    Object.freeze({key:'general-lu-bu',path:'art/general-lu-bu.png',start:30,count:1,columns:1,rows:1}),
    Object.freeze({key:'generals-reinforcements',path:'art/generals-reinforcements.png',start:35,count:10,columns:5,rows:2}),
    ...['prince-warrior','prince-strategist','princess-warrior','princess-strategist'].map((id,i)=>Object.freeze({key:'palace-'+id,path:'art/palace-'+id+'.png',start:31+i,count:1,columns:1,rows:1}))
  ]);
  function portraitSpec(card){
    if(card.royal){const sheet=portraitSheets.find(s=>s.key==="palace-"+card.portrait);return sheet?{...sheet,index:0,frame:null}:null;}
    const sheet=portraitSheets.find(s=>card.slot>=s.start&&card.slot<s.start+s.count);
    if(!sheet)return null;
    const index=card.slot-sheet.start;
    return {...sheet,index,frame:sheet.count===1?null:'general-'+card.slot};
  }
  // Shared ordering for every general picker. Trial heroes are not owned or deployed.
  const qualityRank={orange:0,gold:1,purple:2,blue:3};
  function orderedGenerals(heroes,team=[],quality='all',keepId=null){
    const deployed=new Map(team.filter(m=>!m.trial).map((m,i)=>[m.id,m.position??i]));
    return heroes.filter(c=>quality==='all'||c.quality===quality||c.id===keepId).slice().sort((a,b)=>
      (deployed.get(a.id)??99)-(deployed.get(b.id)??99)||
      (qualityRank[a.quality]??99)-(qualityRank[b.quality]??99)||
      (b.level??1)-(a.level??1)||(b.stars??1)-(a.stars??1)||a.slot-b.slot);
  }
  function generalOptionLabel(hero,team=[]){
    const index=team.findIndex(m=>!m.trial&&m.id===hero.id);
    const position=index>=0?(team[index].position??index):null;
    const status=position===null?'':(['主將','副將一','副將二'][position]??'已上陣')+' · ';
    return status+tiers[hero.quality].name+' · '+hero.name+' · Lv.'+(hero.level??1);
  }
  function decoratePortrait(element,card){
    const p=portraitSpec(card);if(!p)return;
    element.style.setProperty('--portrait-url','url("'+p.path+'")');
    element.style.setProperty('--portrait-size',(p.columns*100)+'% '+(p.rows*100)+'%');
    element.style.setProperty('--px',(p.columns===1?0:p.index%p.columns/(p.columns-1)*100)+'%');
    element.style.setProperty('--py',(p.rows===1?0:Math.floor(p.index/p.columns)/(p.rows-1)*100)+'%');
  }
  function travelEligible(state){return ownedGenerals(state).filter(h=>!state.lineup.includes(h.id)&&!worldModel.stationed(state.world,h.id)&&!travelModel.busy(state.travel,h.id));}
  function travelStart(state,id,region,now=Date.now(),random=Math.random){if(!travelEligible(state).some(h=>h.id===id))return false;return travelModel.start(state.travel,id,region,state.city,now,random);}
  function travelClaim(state,now=Date.now()){
    const r=travelModel.claim(state.travel,now);if(!r)return null;
    state.city.grain+=r.reward.grain;state.city.silver+=r.reward.silver;state.manuals+=r.reward.manuals;
    if(r.immortal)reign.record(state,'奇遇',travelModel.regions[r.region].name+'訪仙',findCard(r.hero,state).name+'遊歷時遇見'+travelModel.immortals[r.immortal].name+'。',now);
    return r;
  }
  function inviteImmortal(state,id,now=Date.now()){const resources=palaceResources(state);if(!travelModel.invite(state.travel,id,resources,now))return false;state.city.silver=resources.silver;state.manuals=resources.manuals;return true;}
  function castImmortal(state,id,target,now=Date.now()){
    settleResearch(state,now);settleWorld(state,now);cityModel.settle(state.city,now);
    return travelModel.cast(state.travel,id,()=>{
      if(id==='yuji'){const r=cityModel.rates(state.city),gain={grain:Math.floor(r.grain/2),silver:Math.floor(r.silver/2),manuals:Math.floor(r.manuals/2)};state.city.grain+=gain.grain;state.city.silver+=gain.silver;state.manuals+=gain.manuals;return {text:'甘霖普降：糧草 +'+gain.grain+'、銀兩 +'+gain.silver+'、兵書 +'+gain.manuals};}
      if(id==='zuoci')return worldModel.accelerate(state.world,300000,now)?{text:'縮地成寸：行軍縮短 5 分鐘。'}:false;
      if(id==='nanhua'){const ok=typeof target==='string'&&target.startsWith('territory:')?worldModel.accelerateTerritory(state.world,target.slice(10),300000,now):typeof target==='string'&&target.startsWith('main:')?cityModel.accelerate(state.city,300000,now,target.slice(5)):false;return ok?{text:'天工化機：建設縮短 5 分鐘。'}:false;}
      return false;
    },now);
  }
  function travelStatus(state,now=Date.now()){
    const t=state.travel;return {job:t.job?{hero:t.job.hero,region:t.job.region,finishAt:t.job.finishAt}:null,encounters:[...t.encounters],recruited:JSON.parse(JSON.stringify(t.recruited)),history:t.history.map(x=>({...x})),eligible:travelEligible(state),resources:palaceResources(state),capital:state.world.capital,targets:[...state.city.constructions.map(j=>({id:'main:'+j.id,name:cityModel.buildings[j.id].name+'（主城）'})),...state.world.owned.filter(id=>state.world.territories[id].job).map(id=>({id:'territory:'+id,name:worldModel.cities[id].name+' · '+worldModel.localBuildings[state.world.territories[id].job.key].name}))],march:state.world.march&&state.world.march.finishAt>now};
  }
  const api={expeditionModel,expeditionQuote,expeditionStatus,startExpedition,claimExpedition,nobilityModel,nobilityQuote,nobilityPromote,awardMerit,travelModel,travelEligible,travelStart,travelClaim,inviteImmortal,castImmortal,travelStatus,isTraveling:(state,id)=>travelModel.busy(state.travel,id),isStationed:(state,id)=>worldModel.stationed(state.world,id)||travelModel.busy(state.travel,id),worldGarrison,worldGuard,worldTransfer,worldAutoRefill,worldUpgrade,settleWorld,worldRelocate,nationModel,nationStatus,nationPromote,nationRename,courtModel,courtStatus,courtAppoint,palaceModel,palaceStatus,palaceSelection,palaceLeisure,palaceTreasure,palaceAbility,palaceDuty,palaceInvest,palaceClan,palaceFief,palaceRecruit,palacePromote,palaceConceive,palaceInteract,startPalaceTraining,graduatePalace,allCards,advancementFor,speedItems,speedOptions,missionModel,syncMissions,recordMission,missionStatus,claimMission,claimAllMissions,researchModel,techBenefits,settleResearch,researchStatus,startResearch,vipThresholds,vipBenefits,perksStatus,buyCard,claimCard,addVipExp,generalRates,shopGoods,shopRefreshCost,shopOffers,shopRefresh,shopBuy,addFragments,fragmentUnlockCost,cityAccelerate,exclusiveSkill,exclusiveSkillDefinitions,orderedGenerals,generalOptionLabel,worldMarch,useSpeed,portraitSheets,portraitSpec,decoratePortrait,worldQuote,worldBegin,worldCancel,worldFinish,worldStation,worldCollect,trainTroops,recruitTroops,assignTroops,loseTroops,cityCollect,cityUpgrade,cityTavern,rewardChallenge,power,advancements,levelCap,skillCap,breakthroughCost,skillCost,starCost,breakThrough,skillUp,awakenWeapon,effectiveSkill,ownedGenerals,clearChapter,tiers,cards:roster,statDefinitions,rules,initial,restore,roll,draw,progress,effectiveStats,levelCost,levelUp,starUp,assign,leader,deployment,duelProfile};
  api.reign=reign;
  api.chronicles=chronicles;
  api.issueDecree=(s,date,id,index,now=Date.now())=>{
    const result=reign.decide(s,ownedGenerals(s),date,id,index,now);
    if(result)chronicles.afterDecree(s,id,index,now);
    return result;
  };
  api.settleChronicles=(s,now=Date.now())=>chronicles.settle(s,()=>ownedGenerals(s).filter(h=>
    !travelModel.busy(s.travel,h.id)&&!worldModel.stationed(s.world,h.id)&&
    !s.expedition?.job?.heroes.includes(h.id)),now);
  root.SangoGenerals=api;
  if(typeof module!=='undefined') module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
