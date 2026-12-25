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
  function town(keepPosition=false){
    const scroll=panel.scrollTop;
    const s=hero;
    page('立志篇 · '+m.origins[s.origin],`<div class="az-town">
      <section class="az-person">${pic(s.face)}<div><h2>${s.name} ${s.style?'字 '+s.style:''}</h2>
      <p>${s.face<3?'男':'女'} · ${m.homes[s.home]}出身 · 在野</p>
      <b>體力 ${s.energy}/100　銅錢 ${s.money}</b></div></section>
      <div class="az-stats">${m.stats.map((name,i)=>`<div>${name}<b>${s.values[i]}</b></div>`).join('')}</div>
      <nav><b>${m.date(s.day)} · ${m.periods[s.period]}</b>${btn('rest','歇至明晨')}</nav>
      <div class="az-map">${m.sites.map((site,i)=>`<button data-do="site${i}" style="left:${site.x}%;top:${site.y}%">${site.name}</button>`).join('')}</div>
      <p role="status"></p><section class="az-action"></section>
      <details><summary>行旅手記 · 最近五次</summary></details></div>`);
    one('[role=status]').textContent=s.log[0]||'每日可行動四次。同一門技藝自修三次，升到 1 級就能接市集新差事。';
    for(const line of s.log){
      const p=document.createElement('p');p.textContent=line;one('details').append(p);
    }
    choose(selected);
    if(keepPosition)panel.scrollTop=scroll;
  }
  const scenes={
    0:['dojo','校場試招','槍術','騎射'],
    1:['academy','先生策問','兵法','政略'],
    4:['inn','圍爐夜話',...m.guests.map(g=>g.name)]
  };
  let topic=0;
  function scene(result=false){
    const [image,title,...tabs]=scenes[selected];
    const choice=topic*2,e=m.effect(hero,selected,choice);
    const q=m.challenge(hero,selected,choice);
    const prompt=result?hero.log[0]:q.prompt;
    const controls=result?btn('again',hero.period===4?'歇息至明晨':'繼續','az-main'):
      e.reason?'':selected===0?
      '<div class="az-track"><i></i></div>'+btn('strike',topic?'放箭':'出槍','az-main'):
      q.answers.map((a,j)=>btn('answer'+j,a)).join('');
    const bonus=e.points<8?'，成功再加 1 點'+(selected===4?'好感':'熟練'):'';
    one('.az-scene').innerHTML=`
      <div class="az-art"><img src="art/ambition-${image}.png" alt="${m.sites[selected].name}"><strong>${title}</strong>
        <nav>${tabs.map((name,j)=>btn('topic'+j,name,j===topic?'az-main':'')).join('')}</nav>
      </div>
      <div class="az-conversation"><b>${e.title} · ${result?'行動結果':e.badge+' '+e.points+'/9'}</b>
        <p role="status"></p><div class="az-replies">${controls}</div>
        ${result||e.reason?'':'<small>消耗 1 次行動 · '+e.label+bonus+'</small>'}
      </div>`;
    one('.az-conversation p').textContent=result?prompt:e.reason||prompt;
  }
  function choose(i){
    if(i!==selected)topic=0;
    selected=i;
    const site=m.sites[i],list=m.options(hero,i);
    panel.querySelectorAll('.az-map button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    const hint=['每 3 點熟練升一級，滿級為 3 級。','每 3 點熟練升一級，滿級為 3 級。','','',
      '每 3 點好感提升一階，從相熟到好友、知己。','工錢已計入技藝和劉備的引薦加成。',''][i];
    const groups=new Map();
    list.forEach((option,j)=>{
      if(!groups.has(option.title))groups.set(option.title,[]);
      groups.get(option.title).push([j,m.effect(hero,i,j)]);
    });
    const cards=Array.from(groups.values(),rows=>{
      const a=rows[0][1],guest=m.guests[a.bond];
      const portrait=guest?`<i style="background-position:${guest.slot%5*25}% ${Math.floor(guest.slot/5)*100}%"></i>`:'';
      const meter=a.points===undefined?'':`<span>${a.badge} · ${a.points}/9</span>
        <progress value="${a.points}" max="9"></progress>`;
      const actions=rows.map(([j,e])=>`<button data-do="act${j}" ${e.reason?'disabled':''}>
        <b>${e.name}</b><small>${e.reason||e.label.split(' · ').map(part=>'<span>'+part+'</span>').join(' ')}</small></button>`).join('');
      return `<article>${portrait}<b>${a.title}</b> ${meter}<p>${a.detail}</p>
        ${guest?'<blockquote>'+a.text+'</blockquote>':''}<div>${actions}</div></article>`;
    });
    one('.az-action').innerHTML=`<div class="az-tools"><div><b>${site.name} · 剩 ${4-hero.period} 次</b>
      <p>體力 ${hero.energy}　銅錢 ${hero.money}</p></div>
      ${btn('map','地圖')}${btn('sleep','歇息至明晨',hero.period===4?'az-main':'')}</div>
      ${scenes[i]?'<div class="az-scene"></div><div><b>快速行動</b></div>':''}
      ${hint?'<div>'+hint+'</div>':''}${cards.join('')}`;
    if(scenes[i]){
      if(topic>=scenes[i].length-2)topic=0;
      scene();
    }
  }
  panel.oncancel=e=>e.preventDefault();
  panel.onclick=e=>{
    const id=e.target.closest('button')?.dataset.do;
    if(!id||busy)return;
    if(id==='menu')menu();
    if(id==='logout')by('logout').click();
    if(id==='ruler'){panel.close();resolveRuler?.();resolveRuler=null;}
    if(id==='hero')run(load);
    if(id.startsWith('site')){
      choose(+id.slice(4));
      one(scenes[selected]?'.az-action':'.az-action article').scrollIntoView({block:scenes[selected]?'start':'nearest'});
    }
    if(id.startsWith('topic')){topic=+id.slice(5);scene();}
    if(id==='again'&&hero.period<4)scene();
    if(id==='strike'||id.startsWith('answer')){
      let answer;
      if(id==='strike'){
        const bar=one('.az-track').getBoundingClientRect(),pin=one('.az-track i').getBoundingClientRect();
        answer=Math.round(100*(pin.left+pin.width/2-bar.left)/bar.width);
      }else answer=+id.slice(6);
      run(async()=>{
        await save(m.act(hero,selected,topic*2,answer));
        town(true);scene(true);
        one('.az-conversation').scrollIntoView({block:'nearest'});
      });
    }
    if(id==='map')one('.az-map').scrollIntoView({block:'center'});
    const rest=id==='rest'||id==='sleep'||(id==='again'&&hero.period===4);
    if(rest||id.startsWith('act'))run(async()=>{
      await save(rest?m.act(hero,'rest'):m.act(hero,selected,+id.slice(3)));
      town(!rest);
      if(!rest)one('[role=status]').scrollIntoView({block:'nearest'});
    });
  };
  by('switch-story').onclick=menu;
  window.SangoAmbitionUI={enter(api){
    key='sango.ambition.v1'+window.sangoSaveSuffix;request=api;
    return new Promise(resolve=>{resolveRuler=resolve;menu();});
  }};
})();
