(function(root){
  'use strict';
  const path=typeof module==='object'?require('./ambition-path'):root.SangoPath;
  const people=[
    {given:'清蘭',job:'醫者',stat:1,art:'palace-jade',wish:0,story:'山路難行，可願陪我去尋春日第一株藥草？',vow:'往後四季，我們一起看草木榮枯。'},
    {given:'晚晴',job:'琴師',stat:4,art:'palace-lotus',wish:1,story:'我新譜了一曲，不知在水邊聽來如何？',vow:'從今往後，曲中便有你我二人。'},
    {given:'行舟',job:'遊俠',stat:0,slot:2,wish:0,story:'山那頭有條古道，我想去看看。你也來嗎？',vow:'千里江山，終於有了想回的地方。'},
    {given:'景和',job:'書生',stat:3,slot:7,wish:2,story:'書市有卷舊地圖，想邀你一道去看看。',vow:'此後的家書，都由我與你一起寫。'}
  ];
  const dates=['踏青','聽琴','逛書市'];
  const courses=['習武','讀書','統兵','理政','禮樂'];
  const surnames=Array.from('沈柳裴陸顧蕭賀蘇陶謝程杜袁蔣夏秦方宋林趙');
  const givenNames=[['知微','映雪','長風','懷瑾'],['含章','疏影','雲起','文遠'],['若棠','月華','定川','明庭']];
  const memories=[
    ['她蹲下身，將一葉薄荷放進你的掌心。','你們共撐一把油紙傘，聽她說起開醫館的心願。','她把曬好的香草縫成一只小香囊送給你。'],
    ['她彈錯一個音，抬眼看你是否聽出。','她將曲子最後一段留白，請你替它取名。','水面月色悠悠，她終於為你奏完那首曲子。'],
    ['他扶你越過山溪，回頭笑說前方風景更好。','你們在古道盡頭分食一塊胡餅，聊起日後的歸處。','他將一路見過的山川畫在布上，留給你收藏。'],
    ['他把找到的舊地圖攤開，與你尋找故鄉。','你們挑燈讀到更深，誰也捨不得先合上書。','他在地圖的一角畫上小屋，說想有個安穩的家。']
  ];
  const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
  const nameOk=x=>typeof x==='string'&&/^[\p{L}]{1,8}$/u.test(x);
  const fresh=()=>({generation:1,history:[],love:[0,0,0,0],partner:null,married:false,children:[]});
  const read=s=>s.family??fresh();
  function name(f,i){
    const group=(f.generation-1)%4;
    return surnames[(f.generation-1+i)%surnames.length]+(group?givenNames[group-1][i]:people[i].given);
  }
  function portrait(f,i){
    if(i<2){
      const art=['palace-jade','palace-lotus','palace-zhenji','palace-caiwenji'];
      return {art:art[((f.generation-1)*2+i)%4]};
    }
    return {slot:[[2,7],[4,9],[1,6],[0,8]][(f.generation-1)%4][i-2]};
  }
  const age=(s,c)=>Math.floor((s.day-c.born)/360);
  function valid(f,day){
    if(f===undefined)return true;
    return !!f&&int(f.generation,9999)&&f.generation>0&&Array.isArray(f.history)&&f.history.length===Math.min(f.generation-1,20)
      &&f.history.every(a=>a&&nameOk(a.name)&&nameOk(a.spouse)&&int(a.fame,999999999)&&int(a.day,day)
        &&Array.isArray(a.kids)&&a.kids.length<=2&&a.kids.every(nameOk))
      &&Array.isArray(f.love)&&f.love.length===4&&f.love.every(x=>int(x,12))
      &&(f.partner===null||int(f.partner,3)&&f.love[f.partner]>=4)
      &&typeof f.married==='boolean'&&(!f.married||f.partner!==null&&f.love[f.partner]>=8)
      &&Array.isArray(f.children)&&f.children.length<=(f.married?2:0)
      &&f.children.every(c=>c&&nameOk(c.name)&&int(c.face,5)&&int(c.born,day)&&Array.isArray(c.lessons)
        &&c.lessons.length<=3&&c.lessons.every(x=>int(x,4)));
  }
  function preview(s,i){
    const f=read(s),c=f.children[i],parent=path.read(s);
    if(!c)throw Error('請先選擇子女');
    const values=s.values.map((v,k)=>Math.min(100,35+Math.floor(v/4)+(people[f.partner].stat===k?4:0)+c.lessons.filter(x=>x===k).length*4));
    return {name:c.name,face:c.face,values,skills:(s.skills??[0,0,0,0]).map(x=>Math.floor(x/2)),
      money:Math.floor(s.money*0.75),fame:Math.floor(parent.fame/4)};
  }
  function act(s,kind,i,choice,stamp){
    if(s.path?.duel)throw Error('請先完成單挑');
    const prev=read(s);
    const f={...prev,love:prev.love.slice(),children:prev.children.slice()};
    const n={...s,family:f};
    const child=int(i,1)?f.children[i]:null;
    const requireState=(ok,msg)=>{if(!ok)throw Error(msg);};
    function spend(energy,coins=0){
      requireState(s.period<4,'入夜了，請先歇息。');
      requireState(s.energy>=energy,'體力不足，請先歇息。');
      requireState(s.money>=coins,'銅錢不足，可到市集打工。');
      n.period++;n.energy-=energy;n.money-=coins;
    }
    let note;
    if(['date','promise','wed','part'].includes(kind)){
      requireState(int(i,3)&&(f.partner===null||f.partner===i),'已有心上人。');
      const who=name(f,i),p=people[i];
      if(kind==='date'){
        requireState(int(choice,2)&&f.love[i]<12,'情意已滿。');
        spend(10);
        const gain=Math.min(12-f.love[i],choice===p.wish?3:2);
        f.love[i]+=gain;
        const memory=memories[i][Math.min(2,Math.floor(prev.love[i]/3))];
        note='與'+who+dates[choice]+'，情意 +'+gain+'。'+(choice===p.wish?memory:'「今日有你相伴，真好。」');
      }else if(kind==='promise'){
        requireState(f.partner===null&&f.love[i]>=4,'情意達 4 才能定情。');
        spend(10);f.partner=i;note='與'+who+'定情。「下次還在橋邊等你。」';
      }else if(kind==='part'){
        requireState(f.partner===i&&!f.married,'無法解除婚約。');
        f.partner=null;f.love[i]=2;note='與'+who+'話別，各自珍重。';
      }else{
        requireState(f.partner===i&&!f.married&&f.love[i]>=8,'定情且情意達 8 才可成婚。');
        spend(10,40);f.married=true;note='與'+who+'成婚。「'+p.vow+'」';
      }
    }else if(kind==='child'){
      requireState(f.married&&f.love[f.partner]>=10&&f.children.length<2,'婚後情意達 10 可迎接子女，最多兩名。');
      requireState(int(i,5)&&nameOk(choice)&&choice!==s.name&&choice!==name(f,f.partner)&&!f.children.some(c=>c.name===choice),'請輸入 1 至 8 個文字，勿與家人同名。');
      spend(10,20);
      f.children.push({name:choice,born:s.day,face:i,lessons:[]});
      note='家中添了'+(i<3?'兒子':'女兒')+choice+'，取名入譜。';
    }else if(kind==='study'){
      requireState(child&&int(choice,4)&&child.lessons.length<3,'家學已修畢。');
      requireState(age(s,child)>=(child.lessons.length+1)*6,'尚未到下一次授課年齡。');
      spend(15);
      f.children[i]={...child,lessons:[...child.lessons,choice]};
      note='指導'+child.name+courses[choice]+'，傳承屬性 +4。';
    }else if(kind==='years'){
      requireState(child&&age(s,child)<18,'子女已成年。');
      const target=child.born+2160*(Math.floor(age(s,child)/6)+1);
      requireState(target<=999999,'超過遊戲日曆範圍。');
      n.day=target;n.period=0;n.energy=100;
      note='歲月流轉，'+child.name+'已滿 '+age(n,child)+' 歲。';
    }else if(kind==='inherit'){
      requireState(child&&age(s,child)>=18&&child.lessons.length===3,'年滿 18 歲並完成三次家學後才能接棒。');
      const heir=preview(s,i),family=fresh();
      family.generation=f.generation+1;
      family.history=[{name:s.name,spouse:name(f,f.partner),kids:f.children.map(c=>c.name),day:s.day,fame:path.read(s).fame},...f.history].slice(0,20);
      const retired={...s};delete retired.retired;
      return {version:1,name:heir.name,style:'',face:heir.face,origin:s.origin,home:s.home,day:s.day,period:s.period,
        energy:s.energy,values:heir.values,money:heir.money,skills:heir.skills,bonds:[0,0,0],
        path:{...path.read({}),fame:heir.fame},family,retired,log:[stamp+' ｜ '+heir.name+'繼承家業，成為第 '+family.generation+' 代家主。']};
    }else if(kind==='restore'){
      requireState(s.retired,'沒有上一代存檔。');
      return s.retired;
    }else throw Error('無此家宅行動');
    n.log=[stamp+' ｜ '+note,...s.log].slice(0,5);
    return n;
  }
  const api={people,dates,courses,read,name,portrait,age,valid,preview,act};
  if(typeof module==='object')module.exports=api;
  else root.SangoFamily=api;
})(globalThis);
