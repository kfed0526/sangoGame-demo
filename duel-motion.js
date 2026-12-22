((root)=>{
  'use strict';
  const clamp=x=>Math.min(1,Math.max(0,x));
  function smooth(start,end,t){
    const f=clamp((t-start)/(end-start));
    return f*f*(3-2*f);
  }
  const duration=3960,impact=.36;
  function contact(action){
    const ids=action.ids;
    const hit=action.damage.some(Boolean);
    const clash=hit&&ids.every(id=>id!==3&&id!==5);
    const heavy=ids.includes(6)||ids.includes(1);
    const guard=ids.indexOf(2),dodge=ids.indexOf(3),charge=ids.indexOf(5);
    const power=id=>id===1||id===6;
    let kind='exchange',label='兵刃交擊',defender=-1;
    if(ids.every(id=>[2,3,5].includes(id))){
      kind='wait';label=charge>=0?'凝神蓄力':'伺機而動';
    }else if(guard>=0){
      defender=guard;
      if(power(ids[1-guard])){kind='break';label='重擊破防';}
      else{kind='parry';label=ids.includes(4)?'撥槍反擊':'格擋反擊';}
    }else if(dodge>=0){
      defender=dodge;
      if(ids.includes(1)){kind='riposte';label='俯身反擊';}
      else if(hit){kind='pursuit';label=ids.includes(4)?'突刺追擊':'無雙擦擊';}
      else{kind='miss';label='閃身避開';}
    }else if(charge>=0){
      kind='interrupt';label='蓄力中斷';defender=charge;
    }else if(ids.every(power)){
      kind='lock';label=ids.every(id=>id===6)?'無雙對決':'雙兵角力';
    }
    const counter=kind==='parry'||kind==='riposte';
    const direct=kind==='interrupt'||kind==='pursuit';
    const stop=hit?(heavy?98:62):0;
    const slow=kind==='lock'?420:counter?215:heavy?170:75;
    const fallen=action.units.map(unit=>unit.hp===0);
    return {ids,kind,label,defender,counter,direct,hit,clash,heavy,stop,slow,fallen,knockout:fallen.some(Boolean),
      variant:(action.round-1)%3,resolve:counter?.424:direct?.415:kind==='lock'?.383:impact};
  }
  // A short hold belongs to the motion clock only. Sparks and sound keep running.
  function timeline(ms,hold){
    const age=ms-impact*duration;
    return {t:clamp((ms-Math.min(hold,Math.max(0,age)))/duration),age};
  }
  // Slow the first few frames after contact, then restore full speed smoothly.
  // Spark age is wall time. Resolution follows the counter or the end of the bind.
  function sequence(ms,fx,reduce=false){
    if(fx.kind==='wait')return {t:clamp(ms/1650),age:ms-1650*impact};
    const hold=reduce?0:fx.stop,age=ms-impact*duration;
    if(age<=hold||reduce)return timeline(ms,hold);
    const slowEnd=fx.kind==='lock'?.384:.432;
    const span=(slowEnd-impact)*duration+fx.slow;
    const f=clamp((age-hold)/span);
    return {t:clamp((ms-hold-fx.slow*f*(1.15-.15*f))/duration),age};
  }
  function pulse(t,a,b,c,d){
    return smooth(a,b,t)*(1-smooth(c,d,t));
  }
  function performancePose(fx,i,t,hurt){
    const move=fx.ids[i],swing=[0,1,4,6].includes(move);
    const reach=fx.direct?fx.resolve:impact;
    const advance=clamp((t-.135)/(reach-.135));
    const recovery=clamp((t-reach)/.208);
    const attackPhase=.56*advance+.44*recovery;
    const strike=fx.counter&&fx.defender===i;
    const attackWeight=swing?pulse(t,.14,.243,reach+.09,reach+.208):0;
    const guard=move===2?pulse(t,.144,.274,.36,.412):0;
    const impactPhase=clamp((t-(fx.resolve??impact))/.19);
    const hitWeight=hurt?pulse(impactPhase,0,.19,.61,1):0;
    const fall=fx.knockout&&fx.fallen[i]?clamp((t-.538)/.37):0;
    const salute=fx.knockout&&!fx.fallen[i]?clamp((t-.649)/.351):0;
    return {attackPhase,attackWeight,guard,impactPhase,hitWeight,fall,salute,
      returnPhase:strike?clamp((t-.357)/.12):0};
  }
  function travelTime(fx,t){
    if(fx?.kind==='wait')return 0;
    if(!fx?.knockout||t<=.495)return t;
    const f=clamp((t-.495)/.15);
    return .495+.15*f*(1-.5*f);
  }
  function duelPose(fx,index,t){
    const id=fx.ids[index],defends=fx.defender===index;
    const counter=defends&&fx.counter;
    const bind=fx.kind==='lock';
    const variant=(fx.variant+index)%3;
    const settle=fx.direct?fx.resolve:bind?.383:impact;
    const recoil=pulse(t,settle,settle+.029,settle+.04,.519);
    const returnBlow=pulse(t,.37,.424,.429,.515);
    const guard=id===2?pulse(t,.19,.329,.36,.423):0;
    const duck=id===3?pulse(t,.246,.342,.37,fx.kind==='miss'?.505:.435):0;
    const broken=defends&&(fx.kind==='break'||fx.kind==='interrupt'||fx.kind==='pursuit');
    const shocked=broken?recoil:0;
    const strike=counter?returnBlow:0;
    const deflect=fx.kind==='parry'&&!defends?recoil:0;
    const stagger=!defends&&fx.counter?pulse(t,.424,.45,.465,.54):0;
    const push=bind?pulse(t,.36,.365,.378,.39):0;
    const brace=fx.kind==='wait'?pulse(t,0,.32,.68,1):0;
    const loading=id===5?pulse(t,.05,.31,fx.direct?.409:.35,.49):0;
    const swing=[0,1,4,6].includes(id);
    const weight=index===0?1:.78;
    const wind=swing?pulse(t,.115+index*.014,.278,.284,impact):0;
    const follow=swing?pulse(t,settle,settle+.052,settle+.056,.54+(1-index)*.022):0;
    const attack=swing?pulse(t,id===4?.31:.279,impact,settle,.503):0;
    const slash=variant===1?-1:1;
    const miss=fx.kind==='riposte'&&!defends;
    return {
      guard,duck,shocked,strike,stagger,push,brace,loading,wind,follow,attack,
      lean:guard*.16+shocked*.41+stagger*.32-duck*.88-strike*.28-push*.1-loading*.12,
      twist:slash*(wind*.19-follow*.28)+guard*.29-duck*.33+strike*.51,
      pitch:guard*.47+duck*.17-strike*.41+shocked*.39+deflect*.61+
        loading*.27+stagger*.24+(miss?.31*attack:0)+(variant-1)*.09*wind,
      sweep:slash*(wind*.44-follow*.49)*weight+strike*.31-guard*.22,
      reach:(id===4?.34*attack-.27*wind:0)-guard*.085-shocked*.27+strike*.26,
      rise:-duck*.32+guard*.18+loading*.09+strike*.13+deflect*.19,
      trail:swing?pulse(t,.258,.31,.419,.51):strike,
      bind:fx.clash?pulse(t,.292,.36,settle,fx.kind==='parry'?.395:.435):0
    };
  }
  // Cubic Hermite waypoints [time, lateral position, depth, heading].
  // A continuous tangent avoids snapping through the two half turns.
  const keys=[
    [0,-2.82,0,-.2],[.105,-3.07,.06,-.21],[.23,-2.79,.32,-.14],
    [impact,-2.02,.54,0],[.48,.25,.73,0],[.57,1.91,.73,.25],
    [.635,2.61,0,Math.PI/2],[.705,1.87,-.95,2.9],
    [.81,-.63,-1.06,Math.PI],[.89,-2.39,-.93,3.47],
    [.94,-2.99,-.52,4.8],[1,-2.82,0,2*Math.PI-.2]
  ];
  function route(t){
    let k=0;
    while(k<keys.length-2&&t>keys[k+1][0])k++;
    const a=keys[k],b=keys[k+1],prev=keys[k-1],next=keys[k+2];
    const dt=b[0]-a[0],f=(t-a[0])/dt;
    return [1,2,3].map(i=>{
      const m=prev?(b[i]-prev[i])/(b[0]-prev[0]):0;
      const n=next?(next[i]-a[i])/(next[0]-a[0]):0;
      return a[i]+(b[i]-a[i])*f*f*(3-2*f)+dt*f*(1-f)*(m*(1-f)-n*f);
    });
  }
  const distance=[0];
  for(let i=1;i<=400;i++){
    const [x,z]=route(i/400),[px,pz]=route((i-1)/400);
    distance.push(distance[i-1]+Math.hypot(x-px,z-pz));
  }
  function stride(t){
    const i=Math.min(399,Math.floor(t*400));
    return (distance[i]+(distance[i+1]-distance[i])*(t*400-i))/2.15;
  }
  // In stance the hoof travels backward at ground speed. During recovery it
  // folds up, then reaches forward. Hind legs flex in the opposite direction.
  function leg(phase,front,upperX,upperY,height){
    const stance=.31,p=phase-Math.floor(phase),swing=p>=stance;
    const u=(p-stance)/(1-stance);
    const lift=swing?Math.sin(Math.PI*u)**2:0;
    const dx=(front>0?0:-.25)+2.15*stance*(.5-(swing?1-smooth(0,1,u):p/stance));
    const down=height-lift*(front>0?.43:.31);
    const a=Math.hypot(upperX,upperY),b=Math.hypot((front>0?.061:-.05),.693);
    const flex=-front*Math.acos(Math.max(-1,Math.min(1,(dx*dx+down*down-a*a-b*b)/(2*a*b))));
    const hip=Math.atan2(dx,down)-Math.atan2(b*Math.sin(flex),a+b*Math.cos(flex));
    const rest=Math.atan2(upperX,-upperY);
    return {hip:hip-rest,knee:flex+rest-Math.atan2(front>0?.061:-.05,.693),dx,lift};
  }
  const api={sequence,duelPose,performancePose,travelTime,pulse,duration,impact,contact,timeline,route,stride,leg,smooth};
  if(typeof module==='object')module.exports=api;
  else root.DuelMotion=api;
})(globalThis);
