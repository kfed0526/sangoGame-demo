(()=>{
  'use strict';
  const $=id=>document.getElementById('town-'+id);
  const map=$('map'),view=$('view'),dialog=$('detail');
  const sites={hall:[50,13],academy:[20,18],treasury:[16,44],tavern:[82,42],
    farm:[16,69],smith:[63,68],barracks:[87,72],palace:[88,15]};
  const name=id=>id==='palace'?'皇宮':window.SangoCity.buildings[id].name;
  const labels={};
  let inside='',zoom=1,drag=null;
  for(const [id,[x,y]] of Object.entries(sites)){
    const b=document.createElement('button');
    b.type='button';b.className='town-site';b.dataset.site=id;
    b.style.left=x+'%';b.style.top=y+'%';
    b.addEventListener('click',()=>{
      if(id==='palace'){location.hash='palace';return;}
      inside=id;
      $('note').textContent='';
      dialog.showModal();
      window.sangoCityView.render();
    });
    labels[id]=b;map.append(b);
  }
  function resize(scale){
    const x=(view.scrollLeft+view.clientWidth/2)/map.offsetWidth;
    const y=(view.scrollTop+view.clientHeight/2)/map.offsetHeight;
    zoom=Math.min(2.5,Math.max(1,scale));
    map.style.width=zoom*100+'%';
    map.dataset.framed=String(zoom>1&&zoom<=1.5);
    view.scrollLeft=x*map.offsetWidth-view.clientWidth/2;
    view.scrollTop=y*map.offsetHeight-view.clientHeight/2;
    $('out').disabled=zoom===1;$('in').disabled=zoom===2.5;
  }
  $('out').onclick=()=>resize(zoom-.5);
  $('in').onclick=()=>resize(zoom+.5);
  $('fit').onclick=()=>resize(1);
  // The city is initially hidden on other routes. Wait for a measurable
  // viewport before centering the first mobile visit on the town square.
  if(window.ResizeObserver){
    const observer=new window.ResizeObserver(()=>{
      if(!view.clientWidth)return;
      observer.disconnect();
      if(window.matchMedia('(max-width: 800px)').matches&&zoom===1){
        resize(Math.max(1,Math.min(1.42,680/view.clientWidth)));
        $('status').textContent='左右滑動 · 點建築';
        view.scrollLeft=(map.offsetWidth-view.clientWidth)/2;
      }
    });
    observer.observe(view);
  }
  $('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{inside='';});
  window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();});
  view.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||e.target!==map)return;
    drag=[e.clientX+view.scrollLeft,e.clientY+view.scrollTop];
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove',e=>{
    if(drag){view.scrollLeft=drag[0]-e.clientX;view.scrollTop=drag[1]-e.clientY;}
  });
  view.addEventListener('lostpointercapture',()=>{drag=null;});
  function render(state,card){
    for(const [id,b] of Object.entries(labels)){
      const busy=state.constructions.some(job=>job.id===id);
      b.textContent=name(id)+(id==='palace'?' →':' · Lv.'+state.levels[id])+(busy?' 建設中':'');
      b.dataset.busy=String(busy);
    }
    if(dialog.open&&inside){
      $('wallet').textContent='糧草 '+state.grain.toLocaleString()+'　銀兩 '+state.silver.toLocaleString();
      $('card').replaceChildren(card(state,inside));
    }
  }
  window.sangoTown={render};
})();
