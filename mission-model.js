((root)=>{
 'use strict';
 const dayMs=86400000,day=now=>Math.floor((now+28800000)/dayMs);
 const daily=Object.freeze(Object.fromEntries([
 ['login','每日登入','登入遊戲',1,{diamonds:20}],
 ['collect','收取資源','收取城池或領地資源',1,{grain:120,silver:90}],
 ['generals','招兵買馬','招募 1 次武將（含酒館）',1,{manuals:30}],
 ['gear','尋覓兵器','抽取 1 次裝備',1,{diamonds:20}],
 ['build','城池建設','開始 1 項建築升級',1,{constructionSpeed:1}],
 ['research','研習兵法','開始 1 項科技研究',1,{researchSpeed:1}],
 ['recruit','整軍備戰','招募 100 名士兵',100,{grain:150,silver:100}],
 ['wins','百戰群英','取得任意戰鬥勝利 2 次',2,{diamonds:30}],
 ['refine','百鍊成鋼','完成 1 次裝備精煉嘗試',1,{diamonds:20}],
 ['shop','軍需採買','於鑽石商城購買商品 1 次',1,{diamonds:20}],
 ['growth','武將養成','完成 1 次武將養成操作',1,{manuals:40}],
 ['speed','爭分奪秒','成功使用任一加速符 1 次',1,{diamonds:20}]
 ].map(([id,name,description,target,reward])=>[id,Object.freeze({id,name,description,target,reward,points:10})])));
 const boxes=Object.freeze([
 {id:'bronze',target:30,name:'銅製寶箱',reward:{diamonds:50,tickets:1}},
 {id:'silver',target:60,name:'白銀寶箱',reward:{diamonds:100,tickets:2,manuals:50}},
 {id:'gold',target:80,name:'黃金寶箱',reward:{diamonds:200,tickets:3,grain:500,silver:500}}
 ]);
 const achievements=Object.freeze(Object.fromEntries([
 ['heroes5','初聚英才','收錄武將 5 位','heroes',5,{diamonds:100,tickets:2}],
 ['heroes15','人才濟濟','收錄武將 15 位','heroes',15,{diamonds:300,tickets:5}],
 ['heroes31','群英集結','收錄 31 位武將','heroes',31,{diamonds:1000,tickets:10}],
 ['rare5','名將如雲','收錄金色以上武將 5 位','rare',5,{diamonds:300,tickets:3}],
 ['level20','嶄露鋒芒','任一武將達 Lv.20','level',20,{diamonds:150,manuals:100}],
 ['level40','獨當一面','任一武將達 Lv.40','level',40,{diamonds:300,manuals:300}],
 ['hall3','城郭初興','主城達 Lv.3','hall',3,{diamonds:100,constructionSpeed:2}],
 ['hall5','一方雄城','主城達 Lv.5','hall',5,{diamonds:300,constructionSpeed:3}],
 ['hall10','王都大業','主城達 Lv.10','hall',10,{diamonds:1000,constructionSpeed:5}],
 ['tech5','博聞強識','累積完成 5 級科技','tech',5,{diamonds:100,researchSpeed:2}],
 ['tech20','運籌帷幄','累積完成 20 級科技','tech',20,{diamonds:300,researchSpeed:3}],
 ['tech60','經世之才','累積完成 60 級科技','tech',60,{diamonds:600,researchSpeed:5}],
 ['territory1','初拓疆土','攻占 1 座敵方城池','territory',1,{diamonds:100,grain:500}],
 ['territory5','雄踞一方','攻占 5 座敵方城池','territory',5,{diamonds:500,marchSpeed:3}],
 ['territory11','雄霸諸州','攻占 11 座敵方城池','territory',11,{diamonds:1500,tickets:10}],
 ['sites59','天下一統','占領全部 60 個據點','sites',59,{diamonds:5000,tickets:30}],
 ['territory23','名城盡收','攻占全部 23 座敵方城池','territory',23,{diamonds:3000,tickets:20}],
 ['chapter3','征途初成','首次通關 3 個主線關卡','chapter',3,{diamonds:100,tickets:2}],
 ['chapter10','逐鹿中原','首次通關全部 10 個主線關卡','chapter',10,{diamonds:500,tickets:5}],
 ['gear10','神兵初現','累計抽取 10 次裝備','gear',10,{diamonds:100}],
 ['gear100','兵甲滿庫','累計抽取 100 次裝備','gear',100,{diamonds:500}],
 ['vip5','尊榮之路','達到 VIP 5','vip',5,{diamonds:300}]
 ].map(([id,name,description,metric,target,reward])=>[id,Object.freeze({id,name,description,metric,target,reward})])));
 const initial=()=>({day:-1,counts:{},claimed:[],boxes:[],achievements:[]});
 const safe=(x)=>Number.isSafeInteger(x)&&x>=0?x:0;
 const unique=(items,allowed)=>Array.isArray(items)?[...new Set(items.filter(x=>allowed.includes(x)))]:[];
 function points(s){return s.claimed.reduce((n,id)=>n+(daily[id]?.points??0),0);}
 function restore(raw){
   const s=initial();if(!raw||typeof raw!=='object')return s;
   if(Number.isSafeInteger(raw.day)&&raw.day>=-1&&raw.day<=100000000)s.day=raw.day;
   for(const id of Object.keys(daily)){const n=Math.min(daily[id].target,safe(raw.counts?.[id]));if(n)s.counts[id]=n;}
   s.claimed=unique(raw.claimed,Object.keys(daily)).filter(id=>(s.counts[id]??0)>=daily[id].target);
   s.boxes=unique(raw.boxes,boxes.filter(b=>points(s)>=b.target).map(b=>b.id));
   s.achievements=unique(raw.achievements,Object.keys(achievements));return s;
 }
 function sync(s,now=Date.now()){
   const d=day(now);if(d>s.day){s.day=d;s.counts={login:1};s.claimed=[];s.boxes=[];return true;}
   if(d===s.day&&!s.counts.login){s.counts.login=1;return true;}return false;
 }
 function record(s,id,amount=1,now=Date.now()){
   if(!Object.hasOwn(daily,id)||!Number.isSafeInteger(amount)||amount<=0)return false;
   const changed=sync(s,now);if(day(now)!==s.day)return changed;
   const n=Math.min(daily[id].target,(s.counts[id]??0)+amount);if(n===(s.counts[id]??0))return changed;
   s.counts[id]=n;return true;
 }
 function status(s,metrics={},now=Date.now()){
   sync(s,now);const active=day(now)===s.day,score=points(s);
   const tasks=Object.values(daily).map(d=>({...d,progress:s.counts[d.id]??0,claimed:s.claimed.includes(d.id),claimable:active&&!s.claimed.includes(d.id)&&(s.counts[d.id]??0)>=d.target}));
   const chests=boxes.map(b=>({...b,claimed:s.boxes.includes(b.id),claimable:active&&!s.boxes.includes(b.id)&&score>=b.target}));
   const goals=Object.values(achievements).map(a=>({...a,progress:Math.min(a.target,safe(metrics[a.metric])),claimed:s.achievements.includes(a.id),claimable:!s.achievements.includes(a.id)&&safe(metrics[a.metric])>=a.target}));
   return {day:s.day,date:new Date(s.day*dayMs).toISOString().slice(0,10),points:score,maxPoints:boxes.at(-1).target,tasks,chests,achievements:goals,dailyClaimable:tasks.filter(x=>x.claimable).length+chests.filter(x=>x.claimable).length,achievementClaimable:goals.filter(x=>x.claimable).length};
 }
 function claim(s,type,id,metrics={},now=Date.now()){
   const q=status(s,metrics,now),list=type==='daily'?q.tasks:type==='box'?q.chests:type==='achievement'?q.achievements:null;
   const item=list?.find(x=>x.id===id);if(!item?.claimable)return null;
   (type==='daily'?s.claimed:type==='box'?s.boxes:s.achievements).push(id);return {...item.reward};
 }
 const api={daily,boxes,achievements,initial,restore,sync,record,status,claim};
 if(typeof module==='object')module.exports=api;else root.SangoMission=api;
})(globalThis);
