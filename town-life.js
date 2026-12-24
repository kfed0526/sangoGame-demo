(()=>{
  'use strict';
  const canvas=document.getElementById('town-life'),c=canvas.getContext('2d');
  const button=document.getElementById('town-motion'),detail=document.getElementById('town-detail');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=Math.PI*2;
  function oval(x,y,w,h,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill();
  }
  function line(x,y,a,b,width,color){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
  }
  // Street routes are in the coordinates of the 900 x 506 painted backdrop.
  const paths=[
    [[86,289],[199,299],[313,285],[371,255],[415,245],[483,246],[537,263],[594,283],[686,288],[742,275]],
    [[216,146],[286,159],[343,185],[376,209],[410,221],[480,220],[521,205],[561,181],[604,155],[651,151]],
    [[400,105],[393,152],[408,184],[397,215],[397,255],[415,291],[405,340],[411,382]],
    [[495,111],[485,172],[502,206],[523,233],[491,277],[464,292],[469,340],[467,380]]
  ].map(points=>{
    let total=0;
    const stops=points.map(([x,y],i)=>{
      if(i)total+=Math.hypot(x-points[i-1][0],y-points[i-1][1]);
      return {x,y,d:total};
    });
    return {stops,total};
  });
  const coats=['#265660','#a84327','#5e3e62','#255345','#b67024'];
  function walker(t,i){
    const {stops,total}=paths[i%4];
    const at=(t*(11+i%4*1.8)+total*(i*.387+.15))%(2*total);
    const d=Math.min(at,2*total-at);
    const j=stops.findIndex((p,k)=>k>0&&p.d>=d);
    const a=stops[j-1],b=stops[j],p=(d-a.d)/(b.d-a.d);
    const x=a.x+(b.x-a.x)*p,y=a.y+(b.y-a.y)*p;
    const size=.56+y/575,step=Math.sin(t*6.4+i),coat=coats[i%coats.length];
    c.save();c.translate(x,y);c.scale((at>total?-1:1)*size,size);
    oval(2,0,9,2.6,'#30140855');
    for(const side of [-1,1]){
      const foot=side*step*4;
      line(0,-9,foot,-1,3,'#34201c');line(foot,-1,foot+2,-1,2,'#211412');
    }
    c.translate(0,-Math.abs(step)*.8);
    c.fillStyle=coat;c.strokeStyle='#462a20';c.lineWidth=1;
    c.beginPath();c.moveTo(-3,-20);c.lineTo(4,-20);c.lineTo(6,-6);c.lineTo(-6,-6);c.closePath();c.fill();c.stroke();
    line(-4,-12,4,-12,1.8,'#edbc69');line(-2,-19,3,-14,1.5,'#f7dfb6');
    line(-2,-17,-2-step*4,-11,4,coat);
    oval(0,-24,5.8,6.2,'#261b17');oval(2,-23,4.4,4.5,'#edb882');
    oval(-1,-27,5.8,3.2,'#30221d');oval(-2,-31,2.8,2.6,'#231714');
    line(-4,-29,0,-29,1.2,'#e6ac57');
    c.restore();
  }
  function flag(x,y,t){
    c.save();c.translate(x,y);
    for(let i=0;i<24;i++){
      const wave=i*.14*Math.sin(t*3-i*.28+x);
      c.fillStyle=i===0||i===23?'#efbd5f':'#9c201b';
      c.fillRect(i,wave,1.3,16-i*.13);
      c.fillStyle='#e8a940';c.fillRect(i,wave,1.3,1);c.fillRect(i,wave+15-i*.13,1.3,1);
      if(Math.abs(i-10)<5)c.fillRect(i,wave+3+Math.abs(i-10),1.3,9-2*Math.abs(i-10));
    }
    c.restore();
  }
  function paint(t){
    c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,900,506);
    const hour=(new Date().getUTCHours()+8)%24;
    if(hour>=18||hour<6){
      c.fillStyle='#12194578';c.fillRect(0,0,900,506);
      c.globalCompositeOperation='lighter';
      for(const [x,y] of [[447,78],[688,216],[762,235],[818,226],[418,357],[562,360],[224,217],[777,96]]){
        const light=c.createRadialGradient(x,y,0,x,y,36+3*Math.sin(t*3+x));
        light.addColorStop(0,'#ff8d2990');light.addColorStop(1,'#ff781000');
        c.fillStyle=light;c.fillRect(x-40,y-40,80,80);
      }
      c.globalCompositeOperation='source-over';
    }
    for(let i=0;i<12;i++){
      const age=(t*.21+i/12)%1;
      const x=562+age*(32+12*Math.sin(t*.6+age*4)),y=292-54*age;
      const smoke=c.createRadialGradient(x,y,0,x,y,6+16*age);
      smoke.addColorStop(0,'rgba(238,232,223,'+(.58*(1-age))+')');smoke.addColorStop(1,'#e1d8c900');
      c.fillStyle=smoke;c.fillRect(x-24,y-24,48,48);
    }
    for(const [x,y] of [[355,409],[492,409],[694,299],[750,359],[876,302]])flag(x,y,t);
    for(let i=0;i<10;i++)walker(t,i);
  }
  let visible=false,running=!reduced.matches,frame=0,last=0,elapsed=0;
  function animate(now){
    if(now-last>(window.sangoLite?100:40)){elapsed+=Math.min(120,now-last);paint(elapsed/1000);last=now;}
    frame=requestAnimationFrame(animate);
  }
  function update(){
    cancelAnimationFrame(frame);
    button.textContent=running?'暫停':'播放';
    button.setAttribute('aria-pressed',String(running));
    if(!last)paint(0);
    last=performance.now();
    if(visible&&running&&!document.hidden&&!detail.open)frame=requestAnimationFrame(animate);
  }
  button.onclick=()=>{running=!running;update();};
  reduced.addEventListener('change',()=>{running=!reduced.matches;update();});
  document.addEventListener('visibilitychange',update);
  new MutationObserver(update).observe(detail,{attributes:true,attributeFilter:['open']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe(canvas);
  update();
})();
