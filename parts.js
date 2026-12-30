/* 角色零件：混亂館長、你自己（黃頭人）。想改外型改這裡 */
import * as T from './three.module.min.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const rnd=(a=1,b=0)=>b+Math.random()*(a-b);
let brushTex;
function brush(){ // 顏料筆觸
  if(brushTex)return brushTex;
  const s=512,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');g.fillStyle='#909090';g.fillRect(0,0,s,s);g.lineCap='round';
  for(let i=0;i<900;i++){const v=150+rnd(60)|0,x=rnd(s),y=rnd(s),t=rnd(6.3),l=14+rnd(34);g.strokeStyle=`rgba(${v},${v},${v},.5)`;g.lineWidth=3+rnd(9);
    for(const ox of[-s,0,s])for(const oy of[-s,0,s]){g.beginPath();g.moveTo(x+ox,y+oy);g.lineTo(x+ox+Math.cos(t)*l,y+oy+Math.sin(t)*l);g.stroke()}}
  brushTex=new T.CanvasTexture(c);brushTex.wrapS=brushTex.wrapT=T.RepeatWrapping;return brushTex}
export function paint(color,bump=6,rough=.65,rep=1){
  const m=brush().clone();m.repeat.set(rep,rep);m.colorSpace=T.SRGBColorSpace;m.needsUpdate=true;
  const b=brush().clone();b.repeat.set(rep,rep);b.needsUpdate=true;
  return new T.MeshStandardMaterial({color:new T.Color(color).multiplyScalar(2.3),map:m,bumpMap:b,bumpScale:bump*.55,roughness:rough})}
const mesh=(g,m,p)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);return o};
function wobble(g,a){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+a*(Math.sin(x*5+y*3)+Math.sin(y*6.5+z*4)+Math.sin(z*4.5+x*2));p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g}

/* 會彎的管子：角、尾巴共用。update(點) 每格重算 */
export class Bend extends T.Group{
  constructor(r0,r1,mat,seg=30,rad=10){super();Object.assign(this,{r0,r1,seg,rad});
    const n=(seg+1)*(rad+1),g=new T.BufferGeometry(),idx=[],uv=[];
    for(let i=0;i<=seg;i++)for(let j=0;j<=rad;j++){uv.push(i/seg*4,j/rad);if(i<seg&&j<rad){const a=i*(rad+1)+j,b=a+rad+1;idx.push(a,b,a+1,b,b+1,a+1)}}
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    this.g=g;const m=mesh(g,mat);m.frustumCulled=false;this.add(m);this.tip=mesh(new T.SphereGeometry(r1,12,10),mat);this.add(this.tip)}
  update(pts){const c=new T.CatmullRomCurve3(pts),P=this.g.attributes.position,N=this.g.attributes.normal,{seg,rad,r0,r1}=this;
    const p=V(),t=V(),n=V(1,0,.01),b=V();
    for(let i=0;i<=seg;i++){c.getPoint(i/seg,p);c.getTangent(i/seg,t);n.addScaledVector(t,-n.dot(t)).normalize();b.crossVectors(t,n);const r=(r0+(r1-r0)*i/seg)*(1+.05*Math.sin(i*1.1));
      for(let j=0;j<=rad;j++){const a=j/rad*Math.PI*2,x=Math.cos(a),y=Math.sin(a),k=i*(rad+1)+j,nx=n.x*x+b.x*y,ny=n.y*x+b.y*y,nz=n.z*x+b.z*y;P.setXYZ(k,p.x+nx*r,p.y+ny*r,p.z+nz*r);N.setXYZ(k,nx,ny,nz)}}
    P.needsUpdate=N.needsUpdate=true;this.tip.position.copy(p);return this}}

const glow=()=>new T.MeshBasicMaterial({color:'#fff'});
export function eye(s,ring){const g=new T.Group(),ball=mesh(new T.SphereGeometry(.17*s,28,20),paint('#17121f',1,.3));ball.scale.set(1.12,1,.5);g.add(ball);
  const iris=new T.Group();iris.add(mesh(new T.TorusGeometry(.078*s,.022*s,8,28),paint('#c0202a',2,.4)));iris.position.z=.078*s;g.add(iris);
  g.add(mesh(new T.SphereGeometry(.024*s,10,8),glow(),[.055*s,.065*s,.088*s]),mesh(new T.SphereGeometry(.011*s,8,6),glow(),[-.055*s,-.055*s,.088*s]));
  if(ring){const r=mesh(new T.TorusGeometry(.19*s,.024*s,8,36),paint('#e8b93a',4));r.scale.x=1.1;g.add(r)}
  g.userData.iris=iris;g.userData.r=.035*s;return g}

