(()=>{
  'use strict';
  const m=window.SangoAmbition,by=id=>document.getElementById(id),panel=by('ambition');
  const one=sel=>panel.querySelector(sel);
  const path=window.SangoPath;
  const service=window.SangoService;
  const family=window.SangoFamily;
  const pic=i=>`<img src="art/${m.portraits[i]}.png" alt="">`;
  const btn=(id,text,cls='')=>`<button type="button" data-do="${id}" class="${cls}">${text}</button>`;
  let request,key,resolveRuler,hero,revision,raw,busy=false,selected=0;
  const storage=()=>request?'帳號存檔':'此瀏覽器存檔';
  function page(title,content,back='menu'){
    panel.innerHTML=`<div class="az-wrap"><header>${btn(back,back==='logout'?'切換伺服器':back==='town'?'‹ 城鎮':'‹ 篇章')}<b>${title}</b><small>${storage()}</small></header>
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
    if(hero.path?.duel){battle();return;}
    const scroll=panel.scrollTop;
    const s=hero;
    page('立志篇 · '+m.origins[s.origin],`<div class="az-town">
      <section class="az-person">${pic(s.face)}<div><h2>${s.name} ${s.style?'字 '+s.style:''}</h2>
      <p>${s.face<3?'男':'女'} · ${m.homes[s.home]}出身 · ${s.service?service.lords[s.service.lord].name+'軍 '+service.rank(s.service).name:'在野'}</p>
      <b>體力 ${s.energy}/100　銅錢 ${s.money}</b></div></section>
      <div class="az-stats">${m.stats.map((name,i)=>`<div>${name}<b>${s.values[i]}</b></div>`).join('')}</div>
      <div class="az-pathbar"><nav><b>${titleOf()} · 名聲 ${path.read(s).fame}</b>${btn('family','姻緣家宅')}</nav>
        <nav>${btn('learn','拜師技能')}${btn('friends','武將關係')}${btn('arena','單挑','az-main')}</nav></div>
      ${serviceBar()}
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
  function familyPage(focus=''){
    const f=family.read(hero),partner=f.partner;
    const button=(kind,i,label,choice='',disabled=false)=>`<button type="button" data-do="kin-${kind}-${i}-${choice}" ${disabled?'disabled':''}>${label}</button>`;
    const relations=family.people.map((p,i)=>{
      if(partner!==null&&i!==partner)return '';
      const love=f.love[i],who=family.name(f,i);
      const {art,slot}=family.portrait(f,i);
      const image=art?`<img src="art/${art}.png" alt="">`:`<div class="az-head" style="background-image:url(art/generals-purple.png);background-position:${slot%5*25}% ${slot>=5?100:0}%"></div>`;
      return `<article id="kin-person-${i}">${image}<h2>${who}</h2>
        <b>${p.job} · ${f.married?'伴侶':partner!==null?'已定情':love?'相識':'初見'}</b>
        <p>情意 ${love}/12 · 家學天賦 ${m.stats[p.stat]} +4</p>
        <progress max="12" value="${love}"></progress>
        <p>「${f.married?p.vow:p.story}」</p>
        ${love<12?'<nav>'+family.dates.map((v,j)=>button('date',i,v,j)).join('')+'</nav>':''}
        ${f.married?'':partner===null?button('promise',i,love<4?'情意 4 可定情':'表明心意', '',love<4):
          button('wed',i,love<8?'情意 8 可成婚':'成婚 · 40 錢','',love<8)+button('part',i,'解除婚約')}
        </article>`;
    }).join('');
    const children=f.children.map((c,i)=>{
      const years=family.age(hero,c),stage=c.lessons.length;
      const heir=family.preview(hero,i);
      const teach=stage<3&&years>=(stage+1)*6;
      const stats=heir.values.map((v,j)=>m.stats[j]+' '+v).join('　');
      return `<article id="kin-child-${i}">
        ${years>=18?pic(c.face):''}<h2>${c.name}</h2>
        <b>${c.face<3?'兒子':'女兒'} · ${years} 歲 · 家學 ${stage}/3</b>
        <p>${c.lessons.map(j=>family.courses[j]).join('、')||'尚未啟蒙'}</p>
        <p>接棒時的屬性</p><p>${stats}</p>
        ${teach?`<label>家學方向<select id="course-${i}">${family.courses.map((v,k)=>`<option value="${k}">${v} · ${m.stats[k]} +4</option>`).join('')}</select></label>
          ${button('study',i,'親授家學 · 體力 −15')}`:''}
        ${years<18?button('years',i,'快轉至 '+(Math.floor(years/6)+1)*6+' 歲'):''}
        ${stage===3?`<p>可承接 ${heir.money} 錢、名聲 ${heir.fame}、技藝熟練度各半。</p>${button('inherit',i,'預覽家主交接')}`:''}</article>`;
    }).join('');
    const childForm=f.married&&f.children.length<2?`<article id="kin-new"><h2>添丁入譜</h2>
      ${f.love[partner]<10?'<p>與伴侶相處，情意達 10 即可迎接子女。</p>':`
      <label>子女姓名<input id="kin-name" maxlength="8" placeholder="含姓氏，最多八個字"></label>
      <label>成年造型<select id="kin-face">${['兒子 · 武者','兒子 · 文士','兒子 · 公子','女兒 · 武者','女兒 · 文士','女兒 · 名門'].map((v,j)=>`<option value="${j}">${v}</option>`).join('')}</select></label>
      ${button('child',0,'迎接子女 · 20 錢')}`}</article>`:'';
    const history=f.history.map((h,j)=>`<p>第 ${f.generation-j-1} 代 · ${h.name} 與 ${h.spouse} · 名聲 ${h.fame}<br>子女　${h.kids.join('、')}<br>${m.date(h.day)} 交棒</p>`).join('');
    page('姻緣家宅','<section class="az-path az-home">'+`
      <div class="az-hall"><h2>${hero.name} · 第 ${f.generation} 代</h2><b>${stamp()}</b></div>
      <nav><b>體力 ${hero.energy} · ${hero.money} 錢 · 剩 ${4-hero.period} 次</b>${btn('kin-rest','歇息')}</nav>
      <p role="status"></p>
      ${history?`<details><summary>家譜 · 近期先輩</summary>${history}${hero.retired?button('restore',0,'回到上一代交棒前'):''}</details>`:''}
      <p>相約、定情、成婚與添丁各用一次行動、10 體力。依對方心意邀約可多得 1 點情意。</p>
      <div class="az-cards">${relations}</div>
      ${f.married?`<h2>膝下子女 · ${f.children.length}/2</h2><p>滿 6、12、18 歲各開放一次家學，可補課。成年並修完三課後可交棒。</p>
        <div class="az-cards">${children}${childForm}</div>`:''}
      <nav>${btn('town','返回城鎮')}${btn('kin-rest','歇至明晨')}</nav></section>`,'town');
    one('.az-home [role=status]').textContent=hero.log[0]||'庭前花正開，與有緣人相約出遊吧。';
    if(focus&&one(focus)){
      const card=one(focus);
      if(card.getBoundingClientRect().bottom>panel.clientHeight){
        const note=one('.az-home [role=status]').cloneNode(true);
        card.append(note);card.scrollIntoView({block:'nearest'});
      }
    }
  }
  function familyClick(id){
    const [,kind,index,option]=id.split('-');
    const f=family.read(hero);
    let i=+index,choice=+option,focus='';
    if(kind==='child'){
      i=+by('kin-face').value;choice=by('kin-name').value.trim();
      focus='#kin-child-'+f.children.length;
    }
    if(kind==='study')choice=+by('course-'+i).value;
    if(kind==='years'||kind==='study')focus='#kin-child-'+i;
    if(kind==='date'||kind==='promise'||kind==='wed')focus='#kin-person-'+i;
    if(kind==='years'){
      const child=f.children[i],target=child.born+2160*(Math.floor(family.age(hero,child)/6)+1);
      if(!confirm('全家將快轉至'+m.date(target)+'清晨。保留軍令進度，不會補發俸祿。確定推進遊戲日期？'))return;
    }
    if(kind==='wed'&&!confirm('與'+family.name(f,i)+'成婚，花費 40 銅錢。本代婚後無法更換伴侶。確定成婚？'))return;
    if(kind==='part'&&!confirm('解除婚約後，雙方情意降至 2。確定解除？'))return;
    if(kind==='inherit'){
      const heir=family.preview(hero,i);
      if(!confirm('由'+heir.name+'接任家主，承接 '+heir.money+' 錢、名聲 '+heir.fame+'。\n'+m.lessons.map((x,k)=>x.name+' '+heir.skills[k]+'/9').join('　')+
        '\n原有官職、軍令、師徒、武將關係及戰績不繼承。只保留這次交棒前的存檔，會取代更早的備份。確定交棒？'))return;
    }
    if(kind==='restore'&&!confirm('將以交棒前的存檔覆蓋本代所有新進度，無法復原。確定回到上一代？'))return;
    let next;
    try{next=kind==='rest'?m.act(hero,'rest'):family.act(hero,kind,i,choice,stamp());}
    catch(err){alertText(err.message);return;}
    run(async()=>{await save(next);familyPage(focus);});
  }
  function serviceBar(){
    const c=hero.service,goal=service.goal(c);
    const task=!c?'出仕 · 投靠勢力':c.step===2?'任務完成 · 回報主公':c.reported===hero.day?'主公府 · 今日已回報':
      c.order===null?'主公府 · 領取軍令':service.stepNames[goal]+' · '+(c.step+1)+'/2';
    if(goal===undefined)return `<nav class="az-duty">${btn('office',task,c?.step===2?'az-main':'')}</nav>`;
    return `<nav class="az-duty">${btn('office','主公府')}${btn('duty',task,'az-main')}</nav>`;
  }
  function dutyEstimate(order,step){
    const remaining=order.steps.slice(step);
    if(!remaining.length)return '軍令已完成，回報不消耗行動。';
    const cost=remaining.reduce((sum,id)=>sum+(id===7?25:Math.min(...m.options(hero,id).map(o=>o.cost))),0);
    const more=cost>hero.energy||remaining.length>4-hero.period;
    return '至少 '+remaining.length+' 次行動、'+cost+' 體力'+(more?'，可歇息後繼續。':'。');
  }
  function lordPic(t){
    return `<div class="az-head" style="background-image:url(art/generals-${t.slot===0?'atlas':'gold'}.png);background-position:${t.slot%5*25}% ${Math.floor(t.slot%10/5)*100}%"></div>`;
  }
  function office(){
    const c=hero.service;
    let body='';
    if(!c){
      body=`<div class="az-cards">${service.lords.map((t,i)=>{
        const reason=service.requirement(hero,i);
        return `<article>${lordPic(t)}<h2>${t.name} · ${t.seat}</h2><p>「${t.motto}」</p>
          <b>${t.perk}</b><p>優先軍令 · ${service.orders[t.special].name}</p>
          <button class="az-main" data-do="gov-join-${i}" ${reason?'disabled':''}>${reason||'投效'+t.name}</button></article>`;
      }).join('')}</div><p>一次效力一位主公。投效後從軍吏做起，仍可自由探索城鎮。</p>`;
    }else{
      const lord=service.lords[c.lord],rank=service.rank(c),next=service.ranks.find(r=>r.merit>c.merit);
      body=`<div class="az-cards"><article>${lordPic(lord)}<h2>${lord.name}軍 · ${rank.name}</h2>
        <p>功勳 ${c.merit} · ${next?'再得 '+(next.merit-c.merit)+' 升任'+next.name:'官至大將軍'}</p>
        <b>俸祿 ${rank.pay} 錢 · 回報 ${c.days}/3</b><p>${lord.perk}</p></article></div>
        <details><summary>官階與俸祿</summary>${service.ranks.map(r=>`<p>${r.name} · 功勳 ${r.merit} · 俸祿 ${r.pay} 錢</p>`).join('')}</details>
        <p>每日可回報一令，未完成可跨日。每回報三次，按當時官階另發俸祿。</p>
        <b>今日剩 ${4-hero.period} 次行動 · 體力 ${hero.energy}</b>`;
      if(c.reported===hero.day)body+='<p>今日已回報，明晨再來領命。</p>';
      else body+=`<div class="az-cards">${service.orders.map((order,i)=>{
        if(c.order!==null&&c.order!==i)return '';
        const r=service.reward(hero,i);
        const steps=order.steps.map((step,j)=>(j<c.step?'✓ ':'')+service.stepNames[step]).join(' → ');
        const button=c.order===null?btn('gov-take-'+i,'領命','az-main'):
          c.step===2?btn('gov-report','回報領賞','az-main'):btn('duty','前往'+service.stepNames[service.goal(c)],'az-main');
        return `<article><h2>${order.name}</h2>${lord.special===i?'<b>優先軍令 · 已加 3 功勳</b>':''}
          <p>${order.story}</p><b>${steps}</b><p>${dutyEstimate(order,c.step)}</p><p>功勳 +${r.merit} · 名聲 +${r.fame} · 銅錢 +${r.money}</p>
          <p>${m.lessons[order.skill].name}每級多得 5 錢，已計入。</p>${button}</article>`;
      }).join('')}</div>`;
      body+=`<nav>${btn('sleep','歇息至明晨')}${c.reported!==hero.day?btn('gov-leave','辭官'):''}</nav>`;
    }
    page(c?'主公府':'選擇主公',`<section class="az-path az-office">
      <div class="az-hall"><h2>${c?service.lords[c.lord].seat+' · 主公府':'良禽擇木'}</h2>
      <b>${stamp()} · 名聲 ${path.read(hero).fame}</b></div>
      <p role="status"></p>${body}</section>`,'town');
    one('.az-office [role=status]').textContent=hero.log[0]||'可憑名聲、所學技藝或酒館交情出仕。';
  }
  const titleOf=()=>path.titles.filter(([f])=>f<=path.read(hero).fame).at(-1)[1];
  const stamp=()=>m.date(hero.day)+' '+m.periods[hero.period];
  const avatar=t=>`<div class="az-head" style="background-position:${t.slot%5*25}% ${Math.floor(t.slot/5)*100}%"></div>`;
  const pathTabs={learn:'拜師技能',friends:'武將關係',arena:'單挑'};
  function pathPage(tab){
    const p=path.read(hero),next=path.titles.find(([f])=>f>p.fame);
    const kind=tab==='arena'?'duel':tab==='learn'?'teach':'oath';
    const hints={
      learn:'可向多位名師學藝。到酒館交友、武館或書院修練，每次請益提升一級，三級出師。絕技每場各限一次。',
      friends:'酒館對談、設宴或切磋獲勝可增加好感。成為知己後可結義，獲得永久助益。',
      arena:'每場消耗 1 次行動與 25 體力。首勝每人另加 5 名聲，十回合後以剩餘氣血比例決勝，平手算負。'
    };
    let cards=(tab==='arena'?path.rivals:path.teachers).map((t,i)=>{
      const q=path.quote(hero,kind,i),bond=hero.bonds?.[i]??0,level=p.levels[i];
      const rel=bond?m.relations[m.rank(bond)]:'未相識';
      const state=level===3?'已出師':level?'師徒':'尚未拜師';
      let detail;
      if(kind==='duel'){
        detail=`${t.style} · 氣血 ${t.hp} · ${p.wins[i]} 勝<p>偏好${path.moves[t.fav]} · 勝利名聲 +${t.reward+(p.wins[i]?0:5)+(p.oaths[2]?5:0)}</p>`;
      }else if(kind==='teach'){
        detail=`${t.art} · ${level?level+' 級':'未習得'}<p>${t.tip}</p>
          <p>${state} · 好感 ${bond}/9 · ${t.skills.map(j=>m.lessons[j].name+m.rank(hero.skills?.[j]??0)+'級').join('、')}</p>`;
      }else{
        detail=`${rel} · 好感 ${bond}/9 · ${state}
          <progress value="${bond}" max="9"></progress><p>${m.guests[i].perk} ${m.rank(bond)*(i===2?4:3)} ${i===2?'錢':'點'}</p>
          <p>${p.oaths[i]?'已結義':'結義後'} · ${t.oath}</p>`;
      }
      return `<article>${avatar(t)}<h2>${t.name}</h2>${detail}
        <button type="button" class="az-main" data-do="path-${kind}-${i}" ${q.reason?'disabled':''}>
        ${q.reason||q.label+' · 體力 −'+q.energy}</button></article>`;
    }).join('');
    if(tab==='friends')path.rivals.forEach((r,i)=>{
      if(!r.perk)return;
      const wins=p.wins[i];
      cards+=`<article>${avatar(r)}<h2>${r.name}</h2>${wins>=3?'武友':wins?'相識':'未交手'} · ${wins} 勝
        <p>${wins>=3?'已獲得':'切磋取勝三次後獲得'} · ${r.perk}</p></article>`;
    });
    page('立志篇 · '+pathTabs[tab],`<section class="az-path">
      <b>${titleOf()} · 名聲 ${p.fame}</b>　${p.wins.reduce((a,b)=>a+b,0)} 勝 ${p.losses} 敗
      <p>${next?'再得 '+(next[0]-p.fame)+' 名聲可晉升「'+next[1]+'」':'已達最高聲望'} · 體力 ${hero.energy} · 剩 ${4-hero.period} 次</p>
      <nav>${Object.entries(pathTabs).map(([k,v])=>btn(k,v,k===tab?'az-main':'')).join('')}</nav>
      ${hero.period===4||hero.energy<10?btn('sleep','歇息至明晨','az-main'):''}
      <p role="status"></p><p>${hints[tab]}</p>
      ${tab==='arena'&&hero.service?.step===2?serviceBar():''}
      <div class="az-cards">${cards}</div>
      <nav>${btn('town','返回城鎮')}${hero.period<4&&hero.energy>=10?btn('sleep','歇息至明晨'):''}</nav></section>`,'town');
    one('.az-path [role=status]').textContent=hero.log[0]||'先到酒館結交武將，或找張飛切磋。';
  }
  function battle(){
    const p=hero.path,d=p.duel,t=path.rivals[d.foe];
    const side=(pic,name,hp,max)=>`<div>${pic}<b>${name}</b><progress value="${hp}" max="${max}"></progress>${hp} / ${max}</div>`;
    const reveal=p.oaths[1]||d.round%2===0;
    page('校場 · 第 '+(d.round+1)+' 回合',`<section class="az-path az-fight">
      <div class="az-versus">${side(pic(hero.face),hero.name,d.hp,path.maxHp(p))}<strong>對</strong>${side(avatar(t),t.name,d.enemy,t.hp)}</div>
      <p role="status"></p><h2>${t.name} · ${reveal?'準備'+path.moves[d.intent]:'招式未明'}</h2>
      <p>${reveal?'看準時機，選擇克制對手的招式。':'對手偏好'+path.moves[t.fav]+'，也可用絕技應對。'}</p>
      <nav>${path.moves.map((name,i)=>btn('move'+i,name+'<small>剋'+path.moves[(i+1)%3]+'</small>')).join('')}</nav>
      ${path.teachers.map((t,i)=>p.levels[i]?`<button class="az-main" data-do="move${i+3}" ${d.used[i]?'disabled':''}>${t.art} · ${p.levels[i]} 級<small>${d.used[i]?'已施放':t.tip}</small></button>`:'').join('')}
      <p>每招自動保存。十回合後氣血比例較高者勝。</p>
      ${btn('yield','認輸')}</section>`);
    one('.az-fight [role=status]').textContent=d.last;
  }
  panel.oncancel=e=>e.preventDefault();
  panel.onclick=e=>{
    const id=e.target.closest('button')?.dataset.do;
    if(!id||busy)return;
    if(id==='family')familyPage();
    if(id.startsWith('kin-'))familyClick(id);
    if(id==='town')town();
    if(id==='office')office();
    if(id==='duty'){
      const goal=service.goal(hero.service);
      if(goal===7)pathPage('arena');
      else if(goal!==undefined){
        town();choose(goal);
        one('.az-action').scrollIntoView({block:'start'});
      }
    }
    if(id.startsWith('gov-')){
      const [,kind,index]=id.split('-');
      if(kind==='leave'&&!confirm('辭官將清除本勢力的官階、功勳、俸祿進度與任務。保留名聲、技藝與交情。確定辭官？'))return;
      if(kind==='join'&&!confirm('確定投效'+service.lords[index].name+'？改投其他主公需要先辭官，官階與功勳會重算。'))return;
      run(async()=>{
        await save(service.action(hero,kind,+index,stamp()));
        office();
      });
    }
    if(Object.hasOwn(pathTabs,id))pathPage(id);
    if(id.startsWith('path-'))run(async()=>{
      const [,kind,index]=id.split('-');
      await save(path.begin(hero,kind,+index,stamp()));
      if(hero.path.duel)battle();
      else pathPage(kind==='teach'?'learn':'friends');
    });
    if(id.startsWith('move')||id==='yield'){
      if(id==='yield'&&!confirm('認輸會記為一敗，確定結束切磋？'))return;
      run(async()=>{
        const time=m.date(hero.day)+' '+m.periods[hero.period-1];
        await save(path.play(hero,id==='yield'?6:+id.slice(4),time));
        if(hero.path.duel)battle();
        else pathPage('arena');
      });
    }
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
