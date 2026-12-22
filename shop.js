(()=>{
  'use strict';
  const $=id=>document.getElementById(id),model=window.SangoGenerals;
  const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
  const names={goods:'道具商城',fragments:'武將碎片商城',weapons:'武器商城',cards:'月卡與終生卡',vip:'VIP 特權'};
  let section='goods';
  function action(label,handler,disabled=false){const b=make('button','city-primary',label);b.type='button';b.disabled=disabled;b.addEventListener('click',handler);return b;}
  function cards(api){const p=api.perksState(),active=p.monthly,day=new Date(p.monthlyUntil+28800000).toISOString().slice(0,10),items=[];
    for(const type of ['monthly','lifetime']){const month=type==='monthly',owned=month?active:p.lifetime,card=make('article','shop-item membership-card '+(month?'monthly-card':'lifetime-card'));
      card.append(make('div','shop-glyph',month?'月':'終'),make('h4','',month?'月卡':'終生卡'),make('strong','membership-reward',month?'首次 3,000 鑽石':'首次 30,000 鑽石'),make('p','',month?'每日領取 100 鑽石 · 建設隊列 +1':'每日領取 300 鑽石 · 建設隊列 +1 · 研究隊列 +1'),make('p','',month?'有效 30 天 · 購買或續期 VIP 經驗 +300':'永久有效 · 金色以上武將與裝備機率 10% → 15% · VIP 經驗 +3,000'),make('small','',month?(active?'生效至 '+day+'（台灣時間 00:00）':p.monthlyPurchased?'已到期，可續期':'尚未開通'):(owned?'已永久開通':'尚未開通')));
      card.append(action(month?(active?'模擬續期 30 天':'模擬購買月卡'):(owned?'已購買':'模擬購買終生卡'),()=>{if(api.buyCard(type))$('shop-notice').textContent=month?'月卡已開通或延長。':'終生卡已開通。';},!api.isTestMode()||(!month&&owned)));
      const claimable=month?p.monthlyClaimable:p.lifetimeClaimable;card.append(action(claimable?'領取今日 '+(month?'100':'300')+' 鑽石':owned?'今日已領取':'尚未開通',()=>{const n=api.claimCard(type);if(n)$('shop-notice').textContent='已領取 '+n+' 鑽石。';},!claimable));items.push(card);
    }$('shop-grid').replaceChildren(...items);}
  function vip(api){const p=api.perksState(),b=p.benefits,card=make('article','shop-item vip-overview');card.append(make('h4','','VIP '+p.level),make('strong','membership-reward','VIP 經驗 '+p.vipExp.toLocaleString('zh-TW')+(p.nextExp===null?'（滿級）':' / '+p.nextExp.toLocaleString('zh-TW'))),make('p','','城池與領地產量 +'+b.production+'% · 行軍速度 +'+b.march+'% · 建設時間 −'+b.construction+'% · 部隊傷害 +'+b.attack+'%'),make('small','','VIP 經驗永久累計；產量自升級時生效（單位取整），建設與行軍採開始時的加成，部隊攻擊於下次戰鬥生效。'));
    const table=make('div','vip-table'),head=make('div','vip-row vip-head');for(const label of ['等級','累積經驗','產量','行軍速度','建設減免','部隊攻擊'])head.append(make('span','',label));table.append(head);
    model.vipThresholds.forEach((exp,i)=>{const b=model.vipBenefits(i),row=make('div','vip-row'+(p.level===i?' current':''));for(const label of ['VIP '+i,exp.toLocaleString('zh-TW'),'+'+b.production+'%','+'+b.march+'%','−'+b.construction+'%','+'+b.attack+'%'])row.append(make('span','',label));table.append(row);});const tiers=make('article','shop-item vip-tiers');tiers.append(make('h4','','VIP 等級說明'),table);$('shop-grid').replaceChildren(card,tiers);}
  function render(){
    if($('shop-view').hidden||!window.sangoGenerals?.shopState)return;
    const api=window.sangoGenerals,state=api.shopState(),forge=window.tideForge?.gearState?.();
    $('shop-diamonds').textContent=state.diamonds.toLocaleString('zh-TW');
    for(const id of Object.keys(names))$('shop-tab-'+id).setAttribute('aria-pressed',String(id===section));
    $('shop-section-heading').textContent=names[section];
    $('shop-grid').dataset.section=section;
    const refresh=$('shop-refresh'),cost=model.shopRefreshCost[section];
    refresh.hidden=!cost;refresh.disabled=state.diamonds<(cost??0);refresh.textContent='刷新商品 ◆ '+(cost??0);
    if(section==='cards'||section==='vip'){$('shop-section-note').textContent=section==='cards'?'測試模式可模擬購買，未串接付款；每日台灣時間 00:00 重置領取，未領取不補發。':'月卡購買或續期 +300 經驗，終生卡 +3,000 經驗。行軍速度加成依原始時間除以速度倍率計算；建設減免直接縮短工期。';if(section==='cards')cards(api);else vip(api);return;}
    $('shop-section-note').textContent=section==='goods'?'道具不限購；建設、行軍與科技研究加速符可減少對應任務剩餘時間。':section==='fragments'?'每筆 10 碎片；未招募武將集滿 30 碎片可解鎖。每次刷新重置庫存。':'每件武器限購一次，刷新更換套裝武器與專武商品。';
    const order={constructionSpeed:0,marchSpeed:1,researchSpeed:2,palaceSpeed:3};const items=section==='goods'?state.goods.slice().sort((a,b)=>(order[a.kind]??3)-(order[b.kind]??3)||(a.minutes??0)-(b.minutes??0)):state[section];
    $('shop-grid').replaceChildren(...items.map(item=>{
      const card=make('article','shop-item '+(item.quality??'goods')+(item.exclusiveFor?' gear-exclusive-item':''));card.dataset.item=item.id;
      if(section==='fragments'){
        const hero=model.cards.find(c=>c.id===item.id),portrait=make('div','general-portrait shop-portrait');model.decoratePortrait(portrait,hero);card.append(portrait);
      }else{const glyph=make('div','shop-glyph',section==='weapons'?'劍':(item.id==='accelerator'||item.kind)?'速':item.id==='luck'?'運':'盾');card.append(glyph);}
      card.append(make('h4','',item.name));
      if(section==='goods'){
        const count=item.id==='accelerator'?state.accelerators:(state.speedStocks?.[item.id]??state[item.id]??forge?.scrolls?.[item.id]??0);
        card.append(make('p','',item.description),make('small','', '持有 '+count));
        if(item.id==='accelerator'){const use=make('button','city-action','使用加速符');use.type='button';use.disabled=!count;use.addEventListener('click',()=>{const r=api.useAccelerator();if(r)$('shop-notice').textContent='已取得糧草 '+r.grain+'、銀兩 '+r.silver+'、兵書 '+r.manuals;});card.append(use);}
        if(item.kind){const link=make('a','library-link',item.kind==='constructionSpeed'?'前往城池使用 →':item.kind==='researchSpeed'?'前往科技研究 →':item.kind==='palaceSpeed'?'前往皇宮使用 →':'前往天下使用 →');link.href=item.kind==='constructionSpeed'?'#city':item.kind==='researchSpeed'?'#research':item.kind==='palaceSpeed'?'#palace':'#world';card.append(link);}
      }else if(section==='fragments')card.append(make('p','',item.owned?'已招募 · 持有 '+item.fragments+' 碎片':'解鎖進度 '+item.fragments+' / 30'),make('small','','碎片 ×'+item.amount));
      else card.append(make('p','',model.tiers[item.quality].name+(item.exclusiveFor?'專武 · '+model.cards.find(c=>c.id===item.exclusiveFor).name:'武器')),make('small','',item.exclusiveFor?'專屬技能：'+model.exclusiveSkill(item.exclusiveFor).name:(window.SangoGear?.sets[item.setId]?.name??'套裝')+'套裝 · +0 一星'));
      const buy=make('button','city-primary',item.sold?'已售完':'購買 ◆ '+item.price);buy.type='button';buy.disabled=item.sold||state.diamonds<item.price;
      buy.addEventListener('click',()=>{if(api.shopBuy(section,item.id))$('shop-notice').textContent='已購買 '+item.name;else $('shop-notice').textContent='購買失敗，請確認鑽石及商品庫存。';});card.append(buy);return card;
    }));
  }
  for(const id of Object.keys(names))$('shop-tab-'+id).addEventListener('click',()=>{section=id;$('shop-notice').textContent='';render();});
  $('shop-refresh').addEventListener('click',()=>{if(window.sangoGenerals.shopRefresh(section))$('shop-notice').textContent='商品已刷新。';});
  window.sangoShopView={render};let lastDay='';window.setInterval?.(()=>{if(!$('shop-view').hidden&&section==='cards'){const d=new Date(Date.now()+28800000).toISOString().slice(0,10);if(d!==lastDay){lastDay=d;render();}}},1000);render();
})();
