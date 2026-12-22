((root)=>{
  'use strict';
  const foe=(name,sigil,hp,armor,extraHp,bell,sweep,interval,pattern,color)=>Object.freeze({
    name,sigil,hp,armor,extraHp,interval,pattern:Object.freeze(pattern),
    attacks:Object.freeze({bell:Object.freeze({name:bell[0],damage:bell[1],duration:bell[2]}),
      sweep:Object.freeze({name:sweep[0],damage:sweep[1],duration:sweep[2]})}),color
  });
  // Values are game balance parameters, not historical troop counts.
  const advanced=(name,sigil,hp,armor,damage,color)=>foe(name,sigil,hp,armor,Math.round(hp*.12),
    ['破陣猛擊',damage,1800],['橫掃千軍',Math.round(damage*.72),1150],2400,['bell','sweep','bell'],color);
  const lateChapter=(id,title,theme,level,n,enemies,color)=>({
    id,title,theme,level,description:'連破敵軍戰陣，迎戰 '+enemies.at(-1)+'。',
    first:{tickets:15+n*2,manuals:300+n*100},repeat:{tickets:3+n,manuals:60+n*15},
    waves:enemies.map((name,i)=>advanced(name,name.slice(0,1),220+n*35+i*100,Math.min(5,3+Math.floor((n+i)/3)),52+n*7+i*8,color))
  });
  const chapters=Object.freeze([
    {id:'yellow-turban',title:'黃巾之亂',theme:'太平烽火',level:1,description:'突破黃巾前鋒，迎戰天公將軍張角。',first:{tickets:5,manuals:60},repeat:{tickets:1,manuals:15},waves:[
      foe('黃巾前鋒','黃',105,1,20,['亂軍突襲',23,2200],['黃巾橫掃',16,1450],3600,['bell','sweep'],'#c5a34f'),
      foe('張角','張',185,2,30,['太平雷法',30,2200],['妖火燎原',23,1400],3200,['bell','sweep'],'#d6ae4d')
    ]},
    {id:'hulao',title:'虎牢關之戰',theme:'關隘鏖兵',level:4,description:'擊破西涼軍守關陣勢，直面飛將呂布。',first:{tickets:7,manuals:90},repeat:{tickets:1,manuals:20},waves:[
      foe('西涼鐵騎','涼',155,2,25,['鐵騎衝鋒',34,2050],['馬陣掃擊',25,1250],3100,['bell','sweep'],'#c18c67'),
      foe('呂布','呂',280,3,40,['飛將無雙',48,1900],['方天橫掃',32,1100],2700,['bell','sweep','bell'],'#e48262')
    ]},
    {id:'guandu',title:'官渡之戰',theme:'北方爭雄',level:7,description:'突破袁軍前後兩陣，再戰河北雄主袁紹。',first:{tickets:10,manuals:130},repeat:{tickets:2,manuals:25},waves:[
      foe('河北前軍','袁',145,2,30,['長槍突陣',34,2000],['橫槊掃陣',26,1250],3000,['bell','sweep'],'#bdad7f'),
      foe('袁軍重甲','盾',200,3,35,['重甲破勢',42,2050],['鐵盾震擊',30,1200],2900,['sweep','bell'],'#bcb29f'),
      foe('袁紹','袁',330,3,45,['四世威令',50,1900],['河北軍陣',37,1150],2600,['bell','sweep','sweep'],'#c8aa63')
    ]},
    {id:'chibi',title:'赤壁之戰',theme:'江上烽火',level:10,description:'闖過江面戰陣，迎戰曹軍主帥曹操。',first:{tickets:12,manuals:180},repeat:{tickets:2,manuals:35},waves:[
      foe('曹軍水寨','魏',185,2,35,['水寨突擊',44,1950],['江面箭雨',32,1250],2800,['sweep','bell'],'#86aebc'),
      foe('虎豹騎','騎',230,3,40,['虎豹奔襲',52,1850],['連騎衝陣',36,1100],2600,['bell','bell','sweep'],'#8ca5d4'),
      foe('曹操','曹',390,3,50,['魏武雄略',59,1800],['大軍壓境',43,1100],2400,['sweep','bell','sweep'],'#91b3e6')
    ]},
    {id:'yiling',title:'夷陵之戰',theme:'連營決戰',level:15,description:'穿越吳軍兩重戰陣，迎戰大都督陸遜。',first:{tickets:15,manuals:250},repeat:{tickets:3,manuals:50},waves:[
      foe('江東先鋒','吳',230,3,40,['江東突陣',51,1850],['吳軍箭雨',39,1100],2550,['bell','sweep'],'#c57d60'),
      foe('連營火陣','火',290,3,45,['火陣急襲',58,1750],['連營烈焰',46,1050],2300,['sweep','bell','sweep'],'#e38d55'),
      foe('陸遜','陸',470,4,60,['都督奇策',66,1700],['焚營連襲',52,1050],2100,['sweep','bell','sweep'],'#ed9c68')
    ]},
    lateChapter('nanzhong','南中平定','南境征途',20,1,['南中前軍','藤甲軍','孟獲'],'#ce9468'),
    lateChapter('street-pavilion','街亭攻防','祁山風雲',25,2,['魏軍先鋒','山地守軍','張郃'],'#a6adb6'),
    lateChapter('chen-cang','陳倉鏖戰','西北堅城',30,3,['陳倉守軍','攻城精兵','郝昭'],'#dbb47b'),
    lateChapter('wuzhang','五丈原','星落秋風',38,4,['魏軍鐵騎','中軍戰陣','司馬懿'],'#a28edb'),
    lateChapter('unification','天下歸一','群雄終局',45,5,['三方精銳','天下名將','終局霸主'],'#e7bc62')
  ].map(c=>Object.freeze({...c,first:Object.freeze(c.first),repeat:Object.freeze(c.repeat),waves:Object.freeze(c.waves)})));
  const initial=()=>({clears:{},challenges:{daily:{date:'',cleared:[]},bosses:[],tower:0}});
  const dailyIds=['daily-manuals','daily-gear','daily-fragments'];
  const bossIds=['boss-lubu','boss-cao','boss-sima'];
  const towerLimit=100000;
  function dayKey(now=Date.now()){return new Date(Number(now)+8*3600000).toISOString().slice(0,10);}
  function dailyState(state,now=Date.now()){
    const today=dayKey(now),prior=state.challenges.daily;
    return prior.date>=today?prior:{date:today,cleared:[]};
  }
  function challengeCards(state,now=Date.now()){
    const daily=dailyState(state,now);
    const make=(id,title,description,level,mode,waves,reward,open,completed,extra={})=>
      ({id,title,description,level,mode,waves,reward,open,completed,...extra});
    const dailyCard=(id,title,desc,level,wave,reward)=>make(id,title,desc,level,'daily',[wave],reward,!daily.cleared.includes(id),daily.cleared.includes(id),{date:daily.date});
    const bossCard=(id,title,desc,level,wave,reward,need)=>make(id,title,desc,level,'boss',[wave],reward,Boolean(state.clears[need])&&!state.challenges.bosses.includes(id),state.challenges.bosses.includes(id),{requires:get(need).title});
    const floor=Math.min(towerLimit,state.challenges.tower+1),difficulty=Math.log2(1+floor);
    const tower=make('tower','無盡試煉 · 第 '+floor+' 層','每層獨立戰鬥，通關後解鎖下一層。',Math.min(60,Math.ceil(5+floor*.6)),'tower',
      [advanced('試煉守將','試',Math.round(190+floor*25+difficulty*45),Math.min(6,2+Math.floor(floor/8)),Math.round(32+floor*3+difficulty*5),'#c5a8ed')],
      {tickets:floor%5===0?3:0,manuals:25+Math.min(300,floor*5),...(floor%5===0?{gearLevel:Math.min(9,Math.floor(floor/5)),gearFirst:true}:{})},
      state.challenges.tower<towerLimit,state.challenges.tower>=towerLimit,{floor});
    return [
      dailyCard('daily-manuals','兵書演武','每日一次通關獎勵。',5,advanced('演武教頭','書',240,2,34,'#d6bc84'),{manuals:180}),
      dailyCard('daily-gear','軍械秘境','每日取得兩件套裝裝備，至少一件紫色。',8,advanced('軍械守衛','械',300,3,42,'#86bdb9'),{gearLevel:3,gearFirst:true}),
      dailyCard('daily-fragments','名將試煉','獲得開戰時首位實際上陣武將的 10 枚碎片。',10,advanced('試煉武將','將',320,3,45,'#b5a0d9'),{fragments:10}),
      bossCard('boss-lubu','無雙呂布','通過虎牢關後開放，一次性首勝獎勵。',15,advanced('呂布','呂',520,4,70,'#e68c68'),{tickets:8,manuals:260,gearLevel:4,gearFirst:true},'hulao'),
      bossCard('boss-cao','魏武曹操','通過赤壁後開放，一次性首勝獎勵。',28,advanced('曹操','曹',760,4,90,'#8ca5d4'),{tickets:12,manuals:420,gearLevel:6,gearFirst:true},'chibi'),
      bossCard('boss-sima','冢虎司馬懿','通過五丈原後開放，一次性首勝獎勵。',48,advanced('司馬懿','司',1050,5,120,'#a28edb'),{tickets:18,manuals:700,gearLevel:9,gearFirst:true},'wuzhang'),
      tower
    ];
  }
  function getChallenge(state,id,now=Date.now()){return challengeCards(state,now).find(c=>c.id===id);}
  function clearChallenge(state,attempt,now=Date.now()){
    const current=getChallenge(state,attempt?.id,now);
    if(!current?.open||current.mode!==attempt.mode||current.date!==attempt.date||current.floor!==attempt.floor)return null;
    if(current.mode==='daily'){
      state.challenges.daily={date:current.date,cleared:[...dailyState(state,now).cleared,current.id]};
    }else if(current.mode==='boss')state.challenges.bosses.push(current.id);
    else state.challenges.tower=current.floor;
    return {id:current.id,mode:current.mode,reward:{...current.reward},floor:current.floor};
  }
  const get=id=>chapters.find(c=>c.id===id);
  const index=id=>chapters.findIndex(c=>c.id===id);
  function restore(raw){
    const state=initial();
    for(const c of chapters){
      const entry=raw?.clears?.[c.id];
      if(!Number.isSafeInteger(entry?.count)||entry.count<1||!Number.isSafeInteger(entry.bestMs)||entry.bestMs<0)break;
      state.clears[c.id]={count:entry.count,bestMs:entry.bestMs};
    }
    const source=raw?.challenges;
    if(typeof source?.daily?.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(source.daily.date)){
      state.challenges.daily={date:source.daily.date,cleared:[...new Set((Array.isArray(source.daily.cleared)?source.daily.cleared:[]).filter(id=>dailyIds.includes(id)))]};
    }
    state.challenges.bosses=[...new Set((Array.isArray(source?.bosses)?source.bosses:[]).filter(id=>bossIds.includes(id)))];
    if(Number.isSafeInteger(source?.tower)&&source.tower>=0)state.challenges.tower=Math.min(towerLimit,source.tower);
    return state;
  }
  function unlocked(state,id){
    const i=index(id);
    return i>=0&&(i===0||Boolean(state.clears[chapters[i-1].id]));
  }
  function next(id){const i=index(id);return i<0?null:chapters[i+1]??null;}
  function clear(state,id,time){
    const chapter=get(id);
    if(!chapter||!unlocked(state,id)||!Number.isFinite(time)||time<0)return null;
    const ms=Math.round(time),prior=state.clears[id];
    if(!Number.isSafeInteger(ms))return null;
    const first=!prior;
    state.clears[id]={count:(prior?.count??0)+1,bestMs:Math.min(prior?.bestMs??ms,ms)};
    return {id,first,reward:{...(first?chapter.first:chapter.repeat)},next:first?next(id)?.id??null:null,bestMs:state.clears[id].bestMs};
  }
  function maxHp(wave,partySize){return wave.hp+wave.extraHp*(Math.max(1,Math.min(3,partySize))-1);}
  const api={challengeCards,getChallenge,clearChallenge,dayKey,chapters,get,index,next,initial,restore,unlocked,clear,maxHp};
  if(typeof module==='object')module.exports=api;
  else root.SangoCampaign=api;
})(globalThis);
