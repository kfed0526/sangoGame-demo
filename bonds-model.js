((root)=>{
  'use strict';
  const troops=typeof module==='object'?require('./troops-model'):root.SangoTroops;
  const definitions=Object.freeze([
    {id:'peach-oath',name:'桃園結義',requirement:'劉備、關羽、張飛',ids:['liu-bei','guan-yu','zhang-fei'],count:3,scope:'all',effects:{hp:.20,physical:.10},description:'全隊生命上限 +20%、物理傷害 +10%'},
    {id:'shu-unity',name:'蜀漢之志',requirement:'任意 3 位蜀國武將',faction:'蜀',count:3,scope:'all',effects:{damage:.15},description:'全隊所有傷害 +15%'},
    {id:'jiangdong-duo',name:'江東豪傑',requirement:'孫策、甘寧',ids:['sun-ce','gan-ning'],count:2,scope:'members',effects:{agility:.15},description:'孫策與甘寧敏捷 +15%'},
    {id:'wei-vanguard',name:'魏國猛將',requirement:'夏侯惇、許褚',ids:['xiahou-dun','xu-chu'],count:2,scope:'members',effects:{command:.20},description:'夏侯惇與許褚統率（防禦） +20%'},
    {id:'sword-and-strategy',name:'文武雙全',requirement:'關羽、諸葛亮',ids:['guan-yu','zhuge-liang'],count:2,scope:'members',effects:{special:.15},description:'關羽與諸葛亮特技傷害 +15%'}
  ].map(d=>Object.freeze({...d,ids:d.ids?Object.freeze(d.ids):undefined,effects:Object.freeze(d.effects)})));
  const empty=()=>({hp:0,physical:0,damage:0,agility:0,command:0,special:0});
  function evaluate(team){
    // Only actually deployed, unique owned characters qualify. Trial characters never count.
    const deployed=[...new Map((team??[]).filter(m=>m&&!m.trial).map(m=>[m.id,m])).values()];
    return definitions.map(d=>{
      const matched=deployed.filter(m=>d.ids?d.ids.includes(m.id):m.faction===d.faction);
      const count=Math.min(d.count,matched.length);
      return {...d,matched:matched.map(m=>m.id),progress:count,active:count===d.count};
    });
  }
  function prepare(team){
    const active=evaluate(team).filter(b=>b.active);
    const profileFor=typeof module==='object'?require('./generals-model').duelProfile:root.SangoGenerals.duelProfile;
    const members=(team??[]).map(member=>{
      const base=member.bondBase??{stats:{...member.stats},profile:{...member.profile}};
      const enabled=active.filter(b=>b.scope==='all'||b.matched.includes(member.id));
      const bonus=empty();
      for(const b of enabled)for(const [key,value] of Object.entries(b.effects))bonus[key]+=value;
      const stats={...base.stats};
      if(bonus.agility)stats.agility=Math.round(stats.agility*(1+bonus.agility));
      if(bonus.command)stats.command=Math.round(stats.command*(1+bonus.command));
      const derived=profileFor({...member,stats});
      const city=member.cityBonus??{hp:0,damage:0};
      const profile={...base.profile,
        playerMax:Math.max(1,Math.round(base.profile.playerMax*(1+bonus.hp)*(1+city.hp)*troops.hpFactor(member.troops))),
        cooldownMultiplier:bonus.agility?derived.cooldownMultiplier:base.profile.cooldownMultiplier,
        damageTakenMultiplier:(bonus.command?derived.damageTakenMultiplier:base.profile.damageTakenMultiplier)*(1-(city.defense??0))
      };
      return {...member,stats,profile,cityProfile:{damage:1+city.damage},bondBase:base,bondIds:enabled.map(b=>b.id),
        bondProfile:{damage:1+bonus.damage,physical:1+bonus.physical,special:1+bonus.special},bondBonus:bonus};
    });
    return {members,active};
  }
  const api={definitions,evaluate,prepare};
  if(typeof module==='object')module.exports=api;else root.SangoBonds=api;
})(globalThis);
