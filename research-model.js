((root)=>{
 'use strict';
 const categories=Object.freeze({military:'軍事科技',economy:'內政科技',construction:'建設科技',march:'行軍科技'});
 const definitions=Object.freeze(Object.fromEntries([
 ['attack','兵法研習','military','部隊攻擊',3,10,1,[]],
 ['defense','堅壁戰術','military','部隊承傷',2,10,2,[['attack',2]]],
 ['health','軍醫制度','military','部隊生命上限',3,10,2,[['defense',2]]],
 ['capacity','統兵之術','military','武將帶兵上限',5,10,3,[['health',3]]],
 ['grain','精耕細作','economy','糧草產量',5,10,1,[]],
 ['silver','商貿發展','economy','銀兩產量',5,10,1,[]],
 ['manuals','典籍整理','economy','兵書產量',5,10,2,[['grain',2],['silver',2]]],
 ['buildSpeed','工匠協作','construction','建設時間',3,10,1,[]],
 ['buildCost','材料改良','construction','建設資源消耗',2,10,2,[['buildSpeed',2]]],
 ['engineering','工部擴編','construction','永久增加建設隊列 +1',1,1,5,[['buildSpeed',5],['buildCost',5]]],
 ['marchSpeed','驛道建設','march','行軍速度',3,10,1,[]],
 ['marchCost','軍糧運輸','march','行軍糧草消耗',2,10,2,[['marchSpeed',2]]]
 ].map(([id,name,category,effect,step,max,hall,requires])=>[id,Object.freeze({id,name,category,effect,step,max,hall,requires})])));
 const ids=Object.keys(definitions),initial=()=>({levels:Object.fromEntries(ids.map(id=>[id,0])),jobs:[]});
 function restore(raw,limit=1){
   const s=initial();if(!raw||typeof raw!=='object')return s;
   // Prerequisites are ordered before dependents. Reject impossible saved levels.
   for(const id of ids){const d=definitions[id],n=raw.levels?.[id];if(Number.isSafeInteger(n)&&n>0&&d.requires.every(([k,l])=>s.levels[k]>=l))s.levels[id]=Math.min(d.max,n);}
   const jobs=Array.isArray(raw.jobs)?raw.jobs:[raw.job];
   for(const j of jobs){if(s.jobs.length>=limit)break;const d=Object.hasOwn(definitions,j?.id)?definitions[j.id]:null;if(d&&!s.jobs.some(x=>x.id===j.id)&&Number.isSafeInteger(j.finishAt)&&j.finishAt>=0&&j.target===s.levels[j.id]+1&&j.target<=d.max&&d.requires.every(([k,l])=>s.levels[k]>=l))s.jobs.push({id:j.id,target:j.target,finishAt:j.finishAt});}
   return s;
 }
 function benefits(s){const levels=s?.levels??{},b={};for(const id of ids)b[id]=(levels[id]??0)*definitions[id].step;return b;}
 function quote(s,city,manuals,id,limit=1){
   if(!Object.hasOwn(definitions,id))return null;
   const d=definitions[id],level=s.levels[id],next=level+1,requirements=d.requires.filter(([k,l])=>s.levels[k]<l);
   const cost=id==='engineering'?{grain:2000,silver:1800,manuals:400}:{grain:100*next,silver:80*next,manuals:20*next};
   const duration=id==='engineering'?300000:45000*next;
   const reason=level>=d.max?'max':s.jobs.some(j=>j.id===id)?'running':s.jobs.length>=limit?'busy':city.levels.hall<d.hall?'hall':requirements.length?'prerequisite':city.grain<cost.grain||city.silver<cost.silver||manuals<cost.manuals?'resources':null;
   return {id,level,next,requirements,cost,duration,allowed:!reason,reason};
 }
 const api={categories,definitions,ids,initial,restore,benefits,quote};
 if(typeof module==='object')module.exports=api;else root.SangoResearch=api;
})(globalThis);
