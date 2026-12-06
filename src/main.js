import * as THREE from 'three';
import { loadDhakaSedan, updateVehicle } from './systems/vehicle-loader.js';
import { createDhakaTraffic } from './systems/dhaka-traffic.js';
import { createDhakaPedestrians } from './systems/dhaka-pedestrians.js';
import { createDhakaEnvironment } from './systems/dhaka-environment.js';
import { loadOutOnParolePlayer } from './systems/player-character.js';
import './style.css';

const loading = document.querySelector('#loading');
const startScreen = document.querySelector('#start-screen');
const startButton = document.querySelector('#start');
const fpsLabel = document.querySelector('#fps');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db4c0);
scene.fog = new THREE.Fog(0x9db4c0, 65, 260);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.querySelector('#game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdceeff, 0x62604d, 2.0));
const sun = new THREE.DirectionalLight(0xffe2b5, 3.0);
sun.position.set(-45, 80, 35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -100; sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100; sun.shadow.camera.bottom = -100;
scene.add(sun);
const dhakaTraffic = createDhakaTraffic(scene);
const dhakaPedestrians = createDhakaPedestrians(scene, dhakaTraffic);

const mat = (color, roughness=0.9) => new THREE.MeshStandardMaterial({color, roughness});
const groundMat = mat(0x777b70);
const roadMat = mat(0x30363a);
const sidewalkMat = mat(0xb6b2a5);
const buildingMats = [0xb8a995,0xc5c0b2,0x9dadae,0xd1c6b3,0xaaaeb0,0x8d9997].map(c=>mat(c));
const glassMat = new THREE.MeshStandardMaterial({color:0x55717d, roughness:0.35, metalness:0.15});
const greenMat = mat(0x315b3c);

function box(w,h,d,material,x,y,z,shadow=true){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z); mesh.castShadow=shadow; mesh.receiveShadow=true; scene.add(mesh); return mesh;
}

box(420,1,420,groundMat,0,-0.55,0,false);
for(let i=-3;i<=3;i++){
  const p=i*38;
  box(14,0.12,420,roadMat,p,0.02,0,false);
  box(420,0.12,14,roadMat,0,0.025,p,false);
  for(const s of [-1,1]){
    box(3,0.22,420,sidewalkMat,p+s*8.7,0.08,0,false);
    box(420,0.22,3,sidewalkMat,0,0.08,p+s*8.7,false);
  }
}
const lineMat= new THREE.MeshBasicMaterial({color:0xd8d1b2});
for(let i=-3;i<=3;i++) for(let z=-190;z<200;z+=12) box(0.18,0.025,5,lineMat,i*38,0.10,z,false);
for(let i=-3;i<=3;i++) for(let x=-190;x<200;x+=12) box(5,0.025,0.18,lineMat,x,0.105,i*38,false);

let seed=76231;
function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
for(let gx=-5;gx<=5;gx++) for(let gz=-5;gz<=5;gz++){
  if(Math.abs(gx)>3 || Math.abs(gz)>3) continue;
  const cx=gx*38+19, cz=gz*38+19;
  for(let k=0;k<3;k++){
    const x=cx+(k-1)*8+(rand()-.5)*2;
    const z=cz+(rand()-.5)*17;
    const w=6+rand()*4, d=7+rand()*8, floors=2+Math.floor(rand()*8), h=floors*3.2;
    const m=buildingMats[Math.floor(rand()*buildingMats.length)];
    box(w,h,d,m,x,h/2,z);
    box(w+0.3,0.45,d+0.3,mat(0x777b78),x,h+0.18,z,false);
    for(let floor=0;floor<floors;floor++){
      for(let wx=-1;wx<=1;wx++){
        const win=box(1.05,1.25,0.08,glassMat,x+wx*w*.27,floor*3.2+2,z-d/2-0.05,false);
        win.castShadow=false;
      }
    }
    if(rand()>.55) box(1.8,1.5,1.8,mat(0x697a83),x,h+1,z,false);
  }
}

for(let i=0;i<75;i++){
  const x=(rand()-.5)*350, z=(rand()-.5)*350;
  if(Math.abs((x/38)-Math.round(x/38))<.24 || Math.abs((z/38)-Math.round(z/38))<.24) continue;
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.3,7),mat(0x59402d));
  trunk.position.set(x,1.15,z); trunk.castShadow=true; scene.add(trunk);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(1.5+rand(),8,7),greenMat);
  crown.position.set(x,3.2,z); crown.castShadow=true; scene.add(crown);
}

createDhakaEnvironment(scene);

