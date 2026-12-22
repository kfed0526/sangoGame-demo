((root)=>{
  'use strict';
  const troops=typeof module==='object'?require('./troops-model'):root.SangoTroops;
  const hour=3600000,maxHours=8,home='xinye';
  const towns=Object.fromEntries([
    ['xinye','新野','home',48,55,1,1,'infantry',35,25,5,'新野守軍'],
    ['xiangyang','襄陽','wu',39,69,2,4,'spear',55,35,8,'襄陽守將'],
    ['jiangling','江陵','wu',45,88,3,8,'archer',65,45,12,'江陵守將'],
    ['hanzhong','漢中','shu',22,43,3,13,'spear',75,55,15,'漢中守將'],
    ['chengdu','成都','shu',12,84,5,23,'infantry',100,80,22,'益州守將'],
    ['changan','長安','wei',27,22,4,19,'cavalry',85,70,18,'長安守將'],
    ['luoyang','洛陽','wei',43,24,6,28,'infantry',110,90,25,'洛陽守將'],
    ['xuchang','許昌','wei',60,47,3,10,'cavalry',75,60,12,'許昌守將'],
    ['ye','鄴城','wei',59,10,6,35,'heavy-cavalry',115,100,30,'河北守將'],
    ['hefei','合肥','wei',78,61,4,16,'heavy-spear',85,65,16,'合肥守將'],
    ['xiapi','下邳','wei',82,40,5,22,'heavy-infantry',95,75,20,'下邳守將'],
    ['jianye','建業','wu',89,86,6,32,'strong-archer',110,95,28,'建業守將'],
    ['wan','宛城','wei',43,42,1,2,'infantry',30,20,5,'宛城守將'],
    ['runan','汝南','wei',65,61,1,3,'archer',32,25,5,'汝南守將'],
    ['chenliu','陳留','wei',56,33,2,5,'infantry',43,32,7,'陳留守將'],
    ['puyang','濮陽','wei',66,24,2,6,'cavalry',45,35,7,'濮陽守將'],
    ['beihai','北海','wei',91,22,3,11,'archer',58,45,11,'北海守將'],
    ['nanpi','南皮','wei',76,9,3,12,'cavalry',58,48,12,'南皮守將'],
    ['shangyong','上庸','shu',32,56,2,7,'spear',45,32,8,'上庸守將'],
    ['wudu','武都','shu',9,27,2,7,'infantry',44,30,8,'武都守將'],
    ['zitong','梓潼','shu',12,62,2,5,'spear',42,31,7,'梓潼守將'],
    ['jiangxia','江夏','wu',61,79,2,6,'archer',47,34,8,'江夏守將'],
    ['lujiang','廬江','wu',75,78,2,7,'spear',49,36,9,'廬江守將'],
    ['wujun','吳郡','wu',93,64,3,12,'archer',62,50,12,'吳郡守將']
  ].map(([id,name,faction,x,y,level,recommendedLevel,troopType,grain,silver,manuals,defender])=>[id,Object.freeze({kind:"city",art:id,id,name,faction,x,y,level,recommendedLevel,troopType,production:Object.freeze({grain,silver,manuals}),defender})]));

  const directRoads=[
    ['xinye','xiangyang'],['xinye','xuchang'],['xiangyang','jiangling'],['xiangyang','hanzhong'],
    ['jiangling','chengdu'],['jiangling','hefei'],['jiangling','jianye'],
    ['hanzhong','chengdu'],['hanzhong','changan'],['changan','luoyang'],['luoyang','xuchang'],
    ['luoyang','ye'],['xuchang','ye'],['xuchang','hefei'],['hefei','xiapi'],['hefei','jianye'],['xiapi','ye'],
    ['xinye','wan'],['wan','luoyang'],['wan','xuchang'],['xinye','runan'],['runan','xuchang'],['runan','hefei'],
    ['chenliu','xuchang'],['chenliu','luoyang'],['chenliu','puyang'],['puyang','ye'],['puyang','nanpi'],
    ['nanpi','ye'],['nanpi','beihai'],['beihai','xiapi'],['puyang','xiapi'],
    ['shangyong','hanzhong'],['shangyong','xiangyang'],['shangyong','wan'],
    ['wudu','changan'],['wudu','hanzhong'],['zitong','hanzhong'],['zitong','chengdu'],
    ['jiangxia','xiangyang'],['jiangxia','jiangling'],['jiangxia','runan'],['jiangxia','lujiang'],
    ['lujiang','hefei'],['lujiang','jianye'],['wujun','jianye'],['wujun','xiapi']
  ];
  const kinds=Object.freeze({city:'城池',pass:'關隘',fort:'城寨',port:'港口',ferry:'渡口'});
  const routes=[
    ['xiangyang','jiangling','changban','長坂寨','fort',40,79],
    ['xiangyang','hanzhong','yangping','陽平關','pass',28,66],
    ['jiangling','chengdu','yiling','夷陵關','pass',28,86],
    ['jiangling','hefei','chibi','赤壁港','port',57,68],
    ['jiangling','jianye','wulin','烏林渡','ferry',68,94],
    ['hanzhong','chengdu','jianmen','劍門關','pass',21,71],
    ['hanzhong','changan','xiegu','斜谷關','pass',24,33],
    ['changan','luoyang','tong','潼關','pass',35,20],
    ['luoyang','xuchang','hulao','虎牢關','pass',51,39],
    ['luoyang','ye','mengjin','孟津渡','ferry',49,14],
    ['xuchang','hefei','shouchun','壽春寨','fort',73,51],
    ['hefei','xiapi','huai','淮津渡','ferry',85,51],
    ['hefei','jianye','ruxu','濡須口','port',84,72],
    ['xiapi','ye','guandu','官渡','ferry',78,27],
    ['wan','luoyang','yique','伊闕關','pass',43,33],
    ['wan','xuchang','kunyang','昆陽寨','fort',51,48],
    ['chenliu','luoyang','sishui','汜水關','pass',51,26],
    ['puyang','nanpi','baima','白馬津','ferry',76,17],
    ['nanpi','ye','julu','鉅鹿寨','fort',67,7],
    ['nanpi','beihai','pingyuan','平原寨','fort',86,12],
    ['beihai','xiapi','langya','琅琊港','port',92,32],
    ['puyang','xiapi','dingtao','定陶寨','fort',74,41],
    ['shangyong','hanzhong','wugu','武侯寨','fort',30,45],
    ['shangyong','wan','wuguan','武關','pass',37,49],
    ['wudu','changan','sanguan','散關','pass',17,21],
    ['wudu','hanzhong','jieting','街亭寨','fort',13,37],
    ['zitong','hanzhong','jiameng','葭萌關','pass',15,51],
    ['zitong','chengdu','mianguan','綿竹關','pass',10,73],
    ['jiangxia','xiangyang','hanshui','漢津渡','ferry',46,72],
    ['jiangxia','jiangling','xiakou','夏口港','port',54,86],
    ['jiangxia','runan','miankou','沔口港','port',65,70],
    ['jiangxia','lujiang','xunyang','尋陽港','port',68,82],
    ['lujiang','hefei','sanhe','三河渡','ferry',74,70],
    ['lujiang','jianye','niuzhu','牛渚渡','ferry',81,82],
    ['wujun','jianye','jingkou','京口港','port',94,76],
    ['wujun','xiapi','guangling','廣陵港','port',94,48],
  ];
  const sites={};
  for(const [a,b,id,name,kind,x,y] of routes){
    const left=towns[a],right=towns[b];
    const base=left.recommendedLevel<right.recommendedLevel?right:left;
    const level=Math.ceil((left.level+right.level)/2);
    const recommendedLevel=Math.round((left.recommendedLevel+right.recommendedLevel)/2);
    const troopType={pass:'spear',fort:'infantry',port:'archer',ferry:'archer'}[kind];
    const production=Object.freeze({grain:10+level*4,silver:8+level*3,manuals:level});
    sites[id]=Object.freeze({id,name,kind,x,y,art:base.id,level,recommendedLevel,production,
      faction:base.faction,troopType,defender:name+'守將'});
  }
  const cities=Object.freeze({...towns,...sites});
  const ids=Object.keys(cities);
  const links=Object.freeze(directRoads.flatMap(([a,b])=>{
    const route=routes.find(([from,to])=>a===from&&b===to);
    return route?[[a,route[2]],[route[2],b]]:[[a,b]];
  }).map(Object.freeze));
  const adjacency=new Map(ids.map(id=>[id,[]]));
  for(const [a,b] of links){
    adjacency.get(a).push(b);
    adjacency.get(b).push(a);
  }
  const neighbors=id=>adjacency.get(id)?.slice()??[];
  const known=id=>Object.hasOwn(cities,id);
  const safe=(v,d=0)=>Number.isSafeInteger(v)&&v>=0?v:d;
  const localBuildings=Object.freeze({farm:Object.freeze({name:'屯田',resource:'grain',baseGrain:100,baseSilver:80}),market:Object.freeze({name:'商坊',resource:'silver',baseGrain:80,baseSilver:100}),academy:Object.freeze({name:'書院',resource:'manuals',baseGrain:100,baseSilver:120}),wall:Object.freeze({name:'城防',baseGrain:160,baseSilver:180}),barracks:Object.freeze({name:'領地兵營',baseGrain:180,baseSilver:150})});
  const localMax=10,raidWarning=300000,raidInterval=1800000,raidFirst=600000,disruptionTime=1800000;
  const localInitial=()=>({levels:{farm:1,market:1,academy:1,wall:1,barracks:1},job:null,disruptedUntil:0,army:{},guards:[],autoRefill:false,refill:{},guardPower:0});
  const seasonMs=5*60000;
  const factions={
    wei:{name:'曹操',general:'夏侯惇',color:'#91bfff',attack:8},
    shu:{name:'劉備',general:'關羽',color:'#9add9c',attack:6},
    wu:{name:'孫權',general:'周瑜',color:'#ffab87',attack:7},
    yuan:{name:'袁紹',general:'顏良',color:'#d6adff',attack:9}
  };
  const rulers=Object.keys(factions);
  function restoreWar(raw,now,owned){
    const war={at:Math.min(now,safe(raw?.at,now)),seed:safe(raw?.seed,now)>>>0,owners:{},forces:{},reports:[]};
    for(const id of ids){
      if(owned.includes(id))continue;
      const original=['ye','nanpi','beihai','pingyuan','julu','baima','guandu'].includes(id)?'yuan':cities[id].faction;
      war.owners[id]=rulers.includes(raw?.owners?.[id])?raw.owners[id]:original;
    }
    for(const key of rulers){
      const f=raw?.forces?.[key];
      war.forces[key]={grain:Math.min(999,safe(f?.grain,150)),troops:Math.min(1000,safe(f?.troops,500))};
    }
    if(Array.isArray(raw?.reports))war.reports=raw.reports.slice(-12).filter(r=>
      r&&typeof r.from==='string'&&known(r.from)&&neighbors(r.from).includes(r.to)&&rulers.includes(r.attacker)&&
      rulers.includes(r.defender)&&typeof r.won==='boolean'&&r.at<=war.at&&Number.isSafeInteger(r.at)&&r.at>=0);
    return war;
  }
  function weakened(state,id,now=Date.now()){
    return !state.owned.includes(id)&&state.war.reports.some(r=>r.to===id&&r.at+seasonMs>now);
  }
  function advanceWar(state,now=Date.now()){
    const war=state.war;
    if(now<war.at+seasonMs)return false;
    // Skip excess offline turns while preserving the original tick boundary.
    const turns=Math.floor((now-war.at)/seasonMs);
    war.at+=Math.max(0,turns-maxHours*hour/seasonMs)*seasonMs;
    const random=()=>((war.seed=(Math.imul(war.seed,1664525)+1013904223)>>>0)/4294967296);
    const blocked=new Set([...state.owned,state.active?.id,state.march?.id,state.raid?.from]);
    while(war.at+seasonMs<=now){
      war.at+=seasonMs;
      const options=[];
      for(const key of rulers){
        const land=ids.filter(id=>!state.owned.includes(id)&&war.owners[id]===key);
        if(!land.length)continue;
        const f=war.forces[key];
        f.grain=Math.min(999,f.grain+25+land.length*6);
        const recruits=Math.min(1000-f.troops,60+land.length*5,f.grain);
        f.troops+=recruits;
        f.grain-=Math.ceil(recruits/3);
        if(f.grain<55||f.troops<250)continue;
        const routes=[];
        for(const from of land){
          if(blocked.has(from))continue;
          for(const to of neighbors(from)){
            if(!blocked.has(to)&&war.owners[to]!==key)routes.push({from,to,attacker:key,defender:war.owners[to]});
          }
        }
        // Choose a front based on local support, garrison strength and faction priorities.
        let best=null,score=-Infinity;
        for(const route of routes){
          const target=cities[route.to];
          const support=neighbors(route.to).filter(n=>war.owners[n]===key).length;
          const priority=key==='wei'?target.production.grain/35:
            key==='shu'?support*2:key==='wu'?target.production.silver/25:
            (1000-war.forces[route.defender].troops)/180;
          const value=random()*9+priority+support-target.level*.55;
          if(value>score){best=route;score=value;}
        }
        if(best)options.push(best);
      }
      if(!options.length)continue;
      const battle=options[Math.floor(random()*options.length)];
      const {attacker,defender,to}=battle,a=war.forces[attacker],d=war.forces[defender];
      const odds=Math.max(.15,Math.min(.85,.5+(a.troops-d.troops)/2000+(factions[attacker].attack-cities[to].level*2)/100));
      const won=random()<odds;
      a.grain-=55;
      a.troops-=won?90:160;
      d.troops=Math.max(0,d.troops-(won?150:75));
      if(won)war.owners[to]=attacker;
      war.reports.push({...battle,won,at:war.at});
      if(war.reports.length>12)war.reports.shift();
    }
    return true;
  }
  const initial=(now=Date.now())=>({mapVersion:2,war:restoreWar(null,now,[home]),owned:[home],capital:home,garrisons:{},territories:{[home]:localInitial()},governors:{},royalFiefs:{},transfers:[],raid:null,nextRaidAt:0,lastRaid:null,raidReports:[],pending:{grain:0,silver:0,manuals:0},lastAt:now,serial:0,active:null,march:null,productionBonus:0,techProduction:{grain:0,silver:0,manuals:0}});
  function governorStats(hero,soldiers=0){
    const v=hero?.stats??{},command=safe(v.command),intelligence=safe(v.intelligence);
    return {production:25+Math.min(25,Math.floor((command+intelligence)/10)),defense:Math.floor(command*1.2+intelligence*.3+Math.max(0,safe(soldiers))*.65)};
  }
  function governorBonus(state,id){return state.garrisons[id]?(id===state.capital?25:state.governors?.[id]?.production??25):0;}
  function territoryRates(state,id,ignoreDisruption=false){
    const c=cities[id],local=state.territories?.[id]??localInitial();if(!c)return {grain:0,silver:0,manuals:0};
    const disrupted=!ignoreDisruption&&local.disruptedUntil>state.lastAt;
    return Object.fromEntries(Object.entries({grain:'farm',silver:'market',manuals:'academy'}).map(([key,b])=>[key,Math.floor(c.production[key]*(1+(local.levels[b]-1)*.15)*(1+governorBonus(state,id)/100)*(1+((state.productionBonus??0)+(state.techProduction?.[key]??0))/100)*(1+(id===state.capital?0:state.royalFiefs?.[id]??0)/100)*(disrupted?.5:1)+1e-8)]));
  }
  function rates(state){const r={grain:0,silver:0,manuals:0};for(const id of state.owned){const local=territoryRates(state,id);for(const k of Object.keys(r))r[k]+=local[k];}return r;}
  function frontier(state){return state.owned.filter(id=>id!==state.capital&&neighbors(id).some(n=>!state.owned.includes(n)));}
  const baseCapacity=[0,500,1000,2000,4000,8000,15000],guardLimits=[0,1,1,2,3,4,5];
  const guardLimit=id=>guardLimits[cities[id]?.level]??0;
  const garrisonCapacity=(state,id)=>Math.floor((baseCapacity[cities[id]?.level]??0)*(1+.1*((state.territories[id]?.levels.barracks??1)-1)));
  const garrisonCount=(state,id)=>Object.values(state.territories[id]?.army??{}).reduce((a,b)=>a+b,0);
  const incoming=(state,id)=>(state.transfers??[]).filter(t=>t.to===id).reduce((a,t)=>a+t.count,0);
  const freeSpace=(state,id)=>Math.max(0,garrisonCapacity(state,id)-garrisonCount(state,id)-incoming(state,id));
  const stationed=(state,who)=>Object.values(state.garrisons).includes(who)||Object.values(state.territories).some(l=>l.guards?.includes(who));
  const validUnit=type=>Object.hasOwn(troops.types,type);
  function adjustGarrison(state,army,city,id,type,amount,now=Date.now()){
    if(!state.owned.includes(id)||!validUnit(type)||!Number.isSafeInteger(amount)||!amount)return false;
    accrue(state,now);const l=state.territories[id],count=l.army[type]??0;
    if(amount>0&&(amount>freeSpace(state,id)||amount>army.reserve[type]))return false;
    if(amount<0&&(-amount>count||troops.total(army)-amount>troops.campCapacity(city.levels.barracks)))return false;
    l.army[type]=count+amount;army.reserve[type]-=amount;delete l.refill[type];return true;
  }
  function setGuard(state,id,who,heroes,lineup,now=Date.now()){
    if(!state.owned.includes(id)||!heroes.some(h=>h.id===who))return false;
    const l=state.territories[id],index=l.guards.indexOf(who);
    if(index<0&&(l.guards.length>=guardLimit(id)||lineup.includes(who)||stationed(state,who)))return false;
    accrue(state,now);if(index>=0)l.guards.splice(index,1);else l.guards.push(who);
    syncGuardPower(state,heroes);return true;
  }
  function syncGuardPower(state,heroes){
    let changed=false;for(const l of Object.values(state.territories)){const power=(l.guards??[]).reduce((sum,id)=>sum+governorStats(heroes.find(h=>h.id===id)).defense,0);if(l.guardPower!==power){l.guardPower=power;changed=true;}}return changed;
  }
  function ownedRoute(state,from,to){
    if(from===to||!state.owned.includes(from)||!state.owned.includes(to))return null;
    const q=[[from]],seen=new Set([from]);for(const route of q)for(const next of neighbors(route.at(-1))){if(seen.has(next)||!state.owned.includes(next))continue;const path=[...route,next];if(next===to)return path;seen.add(next);q.push(path);}return null;
  }
  function transferQuote(state,from,to,type,count,speed=0){
    const route=ownedRoute(state,from,to);if(!route||!validUnit(type)||!Number.isSafeInteger(count)||count<=0)return null;
    const distance=route.slice(1).reduce((n,id,i)=>n+Math.hypot(cities[id].x-cities[route[i]].x,cities[id].y-cities[route[i]].y)+20,0);
    return {allowed:count<=(state.territories[from].army[type]??0)&&count<=freeSpace(state,to),duration:Math.ceil(distance*1000/(1+speed/100)),route};
  }
  function transfer(state,from,to,type,count,now=Date.now(),speed=0){accrue(state,now);const q=transferQuote(state,from,to,type,count,speed);if(!q?.allowed)return false;state.territories[from].army[type]-=count;delete state.territories[from].refill[type];state.transfers.push({from,to,type,count,finishAt:now+q.duration});return true;}
  function toggleRefill(state,id,value,now=Date.now()){if(!state.owned.includes(id))return false;accrue(state,now);const l=state.territories[id];l.autoRefill=Boolean(value);if(!value)l.refill={};return true;}
  function refillGarrisons(state,army){let changed=false;for(const id of state.owned){const l=state.territories[id];if(!l.autoRefill)continue;for(const type of Object.keys(l.refill)){const n=Math.min(l.refill[type],army.reserve[type]??0,freeSpace(state,id));if(n>0){l.army[type]=(l.army[type]??0)+n;army.reserve[type]-=n;l.refill[type]-=n;changed=true;}if(!l.refill[type])delete l.refill[type];}}return changed;}
  function raidLoss(state,id,won){const l=state.territories[id];let total=0;for(const type of Object.keys(l.army)){const n=Math.ceil(l.army[type]*(won?.05:.20));if(!n)continue;l.army[type]-=n;total+=n;if(l.autoRefill)l.refill[type]=(l.refill[type]??0)+n;}return total;}
  function defense(state,id){const l=state.territories[id];const army=Object.entries(l?.army??{}).reduce((sum,[type,n])=>sum+n*(.65+.2*((troops.types[type]?.rank??1)-1)),0);return 70+(l?.levels.wall??1)*45+(state.governors[id]?.defense??0)+(l?.guardPower??0)+Math.floor(army);}
  function candidate(state){
    return frontier(state).map(id=>{const from=neighbors(id).filter(n=>!state.owned.includes(n)).sort((a,b)=>cities[b].recommendedLevel-cities[a].recommendedLevel)[0];return {id,from,strength:80+cities[from].recommendedLevel*9};}).sort((a,b)=>(b.strength-defense(state,b.id))-(a.strength-defense(state,a.id))||a.id.localeCompare(b.id))[0]??null;
  }
  function schedule(state,now){if(!state.raid&&!state.nextRaidAt&&frontier(state).length)state.nextRaidAt=now+raidFirst;}
  function validateRaid(state,r){return r&&frontier(state).includes(r.id)&&neighbors(r.id).includes(r.from)&&!state.owned.includes(r.from)&&Number.isSafeInteger(r.finishAt)&&r.finishAt>=0;}
  function refreshThreat(state,now){
    if(state.raid&&!validateRaid(state,state.raid))state.raid=null;
    if(!frontier(state).length){state.nextRaidAt=0;state.raid=null;}
    else schedule(state,now);
  }
  function upgradeQuote(state,city,id,key){
    const local=state.territories[id],b=localBuildings[key];if(!state.owned.includes(id)||!local||!Object.hasOwn(localBuildings,key))return {allowed:false,reason:'invalid'};
    const level=local.levels[key],cost={grain:b.baseGrain*level,silver:b.baseSilver*level},duration=60000*level;
    const reason=level>=localMax?'max':local.job?'busy':city.grain<cost.grain||city.silver<cost.silver?'resources':null;
    return {allowed:!reason,reason,level,next:level+1,cost,duration};
  }
  function upgradeTerritory(state,city,id,key,now=Date.now()){settle(state,now);const q=upgradeQuote(state,city,id,key);if(!q.allowed)return false;city.grain-=q.cost.grain;city.silver-=q.cost.silver;state.territories[id].job={key,target:q.next,finishAt:now+q.duration};return true;}
  function accelerateTerritory(state,id,ms,now=Date.now()){settle(state,now);const job=state.territories[id]?.job;if(!job||!Number.isFinite(ms)||ms<=0)return false;job.finishAt=Math.max(now,job.finishAt-ms);settle(state,now);return true;}
  function syncGovernors(state,heroes,army,now=Date.now()){
    const next={};for(const [id,who] of Object.entries(state.garrisons)){const h=heroes.find(x=>x.id===who);if(h)next[id]=governorStats(h,army?.squads?.[who]?.count);}
    const guardsChanged=syncGuardPower(state,heroes);if(JSON.stringify(next)===JSON.stringify(state.governors))return guardsChanged;accrue(state,now);state.governors=next;return true;
  }
  function restore(raw,ownedGenerals=[],lineup=[],now=Date.now(),productionBonus=0,techProduction={grain:0,silver:0,manuals:0},army=null,royalFiefs=null,warNow=now){
    const s=initial(now);s.productionBonus=productionBonus;s.techProduction={...techProduction};if(!raw||typeof raw!=='object')return s;
    const requested=new Set((Array.isArray(raw.owned)?raw.owned:[]).filter(known));
    requested.add(home);
    const legacy=raw.mapVersion!==2;
    // Preserve roads connecting previously captured cities.
    if(legacy)for(const [a,b,id] of routes){
      if(requested.has(a)&&requested.has(b))requested.add(id);
    }
    let changed=true;
    while(changed){changed=false;for(const id of ids)if(requested.has(id)&&!s.owned.includes(id)&&neighbors(id).some(n=>s.owned.includes(n))){s.owned.push(id);changed=true;}}
    // Preserve canonical capture order when the saved graph is valid.
    s.owned=[home,...Array.from(requested).filter((id,i,a)=>id!==home&&s.owned.includes(id)&&a.indexOf(id)===i)];
    s.capital=s.owned.includes(raw.capital)&&cities[raw.capital].kind==="city"?raw.capital:home;if(royalFiefs)s.royalFiefs=royalFiefs(s);
    for(const id of s.owned){const rawLocal=raw.territories?.[id],local=localInitial();for(const k of Object.keys(local.levels))local.levels[k]=Math.max(1,Math.min(localMax,safe(rawLocal?.levels?.[k],1)));const j=rawLocal?.job;if(j&&Object.hasOwn(localBuildings,j.key)&&local.levels[j.key]<localMax&&j.target===local.levels[j.key]+1&&Number.isSafeInteger(j.finishAt)&&j.finishAt>=0)local.job={key:j.key,target:j.target,finishAt:j.finishAt};local.disruptedUntil=safe(rawLocal?.disruptedUntil);s.territories[id]=local;}
    const eligible=new Set(ownedGenerals.map(x=>typeof x==='string'?x:x.id)),used=new Set();
    for(const id of s.owned){
      const general=raw.garrisons?.[id];
      if(typeof general==='string'&&eligible.has(general)&&!lineup.includes(general)&&!used.has(general)){s.garrisons[id]=general;used.add(general);const h=ownedGenerals.find(x=>x.id===general);s.governors[id]=governorStats(h,army?.squads?.[general]?.count);}
    }
    for(const id of s.owned){const local=s.territories[id],rawLocal=raw.territories?.[id];let room=garrisonCapacity(s,id);for(const type of troops.unitIds){const n=Math.min(room,safe(rawLocal?.army?.[type]));if(n){local.army[type]=n;room-=n;}if(rawLocal?.autoRefill===true&&safe(rawLocal?.refill?.[type]))local.refill[type]=Math.min(garrisonCapacity(s,id),rawLocal.refill[type]);}local.autoRefill=rawLocal?.autoRefill===true;
      for(const who of Array.isArray(rawLocal?.guards)?rawLocal.guards:[]){if(local.guards.length>=guardLimit(id))break;if(eligible.has(who)&&!lineup.includes(who)&&!used.has(who)){local.guards.push(who);used.add(who);}}}
    syncGuardPower(s,ownedGenerals);
    for(const t of Array.isArray(raw.transfers)?raw.transfers:[]){if(!ownedRoute(s,t?.from,t?.to)||!validUnit(t.type)||!safe(t.count)||!safe(t.finishAt)||t.count>freeSpace(s,t.to))continue;s.transfers.push({from:t.from,to:t.to,type:t.type,count:t.count,finishAt:t.finishAt});}
    const capState={...s,capital:null,garrisons:Object.fromEntries(s.owned.map(id=>[id,true])),governors:Object.fromEntries(s.owned.map(id=>[id,{production:50}]))};const production={grain:0,silver:0,manuals:0};for(const id of s.owned){const r=territoryRates(capState,id,true);for(const k of Object.keys(production))production[k]+=r[k];}
    for(const key of Object.keys(s.pending))s.pending[key]=Math.min(production[key]*maxHours*hour,safe(raw.pending?.[key]));
    s.lastAt=safe(raw.lastAt,now);s.serial=safe(raw.serial);
    let m=raw.march;
    if(legacy&&m&&s.owned.includes(m.from)&&!s.owned.includes(m.id)){
      const route=routes.find(([a,b])=>(m.from===a&&m.id===b)||(m.from===b&&m.id===a));
      if(route)m={...m,id:route[2]};
    }
    if(m&&origins(s,m.id).includes(m.from)&&Number.isSafeInteger(m.finishAt)&&m.finishAt>=0)s.march={id:m.id,from:m.from,finishAt:m.finishAt};
    if(validateRaid(s,raw.raid))s.raid={id:raw.raid.id,from:raw.raid.from,strength:80+cities[raw.raid.from].recommendedLevel*9,finishAt:raw.raid.finishAt};
    s.nextRaidAt=s.raid?0:safe(raw.nextRaidAt);if(!s.nextRaidAt&&!s.raid&&frontier(s).length)s.nextRaidAt=now+raidFirst;
    if(raw.lastRaid&&known(raw.lastRaid.id)&&known(raw.lastRaid.from)&&Number.isSafeInteger(raw.lastRaid.at))s.lastRaid={id:raw.lastRaid.id,from:raw.lastRaid.from,at:raw.lastRaid.at,won:raw.lastRaid.won===true,defense:safe(raw.lastRaid.defense),strength:safe(raw.lastRaid.strength),loss:safe(raw.lastRaid.loss)};
    const reports=Array.isArray(raw.raidReports)?raw.raidReports:[];s.raidReports=reports.filter(r=>r&&known(r.id)&&known(r.from)&&safe(r.at)).slice(-20).map(r=>({id:r.id,from:r.from,at:r.at,won:r.won===true,defense:safe(r.defense),strength:safe(r.strength),loss:safe(r.loss)}));
    if(s.lastRaid&&!s.raidReports.some(r=>r.at===s.lastRaid.at&&r.id===s.lastRaid.id))s.raidReports.push(s.lastRaid);s.raidReports=s.raidReports.slice(-20);
    s.war=restoreWar(raw.war,warNow,s.owned);
    // In-progress combat is not resumable after reload; spent supply remains spent.
    return s;
  }
  function accrueRaw(state,now){
    const elapsed=Math.min(maxHours*hour,Math.max(0,now-state.lastAt)),production=rates(state);
    for(const key of Object.keys(state.pending))state.pending[key]+=Math.min(Math.max(0,production[key]*maxHours*hour-state.pending[key]),elapsed*production[key]);
    state.lastAt=Math.max(state.lastAt,now);return state;
  }
  function nextEvent(state){
    const times=[];for(const id of state.owned){const local=state.territories[id];if(local.job)times.push(local.job.finishAt);if(local.disruptedUntil)times.push(local.disruptedUntil);}
    for(const t of state.transfers??[])times.push(t.finishAt);if(state.raid)times.push(state.raid.finishAt);else if(state.nextRaidAt)times.push(state.nextRaidAt);return Math.min(Infinity,...times);
  }
  function accrue(state,now=Date.now()){
    for(let i=0;i<100;i++){const at=nextEvent(state);if(at>now)break;accrueRaw(state,at);
      for(const id of state.owned){const local=state.territories[id];if(local.job&&local.job.finishAt<=at){local.levels[local.job.key]=local.job.target;local.job=null;}if(local.disruptedUntil&&local.disruptedUntil<=at)local.disruptedUntil=0;}
      for(const t of state.transfers.filter(t=>t.finishAt<=at)){const l=state.territories[t.to];l.army[t.type]=(l.army[t.type]??0)+t.count;}state.transfers=state.transfers.filter(t=>t.finishAt>at);
      if(state.raid&&state.raid.finishAt<=at){const r=state.raid,score=defense(state,r.id),won=score>=r.strength;state.lastRaid={id:r.id,from:r.from,at:r.finishAt,won,defense:score,strength:r.strength,loss:raidLoss(state,r.id,won)};state.raidReports.push(state.lastRaid);state.raidReports=state.raidReports.slice(-20);if(!won){const local=state.territories[r.id];local.levels.wall=Math.max(1,local.levels.wall-1);local.disruptedUntil=r.finishAt+disruptionTime;if(local.job?.key==='wall')local.job.target=Math.min(localMax,local.levels.wall+1);}
        state.raid=null;state.nextRaidAt=frontier(state).length?Math.max(now,at)+raidInterval:0;
      }else if(!state.raid&&state.nextRaidAt&&state.nextRaidAt<=at){const c=candidate(state);state.nextRaidAt=0;if(c)state.raid={...c,finishAt:at+raidWarning};}
    }
    return accrueRaw(state,now);
  }
  function settle(state,now=Date.now()){if(nextEvent(state)>now)return false;accrue(state,now);return true;}
  function preview(state,now=Date.now()){
    const copy=JSON.parse(JSON.stringify(state));accrue(copy,now);
    return Object.fromEntries(Object.keys(copy.pending).map(k=>[k,Math.floor(copy.pending[k]/hour)]));
  }
  function collect(state,now=Date.now()){
    accrue(state,now);const earned=Object.fromEntries(Object.keys(state.pending).map(k=>[k,Math.floor(state.pending[k]/hour)]));
    for(const key of Object.keys(earned))state.pending[key]-=earned[key]*hour;return earned;
  }
  function origins(state,id){return !known(id)||state.owned.includes(id)?[]:neighbors(id).filter(n=>state.owned.includes(n));}
  function supply(from,to,reduction=0){
    const a=cities[from],b=cities[to];return a&&b?Math.ceil(Math.round(35+Math.hypot(a.x-b.x,a.y-b.y)*1.25+b.recommendedLevel*2)*(100-reduction)/100):0;
  }
  function quote(state,city,team,id,from,now=Date.now(),speed=0,costReduction=0) {
    if(!known(id)||!known(from))return null;
    const grain=supply(from,id,costReduction),soldiers=team.filter(m=>!m.trial).reduce((sum,m)=>sum+(m.troops?.count??0),0);
    const marching=state.march,matching=marching?.id===id&&marching?.from===from,ready=Boolean(matching&&marching.finishAt<=now);
    const reason=state.active?'active':marching&&!matching?'busy':matching&&!ready?'marching':state.owned.includes(id)?'owned':!origins(state,id).includes(from)?'route':!team.some(m=>!m.trial)?'general':!soldiers?'troops':!matching&&city.grain<grain?'grain':null;
    return {id,from,grain,soldiers,duration:Math.ceil((20+Math.round(Math.hypot(cities[from].x-cities[id].x,cities[from].y-cities[id].y)))*1000/(1+speed/100)),ready,reason,allowed:!reason};
  }
  function march(state,city,team,id,from,now=Date.now(),speed=0,costReduction=0){
    const q=quote(state,city,team,id,from,now,speed,costReduction);if(!q?.allowed||state.march)return false;
    city.grain-=q.grain;state.march={id,from,finishAt:now+q.duration};return true;
  }
  function accelerate(state,ms,now=Date.now()){
    if(!state.march||state.march.finishAt<=now||ms<=0)return false;
    state.march.finishAt=Math.max(now,state.march.finishAt-ms);return true;
  }
  function cancelMarch(state){if(!state.march)return false;state.march=null;return true;}
  const cityRanks=Object.freeze({1:'小城',2:'縣城',3:'郡城',4:'要塞',5:'大城',6:'重鎮'});
  function difficulty(id){
    const c=cities[id];if(!c)return null;
    const waves=c.level===6?4:c.level>=4?3:2;
    const bonus=[0,1.05,1.12,1.16,1.18,1.22,1.25][c.level];
    return {waves,name:c.kind==='city'?cityRanks[c.level]:kinds[c.kind],bonus};
  }
  function wave(c,index,total=difficulty(c.id).waves){
    const final=index===total-1,stage=final?1:index===0?0:.60;
    const hp=Math.round((95+60*stage+c.recommendedLevel*(9+5*stage))*difficulty(c.id).bonus);
    const damage=Math.round((21+c.recommendedLevel*1.7+7*stage)*difficulty(c.id).bonus);
    const name=final?c.defender:index===0?c.name+'前軍':index===1?c.name+'城防軍':c.name+'精銳軍';
    return {name,sigil:c.name.slice(0,1),hp,armor:Math.min(5,1+Math.floor(c.recommendedLevel/10)+(final?1:0)),extraHp:Math.round(hp*.12),interval:Math.max(1800,3000-c.recommendedLevel*20-(final?100:0)),
      pattern:['bell','sweep'],attacks:{bell:{name:'守軍突擊',damage,duration:2000},sweep:{name:'城防橫掃',damage:Math.round(damage*.72),duration:1200}},
      color:c.faction==='wei'?'#8faac9':c.faction==='shu'?'#98b68b':'#d8a477',troopType:c.troopType};
  }
  function encounter(id,from,token=null){
    const c=cities[id];if(!c||!known(from))return null;
    return {id,title:'攻城 · '+c.name,mode:'territory',from,token,level:c.recommendedLevel,cityLevel:c.level,waves:Array.from({length:difficulty(id).waves},(_,i)=>wave(c,i))};
  }
  function begin(state,city,team,id,from,now=Date.now()){
    const q=quote(state,city,team,id,from,now);if(!q?.allowed||!q.ready)return null;
    state.march=null;state.serial++;state.active={id,from,token:state.serial};
    const battle=encounter(id,from,state.serial);
    const tired=weakened(state,id,now);
    for(const wave of battle.waves){
      wave.color=factions[state.war.owners[id]].color;
      if(tired)wave.hp=Math.round(wave.hp*.85);
    }
    return battle;
  }
  function cancel(state,attempt){
    if(!state.active||state.active.token!==attempt?.token||state.active.id!==attempt?.id)return false;
    state.active=null;return true;
  }
  function finish(state,attempt,won,now=Date.now()){
    const active=state.active;
    if(!active||active.token!==attempt?.token||active.id!==attempt?.id||active.from!==attempt?.from)return null;
    state.active=null;
    if(!won)return {won:false,id:active.id};
    if(!origins(state,active.id).includes(active.from))return null;
    accrue(state,now);state.owned.push(active.id);delete state.war.owners[active.id];state.territories[active.id]=localInitial();refreshThreat(state,now);
    const c=cities[active.id],factor=difficulty(c.id).waves/2,reward={grain:Math.round((60+c.recommendedLevel*6)*factor),silver:Math.round((40+c.recommendedLevel*5)*factor),manuals:Math.round((25+c.recommendedLevel*4)*factor),tickets:2+Math.floor(c.recommendedLevel/10)+difficulty(c.id).waves-2};
    return {won:true,id:c.id,reward,unified:state.owned.length===ids.length};
  }
  function station(state,id,general,ownedGenerals,lineup,now=Date.now(),army=null){
    if(!state.owned.includes(id))return false;
    if(general!==null&&(!ownedGenerals.some(x=>(typeof x==='string'?x:x.id)===general)||lineup.includes(general)||Object.values(state.territories).some(l=>l.guards.includes(general))||Object.entries(state.garrisons).some(([city,g])=>city!==id&&g===general)))return false;
    if((state.garrisons[id]??null)===general)return false;
    accrue(state,now);if(general===null){delete state.garrisons[id];delete state.governors[id];}else{state.garrisons[id]=general;state.governors[id]=governorStats(ownedGenerals.find(x=>x.id===general),army?.squads?.[general]?.count);}
    // A lowered warehouse cap cannot confiscate accrued whole-resource stock.
    return true;
  }
  const relocationCost=Object.freeze({grain:500,silver:500});
  function relocationQuote(state,city,id){const reason=!known(id)||!state.owned.includes(id)?'unowned':cities[id].kind!=='city'?'site':id===state.capital?'same':state.active||state.march||state.raid?'busy':city.grain<relocationCost.grain||city.silver<relocationCost.silver?'resources':null;return {allowed:!reason,reason,cost:relocationCost};}
  function relocate(state,city,id,now=Date.now()){const q=relocationQuote(state,city,id);if(!q.allowed)return false;accrue(state,now);city.grain-=q.cost.grain;city.silver-=q.cost.silver;state.capital=id;refreshThreat(state,now);return true;}
  const api={kinds,advanceWar,factions,seasonMs,weakened,guardLimit,garrisonCapacity,garrisonCount,incoming,freeSpace,stationed,adjustGarrison,setGuard,transferQuote,transfer,toggleRefill,refillGarrisons,cityRanks,localBuildings,localMax,raidWarning,raidInterval,disruptionTime,territoryRates,governorBonus,defense,frontier,upgradeQuote,upgradeTerritory,accelerateTerritory,syncGovernors,settle,difficulty,relocationCost,relocationQuote,relocate,hour,maxHours,home,cities,ids,links,neighbors,initial,restore,rates,accrue,preview,collect,origins,supply,quote,march,accelerate,cancelMarch,encounter,begin,cancel,finish,station};
  if(typeof module==='object')module.exports=api;else root.SangoWorld=api;
})(globalThis);
