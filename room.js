/* 房子：大廳在中間（z 3～11），正前方是混亂系列長廊，左右各一間展間。畫照清單自動排，多一幅走廊就變長 */
import {T,V,rnd,paint,mesh} from './parts.js';
import {eyeMaterial} from './eye.js';
import {shape} from './paint.js';
export const Z0=3,HW=3.4,H=4.4,EYE=1.85,LX=5.2,LZ=11,WX=13.4,DOOR=[5.9,8.1,2.9]; // 入口 z、半寬、高、畫中心高度（公尺）
export const TONE=1.02,BLACK=.43; // 亮度、黑色侵蝕（走廊有幾成被吃掉）
export let L=17,END=-14;export const GAP=4;const ZOOM=4.4;
/* 可以掛畫的牆：aL aR 長廊左右，b 左展間，c 右展間（F 正面、N 靠長廊、S 靠門口）。n＝牆面朝向 */
export const WALL={aL:{n:[1,0],x:-HW},aR:{n:[-1,0],x:HW},bF:{n:[1,0],x:-WX,lo:Z0,hi:LZ},bN:{n:[0,1],z:Z0,lo:-WX,hi:-LX-.24},bS:{n:[0,-1],z:LZ,lo:-WX,hi:-LX-.24},cF:{n:[-1,0],x:WX,lo:Z0,hi:LZ},cN:{n:[0,1],z:Z0,lo:LX+.24,hi:WX},cS:{n:[0,-1],z:LZ,lo:LX+.24,hi:WX}};
/* 尺寸寫「高 × 寬」公分，家裡的畫照這個真實大小（w.w、w.h）。
   展間全部等比放大 ZOOM 倍（w.gw、w.gh），20 公分的就是 40 公分的一半 */
/* plan＝後台存的位置 {畫的代號:{w:哪面牆,t:位置}}。沒存過的照清單順序走一圈：
   右邊由門口往裡，再從左邊由裡往門口 */
export function layout(works,plan){for(const w of works){const[h,b]=w.s.match(/[\d.]+/g).map(Number);w.h=h/100;w.w=b/100;w.gh=w.h*ZOOM;w.gw=w.w*ZOOM}
  const main=works.filter(w=>!w.to),has=w=>plan?.[w.k]&&WALL[plan[w.k].w],fresh=main.filter(w=>!has(w)),sh=plan?Math.ceil(fresh.length/2)*GAP:0;
  for(const w of works)if(has(w)){const p=plan[w.k];w.at={w:p.w,t:+p.t-(p.w[0]==='a'?sh:0)}}
  const N=fresh.length,rt=Math.ceil(N/2);fresh.forEach((w,i)=>w.at=plan&&sh?{w:i%2?'aR':'aL',t:-1.4-(i>>1)*GAP}:i<rt?{w:'aR',t:-1.4-i*GAP}:{w:'aL',t:-1.4-(N-1-i)*GAP});const n={};works.filter(w=>w.to&&!has(w)).forEach(w=>{const i=n[w.to]=(n[w.to]??-1)+1;w.at={w:w.to+'FNS'[i%3],t:i%3?(w.to==='b'?-9.4:9.4):7}});return hangAll(works)}
/* 固定的掛畫格子：長廊左右每 4 公尺一格，多留一排空的；左右展間各三格 */
export function slotsOf(works){let n=0;for(const w of works)if(w.at.w[0]==='a')n=Math.max(n,Math.round((-1.4-w.at.t)/GAP)+1);const o=[];for(let i=0;i<=n;i++)for(const k of['aL','aR'])o.push({w:k,t:-1.4-i*GAP});for(const[k,x]of[['b',-9.4],['c',9.4]])o.push({w:k+'F',t:7},{w:k+'N',t:x},{w:k+'S',t:x});return o}
export function hangAll(works){let far=-1.4;for(const w of works){const q=WALL[w.at.w];w.room=w.at.w[0]==='a'?null:w.at.w[0];w.side=w.at.w==='aL'?-1:w.at.w==='aR'?1:0;w.n=V(q.n[0],0,q.n[1]);w.home=q.x!==undefined?V(q.x+q.n[0]*.04,EYE,w.at.t):V(w.at.t,EYE,q.z+q.n[1]*.04);if(!w.room)far=Math.min(far,w.at.t);w.r=V(w.n.z,0,-w.n.x);w.ry=Math.atan2(w.n.x,w.n.z);w.z=w.home.z}L=Z0-far+6.2;END=Z0-L;return END}
const OFF=2.1,FY=4.14; // 射燈離牆、高度
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// 白→黑的筆刷邊
function erode(w,h,cut,white,black,seed){let q=seed*7919+13;const R=()=>(q=(q*16807)%2147483647)/2147483647,rnd=(a=1,b=0)=>b+R()*(a-b);const[c,g]=cv(w,h);g.fillStyle=white;g.fillRect(0,0,w,h);
  for(let i=0;i<700;i++){const v=205+rnd(45)|0,x=rnd(w),y=rnd(h);g.strokeStyle=`rgba(${v},${v-3},${v-9},.13)`;g.lineWidth=2+rnd(9);g.beginPath();g.moveTo(x,y);g.lineTo(x+60+rnd(160),y+rnd(5,-5));g.stroke()}
  let e=cut*w;for(let y=0;y<h;y+=4){if(R()<.15)e=(cut+Math.sin(y/h*7+seed)*.03+rnd(.06,-.06)-(R()<.2?rnd(.09):0))*w;const x=e+rnd(26,-26);g.fillStyle=black;g.fillRect(x,y,w-x,5);for(let j=0;j<4;j++){g.fillStyle=`rgba(14,14,22,${rnd(.5,.15)})`;g.fillRect(x-rnd(230),y+rnd(4),250,1+rnd(2))}}
  return[c,g]}
