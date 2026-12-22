// The Blender rig faces local +X. Rider and tack share the animated body transform.
window.createDuelScene=async function(canvas){
  'use strict';
  const T=window.THREE, V=(...a)=>new T.Vector3(...a), pi=Math.PI;
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,2.81,-2.81,.1,60);
  cam.position.set(0,3,15);cam.lookAt(0,1.57,0);
  scene.add(new T.HemisphereLight(0xfff3df,0xab7760,1.52));
  for(const [x,y,z,power,color] of [[4,6,-4,3.8,0xffd195],[-3,5,6,2,0xffe3bf],[4,2,5,.84,0xcadfff]]){
    const light=new T.DirectionalLight(color,power);
    light.position.set(x,y,z);scene.add(light);
  }
  const sphere=new T.SphereGeometry(1,20,14);
  const gold=0xeab04d,steel=0xd4e5ee,leather=0x49231a;
  const mats=new Map();
  function add(parent,obj,x=0,y=0,z=0){
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  const group=(p,...v)=>add(p,new T.Group(),...v);
  function mesh(p,shape,color,...pos){
    if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,metalness:[gold,steel].includes(color)?.56:.09,roughness:.52,side:T.DoubleSide}));
    return add(p,new T.Mesh(shape,mats.get(color)),...pos);
  }
  function makeRein(body,ring,side){
    const start=ring.position.clone();
    const path=new T.CatmullRomCurve3([start.clone(),V(1.19,1.78,side*.32),
      V(.83,1.87,side*.435),V(.51,2.12,side*.43),V(.25,2.04,side*.35)]);
    const tube=new T.TubeGeometry(path,18,.011,7,false);
    const strap=mesh(body,tube,leather);
    strap.frustumCulled=false;
    const pos=tube.attributes.position,rest=pos.array.slice(),delta=V();
    // Follow the animated bit and let the displacement decay toward the saddle.
    return ()=>{
      body.worldToLocal(ring.getWorldPosition(delta)).sub(start);
      for(let i=0;i<pos.count;i++){
        const weight=(1-Math.floor(i/8)/18)**2;
        pos.setXYZ(i,rest[3*i]+delta.x*weight,rest[3*i+1]+delta.y*weight,rest[3*i+2]+delta.z*weight);
      }
      pos.needsUpdate=true;
    };
  }
  const shade=document.createElement('canvas');shade.width=shade.height=128;
  const ctx=shade.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'rgba(35,15,4,.86)');gradient.addColorStop(1,'rgba(35,15,4,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const dustCanvas=document.createElement('canvas');
  dustCanvas.width=dustCanvas.height=64;
  const dustBrush=dustCanvas.getContext('2d');
  for(let j=0;j<80;j++){
    const x=32+Math.sin(j*2.4)*j*.27,y=32+Math.cos(j*2.4)*j*.27;
    const cloud=dustBrush.createRadialGradient(x,y,0,x,y,10);
    cloud.addColorStop(0,'#ffffff56');cloud.addColorStop(1,'#ffffff00');
    dustBrush.fillStyle=cloud;dustBrush.fillRect(0,0,64,64);
  }
  const dustMap=new T.CanvasTexture(dustCanvas);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false});
  const [mountHorse,mountRider]=await Promise.all([
    window.loadDuelHorse(),window.loadDuelRiders(renderer.capabilities.getMaxAnisotropy())
  ]);
  // A world-space ribbon joins the actual heel and tip of the moving blade.
  // Keep a short time window rather than a fixed number of rendered frames.
  function bladeTrail(right){
    const count=20,points=new Float32Array(count*9),colors=new Float32Array(count*12);
    const geo=new T.BufferGeometry(),order=[];
    for(let n=0;n<count-1;n++){
      for(let strip=0;strip<2;strip++){
        const i=n*3+strip;order.push(i,i+1,i+3,i+1,i+4,i+3);
      }
    }
    geo.setIndex(order);
    geo.setAttribute('position',new T.BufferAttribute(points,3));
    geo.setAttribute('color',new T.BufferAttribute(colors,4));
    const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,
      side:T.DoubleSide,blending:T.AdditiveBlending});
    const ribbon=add(scene,new T.Mesh(geo,mat));
    ribbon.frustumCulled=false;
    const history=[],tint=right?[1,.154,.043]:[.055,.91,.57];
    return (weapon,time,power)=>{
      if(power<=0||preference.matches){history.length=0;ribbon.visible=false;return;}
      const heel=weapon.localToWorld(V(1.37,0,0));
      const tip=weapon.localToWorld(V(2.39,right?0:.172,0));
      history.unshift({heel,tip,time});
      while(history.length>count||time-history.at(-1).time>.145)history.pop();
      ribbon.visible=history.length>1;
      history.forEach(({heel,tip,time:sample},n)=>{
        const opacity=power*(1-(time-sample)/.145)**2*(n===history.length-1?0:1);
        heel.toArray(points,n*9);
        heel.clone().lerp(tip,.8).toArray(points,n*9+3);
        tip.toArray(points,n*9+6);
        colors.set([...tint,0,...tint,.81*opacity,...tint,0],n*12);
      });
      geo.setDrawRange(0,Math.max(0,history.length-1)*12);
      geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;
    };
  }
  const {smooth,route,stride,duelPose,pulse}=window.DuelMotion;
  const restPose={ids:[0,0],kind:'idle',variant:0};
  function mount(right){
    const root=group(scene),body=group(root),legs=[],reins=[];
    const near=right?-1:1;
    const ground=add(root,new T.Mesh(new T.PlaneGeometry(4.45,4.6),shadow),-.13,.012);
    ground.rotation.x=-pi/2;
    const horse=mountHorse(body,right);
    const saddle=horse.bone('Saddle');
    for(const side of [-1,1]){
      const head=horse.bone('Head');
      const ring=mesh(body,new T.TorusGeometry(.037,.006,8,20),gold,1.571,1.987,.128*side);
      ring.rotation.y=.12;
      reins.push(makeRein(body,ring,side));
      head.updateWorldMatrix(true,false);
      head.attach(ring);
      for(const front of [-1,1]){
        const hoof=horse.bone((front===1?'Front':'Back')+(side===1?'L':'R')+'Hoof');
        const contact=add(root,new T.Mesh(new T.PlaneGeometry(.62,1.7),shadow));
        contact.rotation.x=-pi/2;
        legs.push({contact,hoof});
      }
    }
    const {seat,man,face,cape,weapon,arms,update,gesture,dismount}=mountRider(body,right);
    const landing=add(root,new T.Mesh(new T.PlaneGeometry(3.6,2.7),shadow),-.5,.014,1.24*near);
    landing.rotation.x=-pi/2;
    const cloud=add(root,new T.Sprite(new T.SpriteMaterial({map:dustMap,color:0xffdcaa,
      transparent:true,depthWrite:false})), -.5,.24,1.63*near);
    // Release a small dust puff in world space as each hoof leaves the ground.
    for(const limb of legs){
      limb.dust=add(scene,new T.Sprite(new T.SpriteMaterial({
        map:dustMap,color:0xffd4a4,transparent:true,depthWrite:false,
        blending:T.AdditiveBlending
      })));
      limb.dust.visible=false;
      limb.grounded=false;
    }
    const trail=bladeTrail(right);
    const idleOffset=right?2.47:0;
    function pose(time,t,move,hurt,collision){
      const index=Number(right);
      const p=duelPose(collision||restPose,index,t);
      const motion=window.DuelMotion;
      const act=motion.performancePose(collision||restPose,index,t,hurt);
      const travel=motion.travelTime(collision,t);
      const brake=collision?.knockout?smooth(.502,.645,t):0;
      landing.visible=act.fall>.32;
      landing.scale.setScalar(smooth(.32,.685,act.fall));
      const dustAge=(act.fall-.68)/.32;
      cloud.visible=dustAge>0&&dustAge<1&&!preference.matches;
      if(cloud.visible){
        cloud.scale.set(1.5+dustAge*2,.58+dustAge,1);
        cloud.material.opacity=.86*(1-dustAge)**2;
      }
      const idle=time*(right?2.26:2.05)+idleOffset;
      const gather=pulse(travel,0,.095,.11,.21);
      const speed=pulse(travel,.1,.235,.86,1)*(1-brake);
      const cycles=stride(travel)+(right?.19:0),beat=cycles*2*pi;
      const {attack,wind,follow}=p;
      const hit=hurt&&!collision?.counter&&!['break','interrupt','pursuit'].includes(collision?.kind)?pulse(t,collision?.resolve??.36,collision?.kind==='lock'?.42:.398,.425,.515):0;
      const [x,z,yaw]=route(travel);
      const turn=(pulse(travel,.56,.63,.64,.72)+pulse(travel,.875,.93,.945,1))*(1-brake);
      const spook=p.shocked*(collision?.heavy?1:.48)+p.stagger*.43;
      root.position.set(near*(x-.205*spook),0,near*z);
      root.rotation.y=pi*index+(yaw+(right?.4*(1-speed):0))*(1-brake)-near*.065*brake;
      const bounce=.056*Math.cos(beat-.6)-.035;
      body.position.y=.009*Math.sin(idle)+speed*bounce-.058*gather+.107*spook;
      body.rotation.z=.119*spook-.044*turn+.026*speed*Math.sin(beat-.8);
      body.rotation.x=-.126*turn;
      horse.animate(time,cycles,speed,turn,spook);
      for(const followBit of reins)followBit();
      for(const limb of legs){
        const {contact,dust,hoof}=limb;
        const toe=root.worldToLocal(hoof.localToWorld(V(0,.25,0)));
        contact.position.set(toe.x,.018,toe.z);
        contact.visible=toe.y<.095;
        if(!limb.grounded&&contact.visible&&speed>.72){
          dust.position.copy(root.localToWorld(contact.position.clone()));
          limb.kick=t;
        }
        limb.grounded=contact.visible;
        const age=(t-limb.kick)/.125;
        dust.visible=age>=0&&age<1;
        if(dust.visible){
          dust.position.y=.04+.27*age;
          dust.material.opacity=.62*(1-age)**2;
          dust.scale.set(.52+age*1.15,.27+.7*age,1);
        }
        if(t===0||t===1)limb.kick=undefined;
      }
      // The seat follows the saddle, with a small lag at the waist and head.
      const heavy=move===1||move===6;
      body.worldToLocal(saddle.getWorldPosition(seat.position));
      seat.position.y+=.199+speed*(.031+.029*Math.sin(beat-.95));
      man.position.y=seat.position.y-.054*p.duck;
      man.position.x=seat.position.x-.138*p.shocked+.056*p.strike;
      man.rotation.z=hit*.38-speed*(.133+.036*Math.sin(beat))+
        wind*(heavy?.125:.087)-attack*.13-follow*.115+p.lean-.029*(1-speed)*Math.sin(idle);
      man.rotation.y=near*(wind*.14-attack*.19-follow*.12+p.twist);
      face.rotation.z=speed*.064+hit*.12+Math.sin(idle)*.014+p.duck*.57+p.stagger*.13;
      cape.rotation.z=-.78*man.rotation.z-.045*Math.sin(time*5)-.14*speed;
      // The tip arcs back first. On parries and clashes, aim both edges at
      // the same world-space point, transformed into each rider's frame.
      const backswing=[.18,.325,.26,-.28,-.24,.22,.35][move];
      const finish=[-.28,-.45,.31,-.28,-.06,.12,-.48][move];
      weapon.rotation.set(0,.234*near+near*(wind*.37-follow*.25+p.sweep),
        (right?.27:.31)+wind*backswing+attack*([-.27,-.35,.72,-.42,-.13,.45,-.32][move])+finish*follow+p.pitch);
      weapon.position.set(.39-wind*.115+attack*.104+p.reach+.168*p.guard,
        .48+wind*(heavy?.13:.07)+attack*.105-follow*.057+p.rise,near*(.447+.143*p.guard));
      const signature=right?'HalberdRush':'CrescentCut';
      gesture(signature,act.attackPhase,act.attackWeight*(move===4?.38:.82));
      gesture('Guard',smooth(.16,.48,t),act.guard*.69);
      gesture(signature,act.returnPhase,pulse(act.returnPhase,0,.25,.68,1)*.68);
      gesture('Hit',act.impactPhase,act.hitWeight*.75);
      gesture('Salute',act.salute,smooth(0,.22,act.salute));
      if(p.bind>0){
        const direction=man.worldToLocal(collision.point.clone()).sub(weapon.position).normalize();
        const aim=new T.Quaternion().setFromUnitVectors(V(1,0,0),direction);
        weapon.quaternion.slerp(aim,p.bind);
      }
      if(collision?.counter||collision?.direct){
        const counter=collision.counter;
        if(counter===(index===collision.defender)){
          // Aim across the gap between lanes as the opponent rides past.
          const drive=counter?p.strike:pulse(t,.345,.415,.42,.496);
          weapon.position.y+=drive*.18;
          const target=V(-near*x,2.66,-near*z);
          const toRival=man.worldToLocal(target).sub(weapon.position).normalize();
          weapon.quaternion.slerp(new T.Quaternion().setFromUnitVectors(V(1,0,0),toRival),drive);
        }else if(counter){
          const knocked=pulse(t,.369,.409,.436,.513);
          weapon.position.x-=knocked*.25;
          weapon.rotation.y-=near*knocked*.66;
          weapon.rotation.z+=knocked*.44;
        }
      }
      // Two-link arm solve: shoulder and grip stay fixed; pole directs elbow outward.
      for(const {hand,start,pole,upper,forearm} of arms){
        const grip=hand.position.clone().applyQuaternion(weapon.quaternion).add(weapon.position);
        const axis=grip.clone().sub(start),length=axis.length();
        axis.normalize();
        const bend=pole.clone().addScaledVector(axis,-axis.dot(pole)).normalize();
        const elbow=start.clone().lerp(grip,.5).addScaledVector(bend,Math.sqrt(Math.max(.007,.45**2-(length/2)**2)));
        forearm.position.copy(elbow);
        for(const [bone,end,rest] of [[upper,elbow,.505],[forearm,grip,.434]]){
          const delta=end.clone().sub(bone.position);
          bone.scale.y=delta.length()/rest;
          bone.quaternion.setFromUnitVectors(V(0,-1,0),delta.normalize());
        }
      }
      update(time,speed,hit+p.shocked);
      if(act.fall>0)dismount(act.fall);
      trail(weapon,time,p.trail);
    }
    return pose;
  }
  const poses=[mount(false),mount(true)];
  const flares=[0xff7127,0xffbc49,0xfff2c4].map(color=>new T.MeshBasicMaterial({
    color,transparent:true,blending:T.AdditiveBlending,depthWrite:false
  }));
  const sparks=Array.from({length:64},(_,i)=>{
    const angle=i*2.39996,velocity=1.4+(i*7%19)*.28;
    const vx=Math.cos(angle)*velocity,vy=Math.sin(angle)*velocity*.78+1.2;
    return {m:add(scene,new T.Mesh(sphere,flares[i%3])),vx,vy,life:.18+i%11*.025};
  });
  const glowMap=document.createElement('canvas');glowMap.width=glowMap.height=128;
  const brush=glowMap.getContext('2d'),gradientFX=brush.createRadialGradient(64,64,0,64,64,64);
  for(const [stop,color] of [[0,'#ffffff'],[.12,'#fff7ad'],[.34,'#ff8b2877'],[1,'#ff501000']])gradientFX.addColorStop(stop,color);
  brush.fillStyle=gradientFX;brush.fillRect(0,0,128,128);
  const flash=add(scene,new T.Sprite(new T.SpriteMaterial({
    map:new T.CanvasTexture(glowMap),depthWrite:false,blending:T.AdditiveBlending
  })));
  const light=add(scene,new T.PointLight(0xffc46b,0,4));
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const baseline=cam.position.clone(),look=V(0,1.57,0);
  const backdrop=canvas.parentElement;
  let previous=0,releaseAt=-1,wasReleased=false;
  function draw(time,t,action,state,age=-1){
    if(!action&&state.result&&state.contact?.knockout){
      action=state;t=1;age=3000;
    }
    const w=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.5)),h=Math.round(canvas.clientHeight*Math.min(devicePixelRatio,1.5));
    if(!w||!h)return;
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const fx=action?.contact,reduce=preference.matches;
    const strength=fx?.heavy?1.28:1;
    const lock=fx?.kind==='lock';
    const push=lock?pulse(t,.36,.365,.378,.388):0;
    const point=V(push*.072*Math.sin(age*.023),(fx?.heavy?2.79:2.61)+push*.045*Math.cos(age*.027),0);
    const collision=fx&&{...fx,point};
    if(!fx||t<previous){releaseAt=-1;wasReleased=false;}
    if(fx&&!wasReleased&&t>=fx.resolve&&(lock||fx.counter||fx.direct)){
      releaseAt=time;wasReleased=true;
    }
    previous=t;
    const recoilAge=releaseAt<0?Infinity:time-releaseAt;
    const seconds=lock&&wasReleased?recoilAge:age/1000;
    const impact=fx?.hit===true&&age>=0;
    const shakeTime=Math.min(fx?.kind==='riposte'||fx?.direct?Infinity:seconds,recoilAge);
    const drive=fx&&fx.kind!=='wait'&&!reduce;
    const lift=drive?pulse(t,.085,.244,.294,.38):0;
    const focus=drive?pulse(t,.29,.368,.431,.56):0;
    const pass=drive?pulse(t,.405,.53,.6,.82)*(fx.knockout?.28:1):0;
    const shake=impact&&!reduce?.038*strength*(1-smooth(0,.215,shakeTime)):0;
    const pan=pass*.53;
    cam.position.copy(baseline);
    cam.position.x+=pan-lift*.94+focus*.52+shake*Math.sin(122*seconds);
    cam.position.y+=-lift*.83+focus*.43+shake*Math.cos(93*seconds);
    cam.lookAt(look.set(pan,1.57+lift*.285+focus*.54,0));
    cam.zoom=1.04-.077*lift+focus*(lock?.374:.235)+pass*.058;
    cam.updateProjectionMatrix();
    backdrop.style.setProperty('--duel-pan',(-pan*2.4+lift*.76)+'%');
    backdrop.style.setProperty('--duel-scale',String(1+focus*.17+lift*.032+pass*.063));
    poses.forEach((pose,i)=>pose(time,t,action?.ids[i]??0,action?.damage[1-i],collision));
    const intensity=impact&&fx.clash?strength*(1-smooth(0,.17,seconds))+push*.31:0;
    flash.visible=intensity>0;
    light.intensity=intensity*(reduce?.42:3.6);
    if((fx?.counter||fx?.direct)&&recoilAge<.14){
      light.position.set((fx.defender===0?.9:-.9)*(fx.direct?-1:1),2.6,1);
      light.intensity=(reduce?.42:2.6)*(1-recoilAge/.14);
    }
    if(intensity){
      flash.position.copy(point);flash.position.z+=.32;
      flash.scale.setScalar((reduce?.55:1.45)*intensity);
      light.position.copy(point);light.position.z+=.65;
    }
    for(const {m,vx,vy,life} of sparks){
      m.visible=impact&&fx.clash&&seconds<life;
      if(!m.visible)continue;
      const fade=1-seconds/life;
      m.position.copy(point);
      m.position.x+=strength*vx*seconds;
      m.position.y+=strength*vy*seconds-6*seconds*seconds;
      m.position.z+=.28+Math.abs(vy)*seconds*.34;
      m.rotation.z=Math.atan2(vy*strength-12*seconds,vx*strength);
      m.scale.set((.04+Math.abs(vx)*.014)*fade,.009*fade,.009*fade);
    }
    renderer.render(scene,cam);
  }
  return draw;
};
