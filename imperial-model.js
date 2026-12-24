((root)=>{
  'use strict';
  const node=typeof module==='object';
  const city=node?require('./city-model'):root.SangoCity;
  const world=node?require('./world-model'):root.SangoWorld;
  const troops=node?require('./troops-model'):root.SangoTroops;
  const bonds=node?require('./bonds-model'):root.SangoBonds;
  const day=now=>Math.floor((now+28800000)/86400000);
  const tasks=[
    ['初登大位','招募一位武將','紫色武將自選','summon','purple'],
    ['整頓內政','完成一次主城建築升級','建設加速符 ×3','city'],
    ['整軍備戰','兵營升至 Lv.3','重步兵 ×100','city'],
    ['開疆拓土','擁有兩個天下據點','金色武器 ×1','world'],
    ['冊封百官','任命一位朝廷官員','武將招募令 ×10','palace'],
    ['皇室興盛','完成一次御苑探訪或宴會','皇后專屬九鳳金冠','palace'],
    ['君臨天下','通關主線第三章','橘色名將自選','campaign','orange']
  ];
  const natural=x=>Number.isSafeInteger(x)&&x>=0?x:0;
  const validDay=x=>Number.isSafeInteger(x)&&x>0&&x<100000000?x:0;
  function restore(raw){
    const unique=items=>[...new Set(Array.isArray(items)?items.filter(i=>Number.isInteger(i)&&i>=0&&i<7):[])];
    return {start:validDay(raw?.start),seen:validDay(raw?.seen),last:natural(raw?.last),
      claimed:unique(raw?.claimed),met:unique(raw?.met)};
  }
  function sync(s,now=Date.now()){
    const r=s.imperial??=restore(),today=day(now);
    let changed=false;
    if(!r.start){r.start=today;changed=true;}
    const goals=[s.total>0,Object.values(s.city.levels).some(n=>n>1),s.city.levels.barracks>=3,
      s.world.owned.length>=2,Object.values(s.court).some(Boolean),s.palace.leisure.history.length>0,!!s.campaign.clears[chapterThree()]];
    goals.forEach((ok,i)=>{if(ok&&!r.met.includes(i)){r.met.push(i);changed=true;}});
    return changed;
  }
  const calendar=node?require('./campaign-model'):root.SangoCampaign;
  const chapterThree=()=>calendar.chapters[2].id;
  function road(s,now=Date.now()){
    sync(s,now);
    const r=s.imperial,today=day(now);
    return tasks.map(([name,goal,reward,route,quality],id)=>{
      const claimed=r.claimed.includes(id),met=r.met.includes(id),remaining=Math.max(0,r.start+id-today);
      const full=id===2&&troops.total(s.army)+100>troops.campCapacity(s.city.levels.barracks);
      return {id,name,goal,reward,route,quality,claimed,met,remaining,full,ready:!claimed&&!remaining&&met&&!full};
    });
  }
  function claim(s,id,choice,model,grantGear,now=Date.now()){
    if(!Number.isInteger(id))return null;
    const task=road(s,now)[id];
    if(!task?.ready)return null;
    let reward=task.reward;
    if(task.quality){
      const hero=model.cards.find(c=>c.quality===task.quality&&c.id===choice);
      if(!hero)return null;
      s.owned[hero.id]=(s.owned[hero.id]||0)+1;
      s.total++;
      s.growth[hero.id]??={level:1,stars:1,breakthrough:0,skillLevel:1,exclusive:false};
      reward=hero.name+(s.owned[hero.id]===1?' 加入麾下':' · 重複武將轉為碎片');
    }else if(id===1)s.shop.constructionSpeed+=3;
    else if(id===2)s.army.reserve['heavy-infantry']+=100;
    else if(id===3){if(!grantGear?.())return null;}
    else if(id===4)s.tickets+=10;
    else if(id===5){
      const bag=s.palace.treasures;
      if(bag.owned.phoenix){bag.essence+=10;reward='已有九鳳金冠，精華 +10';}
      else bag.owned.phoenix=1;
    }
    s.imperial.claimed.push(id);
    model.reign.record(s,'王朝','七日帝王之路 · '+task.name,reward,now);
    return reward;
  }
  function snapshot(s){
    return {levels:{...s.city.levels},tech:{...s.research.levels},children:s.palace.children.length};
  }
  function report(s,previous,since,now=Date.now()){
    const lines=[];
    if(previous){
      for(const [id,n] of Object.entries(s.city.levels))if(n>previous.levels[id])lines.push(city.buildings[id].name+'升至 Lv.'+n);
      const tech=Object.keys(s.research.levels).filter(k=>s.research.levels[k]>previous.tech[k]);
      if(tech.length)lines.push('完成 '+tech.length+' 項研究');
      if(s.palace.children.length>previous.children)lines.push('皇室新添子嗣 '+(s.palace.children.length-previous.children)+' 位');
    }
    const events=(s.reign?.records||[]).filter(x=>x.at>since&&x.at<=now).slice(0,4).map(x=>x.title+' · '+x.text);
    for(const r of s.world.war.reports.filter(x=>x.at>since&&x.at<=now).slice(-3).reverse())
      lines.push(world.factions[r.won?r.attacker:r.defender].name+(r.won?'攻下':'守住')+world.cities[r.to].name);
    return {since,at:now,lines,events};
  }
  function available(s,now){
    const a=city.preview(s.city,now),b=world.preview(s.world,now);
    return Object.fromEntries(['grain','silver','manuals'].map(k=>[k,a[k]+b[k]]));
  }
  function recommend(s,model,gear){
    const heroes=model.ownedGenerals(s).filter(h=>!model.isStationed(s,h.id)&&!s.expedition?.job?.heroes.includes(h.id));
    if(!heroes.length)return null;
    const team=heroes.map(h=>model.deployment({...s,lineup:[h.id,null,null]})[0]);
    const candidates=team.slice();
    const prepare=members=>bonds.prepare(gear?gear(members):members);
    // Greedy selection scores the whole party with active bonds on each addition.
    const selected=[];
    while(selected.length<3&&candidates.length){
      let best=-1,at=0;
      candidates.forEach((h,i)=>{
        const party=prepare([...selected,h]).members;
        const value=party.reduce((n,x)=>n+model.power(x),0);
        if(value>best){best=value;at=i;}
      });
      selected.push(candidates.splice(at,1)[0]);
    }
    const prepared=prepare(selected);
    return {ids:selected.map(h=>h.id),names:selected.map(h=>h.name),power:prepared.members.reduce((n,h)=>n+model.power(h),0),bonds:prepared.active.map(b=>b.name)};
  }
  const api={day,restore,sync,road,claim,snapshot,report,available,recommend};
  if(node)module.exports=api;else root.SangoImperial=api;
})(globalThis);
