(function(root){
  'use strict';
  const path=typeof module==='object'?require('./ambition-path'):root.SangoPath;
  const service=typeof module==='object'?require('./ambition-service'):root.SangoService;
  const family=typeof module==='object'?require('./ambition-family'):root.SangoFamily;
  const portraits=['palace-prince-warrior','palace-prince-strategist','palace-prince',
    'palace-princess-warrior','palace-princess-strategist','palace-princess-court'];
  const stats=['武力','智力','統率','政治','魅力'];
  const origins=['洛陽','成都','建業'];
  const homes=['武門','書香','商戶'];
  const periods=['清晨','午間','午後','黃昏','入夜'];
  const sites=[
    {name:'武館',x:84,y:75},
    {name:'書院',x:17,y:20},
    {name:'兵營',x:63,y:65,story:'新卒隊形散亂，屯長請你指點一二。',act:'操演軍陣',cost:30,stat:2,text:'令旗一揮，眾人進退已有章法。'},
    {name:'官府',x:50,y:13,story:'衙門前擠滿請願的百姓，案牘堆積如山。',act:'協理民事',cost:25,stat:3,text:'查明田契，解開兩戶人家的地界紛爭。'},
    {name:'酒館',x:83,y:35,cost:15,stat:4},
    {name:'市集',x:20,y:65},
    {name:'客棧',x:45,y:86,story:'店家端上熱湯與炊餅。小憩用去一個時段，也可直接歇到明晨。',act:'用膳',cost:-40,text:'一碗熱湯下肚，又有了精神。'}
  ];
  const range=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  const lessons=[
    {name:'槍術',stat:0,cost:35,bonus:'護送商隊',text:'槍尖穿過銅錢孔，紅纓一抖，銅錢穩穩落入掌心。'},
    {name:'騎射',stat:2,cost:30,bonus:'護送商隊',text:'順著馬蹄起落放箭，三支羽箭連中草靶。'},
    {name:'兵法',stat:1,cost:20,bonus:'抄錄典籍',text:'在沙盤上迂迴包抄，斷了敵軍糧道。'},
    {name:'政略',stat:3,cost:20,bonus:'抄錄典籍',text:'對照田冊重算徭役，替村民省下半月農時。'}
  ];
  const guests=[
    {name:'趙雲',slot:2,perk:'武館省體力',lines:['槍要拿得穩，先看腳下。可願一起練練？','上回教你的步法，今日可還順手？','明早我陪你走幾趟，咱們以武會友。']},
    {name:'諸葛亮',slot:9,perk:'書院省體力',lines:['若只剩三日軍糧，足下會如何用兵？','守渡口、借東風，果然有些意思。','我已將要訣批在簡上，留給你細讀。']},
    {name:'劉備',slot:0,perk:'每份工多賺銅錢',lines:['我也曾織席販履。近來生計可好？','市中掌櫃正缺人，我替你引薦。','你辦事可靠，往後有好差事，我先想到你。']}
  ];
  const jobs=[
    {name:'貨棧幫工',cost:25,stat:2,base:10,text:'清點完貨物，掌櫃付清了工錢。'},
    {name:'護送商隊',cost:40,stat:0,base:24,text:'帶著商隊穿過山道，平安交貨。'},
    {name:'抄錄典籍',cost:18,stat:1,base:13,text:'校勘完殘卷，書商收下了謄本。'}
  ];
  const rank=x=>Math.floor(x/3);
  const relations=['初識','相熟','好友','知己'];
  function progress(s){
    return {skills:s.skills?.slice()??[0,0,0,0],bonds:s.bonds?.slice()??[0,0,0]};
  }
  const track=(list,n)=>list===undefined||(Array.isArray(list)&&list.length===n&&list.every(v=>range(v,9)));
  function date(day){
    return '建安'+(Math.floor(day/360)+1)+'年 '+(Math.floor(day/30)%12+1)+'月'+(day%30+1)+'日';
  }
  function valid(s){
    return !!s&&s.version===1&&typeof s.name==='string'&&/^[\p{L}]{1,8}$/u.test(s.name)
      &&typeof s.style==='string'&&/^[\p{L}]{0,6}$/u.test(s.style)
      &&range(s.face,5)&&range(s.home,2)&&range(s.origin,2)
      &&track(s.skills,4)&&track(s.bonds,3)&&path.valid(s.path)&&service.valid(s.service,s.day)
      &&family.valid(s.family,s.day)
      &&(s.retired===undefined||s.retired&&s.retired.retired===undefined&&valid(s.retired)&&
        s.retired.family?.generation+1===s.family?.generation&&s.retired.day<=s.day)
      &&Array.isArray(s.values)&&s.values.length===5&&s.values.every(v=>range(v,100))
      &&range(s.day,999999)&&range(s.period,4)&&range(s.energy,100)&&range(s.money,999999999)
      &&Array.isArray(s.log)&&s.log.length<=5&&s.log.every(t=>typeof t==='string'&&t.length<=128);
  }
  function attributes(home,points){
    const bonus=[[8,0,4,0,0],[0,8,0,4,0],[0,0,0,4,8]][home];
    return points.map((p,i)=>40+p+bonus[i]);
  }
  function create({name,style='',face,home,origin,points}){
    if(!range(home,2)||!Array.isArray(points)||points.length!==5||!points.every(p=>range(p,10))
      ||points.reduce((a,b)=>a+b,0)!==10)throw Error('請分配完 10 點屬性。');
    const s={version:1,name:name.trim(),style:style.trim(),face,home,origin,
      values:attributes(home,points),day:0,period:0,energy:100,money:50,log:[]};
    if(!valid(s))throw Error('姓名需 1～8 個字，表字最多 6 個字，僅限中外文字。');
    return s;
  }
  function options(s,id){
    const {skills,bonds}=progress(s);
    const levels=skills.map(rank),friends=bonds.map(rank);
    const site=sites[id];
    if(id===0||id===1){
      return lessons.slice(id*2,id*2+2).flatMap((lesson,j)=>{
        const skill=id*2+j;
        return [1,2].map(xp=>({
          ...lesson,skill,xp,name:xp===1?'自修':'請教名師',gain:xp===1?0:-20,
          cost:lesson.cost-friends[id]*3,
          title:lesson.name,detail:lesson.bonus+'每級多賺 5 錢',
          points:skills[skill],badge:'第 '+levels[skill]+' 級'
        }));
      });
    }
    if(id===4)return guests.flatMap((guest,bond)=>[1,2].map(xp=>({
      ...site,bond,xp,name:xp===1?'閒談':'設宴',gain:xp===1?0:-25,title:guest.name,
      points:bonds[bond],badge:bonds[bond]?relations[friends[bond]]:'未相識',
      detail:guest.perk+' · 每階 '+(bond===2?'4 錢':'3 點'),
      text:'「'+guest.lines[Math.min(2,friends[bond])]+'」'
    })));
    if(id===5)return jobs.map((job,i)=>{
      const pair=i===1?0:2;
      const unlocked=!i||levels[pair]+levels[pair+1]>0;
      const gain=job.base+Math.floor(s.values[job.stat]/5)+friends[2]*4+
        (i?5*(levels[pair]+levels[pair+1]):0);
      return {title:job.name,name:'接活',cost:job.cost,text:job.text,gain,
        detail:stats[job.stat]+'越高，工錢越多。'+(i?'每級相關技藝另加 5 錢。':''),
        lock:unlocked?'':lessons[pair].name+'或'+lessons[pair+1].name+'達 1 級解鎖'};
    });
    return [{...site,name:site.act,title:site.name,detail:site.story,gain:id===6?-10:0}];
  }
  function effect(s,id,choice=0){
    if(!range(id,sites.length-1))throw Error('地點不存在');
    const list=options(s,id);
    if(!range(choice,list.length-1))throw Error('行動不存在');
    const action=list[choice],{gain,cost,stat,points}=action;
    const xp=points===undefined?0:Math.min(action.xp,9-points);
    const improve=stat!==undefined&&s.values[stat]<100;
    const duty=service.goal(s.service)===id;
    const reason=action.lock||(s.period===4?'天色已晚，請先歇息。':s.energy<cost?'體力不足，請先歇息。':
      s.money+gain<0?'銅錢不足。':id===6&&s.energy===100?'體力已滿。':
      points===9&&(gain<0||(!improve&&!duty))?(id===4?'已是知己。':'技藝已滿級。'):
      xp===1&&action.xp===2?'只差 1 點，選免費行動即可。':
      !improve&&!duty&&stat!==undefined&&points===undefined?'此項屬性已滿。':'');
    const energy=Math.min(100-s.energy,-cost);
    const delta=(label,v)=>label+(v>0?' +':' ')+v;
    const label=[delta('體力',energy),gain&&delta('銅錢',gain),improve&&stats[stat]+' +1',
      xp&&delta(id===4?'好感':'熟練',xp)].filter(Boolean).join(' · ');
    return {...action,reason,energy,xp,improve,label};
  }
  // Each row contains the prompt, the preferred reply, an alternative and feedback.
  const talks={
    1:[
      [
        ['大軍每日耗糧八十石，現存四百石。若須留一日回程，最多可駐守幾日？','四日','五日','五日糧須留一日給歸途，故只可駐守四日。'],
        ['斥候一說橋已毀，一說仍可通行。如何安排糧車？','先派輕騎覆查','依較早的軍報出發','水勢時刻在變，須先查明橋況。'],
        ['山谷起霧，諸隊看不見令旗，如何傳達進退？','約定鼓金為號','多立幾面令旗','霧中難辨旗色，擊鼓鳴金較易傳令。']
      ],[
        ['春耕將至，河堤尚穩，縣衙欲大修門樓。你會如何安排？','秋收後再徵工','趁春日晴好動工','不誤農時，百姓才有收成。'],
        ['糧倉有陳穀和新穀，皆可食用。先發哪一批？','先發陳穀','先發新穀','推陳出新，能減少久藏的耗損。'],
        ['兩戶為田界爭執，各有一份私契。該如何裁定？','核對官冊，實地丈量','以年長者的契書為準','兼查簿冊與界石，方能服眾。']
      ]
    ],
    4:[
      [
        ['趙雲放下酒盞。「若同袍落在後頭，你當如何？」','安排接應，一同回營','先趕回去報捷','雲願與不棄同袍之人並肩。'],
        ['「新卒連敗三場，已不敢上場。」','陪他把步法重走一遍','勸他改當觀眾','肯耐心教人，才配帶兵。'],
        ['「今日校場勝了我，想討什麼賞？」','再請教一招','替我宣揚戰績','好，明晨再來切磋！']
      ],[
        ['諸葛亮攤開輿圖。「行軍前，你最想知道什麼？」','沿路水源與糧道','主將昔日戰績','未動兵，先問糧，足下甚合我意。'],
        ['「旁人皆贊成我的計策，唯你沉默，為何？」','我想試推敗局','我等先生定奪','能替我想到疏漏，才是真正的益友。'],
        ['「雨後訪我草廬，路上有何見聞？」','溪水漫過舊渡口','只顧趕路，未曾留意','小處也能看出水勢的變化。']
      ],[
        ['劉備望向門外。「河南來的流民，今夜宿在何處？」','我去借幾間空屋','待明日再議','有你同行，今夜可少些人受凍。'],
        ['「若有百金，你願如何用？」','替鄉人買種糧','換一匹名馬','讓鄉親有田可種，遠勝一時風光。'],
        ['「販履舊友來訪，偏逢郡守設宴。」','邀舊友同席','改日再見故人','富貴不忘故交，正是我心所願。']
      ]
    ]
  };
  function challenge(s,id,choice){
    if(![0,1,4].includes(id)||choice%2!==0)throw Error('無此互動');
    const e=effect(s,id,choice);
    if(id===0)return {prompt:'指針進入金色區域時，點擊'+(choice?'放箭':'出槍')+'。'};
    const rows=talks[id][choice/2];
    const [prompt,good,other,explain]=rows[(s.day+e.points)%rows.length];
    const correct=(s.period+s.day+choice/2+e.points)%2;
    return {prompt,answers:correct?[other,good]:[good,other],correct,explain};
  }
  function act(s,id,choice=0,answer){
    if(!valid(s))throw Error('存檔異常');
    if(s.path?.duel)throw Error('請先完成單挑');
    const next={...s,values:s.values.slice(),...progress(s)};
    let note;
    if(id==='rest'){
      next.day++;next.period=0;next.energy=100;
      note='歇息至明晨，體力恢復至 100。';
    }else{
      const e=effect(s,id,choice);
      if(e.reason)throw Error(e.reason);
      if(answer!==undefined){
        const q=challenge(s,id,choice);
        if(id===0?!range(answer,100):!range(answer,1))throw Error('無效回應');
        const hit=id===0?answer>=35&&answer<=65:answer===q.correct;
        if(hit&&e.points<8){
          e.xp++;
          e.label=e.label.replace(/(熟練|好感) \+1$/,'$1 +2');
        }
        e.name=id===0?'試招':id===1?'策問':'對談';
        e.text=id===0?(hit?'正中目標！':'稍有偏差，再試一次。'):
          id===1?(hit?'答得好！':'再想一想。')+q.explain:
          hit?'「'+q.explain+'」':'對方輕輕搖頭，轉而談起了別的事。';
      }
      next.period++;next.energy+=e.energy;next.money+=e.gain;
      if(e.improve)next.values[e.stat]++;
      let milestone='';
      if(e.xp){
        const value=e.points+e.xp;
        if(id===4)next.bonds[e.bond]=value;
        else next.skills[e.skill]=value;
        if(rank(value)>rank(e.points))milestone=id===4?'成為'+relations[rank(value)]+'！':'升至 '+rank(value)+' 級！';
      }
      note=e.title+' · '+e.name+'　'+milestone+e.text+' '+e.label;
    }
    next.log=[date(s.day)+' '+periods[s.period]+' ｜ '+note,...s.log].slice(0,5);
    return service.advance(next,id);
  }
  const api={portraits,stats,origins,homes,periods,sites,date,valid,attributes,create,effect,act,options,guests,lessons,progress,rank,relations,challenge};
  if(typeof module==='object')module.exports=api;
  else root.SangoAmbition=api;
})(globalThis);
