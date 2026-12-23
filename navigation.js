((root)=>{
  'use strict';
  const pages=Object.freeze(['battle','forge','summon','generals','campaign','city','troops','world','shop','settings','research','missions','palace','travel']);
  const groups=Object.freeze({
    summon:Object.freeze([
      {id:'summon-tab-generals',panel:'summon-generals-tabpanel',hash:'summon'},
      {id:'gear-tab-summon',panel:'gear-summon-tabpanel',hash:'summon-weapons'},
      {id:'summon-tab-treasures',panel:'summon-treasures-tabpanel',hash:'summon-treasures'}
    ]),
    generals:Object.freeze([
      {id:'generals-tab-collection',panel:'generals-collection-tabpanel',hash:'generals'},
      {id:'gear-tab-equip',panel:'gear-equip-tabpanel',hash:'generals-equip'},
      {id:'gear-tab-bag',panel:'gear-bag-tabpanel',hash:'generals-bag'},
      {id:'gear-tab-upgrade',panel:'gear-upgrade-tabpanel',hash:'generals-upgrade'}
    ])
  });
  function resolve(hash){
    let key=String(hash??'').replace(/^#/,'');
    if(key==='forge')key='generals-equip';
    if(key==='gear')key='generals-equip'; // Previously bookmarked equipment page.
    for(const [page,tabs] of Object.entries(groups))if(tabs.some(tab=>tab.hash===key))return {page,hash:key};
    return pages.includes(key)?{page:key,hash:key}:{page:'summon',hash:'summon'};
  }
  const activeTab=route=>groups[route.page]?.find(tab=>tab.hash===route.hash);
  function sync(route,doc){
    const toolbar=doc.getElementById('gear-management-toolbar');if(toolbar)toolbar.hidden=route.page!=='generals'||route.hash==='generals';
    for(const [page,tabs] of Object.entries(groups)){
      const selected=route.page===page?route.hash:tabs[0].hash;
      for(const tab of tabs){
        const on=selected===tab.hash,node=doc.getElementById(tab.id);
        node.setAttribute('aria-selected',String(on));node.tabIndex=on?0:-1;
        doc.getElementById(tab.panel).hidden=!on;
      }
    }
  }
  function bind(doc,location){
    for(const tabs of Object.values(groups))for(const [i,tab] of tabs.entries()){
      const el=doc.getElementById(tab.id);
      const go=(next,focus=false)=>{
        if(resolve(location.hash).hash!==next.hash)location.hash=next.hash;
        if(focus)doc.getElementById(next.id).focus();
      };
      el.addEventListener('click',()=>go(tab));
      el.addEventListener('keydown',event=>{
        let next;
        if(event.key==='Home')next=tabs[0];
        else if(event.key==='End')next=tabs.at(-1);
        else if(event.key==='ArrowLeft'||event.key==='ArrowRight')next=tabs[(i+(event.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length];
        else return;
        event.preventDefault();go(next,true);
      });
    }
  }
  const api={pages,groups,resolve,activeTab,sync,bind};
  root.SangoNavigation=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
