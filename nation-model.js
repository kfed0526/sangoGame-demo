((root)=>{
  'use strict';
  const rank=(id,title,cities,hall,barracks,cityLevel,silver,manuals,reward,production,attack,defense,construction,march,research)=>Object.freeze({id,title,requirements:Object.freeze({cities,hall,barracks,cityLevel}),cost:Object.freeze({silver,manuals}),reward,benefits:Object.freeze({production,attack,defense,construction,march,research})});
  const ranks=Object.freeze([
    rank('magistrate','縣令',1,1,1,1,0,0,0,0,0,0,0,0,0),
    rank('governor','太守',2,2,2,2,800,50,200,3,2,1,0,0,0),
    rank('prefect','州牧',4,3,3,3,2000,120,400,6,4,2,2,2,0),
    rank('lord','諸侯',7,5,4,4,5000,300,800,10,7,4,4,4,2),
    rank('king','王',11,7,6,5,12000,700,1500,15,10,6,6,6,4),
    rank('emperor','皇帝',16,9,8,6,25000,1500,3000,20,15,8,8,10,6)
  ]);
  const labels=Object.freeze({cities:'領有城池',hall:'主城建築',barracks:'兵營',cityLevel:'最高城池等級'});
  const initial=()=>({level:0,name:'',era:''});
  const validName=(text,max)=>typeof text==='string'&&new RegExp('^[\\p{L}\\p{N}]{1,'+max+'}$','u').test(text.trim());
  function restore(raw){
    const level=Number.isInteger(raw?.level)&&raw.level>=0&&raw.level<ranks.length?raw.level:0;
    return {level,name:level>=4&&validName(raw?.name,8)?raw.name.trim():'',era:level>=5&&validName(raw?.era,6)?raw.era.trim():''};
  }
  function quote(state,metrics={},resources={}){
    const next=ranks[state.level+1];if(!next)return {allowed:false,reason:'max',next:null,checks:[]};
    const checks=Object.entries(next.requirements).map(([id,target])=>({id,label:labels[id],target,actual:metrics[id]??0,met:(metrics[id]??0)>=target}));
    const reason=checks.some(c=>!c.met)?'requirements':Object.entries(next.cost).some(([id,n])=>(resources[id]??0)<n)?'resources':null;
    return {allowed:!reason,reason,next,checks};
  }
  function promote(state,metrics,resources){
    const q=quote(state,metrics,resources);if(!q.allowed)return null;
    for(const [id,n] of Object.entries(q.next.cost))resources[id]-=n;
    state.level++;return {title:q.next.title,level:state.level,diamonds:q.next.reward};
  }
  function rename(state,field,text){
    const limit=field==='name'?8:field==='era'?6:0,min=field==='name'?4:5;
    if(!limit||state.level<min||!validName(text,limit)||state[field]===text.trim())return false;state[field]=text.trim();return true;
  }
  const benefits=state=>ranks[state?.level??0]?.benefits??ranks[0].benefits;
  function status(state,metrics,resources){return {...state,rank:ranks[state.level],ranks,quote:quote(state,metrics,resources),benefits:benefits(state),metrics:{...metrics},resources:{...resources}};}
  const api={ranks,labels,initial,restore,quote,promote,rename,benefits,status};root.SangoNation=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
