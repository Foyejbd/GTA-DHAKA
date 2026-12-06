import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';

const ROAD = 38;
const CYCLE = 20;
const skinColors = [0xb97855,0x8d5a42,0xd09a70,0x9b684e];
const shirtColors = [0x285b83,0x9c3d32,0x3d754f,0xb18a36,0x5b4b78,0x3b4148];
const mat = color => new THREE.MeshStandardMaterial({color,roughness:.88});

function phase(time,axis,offset){
  const t=((time+offset+(axis==='z'?10:0))%CYCLE+CYCLE)%CYCLE;
  if(t<8)return 'green';
  if(t<10)return 'amber';
  return 'red';
}
function makePerson(index){
  const root=new THREE.Group(),skin=mat(skinColors[index%skinColors.length]);
  const shirt=mat(shirtColors[index%shirtColors.length]);
  const pants=mat(index%2?0x242b35:0x4b4a45);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.48,4,7),shirt);
  torso.position.y=1.05;root.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),skin);
  head.position.y=1.52;root.add(head);
  const legL=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.38,3,6),pants);
  const legR=legL.clone();legL.position.set(-.11,.48,0);legR.position.set(.11,.48,0);root.add(legL,legR);
  const armL=new THREE.Mesh(new THREE.CapsuleGeometry(.06,.32,3,6),skin);
  const armR=armL.clone();armL.position.set(-.29,1.08,0);armR.position.set(.29,1.08,0);root.add(armL,armR);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  // Ambient foot traffic follows short sidewalk loops between building corners.
  const sidewalkWalkers=[];
  for(let i=0;i<18;i++){
    const gx=(i%5)-2,gz=(Math.floor(i/5)%3)-1;
    const cx=gx*ROAD,cz=gz*ROAD,left=cx-14.5,right=cx+14.5,top=cz-14.5,bottom=cz+14.5;
    const route=[new THREE.Vector3(left,0,top),new THREE.Vector3(right,0,top),new THREE.Vector3(right,0,bottom),new THREE.Vector3(left,0,bottom)];
    const person=makePerson(id++),startIndex=i%4;
    person.root.position.copy(route[startIndex]);scene.add(person.root);
    sidewalkWalkers.push({...person,route,routeIndex:startIndex,progress:0,speed:1+random()*.45,phase:random()*Math.PI*2});
  }
  return {root,legL,legR,armL,armR};
}


