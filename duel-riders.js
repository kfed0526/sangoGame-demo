// Both characters are skinned in Blender. Game-space handles use the original
// +X riding axis; bindControls maps them into each bone's exported rest axes.
window.loadDuelRiders=async function(anisotropy){
  'use strict';
  const T=window.THREE,loader=new window.HorseGLTF.GLTFLoader();
  async function localRig(){
    window.duelAtlas??={};
    const atlas=window.duelAtlas;
    await Promise.all(['riders','kit','riderParts'].map(key=>{
      if(atlas[key])return;
      return new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src=key==='riderParts'?'art/riders-file.js':'art/duel-'+key+'.js';
        script.onload=resolve;script.onerror=reject;
        document.head.append(script);
      });
    }));
    const parts=atlas.riderParts.map((part,i)=>atob(i%2?atlas[part].split(',')[1]:part));
    const data=new Uint8Array(parts.reduce((length,part)=>length+part.length,0));
    let offset=0;
    for(const part of parts)for(let i=0;i<part.length;i++)data[offset++]=part.charCodeAt(i);
    return loader.parseAsync(data.buffer,'');
  }
  const asset=location.protocol==='file:'?await localRig():await loader.loadAsync('art/riders.glb');
  asset.scene.updateMatrixWorld(true);
  return function mount(body,right){
    const prefix=right?'LuBu_':'GuanYu_',near=right?-1:1;
    const rig=asset.scene.getObjectByName(prefix+'Rig');
    const bind=JSON.parse(rig.userData.bindControls);
    const rest=name=>new T.Matrix4().fromArray(bind[name]);
    const handles=new Map();
    function handle(name,parent=body,parentName=null){
      const obj=new T.Group();
      const base=rest(name);
      if(parentName)base.premultiply(rest(parentName).invert());
      base.decompose(obj.position,obj.quaternion,obj.scale);
      parent.add(obj);
      handles.set(name,obj);
      return obj;
    }
    const seat=handle('Pelvis'),man=handle('Spine');
    const face=handle('Head',man,'Spine'),cape=handle('Cape',man,'Spine');
    const weapon=handle('Weapon',man,'Spine');
    const hems=[1,2,3,4].map(i=>handle('Hem'+i,cape,'Cape'));
    const hair=right?[handle('PlumeL',face,'Head'),handle('PlumeR',face,'Head')]:[handle('Beard',face,'Head')];
    const arms=['Rear','Lead'].map((name,i)=>{
      const upper=handle(name+'Arm',man,'Spine');
      const forearm=handle(name+'Elbow',man,'Spine');
      const pad=handle(name+'Guard',man,'Spine');
      const hand=handle(name+'Hand',weapon,'Weapon');
      const side=i?-near:near;
      return {upper,forearm,pad,hand,start:upper.position.clone(),
        pole:new T.Vector3(i?.13:-.73,-1,side*.48),base:pad.quaternion.clone()};
    });
    const links=[];
    rig.traverse(node=>{
      if(node.isSkinnedMesh){
        node.frustumCulled=false;
        node.material.side=T.DoubleSide;
        if(node.material.map)node.material.map.anisotropy=Math.min(4,anisotropy);
      }
      if(!node.isBone)return;
      const name=node.name.slice(prefix.length);
      const ctrl=handles.get(name);
      if(ctrl){
        node.matrixAutoUpdate=false;
        links.push({node,ctrl,offset:rest(name).invert().multiply(node.matrixWorld)});
      }
    });
    // Sample the authored clips on a separate bone hierarchy. This keeps
    // the live grip solver free to align the two weapons at the collision.
    const reference=rig.getObjectByName(prefix+'Pelvis').clone(true);
    reference.traverse(bone=>{bone.matrixAutoUpdate=true;});
    const sampler=new T.Group();
    sampler.add(reference);
    const clips=new Map();
    for(const clip of asset.animations){
      if(!clip.name.startsWith(prefix))continue;
      const tracks=clip.tracks.map(track=>{
        const {nodeName,propertyName}=T.PropertyBinding.parseTrackName(track.name);
        const target=sampler.getObjectByName(nodeName);
        return {field:target[propertyName],curve:track.createInterpolant()};
      });
      clips.set(clip.name.slice(prefix.length),phase=>{
        const at=clip.duration*T.MathUtils.clamp(phase,0,1);
        for(const {field,curve} of tracks)field.fromArray(curve.evaluate(at));
        sampler.updateMatrixWorld(true);
      });
    }
    const transforms=new Map(links.map(({node,offset})=>[
      node.name.slice(prefix.length),{source:sampler.getObjectByName(node.name),toHandle:offset.clone().invert()}
    ]));
    const temp=new T.Matrix4(),local=new T.Matrix4(),pos=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3();
    function sampled(name,out){
      const {source,toHandle}=transforms.get(name);
      return out.multiplyMatrices(source.matrixWorld,toHandle);
    }
    function gesture(label,phase,weight){
      if(!weight)return;
      clips.get(label)(phase);
      const spine=sampled('Spine',temp);
      spine.decompose(pos,rot,scale);
      man.quaternion.slerp(rot,weight*.7);
      spine.invert();
      for(const [name,obj] of [['Weapon',weapon],['Head',face]]){
        sampled(name,local).premultiply(spine).decompose(pos,rot,scale);
        obj.quaternion.slerp(rot,weight);
        if(name==='Weapon')obj.position.lerp(pos,weight);
      }
    }
    // At defeat the palms let go of the shaft. Play the full baked rig,
    // including the independent weapon path, without reapplying hand IK.
    const fallBones=[];
    rig.traverse(node=>{
      if(node.isBone)fallBones.push({node,source:sampler.getObjectByName(node.name),
        restLocal:node.matrixAutoUpdate?node.matrix.clone():null});
    });
    function dismount(phase){
      clips.get('Fall')(phase);
      const weight=T.MathUtils.smoothstep(phase,0,.15);
      for(const {node,source,restLocal} of fallBones){
        if(restLocal)node.matrixAutoUpdate=false;
        local.copy(source.matrix);
        if(source===reference){
          local.elements[12]+=-.077;
          local.elements[13]+=1.87;
        }
        if(weight===1)node.matrix.copy(local);
        else{
          local.decompose(pos,rot,scale);
          node.matrix.decompose(node.position,node.quaternion,node.scale);
          node.position.lerp(pos,weight);
          node.quaternion.slerp(rot,weight);
          node.scale.lerp(scale,weight);
          node.updateMatrix();
        }
      }
    }
    body.add(rig);
    function update(time,speed,hit){
      for(const {node,restLocal} of fallBones){
        if(restLocal&&!node.matrixAutoUpdate){
          restLocal.decompose(node.position,node.quaternion,node.scale);
          node.matrixAutoUpdate=true;
          node.updateMatrix();
        }
      }
      // Small lag at the cloak hem, beard and plume tips.
      hems.forEach((hem,i)=>{
        const u=(i+1)/4,phase=time*(4+speed*6)-u*8;
        hem.position.y=-.073*(i+1)+u*(.066+speed*.097)*Math.sin(phase);
        hem.position.z=near*(.214+.08*u*Math.cos(phase));
        hem.rotation.z=.085*Math.cos(phase);
      });
      hair.forEach((part,i)=>{
        part.rotation.z=(right?0:.095)+(.04+.068*speed)*Math.sin(time*5.2-i*.6)+hit*.1;
      });
      for(const {upper,pad,base} of arms){
        pad.quaternion.copy(base).slerp(upper.quaternion,.32);
      }
      seat.updateWorldMatrix(true,true);
      man.updateWorldMatrix(false,true);
      rig.updateWorldMatrix(false,false);
      // Parents precede their children. Preserve the full matrix so stretched
      // elbows don't transmit nonuniform scale to the hands or grip.
      for(const {node,ctrl,offset} of links){
        node.matrix.copy(node.parent.matrixWorld).invert().multiply(ctrl.matrixWorld).multiply(offset);
        node.updateWorldMatrix(false,false);
      }
    }
    return {seat,man,face,cape,weapon,arms,update,gesture,dismount};
  };
};
