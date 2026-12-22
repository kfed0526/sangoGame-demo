(()=>{
 'use strict';
 const $=id=>document.getElementById(id),api=window.sangoGenerals;
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
 const labels={diamonds:'鑽石',tickets:'武將招募令',manuals:'兵書',grain:'糧草',silver:'銀兩',constructionSpeed:'建設加速符',researchSpeed:'研究加速符',marchSpeed:'行軍加速符',accelerators:'產量加速符'};
 const routes={collect:'#city',generals:'#summon',gear:'#summon-weapons',build:'#city',research:'#research',recruit:'#troops',wins:'#campaign',refine:'#generals-upgrade',shop:'#shop',growth:'#generals',speed:'#city'};
 const fmt=n=>n.toLocaleString('zh-TW');
 const rewards=r=>Object.entries(r).map(([key,value])=>(labels[key]??key)+' ×'+fmt(value)).join(' · ');
 let tab='daily';
 function action(label,handler,disabled=false){const b=make('button','city-primary',label);b.type='button';b.disabled=disabled;b.addEventListener('click',handler);return b;}
 function claimed(type,id){const r=api.claimMission(type,id);$('mission-notice').textContent=r?'已領取：'+rewards(r):'目前無法領取。';}
 function card(item,type){
   const el=make('article','mission-card '+(item.claimable?'claimable':item.claimed?'claimed':'')),detail=make('div','mission-card-detail');
   detail.append(make('h4','',item.name),make('p','',item.description),make('small','mission-rewards',rewards(item.reward)+(type==='daily'?' · 活躍度 +'+item.points:'')));
   const right=make('div','mission-card-action');right.append(make('strong','mission-count',fmt(item.progress)+' / '+fmt(item.target)));
   const track=make('div','mission-progress-track'),fill=make('span','mission-progress-fill');fill.style.width=Math.min(100,item.progress/item.target*100)+'%';track.append(fill);right.append(track);
   if(item.claimable)right.append(action('領取獎勵',()=>claimed(type,item.id)));
   else if(item.claimed)right.append(make('span','mission-complete','已領取'));
   else if(type==='daily'&&routes[item.id]){const link=make('a','library-link','前往完成 →');link.href=routes[item.id];right.append(link);}
   else right.append(make('span','mission-pending','未完成'));
   el.append(detail,right);return el;
 }
 function render(){
   if($('missions-view').hidden)return;
   const s=api.missionState(),daily=tab==='daily';
   $('mission-tab-daily').setAttribute('aria-pressed',String(daily));$('mission-tab-achievement').setAttribute('aria-pressed',String(!daily));
   $('mission-date').textContent=daily?s.date+' · 每日 00:00 重置':'永久成長紀錄';
   $('mission-activity').hidden=!daily;
   $('mission-points').textContent='活躍度 '+s.points+' · 最高寶箱 '+s.maxPoints;
   $('mission-activity-fill').style.width=Math.min(100,s.points/s.maxPoints*100)+'%';
   $('mission-chests').replaceChildren(...s.chests.map(b=>{
     const c=make('article','shop-item mission-chest '+(b.claimable?'claimable':b.claimed?'claimed':''));
     c.append(make('strong','mission-chest-title',b.name),make('span','',b.target+' 活躍度'),make('small','mission-rewards',rewards(b.reward)),action(b.claimed?'已領取':b.claimable?'開啟寶箱':'尚未達標',()=>claimed('box',b.id),!b.claimable));return c;
   }));
   $('mission-heading-count').textContent=daily?'每日任務 · '+s.tasks.filter(x=>x.claimed).length+' / '+s.tasks.length+' 已領取':'永久成就 · '+s.achievements.filter(x=>x.claimed).length+' / '+s.achievements.length+' 已領取';
   $('mission-grid').replaceChildren(...(daily?s.tasks:s.achievements).map(x=>card(x,daily?'daily':'achievement')));
   $('mission-claim-all').disabled=!(daily?s.dailyClaimable:s.achievementClaimable);
 }
 $('mission-tab-daily').addEventListener('click',()=>{tab='daily';render();});
 $('mission-tab-achievement').addEventListener('click',()=>{tab='achievement';render();});
 $('mission-claim-all').addEventListener('click',()=>{const r=api.claimAllMissions(tab);$('mission-notice').textContent=r?'已領取 '+r.claimed+' 項獎勵：'+rewards(r.reward):'沒有可領取獎勵。';});
 window.sangoMissionView={render};render();
})();
