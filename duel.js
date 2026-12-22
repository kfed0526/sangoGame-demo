(()=>{
  'use strict';
  const model=window.MountedDuel;
  const motion=window.DuelMotion;
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  // Share the game's unlocked AudioContext and mute switch.
  function tone(from,to,volume,length,type='sine'){
    if(!soundOn||audio?.state!=='running'||document.hidden)return;
    const at=audio.currentTime;
    const oscillator=audio.createOscillator(),gain=audio.createGain();
    oscillator.type=type;
    oscillator.frequency.setValueAtTime(from,at);
    oscillator.frequency.exponentialRampToValueAtTime(to,at+length);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+.004);
    gain.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(at);oscillator.stop(at+length);
  }
  function impactSound({hit,clash,heavy}){
    if(!hit)return;
    tone(heavy?154:182,46,heavy?.23:.16,.24,'triangle');
    if(!clash)return;
    const pitch=heavy?.83:1;
    for(const [hz,volume,decay] of [[728,.065,.53],[1243,.05,.41],[2081,.036,.32],[3740,.019,.23]]){
      tone(hz*pitch,hz*pitch*.978,volume,decay);
    }
  }
  const dialog=document.createElement('dialog');
  dialog.id='mounted-duel';
  dialog.setAttribute('aria-label','虎牢關武將單挑');
  dialog.innerHTML=`
    <div class="duel-arena">
      <canvas aria-label="關羽與呂布騎馬對戰"></canvas>
      <div class="duel-hud">
        <div class="duel-unit"></div>
        <div class="duel-place">虎牢關<small></small></div>
        <div class="duel-unit"></div>
      </div>
      <div class="duel-impact"></div>
      <div class="duel-feed" role="status"></div>
    </div>
    <div class="duel-controls">
      <div class="duel-line"><button class="duel-exit">離開</button><b></b><button class="duel-reset">重來</button></div>
      <div class="duel-moves"></div>
      <div class="duel-help"></div>
    </div>`;
  document.body.append(dialog);
  const get=s=>dialog.querySelector(s),units=[...dialog.querySelectorAll('.duel-unit')];
  const clues=['呂布握緊畫戟，準備近身攻擊','呂布高舉畫戟，準備重擊','呂布橫戟防守','呂布勒馬側身','呂布將戟尖對準你','呂布正在聚氣','呂布即將使出鬼神無雙！'];
  const icons=['⚔','🪓','🛡','彡','➶','🔥','龍'];
  const buttons=model.moves.map((move,id)=>{
    const button=document.createElement('button');
    button.innerHTML='<i>'+icons[id]+'</i>'+move.name+'<small>'+(id===6?'怒氣 100':id===5?'體力 +40':'體力 '+move.cost)+'</small>';
    button.title=move.hint;
    button.onmouseenter=button.onfocus=()=>get('.duel-help').textContent=move.hint;
    button.onmouseleave=button.onblur=help;
    button.onclick=()=>choose(id);
    get('.duel-moves').append(button);
    return button;
  });
  let state,enemy,draw,action,deadline,started,frame,hit,paused;
  function help(){get('.duel-help').textContent='格擋克普攻、突刺　重擊破格擋　閃避克重擊　突刺追閃避　｜　20 回合比血量';}
  function hud(){
    get('.duel-place small').textContent='第 '+state.round+' 回合';
    state.units.forEach((u,i)=>{
      units[i].innerHTML='<strong>'+u.name+(u.charged?' · 蓄力':'')+'</strong>　'+u.hp+' / 1000'+
        '<div><span style="width:'+u.hp/10+'%"></span></div>'+
        '<div><span style="width:'+u.energy+'%"></span></div>'+
        '體力 '+u.energy+'　怒氣 '+u.rage;
    });
    buttons.forEach((btn,i)=>btn.disabled=!!action||!!state.result||!model.legal(state.units[0],i));
    get('.duel-reset').textContent=state.result?'再戰':'重來';
  }
  function prepare(){
    action=null;enemy=model.plan(state);deadline=performance.now()+15000;
    get('.duel-impact').textContent=state.result;
    hud();help();
  }
  function reset(){
    state=model.start();
    get('.duel-feed').textContent='你操控關羽　·　選招後交鋒，逾時自動普攻';
    prepare();
  }
  function choose(id){
    if(action||state.result||!dialog.open)return;
    action=model.play(state,id,enemy);
    if(!action)return;
    action.contact=motion.contact(action);
    action.lastStride=0;
    started=performance.now();hit=false;
    const name=(n,i)=>n===6?['青龍偃月','鬼神無雙'][i]:model.moves[n].name;
    get('.duel-feed').textContent='關羽・'+name(id,0)+'　對　呂布・'+name(enemy,1);
    hud();
  }
  function tick(now){
    if(!dialog.open)return;
    if(!action&&!state.result&&now>=deadline)choose(0);
    const fx=action?.contact;
    let {t,age}=action?motion.sequence(now-started,fx,reduceMotion.matches):{t:0,age:-1};
    if(action&&fx.kind!=='wait'){
      const step=motion.stride(motion.travelTime(fx,t));
      if(t>.12&&t<.94&&[0,.16,.48,.64].some(offset=>Math.floor(step-offset)>Math.floor(action.lastStride-offset))){
        tone(143,54,.07,.109,'triangle');
      }
      action.lastStride=step;
      if(!action.swung&&t>=.285&&age<0){
        action.swung=true;
        tone(410,82,.04,.26,'triangle');
      }
    }
    if(action&&age>=0&&!action.contacted){
      // Don't skip the moment of contact on slower renderers.
      started+=age;age=0;t=motion.impact;
      action.contacted=true;
      if(fx.kind==='riposte'||fx.kind==='miss'||fx.direct)tone(320,72,.051,.18,'triangle');
      else impactSound(fx);
    }
    if(action&&t>=fx.resolve&&!hit){
      if(fx.direct||fx.counter||fx.kind==='lock')impactSound({hit:true,heavy:fx.heavy,clash:fx.kind==='lock'});
      hit=true;state=action;hud();
      const [ours,theirs]=action.damage;
      get('.duel-impact').textContent=fx.kind==='miss'?'閃避':'';
      get('.duel-feed').textContent+='　｜　關羽 −'+theirs+'　呂布 −'+ours;
    }
    if(fx?.knockout&&t>=.79&&!action.landed){
      action.landed=true;
      tone(104,35,.21,.36,'triangle');
    }
    if(t===1)prepare();
    const defeat=fx?.knockout&&t>.535;
    const falling=defeat?state.units.filter(u=>!u.hp).map(u=>u.name).join('、')+'落馬':'';
    get('.duel-line b').textContent=action?(defeat?falling:t<.30&&fx.kind!=='wait'?'策馬出陣':t>.56&&fx.kind!=='wait'?'回馬整勢':fx.label):state.result?'單挑結束':clues[enemy]+'　'+Math.min(15,Math.ceil((deadline-now)/1000))+' 秒';
    draw(now/1000,t,action,state,age);
    frame=requestAnimationFrame(tick);
  }
  let loading;
  document.getElementById('duel-open').onclick=async()=>{
    unlockAudio();
    if(typeof pauseBattle==='function')pauseBattle();
    dialog.showModal();
    try{
      if(!draw){
        get('.duel-feed').textContent='正在載入戰馬與武將…';
        buttons.forEach(button=>button.disabled=true);
        loading??=window.createDuelScene(get('canvas'));
        draw=await loading;
      }
      if(!dialog.open)return;
      cancelAnimationFrame(frame);
      reset();
      tick(performance.now());
    }catch(error){
      loading=null;
      console.error(error);
      get('.duel-feed').textContent='3D 場景載入失敗，請確認瀏覽器已啟用 WebGL。';
      for(const button of buttons)button.disabled=true;
    }
  };
  get('.duel-exit').onclick=()=>dialog.close();
  get('.duel-reset').onclick=()=>{if(draw)reset();};
  dialog.onclose=()=>{cancelAnimationFrame(frame);paused=null;};
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(!e.repeat&&/^[1-7]$/.test(e.key))buttons[Number(e.key)-1].click();
  };
  document.addEventListener('visibilitychange',()=>{
    if(!dialog.open)return;
    if(document.hidden)paused=performance.now();
    else if(paused!=null){
      const elapsed=performance.now()-paused;
      deadline+=elapsed;started+=elapsed;paused=null;
    }
  });
})();
