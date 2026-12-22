(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const install=$('install-app'),help=$('install-help'),screen=$('screen-mode');
  const standalone=matchMedia('(display-mode: standalone)');
  const ios=/iPhone|iPod|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let promptEvent;
  function refresh(){
    const launched=standalone.matches||navigator.standalone;
    install.hidden=launched||!promptEvent;
    help.textContent=launched?'目前已從主畫面開啟。':
      ios?'用 Safari 開啟試玩網址，輕點「分享」→「加入主畫面」，再從桌面圖示啟動。':
      '用 Chrome 開啟試玩網址，在瀏覽器選單選擇「加入主畫面」或「安裝應用程式」。';
  }
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();promptEvent=e;refresh();
  });
  install.onclick=async()=>{
    if(!promptEvent)return;
    const event=promptEvent;promptEvent=null;refresh();
    await event.prompt();
  };
  window.addEventListener('appinstalled',()=>{install.hidden=true;help.textContent='安裝完成，請從主畫面開啟。';});
  standalone.addEventListener('change',refresh);
  if(document.querySelector('link[rel="manifest"]')){
    refresh();
    if('serviceWorker' in navigator&&window.isSecureContext){
      navigator.serviceWorker.register('./sw.js').catch(()=>{help.textContent+=' 離線快取無法啟動，請保持連線。';});
    }
  }
  if(document.fullscreenEnabled){
    screen.hidden=false;
    document.addEventListener('fullscreenchange',()=>screen.textContent=document.fullscreenElement?'退出全螢幕':'全螢幕');
    screen.onclick=async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      }catch{help.textContent='此瀏覽器無法切換全螢幕，請從主畫面啟動。';}
    };
  }
})();
