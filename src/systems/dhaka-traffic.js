import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const OPTIONAL_VEHICLE_MODELS = [
  { kind: 'CNG', url: '/assets/vehicles/dhaka-cng.glb', length: 2.2 },
  { kind: 'Cycle rickshaw', url: '/assets/vehicles/dhaka-cycle-rickshaw.glb', length: 2.05 },
  { kind: 'Battery rickshaw', url: '/assets/vehicles/dhaka-battery-rickshaw.glb', length: 1.9 }
];

const mat = (color, roughness=.78, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const paint = {
  green:mat(0x13834c,.38,.18), red:mat(0xb9322c,.38,.2), blue:mat(0x245c91,.38,.18),
  yellow:mat(0xe5b32f,.45,.12), black:mat(0x171b1e), glass:mat(0x243d49,.18,.15),
  chrome:mat(0x9da7a9,.28,.65), rubber:mat(0x151719)
};
const ROAD_SPACING = 38;
const CYCLE_SECONDS = 20;

function mesh(parent,geo,material,x,y,z){
  const m=new THREE.Mesh(geo,material);
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function wheel(parent,x,y,z,r=.34){
  const w=mesh(parent,new THREE.CylinderGeometry(r,r,.15,14),paint.rubber,x,y,z);
  w.rotation.z=Math.PI/2;w.name='TrafficWheel';return w;
}
function makeCNG(){
  const g=new THREE.Group();
  mesh(g,new THREE.BoxGeometry(1.65,.62,2.15),paint.green,0,.82,0);
  mesh(g,new THREE.BoxGeometry(1.48,.72,1.35),paint.black,0,1.43,-.12);
  mesh(g,new THREE.BoxGeometry(1.18,.48,.045),paint.glass,0,1.49,-.81);
  mesh(g,new THREE.BoxGeometry(1.28,.48,.04),paint.glass,0,1.47,.57);
  mesh(g,new THREE.BoxGeometry(1.72,.12,2.2),paint.black,0,1.88,-.02);
  mesh(g,new THREE.BoxGeometry(.24,.13,.05),paint.chrome,-.53,.83,-1.09);
  mesh(g,new THREE.BoxGeometry(.24,.13,.05),paint.chrome,.53,.83,-1.09);
  wheel(g,-.83,.38,-.68,.35);wheel(g,.83,.38,-.68,.35);wheel(g,0,.38,.88,.38);
  return g;
}
function makeRickshaw(){
  const g=new THREE.Group();
  mesh(g,new THREE.BoxGeometry(1.22,.18,2.05),paint.green,0,.75,0);
  mesh(g,new THREE.BoxGeometry(1.15,.55,.95),paint.red,0,1.12,.48);
  mesh(g,new THREE.BoxGeometry(1.38,.12,1.3),paint.yellow,0,1.72,.48);
  for(const x of [-.58,.58]){
    mesh(g,new THREE.CylinderGeometry(.035,.035,.95,8),paint.chrome,x,1.23,.0);
    mesh(g,new THREE.CylinderGeometry(.035,.035,.95,8),paint.chrome,x,1.23,.95);
  }
  wheel(g,-.69,.34,-.62,.31);wheel(g,.69,.34,-.62,.31);wheel(g,0,.34,.91,.28);
  mesh(g,new THREE.BoxGeometry(.22,.08,.85),paint.chrome,0,.48,-.15);
  return g;
}
function makeBatteryRickshaw(){
  const g=new THREE.Group();
  mesh(g,new THREE.BoxGeometry(1.42,.46,1.9),paint.yellow,0,.7,0);
  mesh(g,new THREE.BoxGeometry(1.3,.52,1.08),paint.green,0,1.15,-.05);
  mesh(g,new THREE.BoxGeometry(1.4,.12,1.2),paint.blue,0,1.48,-.05);
  mesh(g,new THREE.BoxGeometry(1.16,.42,.05),paint.glass,0,1.18,-.6);
  for(const x of [-.64,.64])wheel(g,x,.34,-.52,.31);
  wheel(g,0,.34,.83,.31);
  return g;
}
function makeBus(){
  const g=new THREE.Group();
  mesh(g,new THREE.BoxGeometry(2.45,1.65,7.2),paint.blue,0,1.55,0);
  mesh(g,new THREE.BoxGeometry(2.48,.34,7.22),paint.red,0,.82,0);
  for(const z of [-2.6,-1.3,0,1.3,2.6])for(const x of [-1.235,1.235])
    mesh(g,new THREE.BoxGeometry(.035,.65,1.05),paint.glass,x,1.8,z);
  mesh(g,new THREE.BoxGeometry(2.35,.22,1.0),paint.yellow,0,2.42,-.5);
  for(const x of [-1.24,1.24]){
    wheel(g,x,.54,-2.25,.49);wheel(g,x,.54,2.25,.49);
  }
  mesh(g,new THREE.BoxGeometry(2.1,.1,.16),paint.chrome,0,.54,-3.62);
  return g;
}

function signalPhase(time, axis, offset){
  // Each junction alternates green time between east-west and north-south traffic.
  const phase=((time+offset+(axis==='z'?10:0))%CYCLE_SECONDS+CYCLE_SECONDS)%CYCLE_SECONDS;
  if(phase<8)return 'green';
  if(phase<10)return 'amber';
  return 'red';
}
function makeSignal(scene,x,z,axis,offset){
  const pole=new THREE.Group();
  pole.position.set(x,0,z);
  pole.rotation.y=axis==='z'?Math.PI/2:0;
  mesh(pole,new THREE.CylinderGeometry(.09,.12,5.8,8),paint.chrome,0,2.9,0);
  mesh(pole,new THREE.BoxGeometry(.85,2.0,.55),paint.black,0,5.2,-.1);
  const lamps=[];
  const colors=[0xf02020,0xf2b52e,0x28c96c];
  const emissive=[0x6c0000,0x5a3700,0x004b18];
  for(let i=0;i<3;i++){
    const lamp=mesh(pole,new THREE.SphereGeometry(.22,12,10),mat(colors[i],.25),0,5.85-i*.65,.2);
    lamp.material.emissive=new THREE.Color(emissive[i]);
    lamp.material.emissiveIntensity=.035;
    lamps.push(lamp);
  }
  scene.add(pole);
  return {lamps,axis,offset};
}
function addCrossing(scene,x,z,axis){
  const material=new THREE.MeshBasicMaterial({color:0xf0eee3});
  for(let i=-4;i<=4;i++){
    const geo=axis==='x'?new THREE.BoxGeometry(.8,.035,7):new THREE.BoxGeometry(7,.035,.8);
    const stripe=new THREE.Mesh(geo,material);
    stripe.position.set(x+(axis==='x'?i:0)*1.0,.13,z+(axis==='x'?0:i)*1.0);
    scene.add(stripe);
  }
}
function junctionOffset(gx,gz){
  // Stable offsets prevent every junction changing phase on the same frame.
  return ((gx*17+gz*29+90)%CYCLE_SECONDS+CYCLE_SECONDS)%CYCLE_SECONDS;
}

export function createDhakaTraffic(scene){
  const signals=[];
  const signalByJunction=new Map();
  for(let gx=-3;gx<=3;gx++)for(let gz=-3;gz<=3;gz++){
    const x=gx*ROAD_SPACING,z=gz*ROAD_SPACING,offset=junctionOffset(gx,gz);
    addCrossing(scene,x,z,'x');addCrossing(scene,x,z,'z');
    const pair=[
      makeSignal(scene,x+9,z+9,'x',offset),
      makeSignal(scene,x-9,z-9,'z',offset)
    ];
    signals.push(...pair);
    signalByJunction.set(gx+','+gz,pair);
  }

  const fleet=[];
  const optionalPlaceholders=new Map(OPTIONAL_VEHICLE_MODELS.map(asset=>[asset.kind,[]]));
  const specs=[
    {type:'CNG',factory:makeCNG,count:8,speed:5.0},
    {type:'Cycle rickshaw',factory:makeRickshaw,count:7,speed:2.2},
    {type:'Battery rickshaw',factory:makeBatteryRickshaw,count:7,speed:3.1},
    {type:'Bus',factory:makeBus,count:4,speed:4.2}
  ];
  let n=0;
  for(const spec of specs)for(let i=0;i<spec.count;i++){
    const vehicle=spec.factory();
    const horizontal=i%2===0;
    const lane=(Math.floor(i/2)%3-1)*2.25+(spec.type==='Bus'?0:.4);
    const roadIndex=(i*3+n)%7-3;
    const start=-185+(i*41+n*13)%370;
    const axis=horizontal?'x':'z',dir=(i%4<2?1:-1);
    vehicle.position.set(horizontal?start:roadIndex*ROAD_SPACING+lane,.02,horizontal?roadIndex*ROAD_SPACING+lane:start);
    vehicle.rotation.y=axis==='x'?(dir>0?-Math.PI/2:Math.PI/2):(dir>0?Math.PI:0);
    const cruiseSpeed=spec.speed*(.78+(i%4)*.12);
    const wheels=[];
    vehicle.traverse(object=>{
      if(object.isMesh && (/wheel|tire/i.test(object.name) || object.name==='TrafficWheel'))wheels.push(object);
    });
    vehicle.userData={
      axis,dir,speed:cruiseSpeed,currentSpeed:cruiseSpeed,cruiseSpeed,
      acceleration:spec.type==='Bus'?2.2:3.8,
      braking:spec.type==='Bus'?6.5:9.0,
      wheelRadius:spec.type==='Bus'?.49:spec.type==='CNG'?.35:.31,
      wheels,kind:spec.type,stopped:false,waitingAt:null
    };
    scene.add(vehicle);fleet.push(vehicle);
    optionalPlaceholders.get(spec.type)?.push(vehicle);
    n++;
  }

  function shouldStop(vehicle,time){
    const d=vehicle.userData,p=vehicle.position;
    const coordinate=d.axis==='x'?p.x:p.z;
    const nextJunction=d.dir>0
      ? Math.ceil((coordinate+.05)/ROAD_SPACING)*ROAD_SPACING
      : Math.floor((coordinate-.05)/ROAD_SPACING)*ROAD_SPACING;
    const distance=(nextJunction-coordinate)*d.dir;
    if(distance<0||distance>14)return false;
    const crossCoordinate=d.axis==='x'?p.z:p.x;
    const gx=d.axis==='x'?Math.round(nextJunction/ROAD_SPACING):Math.round(crossCoordinate/ROAD_SPACING);
    const gz=d.axis==='x'?Math.round(crossCoordinate/ROAD_SPACING):Math.round(nextJunction/ROAD_SPACING);
    const offset=junctionOffset(gx,gz);
    const state=signalPhase(time,d.axis,offset);
    // Stop at the approach line during red and amber; resume on green.
    return state!=='green'&&distance<12.5;
  }

  // Optional GLB models replace only their matching vehicle types. Each type keeps a procedural fallback.
  for(const asset of OPTIONAL_VEHICLE_MODELS){
    const placeholders=optionalPlaceholders.get(asset.kind) || [];
    if(!placeholders.length)continue;
    new GLTFLoader().load(asset.url, gltf => {
      const source=gltf.scene;
      const bounds=new THREE.Box3().setFromObject(source);
      const size=bounds.getSize(new THREE.Vector3());
      const center=bounds.getCenter(new THREE.Vector3());
      const footprint=Math.max(size.x,size.z,0.001);
      const scale=asset.length/footprint;
      source.position.sub(center);
      source.scale.setScalar(scale);
      source.position.y-=bounds.min.y*scale;
      source.traverse(object=>{
        if(object.isMesh){object.castShadow=true;object.receiveShadow=true;}
      });
      for(const placeholder of placeholders){
        const model=source.clone(true);
        model.position.copy(placeholder.position);
        model.rotation.copy(placeholder.rotation);
        const wheels=[];
        model.traverse(object=>{
          if(object.isMesh && /wheel|tire/i.test(object.name))wheels.push(object);
        });
        model.userData={...placeholder.userData,wheels,modelLoaded:true};
        scene.remove(placeholder);
        const index=fleet.indexOf(placeholder);
        if(index!==-1)fleet[index]=model;
        scene.add(model);
      }
      console.info(`Dhaka ${asset.kind} GLB loaded.`);
    }, undefined, error => {
      console.info(`Optional ${asset.kind} GLB unavailable; procedural vehicles remain active.`,error);
    });
  }

  return {
    fleet,signals,
    update(dt,time){
      for(const signal of signals){
        const state=signalPhase(time,signal.axis,signal.offset);
        const active=state==='red'?0:state==='amber'?1:2;
        signal.lamps.forEach((lamp,index)=>{
          lamp.material.emissiveIntensity=index===active?1.8:.035;
        });
      }
      for(const vehicle of fleet){
        const d=vehicle.userData,p=vehicle.position;
        const coordinate=d.axis==='x'?p.x:p.z;
        const nextJunction=d.dir>0
          ? Math.ceil((coordinate+.05)/ROAD_SPACING)*ROAD_SPACING
          : Math.floor((coordinate-.05)/ROAD_SPACING)*ROAD_SPACING;
        const distance=(nextJunction-coordinate)*d.dir;
        const redApproach=distance>=0&&distance<14&&shouldStop(vehicle,time);
        d.stopped=redApproach;
        const targetSpeed=redApproach?0:d.cruiseSpeed;
        const rate=targetSpeed<d.currentSpeed?d.braking:d.acceleration;
        d.currentSpeed=THREE.MathUtils.damp(d.currentSpeed,targetSpeed,rate,dt);
        if(d.currentSpeed<.035)d.currentSpeed=0;
        const travel=d.dir*d.currentSpeed*dt;
        if(d.axis==='x')p.x+=travel;
        else p.z+=travel;
        const wheelSpin=travel/Math.max(.12,d.wheelRadius);
        for(const wheel of d.wheels||[])wheel.rotation.x+=wheelSpin;
        const nextCoordinate=d.axis==='x'?p.x:p.z;
        if(nextCoordinate>205){if(d.axis==='x')p.x=-205;else p.z=-205;}
        else if(nextCoordinate< -205){if(d.axis==='x')p.x=205;else p.z=205;}
        vehicle.rotation.y=d.axis==='x'?(d.dir>0?-Math.PI/2:Math.PI/2):(d.dir>0?Math.PI:0);
      }
    }
  };
}
