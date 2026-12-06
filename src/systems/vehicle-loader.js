import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_URL = '/assets/vehicles/generic-passenger-car-pack.glb';

function fallbackCar() {
  const g=new THREE.Group();
  const paint=new THREE.MeshStandardMaterial({color:0xb83c32,roughness:.35,metalness:.2});
  const glass=new THREE.MeshStandardMaterial({color:0x263b48,roughness:.2});
  const rubber=new THREE.MeshStandardMaterial({color:0x17191c});
  const body=new THREE.Mesh(new THREE.BoxGeometry(2,.62,4.2),paint);body.position.y=.7;body.castShadow=true;g.add(body);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.7,.72,2),glass);cabin.position.set(0,1.32,-.15);g.add(cabin);
  const wheels=[];
  for(const x of [-1,1])for(const z of [-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.2,14),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.38,z*1.35);g.add(w);wheels.push(w);}
  g.userData.wheels=wheels;return g;
}
export async function loadDhakaSedan(scene){
  let car;
  try{
    const gltf=await new GLTFLoader().loadAsync(MODEL_URL);
    const src=gltf.scene, root=src.getObjectByName('RootNode')||src;
    const names=['Sedan Body','Wheel_A','Wheel_A001','Wheel_A002','Wheel_A003'];
    car=new THREE.Group();
    for(const name of names){const part=root.getObjectByName(name);if(part)car.add(part.clone(true));}
    if(!car.children.length)car=src;
    car.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    const b=new THREE.Box3().setFromObject(car), size=b.getSize(new THREE.Vector3()), center=b.getCenter(new THREE.Vector3());
    car.position.sub(center);car.scale.setScalar(4.5/Math.max(size.x,size.z,.001));car.position.y=.1;
    car.userData.wheels=[];car.traverse(o=>{if(o.name.toLowerCase().includes('wheel'))car.userData.wheels.push(o);});
  }catch(error){console.warn('Car GLB missing; using fallback model.',error);car=fallbackCar();}
  car.name='DhakaSedan';Object.assign(car.userData,{speed:0,maxSpeed:17,acceleration:10,brake:18});scene.add(car);return car;
}
export function updateVehicle(car,input,dt){
  const d=car.userData;
  if(input.forward)d.speed=Math.min(d.maxSpeed,d.speed+d.acceleration*dt);
  else if(input.backward)d.speed=Math.max(-d.maxSpeed*.35,d.speed-d.brake*dt);
  else d.speed=THREE.MathUtils.damp(d.speed,0,1.8,dt);
  const steer=(input.right?1:0)-(input.left?1:0);
  if(Math.abs(d.speed)>.05){car.rotation.y+=steer*Math.sign(d.speed)*Math.min(1.4,Math.abs(d.speed)/6)*dt;const f=new THREE.Vector3(0,0,-1).applyQuaternion(car.quaternion);car.position.addScaledVector(f,d.speed*dt);for(const w of d.wheels)w.rotation.x+=d.speed*dt*1.3;}
  car.position.x=THREE.MathUtils.clamp(car.position.x,-195,195);car.position.z=THREE.MathUtils.clamp(car.position.z,-195,195);
}
