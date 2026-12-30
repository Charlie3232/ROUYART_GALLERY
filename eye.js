/* 盡頭的大眼睛，就是館長（混亂）的眼睛：黃圈、黑底、紅圈。沒有眼皮，黃圈從一條線慢慢撐開。vis＝淡入，open＝張開多少，gaze＝看哪裡 */
import {T} from './parts.js';
export const eyeMaterial=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{vis:{value:0},open:{value:0},t:{value:0},gaze:{value:new T.Vector2()}},
vertexShader:`varying vec2 u;void main(){u=(uv-.5)*2.*vec2(1.62,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`precision highp float;varying vec2 u;uniform float vis,open,t;uniform vec2 gaze;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
void main(){vec2 p=u;float k=open;
 // 黃圈就是眼框：外框和內框一起上下撐開，紅色的眼珠不變形，只是露出來
 vec2 dr=normalize(p+1e-4);float an=atan(p.y,p.x),wob=(fbm(dr*2.6+3.)-.5)*.09;
 vec2 bo=vec2(1.24,mix(.035,.86,k)),bi=vec2(1.0,mix(.0005,.64,k));
 float eo=length(p/bo)+wob*mix(.5,1.,k),ei=length(p/bi)+wob*1.2;
 float s1=n(vec2(an*5.+eo*7.,eo*26.)),s2=n(vec2(an*11.-eo*5.,eo*52.+4.)),st=s1*.6+s2*.4;
 float outer=smoothstep(1.02,.975,eo+(s1-.5)*.07),inner=smoothstep(1.03,.95,ei+(s2-.5)*.07);
 vec3 ye=mix(vec3(.42,.21,.015),vec3(.90,.52,.07),smoothstep(.2,.75,st));ye=mix(ye,vec3(1.,.80,.36),smoothstep(.74,.92,st)*.8);ye*=.72+.45*smoothstep(-.8,.8,p.y*1.2-p.x*.3);
 float q0=length(p/vec2(1.,.64)),b1=n(vec2(an*5.+q0*7.,q0*24.)),b2=n(vec2(an*10.-q0*4.,q0*46.));
 vec3 c=mix(vec3(.010,.009,.016),vec3(.060,.065,.095),smoothstep(.60,.92,b1*.6+b2*.4));
 vec2 q=(p-gaze*1.2)/vec2(.45,.40);vec2 dq=normalize(q+1e-4);float aq=atan(q.y,q.x),d=length(q)+(fbm(dq*2.+9.)-.5)*.12;
 float r1=n(vec2(aq*4.+d*6.,d*17.)),r3=n(vec2(aq*9.-d*4.,d*36.)),rt=r1*.6+r3*.4;
 float red=smoothstep(.40,.47,d+(r3-.5)*.08)*smoothstep(1.03,.95,d+(r1-.5)*.10);
 vec3 rc=mix(vec3(.20,.008,.014),vec3(.74,.05,.05),smoothstep(.2,.78,rt));rc=mix(rc,vec3(.98,.34,.26),smoothstep(.80,.95,rt)*.6);rc*=.75+.5*smoothstep(-.8,.9,q.y);
 c=mix(c,rc,red);
 vec2 w1=(p-gaze*1.2-vec2(.19,.20))/vec2(.082,.096),w2=(p-gaze*1.2-vec2(-.20,-.18))/vec2(.033,.035);float hi=smoothstep(1.,.82,length(w1)+(fbm(p*30.)-.5)*.18)+smoothstep(1.,.75,length(w2));c=mix(c,vec3(1.,.98,.94),min(1.,hi));
 c*=mix(.35,1.,smoothstep(1.,.72,ei+max(0.,p.y)*.25));
 gl_FragColor=vec4(mix(ye*(.5+.5*smoothstep(.16,.34,st)),c,inner),outer*vis);
 #include <colorspace_fragment>
}`});