const player=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,5,8),mat(0x263b58));
body.position.y=1.0; body.castShadow=true; player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),mat(0xb77b56));
head.position.y=1.83; head.castShadow=true; player.add(head);
const backpack=new THREE.Mesh(new THREE.BoxGeometry(.58,.62,.25),mat(0x9a6a34));
backpack.position.set(0,1.05,.42); player.add(backpack);
player.position.set(0,0,8); scene.add(player);
let playerAnimator = null;
loadOutOnParolePlayer(player).then(animator => { playerAnimator = animator; })
  .catch(error => console.info('Optional Out on Parole player GLB unavailable; using fallback player.', error));

const keys={};
let trafficCar=null, driving=false;
loadDhakaSedan(scene).then(car=>{trafficCar=car;car.position.set(7,0,8);car.rotation.y=Math.PI;}).catch(console.error);
addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='KeyR'&&!driving)player.position.set(0,0,8);if(e.code==='KeyE'&&trafficCar){if(driving){driving=false;player.visible=true;player.position.copy(trafficCar.position).add(new THREE.Vector3(2,0,0));}else if(player.position.distanceTo(trafficCar.position)<6){driving=true;player.visible=false;}}});
addEventListener('keyup',e=>keys[e.code]=false);
let yaw=0, pitch=-0.16, pointerLocked=false, running=false;
renderer.domElement.addEventListener('click',()=>{if(!isTouch()) renderer.domElement.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>pointerLocked=document.pointerLockElement===renderer.domElement);
document.addEventListener('mousemove',e=>{if(pointerLocked){yaw-=e.movementX*.0022;pitch=THREE.MathUtils.clamp(pitch-e.movementY*.0015,-.65,.25);}});
function isTouch(){return matchMedia('(pointer: coarse)').matches;}
startButton.addEventListener('click',()=>{startScreen.style.display='none';if(!isTouch())renderer.domElement.requestPointerLock?.();});

const stick=document.querySelector('#stick'), knob=document.querySelector('#stick-knob');
let joy={x:0,y:0}, stickPointer=null;
stick.addEventListener('pointerdown',e=>{stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);moveStick(e);});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)moveStick(e);});
function moveStick(e){
  const r=stick.getBoundingClientRect(), dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
  const max=38,len=Math.hypot(dx,dy),scale=len>max?max/len:1;
  const x=dx*scale,y=dy*scale;knob.style.transform=`translate(${x}px,${y}px)`;
  joy.x=x/max;joy.y=y/max;
}
function resetStick(){stickPointer=null;joy.x=0;joy.y=0;knob.style.transform='translate(0,0)';}
stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
document.querySelector('#run').addEventListener('pointerdown',()=>running=true);
document.querySelector('#run').addEventListener('pointerup',()=>running=false);
document.querySelector('#run').addEventListener('pointercancel',()=>running=false);
document.querySelector('#look').addEventListener('click',()=>{yaw+=Math.PI/4;});

const clock=new THREE.Clock();
let frames=0, fpsTime=0;
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  dhakaTraffic.update(dt, clock.elapsedTime);
  dhakaPedestrians.update(dt, clock.elapsedTime);
  if(startScreen.style.display==='none'){
    let forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;
    let side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x;
    const sprint=running||keys.ShiftLeft||keys.ShiftRight;
    const speed=sprint?10:5.2;
    const direction=new THREE.Vector3(side,0,-forward);
    if(direction.lengthSq()>1)direction.normalize();
    direction.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
    if(driving && trafficCar){
      updateVehicle(trafficCar,{forward:forward>.1,backward:forward<-.1,left:side<-.1,right:side>.1},dt);
      const target=trafficCar.position.clone().add(new THREE.Vector3(0,1.6,0));
      const offset=new THREE.Vector3(Math.sin(trafficCar.rotation.y)*9,3.4,Math.cos(trafficCar.rotation.y)*9);
      camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target);
    } else {
      player.position.addScaledVector(direction,speed*dt);
      playerAnimator?.update(dt, direction.lengthSq() > 0.001, sprint);
      player.position.x=THREE.MathUtils.clamp(player.position.x,-195,195);
      player.position.z=THREE.MathUtils.clamp(player.position.z,-195,195);
      if(direction.lengthSq()>.001)player.rotation.y=Math.atan2(direction.x,direction.z)+Math.PI;
      const target=new THREE.Vector3(player.position.x,player.position.y+1.35,player.position.z);
      const distance=7.2;
      const offset=new THREE.Vector3(Math.sin(yaw)*distance,2.7,Math.cos(yaw)*distance);
      camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));
      camera.lookAt(target.x,target.y+pitch*5,target.z);
    }
  } else {
    camera.position.set(0,85,115);camera.lookAt(0,0,0);
  }
  renderer.render(scene,camera);
  frames++;fpsTime+=dt;if(fpsTime>.5){fpsLabel.textContent=Math.round(frames/fpsTime)+' FPS';frames=0;fpsTime=0;}
}
animate();
loading.style.display='none';

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);
});
