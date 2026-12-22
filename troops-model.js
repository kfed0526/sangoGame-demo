((root)=>{
  'use strict';
  const families=[
    ['infantry','盾','spear',1,'滿編時承傷額外 -15%',['步兵','重步兵','虎衛軍'],['infantry','heavy-infantry','tiger-guard']],
    ['spear','槍','cavalry',1,'滿編時傷害額外 +8%',['槍兵','重槍兵','白毦兵'],['spear','heavy-spear','white-ear']],
    ['cavalry','騎','archer',2,'滿編時物理傷害額外 +12%',['騎兵','重騎兵','精銳騎兵'],['cavalry','heavy-cavalry','tiger-leopard']],
    ['archer','弓','infantry',1,'滿編時傷害型特技額外 +12%',['弓兵','強弓兵','神射營'],['archer','strong-archer','divine-archer']]
  ];
  const ids=families.map(x=>x[0]);
  const normalTypes=Object.fromEntries(families.flatMap(([family,glyph,counters,silver,description,names,units])=>units.map((id,i)=>[id,Object.freeze({
    id,name:names[i],glyph,counters,silver,description,family,rank:i+1,tierLabel:"T"+(i+1),requires:[1,3,6][i],previous:units[i-1]??null,next:units[i+1]??null
  })])));
  const specialDefinitions=[
    ['imperial-guard','禁衛隊','infantry','luoyang','洛陽','滿編額外承傷 −12%',4,6],
    ['jianye-crossbow','連弩兵','archer','jianye','建業','滿編特技傷害額外 +15%',4,6],
    ['chengdu-tiger','猛虎騎','cavalry','chengdu','成都','滿編全傷害額外 +10%',4,7],
    ['xuchang-tiger-leopard','虎豹騎','cavalry','xuchang','許昌','滿編物理傷害額外 +15%',4,7],
    ['xiapi-spear','陷陣槍衛','spear','xiapi','下邳','滿編對騎兵傷害額外 +20%',4,6]
  ];
  const types=Object.freeze({...normalTypes,...Object.fromEntries(specialDefinitions.map(([id,name,family,city,cityName,description,grain,silver])=>[id,Object.freeze({...normalTypes[family],id,name,rank:4,tierLabel:"TS",requires:1,previous:normalTypes[normalTypes[family].next].next,next:null,specialCity:city,cityName,description,grain,silver})]))});
  const specialIds=Object.freeze(specialDefinitions.map(x=>x[0]));
  const unitIds=Object.keys(types),safe=(n,d=0)=>Number.isSafeInteger(n)&&n>=0?n:d;
  const known=id=>Object.hasOwn(types,id);
  const ranks=Object.freeze({S:1.2,A:1.1,B:1,C:.85});
  // Order: infantry, spear, cavalry, archer. Original balance choices.
  const aptitudes=Object.freeze(Object.fromEntries([
    ['liu-bei','A','A','B','B'],['guan-yu','A','A','S','B'],['zhang-fei','A','S','A','C'],
    ['zhao-yun','B','A','S','B'],['sun-ce','A','A','S','B'],['xiahou-dun','S','A','A','C'],
    ['huang-zhong','B','B','C','S'],['gan-ning','A','B','A','S'],['xu-chu','S','A','B','C'],
    ['zhuge-liang','B','A','C','S'],
    ["xu-huang","A","S","A","B"],
    ["yu-jin","S","A","B","B"],
    ["yue-jin","A","A","S","B"],
    ["cao-ren","S","A","B","C"],
    ["guan-ping","A","S","A","B"],
    ["ma-dai","B","A","S","B"],
    ["zhou-tai","S","A","B","C"],
    ["ling-tong","A","A","S","B"],
    ["huang-gai","S","A","B","A"],
    ["chen-gong","B","A","C","S"],
    ["cao-cao","S","A","S","A"],
    ["sima-yi","A","B","C","S"],
    ["zhang-liao","A","A","S","B"],
    ["dian-wei","S","S","B","C"],
    ["ma-chao","B","A","S","B"],
    ["pang-tong","B","A","C","S"],
    ["jiang-wei","A","S","A","S"],
    ["zhou-yu","A","A","B","S"],
    ["lu-xun","A","B","B","S"],
    ["sun-quan","S","A","B","A"],
    ["guo-jia","B","B","A","S"],
    ["taishi-ci","A","A","S","B"],
    ["wei-yan","A","A","B","B"],
    ["hua-xiong","A","A","C","C"],
    ["cao-hong","B","A","C","C"],
    ["li-dian","A","B","B","B"],
    ["liao-hua","B","A","C","C"],
    ["zhou-cang","A","B","C","C"],
    ["han-dang","B","B","A","C"],
    ["cheng-pu","A","B","B","B"],
    ["lu-bu","S","S","S","A"]
  ].map(([id,...grades])=>[id,Object.freeze(Object.fromEntries(ids.map((type,i)=>[type,grades[i]])))])));
  function aptitude(hero,type){return aptitudes[hero?.id??hero]?.[types[type]?.family]??'B';}
  function unlocked(type,barracks){return known(type)&&barracks>=types[type].requires;}
  const initial=()=>({reserve:Object.fromEntries(unitIds.map(id=>[id,types[id].rank===1?100:0])),squads:{}});
  const capacity=(hero,barracks=1,bonus=0)=>Math.max(1,Math.round((50+(hero.stats.command??0)*2+(hero.level??1)*5+(barracks-1)*20)*(1+(bonus+(hero.nobilityCapacity??0))/100)));
  const campCapacity=level=>2000+500*(level-1);
  const total=state=>Object.values(state.reserve).reduce((a,b)=>a+b,0)+Object.values(state.squads).reduce((a,b)=>a+b.count,0);
  function squad(state,hero,barracks,bonus=0){
    const saved=state.squads[hero.id];
    const type=saved?.type??'infantry';
    return {type,count:saved?.count??0,capacity:capacity(hero,barracks,bonus),aptitude:aptitude(hero,type)};
  }
  function restore(raw,heroes=[],barracks=1,bonus=0){
    const s=initial();if(!raw||typeof raw!=='object')return s;
    const limit=campCapacity(barracks);let remaining=limit;
    for(const id of unitIds){const count=Math.min(remaining,safe(raw.reserve?.[id],types[id].rank===1?100:0));
      if(unlocked(id,barracks))s.reserve[id]=count;else s.reserve[types[id].family]+=count;remaining-=count;}
    for(const hero of heroes){
      const saved=raw.squads?.[hero.id];
      if(!known(saved?.type)||!safe(saved?.count))continue;
      const count=Math.min(remaining,capacity(hero,barracks,bonus),saved.count);
      if(count)s.squads[hero.id]={type:unlocked(saved.type,barracks)?saved.type:types[saved.type].family,count};
      remaining-=count;
    }
    return s;
  }
  function recruitQuote(state,city,id,n,owned=[]){
    if(!known(id)||(types[id].rank!==1&&!types[id].specialCity)||!Number.isSafeInteger(n)||n<=0||n>1000)return null;
    const t=types[id],grain=n*(t.grain??1),silver=n*t.silver;
    const reason=t.specialCity&&!owned.includes(t.specialCity)?'city':total(state)+n>campCapacity(city.levels.barracks)?'capacity':city.grain<grain||city.silver<silver?'resources':null;
    return {grain,silver,allowed:!reason,reason};
  }
  function recruit(state,city,id,n,owned=[]){
    const quote=recruitQuote(state,city,id,n,owned);if(!quote?.allowed)return false;
    city.grain-=quote.grain;city.silver-=quote.silver;state.reserve[id]+=n;return true;
  }
  function trainingQuote(state,city,id,n,owned=[]){
    if(!known(id)||!types[id].previous||!Number.isSafeInteger(n)||n<=0||n>1000)return null;
    const t=types[id],grain=n*(t.rank===2?2:t.rank===3?3:2),silver=n*(t.rank===2?2:t.rank===3?4:t.silver-3);
    const reason=t.specialCity&&!owned.includes(t.specialCity)?'city':!unlocked(id,city.levels.barracks)?'barracks':state.reserve[t.previous]<n?'soldiers':city.grain<grain||city.silver<silver?'resources':null;
    return {grain,silver,previous:t.previous,allowed:!reason,reason};
  }
  function trainingMax(state,city,id,owned=[]){
    const q=trainingQuote(state,city,id,1,owned);if(!q?.allowed)return 0;
    return Math.min(1000,state.reserve[q.previous],Math.floor(city.grain/q.grain),Math.floor(city.silver/q.silver));
  }
  function train(state,city,id,n,owned=[]){
    const q=trainingQuote(state,city,id,n,owned);if(!q?.allowed)return false;
    city.grain-=q.grain;city.silver-=q.silver;state.reserve[q.previous]-=n;state.reserve[id]+=n;return true;
  }
  function available(state,hero,type,barracks,bonus=0){
    if(!unlocked(type,barracks))return 0;
    const old=state.squads[hero.id];
    return Math.min(capacity(hero,barracks,bonus),state.reserve[type]+(old?.type===type?old.count:0));
  }
  function assign(state,hero,type,n,barracks,bonus=0){
    if(!hero||!unlocked(type,barracks)||!Number.isSafeInteger(n)||n<0||n>available(state,hero,type,barracks,bonus))return false;
    const old=state.squads[hero.id];
    if(old)state.reserve[old.type]+=old.count;
    if(n){state.reserve[type]-=n;state.squads[hero.id]={type,count:n};}else delete state.squads[hero.id];
    return true;
  }
  function lose(state,id,type,amount){
    const s=state.squads[id];if(!s||s.type!==type||!Number.isSafeInteger(amount)||amount<=0)return 0;
    const actual=Math.min(s.count,amount);s.count-=actual;if(!s.count)delete state.squads[id];return actual;
  }
  function fill(t,initial=false){
    if(!t||!known(t.type)||!t.capacity)return 0;
    return Math.max(0,Math.min(1,(initial?(t.initialCount??t.count):t.count)/t.capacity));
  }
  function aptitudeFactor(t){return ranks[t?.aptitude]??1;}
  function hpFactor(t){const rank=types[t?.type]?.rank??1;return 1+(.30+.10*(rank-1))*fill(t,true)*aptitudeFactor(t);}
  function matchup(type,enemy){
    if(!known(type)||!known(enemy))return 0;
    return types[type].counters===types[enemy].family?1:types[enemy].counters===types[type].family?-1:0;
  }
  function damageFactor(t,enemy,{strategy=false,special=false}={}){
    const f=fill(t);if(!f)return 1;
    const unit=types[t.type];
    let extra=.30+.10*(unit.rank-1);
    if(unit.family==='spear')extra+=.08;
    if(unit.family==='cavalry'&&!strategy)extra+=.12;
    if(unit.family==='archer'&&special)extra+=.12;
    const m=matchup(t.type,enemy);
    const elite=t.type==='jianye-crossbow'&&special?.15:t.type==='chengdu-tiger'?.10:t.type==='xuchang-tiger-leopard'&&!strategy?.15:t.type==='xiapi-spear'&&types[enemy]?.family==='cavalry'?.20:0;
    return (1+extra*f*aptitudeFactor(t))*(1+(m===1?.20:m===-1?-.15:0)*f)*(1+elite*f);
  }
  function takenFactor(t,enemy){
    const f=fill(t);if(!f)return 1;
    const m=matchup(t.type,enemy);
    const unit=types[t.type],reduction=(unit.family==='infantry'?.15:0)+.04*(unit.rank-1);
    return (1-reduction*f*aptitudeFactor(t))*(1+(m===1?-.15:m===-1?.20:0)*f)*(1-(t.type==='imperial-guard'?.12:0)*f);
  }
  function casualties(t,loss,maxHp){
    if(!t?.count||loss<=0||maxHp<=0)return 0;
    return Math.min(t.count,Math.ceil((t.initialCount??t.count)*loss/maxHp*.5));
  }
  function enemyType(chapter,index=0){
    const wave=chapter?.waves?.[index];
    if(known(wave?.troopType))return wave.troopType;
    if(!wave)return 'infantry';
    const seed=Array.from(wave.name??'').reduce((sum,c)=>sum+c.codePointAt(0),0);
    return ids[(seed+index)%ids.length];
  }
  const api={types,ids,unitIds,specialIds,ranks,aptitudes,aptitude,unlocked,trainingQuote,trainingMax,train,initial,restore,capacity,campCapacity,total,squad,recruitQuote,recruit,available,assign,lose,fill,hpFactor,matchup,damageFactor,takenFactor,casualties,enemyType};
  if(typeof module==='object')module.exports=api;else root.SangoTroops=api;
})(globalThis);
