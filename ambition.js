(()=>{
  'use strict';
  const m=window.SangoAmbition,by=id=>document.getElementById(id),panel=by('ambition');
  const one=sel=>panel.querySelector(sel);
  const pic=i=>`<img src="art/${m.portraits[i]}.png" alt="">`;
  const btn=(id,text,cls='')=>`<button type="button" data-do="${id}" class="${cls}">${text}</button>`;
  let request,key,resolveRuler,hero,revision,raw,busy=false,selected=0;
  const storage=()=>request?'帳號存檔':'此瀏覽器存檔';
  function page(title,content,back='menu'){
    panel.innerHTML=`<div class="az-wrap"><header>${btn(back,back==='logout'?'切換伺服器':'‹ 篇章')}<b>${title}</b><small>${storage()}</small></header>
      <div role="alert"></div>${content}</div>`;
    panel.scrollTop=0;
  }
  function alertText(t){one('[role=alert]').textContent=t;one('[role=alert]').scrollIntoView({block:'nearest'});}
  function menu(){
    page('帝御天下',`<section class="az-intro"><p></p><h1>選擇篇章</h1>
      <div class="az-modes">
      ${btn('ruler','<small>御群臣，定天下</small><strong>君臨篇</strong><span>經營城池　統率三軍</span><b>進入王朝　›</b>')}
      ${btn('hero','<small>起於微末，名震九州</small><strong>立志篇</strong><span>修習技藝　遊歷市井</span><b>踏入江湖　›</b>')}
      </div><p>兩篇進度各自保存，可隨時切換。</p></section>`,'logout');
    one('.az-intro p').textContent=by('session-info').textContent;
    if(!panel.open)panel.showModal();
  }
  async function load(){
    if(request){
      const row=await request('load');
      revision=row.revision;hero=row.data;
    }else{
      raw=localStorage.getItem(key);
      hero=raw===null?null:JSON.parse(raw);
      if(raw!==null&&!hero)throw Error();
    }
    if(hero===null){creator();return;}
    if(!m.valid(hero))throw Error();
    selected=0;town();
  }
  async function save(next){
    if(!m.valid(next))throw Error();
    if(request){
      revision=(await request('save',{revision,data:next})).revision;
    }else{
      if(localStorage.getItem(key)!==raw)throw Error('409');
      const json=JSON.stringify(next);
      localStorage.setItem(key,json);raw=json;
    }
    hero=next;
  }
  async function run(fn){
    if(busy)return;
    busy=true;panel.setAttribute('aria-busy','true');
    try{await fn();}
    catch(e){alertText(e.message==='409'?'其他視窗或裝置已有更新。請回篇章重進立志篇。':'無法確認存檔，請檢查連線或儲存空間，回篇章重進後核對進度。');}
    finally{busy=false;panel.removeAttribute('aria-busy');}
  }
  function creator(){
    const points=[2,2,2,2,2];
    let face=0;
    const select=(id,label,list)=>`<label>${label}<select name="${id}">${list.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select></label>`;
    page('立志篇 · 建立人物',`<form class="az-create">
    <div class="az-face"><div></div><nav>${btn('prev','‹ 上一幅')}<b></b>${btn('next','下一幅 ›')}</nav></div>
    <section><h2>初入亂世</h2>
    <div class="az-fields"><label>姓名<input name="heroName" required maxlength="8" placeholder="請輸入姓名"></label>
    <label>字<input name="styleName" maxlength="6" placeholder="選填"></label>
    ${select('origin','籍貫',m.origins)}${select('home','出身',m.homes)}</div>
    <p class="az-bonus"></p><nav><b>五項稟賦</b><span id="az-left"></span>${btn('reset','重配')}</nav>
    <p>預設平均分配 10 點，可先減再加或重配。</p>
    ${m.stats.map((v,i)=>`<div class="az-line">${v}<meter min="0" max="100"></meter><b></b>${btn('minus'+i,'−')}&nbsp;${btn('plus'+i,'＋')}</div>`).join('')}
    <p>每服一名角色，啟程後姓名與外貌固定。</p><button class="az-main" type="submit">啟程</button></section></form>`);
    const form=one('form'),home=form.elements.home;
    function portrait(){
      one('.az-face div').innerHTML=pic(face);
      one('.az-face b').textContent=(face<3?'男':'女')+' · '+(face+1)+'/6';
    }
    function refresh(){
      const left=10-points.reduce((a,b)=>a+b,0);
      const attrs=m.attributes(+home.value,points);
      one('.az-bonus').textContent=['武力 +8　統率 +4','智力 +8　政治 +4','魅力 +8　政治 +4'][home.value];
      by('az-left').textContent='剩餘 '+left+' 點';
      panel.querySelectorAll('.az-line').forEach((row,i)=>{
        row.querySelector('meter').value=attrs[i];
        row.querySelector('b').textContent=attrs[i];
        row.querySelector('button').disabled=!points[i];
        row.lastElementChild.disabled=!left;
      });
      one('.az-main').disabled=!!left;
    }
    home.onchange=refresh;
    form.onclick=e=>{
      const id=e.target.closest('button')?.dataset.do;
      if(!id||busy)return;
      if(id==='prev'||id==='next'){face=(face+(id==='prev'?5:1))%6;portrait();return;}
      if(id==='reset')points.fill(0);
      else points[Number(id.slice(-1))]+=id.startsWith('plus')?1:-1;
      refresh();
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const f=form.elements;
      let next;
      try{next=m.create({name:f.heroName.value,style:f.styleName.value,home:+home.value,origin:+f.origin.value,face,points});}
      catch(err){alertText(err.message);return;}
      run(async()=>{await save(next);selected=0;town();});
    };
    portrait();refresh();
  }
  function town(){
    const s=hero;
    page('立志篇 · '+m.origins[s.origin],`<div class="az-town">
      <section class="az-person">${pic(s.face)}<div><h2>${s.name} ${s.style?'字 '+s.style:''}</h2>
      <p>${s.face<3?'男':'女'} · ${m.homes[s.home]}出身 · 在野</p>
      <b>體力 ${s.energy}/100　銅錢 ${s.money}</b></div></section>
      <div class="az-stats">${m.stats.map((name,i)=>`<div>${name}<b>${s.values[i]}</b></div>`).join('')}</div>
      <nav><b>${m.date(s.day)} · ${m.periods[s.period]}</b>${btn('rest','歇至明晨')}</nav>
      <div class="az-map">${m.sites.map((site,i)=>`<button data-do="site${i}" style="left:${site.x}%;top:${site.y}%">${site.name}</button>`).join('')}</div>
      <section class="az-action"></section>
      <p role="status"></p><details><summary>行旅手記 · 最近五次</summary></details></div>`);
    one('[role=status]').textContent=s.log[0]||'點選城中地點探索。每日可行動四次，歇至明晨回滿體力。';
    for(const line of s.log){
      const p=document.createElement('p');p.textContent=line;one('details').append(p);
    }
    choose(selected);
  }
  function choose(i){
    selected=i;
    const site=m.sites[i],effect=m.effect(hero,i);
    panel.querySelectorAll('.az-map button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    one('.az-action').innerHTML=`<div><b>${site.name}　·　剩 ${4-hero.period} 次行動</b>
      <p>${site.story}</p><span>${effect.reason||effect.label}</span></div>${btn('act',site.act,'az-main')}`;
    one('[data-do=act]').disabled=!!effect.reason;
  }
  panel.oncancel=e=>e.preventDefault();
  panel.onclick=e=>{
    const id=e.target.closest('button')?.dataset.do;
    if(!id||busy)return;
    if(id==='menu')menu();
    if(id==='logout')by('logout').click();
    if(id==='ruler'){panel.close();resolveRuler?.();resolveRuler=null;}
    if(id==='hero')run(load);
    if(id.startsWith('site'))choose(+id.slice(4));
    if(id==='rest'||id==='act')run(async()=>{
      await save(m.act(hero,id==='rest'?'rest':selected));town();
    });
  };
  by('switch-story').onclick=menu;
  window.SangoAmbitionUI={enter(api){
    key='sango.ambition.v1'+window.sangoSaveSuffix;request=api;
    return new Promise(resolve=>{resolveRuler=resolve;menu();});
  }};
})();
