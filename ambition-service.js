(function(root){
  'use strict';
  const lords=[
    {name:'曹操',slot:20,seat:'許都',special:0,motto:'兵貴精，不貴多。替我把新軍練起來。',perk:'每次回報多得 2 功勳'},
    {name:'劉備',slot:0,seat:'新野',special:1,motto:'百姓肯安居，才是我等立足之本。',perk:'每次回報多得 3 名聲'},
    {name:'孫權',slot:29,seat:'建業',special:2,motto:'江上糧船往來，少不得精明能幹的人。',perk:'每次回報多得 15 銅錢'}
  ];
  const ranks=[
    {name:'軍吏',merit:0,pay:45},{name:'都伯',merit:20,pay:70},
    {name:'校尉',merit:50,pay:110},{name:'中郎將',merit:90,pay:160},
    {name:'偏將軍',merit:150,pay:220},{name:'大將軍',merit:240,pay:320}
  ];
  // Town indices 0–5, 7 records a completed victory, not the start of a duel.
  const orders=[
    {name:'操練新軍',story:'先向教頭取經，再將新陣教給兵卒。',steps:[0,2],skill:0},
    {name:'重訂田冊',story:'去書院查閱舊例，再到官府處理田契爭端。',steps:[1,3],skill:3},
    {name:'籌措軍糧',story:'到酒館打聽糧價，再到市集幫工聯絡商戶。',steps:[4,5],skill:1},
    {name:'校場揚威',story:'研習兵法，再去單挑擊敗任一武將。',steps:[1,7],skill:2}
  ];
  const stepNames=['武館修練','書院學習','兵營操演','官府協理','酒館交友','市集打工','','單挑取勝'];
  const count=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
  function valid(c,day){
    if(c===undefined)return true;
    return !!c&&count(c.lord,2)&&count(c.merit,99999999)&&count(c.days,2)
      &&(c.reported===-1||count(c.reported,day))
      &&(c.order===null?c.step===0:count(c.order,3)&&count(c.step,2)&&c.reported!==day);
  }
  const rank=c=>ranks.filter(r=>r.merit<=c.merit).at(-1);
  const goal=c=>orders[c?.order]?.steps[c?.step];
  function requirement(s,i){
    if(!count(i,2))throw Error('無此勢力');
    if((s.path?.fame??0)>=10)return '';
    if(i===1&&(s.bonds?.[2]??0)>=3)return '';
    if(i===0&&(s.skills?.[2]??0)>=3)return '';
    if(i===2&&(s.skills?.[1]??0)>=3)return '';
    return '需名聲 10 或'+['兵法 1 級','劉備好感 3','騎射 1 級'][i];
  }
  function reward(s,i){
    const c=s.service,l=lords[c.lord],o=orders[i];
    const skill=Math.floor((s.skills?.[o.skill]??0)/3);
    return {merit:10+(i===l.special?3:0)+(c.lord===0?2:0)+(i===3?5:0),
      fame:3+(c.lord===1?3:0),money:20+skill*5+(c.lord===2?15:0)};
  }
  function action(s,kind,i,stamp){
    if(s.path?.duel)throw Error('請先完成單挑');
    const c=s.service,n={...s};
    let note;
    if(kind==='join'){
      if(c)throw Error('已有主公');
      const reason=requirement(s,i);
      if(reason)throw Error(reason);
      n.service={lord:i,merit:0,days:0,reported:-1,order:null,step:0};
      note='投效'+lords[i].name+'，受任軍吏。';
    }else{
      if(!c)throw Error('尚未出仕');
      if(kind==='take'){
        if(c.order!==null||c.reported===s.day||!count(i,3))throw Error('無法接令');
        n.service={...c,order:i};
        note='領命「'+orders[i].name+'」，先去'+stepNames[goal(n.service)]+'。';
      }else if(kind==='report'){
        if(c.order===null||c.step!==2||c.reported===s.day)throw Error('尚不能回報');
        const r=reward(s,c.order);
        const next=n.service={...c,merit:c.merit+r.merit,days:(c.days+1)%3,reported:s.day,order:null,step:0};
        n.money+=r.money;
        const path=typeof module==='object'?require('./ambition-path'):root.SangoPath;
        const current=path.read(s);
        n.path={...current,fame:current.fame+r.fame};
        note='完成「'+orders[c.order].name+'」，功勳 +'+r.merit+'、名聲 +'+r.fame+'、銅錢 +'+r.money+'。';
        if(rank(c)!==rank(next))note+='升任'+rank(next).name+'！';
        if(next.days===0){
          const pay=rank(next).pay;
          n.money+=pay;note+='俸祿 +'+pay+' 銅錢。';
        }
      }else if(kind==='leave'){
        if(c.reported===s.day)throw Error('回報當日不可辭官');
        delete n.service;note='辭別'+lords[c.lord].name+'，重歸在野。';
      }else throw Error('無此政令');
    }
    n.log=[stamp+' ｜ '+note,...s.log].slice(0,5);
    return n;
  }
  function advance(s,site){
    const c=s.service;
    if(!c||goal(c)!==site)return s;
    const next={...c,step:c.step+1};
    const text=next.step===2?'任務完成，請回報。':'下一步：'+stepNames[goal(next)]+'。';
    return {...s,service:next,log:[s.log[0]+' '+text,...s.log.slice(1)]};
  }
  const api={lords,ranks,orders,stepNames,valid,rank,goal,requirement,reward,action,advance};
  if(typeof module==='object')module.exports=api;
  else root.SangoService=api;
})(globalThis);
