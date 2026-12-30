/* 大眼睛左邊牆上的鏡子：無框、拱頂。照進去，你是混亂的樣子 */
import {T,V,mesh,makeCurator} from './parts.js';
import * as RM from './room.js';
const {HW,H}=RM,W=1.7,MH=3.1,Y0=.16,PX=-HW+.02;
export function makeMirror(S,room,me,cam){
  const rt=new T.WebGLRenderTarget(512,934,{type:T.HalfFloatType,samples:4}),vc=new T.PerspectiveCamera(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),tm=new T.Matrix4();
  // 形狀：下方小圓角、上面整個半圓；邊緣一圈斜切
  const FORM=`float sd(vec2 p){vec2 h=vec2(${(W/2).toFixed(3)},${(MH/2).toFixed(3)});if(p.y>h.y-h.x)return length(p-vec2(0.,h.y-h.x))-h.x;float r=.05;vec2 q=vec2(abs(p.x),max(-p.y,-h.y+h.x*2.))-h+r;if(p.y>0.)return abs(p.x)-h.x;q=vec2(abs(p.x),-p.y)-h+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}`;
  const mt=new T.ShaderMaterial({transparent:true,uniforms:{map:{value:rt.texture},tm:{value:tm}},vertexShader:`uniform mat4 tm;varying vec4 r;varying vec2 q;varying vec3 w;void main(){q=position.xy;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform sampler2D map;varying vec4 r;varying vec2 q;varying vec3 w;${FORM}
    void main(){float d=sd(q),aa=fwidth(d);if(d>aa)discard;vec2 e=vec2(.004,0.),n=vec2(sd(q+e.xy)-sd(q-e.xy),sd(q+e.yx)-sd(q-e.yx))/.008;float b=smoothstep(-.052,-.046,d);vec2 u=r.xy/r.w+n*b*vec2(-.028,.028);
    vec3 c=texture2D(map,clamp(u,.002,.998)).rgb;c=c*vec3(.95,.985,1.)+vec3(.006,.008,.011);c+=b*(.035+.12*smoothstep(.2,.95,dot(n,normalize(vec2(-.5,.85)))))+smoothstep(.006,.0,abs(d+.049))*.10;gl_FragColor=vec4(c,1.-smoothstep(-aa,aa,d));
    #include <colorspace_fragment>
    }`}),m=mesh(new T.PlaneGeometry(W,MH),mt);m.rotation.y=Math.PI/2;S.add(m);
  // 鏡子後面一圈淡光，黑牆上才看得到它
  const c=document.createElement('canvas');c.width=128;c.height=200;{const g=c.getContext('2d');g.filter='blur(13px)';g.fillStyle='rgba(214,190,150,.95)';g.beginPath();g.roundRect(30,28,68,144,[34,34,6,6]);g.fill();if(!('filter'in g)){g.clearRect(0,0,128,200);const q=g.createRadialGradient(64,100,30,64,100,64);q.addColorStop(0,'rgba(214,190,150,.8)');q.addColorStop(1,'rgba(214,190,150,0)');g.fillStyle=q;g.fillRect(0,0,128,200)}}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const glow=mesh(new T.PlaneGeometry(W*128/68,MH*200/144),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.5,depthWrite:false}));glow.rotation.y=Math.PI/2;S.add(glow);
  // 鏡子裡才有的東西：另一個你、背後一片霧白
  const D=makeCurator(),U=D.userData;U.bow.visible=false;D.scale.setScalar(.84);D.visible=false;S.add(D);
  const mist=mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;float h(float n){return fract(sin(n*127.1)*43758.5);}void main(){float r=floor(u.y*150.),e=length((u-vec2(.5,.46))*vec2(1.25,1.))+(h(r)-.5)*.055+(h(floor(u.y*46.)+9.)-.5)*.04;vec3 c=mix(vec3(.60,.575,.53),vec3(.012,.011,.017),smoothstep(.16,.52,e));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`}));mist.rotation.y=-Math.PI/2;mist.scale.set(9,H,1);mist.visible=false;S.add(mist);
  let end=null,warmOn=false;const dir=V(),up=V(),v2=V(),z=()=>RM.END+3.15;
  function place(){end=RM.END;m.position.set(PX,Y0+MH/2,z());glow.position.set(-HW+.008,Y0+MH/2,z());mist.position.set(HW-.32,H/2,z())}
  const near=P=>P.x<HW&&P.z<z()+8;
  return{D,z,near,force(v){warmOn=v},
   step(dt,P){if(end!==RM.END)place();if(!near(P))return;const s=U.S;s.leg+=(.95-s.leg)*.1;s.horn=.35+Math.sin(s.t*1.3)*.18;s.step+=Math.min(P.v*4.2,9)*dt;s.amp+=(Math.min(1,P.v/1.4)*.7-s.amp)*Math.min(1,dt*7);U.pose(dt);D.position.set(P.x,me.position.y,P.z);D.rotation.y=P.face},
   render(R,P){if(end===null)place();const p=cam.position;cam.getWorldDirection(dir);if(!warmOn){if(!near(P)||p.x<PX+.05)return;v2.copy(m.position).sub(p);if(v2.dot(dir)<-.5)return}
    up.set(0,1,0).applyQuaternion(cam.quaternion);vc.position.set(2*PX-p.x,p.y,p.z);vc.up.set(-up.x,up.y,up.z);vc.lookAt(vc.position.x-dir.x,p.y+dir.y,p.z+dir.z);vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);tm.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    // 眼睛看著鏡子外面的你
    const e=U.e,i=e.userData.iris,rr=e.userData.r;v2.copy(vc.position);D.visible=true;D.updateMatrixWorld(true);e.parent.worldToLocal(v2).sub(e.position).normalize();i.position.x+=(Math.max(-1,Math.min(1,v2.x))*rr*1.5-i.position.x)*.15;i.position.y+=(Math.max(-1,Math.min(1,v2.y))*rr*1.5-i.position.y)*.15;
    const mv=me.visible,sh=room.mat.uniforms.shine.value;me.visible=m.visible=glow.visible=false;mist.visible=true;room.mat.uniforms.shine.value=0;R.setRenderTarget(rt);R.clear();R.render(S,vc);R.setRenderTarget(null);me.visible=mv;m.visible=glow.visible=true;mist.visible=D.visible=false;room.mat.uniforms.shine.value=sh}}}
