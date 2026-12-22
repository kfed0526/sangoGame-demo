((root)=>{
  'use strict';
  const hour=3600000,maxHours=8,maxLevel=20;
  const buildings=Object.freeze(Object.fromEntries([
    ['hall','主城','城','解鎖其他建築等級上限。'],
    ['farm','農田','糧','每小時生產糧草。'],
    ['treasury','金庫','銀','每小時生產銀兩。'],
    ['smith','鐵匠鋪','鍛','打造套裝裝備及取得精煉寶石。'],
    ['academy','軍機處','策','每小時生產武將兵書。'],
    ['barracks','兵營','軍','強化出戰武將的生命與傷害。'],
    ['tavern','酒館','酒','每日提供免費召喚次數。']
  ].map(([id,name,glyph,description])=>[id,Object.freeze({id,name,glyph,description})])));
  const ids=Object.keys(buildings),resources=['grain','silver','manuals'];
  const time=now=>Number.isSafeInteger(now)&&now>=0?now:Date.now();
  const safe=(v,f=0)=>Number.isSafeInteger(v)&&v>=0?v:f;
  const date=now=>new Date(time(now)+8*hour).toISOString().slice(0,10);
  function initial(now=Date.now()){
    return {levels:Object.fromEntries(ids.map(id=>[id,1])),grain:600,silver:500,
      pending:{grain:0,silver:0,manuals:0},lastAt:time(now),constructions:[],productionBonus:0,techProduction:{grain:0,silver:0,manuals:0},tavern:{date:'',used:0}};
  }
  function rates(city){const factor=k=>1+((city.productionBonus??0)+(city.techProduction?.[k]??0))/100;return {grain:Math.floor(120*city.levels.farm*factor('grain')+1e-8),silver:Math.floor(90*city.levels.treasury*factor('silver')+1e-8),manuals:Math.floor(30*city.levels.academy*factor('manuals')+1e-8)};}
  function capacity(city,key){return rates(city)[key]*maxHours*hour;}
  function restore(raw,now=Date.now(),productionBonus=0,techProduction={grain:0,silver:0,manuals:0}){
    const city=initial(now);city.productionBonus=productionBonus;city.techProduction={...techProduction};if(!raw||typeof raw!=='object')return city;
    city.levels.hall=Math.max(1,Math.min(maxLevel,safe(raw.levels?.hall,1)));
    for(const id of ids.filter(id=>id!=='hall'))city.levels[id]=Math.max(1,Math.min(city.levels.hall,safe(raw.levels?.[id],1)));
    city.grain=safe(raw.grain,city.grain);city.silver=safe(raw.silver,city.silver);
    for(const key of resources)city.pending[key]=Math.min(capacity(city,key),safe(raw.pending?.[key]));
    city.lastAt=safe(raw.lastAt,city.lastAt);
    if(typeof raw.tavern?.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.tavern.date)){
      city.tavern={date:raw.tavern.date,used:Math.min(tavernLimit(city),safe(raw.tavern.used))};
    }
    const jobs=Array.isArray(raw.constructions)?raw.constructions:[raw.construction];
    for(const job of jobs){if(city.constructions.length>=4)break;if(job&&ids.includes(job.id)&&!city.constructions.some(j=>j.id===job.id)&&job.target===city.levels[job.id]+1&&job.target<=maxLevel&&(job.id==='hall'||job.target<=city.levels.hall)&&Number.isSafeInteger(job.finishAt)&&job.finishAt>=0)city.constructions.push({id:job.id,target:job.target,finishAt:job.finishAt});}
    settle(city,now);return city;
  }
  function accrue(city,now=Date.now()){
    settle(city,now);return accrueRaw(city,now);
  }
  function accrueRaw(city,now){
    const current=time(now),elapsed=Math.min(maxHours*hour,Math.max(0,current-city.lastAt)),production=rates(city);
    for(const key of resources)city.pending[key]=Math.min(capacity(city,key),city.pending[key]+elapsed*production[key]);
    city.lastAt=Math.max(city.lastAt,current);return city;
  }
  function settle(city,now=Date.now()){
    const finished=city.constructions.filter(j=>j.finishAt<=now).sort((a,b)=>a.finishAt-b.finishAt);if(!finished.length)return false;
    for(const job of finished){accrueRaw(city,job.finishAt);city.levels[job.id]=job.target;}
    city.constructions=city.constructions.filter(j=>j.finishAt>now);return true;
  }
  function accelerate(city,ms,now=Date.now(),id){
    settle(city,now);const job=id?city.constructions.find(j=>j.id===id):city.constructions[0];if(!job||ms<=0)return false;
    job.finishAt=Math.max(now,job.finishAt-ms);settle(city,now);return true;
  }
  function preview(city,now=Date.now()){
    const copy={...city,levels:{...city.levels},pending:{...city.pending},tavern:{...city.tavern},constructions:city.constructions.map(j=>({...j}))};
    accrue(copy,now);return Object.fromEntries(resources.map(key=>[key,Math.floor(copy.pending[key]/hour)]));
  }
  function collect(city,now=Date.now()){
    accrue(city,now);
    const earned=Object.fromEntries(resources.map(key=>[key,Math.floor(city.pending[key]/hour)]));
    for(const key of resources)city.pending[key]-=earned[key]*hour;
    city.grain+=earned.grain;city.silver+=earned.silver;return earned;
  }
  function upgradeQuote(city,id,now=Date.now(),limit=city.queueLimit??1,reduction=city.buildReduction??0,costReduction=city.buildCostReduction??0){
    settle(city,now);
    if(!Object.hasOwn(buildings,id))return null;
    const level=city.levels[id],next=level+1,cap=id==='hall'?maxLevel:city.levels.hall;
    const cost={grain:Math.ceil((id==='hall'?240:120)*level*(100-costReduction)/100),silver:Math.ceil((id==='hall'?180:90)*level*(100-costReduction)/100)};
    const reason=city.constructions.some(j=>j.id===id)?'busy':city.constructions.length>=Math.min(4,limit)?'queue':level>=maxLevel?'max':level>=cap?'hall':city.grain<cost.grain||city.silver<cost.silver?'resources':null;
    return {id,level,next,cap,cost,duration:Math.ceil((id==='hall'?60000:30000)*level*(1-Math.min(80,Math.max(0,reduction))/100)),reason,allowed:!reason};
  }
  function upgrade(city,id,now=Date.now(),limit=1,reduction=0,costReduction=0){
    const q=upgradeQuote(city,id,now,limit,reduction,costReduction);if(!q?.allowed)return false;
    accrue(city,now);city.grain-=q.cost.grain;city.silver-=q.cost.silver;city.constructions.push({id,target:q.next,finishAt:now+q.duration});return true;
  }
  const tavernLimit=city=>1+Math.floor((city.levels.tavern-1)/3);
  function tavernQuote(city,now=Date.now()){
    const today=date(now),prior=city.tavern,dateKey=prior.date>=today?prior.date:today;
    const used=prior.date===dateKey?prior.used:0,limit=tavernLimit(city);
    return {date:dateKey,used,limit,remaining:Math.max(0,limit-used)};
  }
  function useTavern(city,now=Date.now()){
    const q=tavernQuote(city,now);if(!q.remaining)return false;
    city.tavern={date:q.date,used:q.used+1};return true;
  }
  function craftQuote(city){
    const level=city.levels.smith,grain=100+25*(level-1),silver=200+40*(level-1);
    return {level,grain,silver,allowed:city.grain>=grain&&city.silver>=silver};
  }
  function spendCraft(city){
    const q=craftQuote(city);if(!q.allowed)return false;
    city.grain-=q.grain;city.silver-=q.silver;return true;
  }
  function barracksBonus(city){
    const amount=Math.max(0,(city?.levels.barracks??1)-1);
    return {hp:amount*.02,damage:amount*.01};
  }
  const api={hour,maxHours,maxLevel,buildings,ids,initial,restore,rates,capacity,accrue,settle,accelerate,preview,collect,upgradeQuote,upgrade,tavernQuote,useTavern,craftQuote,spendCraft,barracksBonus};
  if(typeof module==='object')module.exports=api;else root.SangoCity=api;
})(globalThis);
