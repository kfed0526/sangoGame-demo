(()=>{
  'use strict';
  const $=id=>document.getElementById(id),model=window.SangoTravel;
  const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const fmt=n=>n.toLocaleString('zh-TW'),time=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
  const notice=text=>{$('travel-notice').textContent=text;};
  const button=(label,fn,disabled=false)=>{const b=make('button','city-primary',label);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;};
  const option=(value,label)=>{const o=make('option','',label);o.value=value;return o;};
  let tab='roam',heroId='',timers=[],targetId='';
  const tales={
    nanhua:['松下天書','山道盡頭，一位老者正用枯枝在土上畫城。最後一筆落下，滿地松針竟排成了樓閣。','「你看這一榫一卯，皆有去處。若肯讓老朽入城，便教你的工匠少費些氣力。」'],
    yuji:['一舟聽雨','船過石橋，兩岸人家正提桶汲水。船頭忽然多了一位道人，伸手向空碗裡借了一滴雨。','「這一滴，還給江南。」道人輕叩碗沿，細雨落滿田畦。「你城裡的莊稼，可也渴了？」'],
    zuoci:['雲橋一渡','白鶴掠過索橋，對岸的老人向你招了招手。你才踏出一步，回頭竟已隔了千丈雲海。','「山路有多遠，得看你怎麼走。下回大軍急行，且讓我在前頭引路。」']
  };
  const story=$('travel-story');
  function tell(region,hero,replay=false){
    const place=model.regions[region],id=place.immortal,person=model.immortals[id];
    const [title,opening,speech]=tales[id],next=$('travel-next');
    $('travel-story-land').src='art/travel-'+region+'.png';
    $('travel-story-fx').dataset.region=region;
    $('travel-story-portrait').src='art/immortal-'+id+'.png';
    $('travel-story-place').textContent=place.name+'　·　'+(replay?'仙緣回顧':hero+' 奇遇');
    $('travel-story-title').textContent=title;
    $('travel-speaker').textContent='遇見 '+person.name;
    $('travel-lines').textContent=opening;
    next.textContent='聽他細說';
    next.onclick=()=>{
      $('travel-speaker').textContent=person.name+'　·　'+person.spell;
      $('travel-lines').textContent=speech;
      next.textContent=replay?'結束回顧':'查看招募';
      next.onclick=()=>{
        story.close();
        if(!replay){
          const card=$('travel-immortal-grid').querySelector('[data-immortal="'+id+'"]');
          card?.scrollIntoView({block:'center'});
          card?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
        }
      };
    };
    story.showModal();
    window.travelScenes?.refresh();
  }
  $('travel-story-close').addEventListener('click',()=>story.close());
  const selectTab=id=>{tab=id;for(const name of ['roam','immortals']){$('travel-tab-'+name).setAttribute('aria-pressed',String(id===name));$('travel-'+name).hidden=id!==name;}render();};
  function render(){
    if($('travel-view').hidden||!window.sangoGenerals?.travelState)return;
    const api=window.sangoGenerals,s=api.travelState(),now=Date.now();timers=[];
    $('travel-capital').textContent=window.SangoWorld.cities[s.capital].name+' · 仙人 '+Object.keys(s.recruited).length+' / '+Object.keys(model.immortals).length;
    $('travel-wallet').textContent='糧草 '+fmt(s.resources.grain)+'　銀兩 '+fmt(s.resources.silver)+'　兵書 '+fmt(s.resources.manuals);
    const picker=$('travel-hero'),eligible=s.eligible;
    if(!eligible.some(h=>h.id===heroId))heroId=eligible[0]?.id??'';
    picker.replaceChildren(...(eligible.length?eligible.map(h=>option(h.id,h.name+' · Lv.'+h.level)):[option('','沒有可派遣的武將')]));
    picker.value=heroId;picker.disabled=!!s.job||!eligible.length;
    $('travel-dispatch-status').textContent=s.job?'遊歷隊列 1 / 1':'遊歷隊列 0 / 1 · 須未上陣且未擔任太守或守將';
    const names=api.ownedGenerals(),name=id=>names.find(h=>h.id===id)?.name??id;
    const job=$('travel-job');job.replaceChildren();
    if(s.job){const j=s.job,r=model.regions[j.region],ready=j.finishAt<=now,box=make('div','travel-job-card');box.append(make('strong','',name(j.hero)+' · '+r.name));const timer=make('span','',ready?'已抵達歸來，請領取成果':'遊歷剩餘 '+time(j.finishAt-now));box.append(timer);if(!ready)timers.push({node:timer,end:j.finishAt,prefix:'遊歷剩餘 '});box.append(button('領取遊歷成果',()=>{const result=api.travelClaim();if(result){notice(name(result.hero)+' 歸來：糧草 +'+result.reward.grain+'、銀兩 +'+result.reward.silver+'、兵書 +'+result.reward.manuals+(result.immortal?'，遇見 '+model.immortals[result.immortal].name+'！':'。'));if(result.immortal){selectTab('immortals');tell(result.region,name(result.hero));}}},!ready));job.append(box);}
    $('travel-regions').replaceChildren(...Object.entries(model.regions).map(([id,r])=>{
      const c=make('article','travel-card'),art=make('button','travel-art'),image=make('img');
      art.type='button';
      art.setAttribute('aria-label','放大欣賞'+r.name+'立繪');
      image.alt='';
      image.src='art/travel-'+id+'.png';
      const fx=make('canvas');fx.dataset.region=id;fx.setAttribute('aria-hidden','true');
      art.append(image,fx,make('span','travel-name',r.name),make('span','travel-zoom','放大'));
      art.addEventListener('click',()=>{
        $('travel-preview-image').src=image.src;
        $('travel-preview-name').textContent=r.name;
        $('travel-preview-fx').dataset.region=id;
        $('travel-preview').showModal();
        window.travelScenes?.refresh();
      });
      const body=make('div','travel-card-body'),found=s.recruited[r.immortal]||s.encounters.includes(r.immortal);body.append(make('strong','',r.duration/60000+' 分鐘 · 糧草 '+r.grain),make('p','',found?'此地仙人已尋得':'仙人相遇機率 '+r.chance+'%'),make('small','','遊歷物資：糧 '+r.reward.grain+' · 銀 '+r.reward.silver+' · 兵書 '+r.reward.manuals));
      body.append(button(s.job?'遊歷中':'出發遊歷',()=>{const who=picker.value;if(api.travelStart(who,id))notice(name(who)+' 已出發前往 '+r.name+'。');},!!s.job||!heroId||s.resources.grain<r.grain||Boolean(window.troopsLocked?.())));c.append(art,body);return c;
    }));
    $('travel-history').replaceChildren(...(s.history.length?s.history.map(h=>{const row=make('div','travel-history-row');row.append(make('strong','',name(h.hero)+' · '+model.regions[h.region].name),make('span','',new Date(h.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})),make('small','',h.immortal?'遇見 '+model.immortals[h.immortal].name:'取得遊歷物資'));return row;}):[make('p','gear-hint','尚無遊歷紀錄。')]));
    $('travel-immortal-grid').replaceChildren(...Object.entries(model.immortals).map(([id,i])=>{
      const owned=s.recruited[id],met=s.encounters.includes(id),card=make('article','travel-card immortal-card'+(owned?' recruited':''));card.dataset.immortal=id;
      const body=make('div','travel-card-body');body.append(make('small','travel-immortal-status',owned?'已入主城':met?'已遇見 · 可招募':'尚未遇見'),make('h3','',i.name),make('small','',i.title),make('h4','',i.spell),make('p','',i.description),make('small','','冷卻 '+i.cooldown/60000+' 分鐘 · 不可上陣'));
      if(owned){
        const ready=owned.readyAt<=now,txt=make('strong','',ready?'仙術可用':'冷卻 '+time(owned.readyAt-now));body.append(txt);if(!ready)timers.push({node:txt,end:owned.readyAt,prefix:'冷卻 '});
        let select=null;if(id==='nanhua'){select=make('select','speed-select');select.setAttribute('aria-label','仙術建設目標');select.replaceChildren(...(s.targets.length?s.targets.map(t=>option(t.id,t.name)):[option('','目前無建設中項目')]));select.value=s.targets.find(t=>t.id===targetId)?.id??s.targets[0]?.id??'';select.addEventListener('change',()=>{targetId=select.value;});body.append(select);}
        const applicable=id==='nanhua'?s.targets.length>0:id==='zuoci'?!!s.march:true;
        body.append(button(!ready?'冷卻中':!applicable?'無適用目標':'施放仙術',()=>{const result=api.castImmortal(id,select?.value);if(result)notice(result.text);},!ready||!applicable));
      }else if(met){body.append(make('small','','招募消耗：銀 '+i.cost.silver+' · 兵書 '+i.cost.manuals),button('招募至主城',()=>{if(api.inviteImmortal(id))notice(i.name+' 已入駐主城。');},s.resources.silver<i.cost.silver||s.resources.manuals<i.cost.manuals));}
      else {const region=Object.values(model.regions).find(r=>r.immortal===id);body.append(make('small','','前往 '+region.name+' 遊歷有機會遇見。'));}
      if(met||owned){
        const region=Object.keys(model.regions).find(key=>model.regions[key].immortal===id);
        const replay=button('回顧仙緣',()=>tell(region,'',true));
        replay.className='travel-replay';
        body.append(replay);
      }
      const art=make('img','immortal-portrait'+(!owned&&!met?' undiscovered':''));art.src='art/immortal-'+id+'.png';art.alt=i.name+'立繪';art.loading='lazy';art.width=720;art.height=720;card.append(art,body);return card;
    }));
    window.travelScenes?.refresh();
  }
  for(const id of ['roam','immortals'])$('travel-tab-'+id).addEventListener('click',()=>selectTab(id));
  $('travel-hero').addEventListener('change',()=>{heroId=$('travel-hero').value;render();});
  $('city-immortals-link').addEventListener('click',()=>selectTab('immortals'));
  window.sangoTravelView={render};
  window.setInterval?.(()=>{if($('travel-view').hidden)return;let ended=false;for(const t of timers){const ms=t.end-Date.now();if(ms<=0)ended=true;else t.node.textContent=t.prefix+time(ms);}if(ended)render();},1000);
  render();
})();
