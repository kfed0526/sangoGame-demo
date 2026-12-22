(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  let tab=window.palaceMap?'map':'consorts',filter='all',courtFilter='all',profileFilter='all',beautyQuality='all',beautySource='all',treasureFilter='all',treasureOwned=false,gardenConsort='',lastFacilityKey='',lastClanKey='',lastQueue='',lastInteractionDay=null,lastBirthKey='',timerNodes=[],selectedSubjects={},selectedSpeeds={};
  const countdown=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  const notice=text=>{$('palace-notice').textContent=text;};
  function portrait(key,label){const p=make('div','palace-portrait palace-art-'+key);p.setAttribute('role','img');p.setAttribute('aria-label',label+'立繪');return p;}
  function button(label,fn,disabled=false){const b=make('button','city-primary',label);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;}
  function option(value,label){const o=make('option','',label);o.value=value;return o;}
  const qualityBadge=q=>make('span','palace-quality-badge '+q,({blue:'藍色',purple:'紫色',gold:'金色',orange:'橘色'})[q]);
  const lineageText=(l,stats)=>l?Object.entries(l.bonuses).map(([k,v])=>stats[k]+' +'+v).join(' · '):'';
  function consortCard(c,state){
    const card=make('article','palace-card palace-quality-card '+c.quality+' '+(c.id==='empress'?'palace-empress':'palace-concubine'));card.dataset.consort=c.id;
    const art=portrait(c.portrait,c.name);art.append(make('span','palace-rank',c.rank),qualityBadge(c.quality));
    const body=make('div','palace-card-body');body.append(make('small','palace-residence',c.residence),make('h3','',c.name),make('strong','palace-trait',c.temperament),make('p','',c.description));
    const affinity=make('div','palace-affinity'),label=make('div','palace-affinity-title');label.append(make('strong','','好感度 '+c.affinity+' / 100'),make('span','',c.affinityName));const bar=make('progress','palace-affinity-bar');bar.max=100;bar.value=c.affinity;bar.setAttribute('aria-label',c.name+' 好感度');affinity.append(label,bar,make('small','','子嗣培育暴擊率 +'+c.criticalBonus+' 個百分點'));body.append(affinity);
    const actions=make('div','palace-interaction-grid');
    for(const q of c.interactions){const cell=make('div','palace-interaction'),label=q.reason==='daily'?'今日已完成':q.reason==='max'?'好感已滿':q.reason==='resources'?'資源不足':'+'+q.gain+' 好感',cost=Object.entries(q.cost??{}).map(([k,v])=>({grain:'糧',silver:'銀',manuals:'兵書'}[k])+' '+v).join(' · ')||'免費';
      const b=button(q.name,()=>{const result=window.sangoGenerals.palaceInteract(c.id,q.id);if(result)notice(c.name+' · 好感 +'+result.gain+'：'+result.text);},!q.allowed);b.dataset.action=q.id;cell.append(b,make('small','',label+' · '+cost));actions.append(cell);}
    body.append(actions);
    const member=state.duties?.members.find(m=>m.id===c.id);if(member){const t=member.talent,link=button(t.name+' · Lv. '+t.level+' / 5'+(member.active?'（委任中）':'　前往修習'),()=>{tab='duties';render();});link.className='city-action palace-talent-link';body.append(link);}
    if(c.lastInteraction){const reply=make('blockquote','palace-reply');reply.append(make('small','','最近互動'),make('p','',c.lastInteraction.text));body.append(reply);}
    const family=make('div','palace-family');
    const profileLink=button('查看能力與血脈',()=>{profileFilter='all';tab='profiles';render();});profileLink.className='city-action palace-talent-link';body.append(profileLink);
    const p=c.promotion;
    if(p.nextRank){
      const row=make('div','palace-family-action');row.append(make('strong','','晉封 '+p.nextRank),make('small','','好感 '+p.affinity+' · 銀兩 '+p.cost.silver));
      const b=button(p.reason==='affinity'?'好感不足':p.reason==='resources'?'銀兩不足':'晉封'+p.nextRank,()=>{if(window.sangoGenerals.palacePromote(c.id))notice(c.name+' 已晉封為'+p.nextRank+'。');},!p.allowed);b.dataset.action='promote';row.append(b);family.append(row);
    }else family.append(make('small','palace-trait',c.id==='empress'?'皇后 · 六宮之首':'位階已達最高'));
    const q=c.birth,birth=make('div','palace-family-action');
    if(q.pregnancy){
      const timer=make('strong','palace-timer','孕育中 · '+countdown(q.pregnancy.finishAt-Date.now()));timerNodes.push({node:timer,job:q.pregnancy,subject:'孕育中'});
      birth.append(timer,make('small','','預計繼承 '+state.stats[q.pregnancy.talent.stat]+' +'+q.pregnancy.talent.gain+' · 出生時自動加入子嗣'));
    }else{
      const label={affinity:'好感不足',resources:'資源不足',busy:'孕育隊列已滿',limit:'子嗣人數已滿'}[q.reason]??'臨幸 · 孕育子嗣';
      birth.append(make('strong','','子嗣孕育'),make('small','','好感 '+q.minAffinity+' · 糧 '+q.cost.grain+' · 銀 '+q.cost.silver+' · 30 分鐘'),make('small','palace-trait','新生天賦：'+state.stats[q.talent.stat]+' +'+q.talent.gain));
      const b=button(label,()=>{if(window.sangoGenerals.palaceConceive(c.id))notice(c.name+' 已開始孕育子嗣。');},!q.allowed);b.dataset.action='conceive';birth.append(b);
    }
    const lineage=q.pregnancy?q.pregnancy.lineage:q.lineage;if(lineage)birth.append(make('small','palace-trait','血脈：'+lineageText(lineage,state.stats)+' · 品質天資 +'+lineage.points+' 點'));
    family.append(birth);body.append(family);card.append(art,body);return card;
  }
  function beautyCard(c){
    const card=make('article','palace-card palace-beauty palace-quality-card '+c.quality+(c.recruited?' recruited':''));card.dataset.beauty=c.id;
    const art=portrait(c.portrait,c.name);art.append(make('span','palace-rank',c.recruited?'已入宮':c.reason==='locked'?(c.kind==='selection'?'待選秀':'尚未尋得'):(c.kind==='selection'?'本日候選':'已尋得')));
    const body=make('div','palace-card-body');body.append(make('small','palace-residence',c.residence),make('h3','',c.name),make('strong','palace-trait',c.temperament),make('p','',c.description));
    const talent=window.SangoPalace?.talents[c.id];if(talent)body.append(make('p','palace-trait',talent.name+' · '+talent.label+'（最高 '+talent.step*5+'%）'));
    const gate=make('div','palace-beauty-gate');gate.append(make('strong','',c.requirement),make('span','',c.recruited?'已完成招募':c.progress+' / '+c.goal));
    const bar=make('progress','palace-affinity-bar');bar.max=c.goal;bar.value=c.recruited?c.goal:c.progress;bar.setAttribute('aria-label',c.name+' 尋訪進度');gate.append(bar);body.append(gate);
    art.append(qualityBadge(c.quality));const cost=make('small','palace-beauty-cost','銀兩 '+c.cost.silver+' · 兵書 '+c.cost.manuals);body.append(cost);
    const b=button(c.recruited?'已迎入後宮':c.reason==='locked'?(c.kind==='selection'?'參加選秀':'尚未達成條件'):c.reason==='resources'?'迎聘資源不足':'迎入後宮',()=>{if(window.sangoGenerals.palaceRecruit(c.id)){notice(c.name+' 已入住'+c.residence+'，可前往後宮互動。');}},!c.allowed);
    body.append(b);card.append(art,body);return card;
  }
  function renderBeauties(state){
    const api=window.sangoGenerals,s=state.selection,summary=$('palace-selection-summary'),grid=$('palace-selection-candidates');
    const labels={complete:'所有選秀名姝已入宮',daily:'本日已迎聘',limit:'今日刷新已用完',resources:'鑽石不足',allOffered:'剩餘名姝已全部列出'};
    const draw=button(s.reason?labels[s.reason]:!s.rolls?'每日免費選秀':'刷新候選 · '+s.cost+' 鑽',()=>{const ids=api.palaceSelection();if(ids)notice('本次選秀有 '+ids.length+' 位名姝候選。');},!s.allowed);draw.dataset.action='selection';
    const recruited=state.beauties.find(c=>c.id===s.recruited);
    summary.replaceChildren(make('span','','鑽石 '+(state.resources.diamonds??0)+' · 未迎聘 '+s.remaining+' 位 · 今日刷新 '+Math.max(0,s.rolls-1)+' / '+s.maxRefresh),make('small','','每日免費遴選最多 3 位候選，之後可消耗鑽石刷新，每日只可迎聘 1 位；台灣時間 00:00 重置。'),draw);
    grid.replaceChildren(...(s.offers.length?s.offers.map(id=>{
      const c=state.beauties.find(x=>x.id===id),card=make('article','palace-selection-card palace-quality-card '+c.quality),face=portrait(c.portrait,c.name),body=make('div','palace-selection-body');card.dataset.candidate=id;
      const action=button(c.allowed?'迎入後宮':'迎聘資源不足',()=>{if(api.palaceRecruit(id))notice(c.name+' 已入住'+c.residence+'。');},!c.allowed);action.dataset.action='recruit';
      face.append(qualityBadge(c.quality));body.append(make('h4','',c.name),make('small','',c.temperament),make('small','','銀兩 '+c.cost.silver+' · 兵書 '+c.cost.manuals),action);card.append(face,body);return card;
    }):[make('p','palace-empty',recruited?'今日已迎入 '+recruited.name+'，明日可再次選秀。':s.remaining?'點選免費選秀，查看今日候選。':'選秀名冊已集齊。')]));
    const filters=$('palace-beauty-filters'),quality=make('select','speed-select'),source=make('select','speed-select');
    quality.setAttribute('aria-label','名姝品質篩選');source.setAttribute('aria-label','名姝取得方式篩選');
    for(const [k,v] of Object.entries({all:'全部品質',orange:'橘色',gold:'金色',purple:'紫色',blue:'藍色'}))quality.append(option(k,v));
    for(const [k,v] of Object.entries({all:'全部名姝',selection:'名姝選秀',direct:'城池／遊歷等',unowned:'尚未入宮',owned:'已入宮'}))source.append(option(k,v));
    quality.value=beautyQuality;source.value=beautySource;quality.addEventListener('change',()=>{beautyQuality=quality.value;renderBeauties(state);});source.addEventListener('change',()=>{beautySource=source.value;renderBeauties(state);});
    filters.replaceChildren(make('h3','','名姝圖鑑'),quality,source);
    const visible=state.beauties.filter(c=>(beautyQuality==='all'||c.quality===beautyQuality)&&(beautySource==='all'||beautySource==='selection'&&c.kind==='selection'||beautySource==='direct'&&c.kind!=='selection'||beautySource==='owned'&&c.recruited||beautySource==='unowned'&&!c.recruited));
    $('palace-beauty-grid').replaceChildren(...(visible.length?visible.map(beautyCard):[make('p','palace-empty','沒有符合條件的名姝。')]));
  }
  function childCard(c,state){
    const api=window.sangoGenerals,model=window.SangoPalace;
    const card=make('article','palace-card palace-child '+c.gender+' '+(c.stage==='adult'?c.quality:''));card.dataset.child=c.id;
    const art=portrait(c.portrait,c.name);art.append(make('span','palace-rank',c.title));
    const body=make('div','palace-card-body');body.append(make('small','palace-residence',c.age+' 歲 · '+(c.stage==='adult'?state.roles[c.role]:c.stage==='ready'?'可轉職':'成長中')),make('h3','',c.name),make('p','','母親：'+c.mother));
    const stats=make('div','palace-child-stats');for(const [key,label] of Object.entries(state.stats)){const x=make('div','');x.append(make('span','',label),make('strong','',c.stats[key]));stats.append(x);}body.append(stats);if(c.talent)body.append(make('p','palace-talent','先天天賦 · '+state.stats[c.talent.stat]+' +'+c.talent.gain));if(c.lineage)body.append(make('p','palace-talent','母系血脈 · '+state.qualityNames[c.lineage.quality]+' · '+lineageText(c.lineage,state.stats)+' · 天資 +'+c.lineage.points+' 點'));if(c.stage==='child')body.append(make('p','palace-trait','目前培育暴擊率 '+Math.round(c.criticalRate*100)+'%（含母親好感加成）'));
    const quality=make('strong','palace-quality '+c.quality,(c.stage==='adult'?'品質：':'預估品質：')+state.qualityNames[c.quality]+' · 成長 '+c.trainingGain+' 點'+(c.lineage?'＋天資 '+c.lineage.points+' 點':''));body.append(quality);
    if(c.lastTraining)body.append(make('p',c.lastTraining.critical?'palace-crit':'palace-trait','上次 '+state.subjects[c.lastTraining.subject]+' +'+c.lastTraining.gain+(c.lastTraining.critical?' · 培育暴擊！':'')));
    if(c.stage==='child'){
      if(c.job){
        const timer=make('strong','palace-timer',state.subjects[c.job.subject]+' · '+countdown(c.job.finishAt-Date.now()));timerNodes.push({node:timer,job:c.job,subject:state.subjects[c.job.subject]});body.append(timer);
        const choices=window.SangoGenerals.speedOptions('palaceSpeed',api.shopState()),select=make('select','speed-select');select.setAttribute('aria-label',c.name+' 培育加速時間');
        for(const x of choices){const op=option(x.id,x.minutes+' 分鐘（'+x.count+'）');op.disabled=!x.count;select.append(op);}
        select.value=choices.find(x=>x.id===selectedSpeeds[c.id]&&x.count)?.id??choices.find(x=>x.count)?.id??choices[0].id;select.disabled=!choices.some(x=>x.count);
        const b=button('使用培育加速符',()=>{if(api.useSpeed(select.value,c.id))notice(c.name+' 已使用培育加速符。');});
        const update=()=>{selectedSpeeds[c.id]=select.value;const x=choices.find(x=>x.id===select.value);b.disabled=!x?.count;b.textContent='培育加速 '+(x?.minutes??1)+' 分鐘';};select.addEventListener('change',update);update();body.append(select,b);
      }else{
        const select=make('select','speed-select');select.setAttribute('aria-label',c.name+' 培育項目');for(const [key,label] of Object.entries(state.subjects)){const op=option(key,label+'（'+state.stats[key]+'）');op.disabled=c.stats[key]>=110;select.append(op);}
        select.value=c.stats[selectedSubjects[c.id]]<110?selectedSubjects[c.id]:Object.keys(state.subjects).find(key=>c.stats[key]<110);select.addEventListener('change',()=>{selectedSubjects[c.id]=select.value;});
        const enough=Object.entries(state.rules.cost).every(([k,v])=>state.resources[k]>=v),busy=state.queue.used>=state.queue.limit;
        const b=button(busy?'培育隊列已滿':!enough?'資源不足':'開始培育 · '+countdown(state.leisure?.trainingDuration??state.rules.duration),()=>{if(api.startPalaceTraining(c.id,select.value))notice(c.name+' 開始培育。');},busy||!enough);
        body.append(make('small','palace-training-cost','糧 100 · 銀 100 · 兵書 10'),select,b);
      }
    }else if(c.stage==='ready'){
      body.append(make('p','palace-trait','已成年，請選擇發展方向。'));
      const actions=make('div','palace-role-actions');
      for(const role of c.allowedRoles)actions.append(button(state.roles[role],()=>{if(!window.confirm('確定將 '+c.name+' 轉職為 '+state.roles[role]+'？轉職後不可更改。'))return;if(api.graduatePalace(c.id,role))notice(c.name+' 已轉職為 '+state.roles[role]+'。');}));
      body.append(actions);
    }else if(c.role==='court'){
      const b=model.courtBenefits({children:[c]});body.append(make('p','palace-trait','內政：產量 +'+b.production+'% · 主城建設時間 -'+b.construction+'% · 研究時間 -'+b.research+'%'));
    }else{
      const a=make('a','library-link','前往武將圖鑑 →');a.href='#generals';body.append(make('p','palace-trait','已加入武將庫，可編隊、穿戴及帶兵。'),a);
    }
    card.append(art,body);return card;
  }
  function renderRoyals(state){
    const api=window.sangoGenerals,r=state.royals,b=r.benefits,crown=r.members.find(c=>c.crown),summary=$('palace-royal-summary');
    summary.replaceChildren(make('strong','','儲君：'+(crown?crown.name+' 太子':'尚未冊立')),make('span','','封爵與太子全國加成：產量 +'+b.production+'% · 建設時間 -'+b.construction+'% · 研究時間 -'+b.research+'%'),make('span','','銀兩 '+state.resources.silver+' · 兵書 '+state.resources.manuals),make('small','','成年轉職後可冊封。封地每人一城、每城一人，不占太守或上陣位；主城不可封賞。'));
    const link=make('a','library-link','前往城池經營 →');link.href='#city';summary.append(link);
    const cards=r.members.map(c=>{
      const card=make('article','palace-card palace-child '+c.quality);card.dataset.royal=c.id;
      const art=portrait(c.portrait,c.name);art.append(make('span','palace-rank',c.title));
      const body=make('div','palace-card-body');body.append(make('small','palace-residence',state.roles[c.role]+' · '+state.qualityNames[c.quality]),make('h3','',c.name),make('p','palace-trait','政治 '+c.politics+' · 封爵全國產量 +'+c.production+'%'));
      const q=c.titleQuote;
      if(!c.titled){body.append(make('small','','冊封：銀 '+q.cost.silver+' · 兵書 '+q.cost.manuals),button(q.allowed?(c.gender==='prince'?'冊封親王':'冊封長公主'):'冊封資源不足',()=>{if(api.palaceInvest(c.id,'title'))notice(c.name+' 已完成冊封。');},!q.allowed));}
      if(c.titled&&c.gender==='prince'){
        const q=c.crownQuote;
        if(c.crown)body.append(make('strong','palace-talent','現任太子 · 額外全國產量 +5～8%，主城建設及研究時間 -3%'));
        else body.append(make('small','','冊立太子：銀 '+q.cost.silver+' · 兵書 '+q.cost.manuals),button(q.allowed?'冊立太子':'冊立資源不足',()=>{if(crown&&!window.confirm('確定改立 '+c.name+' 為太子？原太子將恢復親王。'))return;if(api.palaceInvest(c.id,'crown'))notice(c.name+' 已冊立為太子。');},!q.allowed));
      }
      if(c.titled){
        const f=make('div','palace-family-action'),select=make('select','speed-select');select.setAttribute('aria-label',c.name+' 封地');select.append(option('','不設封地'));
        for(const city of r.cities){const o=option(city.id,city.name);o.disabled=r.members.some(m=>m.id!==c.id&&m.fief===city.id);select.append(o);}
        select.value=c.fief??'';const b=button('確認封地',()=>{if(api.palaceFief(c.id,select.value||null))notice(c.name+(select.value?' 已獲封地。':' 已收回封地。'));},true);select.addEventListener('change',()=>{b.disabled=select.value===(c.fief??'');});
        f.append(make('strong','','封地 · '+(r.cities.find(x=>x.id===c.fief)?.name??'未分封')),make('small','','當地產量 +'+c.fiefBonus+'%（與太守加成並存）'),select,b);body.append(f);
      }
      card.append(art,body);return card;
    });
    $('palace-royal-grid').replaceChildren(...(cards.length?cards:[make('p','palace-empty','尚無成年且完成轉職的子嗣。請先到子嗣頁培育。')]));
  }
  function renderClan(state){
    const api=window.sangoGenerals,d=state.clan,summary=$('palace-clan-summary'),r=state.royals,labels={grain:'糧草',silver:'銀兩',manuals:'兵書'},cost=q=>Object.entries(q.cost).map(([k,v])=>labels[k]+' '+v).join(' · ');
    const reason={title:'需先冊封',estate:'需先開府',max:'已達最高等級',busy:'府邸建設忙碌',level:'需府邸 Lv.2',spouse:'需先聯姻',waiting:'進行中',limit:'本府後代已滿',resources:'資源不足',owned:'已完成'};
    const act=(id,a,t,label,q)=>button(q.allowed?label:reason[q.reason]??'尚不可用',()=>{if(api.palaceClan(id,a,t))notice(label+'成功。');},!q.allowed);
    summary.replaceChildren(make('strong','','宗族府邸 '+d.branches+' 座 · 第三代 '+d.descendants+' 人 · 府邸建設 '+(d.job?'1':'0')+' / 1'),make('span','','糧草 '+state.resources.grain+' · 銀兩 '+state.resources.silver+' · 兵書 '+state.resources.manuals),make('small','','成年且冊封後可開府，府邸每級使封地產量額外 +2%；聯姻再 +2%。府邸可保留，只有受封且仍持有的城池才獲益。'));
    const royalLink=button('前往冊封與封地',()=>{tab='royals';render();});royalLink.className='city-action';summary.append(royalLink);
    $('palace-clan-grid').replaceChildren(...(d.members.length?d.members.map(c=>{
      const card=make('article','palace-duty-card palace-quality-card '+c.quality);card.dataset.branch=c.id;
      const head=make('div','palace-duty-head'),face=portrait(c.portrait,c.name),info=make('div','');info.append(qualityBadge(c.quality),make('h3','',c.name),make('small','',c.title+' · '+(c.level?'府邸 Lv.'+c.level:'尚未開府')));head.append(face,info);card.append(head);
      if(!c.level){card.append(make('small','',cost(c.quotes.open)),act(c.id,'open',null,'開府',c.quotes.open));return card;}
      card.append(make('strong','palace-trait','封地：'+(r.cities.find(x=>x.id===c.fief)?.name??'未設封地')+' · 府邸額外產量 +'+c.bonus+'%'+(c.fief?'':'（待分封生效）')));
      if(d.job?.id===c.id){
        const q=c.quotes.complete;if(q.allowed)card.append(make('strong','palace-talent','升級完成，等待驗收'),act(c.id,'complete',null,'驗收府邸 Lv.'+d.job.target,q));
        else{
          const timer=make('strong','palace-timer','升級中 · '+countdown(d.job.finishAt-Date.now()));timerNodes.push({node:timer,job:d.job,subject:'升級中'});card.append(timer);
          const speed=window.SangoGenerals?.speedOptions?.('constructionSpeed',api.shopState?.()??{})??[],sel=make('select','speed-select');sel.setAttribute('aria-label',c.name+' 府邸加速');
          for(const x of speed){const o=option(x.id,x.minutes+' 分鐘（'+x.count+'）');o.disabled=!x.count;sel.append(o);}sel.value=speed.find(x=>x.count)?.id??speed[0]?.id??'';sel.disabled=!speed.some(x=>x.count);
          const use=button('使用建設加速符',()=>{if(api.useSpeed(sel.value,'estate:'+c.id))notice(c.name+'府 已加速。');},sel.disabled);sel.addEventListener('change',()=>{use.disabled=!speed.find(x=>x.id===sel.value)?.count;});card.append(sel,use);
        }
      }else if(c.level<d.rules.maxLevel){const q=c.quotes.upgrade;card.append(make('small','',cost(q)+' · '+Math.round(q.duration/60000)+' 分鐘'),act(c.id,'upgrade',null,'升至 Lv.'+q.next,q));}else card.append(make('small','palace-talent','府邸已達最高等級'));
      const family=make('div','palace-family-action');
      if(!c.spouse){
        const q=c.quotes.marry,select=make('select','speed-select');select.setAttribute('aria-label',c.name+' 聯姻世家');for(const [k,h] of Object.entries(d.houses))select.append(option(k,h.name+' · '+h.description));select.value=Object.keys(d.houses)[0];select.disabled=!q.allowed;
        const b=button(q.allowed?'確認聯姻':reason[q.reason]??'尚不可聯姻',()=>{if(api.palaceClan(c.id,'marry',select.value))notice(c.name+' 已完成聯姻。');},!q.allowed);b.dataset.action='marry';family.append(make('strong','','聯姻世家'),make('small','',cost(q)),select,b);
      }else{
        family.append(make('strong','','配偶：'+c.spouse.name),make('small','',c.spouse.houseName+' · '+c.spouse.age+' 歲 · '+d.houses[c.spouse.house].description));
        if(c.pending){const timer=make('strong','palace-timer','家族添丁 · '+countdown(c.pending.finishAt-Date.now()));timerNodes.push({node:timer,job:c.pending,subject:'家族添丁'});family.append(timer);}
        else{const q=c.quotes.heir;family.append(make('small','','第三代 '+c.heirs.length+' / '+d.rules.heirLimit+' · '+cost(q)+' · 30 分鐘'),act(c.id,'heir',null,'迎接第三代',q));}
      }card.append(family);return card;
    }):[make('p','palace-empty','成年子嗣完成轉職後，可前往冊封及開府。')]));
    const tree=$('palace-clan-tree'),root=make('div','palace-clan-root','君主（第一代）'),branches=make('div','palace-clan-branches');
    for(const c of state.children){const b=d.members.find(m=>m.id===c.id),branch=make('article','palace-clan-branch'),head=make('div','palace-clan-head');head.append(portrait(c.portrait,c.name),make('strong','',c.name+' · '+c.title),make('small','','第二代 · 母親 '+c.mother));branch.append(head);
      if(b?.spouse)branch.append(make('small','palace-trait','聯姻：'+b.spouse.name+' · '+b.spouse.houseName));
      if(b?.heirs.length){const descendants=make('div','palace-clan-descendants');for(const h of b.heirs){const entry=make('div','palace-clan-heir'),face=portrait(h.gender,h.name),info=make('div','');info.append(make('strong','',h.name+' · '+(h.gender==='prince'?'皇孫':'皇孫女')),make('small','','第三代 · '+Object.entries(h.stats).map(([k,v])=>state.stats[k]+' '+v).join(' · ')));entry.append(face,info);descendants.append(entry);}branch.append(descendants);}
      branches.append(branch);
    }tree.replaceChildren(root,branches,make('small','','第三代目前記錄姓名、家族與先天能力，尚未開放培育或上陣。'));
  }
  function renderGarden(state){
    const g=state.leisure,api=window.sangoGenerals,summary=$('palace-garden-summary'),labels={grain:'糧草',silver:'銀兩',manuals:'兵書',essence:'寶物精魄',diamonds:'鑽石'};
    const costText=cost=>Object.entries(cost).map(([k,v])=>labels[k]+' '+v).join(' · ')||'免費';
    const reasonText={locked:'設施等級不足',limit:'今日遊賞已滿',visited:'今日已遊賞',daily:'今日已舉宴',max:'好感已全滿',resources:'資源不足',busy:'建設隊列忙碌'};
    summary.replaceChildren(make('strong','','今日遊賞 '+g.used+' / '+g.limit+' · 宴會 '+(g.banquet?'已舉辦':'未舉辦')),make('span','','糧草 '+state.resources.grain+' · 銀兩 '+state.resources.silver+' · 兵書 '+state.resources.manuals),make('small','','每位后妃每日可遊賞一次；全宮每日限一場宴會，台灣時間 00:00 重置。'));
    const activities=$('palace-garden-activities'),member=g.members.find(c=>c.id===gardenConsort&&!g.visited.includes(c.id))??g.members.find(c=>!g.visited.includes(c.id))??g.members[0];
    const select=make('select','speed-select');select.setAttribute('aria-label','遊賞后妃');for(const c of g.members){const o=option(c.id,c.name+' · 好感 '+c.affinity+(g.visited.includes(c.id)?'（已遊賞）':''));select.append(o);}
    select.value=member?.id??'';gardenConsort=select.value;
    const preview=make('div','palace-garden-member'),list=make('div','palace-garden-actions'),update=c=>{
      if(!c)return;gardenConsort=c.id;const face=portrait(c.portrait,c.name),info=make('div','');info.append(make('strong','',c.name),make('small','','目前好感 '+c.affinity+' / 100'));preview.replaceChildren(face,info);
      list.replaceChildren(...c.actions.map(a=>{
        const row=make('div','palace-leisure-action'),b=button(a.reason?reasonText[a.reason]??a.name:a.name,()=>{const r=api.palaceLeisure('visit',a.id,c.id);if(r){const e=g.events.find(x=>x.id===r.event);notice(c.name+' · 好感 +'+r.gain+' · '+e.name+'：'+labels[e.key]+' +'+r.amount);}},!a.allowed);
        b.dataset.action=a.id;row.append(make('strong','',a.name),make('small','','好感 +'+a.gain+' · '+costText(a.cost)+(a.reason==='locked'?' · 御花園 Lv.'+a.level:'')),b);return row;
      }));
    };select.addEventListener('change',()=>update(g.members.find(c=>c.id===select.value)));update(member);
    activities.replaceChildren(select,preview,list,make('small','palace-event-odds','每次遊賞均有隨機事件獎勵：'+g.events.map(e=>labels[e.key]+' '+e.amount+'（'+e.rate+'%）').join(' · ')));
    $('palace-banquet-options').replaceChildren(...g.banquets.map(b=>{
      const row=make('div','palace-banquet-card'),action=button(b.reason?reasonText[b.reason]??b.name:'舉辦'+b.name,()=>{const r=api.palaceLeisure('banquet',b.id);if(r)notice(b.name+'圓滿結束，全宮好感合計 +'+r.gain+'。');},!b.allowed);action.dataset.action=b.id;
      row.append(make('h4','',b.name),make('strong','palace-talent','每位后妃好感 +'+b.gain),make('small','','預計合計 +' + b.total+' · '+costText(b.cost)+(b.reason==='locked'?' · 御花園 Lv.'+b.level:'')),action);return row;
    }));
    $('palace-facility-queue').textContent='宮廷建設 '+(g.job?'1':'0')+' / 1 · 獨立列隊';
    const effect=(id,level)=>id==='garden'?'每日遊賞 '+(2+Math.floor((level-1)/2))+' 次'+(level>=4?' · 全部活動開放':level===3?' · 開放對弈與御宴':level===2?' · 開放品茗':' · 開放賞花'):id==='study'?'子嗣培育時間 -'+((level-1)*5)+'%':'珍寶事件精魄 +'+(level-1);
    $('palace-facility-grid').replaceChildren(...g.facilities.map(f=>{
      const card=make('article','palace-duty-card palace-facility-card');card.dataset.facility=f.id;
      const pic=make('div','palace-facility-art palace-facility-'+f.id);pic.setAttribute('role','img');pic.setAttribute('aria-label',f.name);
      card.append(pic,make('h3','',f.name+' Lv. '+f.level),make('strong','palace-trait',effect(f.id,f.level)));
      if(g.job?.id===f.id){
        const timer=make('strong','palace-timer','升級中 · '+countdown(g.job.finishAt-Date.now()));timerNodes.push({node:timer,job:g.job,subject:'升級中'});card.append(timer,make('small','','完成後：'+effect(f.id,g.job.target)));
        const speed=window.SangoGenerals?.speedOptions?.('constructionSpeed',api.shopState?.()??{})??[],sel=make('select','speed-select');sel.setAttribute('aria-label',f.name+' 建設加速');
        for(const x of speed){const o=option(x.id,x.minutes+' 分鐘（'+x.count+'）');o.disabled=!x.count;sel.append(o);}sel.value=speed.find(x=>x.count)?.id??speed[0]?.id??'';sel.disabled=!speed.some(x=>x.count);
        const use=button('使用建設加速符',()=>{if(api.useSpeed(sel.value,'palace:'+f.id))notice(f.name+' 已使用加速符。');},sel.disabled);sel.addEventListener('change',()=>{use.disabled=!speed.find(x=>x.id===sel.value)?.count;});card.append(sel,use);
      }else if(f.reason==='max')card.append(make('small','palace-talent','已達最高等級'));
      else{const upgrade=button(f.reason?reasonText[f.reason]??'無法升級':'升至 Lv. '+f.next,()=>{if(api.palaceLeisure('upgrade',f.id))notice(f.name+' 開始升級。');},!f.allowed);upgrade.dataset.action='upgrade';card.append(make('small','','下一級：'+effect(f.id,f.next)),make('small','',costText(f.cost)+' · '+Math.round(f.duration/60000)+' 分鐘'),upgrade);}
      return card;
    }));
    const names=Object.fromEntries(g.members.map(m=>[m.id,m.name]));
    $('palace-garden-history').replaceChildren(...(g.history.length?g.history.map(h=>{
      const row=make('div','palace-event-row'),at=make('small','',new Date(h.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false}));if(h.kind==='visit'){const e=g.events.find(e=>e.id===h.event);row.append(make('strong','',names[h.who]+' · '+e.name),make('span','',e.text+' '+labels[e.key]+' +'+h.amount+' · 好感 +'+h.gain),at);}else row.append(make('strong','',g.banquets.find(b=>b.id===h.action).name),make('span','','全宮好感合計 +'+h.gain),at);return row;
    }):[make('p','palace-empty','尚無紀事，邀請后妃遊賞御花園吧。')]));
  }
  function renderTreasures(state){
    const t=state.treasures,api=window.sangoGenerals,summary=$('palace-treasure-summary'),grid=$('palace-treasure-grid'),names=Object.fromEntries([...state.consorts,...state.beauties].map(c=>[c.id,c.name]));
    const qualityNames=state.qualityNames,abilityNames=state.profiles.names;
    summary.replaceChildren(make('strong','','鑽石 '+t.diamonds.toLocaleString('zh-TW')+' · 銀兩 '+t.silver.toLocaleString('zh-TW')+' · 寶物精魄 '+t.essence.toLocaleString('zh-TW')),make('span','','圖鑑 '+t.catalog.filter(x=>x.stars).length+' / '+t.catalog.length+' · 累計 '+t.draws+' 抽'),make('small','','每日免費 1 抽（台灣時間 00:00 重置）；藍 50%、紫 30%、金 15%、橘 5%，10 抽至少 1 件金色以上。宮廷寶物獨立於武將寶物池。'));
    const actions=make('div','palace-treasure-draws');
    for(const [label,q,action,n] of [[t.free.allowed?'每日免費 1 抽':'今日免費已領',t.free,'free',1],['1 抽 · '+t.one.cost+' 鑽',t.one,'draw',1],['10 抽 · '+t.ten.cost+' 鑽',t.ten,'draw',10]]){
      const b=button(label,()=>{const r=api.palaceTreasure(action,n);if(r)notice('尋得 '+r.length+' 件宮廷寶物 · 重複轉換 '+r.reduce((sum,x)=>sum+x.essence,0)+' 精魄。');},!q.allowed);b.dataset.action=action+'-'+n;actions.append(b);
    }summary.append(actions);
    $('palace-treasure-results').replaceChildren(...t.last.map(x=>{const cell=make('div','palace-treasure-result palace-quality-card '+x.quality);cell.append(make('span','palace-treasure-glyph',x.glyph),make('strong','',x.name),make('small','',x.duplicate?'精魄 +'+x.essence:'新獲得'));return cell;}));
    const filter=$('palace-treasure-filter'),select=make('select','speed-select'),owned=make('select','speed-select');select.setAttribute('aria-label','宮廷寶物品質');owned.setAttribute('aria-label','宮廷寶物持有狀態');
    for(const [k,v] of Object.entries({all:'全部品質',...qualityNames}))select.append(option(k,v));select.value=treasureFilter;select.addEventListener('change',()=>{treasureFilter=select.value;renderTreasures(state);});
    owned.append(option('all','全部圖鑑'),option('owned','已持有'));owned.value=treasureOwned?'owned':'all';owned.addEventListener('change',()=>{treasureOwned=owned.value==='owned';renderTreasures(state);});filter.replaceChildren(make('h3','','寶物圖鑑與穿戴'),select,owned);
    const cards=t.catalog.filter(c=>(treasureFilter==='all'||c.quality===treasureFilter)&&(!treasureOwned||c.stars)).map(c=>{
      const card=make('article','palace-duty-card palace-quality-card '+c.quality);card.dataset.treasure=c.id;
      const head=make('div','palace-duty-head'),glyph=make('span','palace-treasure-icon',c.glyph),info=make('div','');info.append(qualityBadge(c.quality),make('h3','',c.name),make('small','',c.exclusive?(names[c.exclusive]??c.exclusive)+' 專屬':'通用寶物'));head.append(glyph,info);card.append(head);
      card.append(make('p','palace-trait',abilityNames[c.stat]+' +'+c.power+' · 子嗣血脈 '+state.stats[c.stat]+' +'+Math.ceil(c.power/2)),make('small','',c.exclusive?'專屬技能：'+c.skillName+' · 委任後 '+c.skillLabel+' 額外 +'+(c.stars||1)+' 個百分點':'可由任一已入宮后妃穿戴'));
      if(!c.stars){card.append(make('strong','palace-residence','尚未取得'));return card;}
      const level=make('div','palace-duty-level');for(let i=1;i<=5;i++)level.append(make('span',i<=c.stars?'filled':'','★'));level.append(make('strong','',c.stars+' / 5 星'));card.append(level);
      const q=c.upgrade;if(q.reason==='max')card.append(make('small','palace-talent','已達最高星級'));else {const up=button(q.allowed?'升至 '+q.next+' 星':'升星材料不足',()=>{if(api.palaceTreasure('star',c.id))notice(c.name+' 已升至 '+q.next+' 星。');},!q.allowed);up.dataset.action='star';card.append(make('small','','精魄 '+q.cost.essence+' · 銀兩 '+q.cost.silver),up);}
      if(c.wearer){const remove=button('卸下 · '+names[c.wearer],()=>{if(api.palaceTreasure('remove',c.wearer))notice(c.name+' 已卸下。');});remove.dataset.action='remove';card.append(remove);}
      else {
        const eligible=t.members.filter(m=>!c.exclusive||c.exclusive===m.id),who=make('select','speed-select');who.setAttribute('aria-label',c.name+' 穿戴后妃');who.append(option('','選擇后妃'));
        for(const m of eligible)who.append(option(m.id,m.name+(m.equipped?'（替換目前寶物）':'')));const b=button(eligible.length?'確認穿戴':'專屬后妃尚未入宮',()=>{if(api.palaceTreasure('equip',c.id,who.value))notice(c.name+' 已穿戴。');},true);b.dataset.action='equip';who.disabled=!eligible.length;who.addEventListener('change',()=>{b.disabled=!who.value;});card.append(who,b);
      }return card;
    });grid.replaceChildren(...(cards.length?cards:[make('p','palace-empty','沒有符合條件的寶物。')]));
  }
  function renderProfiles(state){
    const p=state.profiles,api=window.sangoGenerals,summary=$('palace-profile-summary'),grid=$('palace-profile-grid');
    summary.replaceChildren(make('strong','','后妃能力修習'),make('span','','銀兩 '+state.resources.silver+' · 兵書 '+state.resources.manuals),make('small','','好感達 40 後，每位后妃每日可修習一項能力 +2，單項最多提升 10（上限 110）。品質固定；子嗣血脈在孕育開始時鎖定，既有子嗣不受影響。'));
    const select=make('select','speed-select');select.setAttribute('aria-label','后妃品質篩選');for(const [k,v] of Object.entries({all:'全部品質',orange:'橘色',gold:'金色',purple:'紫色',blue:'藍色'}))select.append(option(k,v));
    select.value=profileFilter;select.addEventListener('change',()=>{profileFilter=select.value;renderProfiles(state);});summary.append(select);
    const cards=p.members.filter(c=>profileFilter==='all'||c.quality===profileFilter).map(c=>{
      const card=make('article','palace-duty-card palace-quality-card '+c.quality);card.dataset.consort=c.id;
      const head=make('div','palace-duty-head'),art=portrait(c.portrait,c.name),text=make('div','');text.append(qualityBadge(c.quality),make('h3','',c.name),make('small','palace-residence',c.rank+' · 好感 '+c.affinity));head.append(art,text);card.append(head);
      for(const [k,label] of Object.entries(p.names)){
        const q=c.training[k],row=make('div','palace-ability-row'),info=make('div','palace-ability-info');info.append(make('strong','',label+' '+q.value+' / '+q.cap+(c.treasure?.stat===k?'（寶物 +'+c.treasure.power+'）':'')));const bar=make('progress','palace-affinity-bar');bar.max=110;bar.value=q.value;bar.setAttribute('aria-label',label);info.append(bar);
        const action=button({max:'已滿',affinity:'好感不足',daily:'今日已修習',resources:'資源不足'}[q.reason]??'修習 +'+q.gain,()=>{if(api.palaceAbility(c.id,k))notice(c.name+' · '+label+' +2');},!q.allowed);action.dataset.ability=k;row.append(info,action);card.append(row);
      }
      if(c.treasure)card.append(make('small','palace-talent','穿戴：'+c.treasure.name+' · '+c.treasure.stars+' 星'));card.append(make('small','','每次銀兩 '+p.rules.cost.silver+' · 兵書 '+p.rules.cost.manuals),make('strong','palace-talent','未來子嗣的血脈加成'),make('small','',lineageText(c.lineage,state.stats)+' · 品質天資 +'+c.lineage.points+' 點'));return card;
    });grid.replaceChildren(...(cards.length?cards:[make('p','palace-empty','尚未擁有該品質后妃。')]));
  }
  function renderDuties(state){
    const d=state.duties,api=window.sangoGenerals,summary=$('palace-duty-summary'),grid=$('palace-duty-grid');
    const labels={grain:'糧草產量',silver:'銀兩產量',manuals:'兵書產量',buildSpeed:'主城建設時間',research:'研究時間',attack:'部隊攻擊',defense:'部隊防禦',marchSpeed:'行軍速度'};
    const bonuses=Object.entries(d.benefits).filter(([,v])=>v>0).map(([k,v])=>labels[k]+(['buildSpeed','research'].includes(k)?' -':' +')+v+'%').join(' · ');
    summary.replaceChildren(make('strong','','宮務委任 '+d.used+' / '+d.limit),make('span','',bonuses||'尚無生效中的才藝加成'),make('small','','修習以好感與位階解鎖，共五級；委任後加成才會生效，任免免費。'),make('span','','銀兩 '+state.resources.silver+' · 兵書 '+state.resources.manuals));
    const gift=d.gift;
    const rewardText='糧草 '+gift.reward.grain+' · 銀兩 '+gift.reward.silver+' · 兵書 '+gift.reward.manuals;
    const giftBox=make('div','palace-duty-gift');
    const claim=button(gift.reason==='daily'?'今日已領取':gift.reason==='empty'?'需先委任后妃':'領取每日宮廷賞禮',()=>{const r=api.palaceDuty(null,'claim');if(r)notice('已領取宮廷賞禮：糧草 '+r.grain+'、銀兩 '+r.silver+'、兵書 '+r.manuals+'。');},!gift.allowed);claim.dataset.action='duty-claim';
    giftBox.append(make('div','',rewardText+'（依當前委任才藝總等級，每日台灣時間 00:00 重置）'),claim);summary.append(giftBox);
    grid.replaceChildren(...d.members.map(c=>{
      const t=c.talent,card=make('article','palace-duty-card'+(c.active?' active':''));card.dataset.consort=c.id;
      const head=make('div','palace-duty-head'),art=portrait(c.portrait,c.name),text=make('div','');
      text.append(make('small','palace-residence',c.rank+' · 好感 '+c.affinity),make('h3','',c.name),make('strong','palace-trait',t.name));head.append(art,text);card.append(head);
      const level=make('div','palace-duty-level');for(let i=1;i<=5;i++)level.append(make('span',i<=t.level?'filled':'','★'));level.append(make('strong','','Lv. '+t.level+' / 5'));card.append(level,make('p','palace-trait',t.label+' +'+(t.bonus+t.treasureBonus)+'%'+(t.treasureBonus?'（含寶物 +'+t.treasureBonus+'%）':'')+(c.active?' · 生效中':' · 未生效')));
      if(t.next!==null){
        card.append(make('small','','下一階 +'+t.next*t.step+'% · 好感 '+t.affinity+' · '+t.rank+'以上'),make('small','','銀兩 '+t.cost.silver+' · 兵書 '+t.cost.manuals));
        const train=button({affinity:'好感不足',rank:'位階不足',resources:'資源不足'}[t.reason]??'修習至 Lv. '+t.next,()=>{if(api.palaceDuty(c.id,'train'))notice(c.name+' 完成才藝修習。');},!t.allowed);train.dataset.action='train-talent';card.append(train);
      }else card.append(make('small','palace-talent','才藝已達最高階'));
      const action=button(c.active?'解除宮務':!t.level?'先修習才藝':d.used>=d.limit?'委任名額已滿':'委任宮務',()=>{if(api.palaceDuty(c.id,c.active?'remove':'assign'))notice(c.name+(c.active?' 已解除宮務。':' 已開始掌理宮務。'));},!c.active&&(!t.level||d.used>=d.limit));action.dataset.action='assign-duty';card.append(action);
      return card;
    }));
  }
  // Atlas cell and position of the feet on the throne hall painting.
  const seats={
    chancellor:[0,25,51],strategist:[1,75,51],
    minister:[2,35,76],works:[3,25,83],tutor:[4,15,90],secretary:[8,5,97],
    general:[5,65,76],marshal:[6,75,83],cavalry:[7,85,90],censor:[9,95,97]
  };
  function priorities(api,now){
    const world=api.worldState(),city=api.cityState(),missions=api.missionState();
    const research=api.researchState(),nation=api.nationState(),job=api.expeditionState().job;
    const team=api.team().filter(h=>!h.trial),tips=[];
    const add=(title,detail,route)=>tips.push({title,detail,route});
    const town=id=>window.SangoWorld.cities[id].name;
    if(world.raid){
      const r=world.raid,defense=window.SangoWorld.defense(world,r.id);
      add('急報 · '+town(r.id)+' 遭襲','敵軍 '+r.strength+'，我方守備 '+defense+'。'+
        (defense<r.strength?'速派援軍！':'請留意守軍。')+'剩餘 '+countdown(r.finishAt-now),'world');
    }
    if(world.march?.finishAt<=now)add('出征部隊已抵達','部隊已到'+town(world.march.id)+'，可查看守軍並發起攻城。','world');
    if(job?.finishAt<=now)add('收取征戰戰果','已完成 '+job.count+' 次征戰，請先領取獎勵。','campaign');
    if(missions.dailyClaimable||missions.achievementClaimable)
      add('領取任務獎勵','每日獎勵 '+missions.dailyClaimable+' 項，成就獎勵 '+missions.achievementClaimable+' 項可領。','missions');
    if(!team.length){
      if(!api.ownedGenerals().length)add('招募首位武將','先招募武將，再到武將管理安排上陣。','summon');
      else add('安排武將上陣','目前尚無正式武將上陣，請先編成出征隊伍。','generals');
    }else{
      const empty=team.filter(h=>!h.troops?.count);
      if(empty.length)add('補齊出征兵力',empty.map(h=>h.name).join('、')+' 尚未配兵，請前往部隊編成。','troops');
    }
    const q=nation.quote;
    if(q.allowed)add('晉升'+q.next.title,'條件已備齊，前往城池經營的王朝頁面確認晉升。','city');
    const upgrade=['hall','barracks','farm','treasury','academy','smith','tavern']
      .map(id=>window.SangoCity.upgradeQuote(city,id)).find(item=>item.allowed);
    const tech=Object.values(research.quotes).find(item=>item.allowed);
    if(upgrade)add('升級'+window.SangoCity.buildings[upgrade.id].name+'至 Lv.'+upgrade.next,
      '建設隊列有空位，需糧草 '+upgrade.cost.grain+'、銀兩 '+upgrade.cost.silver+'。','city');
    if(tech)add('研究'+window.SangoResearch.definitions[tech.id].name+' Lv.'+tech.next,
      '研究隊列有空位，需糧草 '+tech.cost.grain+'、銀兩 '+tech.cost.silver+'、兵書 '+tech.cost.manuals+'。','research');
    if(!world.march&&team.some(h=>h.troops?.count)){
      const target=window.SangoWorld.ids.filter(id=>window.SangoWorld.origins(world,id).length)
        .sort((a,b)=>window.SangoWorld.cities[a].recommendedLevel-window.SangoWorld.cities[b].recommendedLevel)[0];
      if(target)add('偵察'+town(target),'此據點與我軍接壤，建議武將 Lv.'+window.SangoWorld.cities[target].recommendedLevel+'。出兵前先核對糧草。','world');
    }
    if(!tips.length)add('查看今日進度','暫無緊急軍情，可查看尚未完成的每日任務。','missions');
    return tips.slice(0,3);
  }
  function consult(){
    const api=window.sangoGenerals,dialog=$('council');
    const office=api.palaceState().court.offices.find(o=>o.id==='strategist');
    $('council-speaker').textContent=(office.holder?office.holder.name+' 進言':'軍師暫缺 · 軍情摘要')+'　｜　當前要務';
    const links={world:'天下征戰',campaign:'主線征戰',missions:'任務',summon:'招募',generals:'武將管理',troops:'部隊編成',city:'城池經營',research:'科技研究'};
    $('council-list').replaceChildren(...priorities(api,Date.now()).map(tip=>{
      const row=make('li',''),link=make('a','library-link',links[tip.route]+' →');
      link.href='#'+tip.route;
      link.addEventListener('click',()=>dialog.close());
      row.append(make('strong','',tip.title),make('p','',tip.detail),link);
      return row;
    }));
    if(!dialog.open)dialog.showModal();
  }
  $('council-close').addEventListener('click',()=>$('council').close());
  $('council-refresh').addEventListener('click',consult);
  function renderHall(offices,grid){
    const hall=$('throne-hall');
    if(!hall.children.length&&hall.parentElement)hall.parentElement.scrollLeft=(hall.offsetWidth-hall.parentElement.clientWidth)/2;
    hall.replaceChildren(...offices.map((o,index)=>{
      const [cell,x,y]=seats[o.id];
      const occupant=o.holder?.name??(o.unlocked?'待任命':'未解鎖');
      const seat=make('button','throne-seat'+(o.holder?' occupied':''));
      seat.type='button';seat.dataset.seat=o.id;
      seat.setAttribute('aria-label',o.name+' · '+occupant+(o.id==='strategist'?'，問策':'，查看任免'));
      seat.style.left=x+'%';seat.style.top=y+'%';
      const figure=make('span','throne-figure');
      figure.style.backgroundPosition=(cell%5)*25+'% '+(cell<5?0:100)+'%';
      if(x>50)figure.style.transform='scaleX(-1)';
      const plaque=make('span','throne-plaque');
      plaque.append(make('strong','',o.name),make('span','',occupant));
      seat.append(figure,plaque);
      const appoint=()=>{
        const target=grid.children[index];
        target.tabIndex=-1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'center'});
      };
      if(o.id==='strategist'){
        plaque.append(make('small','','問策'));
        $('council-appoint').onclick=()=>{$('council').close();appoint();};
        seat.addEventListener('click',consult);
      }else seat.addEventListener('click',appoint);
      return seat;
    }));
  }
  function renderCourt(state){
    const r=state.court,api=window.sangoGenerals,summary=$('palace-court-summary'),grid=$('palace-court-grid');
    if(!r){grid.replaceChildren(make('p','palace-empty','朝廷資料尚未載入'));return;}
    renderHall(r.offices,grid);
    const b=r.benefits,used=r.offices.filter(o=>o.holder).length;
    summary.replaceChildren(make('strong','','任官 '+used+' / '+r.offices.filter(o=>o.unlocked).length+' 席 · 主城 Lv.'+r.hall),make('span','','糧草 +'+b.grain+'% · 銀兩 +'+b.silver+'% · 兵書 +'+b.manuals+'%'),make('span','','攻擊 +'+b.attack+'% · 防禦 +'+b.defense+'% · 行軍速度 +'+b.marchSpeed+'%'),make('span','','主城建設時間 -'+b.buildSpeed+'% · 研究時間 -'+b.research+'%'),make('small','','任免免費，依武將能力及品質計算加成；可與上陣、太守並存，每將限一職。'));
    const filterSelect=make('select','speed-select');filterSelect.setAttribute('aria-label','官職候選武將品質');for(const [k,label] of Object.entries({all:'全部品質',orange:'橘色',gold:'金色',purple:'紫色',blue:'藍色'}))filterSelect.append(option(k,label));
    filterSelect.value=courtFilter;filterSelect.addEventListener('change',()=>{courtFilter=filterSelect.value;renderCourt(state);});summary.append(filterSelect);
    grid.replaceChildren(...r.offices.map(o=>{
      const card=make('article','court-office-card'+(o.holder?' '+o.holder.quality:'')+(!o.unlocked?' court-locked':''));card.dataset.office=o.id;
      const header=make('div','court-office-head'),portraitNode=make('div','court-officer-portrait');
      if(o.holder){window.SangoGenerals?.decoratePortrait(portraitNode,o.holder);portraitNode.setAttribute('aria-label',o.holder.name+'立繪');}
      else portraitNode.append(make('span','','空'));
      const text=make('div','');text.append(make('small','palace-residence',o.unlocked?'主城 Lv.'+o.hall:'需主城 Lv.'+o.hall+(o.rank?' · '+(o.rank===4?'王':'皇帝'):'')),make('h3','',o.name),make('strong','',o.holder?o.holder.name:'職位空缺'));header.append(portraitNode,text);card.append(header);
      card.append(make('p','palace-trait',o.cap?o.label+' +'+o.bonus+'%（上限 '+o.cap+'%）':o.label),make('small','','主要能力：'+r.stats[o.stat]));
      if(!o.unlocked){card.append(make('p','court-lock-label',o.rank&&r.rank<o.rank?'晉升王朝爵位以解鎖':'升級主城以解鎖'));return card;}
      const select=make('select','speed-select');select.setAttribute('aria-label',o.name+' 候選武將');select.append(option('','不任命'));
      const candidates=o.candidates.filter(c=>c.id===o.holder?.id||courtFilter==='all'||c.quality===courtFilter);
      for(const c of candidates){const op=option(c.id,c.name+' · '+r.stats[o.stat]+' '+c.stats[o.stat]+(o.cap?' · +'+c.bonus+'%':'')+(!c.allowed?'（已任官）':''));op.disabled=!c.allowed;op.className='general-option '+c.quality;select.append(op);}
      select.value=o.holder?.id??'';
      const preview=make('small','court-preview',''),action=button('確認任免',()=>{if(api.courtAppoint(o.id,select.value||null))notice(o.name+(select.value?' 已完成任命。':' 已解除官職。'));},true);
      const update=()=>{const c=candidates.find(h=>h.id===select.value);preview.textContent=!o.cap?o.label:c?'任命後：'+o.label+' +'+c.bonus+'%':'空缺：沒有加成';action.disabled=select.value===(o.holder?.id??'')||Boolean(c&&!c.allowed);};
      select.addEventListener('change',update);update();card.append(select,preview,action);return card;
    }));
  }
  const queueKey=s=>s.children.map(c=>c.id+':'+c.age+':'+c.stage+':'+(c.job?.finishAt??'')).join('|');
  const birthKey=s=>s.consorts.map(c=>c.id+':'+(c.birth.pregnancy?.finishAt??'')).join('|')+'|'+s.counts.total;
  const facilityKey=s=>JSON.stringify([s.leisure?.levels,s.leisure?.job]);
  const clanKey=s=>JSON.stringify([s.clan?.job,s.clan?.descendants,s.clan?.members.map(c=>[c.id,c.level,c.pending?.finishAt,c.quotes.complete.allowed])]);
  function render(){
    if($('palace-view').hidden||!window.sangoGenerals?.palaceState)return;
    const state=window.sangoGenerals.palaceState();lastQueue=queueKey(state);lastInteractionDay=state.interactionDay;lastBirthKey=birthKey(state);lastFacilityKey=facilityKey(state);lastClanKey=clanKey(state);timerNodes=[];$('palace-view').dataset.section=tab;
    $('palace-counts').textContent='後宮 '+state.consorts.length+' 人　·　子嗣 '+state.counts.total+' 人';
    for(const id of ['consorts','garden','profiles','treasures','duties','beauties','children','royals','clan','court'])$('palace-tab-'+id).setAttribute('aria-pressed',String(tab===id));
    if(tab!=='map')window.palaceMap?.cancelTravel();
    $('palace-map').hidden=tab!=='map';
    $('palace-tab-map').setAttribute('aria-pressed',String(tab==='map'));
    $('palace-consorts').hidden=tab!=='consorts';$('palace-garden').hidden=tab!=='garden';$('palace-duties').hidden=tab!=='duties';$('palace-profiles').hidden=tab!=='profiles';$('palace-treasures').hidden=tab!=='treasures';$('palace-beauties').hidden=tab!=='beauties';$('palace-children').hidden=tab!=='children';$('palace-royals').hidden=tab!=='royals';$('palace-court').hidden=tab!=='court';$('palace-clan').hidden=tab!=='clan';if(tab==='clan'){renderClan(state);return;}if(tab==='garden'){renderGarden(state);return;}if(tab==='treasures'){renderTreasures(state);return;}if(tab==='profiles'){renderProfiles(state);return;}if(tab==='duties'){renderDuties(state);return;}if(tab==='court'){renderCourt(state);return;}if(tab==='royals'){renderRoyals(state);return;}
    if(tab==='map'){
      window.palaceMap.render(state,id=>{tab=id;render();},portrait);
      return;
    }
    if(tab==='consorts'){$('palace-consort-count').textContent='共 '+state.consorts.length+' 位后妃';$('palace-interaction-resources').textContent='糧草 '+state.resources.grain.toLocaleString('zh-TW')+' · 銀兩 '+state.resources.silver.toLocaleString('zh-TW');const summary=$('palace-birth-summary');summary.replaceChildren(make('strong','','孕育隊列 '+state.birthQueue.used+' / '+state.birthQueue.limit),make('span','','子嗣 '+state.counts.total+' / '+state.birthRules.childLimit+' · 30 分鐘後自動出生'));if(state.latestBirths.length){const recent=state.latestBirths[0];summary.append(make('span','palace-talent','最近出生：'+recent.mother+' · '+recent.name));}const a=make('button','city-action','查看子嗣');a.type='button';a.addEventListener('click',()=>{tab='children';render();});summary.append(a);$('palace-consort-grid').replaceChildren(...state.consorts.map(c=>consortCard(c,state)));return;}
    if(tab==='beauties'){$('palace-beauty-count').textContent='已招募 '+state.beauties.filter(c=>c.recruited).length+' / '+state.beauties.length;$('palace-beauty-resources').textContent='銀兩 '+state.resources.silver.toLocaleString('zh-TW')+' · 兵書 '+state.resources.manuals.toLocaleString('zh-TW');renderBeauties(state);return;}
    for(const id of ['all','prince','princess']){const b=$('palace-filter-'+id);b.setAttribute('aria-pressed',String(filter===id));b.textContent=(id==='all'?'全部':id==='prince'?'王子':'公主')+' '+(id==='all'?state.counts.total:state.counts[id]);}
    const head=$('palace-training-status');head.replaceChildren(make('strong','','培育隊列 '+state.queue.used+' / '+state.queue.limit),make('span','','糧 '+state.resources.grain+' · 銀 '+state.resources.silver+' · 兵書 '+state.resources.manuals));
    const link=make('a','library-link','購買加速符 →');link.href='#shop';head.append(link);
    const visible=state.children.filter(c=>filter==='all'||c.gender===filter);$('palace-child-grid').replaceChildren(...visible.map(c=>childCard(c,state)));$('palace-child-empty').hidden=visible.length!==0;
    const b=state.benefits;$('palace-benefits').replaceChildren(make('strong','','皇室內政加成'),make('span','','產量 +'+b.production+'% · 建設時間 -'+b.construction+'% · 研究時間 -'+b.research+'%'),make('small','','每次完成培育成長 1 歲；18 歲成年轉職。基礎 25% 機率培育暴擊（能力 +10，普通 +5），母親好感可提高至 40%。'),make('small','','成長點數＋出生血脈天資達 65 / 80 / 95 分別為紫 / 金 / 橘色。'));
  }
  for(const id of ['consorts','garden','profiles','treasures','duties','beauties','children','royals','clan','court'])$('palace-tab-'+id).addEventListener('click',()=>{tab=id;render();});
  for(const id of ['all','prince','princess'])$('palace-filter-'+id).addEventListener('click',()=>{filter=id;render();});
  $('palace-tab-map').addEventListener('click',()=>{tab='map';render();});
  window.sangoPalaceView={render};
  window.setInterval?.(()=>{if($('palace-view').hidden||!window.sangoGenerals?.palaceState)return;const s=window.sangoGenerals.palaceState();if(tab==='map'||tab==='consorts'){if(s.interactionDay!==lastInteractionDay||birthKey(s)!==lastBirthKey)render();else for(const t of timerNodes)t.node.textContent=t.subject+' · '+countdown(t.job.finishAt-Date.now());return;}if(tab==='clan'){if(clanKey(s)!==lastClanKey)render();else for(const t of timerNodes)t.node.textContent=t.subject+' · '+countdown(t.job.finishAt-Date.now());return;}if(tab==='garden'){if(s.interactionDay!==lastInteractionDay||facilityKey(s)!==lastFacilityKey)render();else for(const t of timerNodes)t.node.textContent=t.subject+' · '+countdown(t.job.finishAt-Date.now());return;}if(tab==='profiles'||tab==='duties'||tab==='treasures'){if(s.interactionDay!==lastInteractionDay)render();return;}if(tab==='beauties'){if(s.interactionDay!==lastInteractionDay)render();return;}if(queueKey(s)!==lastQueue)render();else for(const t of timerNodes)t.node.textContent=t.subject+' · '+countdown(t.job.finishAt-Date.now());},1000);
  render();
})();