/* ---------- 館長 ---------- */
export function makeCurator(){
  const G=new T.Group(),body=new T.Group();G.add(body);const black=paint('#0d0c10',8,.7),rx=.56,ry=.52,rz=.5;
  body.add(mesh(wobble(new T.SphereGeometry(1,32,24),.03).scale(rx,ry,rz),black));
  const N=4200,fur={value:1},fm=new T.MeshStandardMaterial({color:'#0f0e13',roughness:.9});
  fm.onBeforeCompile=s=>{s.uniforms.uFur=fur;s.vertexShader='uniform float uFur;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.y=(position.y+.1)*uFur-.1;')};
  const f=new T.InstancedMesh(new T.ConeGeometry(.015,.2,4,1,true),fm,N),q=new T.Quaternion(),M=new T.Matrix4();f.frustumCulled=false;
  for(let i=0;i<N;i++){const d=V().randomDirection(),n=V(d.x/rx+rnd(.4,-.4),d.y/ry+rnd(.4,-.3),d.z/rz+rnd(.35,-.35)).normalize();q.setFromUnitVectors(V(0,1,0),n);M.compose(V(d.x*rx,d.y*ry,d.z*rz).addScaledVector(n,.05),q,V(1,rnd(1.35,.6),1));f.setMatrixAt(i,M)}
  body.add(f);
  const horn=new Bend(.125,.045,black,18),tail=new Bend(.07,.04,black,20),red=new Bend(.016,.012,paint('#a3141c',3),20,6);body.add(horn,tail,red);
  const e=eye(1.6,true);e.position.set(-.02,.1,.5);body.add(e);
  const bow=new T.Group(),rm=paint('#c0202a',5);for(const s of[-1,1]){const c=mesh(new T.ConeGeometry(.2,.34,18),rm,[s*.17,0,0]);c.rotation.z=s*Math.PI/2;c.scale.z=.5;bow.add(c)}bow.add(mesh(new T.SphereGeometry(.085,14,10),rm));bow.scale.setScalar(.72);bow.position.set(0,-.33,.53);body.add(bow);
  const legs=[-1,1].map(s=>{const l=new T.Group(),c=mesh(new T.CylinderGeometry(.13,.12,1,14).translate(0,-.5,0),black),k=mesh(new T.SphereGeometry(.135,14,10),black);k.scale.z=1.25;l.add(c,k);l.position.set(s*.22,-.32,.04);body.add(l);return{l,c,k,s}});
  const hold=new T.Group();hold.position.y=.5;body.add(hold);
  const S={leg:.45,fur:1,lid:1,horn:0,step:0,amp:0,sq:0,t:0};
  G.scale.setScalar(.42);
  G.userData={S,e,hold,bow,body,fur:fm,pose(dt){S.t+=dt;
    fur.value=S.fur;const h=S.leg+.32+.1;body.position.y=h+Math.abs(Math.sin(S.step))*S.amp*.07;body.rotation.z=Math.sin(S.step)*S.amp*.09;
    const br=1+Math.sin(S.t*2.2)*.012+S.sq;body.scale.set(2-br,br,2-br);
    for(const L of legs){L.c.scale.y=S.leg;L.k.position.set(0,-S.leg,.03);L.l.rotation.x=Math.sin(S.step+(L.s>0?Math.PI:0))*S.amp*.65}
    const k=S.horn,w=Math.sin(S.t*2)*.02;
    horn.update([V(-.4,.2,.08),V(-.68,.27+k*.12,.14),V(-.9,.14+k*.42+w,.2),V(-1+k*.2,-.08+k*.95+w,.22)]);
    const s=Math.sin(S.t*3)*.12,tp=[V(.05,.02,-.42),V(.15,.12,-.72),V(.32+s,.32,-.86),V(.55+s,.28,-.9),V(.72+s*1.6,.5,-.86)];tail.update(tp);red.update(tp.map(p=>V(p.x,p.y+.05,p.z+.045)));
    e.scale.y=Math.max(.1,S.lid)}};
  return G}

/* ---------- 你：畫裡的黃頭人，背後視角會看到他 ---------- */
export function makeVisitor(){
  const G=new T.Group(),yel=paint('#e3a516',6,.62,2),body=new T.Group(),head=new T.Group();G.add(body,head);
  const pr=[[0,0],[.235,0],[.24,.04],[.215,.35],[.185,.7],[.15,.95],[.085,1.02],[0,1.03]].map(p=>new T.Vector2(...p));
  body.add(mesh(wobble(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(28),32),.01),paint('#827d7a',6,.85,1.5)));
  const arms=[-1,1].map(s=>{const a=new T.Group();a.add(new Bend(.034,.038,yel,12,8).update([V(0,0,0),V(s*.075,-.16,.03),V(s*.09,-.34,.09)]));a.position.set(s*.165,.84,.01);body.add(a);return a});
  const neck=new Bend(.056,.05,yel,16,10);G.add(neck);
  const h=mesh(wobble(new T.SphereGeometry(.2,32,24),.01),paint('#e3a516',6));h.scale.set(.96,1.05,.86);head.add(h);
  const e=eye(.66,false);e.position.set(.012,0,.145);head.add(e);
  // 頭髮：正面一道弧，後腦勺一片
  const pts=[];for(let i=0;i<=10;i++){const t=.95+i*.26;pts.push(V(Math.cos(t)*.225,Math.sin(t)*.235+.018,.02))}const bk=paint('#0d0c10',7,.55);head.add(new Bend(.05,.058,bk,24).update(pts));
  const back=mesh(wobble(new T.SphereGeometry(.212,28,18,0,6.283,0,1.55),.012),bk);back.rotation.x=-.95;back.scale.set(1.02,1.05,.95);head.add(back);
  G.scale.setScalar(.94);const S={t:0,lean:0,sway:0};
  G.userData={S,e,arms,pose(dt,v){S.t+=dt;S.sway+=dt*v*5;const w=Math.sin(S.sway)*Math.min(1,v)*.035,b=Math.sin(S.t*1.7)*.004;body.rotation.z=w;body.rotation.x=Math.min(.09,v*.05);
    const hx=-w*.6,hy=1.36+b,hz=.03+v*.03+S.lean*.12;head.position.set(hx,hy,hz);head.rotation.set(S.lean*.05,0,-w*1.4);neck.update([V(0,.97,0),V(hx*.3,1.06,.0),V(hx*.8,1.14,hz*.6),V(hx,1.2,hz*.9)]);arms.forEach((a,i)=>a.rotation.x=Math.sin(S.sway+i*Math.PI)*Math.min(1,v)*.25)}};
  return G}
export {T,mesh};
