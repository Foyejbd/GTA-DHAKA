import * as THREE from 'three';

const mat = (color, roughness=.78, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const paint = {
  green:mat(0x13834c,.38,.18), red:mat(0xb9322c,.38,.2), blue:mat(0x245c91,.38,.18),
  yellow:mat(0xe5b32f,.45,.12), black:mat(0x171b1e), glass:mat(0x243d49,.18,.15),
  chrome:mat(0x9da7a9,.28,.65), rubber:mat(0x151719), seat:mat(0x30251e)
};
function mesh(parent,geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function wheel(parent,x,y,z,r=.34){const w=mesh(parent,new THREE.CylinderGeometry(r,r,.15,14),paint.rubber,x,y,z);w.rotation.z=Math.PI/2;return w;}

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
 for(const x of [-.58,.58]){mesh(g,new THREE.CylinderGeometry(.035,.035,.95,8),paint.chrome,x,1.23,.0);mesh(g,new THREE.CylinderGeometry(.035,.035,.95,8),paint.chrome,x,1.23,.95);}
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
 for(const z of [-2.6,-1.3,0,1.3,2.6])for(const x of [-1.235,1.235])mesh(g,new THREE.BoxGeometry(.035,.65,1.05),paint.glass,x,1.8,z);
 mesh(g,new THREE.BoxGeometry(2.35,.22,1.0),paint.yellow,0,2.42,-.5);
 for(const x of [-1.24,1.24]){wheel(g,x,.54,-2.25,.49);wheel(g,x,.54,2.25,.49);}
 mesh(g,new THREE.BoxGeometry(2.1,.1,.16),paint.chrome,0,.54,-3.62);
 return g;
}
function makeSignal(scene,x,z,rotation=0){
 const pole=new THREE.Group();pole.position.set(x,0,z);pole.rotation.y=rotation;
 mesh(pole,new THREE.CylinderGeometry(.09,.12,5.8,8),paint.chrome,0,2.9,0);
 mesh(pole,new THREE.BoxGeometry(.85,2.0,.55),paint.black,0,5.2,-.1);
 const lamps=[];
 for(let i=0;i<3;i++){const l=mesh(pole,new THREE.SphereGeometry(.22,12,10),mat([0xf02020,0xf2b52e,0x28c96c][i],.25),0,5.85-i*.65,.2);l.material.emissive=new THREE.Color([0x6c0000,0x5a3700,0x004b18][i]);l.material.emissiveIntensity=.05;lamps.push(l);}
 scene.add(pole);return {lamps,phase:Math.random()*18};
}
function addCrossing(scene,x,z,axis){
 const m=new THREE.MeshBasicMaterial({color:0xf0eee3});
 for(let i=-4;i<=4;i++){
  const geo=axis==='x'?new THREE.BoxGeometry(.8,.035,7):new THREE.BoxGeometry(7,.035,.8);
  const stripe=new THREE.Mesh(geo,m);stripe.position.set(x+(axis==='x'?i*1.0:0),.13,z+(axis==='x'?0:i*1.0));scene.add(stripe);
 }
}
export function createDhakaTraffic(scene){
 const signals=[];
 for(let gx=-3;gx<=3;gx++)for(let gz=-3;gz<=3;gz++){
  const x=gx*38,z=gz*38;
  addCrossing(scene,x,z,'x');addCrossing(scene,x,z,'z');
  signals.push(makeSignal(scene,x+9,z+9,0));
 }
 const fleet=[];
 const specs=[
  {type:'CNG',factory:makeCNG,color:0x13834c,count:8,speed:5.0},
  {type:'Cycle rickshaw',factory:makeRickshaw,color:0x13834c,count:7,speed:2.2},
  {type:'Battery rickshaw',factory:makeBatteryRickshaw,color:0xe5b32f,count:7,speed:3.1},
  {type:'Bus',factory:makeBus,color:0x245c91,count:4,speed:4.2}
 ];
 let n=0;
 for(const spec of specs)for(let i=0;i<spec.count;i++){
  const vehicle=spec.factory();const horizontal=i%2===0;const lane=(Math.floor(i/2)%3-1)*2.25+(spec.type==='Bus'?0:0.4);
  const roadIndex=(i*3+n)%7-3;const start=-185+(i*41+n*13)%370;
  const axis=horizontal?'x':'z',dir=(i%4<2?1:-1);
  vehicle.position.set(horizontal?start:roadIndex*38+lane,.02,horizontal?roadIndex*38+lane:start);
  vehicle.rotation.y=axis==='x'?(dir>0?-Math.PI/2:Math.PI/2):(dir>0?Math.PI:0);
  vehicle.userData={axis,dir,speed:spec.speed*(.78+(i%4)*.12),kind:spec.type,phase:i*1.7};
  scene.add(vehicle);fleet.push(vehicle);n++;
 }
 return {
  fleet,signals,
  update(dt,time){
   for(const s of signals){
    const phase=(time+s.phase)%18,green=phase<10,yellow=phase>=10&&phase<12;
    s.lamps.forEach((l,i)=>{const on=(i===2&&green)||(i===1&&yellow)||(i===0&&!green&&!yellow);l.material.emissiveIntensity=on?1.8:.035;});
   }
   for(const v of fleet){
    const d=v.userData,p=v.position;
    const lanePos=d.axis==='x'?p.z:p.x;
    const nearJunction=Math.abs((d.axis==='x'?p.x:p.z)/38-Math.round((d.axis==='x'?p.x:p.z)/38))<.11;
    const phase=(time+d.phase)%18,red=phase>=12;
    const stopped=nearJunction&&red&&Math.abs(lanePos%38)<11;
    if(!stopped){if(d.axis==='x')p.x+=d.dir*d.speed*dt;else p.z+=d.dir*d.speed*dt;}
    if(Math.abs(d.axis==='x'?p.x:p.z)>205){if(d.axis==='x')p.x=-p.x;else p.z=-p.z;}
    v.rotation.y=d.axis==='x'?(d.dir>0?-Math.PI/2:Math.PI/2):(d.dir>0?Math.PI:0);
   }
  }
 };
}
