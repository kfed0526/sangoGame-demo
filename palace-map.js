(()=>{
  'use strict';
  const $=id=>document.getElementById('pm-'+id);
  const view=$('viewport'),stage=$('stage'),panel=$('person'),picker=$('select');
  const halls=[
    ['昭陽宮','royals',50,9],['太極殿','court',50,25],['長樂宮','consorts',31,46],
    ['御花園','garden',72,57],['珍寶閣','treasures',87,48],['御書房','children',75,35],
    ['尚宮局','duties',21,26],['宗族府','clan',74,15],['演武場','profiles',16,59],['選秀殿','beauties',50,79]
  ];
  // Each row contains an idle pose followed by four walking frames.
  const sheets=[
    ['empress','jade','lotus','xishi'],
    ['diaochan','caiwenji','zhenji','chenyuanyuan'],
    ['wangzhaojun','yangyuhuan','daqiao','xiaoqiao'],
    ['sunshangxiang','bulianshi','fan','mi']
  ];
  const costumes=new Map();
  sheets.forEach((ids,sheet)=>ids.forEach((id,row)=>costumes.set(id,{sheet,row})));
  // Coordinates mark the characters' feet along the paved paths.
  const paths=[
    [[48,61],[50,53],[50,44]], [[64,70],[61,65],[62,60]],
    [[36,58],[41,58],[44,56]], [[83,73],[79,67],[74,72]],
    [[55,67],[54,59],[54,51]], [[29,35],[31,28],[32,21]],
    [[79,48],[76,45],[75,41]], [[44,48],[45,43],[44,37]],
    [[18,36],[20,33],[21,31]], [[51,19],[50,16],[50,14]],
    [[82,32],[79,29],[77,25]], [[24,56],[21,55],[18,54]],
    [[12,66],[16,65],[20,64]], [[64,39],[60,38],[56,37]],
    [[35,35],[34,39],[33,41]], [[89,58],[87,56],[85,54]]
  ];
  // Each column assigns each path once, regardless of recruitment order.
  const activities=[["太極殿","議事"],["御花園","賞荷"],["長樂宮","品茗"],["御花園","聽泉"],["選秀殿","習禮"],["尚宮局","研習刺繡"],["御書房","讀書"],["太極殿","觀禮"],["尚宮局","理事"],["昭陽宮","問安"],["宗族府","修譜"],["演武場","觀武"],["演武場","習射"],["御書房","習字"],["長樂宮","聽琴"],["珍寶閣","鑑賞珍寶"]];
  const routines={
    empress:{home:[50,16],morning:"主持晨議",routes:[0,8,9,2,7]},
    jade:{home:[21,18],morning:"研讀詩經",routes:[6,14,13,3,2]},
    lotus:{home:[37,17],morning:"寫生花木",routes:[1,5,3,14,6]},
    xishi:{home:[18,40],morning:"臨水浣紗",routes:[3,11,5,15,14]},
    diaochan:{home:[67,20],morning:"排演劍舞",routes:[4,15,7,1,9]},
    caiwenji:{home:[83,25],morning:"校訂琴譜",routes:[13,12,14,10,3]},
    zhenji:{home:[57,22],morning:"拜會宗親",routes:[9,13,15,4,10]},
    chenyuanyuan:{home:[39,28],morning:"晨奏琵琶",routes:[14,4,2,9,1]},
    wangzhaojun:{home:[29,17],morning:"觀摩騎射",routes:[11,7,6,12,4]},
    yangyuhuan:{home:[60,12],morning:"品茶論曲",routes:[2,9,4,5,15]},
    daqiao:{home:[13,49],morning:"繡製香囊",routes:[5,2,0,8,13]},
    xiaoqiao:{home:[64,47],morning:"挑選扇墜",routes:[15,3,12,6,5]},
    sunshangxiang:{home:[26,66],morning:"練習騎射",routes:[12,1,10,7,8]},
    bulianshi:{home:[33,26],morning:"核對宮帳",routes:[8,0,1,11,0]},
    fan:{home:[87,39],morning:"隨班觀禮",routes:[7,10,11,0,12]},
    mi:{home:[43,22],morning:"整理家書",routes:[10,6,8,13,11]}
  };
  // Paved lanes, stairs and bridges. Coordinates are percentages of the 16:9 painting.
  const distanceOnMap=(a,b)=>Math.hypot(a[0]-b[0],(a[1]-b[1])*9/16);
  const roads=new Map();
  function lane(...points){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      for(const [from,to] of [[a,b],[b,a]]){
        const key=from.join();
        if(!roads.has(key))roads.set(key,[]);
        roads.get(key).push(to);
      }
    }
  }
  paths.forEach(path=>lane(...path));
  const p=paths,h=id=>routines[id].home;
  // Front court and the western training yard.
  lane(p[12][0],[12,59],p[11][2]);
  lane(p[12][2],[23,60],p[11][0],[26,55],[31,55],p[2][0]);
  lane(p[11][2],[16,50],h('daqiao'));
  lane(p[12][2],[24,64],h('sunshangxiang'));
  lane(p[2][2],p[0][0],p[4][0],[59,70],p[1][0]);
  lane(p[2][2],p[7][0],p[0][2],p[4][2]);
  lane(p[0][1],p[4][2]);
  lane(p[7][2],[50,37],p[13][2],p[4][2]);
  // The garden path goes around the water and over the arched bridge.
  lane(p[1][0],[70,72],p[3][2]);
  lane(p[3][0],[87,71],[90,67],[91,61],p[15][0]);
  lane(p[15][2],[82,51],p[6][0]);
  lane(p[1][2],[64,56],[67,51],h('xiaoqiao'),[68,43],p[13][0]);
  lane(p[13][0],[68,39],p[6][2]);
  lane(p[6][2],[79,37],p[10][0],h('fan'));
  lane(p[10][1],h('caiwenji'));
  // Side passages lead to the rear court without crossing the main hall.
  lane(p[7][2],[38,37],p[14][0],p[5][0],[26,38],[23,38],p[8][0],h('xishi'));
  lane(p[14][2],[29,41],p[5][0]);
  lane(p[14][0],[34,28],h('chenyuanyuan'));
  lane(p[5][1],h('bulianshi'));
  lane(p[5][2],[32,17],h('wangzhaojun'),[25,17],h('jade'));
  lane([32,17],h('lotus'),[43,16],h('empress'),[57,16],[64,16],h('diaochan'));
  lane([43,16],h('mi'));
  lane([57,16],h('zhenji'));
  lane([57,16],h('yangyuhuan'));
  // The empress's doorway shares the middle landing of path 9.
  lane(h('diaochan'),[70,25],[74,25],p[10][2]);
  lane([70,25],[68,32],[68,39]);

  // Seed both ends of the current segment, so a change of plan never snaps to a node.
  function routeFrom(w,goal){
    const open=new Map(),done=new Set();
    function offer(point,cost,path){
      const key=point.join();
      if(!done.has(key)&&(!open.has(key)||cost<open.get(key).cost))
        open.set(key,{point,cost,path});
    }
    for(const point of w.segment)offer(point,distanceOnMap(w.pos,point),[point]);
    while(open.size){
      let best;
      for(const item of open.values())if(!best||item.cost<best.cost)best=item;
      const key=best.point.join();
      if(key===goal.join())return best.path;
      open.delete(key);done.add(key);
      for(const next of roads.get(key))offer(next,best.cost+distanceOnMap(best.point,next),[...best.path,next]);
    }
    throw new Error('Unreachable palace destination: '+goal);
  }

  const hours=[6,9,13,17,19,22];
  const taipeiHour=()=>new Date(Date.now()+8*3600000).getUTCHours();
  function period(){
    const hour=taipeiHour();
    return hour<6?5:hours.findLastIndex(start=>hour>=start);
  }
  function plan(c,slot){
    const routine=routines[c.id];
    if(slot===5)return {location:c.residence,activity:'就寢休息',point:routine.home};
    const route=routine.routes[slot],[location,activity]=activities[route];
    return {route,location,activity:slot===0?routine.morning:activity,point:paths[route][0]};
  }
  function itinerary(c){
    const list=node('details','pm-schedule');
    list.append(node('summary','','今日作息 · 台灣時間'));
    hours.forEach((hour,i)=>{
      const p=plan(c,i);
      list.append(node('small',i===slot?'pm-current':'',String(hour).padStart(2,'0')+':00　'+p.location+' · '+p.activity));
    });
    return list;
  }
  let initialized=false,slot=-1;
  let state,visit,portrait,selected='',roster='',scale=1,x=0,y=0;
  const node=(tag,cls,text='')=>{
    const n=document.createElement(tag);n.className=cls;n.textContent=text;return n;
  };
  function action(cls,label,run){
    const b=node('button',cls,label);b.type='button';b.addEventListener('click',run);return b;
  }
  function place(b,left,top){
    b.style.left=left+'%';b.style.top=top+'%';stage.append(b);
  }
  const minimum=()=>Math.min(1,view.clientWidth/(stage.offsetWidth||1));
  function draw(){
    x=Math.min(0,Math.max(view.clientWidth-stage.offsetWidth*scale,x));
    y=stage.offsetHeight*scale<view.clientHeight?(view.clientHeight-stage.offsetHeight*scale)/2:Math.min(0,Math.max(view.clientHeight-stage.offsetHeight*scale,y));
    stage.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    $('minus').disabled=scale<=minimum();$('plus').disabled=scale>=3;
  }
  function zoom(next,cx=view.clientWidth/2,cy=view.clientHeight/2){
    next=Math.min(3,Math.max(minimum(),next));
    x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;draw();
  }
  function reset(){
    scale=minimum();x=0;y=0;draw();
  }
  $('plus').onclick=()=>zoom(scale+.4);
  $('minus').onclick=()=>zoom(scale-.4);
  $('reset').onclick=()=>{choose('');reset();};
  view.addEventListener('wheel',e=>{
    if(e.ctrlKey)return;
    const box=view.getBoundingClientRect();
    if((scale<=minimum()&&e.deltaY>0)||(scale===3&&e.deltaY<0))return;
    e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.002),e.clientX-box.left,e.clientY-box.top);
  },{passive:false});
  const points=new Map();
  let dragging=false;
  const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(!points.size)dragging=false;
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(points.size>1)dragging=true;
  });
  view.addEventListener('pointermove',e=>{
    const p=points.get(e.pointerId);if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(!dragging&&Math.hypot(dx,dy)<5)return;
    dragging=true;
    if(!view.hasPointerCapture(e.pointerId))view.setPointerCapture(e.pointerId);
    const old=points.size===2?distance():0;
    p.x=e.clientX;p.y=e.clientY;
    if(old){
      const [a,b]=points.values(),r=view.getBoundingClientRect();
      x+=dx/2;y+=dy/2;
      zoom(scale*distance()/old,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top);
    }else{x+=dx;y+=dy;draw();}
  });
  for(const event of ['pointerup','pointercancel','pointerleave'])view.addEventListener(event,e=>points.delete(e.pointerId));
  view.addEventListener('click',e=>{if(dragging&&e.detail){e.stopPropagation();e.preventDefault();}},true);
  // Mobile browser chrome can resize the window during a swipe. Keep the
  // same map position unless the player explicitly chose the full overview.
  let lastWidth=0,lastHeight=0;
  function resizeMap(){
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h||(lastWidth===w&&lastHeight===h))return;
    const overview=lastWidth&&scale<1&&Math.abs(stage.offsetWidth*scale-lastWidth)<1;
    if(lastWidth){x+=(w-lastWidth)/2;y+=(h-lastHeight)/2;}
    lastWidth=w;lastHeight=h;
    if(overview)reset();
    else{scale=Math.max(minimum(),scale);draw();}
  }
  if(window.ResizeObserver)new window.ResizeObserver(resizeMap).observe(view);
  else window.addEventListener('resize',resizeMap);
  const entrances={
    royals:p[9][0],court:[50,37],consorts:p[2][0],garden:p[1][2],treasures:p[15][2],
    children:p[6][2],duties:p[8][2],clan:p[10][2],profiles:p[12][1],beauties:p[4][0]
  };
  const lord={b:action('pm-lord','',showLord),sprite:node('span','pm-sprite'),pos:p[4][0],
    segment:[p[4][0]],right:true,row:0,sheet:4,stride:0,delay:0};
  lord.b.append(lord.sprite,node('span','pm-name','主公'));
  lord.b.setAttribute('aria-label','查看主公立繪');
  $('lord').onclick=showLord;
  $('skip').onclick=()=>{if(lord.trip)enterHall();};
  function showLord(){
    choose('');
    const nation=window.sangoGenerals.nationState?.();
    const body=node('div','pm-info');
    body.append(node('strong','','主公 · '+(nation?.rank?.title||'武將')),
      node('small','',lord.trip?'前往'+lord.name+'途中':lord.name||'宮苑巡遊'));
    const close=action('pm-close','×',()=>choose(''));
    close.setAttribute('aria-label','關閉人物');
    panel.replaceChildren(portrait('lord','主公'),body,close);panel.hidden=false;
  }
  function goToHall(name,id){
    choose('');
    lord.name=name;lord.destination=id;lord.delay=0;
    lord.trip=routeFrom(lord,entrances[id]);
    if(paused||!ctx||distanceOnMap(lord.pos,entrances[id])<.01)return enterHall();
    $('journey').textContent='前往'+name+'途中';
    $('skip').hidden=false;
    startScene();
  }
  function cancelTravel(){
    if(!lord.trip)return;
    lord.trip=null;lord.name='';stand(lord);
    $('journey').textContent='';$('skip').hidden=true;
  }
  function enterHall(){
    const goal=entrances[lord.destination],name=lord.name;
    move(lord,goal);lord.segment=[goal];
    cancelTravel();lord.name=name;
    visit(lord.destination);
  }
  function choose(id){
    selected=id;picker.value=id;
    for(const w of walkers)if(w.b.dataset.lady===id)stand(w);
    const c=state.consorts.find(m=>m.id===id);
    panel.hidden=!c;panel.replaceChildren();
    for(const b of stage.querySelectorAll('[data-lady]'))b.setAttribute('aria-pressed',String(b.dataset.lady===id));
    if(!c)return;
    const close=action('pm-close','×',()=>choose(''));close.setAttribute('aria-label','關閉人物');
    const body=node('div','pm-info');
    body.append(node('strong','',c.name+' · '+c.rank),node('small','','好感 '+c.affinity+' / 100　'+c.affinityName));
    const current=plan(c,slot);
    const status=node('small','pm-current');
    const resident=walkers.find(w=>w.b.dataset.lady===id);
    resident.status=status;
    status.textContent=resident.trip?'前往'+current.location+'途中':current.location+' · '+current.activity;
    body.append(status,itinerary(c));
    for(const q of c.interactions){
      const cost=Object.entries(q.cost||{}).map(([k,v])=>({silver:'銀',grain:'糧',manuals:'兵書'}[k]+v)).join(' ')||'免費';
      const label={daily:'今日已完成',max:'好感已滿',resources:'資源不足'}[q.reason]||'+'+q.gain+' · '+cost;
      const b=action('pm-act',q.name+'　'+label,()=>{
        window.sangoGenerals.palaceInteract(id,q.id);
        render(window.sangoGenerals.palaceState(),visit,portrait);
      });
      b.disabled=!q.allowed;body.append(b);
    }
    if(c.lastInteraction)body.append(node('small','pm-reply',c.lastInteraction.text));
    panel.append(portrait(c.portrait,c.name),body,close);
  }
  picker.onchange=()=>choose(picker.value);
  function render(s,open,face){
    state=s;visit=open;portrait=face;
    $('wallet').textContent='糧 '+s.resources.grain.toLocaleString()+'　銀 '+s.resources.silver.toLocaleString();
    const oldSlot=slot;
    slot=period();
    const resting=slot===5;
    const key=slot+':'+s.consorts.map(c=>c.id).join(',');
    if(key!==roster||!stage.children.length){
      const previous=new Map(walkers.map(w=>[w.b.dataset.lady,w]));
      walkers.length=0;roster=key;stage.replaceChildren();picker.replaceChildren(node('option','','選擇人物'));picker.children[0].value='';
      for(const [name,id,left,top] of halls){
        const b=action('pm-hall',name,()=>goToHall(name,id));
        b.dataset.hall=id;
        b.title=document.getElementById('palace-tab-'+id).textContent;place(b,left,top);
      }
      s.consorts.forEach((c,i)=>{
        const task=plan(c,slot);
        const opt=node('option','',c.name+' · '+task.location);opt.value=c.id;picker.append(opt);

        const b=action('pm-lady','',()=>choose(c.id));b.dataset.lady=c.id;
        const sprite=node('span','pm-sprite');
        const {sheet,row}=costumes.get(c.id);
        sprite.style.backgroundImage='url("art/palace-ladies-'+sheet+'.png")';
        const old=previous.get(c.id);
        const change=old&&oldSlot!==slot&&!paused&&ctx;
        const walker={b,sprite,sheet,row,opt,task,c,index:task.route,time:0,stride:i/7,
          right:resting||paths[task.route][1][0]>=task.point[0],pos:task.point,segment:[task.point]};
        if(change){
          walker.pos=old.pos;walker.segment=old.segment;
          walker.trip=routeFrom(old,task.point);
          walker.delay=i*.17;
          walker.right=old.right;
        }else if(old?.trip&&oldSlot===slot){
          for(const k of ['pos','segment','trip','delay','time','stride','right'])walker[k]=old[k];
        }
        walkers.push(walker);
        pose(walker,0);
        b.append(sprite,node('span','pm-name',c.name));place(b,...walker.pos);
        updateLocation(walker);
      });
      place(lord.b,...lord.pos);
      updatePeriod();
      if(!initialized){reset();if(scale<1)zoom(1);initialized=true;resizeMap();}
    }else draw();
    choose(selected);startScene();
  }
  const walkers=[];
  const canvas=node('canvas','pm-weather');
  canvas.width=1440;canvas.height=810;
  canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext?.('2d');
  let paused=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let running=false,elapsed=0,last=0;
  function lighting(){
    const h=(Date.now()/3600000+8)%24;
    const mode=$('light').value||'auto';
    // Blend the colours around sunrise and sunset instead of switching abruptly.
    const twilight=Math.max(0,1-Math.min(Math.abs(h-6),Math.abs(h-18))/1.5);
    const darkness=Math.max(0,Math.min(1,(Math.abs(h-12)-5)/2));
    const night=mode==='auto'?darkness:mode==='night'?1:0;
    const warm=mode==='auto'?twilight:['dawn','dusk'].includes(mode)?1:0;
    const dawn=mode==='auto'?h<12:mode==='dawn';
    stage.style.setProperty('--night',night);
    stage.style.setProperty('--warm',warm);
    stage.style.setProperty('--sky',dawn?'255,157,139':'235,97,25');
    stage.style.setProperty('--sun-side',dawn?'left':'right');
  }
  // Horizontal registration offsets (% of one cell) keep the head stable as sleeves swing.
  const offsets=[[-3,-3,-2,0,4],[-7,-5,0,3,9],[0,0,0,-1,0],[0,-3,0,-1,1],[0,-2,-1,-2,-2]];
  function pose(w,column){
    const {sprite,row,sheet,right}=w;
    sprite.className=column?'pm-sprite pm-walking':'pm-sprite';
    sprite.style.backgroundPosition=(column*25)+'% '+(row*100/3)+'%';
    sprite.style.transform='scaleX('+(right?1:-1)+') translateX('+offsets[sheet][column]+'%)';
  }
  function stand(w){
    if(w.frame==null)return;
    w.frame=null;
    pose(w,0);
  }
  function updatePeriod(){
    const count=walkers.filter(w=>w.trip).length;
    const label=['清晨','上午','午後','傍晚','夜間','夜深'][slot];
    $('period').textContent=label+' · '+(count?count+' 人'+(slot===5?'回宮中':'移動中'):
      slot===5?'已回寢宮，06:00 起身':hours[slot+1]+':00 更換活動');
  }
  function updateLocation(w){
    const {c,b,opt,task,trip}=w;
    const label=trip?'前往'+task.location+'途中':task.location+' · '+task.activity;
    opt.textContent=c.name+' · '+(trip?'前往':'')+task.location;
    b.dataset.travelling=String(!!trip);
    b.title=c.name+' · '+label;
    b.setAttribute('aria-label',b.title);
    if(w.status)w.status.textContent=label;
    if(!trip&&task.route===undefined){
      b.className='pm-room';b.textContent=task.location+' ☾';
    }
  }
  function move(w,point){
    w.pos=point;
    w.b.style.left=point[0]+'%';w.b.style.top=point[1]+'%';
  }
  function travel(w,dt){
    if((w.delay-=dt)>0)return;
    const speed=w===lord?13:3.6+w.row*.14;
    let remaining=speed*dt;
    while(w.trip.length){
      const next=w.trip[0],d=distanceOnMap(w.pos,next);
      const dx=next[0]-w.pos[0],dy=next[1]-w.pos[1];
      const facing=Math.abs(dx)>.001?dx>0:w.right;
      if(d>remaining){
        move(w,[w.pos[0]+dx*remaining/d,w.pos[1]+dy*remaining/d]);
        animateStep(w,dt,speed,facing);
        return;
      }
      remaining-=d;
      move(w,w.trip.shift());
      w.segment=w.trip.length?[next,w.trip[0]]:[next];
    }
    if(w===lord)return enterHall();
    arrive(w);
  }
  function arrive(w){
    move(w,w.task.point);w.segment=[w.pos];w.trip=null;
    stand(w);updateLocation(w);updatePeriod();
  }
  function walk(w,dt){
    if(w.trip)return travel(w,dt);
    if(w.index===undefined)return;
    const {b,index}=w;
    if(selected===b.dataset.lady||b.matches(':hover,:focus-visible,:active'))return stand(w);
    w.time+=dt;
    const duration=8+index%4;
    const phase=w.time%(2*duration);
    const back=phase>=duration;
    const progress=Math.min(1,(phase%duration)/(duration-2));
    const t=(back?1-progress:progress)*2;
    const i=Math.min(1,Math.floor(t)),a=paths[index][i],z=paths[index][i+1];
    w.segment=[a,z];
    move(w,[a[0]+(z[0]-a[0])*(t-i),a[1]+(z[1]-a[1])*(t-i)]);
    if(progress===1)return stand(w);
    // Measure distance in map-width units, independent of zoom and display size.
    const dx=z[0]-a[0],dy=(z[1]-a[1])*9/16;
    const speed=2*Math.hypot(dx,dy)/(duration-2);
    animateStep(w,dt,speed,(dx>=0)!==back);
  }
  function animateStep(w,dt,speed,right){
    w.stride+=dt*Math.max(.84,Math.min(1.55,speed/1.5));
    const frame=Math.floor(w.stride*4)%4;

    if(frame===w.frame&&right===w.right)return;
    w.frame=frame;w.right=right;
    pose(w,frame+1);
  }
  const ponds=[[1170,501,53,22],[1127,472,32,12],[1006,537,59,13],[956,507,20,19],[459,563,26,10],[67,746,62,14],[415,759,81,13],[982,764,72,12],[1205,743,81,12]];
  const trees=[[89,160],[210,350],[360,395],[507,208],[210,562],[574,727],[894,310],[1260,344],[1057,194],[1231,625],[1321,720]];
  function weather(t){
    ctx.clearRect(0,0,1440,810);
    ctx.lineWidth=1.5;
    for(const [cx,cy,rx,ry] of ponds){
      for(let j=0;j<11;j++){
        const p=(t*.14+j*.618)%1;
        const x=cx+rx*(2*p-1),y=cy+ry*Math.sin(5*j+cx)*.72;
        ctx.strokeStyle='rgba(205,255,248,'+(.55*Math.sin(p*Math.PI)**2)+')';
        ctx.beginPath();ctx.moveTo(x-6,y);ctx.quadraticCurveTo(x,y+Math.sin(t*3+j)*3,x+6,y);ctx.stroke();
      }
      const r=(t*.45+cx*.07)%1;
      ctx.strokeStyle='rgba(238,255,246,'+(.52*(1-r))+')';
      ctx.beginPath();ctx.ellipse(cx,cy,rx*r*.55,ry*r*.5,0,0,Math.PI*2);ctx.stroke();
    }
    // Cascading water at the garden's eastern rockery.
    for(let j=0;j<14;j++){
      const p=(j*.39+t*1.6)%1;
      const x=1147+j*1.6-8*p,y=433+20*p;
      ctx.strokeStyle='rgba(230,255,255,'+(.55*Math.sin(p*Math.PI))+')';
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-2,y+5);ctx.stroke();
    }
    for(let j=0;j<55;j++){
      const [cx,cy]=trees[j%trees.length],p=(j*.371+t/(5+j%5))%1;
      const x=cx+Math.sin(j*3)*42+p*66+Math.sin(t*1.3+j)*15;
      const y=cy+135*p+Math.cos(t+j)*4;
      ctx.fillStyle='rgba(255,'+(j%2?177:222)+',211,'+Math.min(1,p*8,(1-p)*6)+')';
      ctx.beginPath();ctx.ellipse(x,y,4,1.2+Math.abs(Math.cos(t+j)),t+j,0,2*Math.PI);ctx.fill();
    }
  }
  function frame(now){
    if(paused||document.hidden||!view.clientWidth){running=false;return;}
    if(now-last>=(window.sangoLite?100:40)){
      const dt=Math.min(.1,(now-last)/1000);
      last=now;elapsed+=dt;
      walkers.forEach(w=>walk(w,dt));weather(elapsed);
      if(lord.trip)travel(lord,dt);
    }
    window.requestAnimationFrame(frame);
  }
  function startScene(){
    if(!ctx)return;
    if(!Array.from(stage.children).includes(canvas))stage.append(canvas);
    lighting();
    $('motion').textContent=paused?'播放動態':'暫停動態';
    if(paused){walkers.forEach(w=>w.trip?arrive(w):stand(w));ctx.clearRect(0,0,1440,810);return;}
    if(!running&&view.clientWidth&&!document.hidden){
      running=true;last=0;window.requestAnimationFrame(frame);
    }
  }
  $('light').onchange=lighting;
  $('motion').onclick=()=>{paused=!paused;startScene();if(paused&&lord.trip)enterHall();};
  function refreshRoutine(){
    if(state&&view.clientWidth&&slot!==period())render(state,visit,portrait);
  }
  window.setInterval?.(refreshRoutine,1000);
  document.addEventListener?.('visibilitychange',()=>{if(!document.hidden&&view.clientWidth){refreshRoutine();startScene();}});
  window.setInterval?.(()=>{if(view.clientWidth&&$('light').value==='auto')lighting();},30000);


  window.palaceMap={render,cancelTravel};
})();
