(function(root){
  'use strict';
  const service=typeof module==='object'?require('./ambition-service'):root.SangoService;
  // The indices follow the tavern guest and skill order in ambition-model.
  const teachers=[
    {name:'趙雲',slot:2,art:'龍膽連刺',skills:[0,1],study:'槍術或騎射',tip:'穿透架勢，造成高額傷害。',oath:'每場單挑起始氣血 +10'},
    {name:'諸葛亮',slot:9,art:'八陣迷蹤',skills:[2,3],study:'兵法或政略',tip:'化解當回合攻勢並反擊。',oath:'識破所有對手的招式'},
    {name:'劉備',slot:0,art:'仁心聚氣',skills:[1,3],study:'騎射或政略',tip:'恢復氣血並趁勢出劍。',oath:'每次單挑取勝多得 5 名聲'}
  ];
  const rivals=[
    {name:'張飛',slot:1,hp:85,power:17,fame:0,reward:8,style:'猛攻',fav:1,perk:'普通招式傷害 +2'},
    {name:'劉備',slot:0,hp:105,power:21,fame:10,reward:12,style:'沉穩',fav:2,bond:2},
    {name:'諸葛亮',slot:9,hp:120,power:23,fame:25,reward:16,style:'奇謀',fav:0,bond:1},
    {name:'趙雲',slot:2,hp:148,power:26,fame:45,reward:20,style:'迅捷',fav:0,bond:0},
    {name:'關羽',slot:8,hp:180,power:30,fame:80,reward:30,style:'破陣',fav:1,perk:'每次受傷減少 2 點'}
  ];
  const moves=['快攻','重擊','招架'];
  const titles=[[0,'無名之輩'],[10,'嶄露頭角'],[25,'小有名氣'],[45,'名動一方'],[80,'威震四方'],[150,'天下聞名']];
  const fresh=()=>({fame:0,levels:[0,0,0],oaths:[false,false,false],wins:[0,0,0,0,0],losses:0,duel:null});
  const num=(n,max=999999999)=>Number.isInteger(n)&&n>=0&&n<=max;
  const array=(a,n,fn)=>Array.isArray(a)&&a.length===n&&a.every(fn);
  function valid(p){
    if(p===undefined)return true;
    if(!p||!num(p.fame)||!num(p.losses)||!array(p.levels,3,x=>num(x,3))||
       !array(p.oaths,3,x=>typeof x==='boolean')||!array(p.wins,rivals.length,x=>num(x)))return false;
    const d=p.duel;
    return d===null||!!d&&num(d.foe,rivals.length-1)&&num(d.round,9)&&num(d.intent,2)
      &&num(d.hp,110)&&d.hp>0&&num(d.enemy,rivals[d.foe].hp)&&d.enemy>0
      &&array(d.used,3,x=>typeof x==='boolean')&&typeof d.last==='string'&&d.last.length<=100;
  }
  const read=s=>s.path??fresh();
  function copy(s){
    const p=read(s);
    return {...s,bonds:s.bonds?.slice()??[0,0,0],path:{...p,levels:p.levels.slice(),wins:p.wins.slice(),oaths:p.oaths.slice()}};
  }
  function record(s,stamp,msg){
    s.log=[stamp+' ｜ '+msg,...s.log].slice(0,5);
    return s;
  }
  function quote(s,kind,i){
    const p=read(s),bond=s.bonds?.[i]??0;
    if(!['teach','oath','duel'].includes(kind)||!num(i,kind==='duel'?rivals.length-1:2))throw Error('無此行動');
    let energy=10,reason='',label='結義';
    if(kind==='duel'){
      energy=25;label='單挑';
      if(p.fame<rivals[i].fame)reason='需名聲 '+rivals[i].fame;
    }else if(kind==='oath'){
      if(p.oaths[i])reason='已結義';
      else if(bond<9||p.fame<25)reason='需好感 9、名聲 25';
    }else{
      const level=p.levels[i],teacher=teachers[i];
      label=['拜師','進修','出師','已出師'][level];
      energy=20;
      if(level===3)reason=label;
      else if(bond<3*(level+1)||!teacher.skills.some(k=>(s.skills?.[k]??0)>=3*(level+1)))
        reason='需好感 '+3*(level+1)+'、'+teacher.study+' '+(level+1)+' 級';
    }
    if(p.duel)reason='請先完成單挑';
    return {label,energy,reason:reason||(s.period>=4?'入夜請歇息':s.energy<energy?'體力不足':'')};
  }
  function intent(r,random){
    const pick=random();
    return pick<0.45?r.fav:pick<0.725?(r.fav+1)%3:(r.fav+2)%3;
  }
  const maxHp=p=>100+(p.oaths[0]?10:0);
  function begin(s,kind,i,stamp,random=Math.random){
    const q=quote(s,kind,i);
    if(q.reason)throw Error(q.reason);
    const n=copy(s),p=n.path;
    n.energy-=q.energy;n.period++;
    if(kind==='duel'){
      const r=rivals[i];
      p.duel={foe:i,hp:maxHp(p),enemy:r.hp,round:0,used:[false,false,false],intent:intent(r,random),last:'雙方見禮，請出招。'};
      return record(n,stamp,'與'+r.name+'切磋，體力 −25。');
    }
    const t=teachers[i];
    if(kind==='oath'){
      p.oaths[i]=true;
      return record(n,stamp,'與'+t.name+'結義。'+t.oath+'。');
    }
    const level=++p.levels[i];
    p.fame+=level*3;
    return record(n,stamp,t.name+'門下'+q.label+'，'+t.art+'升至 '+level+' 級，名聲 +'+level*3+'。');
  }
  function play(s,action,stamp,random=Math.random){
    const n=copy(s),p=n.path;
    if(!p.duel||!num(action,6))throw Error('無法出招');
    const d={...p.duel,used:p.duel.used.slice()},r=rivals[d.foe],skill=action-3;
    const level=p.levels[skill],quit=action===6;
    if(!quit&&skill>=0&&(!level||d.used[skill]))throw Error('招式無法使用');
    const base=10+Math.floor(s.values[0]/6)+Math.floor((s.skills?.[0]??0)/3);
    let hit=0,hurt=0,heal=0;
    if(action<3){
      // Fast attacks interrupt a heavy swing. Heavy blows break guard. Guard counters fast attacks.
      const wins=(action+1)%3===d.intent;
      hit=(wins?base+9:action===d.intent?base:4)+(p.wins[0]>=3?2:0);
      hurt=wins?3:action===d.intent?r.power-3:r.power+5;
    }else if(!quit){
      d.used[skill]=true;
      hit=[base+12*level,10+Math.floor(s.values[1]/5)+5*level,base][skill];
      hurt=[Math.floor(r.power/2),0,Math.floor(r.power/3)][skill];
      if(skill===2)heal=Math.min(maxHp(p)-d.hp,12+level*9);
    }
    if(p.wins[4]>=3)hurt=Math.max(0,hurt-2);
    d.hp=Math.max(0,d.hp+heal-hurt);d.enemy=Math.max(0,d.enemy-hit);d.round++;
    const move=moves[action]??teachers[skill]?.art;
    d.last=quit?'拱手認輸。':move+' 對 '+moves[d.intent]+'，造成 '+hit+' 傷害，受傷 '+hurt+(heal?'，恢復 '+heal:'')+'。';
    if(!quit&&d.hp&&d.enemy&&d.round<10){
      d.intent=intent(r,random);p.duel=d;return n;
    }
    p.duel=null;
    const won=!quit&&d.hp>0&&(!d.enemy||d.hp*r.hp>d.enemy*maxHp(p));
    if(!won){p.losses++;return record(n,stamp,d.last+' 敗給'+r.name+'。');}
    const fame=r.reward+(p.wins[d.foe]===0?5:0)+(p.oaths[2]?5:0);
    p.wins[d.foe]++;p.fame+=fame;
    let extra='';
    if(r.perk&&p.wins[d.foe]===3)extra='，成為武友，'+r.perk;
    if(r.bond!==undefined&&n.bonds[r.bond]<9){n.bonds[r.bond]++;extra='，好感 +1';}
    return service.advance(record(n,stamp,d.last+' 勝過'+r.name+'，名聲 +'+fame+extra+'。'),7);
  }
  const api={teachers,rivals,moves,titles,valid,read,quote,begin,play,maxHp};
  if(typeof module==='object')module.exports=api;
  else root.SangoPath=api;
})(globalThis);
