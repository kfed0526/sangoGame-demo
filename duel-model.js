((root)=>{
  'use strict';
  const moves=[
    ['普攻',0,125,'穩定出刀，打斷蓄力'],
    ['重擊',25,210,'擊破格擋，怕閃避'],
    ['格擋',5,0,'擋下普攻或突刺並反擊'],
    ['閃避',15,0,'避開重擊並反擊，可減輕無雙'],
    ['突刺',15,150,'追擊閃避，打斷蓄力'],
    ['蓄力',0,0,'回復 40 體力，下次攻擊增傷 50%'],
    ['無雙技',0,300,'青龍偃月，消耗 100 怒氣，穿透格擋']
  ].map(([name,cost,power,hint])=>({name,cost,power,hint}));
  function start(){
    return {round:1,units:['關羽','呂布'].map(name=>({name,hp:1000,energy:100,rage:0,charged:false})),result:''};
  }
  function legal(unit,id){
    return !!moves[id] && unit.energy>=moves[id].cost && (id!==6||unit.rage>=100);
  }
  function plan(state,random=Math.random){
    const foe=state.units[1];
    if(legal(foe,6))return 6;
    const pool=(foe.charged?[0,1,1,4]:foe.energy<25?[5,5,0,2]:[0,1,1,2,3,4,5]).filter(i=>legal(foe,i));
    return pool[Math.floor(random()*pool.length)];
  }
  function strike(unit,id,defense){
    if(id===2 && [0,4].includes(defense))return 115;
    if(id===3 && defense===1)return 145;
    let damage=moves[id].power;
    if(defense===2)damage=id===1?260:id===6?damage:0;
    if(defense===3)damage=id===4?220:id===6?120:0;
    return Math.round(damage*(unit.charged?1.5:1));
  }
  function play(state,player,enemy){
    const ids=[player,enemy];
    if(state.result||!state.units.every((u,i)=>legal(u,ids[i])))return null;
    const damage=state.units.map((u,i)=>strike(u,ids[i],ids[1-i]));
    const units=state.units.map((u,i)=>{
      const id=ids[i],taken=damage[1-i],charge=id===5&&!taken;
      return {...u,hp:Math.max(0,u.hp-taken),
        charged:charge||(!moves[id].power&&u.charged),
        energy:Math.min(100,u.energy-moves[id].cost+(charge?40:8)),
        rage:id===6?0:Math.min(100,u.rage+12+(taken?12:0)+(damage[i]?8:0))};
    });
    const end=units.some(u=>!u.hp)||state.round>=20;
    const diff=units[0].hp-units[1].hp;
    const result=end?(diff===0?'平手':diff>0?'關羽勝利':'呂布勝利'):'';
    return {units,round:state.round+Number(!end),result,damage,ids};
  }
  const model={start,moves,legal,plan,play};
  if(typeof module==='object')module.exports=model;
  else root.MountedDuel=model;
})(globalThis);
