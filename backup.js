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
    function snapshot(){
      const saved=store.getItem(forge);
      return validate({format,version,server:server(suffix),at:Date.now(),
        game:JSON.parse(store.getItem(main)),forge:saved===null?workshop.fresh():JSON.parse(saved)});
    }
    function apply(data){
      const next=validate(data),before=snapshot();
      // Keep an independent undo copy and revert the first write if the second fails.
      const previous=store.getItem(undo),oldGame=store.getItem(main);
      store.setItem(undo,JSON.stringify(before));
      try{
        store.setItem(main,JSON.stringify(next.game));
        store.setItem(forge,JSON.stringify(next.forge));
      }catch(error){
        if(previous===null)store.removeItem(undo);else store.setItem(undo,previous);
        store.setItem(main,oldGame);
        throw error;
      }
    }
    return {snapshot,apply,previous:()=>JSON.parse(store.getItem(undo))};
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
  try{
    save=profile(localStorage,suffix);
    $('undo').hidden=!save.previous();
  }catch{status('請允許瀏覽器儲存遊戲資料。');}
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
    const g=pending.game,current=save.snapshot();
    $('title').textContent=undo?'還原匯入前的進度':'確認匯入進度';
    $('summary').textContent='備份時間　'+new Date(pending.at).toLocaleString('zh-TW')+
      '\n來源　'+pending.server+' · 主城 Lv.'+g.city.levels.hall+' · 武將 '+Object.keys(g.owned).length+' 位'+
      '\n覆蓋　'+current.server+' · 主城 Lv.'+current.game.city.levels.hall+' · 武將 '+Object.keys(current.game.owned).length+' 位';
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
  $('cancel').onclick=()=>dialog.close();
  dialog.onclose=()=>pending=null;
  $('apply').onclick=()=>{
    if(!pending)return;
    try{
      if(root.troopsLocked?.())throw new Error('請先結束戰鬥，再匯入進度。');
      save.apply(pending);
      location.reload();
    }catch(e){dialog.close();failure(e);}
  };
})(typeof window==='undefined'?globalThis:window);
