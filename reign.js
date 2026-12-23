(()=>{
  'use strict';
  const $=id=>document.getElementById('reign-'+id),dialog=document.getElementById('reign');
  const api=window.sangoGenerals,model=window.SangoGenerals.reign,content=$('content');
  let pane='court',selected='',choice=null,heroId='',filter='',lastDate='';
  function el(tag,text,cls=''){
    const e=document.createElement(tag);e.className=cls;
    if(text!==undefined)e.textContent=text;
    return e;
  }
  function button(text,fn,on){
    const b=el('button',text);b.type='button';b.onclick=fn;
    if(on!==undefined)b.setAttribute('aria-pressed',String(on));
    return b;
  }
  function portrait(hero){
    const image=el('div',undefined,'reign-face');
    window.SangoGenerals.decoratePortrait(image,hero);
    return image;
  }
  function format(at){
    return new Date(at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
  }
  const signed=n=>n>0?'+'+n:String(n);
  function reset(){
    choice=null;$('notice').textContent='';content.scrollTop=0;
  }
  function switchPane(key){
    reset();pane=key;render();
  }
  function open(key){
    selected='';filter='';
    dialog.showModal();switchPane(key);
  }
  function council(s){
    const p=s.items.find(v=>v.id===selected)||s.items.find(v=>v.choice===undefined)||s.items[0];
    selected=p.id;
    const tabs=el('div',undefined,'reign-options');
    for(const item of s.items){
      const b=button(item.title,()=>{selected=item.id;switchPane('court');},item===p);
      b.append(el('small',item.choice===undefined?'待批':'已批'));tabs.append(b);
    }
    const paper=el('article',undefined,'reign-paper');
    paper.append(el('small',p.office+'　謹奏'),el('h3',p.title),el('p',p.body));
    content.append(tabs,paper);
    if(p.choice!==undefined){
      const entry=s.records.find(e=>e.kind==='朝政'&&e.title===p.title&&window.SangoCampaign.dayKey(e.at)===s.date);
      content.append(el('p',entry?.text||'御批「'+p.choices[p.choice].label+'」。','reign-result'),
        el('p','明日早朝查看施行回報。','reign-hint'));
      const next=s.items.find(item=>item.choice===undefined);
      const go=button(next?'批閱下一摺':'退朝 · 查看實錄',()=>{selected=next?.id||'';switchPane(next?'court':'book');});
      go.className='reign-seal';content.append(go);
      return;
    }
    const advice=el('div',undefined,'reign-advice');
    for(const v of p.voices){
      const a=el('article'),copy=el('div'),last=v.events[0];
      copy.append(el('strong',v.hero.name+' · '+(v.office||v.name)+'　信任 '+v.trust),
        el('p',v.argument+' 臣請「'+p.choices[v.vote].label+'」。'));
      if(last)copy.append(el('small','上回「'+last.decision+'」，'+(last.accepted?'臣心悅服。':'臣仍有疑慮。')));
      a.append(portrait(v.hero),copy);advice.append(a);
    }
    if(!p.voices.length)advice.append(el('p','尚無武將進言，可直接批示。招募武將後，在任官員優先議政。','reign-hint'));
    const choices=el('div',undefined,'reign-choices'),seal=button('選擇方略後批示',()=>{
      if(choice===null)return;
      const response=api.issueDecree(s.date,p.id,choice);
      reset();
      if(!response)$('notice').textContent='奏案或資源已變動，請重新選擇。';
      render();
    });
    seal.className='reign-seal';
    function highlight(){
      [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(choice===i)));
      seal.disabled=choice===null;
      seal.textContent=choice===null?'選擇方略後批示':'御批 · '+p.choices[choice].label;
    }
    p.choices.forEach((o,i)=>{
      const b=button('',()=>{choice=i;highlight();});
      b.disabled=!!o.blocked;
      if(b.disabled&&i===choice)choice=null;
      b.append(el('strong',o.label),el('span',o.effect));
      if(o.blocked||o.bonus)b.append(el('small',o.blocked||o.bonus+'獻策 · 兵書 +10'));
      choices.append(b);
    });
    highlight();
    content.append(advice,choices,seal,el('p','每日台灣時間 00:00 換奏。採納進言，信任 +6，未採納 −4。信任達 60 再獲採納，可得兵書。','reign-hint'),
      el('p','有批示的次日，民心影響銀兩，軍心影響糧草。達 60 額外獲得 60，降至 40 以下或等於 40 則支出最多 30。','reign-hint'));
  }
  function people(s){
    if(!s.profiles.length){
      content.append(el('p','尚無武將。招募後即可聽取進言，查看他們如何記住每一道聖旨。'),
        button('前往招募',()=>{dialog.close();location.hash='summon';}));
      return;
    }
    const person=s.profiles.find(v=>v.hero.id===heroId)||s.profiles[0];
    const picker=el('select');picker.setAttribute('aria-label','查看武將心志');
    for(const v of s.profiles)picker.add(new Option(v.hero.name+' · '+v.name+' · 信任 '+v.trust,v.hero.id));
    picker.value=person.hero.id;picker.onchange=()=>{heroId=picker.value;render();};
    const row=el('div',undefined,'reign-profile'),copy=el('div');
    copy.append(el('h3',person.hero.name+' · '+person.name),el('p',person.reason),el('strong','信任 '+person.trust+' / 100'));
    row.append(portrait(person.hero),copy);
    content.append(picker,row,el('h3','親歷朝議'));
    if(!person.events.length)content.append(el('p','尚未參與議政。任命官職可優先進言。','reign-hint'));
    for(const e of person.events)content.append(entry(e.at,e.title,'進言「'+e.advice+'」'+(e.accepted?'獲採納':'，御批「'+e.decision+'」')+' · 信任 '+signed(e.delta)));
    content.append(el('p','保留最近 12 次朝議記憶。信任達 60 後，採納此將進言會額外獲得兵書。','reign-hint'));
  }
  function entry(at,title,text){
    const line=el('article',undefined,'reign-line');
    line.append(el('small',format(at)),el('h3',title),el('p',text));return line;
  }
  function history(s){
    const picker=el('select');picker.setAttribute('aria-label','實錄分類');
    picker.add(new Option('全部紀事',''));
    for(const k of model.kinds)picker.add(new Option(k,k));
    picker.value=filter;picker.onchange=()=>{filter=picker.value;content.scrollTop=0;render();};
    const rows=s.records.filter(e=>!filter||e.kind===filter);
    const download=button('匯出實錄',()=>{
      const text=rows.slice().reverse().map(e=>format(e.at)+'　【'+e.kind+'】'+e.title+'\n'+e.text).join('\n\n');
      const a=el('a');a.download='帝御實錄-'+s.date+'.txt';
      a.href=URL.createObjectURL(new Blob(['\uFEFF帝御實錄\n\n',text],{type:'text/plain;charset=utf-8'}));
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    });
    download.disabled=!rows.length;
    const tools=el('div',undefined,'reign-filters');tools.append(picker,download);
    content.append(tools,el('p','共 '+rows.length+' 則 · 按台灣時間排列，保留最近 500 則。','reign-hint'));
    if(!rows.length)content.append(el('p','此卷尚無紀事。批閱奏摺、任命官員或攻下據點，都會留下記載。'));
    for(const e of rows)content.append(entry(e.at,e.kind+' · '+e.title,e.text));
  }
  function render(){
    const s=api.reignStatus();
    if(lastDate!==s.date){lastDate=s.date;selected='';reset();}
    $('count').textContent=s.pending?s.pending+' 待批':'已退朝';
    if(!dialog.open)return;
    $('day').textContent=s.date+'　御前朝議';
    $('meters').textContent='民心 '+s.people+'　軍心 '+s.army+'　待批 '+s.pending+'/3';
    for(const b of $('nav').children)b.setAttribute('aria-pressed',String(b.dataset.pane===pane));
    const y=content.scrollTop;
    content.replaceChildren();
    ({court:council,people,book:history})[pane](s);
    content.scrollTop=y;
  }
  $('close').onclick=()=>dialog.close();
  for(const b of $('nav').children)b.onclick=()=>switchPane(b.dataset.pane);
  $('open').onclick=()=>open('court');
  $('officers').onclick=()=>open('people');
  $('history').onclick=()=>open('book');
  const courtEntry=button('上朝議政',()=>open('court'));courtEntry.className='city-primary';
  document.getElementById('palace-court-heading').after(courtEntry);
  window.reignView={render};
  render();
  setInterval(()=>{if(lastDate!==window.SangoCampaign.dayKey())render();},1000);
})();
