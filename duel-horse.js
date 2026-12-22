// Blender's four in-place actions are sampled against travel distance, so
// slow motion, impact holds and returning to the saddle use one clock.
window.loadDuelHorse=async function(){
  'use strict';
  const T=window.THREE,loader=new window.HorseGLTF.GLTFLoader();
  async function loadScript(src){
    await new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src=src;el.onload=resolve;el.onerror=reject;
      document.head.append(el);
    });
  }
  async function offline(){
    const atlas=window.duelAtlas??={};
    await Promise.all([
      atlas.horses||loadScript('art/duel-horses.js'),
      atlas.rigParts||loadScript('art/warhorse-file.js')
    ]);
    const [a,b]=atlas.rigParts;
    const bytes=[a,atlas.horses.split(',')[1],b].map(part=>atob(part));
    const data=new Uint8Array(bytes.reduce((n,s)=>n+s.length,0));
    let offset=0;
    for(const s of bytes)for(let i=0;i<s.length;i++)data[offset++]=s.charCodeAt(i);
    return loader.parseAsync(data.buffer,'');
  }
  const asset=location.protocol==='file:'?await offline():await loader.loadAsync('art/warhorse.glb');
  return (body,right)=>{
    const horse=window.HorseGLTF.clone(asset.scene);
    body.add(horse);
    horse.traverse(node=>{
      if(!node.isSkinnedMesh)return;
      node.frustumCulled=false;
      // Both coats are packed in the GLB. The second is half a texture below.
      if(right){
        node.material=node.material.clone();
        node.material.map=node.material.map.clone();
        node.material.map.offset.y=.5;
        node.material.map.needsUpdate=true;
      }
    });
    const mixer=new T.AnimationMixer(horse);
    const clips=Object.fromEntries(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip).play()]));
    function sample(name,phase,weight){
      const clip=clips[name];
      clip.time=(phase-Math.floor(phase))*clip.getClip().duration;
      clip.setEffectiveWeight(weight);
    }
    function animate(time,cycles,speed,turn,spook){
      const rear=Math.min(1,spook);
      const gallop=window.DuelMotion.smooth(.35,.94,speed)*(1-.47*turn);
      const travel=speed*(1-rear);
      sample('Idle',time*(right?.376:.333)+(right?.46:0),(1-speed)*(1-rear));
      sample('Walk',cycles*2.15/1.02,travel*(1-gallop));
      sample('Gallop',cycles,travel*gallop);
      sample('Rear',.5,rear);
      mixer.update(0);
      horse.updateWorldMatrix(true,true);
    }
    return {animate,bone:name=>horse.getObjectByName(name)};
  };
};
