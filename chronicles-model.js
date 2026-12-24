((root)=>{
  'use strict';
  const reign=typeof module==='object'?require('./reign-model'):root.SangoReign;
  const world=typeof module==='object'?require('./world-model'):root.SangoWorld;
  const calendar=typeof module==='object'?require('./campaign-model'):root.SangoCampaign;
  const minute=60000;
  // Each lead follows the corresponding option of the original memorial.
  const plots={
    drought:['井下的水脈',[
      '留下的災戶在乾井底聽見水聲，願為官府引路。',
      '井工挖到一條舊暗渠，渠口藏在軍營下。',
      '離鄉的農戶帶走了水圖，只有一名老卒還記得渠口。'],
      ['疏渠灌田','荒田重綠，百姓用第一批新穀回報朝廷。',{grain:145}],
      ['引水入營','守營軍士就地蓄水，省下一批運糧費。',{silver:95}]],
    watch:['烽火的暗號',[
      '追兵截下一面刻字木牌，沿線樵夫認得上頭的暗記。',
      '細作發現商隊以燈火傳訊，今晚就會換暗號。',
      '避難山民認出一名假扮樵夫的敵探，願帶路尋巢。'],
      ['請山民設伏','山民引敵探入甕，獲救商旅送來謝金。',{silver:115}],
      ['將計就計傳假令','敵軍信以為真，撤走伏兵，遺下一卷布防圖。',{manuals:32}]],
    bridge:['江心沉船',[
      '徵來的船夫發現江心有沉船，船上仍掛著軍旗。',
      '浮橋打樁時撞見一艘沉船，艙內傳出敲擊聲。',
      '商會封鎖渡口打撈沉船，船戶稱艙內還有人。'],
      ['先救船工','船工獲救，聯手恢復渡運，補交渡稅。',{silver:125}],
      ['派水軍打撈','水軍找回一批封蠟完好的軍糧。',{grain:150}]],
    veteran:['老卒的家書',[
      '歸鄉老卒來信，村中少年想跟著他們學箭。',
      '留營老卒請求在營外設靶場，讓鄉民也能練習。',
      '新兵把教習心得寄回故里，鄉人請求傳授。'],
      ['開辦鄉學','鄉勇輪流看守糧倉，糧損大減。',{grain:135}],
      ['編成軍中教範','各營共用新教範，獻上演武心得。',{manuals:30}]],
    books:['殘卷夾頁',[
      '抄書人發現農書夾著一幅古驛道圖。',
      '宿將在兵法旁註辨出一條失傳的山道。',
      '學者感念朝廷守信，親自送回一頁古道圖。'],
      ['開放商旅通行','商隊循古道到市，沿途關稅增加。',{silver:130}],
      ['留作行軍密道','斥候繪成山勢詳圖，編入行軍冊。',{manuals:33}]],
    market:['失蹤的帳房',[
      '被封貨棧的帳房攜帳出逃，有人在米市見過他。',
      '御史查出少了一本帳，管帳者連夜離城。',
      '公秤旁有人遞來密信，失蹤帳房正躲在糧車中。'],
      ['懸賞請商戶協查','帳房出面作證，追回一批私藏糧食。',{grain:140}],
      ['令軍正清查軍帳','軍正順藤摸瓜，追回侵吞的軍餉。',{silver:120}]],
    front:['邊城來信',[
      '戰後一隊難民叩關，願以敵營情報換取安身之所。',
      '守城軍擊退來敵，潰兵正向附近村落徵糧。',
      '兩軍對峙，商隊受困於城外，請求我軍接應。'],
      ['接應百姓','獲救人家重開市集，送來一批口糧。',{grain:130}],
      ['截斷敵軍補給','斥候循車轍找回軍資，敵方補給線受阻。',{manuals:28}]]
  };
  const initiatives={
    benevolent:['走訪村里，安頓流離百姓',{people:3,grain:30},0],
    valiant:['領輕騎巡路，繳回散落物資',{army:3,grain:30},1],
    loyal:['召集舊部維持秩序，整頓軍紀',{army:3,manuals:6},1],
    wise:['比對密報，查出關鍵線索',{manuals:10},1],
    steady:['核對帳冊，追回虛報開支',{silver:45},0]
  };
  // Civil or military support established by each original decision.
  const leads={drought:[0,0,1],watch:[1,1,0],bridge:[1,0,0],veteran:[0,1,1],books:[0,1,0],market:[1,1,0],front:[0,1,0]};
  const followThrough=t=>leads[t.source][t.branch];
  const validTime=n=>Number.isSafeInteger(n)&&n>0&&n<8640000000000000;
  const initial=()=>({lastWar:0,threads:[]});
  function restore(raw){
    const data=initial();
    if(validTime(raw?.lastWar))data.lastWar=raw.lastWar;
    const ids=new Set();
    if(Array.isArray(raw?.threads))for(const t of raw.threads){
      if(!t||typeof t.source!=='string'||!Object.hasOwn(plots,t.source)||![0,1,2].includes(t.branch)||!validTime(t.at)||
        !world.ids.includes(t.site)||!['waiting','choice','running','done'].includes(t.phase)||
        !Array.isArray(t.logs)||!t.logs.every(x=>typeof x==='string')||
        !validTime(t.due)||!Number.isSafeInteger(t.id)||t.id<1||ids.has(t.id)||
        (['running','done'].includes(t.phase)&&![0,1].includes(t.path)))continue;
      ids.add(t.id);
      data.threads.push({id:t.id,at:t.at,due:t.due,site:t.site,source:t.source,branch:t.branch,
        phase:t.phase,logs:t.logs.slice(0,4).map(x=>x.slice(0,450)),path:t.path??null,
        actor:typeof t.actor==='string'?t.actor.slice(0,100):'',support:[0,1].includes(t.support)?t.support:null,
        faction:typeof t.faction==='string'&&Object.hasOwn(world.factions,t.faction)?t.faction:null});
    }
    return data;
  }
  const title=t=>world.cities[t.site].name+' · '+plots[t.source][0];
  function log(s,t,text,now,kind='風雲'){
    t.logs.push(text);
    reign.record(s,kind,title(t),text,now);
  }
  function begin(s,source,branch,site,faction,text,now){
    const data=s.chronicles??=initial();
    const id=Math.max(now,...data.threads.map(t=>t.id+1));
    const t={id,source,branch,at:now,due:now+minute,site,faction,phase:'waiting',logs:[],path:null,actor:'',support:null};
    data.threads.unshift(t);
    log(s,t,text,now);
    return t;
  }
  function afterDecree(s,id,choice,now){
    const p=reign.proposal(id);
    if(!p||!plots[id])return;
    begin(s,id,choice,s.world.capital,null,'「'+p.title+'」御批「'+p.options[choice].label+'」。'+plots[id][1][choice],now);
  }
  // Old saves may already have used all of today's memorials before this feature existed.
  function migrateToday(s,now){
    if(s.chronicles||!s.reign?.date)return;
    const day=calendar.dayKey(now);
    if(s.reign.date!==day)return;
    for(const [id,choice] of Object.entries(s.reign.decisions)){
      const entry=s.reign.records.find(r=>r.kind==='朝政'&&r.title===reign.proposal(id).title&&
        calendar.dayKey(r.at)===day);
      afterDecree(s,id,choice,entry?.at||now);
    }
  }
  function news(s,now){
    const w=s.world,report=w.war.reports.at(-1);
    if(!report||report.at<=0||report.at>now||w.owned.includes(report.to))return false;
    const previous=s.chronicles?.lastWar||0;
    if(previous&&report.at-previous<3*world.seasonMs)return false;
    const owner=w.war.owners[report.to],force=w.war.forces[owner];
    if(!force)return false;
    const data=s.chronicles??=initial();
    data.lastWar=report.at;
    const type=report.won?0:force.grain<200?1:2;
    const city=world.cities[report.to].name;
    const line=world.factions[report.attacker].name+'自'+world.cities[report.from].name+'出兵，'+
      (report.won?'攻下'+city:world.factions[report.defender].name+'守住'+city)+'。';
    const delta=Math.max(-force.grain,Math.min(999-force.grain,[-45,-25,35][type]));
    force.grain+=delta;
    const text=line+['百姓出逃，糧倉失火','糧道受阻，守軍缺糧','商隊滯留，守軍就地購糧'][type]+'。'+world.factions[owner].name+'軍糧 '+(delta>=0?'+':'')+delta;
    if(data.threads.some(t=>t.source==='front'&&t.phase!=='done')){
      reign.record(s,'風雲',city+'戰後軍情',text,now);
    }else begin(s,'front',type,report.to,owner,text+'。'+plots.front[1][type],now);
    return true;
  }
  function dispatch(s,t,heroes,now){
    const r=s.reign;
    const candidates=heroes.map(h=>reign.profile(r,h));
    const score=v=>(v.events.some(e=>e.id===t.source&&e.at===t.at)?100:0)+(Object.values(s.court).includes(v.hero.id)?15:0)+v.trust-
      (s.chronicles.threads.some(x=>x.actor===v.hero.id&&x.phase!=='done')?120:0);
    candidates.sort((a,b)=>score(b)-score(a));
    const v=candidates[0];
    t.phase='choice';
    if(!v){log(s,t,'地方官已查明情況，請主公裁決。',now);return;}
    t.actor=v.hero.id;
    const [action,effect,side]=initiatives[v.key];
    const memory=v.events.find(e=>e.id===t.source&&e.at===t.at);
    const prefix=v.hero.name+'（'+v.name+'）';
    if(v.trust<=40){
      log(s,t,prefix+'因信任不足，只呈交卷宗，未自行調度。',now,'武將行動');return;
    }
    const extra=v.trust>=60||memory?.accepted;
    if(extra)t.support=side;
    const reason=memory?'記得當日「'+memory.decision+'」'+(memory.accepted?'獲採納，':'雖非所請，仍'):'主動';
    let report=prefix+reason+action+'。'+reign.apply(s,effect);
    if(t.source==='front'&&side===1&&t.faction&&s.world.war.owners[t.site]===t.faction){
      const army=s.world.war.forces[t.faction],loss=Math.min(army.troops,extra?45:20);
      army.troops-=loss;
      report+='。攔下敵方援兵，'+world.factions[t.faction].name+'兵力 −'+loss;
    }
    log(s,t,report+(extra?'。另備人手支持「'+plots[t.source][2+side][0]+'」。':''),now,'武將行動');
  }
  function choices(s,t){
    return [0,1].map(i=>{
      const cost=i===0?{silver:-55,people:4}:{army:3,people:-2};
      const blocked=i===0&&s.city.silver<55;
      const bonus=[];
      if(followThrough(t)===i)bonus.push(i?'軍方接應 · 糧草 +50':'鄉里接應 · 銀兩 +50');
      if(t.support===i)bonus.push('武將支援 · 兵書 +12');
      const [label,,reward]=plots[t.source][i+2];
      return {label,effect:reign.describe(cost),reward:reign.describe(reward),cost,blocked,bonus:bonus.join('、')};
    });
  }
  function decide(s,id,path,now=Date.now()){
    const t=s.chronicles?.threads.find(x=>x.id===id);
    if(!t||t.phase!=='choice'||![0,1].includes(path)||now<t.due)return false;
    const option=choices(s,t)[path];
    if(option.blocked)return false;
    t.phase='running';t.path=path;t.due=now+3*minute;
    let text='主公決定「'+option.label+'」。'+reign.apply(s,option.cost);
    if(t.actor&&s.owned[t.actor]&&t.support!==null){
      const memory=s.reign.memory[t.actor]??={trust:50,events:[]};
      const before=memory.trust;
      memory.trust=Math.max(0,Math.min(100,before+(path===t.support?3:-1)));
      text+='。查訪武將信任 '+(memory.trust>=before?'+':'')+(memory.trust-before);
    }
    log(s,t,text+(option.bonus?'。後援預計於結案時送達，'+option.bonus:''),now);
    return true;
  }
  function resolve(s,t,now){
    const [,text,reward]=plots[t.source][2+t.path];
    const meter=t.path?'army':'people';
    const supported=t.support===t.path;
    const effects={...reward};
    if(supported)effects.manuals=(effects.manuals||0)+12;
    if(followThrough(t)===t.path){
      const key=t.path?'grain':'silver';
      effects[key]=(effects[key]||0)+50;
    }
    let outcome=text;
    if(s.reign[meter]>=60){
      outcome+=t.path?'軍心振奮，將士另護送一支糧隊回城。':'民心所向，商戶自願捐銀。';
      const key=t.path?'grain':'silver';effects[key]=(effects[key]||0)+65;
    }else if(s.reign[meter]<=40){
      outcome+=t.path?'軍心低落，途中折損一半物資。':'民心不穩，只收回一半物資。';
      for(const k of Object.keys(reward))effects[k]-=Math.ceil(reward[k]/2);
    }
    if(t.source==='front'&&t.path===1&&t.faction){
      if(s.world.war.owners[t.site]===t.faction){
        const force=s.world.war.forces[t.faction],loss=Math.min(force.grain,80);
        force.grain-=loss;
        outcome+=world.factions[t.faction].name+'軍糧 −'+loss+'。';
      }else outcome=outcome.replace(text,'城頭已換旗，斥候改為繪製新防線，未劫糧。');
    }
    t.phase='done';
    log(s,t,'「'+plots[t.source][2+t.path][0]+'」'+outcome+' '+reign.apply(s,effects),now);
  }
  function settle(s,available,now=Date.now()){
    let changed=news(s,now);
    for(const t of s.chronicles?.threads||[]){
      if(t.due>now)continue;
      if(t.phase==='waiting')dispatch(s,t,available(),now);
      else if(t.phase==='running')resolve(s,t,now);
      else continue;
      changed=true;
    }
    if(changed&&s.chronicles.threads.length>18){
      let kept=0;
      s.chronicles.threads=s.chronicles.threads.filter(t=>t.phase!=='done'||++kept<=10);
    }
    return changed;
  }
  function status(s){
    return (s.chronicles?.threads||[]).map(t=>({...t,title:title(t),logs:[...t.logs],choices:t.phase==='choice'?choices(s,t):[]}));
  }
  const api={restore,migrateToday,afterDecree,settle,decide,status};
  if(typeof module==='object')module.exports=api;else root.SangoChronicles=api;
})(typeof window==='undefined'?globalThis:window);

