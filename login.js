(()=>{
  const $=id=>document.getElementById(id);
  async function loadGame(api){
    if(window.SangoAmbitionUI)await window.SangoAmbitionUI.enter(api);
    return Promise.all(Array.from($('game-scripts').content.querySelectorAll('script'),source=>new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.async=false;
      script.src=source.getAttribute('src');
      script.onload=resolve;
      script.onerror=reject;
      document.head.append(script);
    })));
  }

  $('logout').onclick=()=>location.reload();
  $('login-form').onsubmit=async e=>{
    e.preventDefault();
    if($('login-submit').disabled)return;
    $('login-submit').disabled=true;
    const server=$('login-server');
    window.sangoSaveSuffix='.guest.'+server.value;
    $('active-server').textContent=server.selectedOptions[0].textContent;
    $('session-info').textContent='訪客 · '+$('active-server').textContent;
    $('game-shell').hidden=false;
    $('login-note').textContent='正在載入…';
    try{
      await loadGame();
      $('login-screen').hidden=true;
      $('game-shell').inert=false;
    }catch{
      $('login-note').textContent='載入失敗，請重新整理。';
    }
  };
})();