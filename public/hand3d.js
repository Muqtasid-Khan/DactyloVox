// Live 3D hand view (Three.js, vendored). Driven ONLY by the user's own MediaPipe landmarks: no pre-made signs, no fake animation.
import * as THREE from "/vendor/three.module.min.js";
const CONN=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const TIPS=[4,8,12,16,20],K=4,UP=new THREE.Vector3(0,1,0);
let S=null;
export const isOpen=()=>!!S;
export function label(text,src){
  if(!S)return; const t=!text||text==='–'||src==='no hand'?'Show your hand to the camera':text;
  if(S.lab.textContent!==t)S.lab.textContent=t;
}
export function update(p,AR=4/3){
  if(!S)return; S.vis=!!p; if(!p)return;
  let cx=0,cy=0,cz=0; const raw=p.map(q=>[(0.5-q.x)*AR*K,(0.5-q.y)*K,-q.z*AR*K]);
  for(const r of raw){cx+=r[0];cy+=r[1];cz+=r[2]} cx/=21;cy/=21;cz/=21;
  raw.forEach((r,i)=>S.tgt[i].set(r[0]-cx,r[1]-cy,r[2]-cz));
}
export function close(){
  if(!S)return; cancelAnimationFrame(S.raf); S.ro.disconnect(); S.renderer.dispose(); S.box.remove(); S=null;
}
export function open(){
  if(S)return;
  const probe=document.createElement('canvas');
  if(!(probe.getContext('webgl2')||probe.getContext('webgl')))throw new Error('webgl unavailable');
  const box=document.createElement('section'); box.id='h3d'; box.setAttribute('role','region'); box.setAttribute('aria-label','Live 3D hand view');
  box.innerHTML='<header><b>Live 3D hand</b><small>on-device</small><button type="button" aria-label="Close 3D view">×</button></header><div class="h3dc" tabindex="0" aria-label="3D hand. Drag or use arrow keys to rotate, Home to reset."></div><p aria-live="polite">Show your hand to the camera</p>';
  document.body.append(box); const C=box.querySelector('.h3dc'),lab=box.querySelector('p'); box.querySelector('button').onclick=close;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); C.append(renderer.domElement);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,1,.1,50); cam.position.set(0,.3,7.5);
  scene.add(new THREE.AmbientLight(0x88aaaa,.8));
  const key=new THREE.PointLight(0x10d5d2,70,25); key.position.set(-3,3,4); const rim=new THREE.PointLight(0xff795f,55,25); rim.position.set(3,-1,-3); scene.add(key,rim);
  const rings=new THREE.Group();
  [[1.9,0x10d5d2,.5],[2.6,0x28bdb8,.35],[3.3,0xff795f,.3]].forEach(([r,c,o])=>rings.add(new THREE.Mesh(new THREE.RingGeometry(r,r+.014,128),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:THREE.DoubleSide}))));
  rings.rotation.x=-Math.PI/2.3; rings.position.y=-2; scene.add(rings);
  const hand=new THREE.Group(); scene.add(hand);
  const mat=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e,roughness:.35,metalness:.2,transparent:true});
  const jm=mat(0x10d5d2,0x0a6b6a),tm=mat(0xff795f,0x7a2c1e),bm=mat(0xf4f5f3,0x203030);
  const joints=[...Array(21)].map((_,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(TIPS.includes(i)?.09:.062,16,12),TIPS.includes(i)?tm:jm);hand.add(m);return m});
  const bones=CONN.map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,1,8),bm);hand.add(m);return m});
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const st={rx:-.15,ry:0},a=new THREE.Vector3(),b=new THREE.Vector3();
  const resize=()=>{const w=C.clientWidth||300,h=C.clientHeight||300;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  const ro=new ResizeObserver(resize); ro.observe(C); resize();
  let drag=null;
  C.onpointerdown=e=>{drag=[e.clientX,e.clientY];C.setPointerCapture(e.pointerId)};
  C.onpointermove=e=>{if(!drag)return;st.ry+=(e.clientX-drag[0])*.01;st.rx=Math.max(-1.2,Math.min(1.2,st.rx+(e.clientY-drag[1])*.01));drag=[e.clientX,e.clientY]};
  C.onpointerup=C.onpointercancel=()=>{drag=null};
  C.ondblclick=()=>{st.rx=-.15;st.ry=0};
  C.onkeydown=e=>{const d={ArrowLeft:[0,-.15],ArrowRight:[0,.15],ArrowUp:[-.15,0],ArrowDown:[.15,0]}[e.key];
    if(d){st.rx=Math.max(-1.2,Math.min(1.2,st.rx+d[0]));st.ry+=d[1];e.preventDefault()}else if(e.key==='Home'){st.rx=-.15;st.ry=0}};
  S={box,lab,renderer,ro,tgt:[...Array(21)].map(()=>new THREE.Vector3()),vis:false,raf:0};
  let op=0;
  const loop=()=>{
    S.raf=requestAnimationFrame(loop); if(document.hidden)return;
    op+=((S.vis?1:0)-op)*.15; for(const m of [jm,tm,bm])m.opacity=op*(m===bm?.85:1);
    hand.visible=op>.02; hand.rotation.set(st.rx,st.ry,0); if(!reduce)rings.rotation.z+=.003;
    joints.forEach((j,i)=>j.position.lerp(S.tgt[i],.5));
    CONN.forEach(([i,j],n)=>{a.copy(joints[i].position);b.copy(joints[j].position);const m=bones[n],d=b.clone().sub(a),l=d.length()||.001;
      m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(UP,d.normalize());m.scale.y=l});
    renderer.render(scene,cam);
  };
  loop();
}
