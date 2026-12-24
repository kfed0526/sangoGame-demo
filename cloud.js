(()=>{
  'use strict';
  if(!document.querySelector('meta[name="sango-api"]'))return;
  const el=id=>document.getElementById('cloud-'+id);
  const store=localStorage;
  const time=at=>new Date(at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'});
  const summary=data=>'主城 Lv.'+data.game.city.levels.hall+' · 招募 '+data.game.total+' 次 · 武將 '+Object.keys(data.game.owned).length+' 位 · 銀兩 '+data.game.city.silver+' · 通關 '+Object.keys(data.game.campaign.clears).length+' 章';
  let request,main,forge,meta,suffix,revision,updated,dirty,previous,backup;
  let timer,flight,blocked=false,started=false,generation=0;
  function status(message,warn=false){
    el('sync').textContent=blocked?'重新登入':'立即同步';
    el('status').textContent=message;
    el('warning').hidden=!warn;
    el('warning').textContent=warn?message+'　查看設定':'';
  }
  function mark(){
    store.setItem(meta,JSON.stringify({revision,dirty,updated}));
  }
  function choose(local,remote){
    const dialog=el('conflict');
    el('comparison').textContent='此裝置還有未同步的進度。兩份進度無法合併。\n\n此裝置　'+summary(local)+
      '\n\n伺服器　'+time(remote.updated)+'\n'+summary(remote.data)+'\n\n選擇此裝置會上傳並取代目前的雲端版本。';
    return new Promise(resolve=>{
      dialog.oncancel=e=>{e.preventDefault();dialog.close();resolve(null);};
      for(const option of ['remote','local','cancel'])el(option).onclick=()=>{
        dialog.close();resolve(option==='cancel'?null:option);
      };
      dialog.showModal();
    });
  }
  async function connect(api,profile,realm){
    request=api;suffix=profile;
    main='sango.generals.v1'+profile;forge='tide-clock.refinement.v1'+profile;
    meta='sango.sync.v1'+profile;
    const remote=await request('load');
    if(!Number.isSafeInteger(remote.revision)||remote.revision<0||
      (remote.revision>0&&remote.data?.server!==realm))throw Error('invalid remote');
    const before=store.getItem(main),equipment=store.getItem(forge),oldMeta=store.getItem(meta);
    const prior=JSON.parse(oldMeta||'null');
    revision=remote.revision;updated=remote.updated;previous=remote.previous;
    dirty=!remote.data||Boolean(before&&(!prior||prior.dirty));
    if(remote.data&&dirty&&prior?.revision!==revision){
      const local={game:JSON.parse(before),forge:JSON.parse(equipment)};
      const choice=await choose(local,remote);
      if(!choice)return false;
      dirty=choice==='local';
      if(!dirty)store.setItem('sango.sync.conflict'+profile,JSON.stringify(local));
    }
    if(!remote.data&&before===null){
      const guest='.guest.'+realm,game=store.getItem('sango.generals.v1'+guest);
      if(game&&confirm('此帳號尚無雲端進度。要複製本機訪客 '+realm+' 的進度嗎？原訪客存檔會保留。')){
        remote.data={game:JSON.parse(game),forge:JSON.parse(store.getItem('tide-clock.refinement.v1'+guest))};
        dirty=false;
      }
    }
    const restore=(key,value)=>value===null?store.removeItem(key):store.setItem(key,value);
    try{
      if(remote.data&&!dirty){
        store.setItem(main,JSON.stringify(remote.data.game));
        restore(forge,remote.data.forge?JSON.stringify(remote.data.forge):null);
        dirty=revision===0;
      }
      mark();
    }catch(error){
      restore(main,before);restore(forge,equipment);restore(meta,oldMeta);
      throw error;
    }
    return true;
  }
  function synced(){
    status('已同步 · 第 '+revision+' 版 · '+time(updated)+'（台灣時間）');
    el('previous').hidden=!previous;
  }
  function changed(){
    if(!started)return;
    generation++;dirty=true;
    try{mark();}catch{status('無法記錄同步狀態，請先匯出備份。',true);return;}
    if(blocked)return;
    status('本機已儲存，等待同步。');
    if(!timer)timer=setTimeout(()=>flush(),1800);
  }
  async function flush(){
    clearTimeout(timer);timer=null;
    if(blocked||window.sangoSaveBlocked){
      if(window.sangoSaveBlocked)status('本機存檔異常，已暫停同步。',true);
      return false;
    }
    if(flight){if(!await flight)return false;return dirty?flush():true;}
    if(!dirty){synced();return true;}
    const version=generation;
    status('正在同步…');
    flight=(async()=>{
      try{
        const local=JSON.parse(store.getItem(meta));
        if(local?.revision!==revision)throw Error('409');
        const data=backup.snapshot();
        const result=await request('save',{revision,data});
        revision=result.revision;updated=result.updated;
        dirty=generation!==version;
        previous=revision>1;
        mark();
        if(!dirty)synced();
        return true;
      }catch(e){
        blocked=['403','409'].includes(e.message);
        status(e.message==='409'?'其他裝置已有新進度，請重新登入選擇要保留的版本。':
          e.message==='403'?'登入已逾時，請重新登入同步。':'同步失敗，進度留在此裝置。請檢查網路後重試。',true);
        return false;
      }
    })();
    try{return await flight;}finally{flight=null;}
  }
  async function leave(){
    if(!started)return true;
    if(!await flush()&&!confirm('進度尚未同步，換機可能讀不到最新進度。仍要登出並在這台裝置保留進度嗎？'))return false;
    started=false;clearTimeout(timer);
    return true;
  }
  function start(){
    started=true;
    el('panel').hidden=false;
    el('sync').onclick=async()=>{
      if(blocked){location.reload();return;}
      await flush();
    };
    el('previous').onclick=async()=>{
      if(!await flush())return;
      try{
        const fresh=await request('load');
        if(fresh.revision!==revision){blocked=true;status('其他裝置已更新，請重新登入。',true);return;}
        if(fresh.previous)backup.preview(fresh.previous,'cloud');
      }catch{status('無法取得上一版，請檢查連線。',true);}
    };
    window.addEventListener('online',()=>{if(dirty)flush();});
    document.addEventListener('visibilitychange',()=>{if(started&&document.hidden&&dirty)flush();});
    if(dirty)flush();else synced();
  }
  async function afterRestore(){
    changed();
    const ok=await flush();
    started=false;
    clearTimeout(timer);
    if(!ok)alert('還原進度已保留在這台裝置，尚未同步。請重新登入確認。');
  }
  window.sangoCloud={connect,start,changed,leave,afterRestore,attach(api){backup=api;}};
})();
