(()=>{
  'use strict';
  const model=window.SangoCampaign;
  const $=id=>document.getElementById(id);
  const make=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const format=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(Math.floor(ms%1000/10)).padStart(2,'0');
  function enter(id){
    if(window.selectCampaignChapter(id))location.hash='battle';
  }
  function rewardText(reward){
    return [reward.manuals?'兵書 +'+reward.manuals:'',reward.tickets?'召喚令 +'+reward.tickets:'',reward.fragments?'武將碎片 +'+reward.fragments:'',reward.gearLevel!==undefined?'套裝裝備 × '+(reward.gearFirst?2:1):''].filter(Boolean).join(' · ');
  }
  function renderChallenges(state){
    const deployed=window.sangoGenerals?.team()??[];
    $('challenge-day').textContent='每日副本 00:00（台灣時間）刷新 · '+model.dayKey();
    $('challenge-grid').replaceChildren(...model.challengeCards(state).map(c=>{
      const card=make('article','challenge-card'+(c.completed?' completed':''));
      const label=make('span','challenge-kind',{daily:'每日副本',boss:'名將挑戰',tower:'無盡試煉'}[c.mode]);
      const title=make('h4','',c.title);
      const desc=make('p','',c.description);
      const level=make('small','challenge-level','建議 Lv.'+c.level+' · 敵方生命 '+model.maxHp(c.waves[0],deployed.length||1)+(window.SangoTroops?' · '+window.SangoTroops.types[window.SangoTroops.enemyType(c)].name:''));
      const reward=make('strong','challenge-reward',rewardText(c.reward));
      const missing=c.reward.fragments&&!deployed.some(m=>!m.trial);
      const btn=make('button','campaign-challenge',c.completed?'已領取':missing?'請先上陣武將':!c.open?'需通關 '+c.requires:'開始挑戰');
      btn.type='button';btn.disabled=!c.open||missing;
      btn.addEventListener('click',()=>{if(window.selectSideChallenge(c.id))location.hash='battle';else render();});
      card.append(label,title,desc,level,reward,btn);return card;
    }));
  }
  let expeditionChapter='',expeditionCount=1,expTimer=null,expKey='';
  const countdown=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
  function renderExpedition(){
    const api=window.sangoGenerals,e=api?.expeditionState?.();if(!e)return;
    const content=$('expedition-content');expKey=JSON.stringify([e.remaining,e.job?.id,e.job?.ready,e.grain,e.chapters.length,e.heroes.map(h=>h.id)]);expTimer=null;
    $('expedition-limit').textContent='今日剩餘 '+e.remaining+' / '+e.rules.dailyLimit+' 次 · 台灣時間 00:00 重置';
    const nodes=[];
    if(e.job){
      const j=e.job,chapter=e.chapters.find(c=>c.id===j.chapter),box=make('div','expedition-job');
      const heading=make('div','expedition-job-head');heading.append(make('strong','',(chapter?.title??j.chapter)+' · '+j.count+' 場'),make('span','',j.mode==='sweep'?'立即掃蕩':'自動征戰'));box.append(heading);
      const timer=make('strong','expedition-timer',j.ready?'征戰完成，待領取':countdown(j.finishAt-Date.now()));
      const bar=make('progress','');bar.max=Math.max(1,j.finishAt-j.startedAt);bar.value=j.ready?bar.max:Math.max(0,Math.min(bar.max,Date.now()-j.startedAt));bar.setAttribute('aria-label','自動征戰進度');
      box.append(timer,bar,make('small','','離線持續計時，全部完成後一次領取。'));
      const btn=make('button','city-primary',j.ready?'領取全部獎勵':'征戰進行中');btn.type='button';btn.disabled=!j.ready;btn.addEventListener('click',()=>{const r=api.claimExpedition();$('expedition-notice').textContent=r?'獎勵已領取。':'尚未可領取，或裝備存檔不可用。';renderExpedition();});box.append(btn);nodes.push(box);
      if(!j.ready)expTimer={timer,bar,job:j};
    }else if(e.chapters.length){
      if(!e.chapters.some(c=>c.id===expeditionChapter))expeditionChapter=e.chapters.at(-1).id;
      const box=make('div','expedition-form'),label=make('label','','選擇已通關戰役'),select=make('select','speed-select');select.setAttribute('aria-label','掃蕩戰役');
      for(const c of e.chapters){const o=make('option','',c.title+' · Lv.'+c.level);o.value=c.id;select.append(o);}select.value=expeditionChapter;label.append(select);
      const countLabel=make('label','','征戰次數'),count=make('select','speed-select');count.setAttribute('aria-label','掃蕩次數');
      for(let i=1;i<=e.rules.maxCount;i++){const o=make('option','',i+' 場');o.value=String(i);count.append(o);}count.value=String(expeditionCount);countLabel.append(count);
      box.append(label,countLabel);
      const summary=make('div','expedition-preview'),real=make('small','','上陣武將：'+(e.heroes.map(h=>h.name).join('、')||'尚未配置')+' · 糧草 '+e.grain.toLocaleString('zh-TW'));
      box.append(real,summary);
      const controls=make('div','expedition-actions'),instant=make('button','city-primary'),auto=make('button','city-primary');instant.type=auto.type='button';controls.append(instant,auto);box.append(controls);
      const why={uncleared:'尚未通關',busy:'征戰隊列已占用',heroes:'請先上陣武將',limit:'超過今日剩餘次數',resources:'糧草不足',invalid:'無效選項'};
      function preview(){
        expeditionChapter=select.value;expeditionCount=Number(count.value);
        const a=api.expeditionQuote(expeditionChapter,expeditionCount,'sweep'),b=api.expeditionQuote(expeditionChapter,expeditionCount,'auto'),r=a.reward;
        summary.replaceChildren(make('strong','','預計獎勵'),make('span','',r?'兵書 +'+r.manuals+' · 招募令 +'+r.tickets+' · 鑽石 +'+r.diamonds+' · 裝備 '+r.gear+' 件 · 每位參戰武將軍功 +'+r.merit:'請選擇關卡與次數'));
        instant.disabled=!a.allowed;auto.disabled=!b.allowed;instant.textContent='立即掃蕩 · 糧 '+(a.cost??0);auto.textContent='自動征戰 '+countdown(b.duration??0)+' · 糧 '+(b.cost??0);
        if(a.reason||b.reason)summary.append(make('small','',a.reason&&b.reason===a.reason?why[a.reason]:'立即：'+(why[a.reason]??'可用')+' · 自動：'+(why[b.reason]??'可用')));
      }
      const start=mode=>{if(api.startExpedition(expeditionChapter,expeditionCount,mode)){$('expedition-notice').textContent=mode==='auto'?'已開始自動征戰。':'已執行掃蕩，請查看獎勵。';renderExpedition();}else $('expedition-notice').textContent='目前無法征戰，請確認資源、隊列及戰鬥狀態。';};
      select.addEventListener('change',preview);count.addEventListener('change',preview);instant.addEventListener('click',()=>start('sweep'));auto.addEventListener('click',()=>start('auto'));preview();nodes.push(box);
    }else nodes.push(make('p','expedition-empty','先通關任一主線關卡，即可開啟掃蕩與自動征戰。'));
    if(e.last){const r=e.last,last=make('div','expedition-last');last.append(make('strong','','最近完成 · '+(model.get(r.chapter)?.title??r.chapter)+' × '+r.count),make('span','','兵書 +'+r.manuals+' · 招募令 +'+r.tickets+' · 鑽石 +'+r.diamonds+' · 裝備 '+r.gear+' 件 · 裝備與尋寶令各 +'+r.gear+' · 每將軍功最多 +'+r.merit));const a=make('a','library-link','查看裝備背包 →');a.href='#generals-bag';last.append(a);nodes.push(last);}
    nodes.push(make('p','expedition-note','每日上限共 30 場，單一隊列，開始後不可取消。使用當前上陣武將作為獎勵名單；不會造成戰損，可同時進行其他遊戲操作。'));
    content.replaceChildren(...nodes);
  }
  function render(){
    const state=window.sangoGenerals?.campaignProgress()??model.initial();
    const teamSize=window.sangoGenerals?.team().length??1;
    renderChallenges(state);renderExpedition();
    $('campaign-progress').textContent='已通關 '+Object.keys(state.clears).length+' / '+model.chapters.length+' 章';
    $('campaign-grid').replaceChildren(...model.chapters.map((chapter,i)=>{
      const cleared=state.clears[chapter.id],open=model.unlocked(state,chapter.id);
      const card=make('article','campaign-card'+(cleared?' completed':open?' available':' locked'));
      card.style.setProperty('--chapter-accent',chapter.waves.at(-1).color);
      const titleBlock=make('div','campaign-card-title');
      const crest=make('div','campaign-crest',chapter.waves.at(-1).sigil);
      crest.setAttribute('aria-hidden','true');
      const heading=make('div','campaign-title-text');
      const number=make('span','campaign-chapter-number','第 '+(i+1)+' 章 · '+chapter.theme);
      const name=make('h3','',chapter.title);
      const status=make('span','campaign-status',cleared?'已通關':open?'可挑戰':'尚未解鎖');
      heading.append(number,name,status);
      titleBlock.append(crest,heading);
      const desc=make('p','campaign-description',chapter.description);
      const advice=make('p','campaign-advice','建議武將 Lv.'+chapter.level+' · '+chapter.waves.length+' 波 · 目前 '+teamSize+' 人出戰');
      const waves=make('ol','campaign-wave-list');
      chapter.waves.forEach((wave,j)=>{
        const li=make('li','campaign-wave');
        const waveName=make('strong','',wave.name);
        const detail=make('small','', '生命 '+model.maxHp(wave,teamSize)+' · 戰甲 '+wave.armor+(window.SangoTroops?' · '+window.SangoTroops.types[window.SangoTroops.enemyType(chapter,j)].name:''));
        li.append(make('span','campaign-wave-order',String(j+1)),waveName,detail);
        li.title=wave.attacks.bell.name+'／'+wave.attacks.sweep.name;
        waves.append(li);
      });
      const reward=make('div','campaign-reward');
      const rewardLabel=make('span','',cleared?'重複通關':'首通獎勵');
      const actual=cleared?chapter.repeat:chapter.first;
      const rewardValues=make('strong','', '招募令 × '+actual.tickets+'　兵書 × '+actual.manuals);
      const best=make('small','',cleared?'最快 '+format(cleared.bestMs)+' · 通關 '+cleared.count+' 次':'重打獎勵：招募令 '+chapter.repeat.tickets+'、兵書 '+chapter.repeat.manuals);
      const odds=window.SangoGear.rates[i];
      const equipment=make('small','',(cleared?'另掉落 1 件裝備':'另掉落 2 件裝備，至少 1 件紫色以上')+' · 一般掉落率：藍 '+odds[0]+'%／紫 '+odds[1]+'%／金 '+odds[2]+'%');
      reward.append(rewardLabel,rewardValues,best,equipment);
      const button=make('button','campaign-challenge',cleared?'再次挑戰':open?'開始征戰':'先通關前一章');
      button.type='button';button.disabled=!open;button.addEventListener('click',()=>enter(chapter.id));
      const bottom=make('div','campaign-card-bottom');bottom.append(reward,button);
      card.append(titleBlock,desc,advice,waves,bottom);
      return card;
    }));
  }
  $('campaign-trial').addEventListener('click',()=>enter(null));
  window.sangoCampaignView={render};
  let lastDay=model.dayKey();
  window.setInterval?.(()=>{const now=model.dayKey();if(now!==lastDay){lastDay=now;render();return;}if($('campaign-view').hidden)return;
    const e=window.sangoGenerals?.expeditionState?.();if(!e)return;
    const key=JSON.stringify([e.remaining,e.job?.id,e.job?.ready,e.grain,e.chapters.length,e.heroes.map(h=>h.id)]);if(key!==expKey){renderExpedition();return;}
    if(expTimer){expTimer.timer.textContent=countdown(expTimer.job.finishAt-Date.now());expTimer.bar.value=Math.max(0,Math.min(expTimer.bar.max,Date.now()-expTimer.job.startedAt));}
  },1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&model.dayKey()!==lastDay){lastDay=model.dayKey();render();}});
  render();
})();
