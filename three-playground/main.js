import * as THREE from './vendor/three.module.min.js';
const canvas=document.getElementById('bg');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0x1b1340,8,22);
const camera=new THREE.PerspectiveCamera(55,1,.1,100);
camera.position.z=9;
scene.add(new THREE.HemisphereLight(0xbfd8ff,0x3a1c71,1.1));
const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(4,6,6);scene.add(key);
const rim=new THREE.PointLight(0xff7eb6,60,30);rim.position.set(-6,-3,3);scene.add(rim);
const colors=[0xff7eb6,0xffd166,0x7ee8fa,0xb28dff,0x8affc1];
const geos=[new THREE.IcosahedronGeometry(.6,0),new THREE.TorusGeometry(.5,.2,16,40),new THREE.OctahedronGeometry(.65),new THREE.SphereGeometry(.5,32,24),new THREE.TorusKnotGeometry(.4,.14,80,12),new THREE.BoxGeometry(.8,.8,.8)];
const items=[];
function make(i){
  const m=new THREE.Mesh(geos[i%geos.length],new THREE.MeshStandardMaterial({color:colors[i%colors.length],roughness:.25,metalness:.15,flatShading:i%3==0}));
  m.position.set((Math.random()-.5)*16,(Math.random()-.5)*9,(Math.random()-.5)*9-2);
  m.userData={s:.2+Math.random()*.5,off:Math.random()*6.28,sc:.7+Math.random()*1.1};
  m.scale.setScalar(m.userData.sc);m.rotation.set(Math.random()*3,Math.random()*3,0);
  scene.add(m);items.push(m);
}
for(let i=0;i<26;i++)make(i);
const mouse={x:0,y:0,tx:0,ty:0};
addEventListener('pointermove',e=>{mouse.tx=e.clientX/innerWidth-.5;mouse.ty=e.clientY/innerHeight-.5});
addEventListener('deviceorientation',e=>{if(e.gamma!=null){mouse.tx=Math.max(-.5,Math.min(.5,e.gamma/60));mouse.ty=Math.max(-.5,Math.min(.5,(e.beta-45)/90))}});
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
document.getElementById('burst').addEventListener('click',e=>{e.preventDefault();for(const m of items){m.userData.v=new THREE.Vector3((Math.random()-.5)*.4,Math.random()*.4,(Math.random()-.5)*.3)}});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clock=new THREE.Clock();
function tick(){
  const t=clock.getElapsedTime();
  mouse.x+=(mouse.tx-mouse.x)*.05;mouse.y+=(mouse.ty-mouse.y)*.05;
  camera.position.x=mouse.x*4;camera.position.y=-mouse.y*3;camera.lookAt(0,0,0);
  for(const m of items){
    const u=m.userData;
    if(!reduce){m.rotation.x+=.004*u.s*4;m.rotation.y+=.006*u.s*4}
    if(u.v){m.position.add(u.v);u.v.multiplyScalar(.93);u.v.y-=.004;if(u.v.length()<.01)u.v=null}
    else m.position.y+=reduce?0:Math.sin(t*u.s+u.off)*.004;
  }
  renderer.render(scene,camera);requestAnimationFrame(tick);
}
tick();
