((root)=>{
  'use strict';
  const game=typeof module==='object'?require('./generals-model'):root.SangoGenerals;
  const workshop=typeof module==='object'?require('./refinement'):root.TideRefinement;
  const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const format='sango-game-save',version=1;
  const server=suffix=>suffix.split('.').pop()||'S1';
  function validate(data){
    const g=data?.game,f=data?.forge;
    if(data?.format!==format||data.version!==version||!Number.isSafeInteger(data.at)||
       !/^S[123]$/.test(data.server)||!object(g)||!object(f)||
       !Object.keys(game.initial()).every(k=>Object.hasOwn(g,k))||
       !Object.keys(workshop.fresh()).every(k=>Object.hasOwn(f,k))||
       !object(g.owned)||!Array.isArray(g.lineup)||!Array.isArray(g.world?.owned)||
       !g.world.owned.includes(g.world.capital)||!Number.isInteger(g.city?.levels?.hall)||
       !Array.isArray(f.weapons)||!Array.isArray(f.gear)||!object(f.gems)){
      throw new Error('備份不完整或版本不符，請選擇本遊戲匯出的 JSON 檔。');
    }
    const clean=game.restore(g),gear=workshop.restore(f);
    if(clean.city.levels.hall!==g.city.levels.hall||clean.world.capital!==g.world.capital||
       Object.keys(clean.owned).length!==Object.keys(g.owned).length||
       gear.gear.length!==f.gear.length||gear.weapons.length!==f.weapons.length){
      throw new Error('存檔內容無法完整還原。');
    }
    return {format,version,server:data.server,at:data.at,game:clean,forge:gear};
  }
  function profile(store,suffix){
    const main='sango.generals.v1'+suffix,forge='tide-clock.refinement.v1'+suffix;
    const undo='sango.backup.before.v1'+suffix;
    const auto='sango.backup.auto.v1'+suffix;
    function checkpoint(data=snapshot()){
      const prior=automatic();
      if(prior&&prior.game.total>data.game.total)return prior;
      store.setItem(auto,JSON.stringify({...data,hasForge:store.getItem(forge)!==null}));
      return data;
    }
    function automatic(){
      const value=store.getItem(auto);
      return value===null?null:validate(JSON.parse(value));
    }
    function snapshot(){
      const saved=store.getItem(forge);
      return validate({format,version,server:server(suffix),at:Date.now(),
        game:JSON.parse(store.getItem(main)),forge:saved===null?workshop.fresh():JSON.parse(saved)});
    }
    function apply(data,recover=false){
      const next=validate(data);
      let before;
      try{before=snapshot();}catch(error){
        if(!recover)throw error;
        // Quarantine unreadable originals without replacing a previous valid undo.
        const raw={main:store.getItem(main),forge:store.getItem(forge)};
        store.setItem('sango.backup.damaged.v1'+suffix,JSON.stringify(raw));
      }
      // Keep an independent undo copy and revert the first write if the second fails.
      const previous=store.getItem(undo),oldGame=store.getItem(main);
      if(before)store.setItem(undo,JSON.stringify(before));
      try{
        store.setItem(main,JSON.stringify(next.game));
        store.setItem(forge,JSON.stringify(next.forge));
      }catch(error){
        if(previous===null)store.removeItem(undo);else store.setItem(undo,previous);
        if(oldGame===null)store.removeItem(main);else store.setItem(main,oldGame);
        throw error;
      }
    }
    return {snapshot,apply,checkpoint,automatic,previous:()=>JSON.parse(store.getItem(undo))};
  }
  if(typeof module==='object'){module.exports={profile,validate};return;}
  const $=id=>document.getElementById('backup-'+id);
  const dialog=$('confirm'),file=$('file'),suffix=root.sangoSaveSuffix||'';
  let pending,save;
  const status=text=>$('status').textContent=text;
  function failure(error){
    status(error.name==='QuotaExceededError'?'空間不足，無法建立還原副本。請先匯出並保留原存檔。':
      error.name==='SyntaxError'?'檔案不是有效的 JSON 存檔。':error.message);
  }
  let last=0,restoring=false;
  function describe(data){
    $('auto').hidden=!data;
    $('info').textContent=data?'本機自動備份 · '+data.server+' · '+new Date(data.at).toLocaleString('zh-TW')+
      ' · 主城 Lv.'+data.game.city.levels.hall+' · 招募 '+data.game.total+' 次。清除網站資料會同時刪除這份備份，請另行匯出。':'尚無本機自動備份。';
  }
  try{
    save=profile(localStorage,suffix);
    $('undo').hidden=!save.previous();
    const prior=save.automatic();
    describe(prior);
    last=prior?.at||0;
  }catch{status('請允許瀏覽器儲存遊戲資料。');}
  function checkpoint(force=false){
    if(!save||restoring||root.sangoSaveBlocked||(!force&&Date.now()-last<60000))return;
    try{
      const data=save.snapshot();
      if(!data.game.total&&!force&&!last&&data.game.city.levels.hall===1&&!data.forge.gear.length)return;
      last=Date.now();
      describe(save.checkpoint(data));
    }catch{last=Date.now();status('自動備份未更新，請先匯出存檔，並確認裝置可用空間。');}
  }
  root.sangoCheckpoint=()=>{
    root.sangoCloud?.changed();
    checkpoint();
  };
  root.sangoCloud?.attach({snapshot:()=>save.snapshot(),preview});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint(true);});
  if(!last)checkpoint();
  $('export').onclick=()=>{
    try{
      const data=save.snapshot();
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      a.download='帝御天下-'+data.server+'-'+data.at+'.json';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      status('已送出下載，請確認檔案已保存在裝置上。');
    }catch(e){failure(e);}
  };
  function preview(data,undo=false){
    pending=validate(data);
    const g=pending.game;
    let current;
    try{current=save.snapshot();}catch(e){if(!root.sangoSaveBlocked)throw e;}
    $('title').textContent=undo==='cloud'?'還原上個雲端版本並同步':undo==='auto'?'確認還原本機自動備份':undo?'還原匯入前的進度':'確認匯入進度';
    $('summary').textContent='備份時間　'+new Date(pending.at).toLocaleString('zh-TW')+
      '\n來源　'+pending.server+' · 主城 Lv.'+g.city.levels.hall+' · 武將 '+Object.keys(g.owned).length+' 位'+
      ' · 招募 '+g.total+' 次'+(current?
      '\n覆蓋　'+current.server+' · 主城 Lv.'+current.game.city.levels.hall+' · 武將 '+Object.keys(current.game.owned).length+' 位 · 招募 '+current.game.total+' 次':
      '\n目前存檔無法讀取。確認後會保留原始資料並用此備份取代目前進度。');
    dialog.showModal();
  }
  $('import').onclick=()=>file.click();
  file.onchange=async()=>{
    const picked=file.files[0];file.value='';
    if(!picked)return;
    try{
      if(picked.size>10*1024*1024)throw new Error('檔案超過 10 MB，請確認所選檔案。');
      preview(JSON.parse(await picked.text()));
    }catch(e){failure(e);}
  };
  $('undo').onclick=()=>{try{preview(save.previous(),true);}catch(e){failure(e);}};
  $('auto').onclick=()=>{try{preview(save.automatic(),'auto');}catch(e){failure(e);}};
  $('cancel').onclick=()=>dialog.close();
  dialog.onclose=()=>pending=null;
  $('apply').onclick=async()=>{
    if(!pending||restoring)return;
    try{
      if(root.troopsLocked?.())throw new Error('請先結束戰鬥，再匯入進度。');
      save.apply(pending,!!root.sangoSaveBlocked);
      restoring=true;
      if(root.sangoCloud)await root.sangoCloud.afterRestore();
      location.reload();
    }catch(e){dialog.close();failure(e);}
  };
})(typeof window==='undefined'?globalThis:window);