// 射燈打在牆上：先算小張再放大
function wallLight(spots,tone,len=L){const w=Math.round(768*Math.min(1,len/18)),h=143,[c,g]=cv(w,h),d=g.createImageData(w,h),sp=.5+.12*Math.min(1,tone),q=Math.hypot(OFF,EYE-FY);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const s=i/w*len,y=(1-j/h)*H;let I=0,sh=0;
    for(const p of spots){const dz=s-p.s;if(Math.abs(dz)>2.8)continue;const vy=y-FY,r=Math.hypot(OFF,vy,dz),cos=(OFF*OFF+(EYE-FY)*vy)/(r*q);I+=sm(Math.cos(.58),Math.cos(.2),cos)*q*q/(r*r);
      sh+=sm(.25,0,Math.abs(dz)-p.w/2+.1)*sm(.38,0,Math.abs(y-(EYE-.15))-p.h/2+.1)}
    const a=(.56-.2*sm(2.3,4.4,y)-.1*sm(.5,0,y))*tone,k=1-.4*Math.min(1,sh),n=(j*w+i)*4;d.data[n]=255*Math.min(1,(a+I*sp)*k);d.data[n+1]=255*Math.min(1,(a*.985+I*sp*.95)*k);d.data[n+2]=255*Math.min(1,(a*.965+I*sp*.86)*k);d.data[n+3]=255}
  g.putImageData(d,0,0);return c}
const tex=(c,flip)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(flip){t.wrapS=T.RepeatWrapping;t.repeat.x=-1}return t};

/* ---- 地板材質 ---- */
function wrapDraw(g,s,x,y,r,fn){for(const ox of[-s,0,s])for(const oy of[-s,0,s])if(x+ox>-r&&x+ox<s+r&&y+oy>-r&&y+oy<s+r){g.save();g.translate(x+ox,y+oy);fn();g.restore()}}
function cement(){const s=1024,[c,g]=cv(s,s);g.fillStyle='#c2bab0';g.fillRect(0,0,s,s);
  for(let i=0;i<260;i++){const r=40+rnd(190),l=Math.random()<.5,a=rnd(.075,.02);wrapDraw(g,s,rnd(s),rnd(s),r,()=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,l?`rgba(226,219,208,${a})`:`rgba(62,55,52,${a})`);q.addColorStop(1,'rgba(128,120,112,0)');g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2)})}
  for(let i=0;i<420;i++){const r=50+rnd(200),a=rnd(6.3),v=Math.random()<.5?'235,228,218':'70,62,58',o=rnd(.09,.02),w=1+rnd(5);wrapDraw(g,s,rnd(s),rnd(s),r+8,()=>{g.strokeStyle=`rgba(${v},${o})`;g.lineWidth=w;g.beginPath();g.arc(0,0,r,a,a+rnd(1.1,.25));g.stroke()})}
  for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'rgba(240,234,224,.10)':'rgba(40,34,32,.13)';g.fillRect(rnd(s),rnd(s),1+rnd(1.6),1+rnd(1.6))}return c}
/* 名稱、做圖、一片多大（公尺）、轉角、反光強度、反光糊度 */
export const FLOORS=[
 {n:'微水泥',make:cement,size:2.6,rot:.2,shine:.5,blur:1.0}];

function floorMaterial(light){const u={ero:ERO,len:{value:1},tile:{value:null},lm:{value:light},lm2:{value:null},refl:{value:null},tm:{value:new T.Matrix4()},size:{value:1},rot:{value:0},shine:{value:.4},blur:{value:1}};
  return new T.ShaderMaterial({uniforms:u,vertexShader:`uniform mat4 tm;varying vec3 w;varying vec4 r;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform sampler2D tile,lm,lm2,refl;uniform float size,rot,shine,blur,len;varying vec3 w;varying vec4 r;${EG}
  void main(){float c=cos(rot),s=sin(rot);vec3 b=texture2D(tile,mat2(c,s,-s,c)*w.xz/size).rgb;vec3 l=(w.z>${Z0.toFixed(1)}||abs(w.x)>${HW.toFixed(1)})?texture2D(lm2,vec2((w.x+${WX.toFixed(2)})/${(WX*2).toFixed(2)},(w.z-${Z0.toFixed(1)})/${(LZ-Z0).toFixed(1)})).rgb:texture2D(lm,vec2((${Z0.toFixed(3)}-w.z)/len,(w.x+${HW.toFixed(3)})/${(HW*2).toFixed(3)})).rgb;
  if(ero<200.&&w.z<${Z0.toFixed(1)}&&abs(w.x)<${HW.toFixed(1)})l*=1.-.985*er(${Z0.toFixed(1)}-w.z,w.x+4.,9.);
  vec2 q=r.xy/r.w;float g=dot(b,vec3(.33));q+=(g-.3)*.006;vec3 R=vec3(0.);float W=0.;
  for(int i=-3;i<=3;i++)for(int j=-1;j<=1;j++){float k=exp(-float(i*i)*.16-float(j*j)*.6);R+=texture2D(refl,q+vec2(float(j)*.0042,float(i)*.0068)*blur).rgb*k;W+=k;}R/=W;
  vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(v.y,0.),3.);float dark=1.-smoothstep(.0,.12,l.g);
  gl_FragColor=vec4(b*l*(1.-f*shine*.5)+R*(shine*(.16+.95*f)*(1.+dark*.35)),1.);
  #include <colorspace_fragment>
  }`})}

