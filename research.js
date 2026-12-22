(()=>{
 'use strict';
 const $=id=>document.getElementById(id),model=window.SangoGenerals.researchModel,api=window.sangoGenerals;
 const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
 const fmt=n=>n.toLocaleString('zh-TW');
 const countdown=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
 let category='military',activeJobs=[],speedChoices=[];
 function slot(index,unlocked){const suffix=index?'-2':'',job=activeJobs[index],select=$('research-speed-select'+suffix),button=$('research-speed'+suffix),heading=$('research-active-heading'+suffix),timer=$('research-countdown'+suffix);heading.textContent=job?'研究中：'+model.definitions[job.id].name+' Lv.'+job.target:unlocked?'可開始研究':'尚未解鎖 · 終生卡 +1';timer.textContent=job?'剩餘 '+countdown(job.finishAt-Date.now()):'';const previous=select.value;select.replaceChildren(...speedChoices.map(x=>{const op=make('option','',x.minutes+' 分鐘（'+x.count+'）');op.value=x.id;op.disabled=!x.count;return op;}));select.value=speedChoices.find(x=>x.id===previous&&x.count)?.id??speedChoices.find(x=>x.count)?.id??speedChoices[0].id;select.disabled=!job||!speedChoices.some(x=>x.count);const update=()=>{const x=speedChoices.find(x=>x.id===select.value);button.textContent='使用加速符 −'+(x?.minutes??1)+' 分鐘';button.disabled=!job||!x?.count;};select.onchange=update;update();}
 function applySpeed(index){const suffix=index?'-2':'',job=activeJobs[index];if(job&&api.useSpeed($('research-speed-select'+suffix).value,job.id))$('research-notice').textContent='已使用科技研究加速符。';}
 const effect=(d,level)=>d.id==='engineering'?(level?'建設隊列 +1（永久）':'解鎖永久建設隊列 +1'):d.effect+' '+(['defense','buildSpeed','buildCost','marchCost'].includes(d.id)?'−':'+')+(d.step*level)+'%';
 const selected={};
 const grid=$('research-grid'),lines=$('research-lines'),detail=$('research-detail');
 let edges=[];
 function drawLines(){
   if(!grid.clientWidth)return;
   const paths=[];
   for(const {from,to,met,skip} of edges){
     const x=from.offsetLeft+from.offsetWidth/2,y=from.offsetTop+from.offsetHeight;
     const end=to.offsetLeft+to.offsetWidth/2,bottom=to.offsetTop;
     const path=document.createElementNS('http://www.w3.org/2000/svg','path');
     // A direct dependency that skips a tier travels around the intermediate node.
     const route=skip?'M '+(from.offsetLeft+from.offsetWidth)+' '+(y-from.offsetHeight/2)+' H '+(grid.clientWidth-8)+' V '+(bottom+to.offsetHeight/2)+' H '+(to.offsetLeft+to.offsetWidth)
       :'M '+x+' '+y+' V '+((bottom+y)/2)+' H '+end+' V '+bottom;
     path.setAttribute('d',route);path.setAttribute('class',met?'met':'pending');paths.push(path);
   }
   lines.replaceChildren(...paths);
 }
 if(window.ResizeObserver)new window.ResizeObserver(drawLines).observe(grid);
 function showDetail(s,id){
   selected[category]=id;
   for(const node of grid.children)node.setAttribute('aria-pressed',String(node.dataset.tech===id));
   const d=model.definitions[id],q=s.quotes[id],running=s.jobs.some(j=>j.id===id);
   const title=make('h3','',d.name+' · Lv.'+q.level+' / '+d.max);
   detail.replaceChildren(make('small','',model.categories[category]),title,make('p','research-current',effect(d,q.level)));
   if(q.level>=d.max){detail.append(make('strong','research-max','已完成最高等級'));return;}
   detail.append(make('p','research-next','下一級　'+effect(d,q.next)));
   const list=make('div','tech-requirements');
   list.append(make('span','','主城 Lv.'+d.hall+' 以上'));
   for(const [key,need] of d.requires){
     const met=s.levels[key]>=need;
     const link=make('button',met?'met':'pending',(met?'✓ ':'◇ ')+model.definitions[key].name+'　Lv.'+s.levels[key]+' / '+need);
     link.type='button';link.addEventListener('click',()=>{showDetail(s,key);grid.querySelector('[data-tech="'+key+'"]').focus();});
     list.append(link);
   }
   const cost=make('div','tech-cost');
   for(const [key,label] of [['grain','糧草'],['silver','銀兩'],['manuals','兵書']])cost.append(make('span',s[key]<q.cost[key]?'short':'',label+' '+fmt(q.cost[key])));
   const label=running?'研究中':({busy:'研究隊列已滿',hall:'主城等級不足',prerequisite:'前置科技未完成',resources:'資源不足'})[q.reason]??'研究至 Lv.'+q.next;
   const b=make('button','city-primary',label);b.type='button';b.disabled=!q.allowed;
   b.addEventListener('click',()=>{$('research-notice').textContent=api.startResearch(id)?'已開始研究 '+d.name+'。':'研究條件已變更。';});
   detail.append(list,cost,make('small','research-cost','研究時間 '+countdown(q.duration)),b);
 }
 function renderTree(s){
   const nodes={},tiers={},rows=[];
   for(const id of model.ids){
     const d=model.definitions[id];if(d.category!==category)continue;
     const tier=Math.max(0,...d.requires.map(([key])=>tiers[key]+1));
     tiers[id]=tier;(rows[tier]??=[]).push(id);
   }
   edges=[];
   rows.forEach((ids,i)=>ids.forEach((id,col)=>{
     const d=model.definitions[id],q=s.quotes[id],running=s.jobs.some(j=>j.id===id);
     const locked=q.requirements.length||s.hall<d.hall;
     const status=running?'研究中':q.level===d.max?'已滿級':locked?'未解鎖':q.allowed?'可研究':q.reason==='busy'?'隊列已滿':'資源不足';
     const node=make('button','tech-node');node.type='button';node.dataset.tech=id;
     node.dataset.state=running?'running':q.level===d.max?'max':locked?'locked':q.allowed?'ready':'waiting';
     node.style.gridRow=String(i+1);node.style.gridColumn=ids.length===1?'1 / -1':String(col+1);
     node.setAttribute('aria-controls','research-detail');
     node.append(make('small','',status),make('strong','',d.name),make('span','','Lv.'+q.level+' / '+d.max));
     node.addEventListener('click',()=>{showDetail(s,id);if(window.matchMedia?.('(max-width: 760px)').matches)detail.scrollIntoView({block:'nearest'});});
     nodes[id]=node;
     for(const [key,need] of d.requires)edges.push({from:nodes[key],to:node,met:s.levels[key]>=need,skip:i-tiers[key]>1});
   }));
   grid.replaceChildren(...Object.values(nodes));
   drawLines();
   showDetail(s,selected[category]??Object.keys(nodes).find(id=>s.quotes[id].allowed)??rows[0][0]);
 }
 function render(){
   if($('research-view').hidden)return;
   const s=api.researchState();activeJobs=s.jobs;speedChoices=window.SangoGenerals.speedOptions('researchSpeed',api.shopState());
   $('research-wallet').textContent='糧草 '+fmt(s.grain)+' · 銀兩 '+fmt(s.silver)+' · 兵書 '+fmt(s.manuals);
   $('research-queue-status').textContent='研究隊列 '+s.jobs.length+' / '+s.queueLimit;
   $('research-second').dataset.locked=String(s.queueLimit<2);slot(0,true);slot(1,s.queueLimit>1);
   const unlocked=model.ids.filter(id=>s.levels[id]>0).length;
   $('research-progress').textContent='已研究 '+unlocked+' / '+model.ids.length+' 項科技';
   for(const id of Object.keys(model.categories))$('research-tab-'+id).setAttribute('aria-pressed',String(id===category));
   renderTree(s);
 }
 for(const id of Object.keys(model.categories))$('research-tab-'+id).addEventListener('click',()=>{category=id;render();});
 $('research-speed').addEventListener('click',()=>applySpeed(0));$('research-speed-2').addEventListener('click',()=>applySpeed(1));
 window.sangoResearchView={render};
 window.setInterval?.(()=>{if(!$('research-view').hidden)activeJobs.forEach((job,i)=>{$('research-countdown'+(i?'-2':'')).textContent='剩餘 '+countdown(job.finishAt-Date.now());});},1000);
 render();
})();
