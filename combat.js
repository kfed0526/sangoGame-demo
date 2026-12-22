/* Combat uses elapsed milliseconds so timing can be tested without a renderer. */
((root) => {
  const bonds=typeof module==="object"?require("./bonds-model"):root.SangoBonds;
  const troops=typeof module==="object"?require("./troops-model"):root.SangoTroops;
  const max = Object.freeze({ boss: 320, player: 100, armor: 2 });
  const criticalMultiplier = 1.75;
  const rendArmorDamage = 12;
  const weaponDamageMultiplier = (bonus, attackMultiplier) => attackMultiplier * (1 + bonus / 100);
  const damageForHit = (amount, multiplier, critical = false) => Math.round(amount * multiplier * (critical ? criticalMultiplier : 1));
  const timings = Object.freeze({ rend: 210, rendCooldown: 730, opening: 1650, guard: 1200, guardCooldown: 2800 });
  const attacks = {
    bell: { duration: 2150, damage: 34, name: '怒雷斬' },
    sweep: { duration: 1200, damage: 22, name: '巨螯橫掃' },
  };

  class Combat {
    constructor(onEvent = () => {}, weaponBonus = 0, { attackMultiplier = 1, criticalChance = 0, random = Math.random, playerMax = max.player, damageTakenMultiplier = 1, cooldownMultiplier = 1 } = {}) {
      this.onEvent = onEvent;
      this.damageMultiplier = weaponDamageMultiplier(weaponBonus, attackMultiplier);
      this.criticalChance = criticalChance;
      this.random = random;
      this.time = 0;
      this.boss = max.boss;
      this.playerMax = playerMax;
      this.player = this.playerMax;
      this.damageTakenMultiplier = damageTakenMultiplier;
      this.cooldownMultiplier = cooldownMultiplier;
      this.armor = max.armor;
      this.stats = { break: 0, follow: 0, interrupt: 0 };
      this.cooldowns = { rend: 0, guard: 0 };
      this.cast = null;
      this.nextCast = 'bell';
      this.castAt = 3900;
      this.openUntil = 0;
      this.guardUntil = 0;
      this.rendAt = 0;
      this.followQueued = false;
      this.result = null;
    }

    get enraged() { return this.boss <= 128; }

    emit(type, message, extra) {
      this.onEvent({ type, message, ...extra });
    }

    use(action) {
      if (this.result) return;
      switch (action) {
        case 'rend':
          if (this.time < this.cooldowns.rend) return;
          this.cooldowns.rend = this.time + Math.round(timings.rendCooldown * this.cooldownMultiplier);
          this.rendAt = this.time + timings.rend;
          this.emit('windup');
          break;
        case 'follow':
          if (this.openUntil > this.time) {
            this.finishCombo();
          } else if (this.rendAt && this.armor === 1) {
            this.followQueued = true;
          } else {
            this.emit('hint', '先用裂甲打破戰甲。');
          }
          break;
        case 'interrupt':
          if (this.cast?.kind !== 'bell') {
            this.emit('hint', '看見怒斬蓄力時再用震擊。');
            return;
          }
          this.stats.interrupt++;
          this.scheduleAttack();
          this.hit(27, 'interrupt', '打斷怒斬');
          break;
        case 'guard':
          if (this.time < this.cooldowns.guard) return;
          this.guardUntil = this.time + timings.guard;
          this.cooldowns.guard = this.time + Math.round(timings.guardCooldown * this.cooldownMultiplier);
          this.emit('guard', '架起格擋，維持 1.2 秒。');
          break;
      }
    }

    advance(delta) {
      if (this.result || delta <= 0) return;
      const end = this.time + delta;
      // Process each deadline in order. A slow frame must not extend a reaction window.
      while (!this.result) {
        const next = Math.min(this.cast?.end ?? this.castAt, this.rendAt || Infinity,
          this.openUntil || Infinity, this.guardUntil || Infinity);
        if (next > end) break;
        this.time = next;
        if (this.openUntil === next) {
          this.closeShell();
          this.emit('recover', (this.enemyName??'夏侯惇')+' 重新護住弱點，戰甲恢復。');
        }
        if (this.guardUntil === next) this.guardUntil = 0;
        if (this.rendAt === next) this.landRend();
        if (this.result) break;
        if (this.cast?.end === next) this.receiveAttack();
        if (!this.cast && this.castAt === next) this.beginAttack();
      }
      if (!this.result) this.time = end;
    }

    landRend() {
      this.rendAt = 0;
      if (!this.armor) {
        this.hit(22, 'hit', '裂甲命中弱點');
        return;
      }
      this.armor--;
      if (this.armor) {
        this.hit(rendArmorDamage, 'hit', '裂甲削弱戰甲');
        return;
      }
      this.openUntil = this.time + timings.opening;
      this.stats.break++;
      this.hit(17, 'break', '破防！弱點露出');
      if (!this.result && this.followQueued) this.finishCombo();
    }

    closeShell() {
      this.openUntil = 0;
      this.armor = max.armor;
      this.followQueued = false;
    }

    finishCombo() {
      this.stats.follow++;
      this.closeShell();
      this.hit(52, 'combo', '接招成功！龍膽斬');
    }

    beginAttack() {
      const kind = this.nextCast;
      const move = attacks[kind];
      const duration = move.duration - (this.enraged ? (kind === 'bell' ? 350 : 150) : 0);
      this.cast = { ...move, kind, start: this.time, end: this.time + duration, duration };
      this.emit('telegraph', `${move.name}準備中。`, { kind });
    }

    scheduleAttack() {
      this.nextCast = this.cast.kind === 'bell' ? 'sweep' : 'bell';
      this.cast = null;
      this.castAt = this.time + (this.enraged ? 2450 : 3450);
    }

    receiveAttack() {
      const { damage, name } = this.cast;
      const blocked = this.guardUntil > this.time;
      if (blocked) this.guardUntil = 0;
      const loss = Math.max(1, Math.ceil(damage * (blocked ? .2 : 1) * this.damageTakenMultiplier));
      this.player = Math.max(0, this.player - loss);
      this.scheduleAttack();
      this.emit('hurt', `${blocked ? '格擋' : '受到'}${name}，失去 ${loss} 生命。`, { amount: loss, blocked });
      if (!this.player) this.finish('defeat');
    }

    hit(amount, type, label) {
      const wasEnraged = this.enraged;
      const critical = this.criticalChance > 0 && this.random() < this.criticalChance;
      const damage = damageForHit(amount, this.damageMultiplier, critical);
      this.boss = Math.max(0, this.boss - damage);
      this.emit(type, `${label}${critical ? '（暴擊）' : ''}，造成 ${damage} 傷害。`, { amount: damage, critical });
      if (!this.boss) this.finish('victory');
      else if (!wasEnraged && this.enraged) this.emit('enrage', '首領狂怒，蓄力加快。');
    }

    finish(result) {
      this.result = result;
      this.emit(result, result === 'victory' ? '夏侯惇倒下了。' : '趙雲失去戰鬥能力。');
    }
  }


  // Team trial: every deployed general has independent life, buffs and special cooldowns.
  class TeamCombat extends Combat {
    constructor(onEvent=()=>{},weaponBonus=0,options={}){
      super(onEvent,weaponBonus,options);
      if(!Array.isArray(options.team)||!options.team.length)throw new Error('TeamCombat requires a deployed team');
      this.weaponMultiplier=weaponDamageMultiplier(weaponBonus,options.attackMultiplier??1);
      this.defaultCriticalChance=options.criticalChance??0;
      const prepared=bonds.prepare(options.team);
      this.bonds=prepared.active;
      this.members=prepared.members.map(member=>({
        ...member,stats:{...member.stats},profile:{...member.profile},
        troops:member.troops?{...member.troops,initialCount:member.troops.count}:null,
        maxHp:member.profile.playerMax,hp:member.profile.playerMax,
        readyAt:member.skill.cooldown?2000:0,exclusiveReadyAt:member.exclusiveSkill?6000:0, buffUntil:0,buff:0,evasionUntil:0,evasion:0,
        reductionUntil:0,reduction:0
      }));
      this.enemyTroopType=troops.enemyType(null);
      this.bossMax=max.boss+120*(this.members.length-1);
      this.boss=this.bossMax;
      this.weakenUntil=0;this.weaken=0;this.stunUntil=0;
      this.assistAt=this.members.length>1?4000:Infinity;
      this.stats.special=0;this.stats.exclusive=0;
      this.frontPosition=null;
      this.syncFront(false);
    }
    get front(){return this.members.find(member=>member.hp>0)||null;}
    get enraged(){return this.boss<=this.bossMax*.4;}
    syncFront(announce=true){
      const front=this.front,previous=this.frontPosition;
      this.frontPosition=front?.position??null;
      this.player=front?.hp??0;
      this.playerMax=front?.maxHp??this.playerMax;
      if(!front)return;
      const equipped=front.weaponProfile;
      this.damageMultiplier=(equipped?weaponDamageMultiplier(equipped.bonus,equipped.attackMultiplier):this.weaponMultiplier)*front.profile.attackMultiplier;
      this.criticalChance=equipped?equipped.criticalChance:this.defaultCriticalChance;
      this.damageTakenMultiplier=front.profile.damageTakenMultiplier;
      this.cooldownMultiplier=front.profile.cooldownMultiplier;
      if(announce&&front.position!==previous)this.emit('front',front.name+' 接替前陣！',{position:front.position});
    }
    use(action){
      if(this.result)return;
      if(/^special-[0-2]$/.test(action)){
        this.useSpecial(Number(action.slice(-1)));
        return;
      }
      if(/^exclusive-[0-2]$/.test(action)){this.useExclusive(Number(action.slice(-1)));return;}
      super.use(action);
    }
    advance(delta){
      if(this.result||delta<=0)return;
      const end=this.time+delta;
      while(!this.result&&this.assistAt<=end){
        super.advance(this.assistAt-this.time);
        if(this.result)return;
        this.assistAt+=4000;
        for(const member of this.members){
          if(this.result)break;
          if(member.hp>0&&member!==this.front)this.skillHit(member,.4,member.name+' 援擊',{type:'assist'});
        }
      }
      if(!this.result)super.advance(end-this.time);
    }
    physicalBuff(member){return member?.buffUntil>this.time?1+member.buff:1;}
    deal(amount,type,label,critical=false,position=this.frontPosition){
      if(this.result)return;
      const wasEnraged=this.enraged;
      const damage=Math.max(1,Math.round(amount*(critical?criticalMultiplier:1)));
      this.boss=Math.max(0,this.boss-damage);
      this.emit(type,label+(critical?'（暴擊）':'')+'，造成 '+damage+' 傷害。',{amount:damage,critical,position});
      if(!this.boss)this.finish('victory');
      else if(!wasEnraged&&this.enraged)this.emit('enrage','敵將狂暴，攻勢加快。');
    }
    hit(amount,type,label){
      if(this.result||!this.front)return;
      const critical=this.criticalChance>0&&this.random()<this.criticalChance;
      const synergy=this.front.bondProfile;
      this.deal(amount*this.damageMultiplier*this.physicalBuff(this.front)*synergy.damage*synergy.physical*(this.front.setProfile?.physical??1)*(this.front.cityProfile?.damage??1)*troops.damageFactor(this.front.troops,this.enemyTroopType),type,label,critical);
    }
    skillHit(member,ratio,label,{strategy=false,defenseIgnore=0,critBonus=0,type='special'}={}){
      // Skill base damage is 30% of the relevant attribute; armor reduces physical skill damage by 30%.
      const attr=strategy?member.stats.intelligence:member.stats.might;
      const defense=strategy||!this.armor?1:1-.3*(1-defenseIgnore);
      const buff=strategy?1:this.physicalBuff(member);
      const chance=Math.min(.85,critBonus+(member.weaponProfile?.criticalChance??0));
      const critical=chance>0&&this.random()<chance;
      const weaponFactor=!strategy&&member.weaponProfile?weaponDamageMultiplier(member.weaponProfile.bonus,member.weaponProfile.attackMultiplier):1;
      const synergy=member.bondProfile;
      const isSpecial=type==="special"||type==="exclusive";
      const bondFactor=synergy.damage*(strategy?1:synergy.physical)*(isSpecial?synergy.special:1);
      const setFactor=((strategy?member.setProfile?.strategy:member.setProfile?.physical)??1)*(isSpecial?(member.setProfile?.special??1):1);
      this.deal(attr*.3*ratio*defense*buff*weaponFactor*bondFactor*setFactor*(member.cityProfile?.damage??1)*troops.damageFactor(member.troops,this.enemyTroopType,{strategy,special:isSpecial}),type,label,critical,member.position);
    }
    heal(member,ratio,label){
      if(!member||!member.hp)return;
      const amount=Math.min(member.maxHp-member.hp,Math.round(member.maxHp*ratio));
      member.hp+=amount;
      this.emit('heal',label+'，'+member.name+' 回復 '+amount+' 生命。',{amount,position:member.position});
      this.syncFront(false);
    }
    useSpecial(position){return this.castMemberSkill(position,false);}
    useExclusive(position){return this.castMemberSkill(position,true);}
    castMemberSkill(position,exclusive){
      const m=this.members.find(x=>x.position===position),skill=exclusive?m?.exclusiveSkill:m?.skill;
      const at=exclusive?'exclusiveReadyAt':'readyAt';
      if(!m||!m.hp||!skill?.cooldown||this.time<m[at]||this.result)return false;
      const label=m.name+' · '+(exclusive?'專武 · ':'')+skill.name;
      m[at]=this.time+Math.round(skill.cooldown*1000*m.profile.cooldownMultiplier*(m.setProfile?.cooldown??1));
      this.stats[exclusive?'exclusive':'special']++;
      const hit=(ratio,labelText=label,opts={})=>this.skillHit(m,ratio,labelText,{...opts,type:exclusive?'exclusive':'special'});
      const waveBefore=this.waveIndex;
      const timed=(target,key,value,seconds)=>{
        const until=key+'Until',expires=this.time+seconds*1000;
        if(target[until]>this.time&&target[key]>value)return;
        target[until]=target[until]>this.time&&target[key]===value?Math.max(target[until],expires):expires;target[key]=value;
      };
      const stun=()=>{
        if(this.result||this.waveIndex!==waveBefore)return;
        if(this.cast)this.scheduleAttack();
        const until=this.time+skill.seconds*1000,extra=Math.max(0,until-Math.max(this.time,this.stunUntil));
        this.stunUntil=Math.max(this.stunUntil,until);
        this.castAt=Math.max(this.castAt,this.time)+extra;
        this.emit('buff',label+'：敵將暈眩 '+skill.seconds+' 秒。',{position});
      };
      switch(skill.effect){
        case 'healMaxHp':{
          const ally=this.members.filter(x=>x!==m&&x.hp>0).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
          this.heal(m,skill.ratio*(m.setProfile?.healing??1),label);
          this.heal(ally,skill.ratio*(m.setProfile?.healing??1),label);
          break;
        }
        case 'physicalDamageAndStun':
          hit(skill.ratio,label);
          stun();break;
        case 'physicalDamageAndEvasion':
          timed(m,'evasion',skill.evasionBonus,skill.seconds);
          hit(skill.ratio,label);
          if(!this.result)this.emit('buff',m.name+' 閃避提升。',{position});
          break;
        case 'physicalDamageBuff':
          for(const ally of this.members.filter(x=>x.hp>0)){
            timed(ally,'buff',skill.ratio,skill.seconds);
          }
          this.emit('buff',label+'：全隊物理傷害提升 '+Math.round(skill.ratio*1000)/10+'%。',{position});
          break;
        case 'physicalDamageWithCrit':
          hit(skill.ratio,label,{critBonus:skill.critBonus});break;
        case 'multiHitPhysical':
          for(let i=0;i<skill.hits&&!this.result&&this.waveIndex===waveBefore;i++)hit(skill.ratio,label+' '+(i+1)+' 擊');
          break;
        case 'damageReduction':
          timed(m,'reduction',skill.ratio,skill.seconds);
          this.emit('buff',label+'：自身承傷降低 '+Math.round(skill.ratio*1000)/10+'%。',{position});break;
        case 'armorPiercingPhysical':
          hit(skill.ratio,label,{defenseIgnore:skill.defenseIgnore});break;
        case 'strategyDamageAndWeaken':
          timed(this,'weaken',skill.weaken,skill.seconds);
          hit(skill.ratio,label,{strategy:true});
          if(!this.result&&this.waveIndex===waveBefore)this.emit('buff',label+'：敵將傷害降低 '+Math.round(skill.weaken*100)+'%。',{position});break;
        case 'multiHitAndEvasion':
          timed(m,'evasion',skill.evasionBonus,skill.seconds);
          for(let i=0;i<skill.hits&&!this.result&&this.waveIndex===waveBefore;i++)hit(skill.ratio,label+' '+(i+1)+' 擊');
          break;
        case 'teamDamageReduction':
          for(const ally of this.members.filter(x=>x.hp>0)){
            timed(ally,'reduction',skill.ratio,skill.seconds);
          }
          this.emit('buff',label+'：全隊承傷降低 '+Math.round(skill.ratio*1000)/10+'%。',{position});break;
        case 'teamHeal':
          for(const ally of this.members.filter(x=>x.hp>0))this.heal(ally,skill.ratio*(m.setProfile?.healing??1),label);
          break;
        case 'strategyDamageAndStun':
          hit(skill.ratio,label,{strategy:true});stun();break;
        case 'piercingDamageAndStun':
          hit(skill.ratio,label,{defenseIgnore:skill.defenseIgnore});stun();break;
        default:throw Error('Unhandled skill '+skill.effect);
      }
      return true;
    }
    receiveAttack(){
      const {damage,name,kind}=this.cast;
      const blocked=this.guardUntil>this.time;
      if(blocked)this.guardUntil=0;
      const targets=kind==='sweep'?this.members.filter(m=>m.hp>0):[this.front].filter(Boolean);
      const counters=[];
      const weaken=this.weakenUntil>this.time?1-this.weaken:1;
      for(const m of targets){
        if(m.evasionUntil>this.time&&this.random()<m.evasion){
          this.emit('evade',m.name+' 閃避 '+name+'！',{position:m.position});
          continue;
        }
        const reduce=m.reductionUntil>this.time?1-m.reduction:1;
        const loss=Math.min(m.hp,Math.max(1,Math.ceil(damage*(blocked?.2:1)*m.profile.damageTakenMultiplier*(m.setProfile?.taken??1)*reduce*weaken*troops.takenFactor(m.troops,this.enemyTroopType))));
        m.hp-=loss;
        const casualties=troops.casualties(m.troops,loss,m.maxHp);
        if(casualties){m.troops.count-=casualties;this.emit('troopLoss',m.name+' 損失 '+casualties+' 名'+troops.types[m.troops.type].name+'。',{amount:casualties,memberId:m.id,troopType:m.troops.type,position:m.position});}
        this.emit('hurt',m.name+' '+(blocked?'防禦':'受到')+name+'，失去 '+loss+' 生命。',{amount:loss,blocked,position:m.position});
        if(!m.hp)this.emit('fallen',m.name+' 已倒下。',{position:m.position});
        else if(m.skill.effect==='counterattack'&&this.random()<m.skill.chance)counters.push(m);
      }
      this.scheduleAttack();
      this.syncFront();
      if(!this.front){this.finish('defeat');return;}
      for(const m of counters){
        if(this.result)break;
        this.stats.special++;
        this.skillHit(m,m.skill.ratio,m.name+'・'+m.skill.name);
      }
    }
  }


  // Campaign encounters retain the player team while successive enemy waves change.
  class CampaignCombat extends TeamCombat{
    constructor(onEvent=()=>{},weaponBonus=0,options={}){
      super(onEvent,weaponBonus,options);
      if(!options.chapter?.waves?.length)throw Error('CampaignCombat requires a chapter');
      this.chapter=options.chapter;
      this.waveIndex=0;
      this.enterWave(false);
    }
    enterWave(announce=true){
      this.wave=this.chapter.waves[this.waveIndex];
      this.enemyTroopType=troops.enemyType(this.chapter,this.waveIndex);
      this.enemyName=this.wave.name;
      this.bossMax=this.wave.hp+this.wave.extraHp*(this.members.length-1);
      this.boss=this.bossMax;
      this.armorMax=this.wave.armor;
      this.armor=this.armorMax;
      this.openUntil=0;this.rendAt=0;this.followQueued=false;
      this.cast=null;this.patternIndex=0;this.nextCast=this.wave.pattern[0];
      this.castAt=this.time+(announce?2200:3000);
      this.stunUntil=0;this.weakenUntil=0;this.weaken=0;
      if(announce)this.emit('wave', '下一波：'+this.enemyName+' 進場（'+(this.waveIndex+1)+'/'+this.chapter.waves.length+'）。',{waveIndex:this.waveIndex});
    }
    closeShell(){
      this.openUntil=0;this.armor=this.armorMax;this.followQueued=false;
    }
    beginAttack(){
      const kind=this.wave.pattern[this.patternIndex];
      const move=this.wave.attacks[kind];
      const duration=Math.max(700,move.duration-(this.enraged?(kind==='bell'?300:140):0));
      this.cast={...move,kind,start:this.time,end:this.time+duration,duration};
      this.emit('telegraph',this.enemyName+'・'+move.name+' 準備中。',{kind});
    }
    scheduleAttack(){
      this.patternIndex=(this.patternIndex+1)%this.wave.pattern.length;
      this.nextCast=this.wave.pattern[this.patternIndex];this.cast=null;
      this.castAt=this.time+Math.max(1400,this.wave.interval-(this.enraged?650:0));
    }
    finish(result){
      if(this.result)return;
      if(result==='victory'&&this.waveIndex<this.chapter.waves.length-1){
        this.emit('waveClear',this.enemyName+' 已擊破！',{waveIndex:this.waveIndex});
        this.waveIndex++;
        this.enterWave();
        return;
      }
      this.result=result;
      this.emit(result,result==='victory'?this.chapter.title+' 通關！':'全隊已失去戰鬥能力。');
    }
  }

  const api = { Combat, TeamCombat, CampaignCombat, max, timings, criticalMultiplier, rendArmorDamage, weaponDamageMultiplier, damageForHit };
  if (typeof module === 'object') module.exports = api;
  else root.TideCombat = api;
})(globalThis);
