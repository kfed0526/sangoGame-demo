// Scene coordinates follow the 1536 × 1024 paintings. Only the transparent
// foreground is redrawn, so file:// play needs no canvas pixel access.
(()=>{
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const visible=new Set(),tau=Math.PI*2;
  const phase=n=>n-Math.floor(n);
  const fog=document.createElement('canvas');
  fog.width=256;fog.height=96;
  const brush=fog.getContext('2d');
  brush.scale(1,.375);
  const haze=brush.createRadialGradient(128,128,0,128,128,128);
  haze.addColorStop(0,'#fffef2');haze.addColorStop(1,'#fffef200');
  brush.fillStyle=haze;brush.fillRect(0,0,256,256);

  function mist(c,t,x,y,width,height,opacity){
    for(let i=0;i<14;i++){
      const p=phase(t/(22+i*.8)+i*.618);
      c.globalAlpha=opacity*Math.sin(p*Math.PI);
      c.drawImage(fog,x+width*(p-.25),y+height*(.23*Math.sin(i*7+t*.26)-.5),width*.5,height);
    }
    c.globalAlpha=1;
  }
  const leaf=new Path2D('M0 14 L-3 5 -13 3 -9 -1 -13 -8 -4 -6 0 -16 4 -6 13 -8 9 -1 13 3 3 5 Z');
  function leaves(c,t,petal){
    for(let i=0;i<22;i++){
      const p=phase(i*.347+t/(8+i%6)),size=.55+.42*Math.sin(i*11);
      const x=(i%3===0?1210:10)+i*12+340*p+70*Math.sin(t*.94+i);
      c.save();
      c.translate(x,1100*p-45+26*Math.cos(i+t*1.5));
      c.rotate(i+t*.93);c.scale(size,size*(.18+.82*Math.abs(Math.sin(t*2+i))));
      c.globalAlpha=.9*Math.min(1,p*12,(1-p)*8);
      if(petal){
        c.fillStyle=i%2?'#ffd3dd':'#ff98ae';
        c.beginPath();c.ellipse(0,0,7,14,.5,0,tau);c.fill();
      }else{
        c.fillStyle=['#ffae35','#d83e0b','#ff6322'][i%3];c.fill(leaf);
      }
      c.restore();
    }
  }
  function water(c,t,pond){
    // Ripple bands align with the canal lanterns or the pool below the falls.
    const lights=pond?[835,950,1090,1260,1390]:[575,717,830,968,1100,1180,1350];
    for(let i=0;i<132;i++){
      const p=phase(i*.618+t*.095),x=lights[i%lights.length]+78*Math.sin(i*71+t*1.6);
      const y=pond?770+113*p:700+269*p;
      if(!pond&&x<585&&y>755)continue;
      c.globalAlpha=(.28+.2*Math.sin(t*3+i))*Math.sin(Math.PI*p);
      c.fillStyle=pond?'#d5fffa':i%3?'#ffc277':'#e9e2ff';
      c.beginPath();c.ellipse(x,y,6+16*p,1.1+p,Math.sin(i+t)*.06,0,tau);c.fill();
    }
    c.globalAlpha=1;
    if(!pond)return;
    for(const [x,y,h,w] of [[1157,195,222,24],[1110,375,348,21],[1018,406,328,12],[933,513,204,11],[868,381,105,12]]){
      for(let i=0;i<13;i++){
        const p=phase(i*.37+t*290/h);
        c.globalAlpha=.34*Math.sin(Math.PI*p);
        c.fillStyle='#efffff';
        c.fillRect(x+Math.sin(i*11)*w-19*p,y+p*h,2+i%4,20+i%5*6);
      }
    }
    c.globalAlpha=1;
  }
  const craneBody=new Path2D('M-36 3 Q-14 -9 5 -5 C18 -1 28 -6 36 -10 Q42 -15 47 -10 Q45 -7 39 -8 Q25 -3 14 2 Q-4 11 -36 3');
  const wing=new Path2D('M10 2 Q16 -20 3 -38 Q-4 -52 -22 -59 Q-14 -44 -20 -30 Q-24 -13 -11 1 Z');
  const plumage=brush.createLinearGradient(0,0,0,-55);
  plumage.addColorStop(0,'#cfcbc1');plumage.addColorStop(.44,'#fffff7');plumage.addColorStop(1,'#eee6dc');
  function flap(c,angle,far){
    c.save();c.translate(-6,0);
    // Foreshorten each wing as it passes through the horizontal glide.
    const lift=Math.sin(angle),stretch=Math.cos(angle);
    c.transform(1,0,(far?.29:-.24)*stretch,lift*(far?.79:1)+(far?.11:-.11),0,0);
    c.fillStyle=far?'#cdcfc8':plumage;c.fill(wing);
    for(let j=0;j<13;j++){
      const y=-12-j*3.5,x=-13-Math.sin(j*.28)*4;
      const length=11+7*Math.sin(j*.29);
      c.fillStyle=j<7?(j%2?'#353d46':'#222d35'):(j%2?'#eee4ce':'#fffdf4');
      c.beginPath();c.moveTo(x+7,y+3);
      c.quadraticCurveTo(x-3,y+3,x-length,y+4-j*1.3);
      c.quadraticCurveTo(x-5,y-5,x+6,y-3);c.fill();
    }
    c.restore();
  }
  function cranes(c,t){
    for(let i=0;i<3;i++){
      const u=phase(t/23+.29-i*.059),angle=3.6*t+i*2;
      c.save();
      c.translate(1780*u-120,341+43*i-156*u+17*Math.sin(6*u+i)+5*Math.sin(angle));
      const scale=.91-i*.16;
      c.scale(scale,scale);
      flap(c,angle,true);
      c.rotate(-.115);
      c.fillStyle='#393431';c.fillRect(-65,1,40,1.7);c.fillRect(-60,4,37,1.3);
      c.fillStyle='#fff8e7';c.fill(craneBody);
      c.strokeStyle='#383334';c.lineWidth=2.6;
      c.beginPath();c.moveTo(17,0);c.quadraticCurveTo(31,-4,40,-10);c.stroke();
      c.fillStyle='#342822';c.beginPath();c.moveTo(44,-11);c.lineTo(67,-12);c.lineTo(44,-8);c.fill();
      c.fillStyle='#d53a1f';c.fillRect(38,-13,7,3);
      flap(c,angle,false);
      c.restore();
    }
  }
  function draw(canvas,t){
    const c=canvas.getContext('2d');
    const w=Math.min(1536,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2)));
    if(!w||!c)return;
    if(canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*2/3);}
    c.setTransform(w/1536,0,0,canvas.height/1024,0,0);
    c.clearRect(0,0,1536,1024);
    switch(canvas.dataset.region){
      case 'mountain':
        mist(c,t,140,332,1000,140,.21);mist(c,t,390,661,1180,176,.22);leaves(c,t,false);break;
      case 'river':
        mist(c,t,230,280,1030,85,.11);water(c,t,false);break;
      case 'clouds':
        water(c,t,true);mist(c,t,45,392,920,115,.18);mist(c,t,690,742,825,110,.24);
        cranes(c,t);leaves(c,t,true);break;
    }
  }
  let frame=0,last=-100;
  function tick(now){
    frame=0;
    if(!visible.size||document.hidden||reduced.matches)return;
    if(now-last>=(window.sangoLite?100:1000/30-1)){
      const modal=document.querySelector('#travel-view dialog[open]');
      for(const canvas of visible)if(!modal||modal.contains(canvas))draw(canvas,now/1000);
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function wake(){if(!frame)frame=requestAnimationFrame(tick);}
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.target.isConnected)visible.add(e.target);
      else visible.delete(e.target);
    }
    wake();
  });
  function refresh(){
    observer.disconnect();visible.clear();
    for(const canvas of document.querySelectorAll('#travel-view canvas')){
      if(!reduced.matches)observer.observe(canvas);
    }
  }
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',wake);
  window.travelScenes={refresh};
})();
