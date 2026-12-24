(function(root){
  'use strict';
  const portraits=['palace-prince-warrior','palace-prince-strategist','palace-prince',
    'palace-princess-warrior','palace-princess-strategist','palace-princess-court'];
  const stats=['武力','智力','統率','政治','魅力'];
  const origins=['洛陽','成都','建業'];
  const homes=['武門','書香','商戶'];
  const periods=['清晨','午間','午後','黃昏','入夜'];
  const sites=[
    {name:'武館',x:84,y:75,story:'校場上木刀相擊，教頭招手邀你拆招。',act:'對練',cost:35,stat:0,text:'抓準破綻，一刀挑開了對手的木劍。'},
    {name:'書院',x:17,y:20,story:'竹簡堆滿長案，先生正講到火攻之計。',act:'研讀兵法',cost:20,stat:1,text:'反覆推演風向，終於悟出破陣之法。'},
    {name:'兵營',x:63,y:65,story:'新卒隊形散亂，屯長請你指點一二。',act:'操演軍陣',cost:30,stat:2,text:'令旗一揮，眾人進退已有章法。'},
    {name:'官府',x:50,y:13,story:'衙門前擠滿請願的百姓，案牘堆積如山。',act:'協理民事',cost:25,stat:3,text:'查明田契，解開兩戶人家的地界紛爭。'},
    {name:'酒館',x:83,y:35,story:'行商與遊俠同席，談論著各地的風土人情。',act:'結識鄉里',cost:15,stat:4,text:'你講了一段行路見聞，眾人紛紛叫好。'},
    {name:'市集',x:20,y:65,story:'車馬往來，貨棧正缺人手。統率越高，所得越多。',act:'幫工',cost:25,text:'趕在收市前清點完貨物，掌櫃付了工錢。'},
    {name:'客棧',x:45,y:86,story:'店家端上熱湯與炊餅。小憩用去一個時段，也可直接歇到明晨。',act:'用膳',cost:-40,text:'一碗熱湯下肚，又有了精神。'}
  ];
  const range=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  function date(day){
    return '建安'+(Math.floor(day/360)+1)+'年 '+(Math.floor(day/30)%12+1)+'月'+(day%30+1)+'日';
  }
  function valid(s){
    return !!s&&s.version===1&&typeof s.name==='string'&&/^[\p{L}]{1,8}$/u.test(s.name)
      &&typeof s.style==='string'&&/^[\p{L}]{0,6}$/u.test(s.style)
      &&range(s.face,5)&&range(s.home,2)&&range(s.origin,2)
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
  function effect(s,id){
    const site=sites[id];
    if(!site)throw Error('地點不存在');
    const gain=id===5?10+Math.floor(s.values[2]/5):id===6?-10:0;
    const reason=s.period===4?'天色已晚，請先歇息。':s.energy<site.cost?'體力不足，請先歇息。':
      s.money+gain<0?'銅錢不足。':id===6&&s.energy===100?'體力已滿。':
      s.values[site.stat]===100?'此項屬性已滿。':'';
    const energy=Math.min(100-s.energy,-site.cost);
    const delta=(label,v)=>label+(v>0?' +':' ')+v;
    return {reason,gain,energy,label:[delta('體力',energy),gain?delta('銅錢',gain):stats[site.stat]+' +1'].join(' · ')};
  }
  function act(s,id){
    if(!valid(s))throw Error('存檔異常');
    const next={...s,values:s.values.slice()};
    let note;
    if(id==='rest'){
      next.day++;next.period=0;next.energy=100;
      note='歇息至明晨，體力恢復至 100。';
    }else{
      const e=effect(s,id),site=sites[id];
      if(e.reason)throw Error(e.reason);
      next.period++;next.energy+=e.energy;next.money+=e.gain;
      if(site.stat!==undefined)next.values[site.stat]++;
      note=site.name+' · '+site.text+' '+e.label;
    }
    next.log=[date(s.day)+' '+periods[s.period]+' ｜ '+note,...s.log].slice(0,5);
    return next;
  }
  const api={portraits,stats,origins,homes,periods,sites,date,valid,attributes,create,effect,act};
  if(typeof module==='object')module.exports=api;
  else root.SangoAmbition=api;
})(globalThis);
