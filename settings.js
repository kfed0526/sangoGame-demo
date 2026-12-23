(()=>{
  const $=id=>document.getElementById(id),api=window.sangoGenerals;
  $('settings-tab-create').hidden=$('account-create').hidden;
  $('settings-tab-history').hidden=$('account-create').hidden||!window.sangoHistory;
  async function history(){
    const body=$('history-body'),note=$('history-note');
    body.replaceChildren();note.textContent='讀取中…';
    try{
      const rows=await window.sangoHistory.read();
      const time=new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',dateStyle:'short',timeStyle:'medium',hour12:false});
      body.replaceChildren(...rows.map(row=>{
        const tr=document.createElement('tr');
        for(const value of [time.format(row.at),row.name,row.ip||'無法取得',row.server]){
          const td=document.createElement('td');td.textContent=value;tr.append(td);
        }
        return tr;
      }));
      note.textContent=window.sangoHistory.description+' · 共 '+rows.length+' 筆';
    }catch{note.textContent='無法讀取登入紀錄，請重新登入或檢查儲存權限。';}
  }
  $('history-refresh').addEventListener('click',history);
  const tabs=['session','create','history','test'].filter(id=>!$('settings-tab-'+id).hidden);
  function activate(id){
    if(id==='history')history();
    for(const key of tabs){
      const tab=$('settings-tab-'+key),active=key===id;
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      $('settings-'+key).hidden=!active;
    }
  }
  tabs.forEach((id,i)=>{
    const tab=$('settings-tab-'+id);
    tab.addEventListener('click',()=>activate(id));
    tab.addEventListener('keydown',event=>{
      const n=tabs.length;
      const next={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[event.key];
      if(!Number.isInteger(next))return;
      event.preventDefault();
      activate(tabs[next]);
      $('settings-tab-'+tabs[next]).focus();
    });
  });
  activate('session');
  function render(){
    const enabled=api.isTestMode();
    $('test-status').textContent=enabled?'已開啟 · 免費補給與精煉符測試可用':'已關閉 · 恢復正常資源與道具消耗';
    $('test-toggle').textContent=enabled?'關閉測試模式':'開啟測試模式';
    $('test-toggle').setAttribute('aria-pressed',String(enabled));
    $('test-controls').hidden=!enabled;
    for(const id of ['test-resources','test-diamonds','test-generals','test-weapons','test-gems','test-vip'])$(id).disabled=!enabled;
  }
  $('test-toggle').addEventListener('click',()=>{api.setTestMode(!api.isTestMode());$('test-notice').textContent='設定已儲存。';});
  $('test-gem-list').textContent=Object.entries(TideRefinement.supplies).map(([id,n])=>TideRefinement.gems[id]+' +'+n).join('、');
  $('test-gems').onclick=()=>{
    const gems=window.tideForge.testGems();
    if(gems)$('test-gem-result').textContent='已領取，目前持有 '+Object.entries(gems).map(([id,n])=>TideRefinement.gems[id]+' '+n).join('、')+'。';
  };
  $('test-vip').addEventListener('click',()=>{if(api.testVip())$('test-notice').textContent='VIP 經驗 +1,000。';});
  $('test-resources').addEventListener('click',()=>{if(api.testResources())$('test-notice').textContent='已補給糧草、銀兩及兵書。';});
  $('test-diamonds').addEventListener('click',()=>{if(api.testDiamonds())$('test-notice').textContent='已補給 1,000 鑽石。';});
  $('test-generals').addEventListener('click',()=>{if(api.testGenerals())location.hash='summon';});
  $('test-weapons').addEventListener('click',()=>{if(window.tideForge?.testWeapons())location.hash='summon-weapons';});
  window.sangoSettingsView={render};render();
})();