((root)=>{
  'use strict';
  const rules=Object.freeze({dailyLimit:30,maxCount:10,perRunMs:60000,instantMultiplier:2});
  const initial=()=>({day:'',used:0,serial:0,job:null,last:null});
  const dayKey=now=>new Date(now+8*3600000).toISOString().slice(0,10);
  const validCount=n=>Number.isSafeInteger(n)&&n>=1&&n<=rules.maxCount;
  const validMode=m=>m==='sweep'||m==='auto';
  const unitCost=chapter=>30+chapter.level*3;
  function usage(state,now){const day=dayKey(now);return state.day>=day?state.used:0;}
  function restore(raw,chapters,clears,owned){
    const s=initial();if(!raw||typeof raw!=='object')return s;
    if(typeof raw.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(raw.day)){s.day=raw.day;s.used=Number.isSafeInteger(raw.used)?Math.min(rules.dailyLimit,Math.max(0,raw.used)):0;}
    s.serial=Number.isSafeInteger(raw.serial)&&raw.serial>=0?Math.min(raw.serial,Number.MAX_SAFE_INTEGER-1):0;
    const j=raw.job,chapter=chapters.find(c=>c.id===j?.chapter),participants=Array.isArray(j?.heroes)?[...new Set(j.heroes.filter(id=>owned.includes(id)))].slice(0,3):[];
    if(chapter&&clears[chapter.id]&&validCount(j.count)&&validMode(j.mode)&&participants.length&&typeof j.id==='string'&&/^exp-\d+-\d+$/.test(j.id)&&Number.isSafeInteger(j.startedAt)&&j.startedAt>=0&&Number.isSafeInteger(j.finishAt)&&j.finishAt===j.startedAt+(j.mode==='auto'?j.count*rules.perRunMs:0)){
      s.job={id:j.id,chapter:j.chapter,count:j.count,mode:j.mode,heroes:participants,startedAt:j.startedAt,finishAt:j.finishAt};
    }
    const last=raw.last;if(last&&chapters.some(c=>c.id===last.chapter)&&validCount(last.count)&&validMode(last.mode)&&Number.isSafeInteger(last.claimedAt)){
      const integers=['tickets','manuals','diamonds','gear','merit'];
      if(integers.every(k=>Number.isSafeInteger(last[k])&&last[k]>=0))s.last={chapter:last.chapter,count:last.count,mode:last.mode,claimedAt:last.claimedAt,...Object.fromEntries(integers.map(k=>[k,last[k]]))};
    }
    return s;
  }
  function quote(state,chapter,cleared,count,mode,grain,heroes,now){
    const used=usage(state,now),remaining=rules.dailyLimit-used;
    if(!chapter||!validCount(count)||!validMode(mode))return {allowed:false,reason:'invalid',remaining};
    const cost=unitCost(chapter)*count*(mode==='sweep'?rules.instantMultiplier:1);
    const reason=!cleared?'uncleared':state.job?'busy':!heroes.length?'heroes':count>remaining?'limit':grain<cost?'resources':null;
    return {allowed:!reason,reason,remaining,cost,duration:mode==='auto'?count*rules.perRunMs:0,reward:{tickets:chapter.repeat.tickets*count,manuals:chapter.repeat.manuals*count,diamonds:20*count,gear:count,merit:10*count}};
  }
  function start(state,chapter,cleared,count,mode,resources,heroes,now){
    const q=quote(state,chapter,cleared,count,mode,resources.grain,heroes,now);if(!q.allowed)return false;
    if(state.day<dayKey(now)){state.day=dayKey(now);state.used=0;}
    state.used+=count;resources.grain-=q.cost;state.serial++;
    state.job={id:'exp-'+now+'-'+state.serial,chapter:chapter.id,count,mode,heroes:[...new Set(heroes)].slice(0,3),startedAt:now,finishAt:now+q.duration};return true;
  }
  function ready(state,now){return !!state.job&&state.job.finishAt<=now;}
  const api={rules,initial,dayKey,usage,restore,quote,start,ready};root.SangoExpedition=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
