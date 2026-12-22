((root)=>{
  'use strict';
  const consorts=Object.freeze([
    Object.freeze({id:'empress',name:'沈昭華',rank:'皇后',residence:'鳳儀殿',portrait:'empress',temperament:'端莊持重',description:'統理六宮，擅長禮儀與宮務。'}),
    Object.freeze({id:'jade',name:'柳清瑤',rank:'貴妃',residence:'清芷殿',portrait:'jade',temperament:'聰慧嫻雅',description:'精通詩書琴藝，性情沉靜。'}),
    Object.freeze({id:'lotus',name:'蘇婉寧',rank:'淑妃',residence:'蘭馨殿',portrait:'lotus',temperament:'溫婉明朗',description:'喜愛花木與丹青，待人親和。'})
  ]);
  const originalBeauties=Object.freeze([{"id":"xishi","name":"西施","rank":"麗嬪","residence":"浣紗閣","portrait":"xishi","temperament":"清麗婉約","description":"水鄉佳人，喜愛泛舟與賞荷。","requirement":"占領吳郡","kind":"city","target":"wujun","cost":{"silver":500,"manuals":30},"responses":{"greet":"願陛下今日如春水般順遂。","talk":"故鄉溪畔的荷花，想必也已盛開。","gift":"此物清雅，妾自當珍藏。","feast":"願與陛下共賞江南煙雨。"}},{"id":"diaochan","name":"貂蟬","rank":"華嬪","residence":"閉月樓","portrait":"diaochan","temperament":"靈巧慧黠","description":"擅長舞樂，舉止從容，風姿翩然。","requirement":"占領洛陽","kind":"city","target":"luoyang","cost":{"silver":800,"manuals":50},"responses":{"greet":"妾恭迎陛下。","talk":"舞樂之間，也有進退之道。","gift":"陛下的心意，妾已收下。","feast":"今夜月色甚好，願獻上一舞。"}},{"id":"caiwenji","name":"蔡文姬","rank":"文嬪","residence":"聽琴閣","portrait":"caiwenji","temperament":"博學雅致","description":"精於音律與詩文，常在書閣撫琴。","requirement":"主城軍機處達 Lv.3","kind":"academy","target":3,"cost":{"silver":300,"manuals":50},"responses":{"greet":"願陛下諸事安泰。","talk":"妾近日研讀古籍，頗有所得。","gift":"多謝陛下垂念，妾定珍惜。","feast":"新譜一曲，正盼陛下共賞。"}},{"id":"zhenji","name":"甄姬","rank":"宓嬪","residence":"洛水殿","portrait":"zhenji","temperament":"端雅沉靜","description":"風韻典雅，喜讀詩賦與賞花。","requirement":"占領鄴城","kind":"city","target":"ye","cost":{"silver":700,"manuals":40},"responses":{"greet":"承蒙陛下惦念，妾心甚慰。","talk":"洛水花影，正可入詩。","gift":"妾願以詩相贈，答謝陛下。","feast":"花間小宴，最是自在。"}},{"id":"chenyuanyuan","name":"陳圓圓","rank":"樂嬪","residence":"梨園軒","portrait":"chenyuanyuan","temperament":"明麗多才","description":"能歌善舞，尤擅江南小曲。","requirement":"完成並領取武將遊歷獎勵 5 次","kind":"journeys","target":5,"cost":{"silver":500,"manuals":30},"responses":{"greet":"陛下今日可好？","talk":"江南戲曲，別有一番意趣。","gift":"謝陛下賞賜，妾甚歡喜。","feast":"江南新曲已備，願為陛下解憂。"}}].map(c=>Object.freeze({...c,cost:Object.freeze(c.cost),responses:Object.freeze(c.responses)})));
  const newBeauties=Object.freeze([
    ['wangzhaojun','王昭君','昭嬪','雁回殿','沉靜堅毅','擅長琴曲與雅樂，性情沉著。','selection',1,'名姝選秀',1200,80,'雁聲悠遠，願此曲為陛下解憂。'],
    ['yangyuhuan','楊玉環','華嬪','霓裳殿','雍容華貴','精通舞樂，常於宮苑撫琴賞花。','selection',1,'名姝選秀',1200,80,'新排一曲霓裳，盼與陛下共賞。'],
    ['daqiao','大喬','喬嬪','皖月閣','溫雅賢淑','善理宮務，擅長詩書與待客。','city','lujiang','占領廬江',800,50,'廬江月色甚美，恰可入詩。'],
    ['xiaoqiao','小喬','雅嬪','琴溪閣','靈動聰慧','喜愛音律，善以琴聲怡人。','journeys',10,'完成並領取武將遊歷獎勵 10 次',800,50,'今日新習琴譜，願彈奏一曲。'],
    ['sunshangxiang','孫尚香','武嬪','弓月殿','英姿果決','擅長弓術與兵法，氣度爽朗。','city','jianye','占領建業',900,60,'妾近日練弓頗有所得，願分享此中妙趣。'],
    ['bulianshi','步練師','淑嬪','清和殿','恭謹平和','擅長照料宮務，性情寬厚。','selection',1,'名姝選秀',500,30,'宮中諸事已備，願陛下安心。'],
    ['fan','樊夫人','雅嬪','碧華軒','端麗清雅','善於丹青與花藝，舉止從容。','selection',1,'名姝選秀',500,30,'妾近日作畫，願與陛下同賞。'],
    ['mi','糜夫人','德嬪','蘭雪殿','溫厚堅定','重情重義，擅理家事。','selection',1,'名姝選秀',500,30,'願宮中上下和樂，諸事安穩。']
  ].map(([id,name,rank,residence,temperament,description,kind,target,requirement,silver,manuals,talk])=>Object.freeze({id,name,rank,residence,portrait:id,temperament,description,kind,target,requirement,cost:Object.freeze({silver,manuals}),responses:Object.freeze({greet:'妾恭迎陛下，願今日安泰。',talk,gift:'多謝陛下賞賜，妾定珍惜。',feast:'願與陛下共度這般良辰。'})})));
  const beauties=Object.freeze([...originalBeauties,...newBeauties]);
  const allConsorts=[...consorts,...beauties];
  const ownedConsorts=state=>allConsorts.filter(c=>consorts.includes(c)||state.recruited?.includes(c.id));
  const selectionRules=Object.freeze({offers:3,refreshCost:150,maxRefresh:3});
  const freshSelection=()=>({day:-1,rolls:0,offers:[],recruited:null});
  const selectionPool=state=>beauties.filter(c=>c.kind==='selection'&&!state.recruited?.includes(c.id));
  const currentSelection=(state,now)=>state.selection?.day>=dayKey(now)?state.selection:freshSelection();
  function selectionQuote(state,resources={},now=Date.now()){
    const s=currentSelection(state,now),remaining=selectionPool(state).length,cost=s.rolls?selectionRules.refreshCost:0;
    const reason=!remaining?'complete':s.recruited?'daily':s.rolls>=1+selectionRules.maxRefresh?'limit':s.rolls&&s.offers.length>=remaining?'allOffered':(resources.diamonds??0)<cost?'resources':null;
    return {allowed:!reason,reason,cost,remaining,rolls:s.rolls,maxRefresh:selectionRules.maxRefresh};
  }
  function drawSelection(state,resources,now=Date.now(),random=Math.random){
    const q=selectionQuote(state,resources,now);if(!q.allowed)return null;
    const prev=currentSelection(state,now),pool=selectionPool(state),offers=[];
    while(pool.length&&offers.length<selectionRules.offers){const candidates=!offers.length&&prev.offers.length?pool.filter(c=>!prev.offers.includes(c.id)):pool,choices=candidates.length?candidates:pool,weights=choices.map(c=>profiles[c.id].quality==='orange'?1:5),total=weights.reduce((a,b)=>a+b,0);let roll=random()*total;let index=weights.findIndex(w=>(roll-=w)<0);if(index<0)index=choices.length-1;const picked=choices[index];offers.push(picked.id);pool.splice(pool.indexOf(picked),1);}
    resources.diamonds=(resources.diamonds??0)-q.cost;state.selection={day:Math.max(dayKey(now),prev.day),rolls:prev.rolls+1,offers,recruited:null};return [...offers];
  }
  function restoreSelection(raw,recruited){
    const d=freshSelection();if(!Number.isSafeInteger(raw?.day)||raw.day<0)return d;
    d.day=raw.day;d.rolls=Number.isSafeInteger(raw.rolls)?Math.max(0,Math.min(1+selectionRules.maxRefresh,raw.rolls)):0;
    if(d.rolls&&beauties.some(c=>c.kind==='selection'&&c.id===raw.recruited)&&recruited.includes(raw.recruited))d.recruited=raw.recruited;
    if(d.rolls&&!d.recruited&&Array.isArray(raw.offers))d.offers=[...new Set(raw.offers.filter(id=>beauties.some(c=>c.kind==='selection'&&c.id===id)&&!recruited.includes(id)))].slice(0,selectionRules.offers);return d;
  }
  function selectionStatus(state,resources,now){const s=currentSelection(state,now);return {...selectionQuote(state,resources,now),rules:selectionRules,offers:[...s.offers],recruited:s.recruited};}
  function beautyQuote(state,id,context={},resources={},now=Date.now()){
    const c=beauties.find(c=>c.id===id);if(!c)return {allowed:false,reason:'invalid'};
    const recruited=state.recruited?.includes(id)??false;
    const selection=currentSelection(state,now),progress=c.kind==='selection'?(!selection.recruited&&selection.offers.includes(id)?1:0):c.kind==='city'?(context.owned?.includes(c.target)?1:0):c.kind==='academy'?(context.academy??0):(context.journeys??0);
    const goal=c.kind==='city'?1:c.target;
    const reason=recruited?'owned':progress<goal?'locked':Object.entries(c.cost).some(([k,n])=>(resources[k]??0)<n)?'resources':null;
    return {allowed:!reason,reason,progress:Math.min(progress,goal),goal,recruited};
  }
  function recruitBeauty(state,id,context,resources,now=Date.now()){
    if(!beautyQuote(state,id,context,resources,now).allowed)return false;
    const c=beauties.find(c=>c.id===id);
    for(const [k,n] of Object.entries(c.cost))resources[k]-=n;
    state.recruited??=[];state.recruited.push(id);state.relationships[id]=relationship();if(c.kind==='selection'){state.selection.recruited=id;state.selection.offers=[];}return true;
  }
  const interactions=Object.freeze({
    greet:Object.freeze({name:'請安問候',gain:5,cost:Object.freeze({}),responses:Object.freeze({empress:'陛下日理萬機，還請保重龍體。',jade:'今日得見陛下，心中甚是歡喜。',lotus:'御園花開正好，願陛下今日順心。'})}),
    talk:Object.freeze({name:'談心',gain:8,cost:Object.freeze({silver:50}),responses:Object.freeze({empress:'願與陛下分憂，共理宮中諸事。',jade:'臣妾新讀了幾篇詩文，正想與陛下分享。',lotus:'與陛下閒話片刻，便覺得格外自在。'})}),
    gift:Object.freeze({name:'賞賜',gain:15,cost:Object.freeze({silver:200}),responses:Object.freeze({empress:'臣妾謝陛下賞賜，定不負厚愛。',jade:'這份心意，臣妾會妥善珍藏。',lotus:'多謝陛下惦記，臣妾甚喜。'})}),
    feast:Object.freeze({name:'宮中小宴',gain:12,cost:Object.freeze({grain:100,silver:150}),responses:Object.freeze({empress:'今日小宴甚歡，願宮中常有這般和樂。',jade:'琴聲與佳餚相伴，實是難得良辰。',lotus:'花香盈席，與陛下同樂，令人心暖。'})})
  });
  const dayKey=now=>Math.floor((now+28800000)/86400000),maxAffinity=100;
  const relationship=()=>({affinity:20,days:{},last:null});
  const rankNames=Object.freeze(['才人','貴人','嬪','妃','貴妃','皇貴妃','皇后']);
  const rankRules=Object.freeze([{affinity:0,silver:0},{affinity:30,silver:200},{affinity:40,silver:400},{affinity:55,silver:600},{affinity:70,silver:1000},{affinity:90,silver:1500}].map(Object.freeze));
  const baseRank=id=>id==='empress'?6:id==='jade'?4:id==='lotus'?3:2;
  const rankLevel=(state,id)=>state.relationships?.[id]?.rankLevel??baseRank(id);
  const rankTitle=(state,c)=>rankLevel(state,c.id)===baseRank(c.id)?c.rank:rankNames[rankLevel(state,c.id)];
  function promotionQuote(state,id,resources={}){
    const c=ownedConsorts(state).find(c=>c.id===id);if(!c)return {allowed:false,reason:'invalid'};
    const level=rankLevel(state,id);
    if(level>=5)return {allowed:false,reason:'max'};
    const next=rankRules[level+1],reason=state.relationships[id].affinity<next.affinity?'affinity':(resources.silver??0)<next.silver?'resources':null;
    return {allowed:!reason,reason,nextRank:rankNames[level+1],affinity:next.affinity,cost:{silver:next.silver}};
  }
  function promote(state,id,resources){
    const q=promotionQuote(state,id,resources);if(!q.allowed)return false;
    resources.silver-=q.cost.silver;state.relationships[id].rankLevel=rankLevel(state,id)+1;return true;
  }
  // Consort talents and active palace duties are independent of court offices.
  const talents=Object.freeze(Object.fromEntries(Object.entries({
    empress:{name:'鳳儀掌政',stat:'buildSpeed',label:'主城建設時間減免',step:2},
    jade:{name:'清心研策',stat:'research',label:'研究時間減免',step:1},
    lotus:{name:'蘭苑豐收',stat:'grain',label:'糧草產量',step:2},
    xishi:{name:'浣紗理財',stat:'silver',label:'銀兩產量',step:2},
    diaochan:{name:'閉月鼓舞',stat:'attack',label:'部隊攻擊',step:1},
    caiwenji:{name:'胡笳文韜',stat:'manuals',label:'兵書產量',step:2},
    zhenji:{name:'洛水護軍',stat:'defense',label:'部隊防禦',step:1},
    chenyuanyuan:{name:'梨園振旅',stat:'marchSpeed',label:'行軍速度',step:2},
    wangzhaojun:{name:'雁門通途',stat:'marchSpeed',label:'行軍速度',step:2},yangyuhuan:{name:'霓裳納貢',stat:'silver',label:'銀兩產量',step:2},
    daqiao:{name:'皖月安民',stat:'grain',label:'糧草產量',step:2},xiaoqiao:{name:'琴溪研策',stat:'research',label:'研究時間減免',step:1},
    sunshangxiang:{name:'弓月振軍',stat:'attack',label:'部隊攻擊',step:1},bulianshi:{name:'清和理政',stat:'buildSpeed',label:'主城建設時間減免',step:2},
    fan:{name:'碧華文韜',stat:'manuals',label:'兵書產量',step:2},mi:{name:'蘭雪護軍',stat:'defense',label:'部隊防禦',step:1}
  }).map(([id,v])=>[id,Object.freeze(v)])));
  const dutyRules=Object.freeze({limit:3,maxLevel:5,affinity:Object.freeze([40,55,70,85,100]),rank:Object.freeze([2,2,2,3,4])});
  const freshDuties=()=>({levels:{},active:[],claimDay:-1});
  const dutyData=state=>state.duties??freshDuties();
  function talentQuote(state,id,resources={}){
    if(!ownedConsorts(state).some(c=>c.id===id))return {allowed:false,reason:'invalid'};
    const def=talents[id],level=dutyData(state).levels[id]??0,next=level+1,cost={silver:300*next,manuals:20*next};
    const affinity=dutyRules.affinity[level],rank=dutyRules.rank[level];
    const reason=level>=dutyRules.maxLevel?'max':state.relationships[id].affinity<affinity?'affinity':rankLevel(state,id)<rank?'rank':Object.entries(cost).some(([k,v])=>(resources[k]??0)<v)?'resources':null;
    return {...def,level,next:reason==='max'?null:next,affinity,rank:rankNames[rank]??null,cost,bonus:level*def.step,treasureBonus:exclusiveDutyBonus(state,id),allowed:!reason,reason};
  }
  function trainTalent(state,id,resources){
    const q=talentQuote(state,id,resources);if(!q.allowed)return false;
    for(const [k,n] of Object.entries(q.cost))resources[k]-=n;
    state.duties??=freshDuties();state.duties.levels[id]=q.next;return true;
  }
  function assignDuty(state,id,on){
    if(typeof on!=='boolean'||!ownedConsorts(state).some(c=>c.id===id))return false;
    const d=dutyData(state),active=d.active.includes(id);
    if(on===active||on&&(!d.levels[id]||d.active.length>=dutyRules.limit))return false;
    state.duties??=d;if(on)d.active.push(id);else d.active=d.active.filter(v=>v!==id);return true;
  }
  function dutyBenefits(state){
    const d=dutyData(state),b={grain:0,silver:0,manuals:0,buildSpeed:0,research:0,attack:0,defense:0,marchSpeed:0};
    for(const id of d.active){const t=talents[id];if(t&&d.levels[id])b[t.stat]+=d.levels[id]*t.step+exclusiveDutyBonus(state,id);}
    return b;
  }
  function giftQuote(state,now=Date.now()){
    const d=dutyData(state),total=d.active.reduce((sum,id)=>sum+(d.levels[id]??0),0);
    const reason=!total?'empty':d.claimDay>=dayKey(now)?'daily':null;
    return {allowed:!reason,reason,reward:{grain:total*100,silver:total*100,manuals:total*5}};
  }
  function claimDutyGift(state,resources,now=Date.now()){
    const q=giftQuote(state,now);if(!q.allowed)return null;
    for(const [k,v] of Object.entries(q.reward))resources[k]=(resources[k]??0)+v;
    state.duties.claimDay=dayKey(now);return q.reward;
  }
  function restoreDuties(raw,owned,rels){
    const d=freshDuties();
    for(const c of owned){const n=raw?.levels?.[c.id];if(Number.isInteger(n)&&n>0&&n<=dutyRules.maxLevel&&rels[c.id].affinity>=dutyRules.affinity[n-1]&&(rels[c.id].rankLevel??baseRank(c.id))>=dutyRules.rank[n-1])d.levels[c.id]=n;}
    if(Array.isArray(raw?.active))d.active=[...new Set(raw.active.filter(id=>typeof id==='string'&&Object.hasOwn(d.levels,id)))].slice(0,dutyRules.limit);
    if(Number.isSafeInteger(raw?.claimDay)&&raw.claimDay>=-1)d.claimDay=raw.claimDay;
    return d;
  }
  function dutyStatus(state,resources,now){
    const d=dutyData(state);return {limit:dutyRules.limit,used:d.active.length,benefits:dutyBenefits(state),gift:giftQuote(state,now),members:ownedConsorts(state).map(c=>({...c,rank:rankTitle(state,c),affinity:state.relationships[c.id].affinity,active:d.active.includes(c.id),talent:talentQuote(state,c.id,resources)}))};
  }
  const responseFor=(id,action)=>interactions[action].responses[id]??beauties.find(c=>c.id===id)?.responses[action];
  const relationships=()=>Object.fromEntries(consorts.map(c=>[c.id,relationship()]));
  // Palace treasures use a separate inventory so they never consume or equip military gear.
  const treasureCatalog=Object.freeze(Object.fromEntries([
    ['silk','素錦香囊','blue','charm',2,null,'囊'],['brush','青竹筆','blue','intelligence',2,null,'筆'],
    ['jade-comb','青玉梳','purple','politics',3,null,'梳'],['fan','流雲扇','purple','command',3,null,'扇'],
    ['pearl','明珠佩','gold','charm',4,null,'佩'],['quill','紫檀書匣','gold','intelligence',4,null,'書'],
    ['phoenix','九鳳金冠','orange','politics',5,'empress','冠'],['jade-qin','清芷瑤琴','orange','intelligence',5,'jade','琴'],
    ['lotus-paint','蘭馨畫卷','orange','charm',5,'lotus','卷'],['xishi-jade','浣紗玉佩','orange','charm',5,'xishi','佩'],
    ['moon-hairpin','閉月金簪','orange','command',5,'diaochan','簪'],['jiaowei','焦尾琴','orange','intelligence',5,'caiwenji','琴'],
    ['luoshui-fan','洛神玉扇','orange','command',5,'zhenji','扇'],['pear-pipa','梨園琵琶','orange','charm',5,'chenyuanyuan','琶'],
    ['zhaojun-pipa','雁回琵琶','orange','charm',5,'wangzhaojun','琶'],['yuhuan-hairpin','霓裳珠簪','orange','charm',5,'yangyuhuan','簪'],
    ['daqiao-jade','皖月玉佩','orange','politics',5,'daqiao','佩'],['xiaoqiao-qin','琴溪琴','orange','intelligence',5,'xiaoqiao','琴'],
    ['xiang-bow','弓月玉弓','orange','might',5,'sunshangxiang','弓'],['bu-comb','清和玉梳','orange','politics',5,'bulianshi','梳'],
    ['fan-paint','碧華畫卷','orange','intelligence',5,'fan','卷'],['mi-jade','蘭雪玉佩','orange','command',5,'mi','佩']
  ].map(([id,name,quality,stat,base,exclusive,glyph])=>[id,Object.freeze({id,name,quality,stat,base,exclusive,glyph})])));
  const treasureRates=Object.freeze({blue:50,purple:30,gold:15,orange:5});
  const treasureSkills=Object.freeze({empress:'鳳冠理政',jade:'琴音通策',lotus:'蘭香沃土',xishi:'玉佩聚財',diaochan:'閉月鼓軍',caiwenji:'琴韻傳書',zhenji:'洛神護陣',chenyuanyuan:'梨園振旅',wangzhaojun:'雁回疾行',yangyuhuan:'霓裳聚珍',daqiao:'皖月豐收',xiaoqiao:'琴韻研策',sunshangxiang:'弓月鼓陣',bulianshi:'清和理政',fan:'碧華傳書',mi:'蘭雪守陣'});
  const treasureRules=Object.freeze({maxStars:5,oneCost:100,tenCost:900,duplicate:Object.freeze({blue:2,purple:3,gold:5,orange:10}),starBase:Object.freeze({blue:4,purple:6,gold:8,orange:12})});
  const freshTreasures=()=>({owned:{},equipped:{},essence:0,draws:0,freeDay:-1,last:[]});
  const treasureData=state=>state.treasures??freshTreasures();
  const knownTreasure=id=>typeof id==='string'&&Object.hasOwn(treasureCatalog,id);
  const canWear=(id,who)=>knownTreasure(id)&&(!treasureCatalog[id].exclusive||treasureCatalog[id].exclusive===who);
  const treasurePower=(id,stars)=>treasureCatalog[id].base+stars-1;
  function equippedTreasure(state,who){
    const d=treasureData(state),id=d.equipped[who];return knownTreasure(id)&&d.owned[id]?{id,stars:d.owned[id]}:null;
  }
  function exclusiveDutyBonus(state,who){const t=equippedTreasure(state,who);return t&&treasureCatalog[t.id].exclusive===who?t.stars:0;}
  function birthLineage(state,id){const p=consortProfile(state,id),treasure=equippedTreasure(state,id);return treasure?{...p,treasure}:p;}
  function treasureView(state,id){
    const d=treasureData(state),def=treasureCatalog[id],stars=d.owned[id]??0,wearer=Object.keys(d.equipped).find(k=>d.equipped[k]===id)??null;
    return {...def,stars,wearer,power:stars?treasurePower(id,stars):def.base,skill:stars&&def.exclusive?stars:0,skillName:def.exclusive?treasureSkills[def.exclusive]:null,skillLabel:def.exclusive?talents[def.exclusive].label:null};
  }
  function treasureDrawQuote(state,n,free,resources={},now=Date.now()){
    const d=treasureData(state),valid=[1,10].includes(n)&&typeof free==='boolean'&&(!free||n===1),cost=free?0:n===10?treasureRules.tenCost:treasureRules.oneCost;
    const reason=!valid?'invalid':free&&d.freeDay>=dayKey(now)?'daily':(resources.diamonds??0)<cost?'resources':null;return {allowed:!reason,reason,cost};
  }
  function drawPalaceTreasure(state,n,free,resources,now=Date.now(),random=Math.random){
    const q=treasureDrawQuote(state,n,free,resources,now);if(!q.allowed)return null;
    const d=treasureData(state),pool=Object.values(treasureCatalog),picked=[];
    const pick=quality=>{const candidates=pool.filter(c=>c.quality===quality);return candidates[Math.min(candidates.length-1,Math.max(0,Math.floor(random()*candidates.length)))];};
    for(let i=0;i<n;i++){const r=random()*100;picked.push(pick(r<50?'blue':r<80?'purple':r<95?'gold':'orange'));}
    if(n===10&&!picked.some(c=>['gold','orange'].includes(c.quality)))picked[9]=pick(random()<.25?'orange':'gold');
    resources.diamonds=(resources.diamonds??0)-q.cost;state.treasures??=d;if(free)d.freeDay=dayKey(now);d.draws+=n;
    d.last=picked.map(c=>{const duplicate=Object.hasOwn(d.owned,c.id),essence=duplicate?treasureRules.duplicate[c.quality]:0;if(duplicate)d.essence+=essence;else d.owned[c.id]=1;return {id:c.id,duplicate,essence};});return d.last.map(x=>({...x}));
  }
  function equipPalaceTreasure(state,id,who){
    const d=treasureData(state);if(!ownedConsorts(state).some(c=>c.id===who)||!canWear(id,who)||!d.owned[id]||d.equipped[who]===id||Object.values(d.equipped).includes(id))return false;
    d.equipped[who]=id;return true;
  }
  function unequipPalaceTreasure(state,who){const d=treasureData(state);if(!ownedConsorts(state).some(c=>c.id===who)||!d.equipped[who])return false;delete d.equipped[who];return true;}
  function treasureStarQuote(state,id,resources={}){
    const d=treasureData(state);if(!knownTreasure(id)||!d.owned[id])return {allowed:false,reason:'invalid'};
    const stars=d.owned[id],cost={essence:treasureRules.starBase[treasureCatalog[id].quality]*stars,silver:200*(stars+1)},reason=stars>=treasureRules.maxStars?'max':d.essence<cost.essence||(resources.silver??0)<cost.silver?'resources':null;
    return {allowed:!reason,reason,cost,next:stars+1};
  }
  function starPalaceTreasure(state,id,resources){const q=treasureStarQuote(state,id,resources);if(!q.allowed)return false;const d=treasureData(state);d.essence-=q.cost.essence;resources.silver-=q.cost.silver;d.owned[id]=q.next;return true;}
  function validTreasureSnapshot(raw,who){return raw&&canWear(raw.id,who)&&Number.isSafeInteger(raw.stars)&&raw.stars>=1&&raw.stars<=treasureRules.maxStars?{id:raw.id,stars:raw.stars}:null;}
  function restoreTreasures(raw,owned){
    const d=freshTreasures();for(const id of Object.keys(treasureCatalog)){const n=raw?.owned?.[id];if(Number.isSafeInteger(n)&&n>=1&&n<=treasureRules.maxStars)d.owned[id]=n;}
    for(const c of owned){const id=raw?.equipped?.[c.id];if(canWear(id,c.id)&&d.owned[id]&&!Object.values(d.equipped).includes(id))d.equipped[c.id]=id;}
    for(const k of ['essence','draws','freeDay'])if(Number.isSafeInteger(raw?.[k])&&raw[k]>=d[k])d[k]=raw[k];
    if(Array.isArray(raw?.last))d.last=raw.last.filter(x=>knownTreasure(x?.id)&&d.owned[x.id]).slice(0,10).map(x=>({id:x.id,duplicate:x.duplicate===true,essence:x.duplicate===true?treasureRules.duplicate[treasureCatalog[x.id].quality]:0}));return d;
  }
  function treasureStatus(state,resources,now){
    const d=treasureData(state);return {essence:d.essence,draws:d.draws,diamonds:resources.diamonds??0,silver:resources.silver??0,rates:treasureRates,rules:treasureRules,free:treasureDrawQuote(state,1,true,resources,now),one:treasureDrawQuote(state,1,false,resources,now),ten:treasureDrawQuote(state,10,false,resources,now),last:d.last.map(x=>({...treasureView(state,x.id),...x})),catalog:Object.keys(treasureCatalog).map(id=>({...treasureView(state,id),upgrade:treasureStarQuote(state,id,resources)})),members:ownedConsorts(state).map(c=>({id:c.id,name:c.name,portrait:c.portrait,equipped:equippedTreasure(state,c.id)}))};
  }
  function affinityBonus(n){return n>=100?15:n>=70?10:n>=40?5:0;}
  function affinityName(n){return n>=100?'情深意重':n>=70?'親密無間':n>=40?'漸入佳境':'相敬如賓';}
  const facilities=Object.freeze({garden:{name:'御花園',art:'beauty-garden'},study:{name:'御書房',art:'training-scene'},vault:{name:'珍寶閣',art:'scene'}});
  const gardenActivities=Object.freeze({flowers:{name:'御園賞花',level:1,gain:6,cost:{}},tea:{name:'亭中品茗',level:2,gain:8,cost:{silver:50}},chess:{name:'對弈論策',level:3,gain:10,cost:{silver:80,manuals:5}},music:{name:'聽琴賞樂',level:4,gain:12,cost:{silver:120}}});
  const banquets=Object.freeze({family:{name:'家宴',level:1,gain:8,cost:{grain:300,silver:500}},royal:{name:'宮廷御宴',level:3,gain:15,cost:{grain:600,silver:900}}});
  const gardenEvents=Object.freeze([
    {id:'harvest',name:'御園豐收',text:'園中花果豐盛，內侍送來新收糧草。',key:'grain',amount:200,rate:40},
    {id:'tribute',name:'巧匠進貢',text:'宮中巧匠獻上精巧工藝，奉上銀兩。',key:'silver',amount:150,rate:25},
    {id:'poetry',name:'詩文雅集',text:'席間談論經史，書吏整理成冊。',key:'manuals',amount:20,rate:20},
    {id:'antique',name:'偶得珍寶',text:'宮苑整理古物，意外尋得寶物精魄。',key:'essence',amount:3,rate:10},
    {id:'auspicious',name:'祥瑞之兆',text:'瑞鳥來臨，內廷奉上珍貴鑽石。',key:'diamonds',amount:50,rate:5}
  ].map(Object.freeze));
  const leisureRules=Object.freeze({maxLevel:5,baseVisits:2,historyLimit:8});
  const freshLeisure=()=>({levels:{garden:1,study:1,vault:1},job:null,day:-1,visited:[],banquet:null,history:[]});
  const leisureData=state=>state.leisure??freshLeisure();
  const gardenLimit=state=>leisureRules.baseVisits+Math.floor((leisureData(state).levels.garden-1)/2);
  const trainingDuration=state=>Math.round(rules.duration*(1-(leisureData(state).levels.study-1)*.05));
  const eventReward=(state,e)=>e.amount+(e.key==='essence'?leisureData(state).levels.vault-1:0);
  const spendable=(resources,cost)=>Object.entries(cost).every(([k,n])=>(resources[k]??0)>=n);
  const spend=(resources,cost)=>{for(const [k,n] of Object.entries(cost))resources[k]-=n;};
  const dailyLeisure=(state,now)=>{const d=leisureData(state);return d.day>=dayKey(now)?{visited:d.visited,banquet:d.banquet}:{visited:[],banquet:null};};
  function syncLeisure(state,now){state.leisure??=freshLeisure();const d=state.leisure;if(d.day<dayKey(now)){d.day=dayKey(now);d.visited=[];d.banquet=null;}return d;}
  function facilityQuote(state,id,resources={}){
    const d=leisureData(state);if(!Object.hasOwn(facilities,id))return {allowed:false,reason:'invalid'};
    const level=d.levels[id],next=level+1,cost={grain:200*next,silver:350*next,manuals:20*next},duration=300000*level;
    const reason=level>=leisureRules.maxLevel?'max':d.job?'busy':!spendable(resources,cost)?'resources':null;return {allowed:!reason,reason,level,next,cost,duration};
  }
  function settleFacility(state,now){const d=leisureData(state),j=d.job;if(!j||j.finishAt>now)return false;d.levels[j.id]=j.target;d.job=null;return true;}
  function upgradeFacility(state,id,resources,now=Date.now()){
    settleFacility(state,now);const q=facilityQuote(state,id,resources);if(!q.allowed)return false;
    spend(resources,q.cost);state.leisure??=freshLeisure();state.leisure.job={id,target:q.next,finishAt:now+q.duration};return true;
  }
  function accelerateFacility(state,id,ms,now=Date.now()){
    settleFacility(state,now);const j=state.leisure?.job;if(!j||j.id!==id||!Number.isFinite(ms)||ms<=0)return false;
    j.finishAt=Math.max(now,j.finishAt-ms);settleFacility(state,now);return true;
  }
  function visitQuote(state,who,action,resources={},now=Date.now()){
    const c=ownedConsorts(state).find(c=>c.id===who),a=Object.hasOwn(gardenActivities,action)?gardenActivities[action]:null,d=leisureData(state),daily=dailyLeisure(state,now);
    if(!c||!a)return {allowed:false,reason:'invalid'};
    const reason=d.levels.garden<a.level?'locked':daily.visited.length>=gardenLimit(state)?'limit':daily.visited.includes(who)?'visited':!spendable(resources,a.cost)?'resources':null;
    return {...a,allowed:!reason,reason,gain:Math.min(100-state.relationships[who].affinity,a.gain)};
  }
  function visitGarden(state,who,action,resources,now=Date.now(),random=Math.random){
    settleFacility(state,now);const q=visitQuote(state,who,action,resources,now);if(!q.allowed)return null;
    const d=syncLeisure(state,now);spend(resources,q.cost);d.visited.push(who);state.relationships[who].affinity+=q.gain;
    let roll=random()*100;const event=gardenEvents.find(e=>(roll-=e.rate)<0)??gardenEvents.at(-1),amount=eventReward(state,event);
    if(event.key==='essence'){state.treasures??=freshTreasures();state.treasures.essence+=amount;}else resources[event.key]=(resources[event.key]??0)+amount;
    const result={kind:'visit',who,action,event:event.id,gain:q.gain,amount,at:now};d.history.unshift(result);d.history=d.history.slice(0,leisureRules.historyLimit);return {...result};
  }
  function banquetQuote(state,id,resources={},now=Date.now()){
    const b=Object.hasOwn(banquets,id)?banquets[id]:null,d=leisureData(state);if(!b)return {allowed:false,reason:'invalid'};
    const total=ownedConsorts(state).reduce((sum,c)=>sum+Math.min(b.gain,100-state.relationships[c.id].affinity),0);
    const reason=d.levels.garden<b.level?'locked':dailyLeisure(state,now).banquet?'daily':!total?'max':!spendable(resources,b.cost)?'resources':null;
    return {...b,total,allowed:!reason,reason};
  }
  function holdBanquet(state,id,resources,now=Date.now()){
    settleFacility(state,now);const q=banquetQuote(state,id,resources,now);if(!q.allowed)return null;
    const d=syncLeisure(state,now);spend(resources,q.cost);d.banquet=id;for(const c of ownedConsorts(state))state.relationships[c.id].affinity=Math.min(100,state.relationships[c.id].affinity+q.gain);
    const result={kind:'banquet',action:id,gain:q.total,at:now};d.history.unshift(result);d.history=d.history.slice(0,leisureRules.historyLimit);return {...result};
  }
  function restoreLeisure(raw,owned){
    const d=freshLeisure(),ids=owned.map(c=>c.id);for(const k of Object.keys(facilities))if(Number.isSafeInteger(raw?.levels?.[k])&&raw.levels[k]>=1&&raw.levels[k]<=leisureRules.maxLevel)d.levels[k]=raw.levels[k];
    const j=raw?.job;if(j&&Object.hasOwn(facilities,j.id)&&j.target===d.levels[j.id]+1&&j.target<=leisureRules.maxLevel&&Number.isSafeInteger(j.finishAt)&&j.finishAt>=0)d.job={id:j.id,target:j.target,finishAt:j.finishAt};
    if(Number.isSafeInteger(raw?.day)&&raw.day>=0){d.day=raw.day;if(Array.isArray(raw.visited))d.visited=[...new Set(raw.visited.filter(id=>ids.includes(id)))].slice(0,gardenLimit({leisure:d}));if(Object.hasOwn(banquets,raw.banquet))d.banquet=raw.banquet;}
    if(Array.isArray(raw?.history))for(const h of raw.history.slice(0,leisureRules.historyLimit)){
      if(!h||!Number.isSafeInteger(h.at)||h.at<0||!Number.isInteger(h.gain)||h.gain<0)continue;
      if(h.kind==='visit'&&ids.includes(h.who)&&Object.hasOwn(gardenActivities,h.action)&&h.gain<=gardenActivities[h.action].gain){const e=gardenEvents.find(e=>e.id===h.event);if(e&&Number.isInteger(h.amount)&&h.amount>=e.amount&&h.amount<=e.amount+(e.key==='essence'?4:0))d.history.push({kind:'visit',who:h.who,action:h.action,event:h.event,gain:h.gain,amount:h.amount,at:h.at});}
      if(h.kind==='banquet'&&Object.hasOwn(banquets,h.action)&&h.gain<=banquets[h.action].gain*ids.length)d.history.push({kind:'banquet',action:h.action,gain:h.gain,at:h.at});
    }return d;
  }
  function leisureStatus(state,resources,now){
    const d=leisureData(state),daily=dailyLeisure(state,now);return {levels:{...d.levels},job:d.job?{...d.job}:null,limit:gardenLimit(state),used:daily.visited.length,visited:[...daily.visited],banquet:daily.banquet,trainingDuration:trainingDuration(state),rules:leisureRules,
      facilities:Object.entries(facilities).map(([id,f])=>({id,...f,...facilityQuote(state,id,resources)})),events:gardenEvents.map(e=>({...e,amount:eventReward(state,e)})),
      members:ownedConsorts(state).map(c=>({id:c.id,name:c.name,portrait:c.portrait,affinity:state.relationships[c.id].affinity,actions:Object.keys(gardenActivities).map(id=>({id,...visitQuote(state,c.id,id,resources,now)}))})),
      banquets:Object.keys(banquets).map(id=>({id,...banquetQuote(state,id,resources,now)})),history:d.history.map(h=>({...h}))};
  }
  function maternalCritical(state,child){return Math.round((rules.criticalRate+affinityBonus(state.relationships?.[child.motherId]?.affinity??20)/100)*100)/100;}
  function interactionQuote(state,id,action,resources,now=Date.now()){
    const c=ownedConsorts(state).find(x=>x.id===id),def=Object.hasOwn(interactions,action)?interactions[action]:null,rel=state.relationships?.[id];
    if(!c||!def||!rel)return {allowed:false,reason:'invalid'};
    const reason=rel.affinity>=maxAffinity?'max':(rel.days[action]??-1)>=dayKey(now)?'daily':Object.entries(def.cost).some(([k,n])=>(resources[k]??0)<n)?'resources':null;
    return {id:action,name:def.name,gain:Math.min(maxAffinity-rel.affinity,def.gain),cost:def.cost,reason,allowed:!reason};
  }
  function interact(state,id,action,resources,now=Date.now()){
    const q=interactionQuote(state,id,action,resources,now);if(!q.allowed)return null;
    for(const [k,n] of Object.entries(q.cost))resources[k]-=n;
    const rel=state.relationships[id];rel.affinity+=q.gain;rel.days[action]=dayKey(now);rel.last={action,gain:q.gain,at:now};
    return {id,action,gain:q.gain,affinity:rel.affinity,text:responseFor(id,action)};
  }
  const genders=Object.freeze({prince:'王子',princess:'公主'});
  const stats=Object.freeze({might:'武力',intelligence:'智力',command:'統率',politics:'政治',charm:'魅力'});
  const subjects=Object.freeze({might:'武術訓練',intelligence:'經史研讀',command:'兵法學習',politics:'治國之道',charm:'宮廷禮儀'});
  const roles=Object.freeze({warrior:'武將',strategist:'軍師',court:'公主'});
  const qualityNames=Object.freeze({blue:'藍色',purple:'紫色',gold:'金色',orange:'橘色'});
  const birthRules=Object.freeze({minAffinity:60,duration:1800000,queueLimit:2,childLimit:20,cost:Object.freeze({grain:300,silver:500})});
  const maternalTalents=Object.freeze({empress:'politics',jade:'intelligence',lotus:'charm',xishi:'charm',diaochan:'charm',caiwenji:'intelligence',zhenji:'command',chenyuanyuan:'charm',wangzhaojun:'charm',yangyuhuan:'charm',daqiao:'politics',xiaoqiao:'intelligence',sunshangxiang:'might',bulianshi:'politics',fan:'intelligence',mi:'command'});
  const abilityNames=Object.freeze({might:'武藝',intelligence:'才智',command:'統御',politics:'德行',charm:'魅力'});
  const profiles=Object.freeze(Object.fromEntries(Object.entries({
    empress:['gold',60,84,88,96,84],jade:['purple',52,92,66,80,86],lotus:['blue',56,68,62,80,84],
    xishi:['orange',52,80,74,82,100],diaochan:['orange',74,92,82,74,98],caiwenji:['gold',50,100,68,88,88],
    zhenji:['gold',64,84,94,86,94],chenyuanyuan:['purple',58,76,70,72,96],
    wangzhaojun:['orange',62,90,84,94,100],yangyuhuan:['orange',56,88,78,84,100],daqiao:['gold',54,86,74,94,94],xiaoqiao:['gold',56,94,72,86,96],sunshangxiang:['gold',98,80,94,78,90],bulianshi:['purple',50,82,74,90,84],fan:['purple',54,80,68,76,92],mi:['purple',62,78,86,92,82]
  }).map(([id,[quality,...values]])=>[id,Object.freeze({quality,abilities:Object.freeze(Object.fromEntries(Object.keys(abilityNames).map((k,i)=>[k,values[i]])))})])));
  const abilityRules=Object.freeze({minAffinity:40,gain:2,extraCap:10,cost:Object.freeze({silver:200,manuals:20})});
  const rarityPoints=Object.freeze({blue:0,purple:3,gold:6,orange:9});
  const abilityCap=(id,key)=>Math.min(110,profiles[id].abilities[key]+abilityRules.extraCap);
  function consortProfile(state,id){
    const p=profiles[id],saved=state.relationships?.[id]?.abilities??{};
    return {quality:p.quality,abilities:Object.fromEntries(Object.entries(p.abilities).map(([k,v])=>[k,saved[k]??v]))};
  }
  function abilityQuote(state,id,key,resources={},now=Date.now()){
    if(!ownedConsorts(state).some(c=>c.id===id)||!Object.hasOwn(abilityNames,key))return {allowed:false,reason:'invalid'};
    const value=consortProfile(state,id).abilities[key],cap=abilityCap(id,key),r=state.relationships[id];
    const reason=value>=cap?'max':r.affinity<abilityRules.minAffinity?'affinity':(r.abilityDay??-1)>=dayKey(now)?'daily':Object.entries(abilityRules.cost).some(([k,n])=>(resources[k]??0)<n)?'resources':null;
    return {allowed:!reason,reason,value,cap,gain:Math.min(cap-value,abilityRules.gain),cost:abilityRules.cost};
  }
  function trainAbility(state,id,key,resources,now=Date.now()){
    const q=abilityQuote(state,id,key,resources,now);if(!q.allowed)return false;
    for(const [k,n] of Object.entries(q.cost))resources[k]-=n;
    const r=state.relationships[id];r.abilities??={};r.abilities[key]=q.value+q.gain;r.abilityDay=dayKey(now);return true;
  }
  function validAbilities(id,raw){
    const values={};for(const [k,base] of Object.entries(profiles[id].abilities)){
      const n=raw?.[k];if(Number.isSafeInteger(n)&&n>=base&&n<=abilityCap(id,k)&&(n-base)%abilityRules.gain===0)values[k]=n;
    }return values;
  }
  function restoreLineage(id,raw){
    if(!raw||raw.quality!==profiles[id].quality)return null;
    const abilities=validAbilities(id,raw.abilities),treasure=validTreasureSnapshot(raw.treasure,id);return Object.keys(abilities).length===5?{quality:raw.quality,abilities,...(treasure?{treasure}:{})}:null;
  }
  function lineageInfo(id,lineage){
    if(!lineage)return null;
    const points=rarityPoints[lineage.quality],bonuses={};
    for(const [k,n] of Object.entries(lineage.abilities)){
      const base=profiles[id].abilities[k],training=(n-base)/abilityRules.gain;
      const gain=training+(k===maternalTalents[id]?0:Math.max(0,Math.floor((base-60)/10))+points/3);
      if(gain>0)bonuses[k]=gain;
    }const t=validTreasureSnapshot(lineage.treasure,id);if(t){const def=treasureCatalog[t.id];bonuses[def.stat]=(bonuses[def.stat]??0)+Math.ceil(treasurePower(t.id,t.stars)/2);}
    return {...lineage,abilities:{...lineage.abilities},bonuses,points,...(t?{treasure:{...t,name:treasureCatalog[t.id].name}}:{})};
  }
  function abilityStatus(state,resources,now){
    return {names:abilityNames,rules:abilityRules,members:ownedConsorts(state).map(c=>({...c,rank:rankTitle(state,c),affinity:state.relationships[c.id].affinity,...consortProfile(state,c.id),training:Object.fromEntries(Object.keys(abilityNames).map(k=>[k,abilityQuote(state,c.id,k,resources,now)])),treasure:equippedTreasure(state,c.id)?treasureView(state,equippedTreasure(state,c.id).id):null,lineage:lineageInfo(c.id,birthLineage(state,c.id))}))};
  }
  function birthTalent(state,id){
    const affinity=state.relationships[id]?.affinity??0,level=rankLevel(state,id);
    return {stat:maternalTalents[id],gain:(affinity>=100?20:affinity>=80?15:10)+(level>=5?5:level>=3?3:0)};
  }
  function birthQuote(state,id,resources={}){
    if(!ownedConsorts(state).some(c=>c.id===id))return {allowed:false,reason:'invalid'};
    const jobs=state.pregnancies??[],pregnancy=jobs.find(j=>j.motherId===id);
    const reason=pregnancy?'pregnant':state.children.length+jobs.length>=birthRules.childLimit?'limit':jobs.length>=birthRules.queueLimit?'busy':state.relationships[id].affinity<birthRules.minAffinity?'affinity':Object.entries(birthRules.cost).some(([k,n])=>(resources[k]??0)<n)?'resources':null;
    return {allowed:!reason,reason,cost:birthRules.cost,duration:birthRules.duration,minAffinity:birthRules.minAffinity,talent:birthTalent(state,id),lineage:lineageInfo(id,birthLineage(state,id)),pregnancy:pregnancy?{...pregnancy,talent:{...pregnancy.talent},lineage:lineageInfo(id,pregnancy.lineage)}:null};
  }
  function conceive(state,id,resources,now=Date.now(),random=Math.random){
    settle(state,now);const q=birthQuote(state,id,resources);if(!q.allowed)return false;
    for(const [k,n] of Object.entries(q.cost))resources[k]-=n;
    (state.pregnancies??=[]).push({motherId:id,finishAt:now+q.duration,gender:random()<.5?'prince':'princess',talent:q.talent,lineage:birthLineage(state,id)});return true;
  }
  function settleBirths(state,now){
    const jobs=state.pregnancies??[],finished=jobs.filter(j=>j.finishAt<=now).sort((a,b)=>a.finishAt-b.finishAt);
    if(!finished.length)return false;
    const names={prince:['承景','承安','承遠','承瑞','承澤','承熙','承睿','承嘉','承霖','承宇','承翰','承珩','承岳','承瑾','承彥','承寧','承曜','承衡'],princess:['明玥','明珠','明嫣','明蘭','明玉','明薇','明瑤','明婉','明棠','明月','明璇','明雪','明華','明芷','明晴','明柔','明錦','明雅']};
    for(const j of finished){
      let n=3;while(state.children.some(c=>c.id==='royal-'+n))n++;
      const name=names[j.gender].find(name=>!state.children.some(c=>c.name===name))??genders[j.gender]+n;
      const c=child('royal-'+n,name,j.gender,0,j.motherId);c.talent={...j.talent};c.stats[c.talent.stat]+=c.talent.gain;if(j.lineage){c.lineage=restoreLineage(j.motherId,j.lineage);if(c.lineage)for(const [k,n] of Object.entries(lineageInfo(j.motherId,c.lineage).bonuses))c.stats[k]+=n;}c.bornAt=j.finishAt;state.children.push(c);
    }
    state.pregnancies=jobs.filter(j=>j.finishAt>now);return true;
  }
  const rules=Object.freeze({adultAge:18,duration:300000,queueLimit:1,cost:Object.freeze({grain:100,silver:100,manuals:10}),gain:5,criticalGain:10,criticalRate:.25});
  const baseline=()=>Object.fromEntries(Object.keys(stats).map(k=>[k,45]));
  const child=(id,name,gender,age,motherId)=>({id,name,gender,age,motherId,stage:'child',stats:baseline(),trainingCount:0,trainingGain:0,role:null,lastTraining:null});
  const initial=()=>({children:[child('royal-1','承昭','prince',6,'empress'),child('royal-2','明曦','princess',5,'jade')],jobs:[],pregnancies:[],recruited:[],relationships:relationships(),duties:freshDuties(),treasures:freshTreasures(),leisure:freshLeisure(),selection:freshSelection(),clan:freshClan(),royals:{crown:null,titles:{},fiefs:{}}});
  const integer=(x,min,max,fallback=min)=>Number.isSafeInteger(x)?Math.max(min,Math.min(max,x)):fallback;
  const allowedRoles=c=>c.gender==='princess'?['warrior','strategist','court']:['warrior','strategist'];
  const growthPoints=c=>c.trainingGain+(rarityPoints[c.lineage?.quality]??0);
  const quality=c=>growthPoints(c)>=95?'orange':growthPoints(c)>=80?'gold':growthPoints(c)>=65?'purple':'blue';
  function restore(raw){
    if(!raw||!Array.isArray(raw.children))return initial();
    const recruited=Array.isArray(raw.recruited)?[...new Set(raw.recruited.filter(id=>beauties.some(c=>c.id===id)))]:[];
    const owned=ownedConsorts({recruited});
    const seen=new Set(),children=[];
    for(const c of raw.children){
      if(!c||typeof c.id!=='string'||!/^royal-[a-z0-9-]{1,34}$/.test(c.id)||seen.has(c.id)||!Object.hasOwn(genders,c.gender)||!owned.some(m=>m.id===c.motherId)||typeof c.name!=='string'||!c.name.trim())continue;
      seen.add(c.id);
      const v=child(c.id,c.name.trim().slice(0,20),c.gender,integer(c.age,0,18),c.motherId);
      for(const key of Object.keys(stats))v.stats[key]=integer(c.stats?.[key],45,110,45);
      if(c.talent?.stat===maternalTalents[c.motherId]&&Number.isSafeInteger(c.talent.gain)&&c.talent.gain>=10&&c.talent.gain<=25&&Number.isSafeInteger(c.bornAt)&&c.bornAt>=0){v.talent={stat:c.talent.stat,gain:c.talent.gain};v.stats[v.talent.stat]=Math.max(v.stats[v.talent.stat],45+v.talent.gain);v.bornAt=c.bornAt;}
      if(v.talent){const lineage=restoreLineage(c.motherId,c.lineage);if(lineage){v.lineage=lineage;for(const [k,n] of Object.entries(lineageInfo(c.motherId,lineage).bonuses))v.stats[k]=Math.max(v.stats[k],45+n+(v.talent.stat===k?v.talent.gain:0));}}
      v.trainingCount=integer(c.trainingCount,0,18);v.trainingGain=integer(c.trainingGain,0,v.trainingCount*rules.criticalGain);
      v.role=v.age===18&&allowedRoles(v).includes(c.role)?c.role:null;
      v.stage=v.role?'adult':v.age===18?'ready':'child';
      const last=c.lastTraining;if(last&&Object.hasOwn(subjects,last.subject)&&Number.isSafeInteger(last.gain)&&last.gain>0&&last.gain<=rules.criticalGain)v.lastTraining={subject:last.subject,gain:last.gain,critical:last.critical===true};
      children.push(v);
    }
    const jobs=[];
    if(Array.isArray(raw.jobs))for(const j of raw.jobs){
      const c=children.find(c=>c.id===j?.childId);
      if(c?.stage==='child'&&Object.hasOwn(subjects,j.subject)&&c.stats[j.subject]<110&&Number.isSafeInteger(j.finishAt)&&j.finishAt>=0&&[rules.gain,rules.criticalGain].includes(j.gain)){jobs.push({childId:c.id,subject:j.subject,finishAt:j.finishAt,gain:j.gain});break;}
    }
    const rels=Object.fromEntries(owned.map(c=>[c.id,relationship()]));
    for(const c of owned){const saved=raw.relationships?.[c.id],rel=rels[c.id];if(!saved)continue;rel.affinity=integer(saved.affinity,0,maxAffinity,20);
      if(c.id!=='empress'&&Number.isSafeInteger(saved.rankLevel)&&saved.rankLevel>baseRank(c.id))rel.rankLevel=integer(saved.rankLevel,baseRank(c.id),5);
      const trained=validAbilities(c.id,saved.abilities);if(Object.keys(trained).length)rel.abilities=trained;if(Number.isSafeInteger(saved.abilityDay)&&saved.abilityDay>=0)rel.abilityDay=saved.abilityDay;
      for(const id of Object.keys(interactions))if(Number.isSafeInteger(saved.days?.[id])&&saved.days[id]>=0)rel.days[id]=saved.days[id];
      const last=saved.last;if(last&&Object.hasOwn(interactions,last.action)&&Number.isSafeInteger(last.at)&&last.at>=0&&Number.isSafeInteger(last.gain)&&last.gain>0&&last.gain<=interactions[last.action].gain)rel.last={action:last.action,gain:last.gain,at:last.at};
    }
    const pregnancies=[];
    if(Array.isArray(raw.pregnancies))for(const j of raw.pregnancies){
      if(pregnancies.length>=birthRules.queueLimit||children.length+pregnancies.length>=birthRules.childLimit)break;
      if(!j||!owned.some(c=>c.id===j.motherId)||pregnancies.some(p=>p.motherId===j.motherId)||!Object.hasOwn(genders,j.gender)||!Number.isSafeInteger(j.finishAt)||j.finishAt<0||j.talent?.stat!==maternalTalents[j.motherId]||!Number.isSafeInteger(j.talent.gain)||j.talent.gain<10||j.talent.gain>25)continue;
      const lineage=restoreLineage(j.motherId,j.lineage);pregnancies.push({motherId:j.motherId,finishAt:j.finishAt,gender:j.gender,talent:{...j.talent},...(lineage?{lineage}:{})});
    }
    const royal={crown:null,titles:{},fiefs:{}},used=new Set();
    for(const c of children.filter(c=>c.stage==='adult')){
      if(raw.royals?.titles?.[c.id]!==true)continue;
      royal.titles[c.id]=true;
      const f=raw.royals?.fiefs?.[c.id];if(typeof f==='string'&&/^[a-z][a-z0-9-]{0,40}$/.test(f)&&!used.has(f)){royal.fiefs[c.id]=f;used.add(f);}
      if(c.gender==='prince'&&raw.royals?.crown===c.id)royal.crown=c.id;
    }
    return {children,jobs,pregnancies,recruited,relationships:rels,duties:restoreDuties(raw.duties,owned,rels),treasures:restoreTreasures(raw.treasures,owned),leisure:restoreLeisure(raw.leisure,owned),selection:restoreSelection(raw.selection,recruited),clan:restoreClan(raw.clan,children,royal),royals:royal};
  }
  function settle(state,now=Date.now()){
    const built=settleFacility(state,now),born=settleBirths(state,now),grandchildren=settleClanBirths(state,now),finished=state.jobs.filter(j=>j.finishAt<=now);if(!finished.length)return born||built||grandchildren;
    for(const j of finished){const c=state.children.find(c=>c.id===j.childId);if(c?.stage!=='child')continue;
      const gain=Math.min(110-c.stats[j.subject],j.gain);c.stats[j.subject]+=gain;c.trainingCount++;c.trainingGain+=gain;c.age=Math.min(18,c.age+1);c.stage=c.age===18?'ready':'child';c.lastTraining={subject:j.subject,gain,critical:j.gain===rules.criticalGain};
    }
    state.jobs=state.jobs.filter(j=>j.finishAt>now);return true;
  }
  function quote(state,cid,subject,resources){
    const c=state.children.find(c=>c.id===cid);
    const valid=Object.hasOwn(subjects,subject);
    const reason=!c||!valid?'invalid':c.stage!=='child'?'adult':c.stats[subject]>=110?'max':state.jobs.length>=rules.queueLimit?'busy':Object.entries(rules.cost).some(([k,n])=>(resources[k]??0)<n)?'resources':null;
    return {allowed:!reason,reason,cost:rules.cost,duration:trainingDuration(state)};
  }
  function start(state,cid,subject,resources,now=Date.now(),random=Math.random){
    settle(state,now);const q=quote(state,cid,subject,resources);if(!q.allowed)return false;
    for(const [k,n] of Object.entries(q.cost))resources[k]-=n;
    state.jobs.push({childId:cid,subject,finishAt:now+q.duration,gain:random()<maternalCritical(state,state.children.find(c=>c.id===cid))?rules.criticalGain:rules.gain});return true;
  }
  function accelerate(state,cid,ms,now=Date.now()){
    settle(state,now);const j=state.jobs.find(j=>j.childId===cid);if(!j||!Number.isFinite(ms)||ms<=0)return false;j.finishAt=Math.max(now,j.finishAt-ms);settle(state,now);return true;
  }
  function graduate(state,cid,role){
    const c=state.children.find(c=>c.id===cid);if(c?.stage!=='ready'||!allowedRoles(c).includes(role))return false;c.stage='adult';c.role=role;return true;
  }
  function portrait(c){return c.role==='court'?'princess-court':c.age===18?c.gender+'-'+(c.role??'warrior'):c.gender;}
  const royalRules=Object.freeze({titleCost:Object.freeze({silver:600,manuals:40}),crownCost:Object.freeze({silver:1500,manuals:100})});
  const royalData=state=>state.royals??{crown:null,titles:{},fiefs:{}};
  const qualityRank=c=>({blue:1,purple:2,gold:3,orange:4}[quality(c)]);
  const titled=(state,c)=>c.stage==='adult'&&royalData(state).titles[c.id]===true;
  const clanRules=Object.freeze({maxLevel:5,heirLimit:2,birthDuration:1800000,openCost:Object.freeze({silver:1000,manuals:80}),marryCost:Object.freeze({silver:800,manuals:50}),heirCost:Object.freeze({grain:400,silver:600})});
  const clanHouses=Object.freeze({military:Object.freeze({name:'將門陸氏',surname:'陸',stat:'command',description:'家學兵法，後代統率 +8'}),scholar:Object.freeze({name:'書香荀氏',surname:'荀',stat:'intelligence',description:'家學經史，後代智力 +8'}),merchant:Object.freeze({name:'商賈顧氏',surname:'顧',stat:'politics',description:'精於治業，後代政治 +8'})});
  const freshClan=()=>({branches:{},job:null});
  const clanData=state=>state.clan??freshClan();
  const branchBonus=(state,id)=>{const b=clanData(state).branches[id];return b?b.level*2+(b.spouse?2:0):0;};
  const spouseName=(c,spouse)=>{const names=c.gender==='prince'?['清漪','婉容','明蘭','若蘭','雲舒','映雪','舒寧','玉瑤','清妍','思柔','蘭心','芷若','芳華','靜和','月華','雅寧','秋棠','晴雯','素心','詩涵']:['景明','文遠','子謙','承安','仲平','思遠','伯言','清和','文博','明德','景行','元修','子敬','仲文','修遠','昭遠','文昭','子安','世寧','懷瑾'];return clanHouses[spouse.house].surname+(names[spouse.serial-1]??'宗親'+spouse.serial);};
  function descendantStats(c,house){const values=Object.fromEntries(Object.keys(stats).map(k=>[k,45+Math.floor((c.stats[k]-45)/4)]));values[clanHouses[house].stat]+=8;return values;}
  function clanQuote(state,id,action,resources={},now=Date.now()){
    const c=state.children.find(x=>x.id===id),d=clanData(state),b=d.branches[id],level=b?.level??0;
    const cost=action==='open'?clanRules.openCost:action==='upgrade'?{grain:300*(level+1),silver:500*(level+1),manuals:30*(level+1)}:action==='marry'?clanRules.marryCost:action==='heir'?clanRules.heirCost:{};
    let reason=!c||!['open','upgrade','complete','marry','heir'].includes(action)?'invalid':!titled(state,c)?'title':null;
    if(!reason)reason=action==='open'?b?'owned':null:!b?'estate':action==='upgrade'?level>=clanRules.maxLevel?'max':d.job?'busy':null:action==='complete'?d.job?.id!==id?'invalid':d.job.finishAt>now?'waiting':null:action==='marry'?b.spouse?'owned':level<2?'level':null:!b.spouse?'spouse':b.pending?'waiting':b.heirs.length>=clanRules.heirLimit?'limit':null;
    if(!reason&&!spendable(resources,cost))reason='resources';return {allowed:!reason,reason,cost,next:level+1,duration:action==='heir'?clanRules.birthDuration:300000*Math.max(1,level)};
  }
  function clanAction(state,id,action,target,resources,now=Date.now(),random=Math.random){
    settleClanBirths(state,now);const q=clanQuote(state,id,action,resources,now);if(!q.allowed||action==='marry'&&!Object.hasOwn(clanHouses,target))return false;
    state.clan??=freshClan();const d=state.clan,b=d.branches[id],c=state.children.find(x=>x.id===id);spend(resources,q.cost);
    if(action==='open')d.branches[id]={level:1,spouse:null,heirs:[],pending:null};
    else if(action==='upgrade')d.job={id,target:q.next,finishAt:now+q.duration};
    else if(action==='complete'){b.level=d.job.target;d.job=null;}
    else if(action==='marry'){const serial=1+Math.max(0,...Object.values(d.branches).map(x=>x.spouse?.serial??0));b.spouse={house:target,serial};}
    else if(action==='heir')b.pending={gender:random()<.5?'prince':'princess',finishAt:now+q.duration};
    return true;
  }
  function accelerateClan(state,id,ms,now=Date.now()){const j=clanData(state).job;if(!j||j.id!==id||j.finishAt<=now||!Number.isFinite(ms)||ms<=0)return false;j.finishAt=Math.max(now,j.finishAt-ms);return true;}
  function settleClanBirths(state,now){
    const d=clanData(state);let changed=false;
    for(const [id,b] of Object.entries(d.branches)){if(!b.pending||b.pending.finishAt>now)continue;const c=state.children.find(x=>x.id===id),j=b.pending;b.pending=null;if(!c||!b.spouse||b.heirs.length>=clanRules.heirLimit)continue;
      const serial=b.heirs.length+1,used=new Set(Object.values(d.branches).flatMap(x=>x.heirs.map(h=>h.name))),prefix=j.gender==='prince'?'景':'昭',names=['安','瑞','清','和','明','遠','文','寧','玉','華','蘭','月','辰','雲','瑾','珩','宇','秋','嘉','熙','穎','瑤','桐','禾','芷','宜','昀','婉','逸','修','恆','暄','翎','棠','旭','昕','昱','朗','睿','妍'];
      const name=names.map(n=>prefix+n).find(n=>!used.has(n))??c.name+'第'+serial+'裔';b.heirs.push({id:id+'-desc-'+serial,name,gender:j.gender,bornAt:j.finishAt});changed=true;
    }return changed;
  }
  function restoreClan(raw,children,royals){
    const d=freshClan(),serials=new Set(),names=new Set();
    for(const c of children){if(c.stage!=='adult'||royals.titles[c.id]!==true)continue;const r=raw?.branches?.[c.id];if(!r||!Number.isInteger(r.level)||r.level<1||r.level>clanRules.maxLevel)continue;
      const b={level:r.level,spouse:null,heirs:[],pending:null},s=r.spouse;
      if(b.level>=2&&s&&Object.hasOwn(clanHouses,s.house)&&Number.isSafeInteger(s.serial)&&s.serial>=1&&s.serial<=20&&!serials.has(s.serial)){b.spouse={house:s.house,serial:s.serial};serials.add(s.serial);}
      if(b.spouse&&Array.isArray(r.heirs))for(const h of r.heirs){if(b.heirs.length>=clanRules.heirLimit)break;const id=c.id+'-desc-'+(b.heirs.length+1);if(!h||h.id!==id||!Object.hasOwn(genders,h.gender)||!Number.isSafeInteger(h.bornAt)||h.bornAt<0||typeof h.name!=='string'||!h.name.trim()||names.has(h.name.trim().slice(0,20)))continue;const name=h.name.trim().slice(0,20);names.add(name);b.heirs.push({id,name,gender:h.gender,bornAt:h.bornAt});}
      if(b.spouse&&b.heirs.length<clanRules.heirLimit&&r.pending&&Object.hasOwn(genders,r.pending.gender)&&Number.isSafeInteger(r.pending.finishAt)&&r.pending.finishAt>=0)b.pending={gender:r.pending.gender,finishAt:r.pending.finishAt};d.branches[c.id]=b;
    }
    const j=raw?.job,b=d.branches[j?.id];if(b&&j.target===b.level+1&&j.target<=clanRules.maxLevel&&Number.isSafeInteger(j.finishAt)&&j.finishAt>=0)d.job={id:j.id,target:j.target,finishAt:j.finishAt};return d;
  }
  function clanStatus(state,resources,context,now){
    const d=clanData(state),r=royalData(state);return {rules:clanRules,houses:clanHouses,job:d.job?{...d.job}:null,branches:Object.values(d.branches).length,descendants:Object.values(d.branches).reduce((n,b)=>n+b.heirs.length,0),members:state.children.filter(c=>c.stage==='adult').map(c=>{
      const b=d.branches[c.id],spouse=b?.spouse?{...b.spouse,name:spouseName(c,b.spouse),houseName:clanHouses[b.spouse.house].name,age:24}:null;
      return {id:c.id,name:c.name,gender:c.gender,title:titleName(state,c),portrait:portrait(c),quality:quality(c),mother:ownedConsorts(state).find(m=>m.id===c.motherId)?.name??'',titled:titled(state,c),level:b?.level??0,fief:validFief(r.fiefs[c.id],context)?r.fiefs[c.id]:null,bonus:branchBonus(state,c.id),spouse,heirs:(b?.heirs??[]).map(h=>({...h,stats:descendantStats(c,b.spouse.house)})),pending:b?.pending?{...b.pending}:null,quotes:Object.fromEntries(['open','upgrade','complete','marry','heir'].map(a=>[a,clanQuote(state,c.id,a,resources,now)]))};
    })};
  }
  const titleName=(state,c)=>titled(state,c)?royalData(state).crown===c.id?'太子':c.gender==='prince'?'親王':'長公主':genders[c.gender];
  function royalQuote(state,id,action,resources={}){
    const c=state.children.find(c=>c.id===id),r=royalData(state),cost=action==='title'?royalRules.titleCost:royalRules.crownCost;
    const reason=!c||!['title','crown'].includes(action)?'invalid':c.stage!=='adult'?'adult':action==='title'&&titled(state,c)?'owned':action==='crown'&&(c.gender!=='prince'||!titled(state,c))?'ineligible':action==='crown'&&r.crown===id?'owned':Object.entries(cost).some(([k,n])=>(resources[k]??0)<n)?'resources':null;
    return {allowed:!reason,reason,cost};
  }
  function invest(state,id,action,resources){
    const q=royalQuote(state,id,action,resources);if(!q.allowed)return false;
    for(const [k,n] of Object.entries(q.cost))resources[k]-=n;
    state.royals??=royalData(state);if(action==='title')state.royals.titles[id]=true;else state.royals.crown=id;return true;
  }
  function fiefBonus(c,state){return 5+qualityRank(c)+Math.floor((c.stats.politics-45)/15)+(state?branchBonus(state,c.id):0);}
  function validFief(city,context){return typeof city==='string'&&city!==context.capital&&Array.isArray(context.owned)&&context.owned.includes(city);}
  function assignFief(state,id,city,context={}){
    const c=state.children.find(c=>c.id===id),r=royalData(state);if(!c||!titled(state,c))return false;
    if(city===null){if(!r.fiefs[id])return false;delete r.fiefs[id];return true;}
    if(!validFief(city,context)||Object.entries(r.fiefs).some(([who,f])=>who!==id&&f===city)||r.fiefs[id]===city)return false;
    r.fiefs[id]=city;return true;
  }
  function syncFiefs(state,context){
    const r=royalData(state);let changed=false;for(const [id,city] of Object.entries(r.fiefs))if(!validFief(city,context)){delete r.fiefs[id];changed=true;}return changed;
  }
  function fiefBonuses(state,context){return Object.fromEntries(state.children.filter(c=>titled(state,c)&&validFief(royalData(state).fiefs[c.id],context)).map(c=>[royalData(state).fiefs[c.id],fiefBonus(c,state)]));}
  function royalBenefits(state){
    const b={production:0,construction:0,research:0},r=royalData(state);
    for(const c of state.children.filter(c=>titled(state,c))){b.production+=qualityRank(c);if(c.id===r.crown){b.production+=5+Math.floor((c.stats.politics-45)/20);b.construction+=3;b.research+=3;}}
    return {...b,production:Math.min(30,b.production)};
  }
  function royalStatus(state,resources,context){
    const r=royalData(state);return {crown:r.crown,benefits:royalBenefits(state),cities:(context.cities??[]).filter(c=>validFief(c.id,context)),members:state.children.filter(c=>c.stage==='adult').map(c=>({id:c.id,name:c.name,gender:c.gender,role:c.role,title:titleName(state,c),titled:titled(state,c),crown:r.crown===c.id,portrait:portrait(c),quality:quality(c),politics:c.stats.politics,production:qualityRank(c),fief:validFief(r.fiefs[c.id],context)?r.fiefs[c.id]:null,fiefBonus:fiefBonus(c,state),titleQuote:royalQuote(state,c.id,'title',resources),crownQuote:royalQuote(state,c.id,'crown',resources)}))};
  }
  function courtBenefits(state){
    const b={production:0,construction:0,research:0};for(const c of state.children)if(c.stage==='adult'&&c.role==='court'){
      const multiplier={blue:1,purple:2,gold:3,orange:4}[quality(c)];b.production+=multiplier*3+Math.floor((c.stats.charm-45)/15);b.construction+=multiplier+Math.floor((c.stats.politics-45)/15);b.research+=multiplier+Math.floor((c.stats.intelligence-45)/15);
    }
    const r=royalBenefits(state);return {production:Math.min(30,b.production)+r.production,construction:Math.min(15,b.construction)+r.construction,research:Math.min(15,b.research)+r.research};
  }
  function roster(state,filter='all'){
    return state.children.filter(c=>filter==='all'||c.gender===filter).map(c=>({...c,stats:{...c.stats},lastTraining:c.lastTraining?{...c.lastTraining}:null,title:titleName(state,c),mother:ownedConsorts(state).find(m=>m.id===c.motherId)?.name??'',portrait:portrait(c),quality:quality(c),growthPoints:growthPoints(c),lineage:lineageInfo(c.motherId,c.lineage),criticalRate:maternalCritical(state,c),allowedRoles:allowedRoles(c),job:state.jobs.find(j=>j.childId===c.id)?{...state.jobs.find(j=>j.childId===c.id)}:null}));
  }
  function status(state,resources={grain:0,silver:0,manuals:0},now=Date.now(),context={}){
    return {clan:clanStatus(state,resources,context,now),selection:selectionStatus(state,resources,now),leisure:leisureStatus(state,resources,now),treasures:treasureStatus(state,resources,now),profiles:abilityStatus(state,resources,now),duties:dutyStatus(state,resources,now),birthRules,birthQueue:{used:(state.pregnancies??[]).length,limit:birthRules.queueLimit},latestBirths:state.children.filter(c=>c.bornAt!==undefined).sort((a,b)=>b.bornAt-a.bornAt).slice(0,3).map(c=>({id:c.id,name:c.name,gender:c.gender,mother:ownedConsorts(state).find(m=>m.id===c.motherId)?.name,bornAt:c.bornAt})),beauties:beauties.map(c=>({...c,...consortProfile(state,c.id),...beautyQuote(state,c.id,context,resources,now)})),interactionDay:dayKey(now),consorts:ownedConsorts(state).map(c=>{const rel=state.relationships?.[c.id]??relationship();return {...c,...consortProfile(state,c.id),rank:rankTitle(state,c),rankLevel:rankLevel(state,c.id),promotion:promotionQuote(state,c.id,resources),birth:birthQuote(state,c.id,resources),affinity:rel.affinity,affinityName:affinityName(rel.affinity),criticalBonus:affinityBonus(rel.affinity),lastInteraction:rel.last?{...rel.last,text:responseFor(c.id,rel.last.action)}:null,interactions:Object.keys(interactions).map(id=>interactionQuote(state,c.id,id,resources,now))};}),children:roster(state),counts:{total:state.children.length,prince:roster(state,'prince').length,princess:roster(state,'princess').length},queue:{used:state.jobs.length,limit:rules.queueLimit},resources:{...resources},subjects,stats,roles,rules,qualityNames,benefits:courtBenefits(state),royals:royalStatus(state,resources,context)};
  }
  const api={clanRules,clanHouses,clanQuote,clanAction,clanStatus,accelerateClan,branchBonus,originalBeauties,newBeauties,selectionRules,selectionQuote,drawSelection,selectionStatus,facilities,gardenActivities,banquets,gardenEvents,leisureRules,facilityQuote,upgradeFacility,accelerateFacility,visitQuote,visitGarden,banquetQuote,holdBanquet,leisureStatus,trainingDuration,treasureCatalog,treasureRules,treasureRates,treasureStatus,treasureDrawQuote,drawPalaceTreasure,equipPalaceTreasure,unequipPalaceTreasure,treasureStarQuote,starPalaceTreasure,equippedTreasure,profiles,abilityNames,abilityRules,consortProfile,abilityQuote,trainAbility,abilityStatus,lineageInfo,growthPoints,talents,dutyRules,talentQuote,trainTalent,assignDuty,dutyBenefits,giftQuote,claimDutyGift,dutyStatus,royalRules,titleName,royalQuote,invest,assignFief,syncFiefs,fiefBonuses,royalBenefits,royalStatus,rankNames,rankRules,rankLevel,promotionQuote,promote,birthRules,birthQuote,conceive,maternalTalents,beauties,beautyQuote,recruitBeauty,interactions,interactionQuote,interact,affinityBonus,maternalCritical,dayKey,consorts,genders,stats,subjects,roles,qualityNames,rules,initial,restore,roster,status,quality,quote,start,settle,accelerate,graduate,courtBenefits,portrait};
  root.SangoPalace=api;
  if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
