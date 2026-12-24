(()=>{
  'use strict';
  const narrow=window.matchMedia('(max-width: 800px)');
  const menu=document.getElementById('mobile-menu'),dock=document.getElementById('mobile-dock');
  const header=document.querySelector('#game-shell > .top'),more=document.getElementById('mobile-more');
  const links=Array.from(dock.querySelectorAll('a'));
  // Keep explicit deep links and the desktop starting page unchanged.
  if(narrow.matches&&!location.hash)history.replaceState(history.state,'','#city');

  function markPage(){
    const page=window.SangoNavigation.resolve(location.hash).page;
    for(const link of links){
      if(link.hash==='#'+page)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    more.classList.toggle('current',!links.some(a=>a.hasAttribute('aria-current')));
  }
  function layout(){
    // Reuse the original navigation nodes so badges and action listeners stay live.
    if(narrow.matches)menu.append(header);
    else{
      if(menu.open)menu.close();
      menu.after(header);
    }
    markPage();
  }
  more.addEventListener('click',()=>menu.showModal());
  menu.addEventListener('click',event=>{
    if(event.target.closest('a,#duel-open')||event.target===menu)menu.close();
  },true);
  dock.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link)return;
    if(link.hash==='#city')document.getElementById('city-tab-main').click();
    if(link.hash==='#palace')document.getElementById('palace-tab-map').click();
    if(link.hash===location.hash)window.scrollTo(0,0);
  });
  window.addEventListener('hashchange',()=>{
    if(menu.open)menu.close();
    markPage();
    if(narrow.matches)requestAnimationFrame(()=>window.scrollTo(0,0));
  });
  narrow.addEventListener('change',layout);
  window.addEventListener('dockchange',markPage);
  layout();
})();
