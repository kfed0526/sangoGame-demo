((root)=>{
  'use strict';
  const definitions=Object.freeze([
    {id:'chancellor',name:'丞相',hall:1,stat:'intelligence',effects:['grain','silver','manuals'],label:'全國資源產量',cap:15},
    {id:'general',name:'大將軍',hall:1,stat:'might',effects:['attack'],label:'部隊攻擊',cap:18},
    {id:'marshal',name:'太尉',hall:2,stat:'command',effects:['defense'],label:'部隊防禦',cap:12},
    {id:'minister',name:'司徒',hall:2,stat:'command',effects:['grain','silver'],label:'糧草、銀兩產量',cap:15},
    {id:'works',name:'司空',hall:3,stat:'intelligence',effects:['buildSpeed'],label:'主城建設時間減免',cap:15},
    {id:'tutor',name:'太傅',hall:3,stat:'intelligence',effects:['research'],label:'研究時間減免',cap:15},
    {id:'cavalry',name:'驃騎將軍',hall:4,stat:'agility',effects:['marchSpeed'],label:'行軍速度',cap:18},
    {id:'secretary',name:'尚書令',hall:4,rank:4,stat:'intelligence',effects:['research'],label:'研究時間減免',cap:8},
    {id:'censor',name:'御史大夫',hall:5,rank:5,stat:'command',effects:['defense'],label:'部隊防禦',cap:8},
    {id:'strategist',name:'軍師',hall:1,stat:'intelligence',effects:[],label:'隨侍主公，參議軍務（無額外加成）',cap:0}
  ].map(d=>Object.freeze({...d,effects:Object.freeze(d.effects)})));
  const stats=Object.freeze({intelligence:'智力',might:'武力',command:'統率',agility:'敏捷'});
  const qualities=Object.freeze({blue:0,purple:1,gold:2,orange:3});
  const initial=()=>({});
  function value(def,hero){
    if(!hero)return 0;
    return Math.min(def.cap,Math.max(1,Math.floor((hero.stats?.[def.stat]??0)/12)+(qualities[hero.quality]??0)));
  }
  function restore(raw,heroes,hall,rank=0){
    const s=initial(),used=new Set(),valid=new Set(heroes.map(h=>h.id));
    for(const def of definitions){const id=raw?.[def.id];if(hall>=def.hall&&rank>=(def.rank??0)&&typeof id==='string'&&valid.has(id)&&!used.has(id)){s[def.id]=id;used.add(id);}}
    return s;
  }
  function quote(state,office,id,heroes,hall,rank=0){
    const def=definitions.find(d=>d.id===office),hero=heroes.find(h=>h.id===id);
    const reason=!def?'invalid':(hall<def.hall||rank<(def.rank??0))?'locked':id===null?!state[office]?'unchanged':null:!hero?'invalid':state[office]===id?'unchanged':Object.entries(state).some(([key,w])=>key!==office&&w===id)?'occupied':null;
    return {allowed:!reason,reason,bonus:def?value(def,hero):0};
  }
  function appoint(state,office,id,heroes,hall,rank=0){
    if(!quote(state,office,id,heroes,hall,rank).allowed)return false;
    if(id===null)delete state[office];else state[office]=id;return true;
  }
  function benefits(state,heroes){
    const b={grain:0,silver:0,manuals:0,attack:0,defense:0,buildSpeed:0,research:0,marchSpeed:0};
    for(const d of definitions){const hero=heroes.find(h=>h.id===state?.[d.id]),n=value(d,hero);for(const key of d.effects)b[key]+=n;}
    return b;
  }
  function status(state,heroes,hall,rank=0){
    const list=heroes.map(h=>({id:h.id,name:h.name,quality:h.quality,level:h.level,slot:h.slot,royal:h.royal,portrait:h.portrait,stats:{...h.stats},office:definitions.find(d=>state[d.id]===h.id)?.id??null}));
    return {hall,rank,stats,benefits:benefits(state,heroes),offices:definitions.map(d=>({...d,unlocked:hall>=d.hall&&rank>=(d.rank??0),holder:list.find(h=>h.id===state[d.id])??null,bonus:value(d,heroes.find(h=>h.id===state[d.id])),candidates:list.map(h=>({...h,bonus:value(d,h),allowed:!h.office||h.office===d.id})).sort((a,b)=>b.bonus-a.bonus||b.stats[d.stat]-a.stats[d.stat]||a.name.localeCompare(b.name,'zh-Hant'))}))};
  }
  const api={definitions,stats,initial,restore,quote,appoint,benefits,status,value};
  root.SangoCourt=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