function loadAnimatedPedestrian(scene, walkers, sidewalkWalkers){
  const loader=new GLTFLoader();
  loader.load('/assets/characters/dhaka-pedestrian.glb',gltf=>{
    const bounds=new THREE.Box3().setFromObject(gltf.scene);
    const size=bounds.getSize(new THREE.Vector3());
    const scale=size.y>0?1.72/size.y:1;
    for(const w of [...walkers,...sidewalkWalkers]){
      const model=cloneSkeleton(gltf.scene);
      model.scale.setScalar(scale);
      const modelBounds=new THREE.Box3().setFromObject(model);
      model.position.y-=modelBounds.min.y;
      model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
      const old=w.root,parent=old.parent,position=old.position.clone(),rotation=old.rotation.clone();
      parent?.remove(old);
      const root=new THREE.Group();root.position.copy(position);root.rotation.copy(rotation);root.add(model);parent?.add(root);
      w.root=root;w.model=model;
      if(gltf.animations?.length){
        w.mixer=new THREE.AnimationMixer(model);
        const walk=gltf.animations.find(a=>/walk|run|locomotion/i.test(a.name))||gltf.animations[0];
        const idle=gltf.animations.find(a=>/idle|stand/i.test(a.name));
        w.walkAction=w.mixer.clipAction(walk);
        w.idleAction=idle?w.mixer.clipAction(idle):null;
        w.idleAction?.play();
        if(w.isSidewalkWalker||w.state==='crossing')w.walkAction.play();
      }
    }
  },undefined,error=>console.info('Optional pedestrian GLB unavailable; procedural characters remain active.',error));
}
\nexport function createDhakaPedestrians(scene,traffic){
  const walkers=[];let seed=90317;
  const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  let id=0;
  for(let gx=-2;gx<=2;gx++)for(let gz=-2;gz<=2;gz++){
    if((gx+gz)%2!==0)continue;
    for(let n=0;n<2;n++){
      const crossingAxis=n===0?'x':'z',person=makePerson(id++);
      const offset=((gx*17+gz*29+90)%CYCLE+CYCLE)%CYCLE;
      const sign=random()<.5?-1:1,along=random()<.5?-1:1;
      const junctionX=gx*ROAD,junctionZ=gz*ROAD;
      const start=crossingAxis==='x'
        ?new THREE.Vector3(junctionX+along*5.8,0,junctionZ-sign*9.2)
        :new THREE.Vector3(junctionX-sign*9.2,0,junctionZ+along*5.8);
      const end=crossingAxis==='x'
        ?new THREE.Vector3(start.x,0,junctionZ+sign*9.2)
        :new THREE.Vector3(junctionX+sign*9.2,0,start.z);
      person.root.position.copy(start);scene.add(person.root);
      walkers.push({...person,crossingAxis,offset,sign,along,junctionX,junctionZ,
        state:'waiting',wait:random()*4,progress:0,speed:1.15+random()*.35,
        phase:random()*Math.PI*2,from:start.clone(),to:end.clone()});
    }
  }
  loadAnimatedPedestrian(scene,walkers,sidewalkWalkers);\n  return {
    walkers,
    update(dt,time){
      for(const w of sidewalkWalkers){\n        w.isSidewalkWalker=true;w.mixer?.update(dt);
        const from=w.route[w.routeIndex],nextIndex=(w.routeIndex+1)%w.route.length,to=w.route[nextIndex];
        const blocked=traffic?.fleet?.some(v=>{
          const dx=v.position.x-w.root.position.x,dz=v.position.z-w.root.position.z;
          return dx*dx+dz*dz<4;
        });
        if(!blocked){
          w.progress+=w.speed*dt/29;
          if(w.progress>=1){w.progress=0;w.routeIndex=nextIndex;}
          w.root.position.lerpVectors(from,to,w.progress);
          const direction=to.clone().sub(from);
          w.root.rotation.y=Math.atan2(direction.x,direction.z);
          const stride=Math.sin(time*8+w.phase)*.42;
          w.legL.rotation.x=stride;w.legR.rotation.x=-stride;
          w.armL.rotation.x=-stride*.5;w.armR.rotation.x=stride*.5;
        }
      }
      for(const w of walkers){\n        w.mixer?.update(dt);
        const red=phase(time,w.crossingAxis,w.offset)==='red';
        if(w.state==='waiting'){
          w.wait=Math.max(0,w.wait-dt);
          if(w.wait===0&&red){w.state='crossing';w.progress=0;w.idleAction?.fadeOut(.15);w.walkAction?.reset().fadeIn(.15).play();}
          w.root.position.y=Math.sin(time*2+w.phase)*.025;
        }else{
          const blocked=traffic?.fleet?.some(v=>{
            const dx=v.position.x-w.root.position.x,dz=v.position.z-w.root.position.z;
            return dx*dx+dz*dz<5.5;
          });
          if(!blocked){
            w.progress=Math.min(1,w.progress+w.speed*dt/18.4);
            w.root.position.lerpVectors(w.from,w.to,w.progress);
            const direction=w.to.clone().sub(w.from);
            w.root.rotation.y=Math.atan2(direction.x,direction.z);
            const stride=Math.sin(time*9+w.phase)*.48;
            w.legL.rotation.x=stride;w.legR.rotation.x=-stride;
            w.armL.rotation.x=-stride*.55;w.armR.rotation.x=stride*.55;
          }
          if(w.progress>=1){
            w.state='waiting';w.wait=2.5+w.phase%2;w.walkAction?.fadeOut(.15);w.idleAction?.reset().fadeIn(.15).play();
            const oldFrom=w.from.clone();w.from.copy(w.to);w.to.copy(oldFrom);w.progress=0;
          }
        }
      }
    }
  };
}
