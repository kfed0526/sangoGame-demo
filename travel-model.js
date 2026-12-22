((root)=>{
  'use strict';
  const regions=Object.freeze({
    mountain:Object.freeze({name:'終南山',duration:300000,grain:100,chance:15,immortal:'nanhua',reward:{grain:80,silver:100,manuals:15}}),
    river:Object.freeze({name:'江南水鄉',duration:600000,grain:180,chance:25,immortal:'yuji',reward:{grain:140,silver:180,manuals:25}}),
    clouds:Object.freeze({name:'蜀中仙境',duration:900000,grain:260,chance:35,immortal:'zuoci',reward:{grain:200,silver:260,manuals:40}})
  });
  const immortals=Object.freeze({
    nanhua:Object.freeze({name:'南華老仙',title:'山林隱士',spell:'天工化機',description:'縮短一項主城或領地建設 5 分鐘。',cooldown:3600000,cost:{silver:300,manuals:30}}),
    yuji:Object.freeze({name:'于吉',title:'雲遊方士',spell:'甘霖普降',description:'立即獲得主城 30 分鐘的糧草、銀兩及兵書產量。',cooldown:3600000,cost:{silver:300,manuals:30}}),
    zuoci:Object.freeze({name:'左慈',title:'逍遙仙人',spell:'縮地成寸',description:'縮短當前攻城行軍 5 分鐘。',cooldown:1800000,cost:{silver:300,manuals:30}})
  });
  const initial=()=>({job:null,encounters:[],recruited:{},history:[]});
  const valid=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k),safe=n=>Number.isSafeInteger(n)&&n>=0;
  const busy=(s,id)=>s?.job?.hero===id;
  function restore(raw,eligible=[]){
    const s=initial();if(!raw||typeof raw!=='object')return s;
    for(const id of Object.keys(immortals))if(safe(raw.recruited?.[id]?.recruitedAt)){const old=raw.recruited[id];s.recruited[id]={recruitedAt:old.recruitedAt,readyAt:safe(old.readyAt)?old.readyAt:0};}
    if(Array.isArray(raw.encounters))s.encounters=[...new Set(raw.encounters.filter(id=>valid(immortals,id)&&!s.recruited[id]))];
    const j=raw.job;if(j&&eligible.includes(j.hero)&&valid(regions,j.region)&&safe(j.finishAt))s.job={hero:j.hero,region:j.region,finishAt:j.finishAt,found:j.found===true};
    if(Array.isArray(raw.history))s.history=raw.history.filter(x=>x&&valid(regions,x.region)&&typeof x.hero==='string'&&safe(x.at)).slice(0,20).map(x=>({hero:x.hero,region:x.region,at:x.at,immortal:valid(immortals,x.immortal)?x.immortal:null}));
    return s;
  }
  function start(s,hero,region,city,now=Date.now(),random=Math.random){
    if(s.job||!valid(regions,region)||!hero)return false;const r=regions[region];if(city.grain<r.grain)return false;
    city.grain-=r.grain;s.job={hero,region,finishAt:now+r.duration,found:random()*100<r.chance};return true;
  }
  function claim(s,now=Date.now()){
    if(!s.job||s.job.finishAt>now)return null;const j=s.job,r=regions[j.region],id=r.immortal;
    const found=j.found&&!s.recruited[id]&&!s.encounters.includes(id)?id:null;
    if(found)s.encounters.push(found);
    s.job=null;s.history.unshift({hero:j.hero,region:j.region,at:now,immortal:found});s.history=s.history.slice(0,20);
    return {hero:j.hero,region:j.region,immortal:found,reward:{...r.reward}};
  }
  function invite(s,id,resources,now=Date.now()){
    if(!valid(immortals,id)||!s.encounters.includes(id)||s.recruited[id])return false;
    const cost=immortals[id].cost;if(Object.entries(cost).some(([k,n])=>(resources[k]??0)<n))return false;
    for(const [k,n] of Object.entries(cost))resources[k]-=n;s.encounters=s.encounters.filter(x=>x!==id);s.recruited[id]={recruitedAt:now,readyAt:0};return true;
  }
  function cast(s,id,apply,now=Date.now()){
    const i=s.recruited[id];if(!valid(immortals,id)||!i||i.readyAt>now)return false;
    const result=apply(id);if(!result)return false;i.readyAt=now+immortals[id].cooldown;return result;
  }
  const api={regions,immortals,initial,restore,busy,start,claim,invite,cast};root.SangoTravel=api;if(typeof module==='object')module.exports=api;
})(globalThis);