/* 會動的黑色筆刷邊：ero＝從入口算起幾公尺開始變黑（平常設很大＝沒有） */
const ERO={value:1e3},EG=`uniform float ero;float eh(float n){return fract(sin(n*127.1)*43758.5);}float er(float s,float y,float k){float r=floor(y*64.),q=floor(y*190.);float j=sin(y*1.7+k)*.32+(eh(r+k)-.5)*.8-step(.8,eh(r*1.7+k))*eh(r*3.1)*1.3,e=ero+j;return max(smoothstep(-.02,.05,s-e),smoothstep(-.02,.05,s-e+1.5*eh(q+k*3.))*.5*eh(q*2.3+k));}`;
export function buildRoom(scene,works){
  const side=s=>works.filter(w=>!w.room&&w.side===s).map(w=>({s:Z0-w.z,w:w.gw,h:w.gh}));
  const walls=[-1,1].map(s=>{const[c,g]=cv(3072,564),t=tex(c,s>0),mt=new T.MeshBasicMaterial({map:t}),m=mesh(new T.PlaneGeometry(1,H),mt,[s*HW,H/2,0]);mt.onBeforeCompile=q=>{q.uniforms.ero=ERO;q.vertexShader='varying vec3 eW;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\neW=(modelMatrix*vec4(position,1.)).xyz;');q.fragmentShader='varying vec3 eW;\n'+EG+'\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\nif(ero<200.)diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.045+vec3(.0028,.0027,.0045),er(${Z0.toFixed(1)}-eW.z,eW.y,eW.x>0.?5.:2.));`)};m.rotation.y=-s*Math.PI/2;scene.add(m);return{s,g,t,m}});
  const[fc,fg]=cv(1536,512),lm=tex(fc);lm.flipY=false;
  const mat=floorMaterial(lm),floor=mesh(new T.PlaneGeometry(1,1),mat);floor.rotation.x=-Math.PI/2;scene.add(floor);
  /* tone＝亮度（1 是原本），black＝走廊有多少比例被黑色吃掉 */
  let bases=null,bk=-1;
  function relight(tone,black){if(black!==bk){bk=black;bases=[...[-1,1].map(s=>erode(3072,564,1-black+s*.012,'#efebe3','#131219',s+3)[0]),erode(1536,512,1-black-.01,'#ffffff','#08070b',7)[0]]}
    walls.forEach((w,i)=>{const g=w.g;g.globalCompositeOperation='copy';g.drawImage(bases[i],0,0);g.globalCompositeOperation='multiply';g.imageSmoothingQuality='high';g.drawImage(wallLight(side(w.s),tone),0,0,3072,564);g.globalCompositeOperation='source-over';g.fillStyle='rgba(8,7,10,.9)';g.fillRect(0,555,3072,9);w.t.needsUpdate=true});
    const[lc,lg]=cv(384,128),d=lg.createImageData(384,128);
    for(let j=0;j<128;j++)for(let i=0;i<384;i++){const s=i/384*L,x=(j/128*2-1)*HW;let I=0;for(const w of works){if(w.room)continue;const dz=s-(Z0-w.z),dx=x-w.side*(HW-.95);I+=Math.exp(-(dz*dz/1.2+dx*dx/1.0))}const e=1-.35*sm(HW-.45,HW,Math.abs(x)),k=Math.min(1,(.58*tone+I*(.2+.24*tone))*e),n=(j*384+i)*4;d.data[n]=255*k;d.data[n+1]=250*k;d.data[n+2]=242*k;d.data[n+3]=255}
    lg.putImageData(d,0,0);fg.globalCompositeOperation='copy';fg.drawImage(bases[2],0,0);fg.globalCompositeOperation='multiply';fg.drawImage(lc,0,0,1536,512);lm.needsUpdate=true;
    for(const w of works){w.dark=!w.room&&Z0-w.z>L*(1-black);w.sideM?.color.set(w.dark?'#4b4742':'#c9c3b8').multiplyScalar(.4+.6*tone);w.front?.color.setScalar(.62+.38*Math.min(1,tone));w.label?.material.color.set(w.dark?'#b8b4ac':'#fff').multiplyScalar(.45+.55*Math.min(1,tone))}}
  // 天花板、軌道燈
  const ceil=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:'#121116'}));ceil.rotation.x=Math.PI/2;scene.add(ceil);
  const blk=new T.MeshBasicMaterial({color:'#232229'}),lamp=new T.MeshBasicMaterial({color:'#fff3da'});
  const rails=[-1,1].map(s=>{const m=mesh(new T.BoxGeometry(.035,.035,1),blk,[s*(HW-OFF),H-.05,0]);scene.add(m);return m});
  const zc=new T.CylinderGeometry(.07,.08,.22,14),dc=new T.CircleGeometry(.062,14);
  const lampAt=(p,t)=>{const g=new T.Group();g.position.copy(p);const b=mesh(zc,blk);b.rotation.x=Math.PI/2;g.add(b,mesh(dc,lamp,[0,0,.113]));g.lookAt(t);scene.add(g);return g};
  for(const w of works)w.lamp=lampAt(V(0,FY,0),V(0,0,1));
  // 前後牆
  const end=mesh(new T.PlaneGeometry(HW*2,H),new T.MeshBasicMaterial({color:'#08070b'}),[0,H/2,0]);scene.add(end);
  const[gc,gg]=cv(256,186);{const q=gg.createRadialGradient(128,88,8,128,88,122);q.addColorStop(0,'rgba(150,98,30,.95)');q.addColorStop(.45,'rgba(74,46,16,.6)');q.addColorStop(1,'rgba(8,7,11,0)');gg.fillStyle=q;gg.fillRect(0,0,256,186)}
  const glow=mesh(new T.PlaneGeometry(HW*2,H),new T.MeshBasicMaterial({map:tex(gc),transparent:true,opacity:0,depthWrite:false}),[0,H/2,0]);scene.add(glow);
  const E=mesh(new T.PlaneGeometry(4.9,3.02),eyeMaterial(),[0,2.42,0]);E.visible=false;scene.add(E);
  /* 走廊長度跟著畫變 */
  const OUT=22;function fit(){mat.uniforms.len.value=L;for(const w of walls){w.m.scale.x=L;w.m.position.z=Z0-L/2}floor.scale.set(WX*2,L+OUT-Z0,1);floor.position.z=(OUT+Z0-L)/2;ceil.scale.set(WX*2,L+LZ+.3-Z0,1);ceil.position.set(0,H,(LZ+.3+Z0-L)/2);for(const m of rails){m.scale.z=L-1;m.position.z=Z0-L/2}end.position.z=Z0-L;glow.position.z=Z0-L+.01;E.position.z=Z0-L+.05}
  fit();
  /* ---- 大廳和左右展間 ---- */
  const PX=160,jamb=new T.MeshBasicMaterial({color:'#1b1a20'});
  // 一面牆：中心、朝向、長度；hole=[左,右,高]；draw 直接畫字在牆上（單位公尺，左下角是 0,0）
  function wall(x,z,ry,len,{hole,draw,extra=[]}={}){const w=Math.round(len*PX),h=Math.round(H*PX),[c,g]=cv(w,h);g.fillStyle='#efebe3';g.fillRect(0,0,w,h);for(let i=0;i<w/6;i++){const v=205+rnd(45)|0,a=rnd(w),b=rnd(h);g.strokeStyle=`rgba(${v},${v-3},${v-9},.13)`;g.lineWidth=2+rnd(8);g.beginPath();g.moveTo(a,b);g.lineTo(a+50+rnd(120),b+rnd(4,-4));g.stroke()}
    const ax=V(Math.cos(ry),0,-Math.sin(ry)),nr=V(Math.sin(ry),0,Math.cos(ry)),spots=works.filter(q=>q.room).map(q=>({q,d:q.home.clone().sub(V(x,EYE,z))})).filter(({q,d})=>Math.abs(d.dot(nr))<.12&&q.n.dot(nr)>.9&&Math.abs(d.dot(ax))<len/2).map(({q,d})=>({s:d.dot(ax)+len/2,w:q.gw,h:q.gh})).concat(extra.map(s=>({s,w:0,h:0})));
    g.globalCompositeOperation='multiply';g.drawImage(wallLight(spots,TN*1.06,len),0,0,w,h);g.globalCompositeOperation='source-over';
    if(draw){g.save();g.scale(PX,PX);draw((t,a,b,size,col='#26232a',al='center',font='Huninn,"PingFang TC","Noto Sans TC",sans-serif')=>{g.font=`${size}px ${font}`;g.fillStyle=col;g.textAlign=al;g.textBaseline='middle';g.fillText(t,a,H-b)});g.restore()}
    g.fillStyle='rgba(8,7,10,.9)';if(hole){g.fillRect(0,h-11,hole[0]*PX,11);g.fillRect(hole[1]*PX,h-11,w,11)}else g.fillRect(0,h-11,w,11);
    const sh=new T.Shape();if(hole)[[0,0],[hole[0],0],[hole[0],hole[2]],[hole[1],hole[2]],[hole[1],0],[len,0],[len,H],[0,H]].forEach(([a,b],i)=>sh[i?'lineTo':'moveTo'](a,b));else[[0,0],[len,0],[len,H],[0,H]].forEach(([a,b],i)=>sh[i?'lineTo':'moveTo'](a,b));
    const ge=new T.ShapeGeometry(sh),uv=ge.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/len,uv.getY(i)/H);ge.translate(-len/2,0,0);const m=mesh(ge,new T.MeshBasicMaterial({map:tex(c)}),[x,0,z]);m.rotation.y=ry;m.userData.len=len;m.userData.hole=hole;scene.add(m)}
  const TN=TONE,mz=(Z0+LZ)/2,D=LZ-Z0;
  // 外牆：進場時黑色筆觸把牆刷開一個洞，人從洞裡走進去
  const FW=26.8,FH=9,fm=new T.ShaderMaterial({transparent:true,uniforms:{map:{value:null},tx:{value:null},p:{value:0}},vertexShader:`varying vec2 u,q;void main(){u=uv;q=(uv-vec2(.5,0.))*vec2(${FW.toFixed(1)},${FH.toFixed(1)});gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D map,tx;uniform float p;varying vec2 u,q;float h(vec2 a){a=fract(a*vec2(123.34,456.21));a+=dot(a,a+45.32);return fract(a.x*a.y);}float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   void main(){vec3 c=texture2D(map,u).rgb;vec2 a=(q-vec2(-2.2,1.85))/vec2(4.4,1.65);c=mix(c,vec3(.0137,.0116,.0160),texture2D(tx,a).a*step(0.,a.x)*step(a.x,1.)*step(0.,a.y)*step(a.y,1.));float s=n(vec2(q.x*.5,q.y*7.))*.62+n(vec2(q.x*1.4+9.,q.y*21.))*.38;float r=length((q-vec2(0.,1.5))*vec2(.62,1.));float d=r-p*7.5+(s-.5)*2.1*smoothstep(0.,.16,p);if(p>.001&&d<0.)discard;
   float e=p>.001?smoothstep(.95,.0,d):0.;float w=n(vec2(q.x*2.2,q.y*34.));vec3 k=vec3(.012,.011,.018)+vec3(.05,.05,.07)*smoothstep(.62,.95,w);c=mix(c,k,smoothstep(.12,.42,e+(w-.5)*.3)*step(.001,p));gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`}),face=mesh(new T.PlaneGeometry(FW,FH),fm,[0,FH/2,LZ+.3]);scene.add(face);
  let letters=[];
  function facade(){const[c,g]=cv(2048,688),k=2048/FW;g.fillStyle='#efebe3';g.fillRect(0,0,2048,688);for(let i=0;i<900;i++){const v=205+rnd(45)|0,a=rnd(2048),b=rnd(688);g.strokeStyle=`rgba(${v},${v-3},${v-9},.13)`;g.lineWidth=1+rnd(6);g.beginPath();g.moveTo(a,b);g.lineTo(a+40+rnd(110),b+rnd(3,-3));g.stroke()}
    g.globalCompositeOperation='multiply';g.fillStyle='#6f6a66';g.fillRect(0,0,2048,688);g.globalCompositeOperation='screen';for(const x of[-2.1,2.1]){const q=g.createRadialGradient(1024+x*k,688-2.5*k,10,1024+x*k,688-2.1*k,3.5*k);q.addColorStop(0,'rgba(255,240,214,.85)');q.addColorStop(.5,'rgba(255,238,212,.4)');q.addColorStop(1,'rgba(255,238,212,0)');g.fillStyle=q;g.fillRect(0,0,2048,688)}g.globalCompositeOperation='source-over';
    g.fillStyle='rgba(8,7,10,.9)';g.fillRect(0,682,2048,6);fm.uniforms.map.value?.dispose();const t=tex(c);fm.uniforms.map.value=t;
    const[c3,g3]=cv(2816,1056),K=640,f='Huninn,"PingFang TC","Noto Sans TC",sans-serif',Y=y=>1056-(y-1.85)*K;g3.fillStyle='#000';g3.textAlign='center';g3.textBaseline='middle';g3.font=.86*K+'px '+f;g3.fillText('ROUY',1408,Y(2.86));{const W=a=>g3.measureText(a).width/K,t=W('ROUY')/2;letters=['','R','RO','ROU'].map((a,i)=>[W(a)-t,W('ROUY'.slice(0,i+1))-t])}g3.font=.36*K+'px '+f;g3.fillText('ART GALLERY',1408,Y(2.2));fm.uniforms.tx.value?.dispose();const t3=tex(c3);t3.anisotropy=16;fm.uniforms.tx.value=t3}
  // 長廊入口的字獨立一片，標題畫面時先不出現
  const sg=mesh(new T.PlaneGeometry(5,.8),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),[0,3.98,Z0+.02]);sg.visible=false;scene.add(sg);
  function sign(){const[c,g]=cv(2000,320);g.scale(2,2);g.fillStyle='#f6f2e8';g.textAlign='center';g.textBaseline='middle';const f='Huninn,"PingFang TC","Noto Sans TC",sans-serif';g.font='40px '+f;g.fillText('ROOM 1',500,38);g.font='82px '+f;g.fillText('CHAOS SERIES',500,106);sg.material.map?.dispose();sg.material.map=tex(c);sg.material.needsUpdate=true}
  function build(){
    wall(0,Z0,0,LX*2,{hole:[LX-HW,LX+HW,3.55]});sign();
    wall(0,LZ,Math.PI,LX*2,{extra:[LX-1.2,LX+1.2],draw:t=>{t('ROUY',LX,2.65,1.15);t('ART GALLERY',LX,1.7,.52)}});facade();
    for(const k of[-1,1]){const nm=k<0?'ROOM 2':'ROOM 3',a=D/2-1.1,b=D/2+1.1;
      wall(k*LX,mz,-k*Math.PI/2,D,{hole:[a,b,DOOR[2]],extra:[1.2,D-1.2],draw:t=>{t(nm,a-.95,1.95,.34);t('COMING SOON',a-.95,1.6,.17,'#8a5a00')}});
      wall(k*(LX+.24),mz,k*Math.PI/2,D,{hole:[a,b,DOOR[2]]});
      wall(k*WX,mz,-k*Math.PI/2,D,{extra:[D/2],draw:works.some(w=>w.room===(k<0?'b':'c'))?null:t=>{t('NEXT SERIES',D/2,2.35,.44,'#6d655e');t('STILL PAINTING',D/2,1.85,.22,'#8a8078')}});
      const cx=k*(WX+LX+.24)/2,ln=WX-LX-.24;wall(cx,Z0,0,ln,{extra:[ln/2]});wall(cx,LZ,Math.PI,ln,{extra:[ln/2]});
      }
    const[c2,g2]=cv(544,160),d=g2.createImageData(544,160);for(let j=0;j<160;j++)for(let i=0;i<544;i++){const x=(i/544*2-1)*WX,z=Z0+j/160*D,ax=Math.abs(x),inL=ax<LX,ex=inL?LX-ax:Math.min(ax-LX-.24,WX-ax),ez=Math.min(z-Z0+(inL&&ax<HW?9:0),LZ-z),e=(1-.3*sm(.5,0,Math.max(0,ex))*(Math.abs(z-mz)<1.1&&ex<.5?.2:1))*(1-.3*sm(.5,0,ez)),k=Math.min(1,.6*TN*e+.16*Math.exp(-((ax-(inL?2.4:9.3))**2)/3-((z-mz)**2)/6)),n=(j*544+i)*4;d.data[n]=255*k;d.data[n+1]=250*k;d.data[n+2]=242*k;d.data[n+3]=255}
    g2.putImageData(d,0,0);const t2=tex(c2);t2.flipY=false;mat.uniforms.lm2.value=t2}
  build();document.fonts?.load('40px Huninn','ROUY ART GALLERY CHAOS SERIES ROOM 123 COMING SOON NEXT STILL PAINTING').then(f=>{if(f.length)build2()}).catch(()=>{});
  for(const k of[-1,1]){for(const[z,w,y,h]of[[DOOR[0]-.03,.06,DOOR[2]/2,DOOR[2]],[DOOR[1]+.03,.06,DOOR[2]/2,DOOR[2]],[mz,2.32,DOOR[2]+.03,.06]])scene.add(mesh(new T.BoxGeometry(.3,h,w),jamb,[k*(LX+.12),y,z]));for(const s of[-1,1])scene.add(mesh(new T.BoxGeometry(.035,.035,D-1),blk,[k*(LX-1.7),H-.05,mz]))}
  function build2(){const old=scene.children.filter(o=>o.isMesh&&o.geometry.type==='ShapeGeometry');old.forEach(o=>{scene.remove(o);o.material.map.dispose();o.geometry.dispose()});build()}
  // 展間還空著的時候放畫架、顏料、包好的畫
  const SOLID=[],put=(o,x,z,ry=0,sx=.35,sz=.35)=>{o.position.set(x,0,z);o.rotation.y=ry;scene.add(o);const bl=blob(scene,1,[x,.004,z],[sx*1.6,sz*1.6]),so=[x,z,sx,sz];SOLID.push(so);Object.assign(o.userData,{bl,so})};
  const wd=paint('#a87b50',2,.6),wh=new T.MeshStandardMaterial({color:'#f3efe6',roughness:.95}),bk2=paint('#1b1a20',1,.5),box=(g,w,h,d,m,x,y,z,rx=0,rz=0)=>{const o=mesh(new T.BoxGeometry(w,h,d),m,[x,y,z]);o.rotation.set(rx,0,rz);g.add(o);return o};
  const KIT={tins:[]};{const g=new T.Group();box(g,.05,2.1,.05,wd,-.38,1.02,.05,-.12,-.09);box(g,.05,2.1,.05,wd,.38,1.02,.05,-.12,.09);box(g,.05,2,.05,wd,0,.96,-.42,.3);box(g,1.1,.05,.14,wd,0,.72,.13);const cb=box(g,1.15,1.35,.04,wh,0,1.44,.03,-.12);
    const cf=mesh(new T.PlaneGeometry(1.15,1.35),new T.MeshBasicMaterial({color:'#efeae0'}),[0,0,.0215]);cf.userData.kind='canvas';cb.add(cf);KIT.canvas=cf;KIT.easel=g;put(g,-11.3,8.7,Math.PI/2+.55,.5,.5);
    const s=new T.Group();s.add(mesh(new T.CylinderGeometry(.2,.2,.05,24),wd,[0,.6,0]));for(let i=0;i<3;i++){const a=i*2.1;box(s,.035,.6,.035,wd,Math.cos(a)*.14,.3,Math.sin(a)*.14)}
    const jar=new T.Group();jar.add(mesh(new T.CylinderGeometry(.075,.065,.17,20),new T.MeshStandardMaterial({color:'#b9c4c4',roughness:.25}),[0,.085,0]));[['#c0202a',-.03,.02,.25],['#e3a516',.03,-.02,-.2],['#1f5f66',.0,.03,.08],['#141218',-.01,-.035,-.1]].forEach(([c,x,z,t])=>{const b=new T.Group();b.add(mesh(new T.CylinderGeometry(.009,.013,.32,10),wd,[0,.16,0]),mesh(new T.CylinderGeometry(.015,.015,.05,10),new T.MeshStandardMaterial({color:'#c9c9c6',metalness:.7,roughness:.35}),[0,.34,0]),mesh(new T.SphereGeometry(.021,12,10).scale(1,2.1,.7),new T.MeshStandardMaterial({color:c,roughness:.5}),[0,.395,0]));b.position.set(x,.03,z);b.rotation.set(t*.6,0,t);jar.add(b)});jar.position.y=.625;s.add(jar);KIT.jar=jar;put(s,-9.95,9.5,.4,.22,.22);
    const RED='#c0202a',YEL='#e3a516',TEA='#1f5f66',NAV='#1d2b52',WHT='#f1ece0',BLK='#141218';
    // 地上乾掉的油漆漬：全部畫在一張透明圖上
    {const X0=-13.2,Z1=3.2,SW=6.4,SD=5.2,K=300,[c,g]=cv(SW*K,SD*K),shp=[0,1,2,3].map(()=>shape().map.userData.c),[tc,tg]=cv(448,448),px=x=>(x-X0)*K,pz=z=>(z-Z1)*K,dim=(h,k)=>'#'+new T.Color(h).multiplyScalar(k).getHexString();
     const spl=(x,z,s,col,a=.9,sy=1)=>{tg.globalCompositeOperation='copy';tg.drawImage(shp[rnd(4)|0],0,0);tg.globalCompositeOperation='source-in';tg.fillStyle=dim(col,.72);tg.fillRect(0,0,448,448);g.save();g.globalAlpha=a;g.translate(px(x),pz(z));g.rotate(rnd(6.28));g.scale(1,sy);g.drawImage(tc,-s*K,-s*K,s*2*K,s*2*K);g.restore()};
     const ring=(x,z,col)=>{g.save();g.globalAlpha=.75;g.strokeStyle=dim(col,.7);g.lineWidth=.014*K;g.beginPath();g.arc(px(x),pz(z),.128*K,rnd(6.28),rnd(5.9,3.6)+6.28);g.stroke();g.restore()};
     const run=(x,z,a,n,col)=>{g.fillStyle=dim(col,.72);for(let i=0;i<n;i++){const d=i*.11+rnd(.06),q=rnd(.03,-.03);g.globalAlpha=.9;g.beginPath();g.ellipse(px(x+Math.cos(a)*d-Math.sin(a)*q),pz(z+Math.sin(a)*d+Math.cos(a)*q),rnd(.024,.008)*K,rnd(.016,.007)*K,a,0,6.3);g.fill()}g.globalAlpha=1};
     spl(-11.2,5.3,.62,TEA,.8);spl(-9.4,4.6,.5,RED,.88);spl(-12,4.4,.42,YEL,.88);spl(-10.1,6.5,.4,NAV,.85);spl(-8.5,6.1,.3,BLK,.9);spl(-12.4,6.4,.33,RED,.85);spl(-10.6,4,.26,WHT,.95);spl(-8.9,7.2,.24,YEL,.88);spl(-11.5,7.4,.34,BLK,.85);spl(-9.9,5.5,.2,WHT,.95);spl(-11,8,.24,TEA,.85);
     for(let i=0;i<26;i++)spl(-10.4+rnd(2.7,-2.7),5.7+rnd(2.3,-2.2),rnd(.13,.04),[RED,YEL,TEA,NAV,WHT,BLK][rnd(6)|0],.9);
     ring(-10.75,5.75,RED);ring(-9.25,5.35,NAV);ring(-9.12,5.44,NAV);ring(-11.7,5.7,YEL);ring(-10.15,4.45,BLK);run(-11.6,6.1,.55,13,RED);run(-9.8,6.9,-.5,10,TEA);run(-10.9,4.5,.25,12,YEL);run(-10.6,7.4,.4,9,NAV);
     // 兩桶打翻的：從桶口流出來
     for(const[x,z,a,col]of[[-9.05,4.35,.5,YEL],[-11.75,6.75,2.5,TEA]]){g.fillStyle=dim(col,.86);g.beginPath();for(let i=0;i<=40;i++){const t=i/40*6.283,r=1+.12*Math.sin(t*3+x)+.07*Math.sin(t*5),X=Math.cos(t)*.36*r+.3,Y=Math.sin(t)*.2*r;g[i?'lineTo':'moveTo'](px(x+Math.cos(a)*X-Math.sin(a)*Y),pz(z+Math.sin(a)*X+Math.cos(a)*Y))}g.fill();run(x+Math.cos(a)*.7,z+Math.sin(a)*.7,a,6,col)}
     const t=tex(c);const m=mesh(new T.PlaneGeometry(SW,SD),new T.MeshPhongMaterial({map:t,transparent:true,depthWrite:false,specular:'#555',shininess:60,polygonOffset:true,polygonOffsetFactor:-1}),[X0+SW/2,.003,Z1+SD/2]);m.rotation.x=-Math.PI/2;m.renderOrder=1;scene.add(m)}
    // 桶子隨便放，兩桶倒著
    [[RED,-10.7,5.05,.4],[BLK,-9.75,5.9,1.9],[NAV,-9.55,5.02,2.6],[WHT,-11.35,4.75,.9],[YEL,-9.2,4.27,-.5,1],[TEA,-11.6,6.64,-2.5,1]].forEach(([c,x,z,ry,tip])=>{const t=new T.Group(),mt=new T.MeshStandardMaterial({color:'#c9c8c4',metalness:.45,roughness:.38,side:T.DoubleSide}),pm=new T.MeshPhongMaterial({color:c,emissive:new T.Color(c).multiplyScalar(.25),specular:'#aaa',shininess:120}),r=.125;t.add(mesh(new T.CylinderGeometry(r,r,.25,28,1,true),mt,[0,.125,0]),mesh(new T.CylinderGeometry(r,r,.012,28),mt,[0,.006,0]),mesh(new T.TorusGeometry(r,.007,8,32).rotateX(Math.PI/2),mt,[0,.25,0]),mesh(new T.CylinderGeometry(r*.96,r*.96,.012,28),pm,[0,.225,0]),mesh(new T.CylinderGeometry(r*1.004,r*1.004,.13,28,1,true),new T.MeshStandardMaterial({color:c,roughness:.6}),[0,.115,0]));const hd=mesh(new T.TorusGeometry(r*1.02,.005,6,22,Math.PI),mt,[0,.24,0]);hd.rotation.x=.9;t.add(hd);
      // 桶口流下來的
      for(let i=0;i<3;i++){const a=rnd(6.28),l=rnd(.13,.05);t.add(mesh(new T.CapsuleGeometry(.009,l,4,8),pm,[Math.cos(a)*r*1.01,.25-l/2,Math.sin(a)*r*1.01]))}
      t.userData={color:c};put(t,x,z,ry,.1,.1);if(tip){t.rotation.set(0,ry,-Math.PI/2);t.position.y=r}KIT.tins.push(t)});
    // 掉在地上的蓋子、筆
    [[-10.25,5.35,RED],[-11.1,5.95,NAV],[-9,6.6,WHT]].forEach(([x,z,c],i)=>{const l=mesh(new T.CylinderGeometry(.13,.13,.012,28),new T.MeshStandardMaterial({color:i%2?'#c9c8c4':c,roughness:.45}),[x,.01+(i===1?.012:0),z]);l.rotation.x=i===1?.12:0;scene.add(l)});
    [[-10.15,6.35,.7,YEL],[-11.95,5.35,2.2,RED],[-8.75,5.35,-.6,TEA]].forEach(([x,z,a,c])=>{const b=new T.Group();b.add(mesh(new T.CylinderGeometry(.009,.014,.3,10),wd,[0,.15,0]),mesh(new T.CylinderGeometry(.017,.017,.05,10),new T.MeshStandardMaterial({color:'#c9c9c6',metalness:.7,roughness:.35}),[0,.32,0]),mesh(new T.SphereGeometry(.025,12,10).scale(1,2,.55),new T.MeshStandardMaterial({color:c,roughness:.5}),[0,.38,0]));b.position.set(x,.018,z);b.rotation.set(Math.PI/2,0,a);scene.add(b)})}
  if(!works.some(w=>w.room==='c')){const kr=new T.MeshStandardMaterial({color:'#b48f63',roughness:.95});[[1.3,1.6,-1],[1,1.2,.35],[1.5,1.1,1.6]].forEach(([w,h,o],i)=>{const g=new T.Group();box(g,w,h,.06,kr,0,h/2,0,-.13);box(g,.02,h,.064,bk2,-w*.22,h/2,.002,-.13);box(g,w,.02,.064,bk2,0,h*.6,.002,-.13);put(g,WX-.24-i*.02,7+o*1.05,-Math.PI/2,.18,w/2)});
    const l=new T.Group();for(const x of[-.24,.24])for(const s of[-1,1])box(l,.05,2,.04,bk2,x,.98,s*.33,s*-.33);for(let i=0;i<6;i++)box(l,.46,.03,.09,wd,0,.3+i*.3,.55-i*.1);put(l,8.4,9,.5,.45,.6)}
  function plants(make){for(const[x,z,s]of[[-LX+.98,Z0+.98,1.25],[LX-.98,Z0+.98,1.2]]){const g=make(s);g.position.set(x,0,z);g.rotation.y=x*7;scene.add(g);SOLID.push([x,z,.25,.25])}}
  // 地板切換
  const rt=new T.WebGLRenderTarget(512,512,{type:T.HalfFloatType});mat.uniforms.refl.value=rt.texture;const cache={};
  function setFloor(i){const f=FLOORS[i];if(!cache[i]){const t=tex(f.make());t.wrapS=t.wrapT=T.RepeatWrapping;cache[i]=t}const u=mat.uniforms;u.tile.value=cache[i];u.size.value=f.size;u.rot.value=f.rot;u.shine.value=f.shine;u.blur.value=f.blur}
  const vc=new T.PerspectiveCamera(),up=V(),dir=V(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  function reflect(r,cam){const p=cam.position;cam.getWorldDirection(dir);up.set(0,1,0).applyQuaternion(cam.quaternion);vc.position.set(p.x,-p.y,p.z);vc.up.set(-up.x,up.y,-up.z).multiplyScalar(1);vc.lookAt(p.x+dir.x,-p.y-dir.y,p.z+dir.z);
    vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    mat.uniforms.tm.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    floor.visible=false;const o=(scene.userData.noReflect||[]).filter(m=>m.visible);o.forEach(m=>m.visible=false);r.setRenderTarget(rt);r.clear();r.render(scene,vc);r.setRenderTarget(null);floor.visible=true;o.forEach(m=>m.visible=true)}
  end.userData.len=HW*2;return{floor,E,glow,end,mat,ERO,get letters(){return letters},relight,fit,rebuild:build2,KIT,walls,face:fm,facade:face,plants,SOLID,sign:sg,rt,setFloor,reflect}}

