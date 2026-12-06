import * as THREE from 'three';

const mat=(color,roughness=.86,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const concrete=mat(0xb7b5aa), curb=mat(0x777b78), poleMat=mat(0x555b5d,.55,.45);
const dark=mat(0x20272a), wood=mat(0x805a38), steel=mat(0x62696b,.48,.55);
const glass=mat(0x183d4a,.22,.12), red=mat(0xb8332e), green=mat(0x16734a), yellow=mat(0xe4b32c);
const roadWhite=new THREE.MeshBasicMaterial({color:0xece8d9});
const signPalette=[0x145b43,0x9b2727,0x174b82,0x9a5a18,0x342c65,0x1d6260];

function addBox(parent,w,h,d,material,x,y,z){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function addCylinder(parent,r1,r2,h,material,x,y,z,segments=10){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),material);
  m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
function makeSignTexture(title,subtitle,color){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=220;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#'+color.toString(16).padStart(6,'0');ctx.fillRect(0,0,768,220);
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(10,10,748,200);
  ctx.strokeStyle='#f5e9c8';ctx.lineWidth=7;ctx.strokeRect(12,12,744,196);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#fff8e8';ctx.font='bold 66px "Noto Sans Bengali", "Hind Siliguri", sans-serif';
  ctx.fillText(title,384,91,710);
  ctx.font='bold 28px Arial, sans-serif';ctx.fillStyle='#fff1c6';ctx.fillText(subtitle,384,166,710);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}
function addSign(parent,title,subtitle,color,w=5.2,h=1.5){
  const texture=makeSignTexture(title,subtitle,color);
  const board=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}));
  board.position.set(0,3.25,0);parent.add(board);
  addBox(parent,w+.12,.12,.16,steel,0,4.05,0);
  return board;
}
function makeShop(scene,x,z,rotation,title,subtitle,color){
  const group=new THREE.Group();group.position.set(x,0,z);group.rotation.y=rotation;scene.add(group);
  addBox(group,5.8,2.9,1.35,mat(0xd4c9b5),0,1.48,0);
  addBox(group,5.9,.18,1.48,wood,0,2.98,0);
  addBox(group,5.25,1.6,.08,glass,0,1.48,-.72);
  addBox(group,1.55,1.05,.12,mat(0x9c7652),-1.65,1.15,-.8);
  addBox(group,1.55,1.05,.12,mat(0x9c7652),1.65,1.15,-.8);
  addSign(group,title,subtitle,color,5.5,1.35);
  const awning=addBox(group,6.15,.13,1.2,mat(color),0,2.55,-.85);
  awning.rotation.x=-.12;
  for(const sx of [-2.75,2.75])addBox(group,.12,2.7,.12,wood,sx,1.35,-.7);
  // Display counter and small merchandise blocks.
  addBox(group,2.2,.85,.8,wood,0,.48,-1.35);
  for(let i=0;i<4;i++)addBox(group,.22,.28,.24,mat([0xc64b38,0x2e8a67,0xd5a52b,0x426c9b][i]),-.72+i*.48,.98,-1.55);
  return group;
}
function makeTeaStall(scene,x,z,rotation=0){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
  addBox(g,2.8,.16,1.35,wood,0,.92,0);
  for(const sx of [-1.25,1.25])for(const sz of [-.52,.52])addBox(g,.09,1.65,.09,steel,sx,.82,sz);
  addBox(g,3.05,.14,1.55,mat(0x3b7b55),0,1.78,0);
  addBox(g,2.45,.08,1.1,mat(0xb43c32),0,1.88,0);
  // Tea kettle, cups and jars.
  addCylinder(g,.28,.24,.38,steel,-.62,1.2,-.05,14);
  addCylinder(g,.12,.12,.12,mat(0x222629),-.62,1.43,-.05,12);
  for(let i=0;i<5;i++){
    const cup=new THREE.Mesh(new THREE.CylinderGeometry(.09,.075,.15,10),mat(0xd9d0b8));
    cup.position.set(-.05+i*.28,1.12,-.22);g.add(cup);
  }
  for(let i=0;i<2;i++){
    addBox(g,.38,.48,.38,mat(i?0x9b6937:0x376c4e),.55+i*.48,1.22,.1);
  }
  for(let i=0;i<3;i++){
    const stool=new THREE.Group();stool.position.set(-.5+i*.65,0,1.05);g.add(stool);
    addCylinder(stool,.28,.28,.12,red,0,.42,0,12);
    for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
      addBox(stool,.055,.42,.055,steel,Math.cos(a)*.18,.21,Math.sin(a)*.18);
    }
  }
}
function makeStreetLight(scene,x,z,rotation=0){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
  addCylinder(g,.11,.16,6.8,poleMat,0,3.4,0,12);
  addBox(g,.12,.12,1.65,poleMat,.55,6.55,0);
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(.72,.18,.5),mat(0xffe3a1,.4));
  lamp.position.set(1.25,6.45,0);g.add(lamp);
  const glow=new THREE.PointLight(0xffd99a,.32,10);glow.position.set(1.2,6.1,0);g.add(glow);
}
function makeUtilityPole(scene,x,z){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  addCylinder(g,.12,.18,8.4,wood,0,4.2,0,8);
  addBox(g,2.2,.12,.14,wood,0,7.65,0);
  for(const sx of [-.8,0,.8]){
    addCylinder(g,.035,.035,.48,steel,sx,7.95,0,8);
  }
  addBox(g,.65,.45,.55,steel,.3,6.8,0);
  return g;
}
function makeRoadSign(scene,x,z,rotation,text,color){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);
  addCylinder(g,.07,.09,3.5,poleMat,0,1.75,0,8);
  const board=addBox(g,1.7,.72,.09,mat(color),0,3.05,0);
  const texture=makeSignTexture(text,'DHANMONDI • DHAKA',color);
  board.material=new THREE.MeshBasicMaterial({map:texture});
}
function makeBin(scene,x,z){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  addCylinder(g,.34,.28,.85,mat(0x315d4b),0,.48,0,12);
  addCylinder(g,.38,.38,.1,dark,0,.94,0,12);
  addBox(g,.12,.06,.12,mat(0xe7dfc7),0,.99,0);
}
function makeTreeGuard(scene,x,z){
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  addBox(g,1.8,.08,1.8,curb,0,.08,0);
  for(let i=-1;i<=1;i++){
    addBox(g,.07,.65,1.55,steel,i*.48,.42,0);
    addBox(g,1.55,.65,.07,steel,0,.42,i*.48);
  }
}
function makeFootpathDetails(scene){
  const tile=mat(0xc4c0b4),tileAlt=mat(0xb9b5aa),tactile=mat(0xd6b34c);
  for(let road=-3;road<=3;road++){
    const p=road*38;
    for(const side of [-1,1]){
      // Existing footpath slab is 3m wide, with subtle paving seams.
      for(let t=-190;t<200;t+=12){
        const x=p+side*8.7,z=t;
        const seam=addBox(scene,.045,.025,3,tileAlt,x,.205,z);
        seam.castShadow=false;
      }
      for(let t=-180;t<190;t+=38){
        const strip=addBox(scene,.34,.035,2.7,tactile,p+side*8.7,.22,t);
        strip.castShadow=false;
      }
    }
  }
}
export function createDhakaEnvironment(scene){
  makeFootpathDetails(scene);
  // Roadside shopfronts inspired by Dhanmondi's mixed residential-retail edges.
  const shops=[
    ['ফার্মেসি','PHARMACY • MEDICINE',0x145b43],
    ['মোবাইল সার্ভিস','MOBILE • ACCESSORIES',0x174b82],
    ['চা ঘর','TEA • SNACKS',0x9b2727],
    ['মুদি দোকান','GROCERY • DAILY NEEDS',0x9a5a18],
    ['স্টেশনারি','BOOKS • PRINT • STATIONERY',0x342c65],
    ['রেস্টুরেন্ট','RESTAURANT • FOOD',0x1d6260],
    ['ফ্লেক্সিলোড','MOBILE RECHARGE • bKash',0x145b43],
    ['ফল ভান্ডার','FRESH FRUITS',0x9a5a18]
  ];
  let index=0;
  for(let road=-2;road<=2;road++){
    const p=road*38;
    for(let side of [-1,1]){
      const data=shops[index%shops.length],z=p+19;
      makeShop(scene,p+side*10.5,z,side>0?Math.PI/2:-Math.PI/2,data[0],data[1],data[2]);
      index++;
    }
  }
  // Tea stalls and small street vendors at selected corners.
  makeTeaStall(scene,-10.8,-8.5,0);
  makeTeaStall(scene,48.5,10.8,Math.PI/2);
  makeTeaStall(scene,-48.5,48.5,Math.PI/4);
  for(const [x,z] of [[-13,-13],[25,25],[63,-13],[-51,63],[101,25]])makeBin(scene,x,z);
  for(const [x,z] of [[-19,-19],[19,57],[57,-57],[-57,19],[95,95]])makeTreeGuard(scene,x,z);
  // Streetlights and utility poles on alternating footpath edges.
  for(let road=-3;road<=3;road++){
    const p=road*38;
    makeStreetLight(scene,p+10.8,p+5,Math.PI/2);
    makeStreetLight(scene,p-10.8,p-5,-Math.PI/2);
    if(road%2===0){
      makeUtilityPole(scene,p+11.8,p+13);
      makeUtilityPole(scene,p-11.8,p-13);
    }
  }
  // Short overhead utility cables across selected blocks.
  const cableMat=new THREE.LineBasicMaterial({color:0x33383a});
  for(let i=-2;i<=2;i++){
    const x=i*38+11.8;
    const points=[new THREE.Vector3(x,7.8,-160),new THREE.Vector3(x+1.2,7.2,0),new THREE.Vector3(x,7.8,160)];
    const geo=new THREE.BufferGeometry().setFromPoints(points);
    scene.add(new THREE.Line(geo,cableMat));
  }
  // Direction and neighborhood signs.
  makeRoadSign(scene,11,-15,Math.PI/2,'ধানমন্ডি',0x145b43);
  makeRoadSign(scene,-11,61,-Math.PI/2,'রোড ২৭',0x174b82);
  makeRoadSign(scene,87,11,0,'ঢাকা',0x145b43);
  // Decorative drain covers and curb reflectors.
  for(let i=-3;i<=3;i++){
    for(const side of [-1,1]){
      const cover=addBox(scene,.8,.045,.48,mat(0x555a5b),i*38+side*7.25,.18,side*5);
      cover.castShadow=false;
      addBox(scene,.16,.08,.18,yellow,i*38+side*7.25,.23,side*5);
    }
  }
}
