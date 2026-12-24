((root)=>{
  'use strict';
  const calendar=typeof module==='object'?require('./campaign-model'):root.SangoCampaign;
  const court=typeof module==='object'?require('./court-model'):root.SangoCourt;
  const day=calendar.dayKey;
  const labels={grain:'糧草',silver:'銀兩',manuals:'兵書',people:'民心',army:'軍心'};
  const temperaments={
    benevolent:['仁厚','百姓若不能安居，誰來守這座城？','liu-bei zhao-yun li-dian lu-su sun-quan liao-hua'],
    valiant:['勇烈','兵貴神速，莫讓前線將士苦等。','zhang-fei lu-bu ma-chao sun-ce gan-ning wei-yan hua-xiong xiahou-dun'],
    loyal:['忠義','將士以命相託，朝廷當先守信。','guan-yu guan-ping zhou-cang dian-wei xu-chu zhou-tai huang-gai taishi-ci'],
    wise:['深謀','今日多作一分準備，來日便少折一兵。','zhuge-liang sima-yi guo-jia pang-tong chen-gong zhou-yu lu-xun jiang-wei cao-cao'],
    steady:['持重','先清點庫存，留足轉圜的餘地。','']
  };
  function trait(hero){
    return Object.keys(temperaments).find(k=>temperaments[k][2].split(' ').includes(hero.id))||
      (hero.royal?(hero.stats.intelligence>hero.stats.might?'wise':'valiant'):'steady');
  }
  // Each decree has an immediate cost and a report delivered on the next Taiwan date.
  const option=(label,voices,change,report,later)=>({label,voices,change,report,later});
  const proposals=[
    ['drought','司徒','旱田求糧','城南三村連月無雨，村民已煮了留種的穀子。附近駐軍也在等下一批口糧。',[
      option('開倉分糧',['benevolent','loyal'],{grain:-120,people:8},'災戶得以留鄉，合力重修了舊渠。',{grain:165}),
      option('募工鑿井',['wise','steady'],{silver:-90,people:4},'井水湧出，老農獻上灌田之法。',{grain:100,manuals:15}),
      option('先保軍糧',['valiant'],{army:5,people:-5},'守軍補足了口糧，兩村人家卻遷往他郡。',{grain:45})]],
    ['watch','太尉','烽臺夜火','一夜之間，北山三處烽臺相繼亮起。斥候回報，山道上只有一行車轍。',[
      option('騎兵連夜追查',['valiant','loyal'],{grain:-80,army:7},'騎兵循車轍追至山寨，繳回遭劫的稅銀。',{silver:110}),
      option('派細作混入商隊',['wise'],{silver:-60,army:2},'細作查明接頭暗語，抄回一冊敵軍陣圖。',{manuals:30}),
      option('疏散山民，閉關待援',['benevolent','steady'],{people:4,army:-3},'山民平安歸村，送來家藏的乾糧。',{grain:55})]],
    ['bridge','司空','斷橋爭渡','暴雨沖垮石橋。兩岸商旅爭上渡船，運往軍營的箭材也堵在碼頭。',[
      option('徵船先渡軍需',['valiant','loyal'],{army:6,people:-3},'箭材及時送達，營中整編操典。',{manuals:16}),
      option('官府出資架浮橋',['benevolent','wise'],{silver:-130,people:7,army:2},'浮橋貫通兩岸，商旅補繳積欠的關稅。',{silver:165}),
      option('許商會承辦渡運',['steady'],{silver:75,people:-4},'船資上漲，市民請求官府重新定價。',{people:-2})]],
    ['veteran','大將軍','老卒歸鄉','一隊老卒服役已滿，守將卻說新兵尚不能獨當一面。營門外，家人已候了三日。',[
      option('依約卸甲，發給路費',['benevolent','loyal'],{silver:-85,people:6,army:3},'老卒在鄉里教習弓術，自發結成鄉勇。',{manuals:20}),
      option('重賞願留營者',['valiant'],{silver:-110,army:8},'老卒帶隊巡山，追回遺失的輜重。',{grain:145}),
      option('輪班教授新兵',['wise','steady'],{people:-2,army:3},'軍中編成新兵手冊，分發各營。',{manuals:12})]],
    ['books','太傅','孤本入朝','流亡學者帶來一箱殘卷，內有兵法與農書。書院人手只夠先修一部。',[
      option('抄錄農書，分送村落',['benevolent'],{silver:-55,people:5},'農戶依書選種，交回多餘的種糧。',{grain:125}),
      option('請宿將校訂兵法',['valiant','wise'],{silver:-75,army:4},'宿將比對戰例，補全殘缺陣法。',{manuals:26}),
      option('將原卷交還學者保管',['steady','loyal'],{people:2},'學者感念朝廷守信，寄來手抄本。',{manuals:8})]],
    ['market','御史臺','市井短秤','城中糧價陡漲，數十戶指控糧商私改斗秤。商人卻稱是軍需官授意。',[
      option('查封涉案貨棧',['valiant'],{grain:95,people:-4},'貨棧封閉，軍市一時無糧可買。',{army:-2}),
      option('派御史對查帳簿',['loyal','wise'],{silver:-65,army:3},'御史追回贓款，並將主犯移交審理。',{silver:105,people:4}),
      option('設公秤，平價售糧',['steady','benevolent'],{grain:-75,people:6},'市價回穩，百姓陸續回市交易。',{silver:85})]]
  ].map(([id,office,title,body,options])=>({id,office,title,body,options}));
  const byId=new Map(proposals.map(p=>[p.id,p]));
  const argumentsByCase={
    drought:['若連種糧都吃盡，明春便無田可種。','南村有舊井，復挖可解長久之困。','軍中一旦斷糧，城南便無人把守。'],
    watch:['趁車轍還在，今夜就能追上。','孤車引三烽，恐有人誘我出關。','山道狹窄，先讓百姓撤下來。'],
    bridge:['箭材晚到一日，前營便少一分勝算。','架橋後軍民可並行，無須爭船。','商會有船有人，何必再動國庫？'],
    veteran:['今日失信於老卒，明日誰肯從軍？','讓願戰者留下，重賞方能服眾。','老卒輪流授藝，營中不致青黃不接。'],
    books:['農書早一日送到，便趕得上春耕。','老將尚在，可辨書中陣法真偽。','亂世護書不易，切勿寒了獻書人的心。'],
    market:['遲疑半日，贓糧恐已轉運出城。','先核對軍帳，才知是誰在背後授意。','市口立一桿公秤，百姓立刻能驗明斤兩。']
  };
  const initial=()=>({people:50,army:50,date:'',decisions:{},memory:{},records:[]});
  const clamp=n=>Math.max(0,Math.min(100,n));
  const meter=n=>Number.isInteger(n)?clamp(n):50;
  const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<8640000000000000-28800000;
  const kinds=['朝政','回報','人事','征戰','奇遇','王朝','風雲','武將行動'];
  function restore(raw,heroes){
    const r=initial();
    if(!raw)return r;
    r.people=meter(raw.people);r.army=meter(raw.army);
    if(/^\d{4}-\d\d-\d\d$/.test(raw.date)){
      r.date=raw.date;
      for(const p of agenda(r.date)){
        const choice=raw.decisions?.[p.id];
        if(Number.isInteger(choice)&&p.options[choice])r.decisions[p.id]=choice;
      }
    }
    for(const hero of heroes){
      const m=raw.memory?.[hero.id];
      if(m&&Array.isArray(m.events))r.memory[hero.id]={trust:meter(m.trust),events:m.events.filter(e=>
        validTime(e?.at)&&byId.has(e.id)&&Number.isInteger(e.choice)&&byId.get(e.id).options[e.choice]&&
        Number.isInteger(e.delta)&&Math.abs(e.delta)<=10).slice(0,12)};
    }
    if(Array.isArray(raw.records))r.records=raw.records.filter(e=>validTime(e?.at)&&kinds.includes(e.kind)&&
      typeof e.title==='string'&&typeof e.text==='string').slice(0,500).map(e=>({
        at:e.at,kind:e.kind,title:e.title.slice(0,80),text:e.text.slice(0,500)
      }));
    return r;
  }
  function record(state,kind,title,text,at=Date.now()){
    const r=state.reign??=initial();
    r.records.unshift({at,kind,title,text});
    if(r.records.length>500)r.records.length=500;
  }
  function agenda(date){
    const seed=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
    if(!Number.isFinite(seed))return [];
    return [0,2,5].map(n=>proposals[(Math.abs(seed)*5+n)%6]);
  }
  const describe=change=>Object.entries(change).map(([k,v])=>labels[k]+' '+(v>=0?'+':'')+v).join('　');
  function apply(s,change){
    const actual={};
    for(const [k,n] of Object.entries(change)){
      const target=k==='manuals'?s:k==='army'||k==='people'?s.reign:s.city;
      const start=target[k];
      target[k]=target===s.reign?clamp(start+n):start+n;
      actual[k]=target[k]-start;
    }
    return describe(actual);
  }
  function settle(s,now=Date.now()){
    const r=s.reign;
    if(!r?.date||r.date>=day(now))return false;
    for(const [id,index] of Object.entries(r.decisions)){
      const p=byId.get(id),o=p.options[index];
      record(s,'回報',p.title+' · '+o.label,o.report+' '+apply(s,o.later),now);
    }
    if(Object.keys(r.decisions).length)for(const [stat,name,resource] of [['people','民心','silver'],['army','軍心','grain']]){
      if(r[stat]>=60)record(s,'回報',name+'振奮',apply(s,{[resource]:60}),now);
      else if(r[stat]<=40)record(s,'回報',name+'低落','朝廷撥款安撫。'+apply(s,{[resource]:-Math.min(30,s.city[resource])}),now);
    }
    r.date='';r.decisions={};
    return true;
  }
  function profile(r,hero){
    const key=trait(hero),[name,reason]=temperaments[key];
    const m=r.memory[hero.id]||{trust:50,events:[]};
    return {hero,key,name,reason,trust:m.trust,events:m.events.map(e=>{
      const p=byId.get(e.id);
      const vote=p.options.findIndex(o=>o.voices.includes(key));
      return {...e,title:p.title,decision:p.options[e.choice].label,advice:p.options[vote].label,accepted:vote===e.choice};
    })};
  }
  function status(s,heroes,now=Date.now()){
    const r=s.reign||initial(),date=day(now);
    const profiles=heroes.map(h=>profile(r,h));
    const officers=court.definitions.flatMap(o=>{
      const person=profiles.find(p=>p.hero.id===s.court[o.id]);
      return person?[{...person,office:o.name}]:[];
    });
    const candidates=[...officers,...profiles.filter(p=>!officers.some(o=>o.hero.id===p.hero.id))];
    const items=agenda(date).map(p=>{
      const voices=[];
      const ordered=[...candidates.filter(v=>v.office===p.office),...candidates.filter(v=>v.office!==p.office)];
      for(const v of ordered){
        const vote=p.options.findIndex(o=>o.voices.includes(v.key));
        if(voices.length===3||voices.some(a=>a.vote===vote))continue;
        voices.push({...v,vote,argument:argumentsByCase[p.id][vote]});
      }
      const choices=p.options.map((o,index)=>{
        const cost=Object.keys(o.change).find(k=>['grain','silver'].includes(k)&&s.city[k]+o.change[k]<0);
        const ally=voices.find(v=>v.vote===index&&v.trust>=60);
        return {label:o.label,effect:describe(o.change),bonus:ally?.hero.name,blocked:cost?labels[cost]+'不足':''};
      });
      return {id:p.id,office:p.office,title:p.title,body:p.body,voices,choices,choice:r.date===date?r.decisions[p.id]:undefined};
    });
    return {date,items,profiles,people:r.people,army:r.army,records:r.records.slice(),pending:items.filter(p=>p.choice===undefined).length};
  }
  function decide(s,heroes,date,id,index,now=Date.now()){
    if(date!==day(now)||s.reign?.date>date||!Number.isInteger(index))return null;
    const pending=agenda(date).find(p=>p.id===id);
    if(!pending?.options[index]||s.reign?.date===date&&Object.hasOwn(s.reign.decisions,id))return null;
    settle(s,now);
    const p=status(s,heroes,now).items.find(p=>p.id===id),choice=p.choices[index];
    if(choice.blocked)return null;
    const r=s.reign??=initial();
    r.date=date;r.decisions[id]=index;
    const effects=apply(s,pending.options[index].change);
    const reactions=p.voices.map(v=>{
      const m=r.memory[v.hero.id]??={trust:50,events:[]};
      const before=m.trust;
      m.trust=clamp(before+(v.vote===index?6:-4));
      const delta=m.trust-before;
      m.events.unshift({at:now,id,choice:index,delta});
      m.events.length=Math.min(12,m.events.length);
      return v.hero.name+'信任 '+(delta>=0?'+':'')+delta;
    });
    if(choice.bonus)reactions.push(choice.bonus+'主動整理施政心得，'+apply(s,{manuals:10}));
    const text='御批「'+choice.label+'」。'+effects+(reactions.length?'。'+reactions.join('、'):'');
    record(s,'朝政',p.title,text,now);
    return text;
  }
  const api={initial,restore,record,settle,status,decide,kinds,trait,profile,apply,describe,proposal:id=>byId.get(id)};
  if(typeof module==='object')module.exports=api;else root.SangoReign=api;
})(typeof window==='undefined'?globalThis:window);