let blobTex;
export function blob(scene,r,pos,sc){if(!blobTex){const[c,g]=cv(128,128),q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(0,0,0,.8)');q.addColorStop(.5,'rgba(0,0,0,.42)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128);blobTex=new T.CanvasTexture(c)}
  const m=mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false}),pos);m.rotation.x=-Math.PI/2;m.scale.set(...(sc||[r,r]),1);(scene.userData.noReflect??=[]).push(m);scene.add(m);return m}

export function hang(scene,w,loader){ // 掛一幅畫＋牌子
  const side=w.sideM=new T.MeshBasicMaterial({color:'#c9c3b8'}),front=w.front=new T.MeshBasicMaterial();
  loader.load('art/'+w.k+'.webp',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;front.map=t;front.needsUpdate=true;w.tex=t});
  const m=mesh(new T.BoxGeometry(w.gw,w.gh,.07),[side,side,side,side,front,side]);m.userData={kind:'art',w};w.mesh=m;scene.add(m);
  const[c,g]=cv(512,300);g.fillStyle='#fbf9f4';g.fillRect(0,0,512,300);g.fillStyle='#1d1a1f';g.font='bold 40px Georgia,"Noto Serif TC",serif';g.fillText(w.t+', '+(w.y||2026),30,72,452);g.font='32px Georgia,serif';g.fillText('ROUY Art',30,130);g.fillStyle='#5c565c';g.font='28px Georgia,serif';g.fillText('Acrylic on canvas',30,194);g.fillText(w.s,30,240);
  const lb=mesh(new T.PlaneGeometry(.34,.2),new T.MeshBasicMaterial({map:tex(c)}));lb.userData={kind:'art',w};scene.add(lb);w.label=lb;
  const p=w.zone=mesh(new T.PlaneGeometry(w.gw+.3,w.gh+.3),new T.MeshBasicMaterial());p.visible=false;p.userData={kind:'art',w};scene.add(p);place(w)}
export function place(w){for(const o of[w.mesh,w.label,w.zone])o.rotation.set(0,w.ry,0,'YXZ');w.mesh.position.copy(w.home);w.zone.position.copy(w.home).addScaledVector(w.n,-.034);w.label.position.copy(w.home).addScaledVector(w.n,-.032).addScaledVector(w.r,w.gw/2+.34);w.label.position.y=EYE-w.gh/2+.1;w.lamp.position.copy(w.home).addScaledVector(w.n,OFF);w.lamp.position.y=FY;w.lamp.lookAt(w.home)}
