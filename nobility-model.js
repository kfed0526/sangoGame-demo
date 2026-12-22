((root)=>{
  'use strict';
  const ranks=Object.freeze([
    {title:'無爵',merit:0,level:1,silver:0,stats:0,capacity:0},
    {title:'關內侯',merit:50,level:5,silver:200,stats:2,capacity:5},
    {title:'亭侯',merit:200,level:10,silver:500,stats:4,capacity:10},
    {title:'鄉侯',merit:600,level:20,silver:1200,stats:7,capacity:15},
    {title:'縣侯',merit:1500,level:30,silver:2500,stats:10,capacity:20}
  ].map(Object.freeze));
  const rewards=Object.freeze({trial:5,first:30,repeat:10,challenge:20,territoryBase:50,territoryLevel:10});
  const maxMerit=1000000,initial=()=>({});
  function record(state,id){return state?.[id]??{rank:0,merit:0};}
  function bonus(state,id){const r=record(state,id);return ranks[r.rank]??ranks[0];}
  function restore(raw,heroes){
    const result=initial();for(const h of heroes){const saved=raw?.[h.id];if(!saved||!Number.isSafeInteger(saved.merit)||saved.merit<0)continue;
      const merit=Math.min(maxMerit,saved.merit);let rank=Number.isInteger(saved.rank)&&saved.rank>=0&&saved.rank<ranks.length?saved.rank:0;
      while(rank>0&&(ranks[rank].merit>merit||ranks[rank].level>h.level))rank--;
      if(rank||merit)result[h.id]={rank,merit};
    }return result;
  }
  function award(state,ids,amount,eligible){
    if(!Number.isSafeInteger(amount)||amount<=0)return [];
    const allowed=new Set(eligible),out=[];
    for(const id of [...new Set(Array.isArray(ids)?ids:[])].slice(0,3)){
      if(!allowed.has(id))continue;const current=record(state,id),merit=Math.min(maxMerit,current.merit+amount),gain=merit-current.merit;
      if(!gain)continue;state[id]={rank:current.rank,merit};out.push({id,gain,merit});
    }
    return out;
  }
  function quote(state,id,hero,silver=0){
    const recordNow=record(state,id),current=bonus(state,id),next=ranks[recordNow.rank+1]??null;
    const reason=!hero?'unowned':!next?'max':recordNow.merit<next.merit?'merit':hero.level<next.level?'level':silver<next.silver?'resources':null;
    return {rank:recordNow.rank,merit:recordNow.merit,current,next,allowed:!reason,reason};
  }
  function promote(state,id,hero,resources){
    const q=quote(state,id,hero,resources.silver);if(!q.allowed)return false;
    resources.silver-=q.next.silver;state[id]={rank:q.rank+1,merit:q.merit};return true;
  }
  const api={ranks,rewards,maxMerit,initial,restore,record,bonus,award,quote,promote};root.SangoNobility=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
