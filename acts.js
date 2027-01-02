/* 每幅畫自己的小戲：牆上染色、星空、地上的黑液體、傀儡線、牛奶 */
import {T,V,rnd,mesh,Bend,paint,makeVisitor} from './parts.js';
import * as RM from './room.js';
const {WALL,Z0,H,EYE}=RM,ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
const LAY=`vec3 tint(float r){return r<.18?vec3(1.,.72,.5):r<.42?vec3(1.,.9,.76):r<.75?vec3(.96,.97,1.):vec3(.7,.82,1.);}
    vec3 lay(vec2 p,float k,float dens,float size,float amp){vec2 g=p*k,i=floor(g);vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 j=i+vec2(x,y);float r=h1(j+k);if(r>dens)continue;vec2 c0=j+vec2(h1(j+3.1+k),h1(j+7.7+k));float d=length(g-c0)/k,m=pow(h1(j+11.3),7.)*.95+.05,tw=1.-.35*h1(j+5.)*(.5+.5*sin(t*(1.+3.*h1(j+2.))+r*90.));float px=max(fwidth(p.x),1e-5),sz=max(size*(.55+m),px*.75),cov=min(1.,pow(size*(.55+m)/sz,2.));c+=tint(h1(j+17.))*(exp(-d*d/(sz*sz))*cov*2.2+.05*m*exp(-d/(sz*5.)))*m*tw*amp;}return c;}`;
const VS=`varying vec2 q;varying vec3 w;void main(){q=position.xy;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
export function makeActs(S,room,WORKS,me,boss,cam,R){
  /* ---- 牆上的渲染：把畫邊緣的顏色往外暈開 ---- */
  const wash=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,uniforms:{map:{value:null},s:{value:new T.Vector2(1,1)},o:{value:0},t:{value:0},lim:{value:new T.Vector2()},seed:{value:0}},vertexShader:VS,
    fragmentShader:`uniform sampler2D map;uniform vec2 s,lim;uniform float o,t,seed;varying vec2 q;varying vec3 w;${NOISE}
    void main(){if(q.x<lim.x||q.x>lim.y)discard;vec2 e=clamp(q,-s*.5,s*.5);float d=length((q-e)*vec2(1.,.85));vec2 wob=vec2(ns(q*1.7+seed),ns(q*1.7+seed+31.))-.5;
    vec2 u=clamp((e+wob*.7*smoothstep(0.,.8,d))/s+.5,.03,.97);vec3 c=mix(textureLod(map,u,4.).rgb,textureLod(map,mix(u,vec2(.5),.12),6.2).rgb,smoothstep(.0,1.1,d));
    float st=ns(vec2(q.x*1.1+seed,q.y*13.))*.6+ns(vec2(q.x*3.+seed,q.y*34.))*.4,n=fb(q*1.3+seed);float R=(1.3+n*.6)*o;float a=smoothstep(R,R*.25,d+(st-.5)*.75*smoothstep(0.,.5,d)+(n-.5)*.7);
    c=pow(c,vec3(.86));float g=dot(c,vec3(.3,.6,.1));c=mix(vec3(g),c,1.25);gl_FragColor=vec4(max(c,0.),a*.5*smoothstep(0.,.25,o));
    #include <colorspace_fragment>
    }`});
  /* ---- 星空：一層一層大小不同的星，亮的少、暗的多，還有一條銀河 ---- */
  const sky=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,uniforms:{base:{value:null},s:{value:new T.Vector2()},o:{value:0},t:{value:0},lim:{value:new T.Vector2()}},vertexShader:VS,
    fragmentShader:`uniform sampler2D base;uniform vec2 s,lim;uniform float o,t;varying vec2 q;varying vec3 w;${NOISE}
    ${LAY}
    void main(){if(q.x<lim.x||q.x>lim.y)discard;vec2 e=clamp(q,-s*.5,s*.5);float d=length((q-e)*vec2(.8,1.)),n=fb(q*1.1+4.);float R=3.1*o;float a=smoothstep(R,R*.35,d+(n-.5)*1.6);
    vec3 c=texture2D(base,vec2(q.x/11.+.5,(q.y+1.85)/4.4)).rgb;c*=c;c+=lay(q,1.5,.42,.0075,2.6)+lay(q+5.,3.6,.45,.0043,1.5);
    float T=floor(t/7.),f=fract(t/7.)*7.;vec2 A=vec2(h1(vec2(T,1.))*5.-2.5,1.1+h1(vec2(T,2.))*.9),D=normalize(vec2(h1(vec2(T,3.))-.5,-.45));vec2 r=q-(A+D*f*5.5);float al=dot(r,-D),pr=abs(dot(r,vec2(-D.y,D.x)));if(f<.7)c+=vec3(.9,.95,1.)*smoothstep(1.1,0.,al)*step(0.,al)*exp(-pr*pr/.00004)*sin(f/.7*3.1416);
    gl_FragColor=vec4(c,a*.97);
    #include <colorspace_fragment>
    }`});
  function bakeSky(){const rt=new T.WebGLRenderTarget(3072,1228,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),m=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`varying vec2 q;void main(){q=vec2(position.x*5.5,position.y*2.2+.35);gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform float t;varying vec2 q;${NOISE}
    ${LAY}
    void main(){
    vec2 b=mat2(.86,.5,-.5,.86)*q;float band=exp(-pow((b.y+.35+(fb(b*.7)-.5)*.9)/.75,2.)),dust=smoothstep(.42,.68,fb(b*2.3+9.));
    vec3 c=vec3(.0035,.0045,.010);c+=band*(vec3(.020,.022,.030)+vec3(.030,.022,.016)*fb(b*3.+2.))*(1.-dust*.9);
    c+=lay(q+9.,10.,.42+.4*band,.0028,.95)+lay(q+2.,24.,.22+.62*band*(1.-dust*.8),.0018,.55);gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);}`}),s=new T.Scene();s.add(mesh(new T.PlaneGeometry(2,2),m));const old=R.getRenderTarget();R.setRenderTarget(rt);R.render(s,new T.Camera());R.setRenderTarget(old);rt.texture.anisotropy=8;sky.uniforms.base.value=rt.texture}
  const wall=mesh(new T.PlaneGeometry(9,H,1,1),wash);wall.visible=false;wall.renderOrder=1;S.add(wall);
  /* ---- 地上滲出來的黑色黏液 ---- */
  const goo=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,side:T.DoubleSide,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{o:{value:0},t:{value:0},refl:{value:room.rt.texture},tm:room.mat.uniforms.tm,ra:{value:V()},na:{value:V()}},
    vertexShader:`uniform mat4 tm;varying vec2 q;varying vec3 w;varying vec4 r;void main(){q=position.xy;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;r=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform sampler2D refl;uniform float o,t;uniform vec3 ra,na;varying vec2 q;varying vec3 w;varying vec4 r;${NOISE}
    float sx(float a,float b){float k=.22,h=clamp(.5+.5*(a-b)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}
    /* q.y＝離牆多遠；從牆腳冒出來，一條一條往外爬 */
    float hh(vec2 p){float y=p.y,n=fb(vec2(p.x*1.15,p.y*.55-t*.03)+3.),f=ns(vec2(p.x*2.6+8.,t*.05))*.9+ns(vec2(p.x*6.,2.))*.35;float reach=o*(1.1+f*2.3)*exp(-pow(p.x/2.15,4.));float a=(reach-y+(n-.5)*.7)*1.5;
      for(int i=0;i<5;i++){float k=float(i);vec2 c=vec2(h1(vec2(k,4.))*4.-2.,.7+h1(vec2(k,9.))*2.5);float R=.30*h1(vec2(k,2.))+.13,g=smoothstep(.25+k*.09,.62+k*.08,o);a=sx(a,(R*g-length((p-c)*vec2(1.,.9+.2*sin(k)))+(n-.5)*.25)*3.4);}
      float bl=0.;for(int i=0;i<3;i++){float k=float(i),T=t*.33+k*.37,id=floor(T),z=fract(T);vec2 c=vec2(h1(vec2(id,k))*3.-1.5,h1(vec2(k,id+5.))*1.6*o+.15);float d=length(p-c),R=.05+.11*z;bl+=smoothstep(R,0.,d)*smoothstep(0.,.5,z)*smoothstep(1.,.93,z)*.5;}
      return a+bl*smoothstep(0.,.35,a);}
    void main(){float a=hh(q);if(a<0.||o<.01)discard;float e=.014;float h=smoothstep(0.,.55,a),hx=smoothstep(0.,.55,hh(q+vec2(e,0.))),hy=smoothstep(0.,.55,hh(q+vec2(0.,e)));float l=fb(q*2.4+vec2(0.,-t*.05))*.5,lx=fb((q+vec2(e,0.))*2.4+vec2(0.,-t*.05))*.5,ly=fb((q+vec2(0.,e))*2.4+vec2(0.,-t*.05))*.5;
    vec3 n=normalize(vec3(0.,1.,0.)-ra*((hx-h)*.085+(lx-l)*.03)/e-na*((hy-h)*.085+(ly-l)*.03)/e);vec3 v=normalize(cameraPosition-w);float f=pow(1.-max(dot(n,v),0.),4.);
    vec2 u=r.xy/r.w+vec2(dot(n,ra),dot(n,na))*.055;vec3 R=texture2D(refl,clamp(u,.002,.998)).rgb;vec3 c=vec3(.005,.0045,.009)+R*(.25+.75*f);
    vec3 L1=normalize(vec3(-.5,1.5,.35)),L2=normalize(vec3(.8,1.1,-.5));c+=vec3(1.,.95,.85)*(pow(max(dot(reflect(-L1,n),v),0.),46.)*.8+pow(max(dot(reflect(-L2,n),v),0.),24.)*.28);c+=vec3(.10,.10,.13)*smoothstep(.5,.0,a)*smoothstep(0.,.1,a)*(.35+f);
    gl_FragColor=vec4(c,smoothstep(0.,.045,a));
    #include <colorspace_fragment>
    }`}),pool=mesh(new T.PlaneGeometry(6,4.2).translate(0,2.1,0),goo);pool.visible=false;pool.renderOrder=3;S.add(pool);(S.userData.noReflect??=[]).push(pool);
  /* ---- 傀儡線：從天花板垂下來，黑裡帶紅，跟畫裡一樣彎彎的 ---- */
  const bk=new T.MeshStandardMaterial({color:'#15101a',roughness:.75}),rd=new T.MeshStandardMaterial({color:'#7d1420',roughness:.7}),strings=[0,1].map(()=>{const a=new Bend(.013,.013,bk,34,7),b=new Bend(.0055,.0055,rd,34,5);a.frustumCulled=b.frustumCulled=false;a.visible=b.visible=false;S.add(a,b);return{a,b}});
  /* ---- 牛奶 ---- */
  let gmU;const GH=.135,GR=.036,glass=new T.Group();{const prof=[[0,0],[.9,0],[.93,.02],[1,1],[.955,1],[.89,.07],[0,.07]].map(([x,y])=>new T.Vector2(x*GR,y*GH));
    const gm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{film:{value:0}},vertexShader:`varying vec3 n,v,o;void main(){o=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-normalize(p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform float film;varying vec3 n,v,o;${NOISE}void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,v));float s=smoothstep(.93,.99,abs(dot(N,normalize(vec3(-.6,.35,.7)))))*.55+smoothstep(.97,.995,abs(dot(N,normalize(vec3(.75,.1,.6)))))*.5;float y=o.y/${GH.toFixed(3)};vec2 e=normalize(o.xz+1e-5);float run=ns(vec2(e.x*4.+e.y*2.3,e.y*4.)*1.6+vec2(0.,y*.9))*.65+ns(vec2(e.x*9.-e.y*5.,e.y*9.+y*2.))*.35;run=mix(ns(o.xz*70.)*.6+ns(o.xz*170.)*.4,run,smoothstep(.09,.2,y));float m=film*smoothstep(.93,.84,y+run*.07)*(.16+.62*smoothstep(.42,.75,run)+.35*smoothstep(.22,.05,y));
    gl_FragColor=vec4(mix(mix(vec3(.80,.86,.88),vec3(1.),s),vec3(.96,.95,.92),m),clamp(.07+.62*pow(f,2.6)+s+m*.8,0.,.95));
    #include <colorspace_fragment>
    }`});gmU=gm.uniforms;const g=mesh(new T.LatheGeometry(prof,48),gm);g.renderOrder=9;glass.add(g)}
  // 牛奶：用一個水平面切開，杯子怎麼歪液面都是平的；杯壁留一層掛杯
  const milk=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{lv:{value:0}},vertexShader:`varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`uniform float lv;varying vec3 w,n;void main(){bool wet=w.y<lv;if(!wet)discard;vec3 v=normalize(cameraPosition-w);
    vec3 N=normalize(n);if(wet&&!gl_FrontFacing){N=vec3(0.,1.,0.);gl_FragColor=vec4(vec3(.93,.915,.87)*(.86+.12*max(v.y,0.)),1.);}else{if(!gl_FrontFacing)N=-N;float d=.62+.38*max(dot(N,normalize(vec3(-.4,.8,.5))),0.);gl_FragColor=vec4(mix(vec3(.70,.69,.68),vec3(.95,.935,.895),d),1.);}
    #include <colorspace_fragment>
    }`}),mk=mesh(new T.LatheGeometry([[0,.075],[.885,.075],[.95,.985]].map(([x,y])=>new T.Vector2(x*GR,y*GH)),48),milk);mk.renderOrder=8;glass.add(mk);glass.visible=false;S.add(glass);
  // 自己的手：黃色，握著杯子
  const hand=new T.Group(),yel=new T.MeshStandardMaterial({color:'#e0a01a',roughness:.62});{const fin=(y,r0,a0,a1,tilt=0)=>{const pts=[];for(let i=0;i<=8;i++){const a=a0+(a1-a0)*i/8,R=GR+r0*.8+.0015;pts.push(V(Math.cos(a)*R,y+tilt*i/8,Math.sin(a)*R))}const c=new T.CatmullRomCurve3(pts);hand.add(mesh(new T.TubeGeometry(c,24,r0,12),yel),mesh(new T.SphereGeometry(r0,14,10),yel,pts[0].toArray()),mesh(new T.SphereGeometry(r0*1.02,14,10),yel,pts[8].toArray()))};
    for(let i=0;i<3;i++)fin(.034+i*.024,.0135-i*.0006,.25,-2.35-i*.08);fin(.066,.0145,.35,2.15,.014);const pm=mesh(new T.SphereGeometry(.034,20,16),yel,[GR+.026,.052,.008]);pm.scale.set(.75,1.15,.95);const arm=mesh(new T.CapsuleGeometry(.029,.4,8,20).translate(0,-.23,0),yel,[GR+.03,.05,.012]);arm.rotation.set(-.35,0,.42);hand.add(pm,arm)}
  hand.visible=false;glass.add(hand);
  /* ---- 地板裂縫：從黑的那邊一路裂到你腳邊，跟畫裡同一條線 ---- */
  const rift=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{o:{value:0},len:{value:1},t:{value:0}},vertexShader:`varying vec2 q;uniform float len;void main(){q=vec2((position.x+.5)*len,position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float o,len,t;varying vec2 q;${NOISE}
    float cy(float x){return (ns(vec2(x*1.3,1.))-.5)*.34+(ns(vec2(x*4.7,5.))-.5)*.13+(ns(vec2(x*17.,9.))-.5)*.05;}
    void main(){float hd=o*len;float x=q.x;if(x>hd)discard;float fade=smoothstep(len,len-.35,x),y=q.y-cy(x)*fade;float tip=smoothstep(0.,.9,hd-x);
      float w=(.035+.055*ns(vec2(x*2.1,3.))+.03*(ns(vec2(x*13.,7.))-.5))*(.25+.75*tip)*(.35+.65*fade);float d=abs(y)-w;
      // 往兩邊刷開的紅、灰、黑，跟畫一樣是一撮一撮的
      float cl=smoothstep(.52,.78,ns(vec2(x*1.9+3.,2.))),cr=smoothstep(.56,.74,ns(vec2(x*1.5+20.,2.))),hair=ns(vec2(x*46.,y*2.))*.6+ns(vec2(x*120.,y*5.))*.4;float reach=(.10+.42*max(cl,cr)*ns(vec2(x*9.,1.)))*tip;float sm1=smoothstep(reach,reach*.1,abs(y)+(hair-.5)*.30)*(.35+.65*hair);
      vec3 sc=mix(vec3(.028,.024,.030),vec3(.40,.028,.030),cr);float a=sm1*.82;
      vec3 c=sc;
      // 裂開的裡面：很深的黑，底下透一點暗紅；邊緣有亮邊才像真的缺口
      float in1=smoothstep(.004,-.004,d);float dep=smoothstep(0.,w,abs(y));vec3 deep=mix(vec3(.10,.006,.008)*(.55+.45*sin(t*1.4+x*2.)),vec3(.002,.0015,.003),smoothstep(.15,.75,dep));
      c=mix(c,deep,in1);float lip=smoothstep(.014,.0,abs(d-.006))*step(0.,y)*.55;c=mix(c,vec3(.62,.58,.53),lip*(1.-in1));a=max(a,max(in1,lip*.8));
      float cr2=smoothstep(.007,.0,abs(y-w-.12*ns(vec2(x*7.,2.))*sin(x*5.)))*step(.6,ns(vec2(x*2.7,11.)))*tip;c=mix(c,vec3(.01),cr2*(1.-in1));a=max(a,cr2*.8);
      gl_FragColor=vec4(c,a*smoothstep(0.,.15,x));
      #include <colorspace_fragment>
    }`}),crack=mesh(new T.PlaneGeometry(1,1.5),rift);crack.visible=false;crack.renderOrder=2;S.add(crack);S.userData.noReflect.push(crack);
  // 裂縫頭上那隻小小的混亂，用紅線綁住你的腳
  const imp=new T.Group(),ib=mesh(new T.SphereGeometry(1,22,16).scale(.15,.062,.085),new T.MeshStandardMaterial({color:'#0c0b10',roughness:.85}),[0,.05,0]);{const cg=new T.ConeGeometry(.007,.05,4),q=new T.Quaternion(),M4=new T.Matrix4(),fi=new T.InstancedMesh(cg,ib.material,340);for(let i=0;i<340;i++){const d=V().randomDirection();d.y=Math.abs(d.y)*.9-.1;d.normalize();const n=V(d.x/.15,d.y/.062,d.z/.085).normalize();q.setFromUnitVectors(V(0,1,0),n);M4.compose(V(d.x*.15,.05+d.y*.062,d.z*.085).addScaledVector(n,.016),q,V(1,rnd(1.2,.6),1));fi.setMatrixAt(i,M4)}fi.frustumCulled=false;const ey=mesh(new T.SphereGeometry(.03,16,12).scale(1,.55,1),new T.MeshStandardMaterial({color:'#c01822',emissive:'#7d0a10',roughness:.3}),[.055,.103,0]),pu=mesh(new T.SphereGeometry(.012,10,8).scale(1,.5,1),new T.MeshBasicMaterial({color:'#08060a'}),[.058,.117,0]);imp.add(ib,fi,ey,pu)}imp.visible=false;S.add(imp);
  const tie=new Bend(.008,.008,new T.MeshStandardMaterial({color:'#a3141c',roughness:.6}),40,6);tie.visible=false;S.add(tie);
  /* ---- Chaos In Process：身上的顏色一縷一縷被吸進畫裡的橘色漩渦 ---- */
  // 每一縷從身上哪裡出發（人的左右、高、前後）、那裡的顏色
  const SRC=[[-.27,.52,.12,0],[.27,.52,.12,0],[-.2,.8,.16,0],[.2,.8,.16,0],[-.15,1.3,.12,0],[.13,1.24,.1,0],[.1,1.2,.1,0],[-.21,.34,.12,1],[.21,.3,.12,1],[-.16,.68,.14,1],[.15,.62,.14,1]],NS=SRC.length,SG=56;
  const pullM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{A:{value:SRC.map(()=>V())},ce:{value:V()},ax:{value:V()},ay:{value:V()},na:{value:V()},hd:{value:0},o:{value:0},t:{value:0}},
    vertexShader:`uniform vec3 A[${NS}],ce,ax,ay,na;uniform float t;attribute vec3 k;varying vec3 q;varying float sd;
    vec3 P(float u,vec3 a,float id){float m=smoothstep(.0,.78,u),an=2.6+id*1.9+u*4.2+t*.10,rr=mix(1.35,.22,smoothstep(.45,1.,u))*(.85+.3*fract(id*.37));vec3 e=ce+ax*cos(an)*rr+ay*sin(an)*rr+na*mix(.05,.012,u);
      vec3 p=mix(a,e,m);float b=sin(m*3.1416);p.y+=b*(.05+.05*sin(id*2.3+t*.35));p+=normalize(ax)*b*(.09*sin(id*4.1+u*5.-t*.45));return p;}
    void main(){float u=k.x,id=k.z;vec3 a=A[int(id+.5)],p=P(u,a,id),d=P(min(u+.012,1.012),a,id)-p;vec3 s=normalize(cross(d,cameraPosition-p)+1e-5);float w=mix(.05,.02,smoothstep(.25,.95,u))*(1.+1.1*sin(3.1416*min(1.,u*1.15)))*(.75+.5*fract(id*.61));q=vec3(u,k.y,id);sd=id;gl_Position=projectionMatrix*viewMatrix*vec4(p+s*k.y*w,1.);}`,
    fragmentShader:`uniform float hd,o,t;uniform vec3 C0,C1,C2;varying vec3 q;varying float sd;${NOISE}
    void main(){float u=q.x,y=q.y;float bend=(ns(vec2(u*5.-t*.5,sd*9.))-.5)*1.1;float st=ns(vec2(u*5.-t*.62+sd*7.,(y+bend)*4.5+sd*3.))*.55+ns(vec2(u*11.-t*1.1+sd*11.,(y+bend)*13.))*.45;float hair=smoothstep(.34,.72,st),body=smoothstep(1.,.0,abs(y));float pu=smoothstep(.22,.75,ns(vec2(u*3.6-t*.55+sd*5.,sd*2.7)));
      float a=body*hair*pu*smoothstep(0.,.07,u)*smoothstep(1.,.86,u)*smoothstep(hd,hd-.22,u);
      vec3 c0=sd>6.5?vec3(.42,.39,.37):vec3(.86,.44,.035);vec3 c=mix(c0,vec3(.80,.21,.035),smoothstep(.25,.75,u));gl_FragColor=vec4(c,a*o*.43);
      #include <colorspace_fragment>
    }`.replace('uniform vec3 C0,C1,C2;','')});
  const wisps=(()=>{const g=new T.BufferGeometry(),k=[],ix=[];SRC.forEach((_,i)=>{for(let j=0;j<=SG;j++)for(const y of[-1,1])k.push(j/SG,y,i);for(let j=0;j<SG;j++){const b=(i*(SG+1)+j)*2;ix.push(b,b+1,b+2,b+1,b+3,b+2)}});g.setAttribute('position',new T.BufferAttribute(new Float32Array(k.length),3));g.setAttribute('k',new T.Float32BufferAttribute(k,3));g.setIndex(ix);const m=mesh(g,pullM);m.frustumCulled=false;m.visible=false;m.renderOrder=6;S.add(m);S.userData.noReflect.push(m);return m})();
  // 被吸走的時候，人會慢慢褪色；離開就慢慢回來
  const skin=(()=>{const o=new Set();me.traverse(n=>{if(n.isMesh&&n.material.isMeshStandardMaterial&&n.material.color)o.add(n.material)});return[...o].map(m=>{const c=m.color.clone(),g=c.r*.3+c.g*.59+c.b*.11;return{m,c,f:new T.Color(g,g,g).lerp(new T.Color(1.5,1.45,1.38),.22)}})})();
  /* ---- CHAOS. Before Earth：畫裡的觸手從畫框邊接著長出來，纏住你，黑色從碰到的地方蔓延 ---- */
  const inkU={tp:{value:[0,1,2,3].map(()=>V(0,-99,0))},ir:{value:[0,0,0,0]}},eyeM=new Set();me.userData.e.traverse(n=>n.material&&eyeM.add(n.material));
  for(const{m}of skin)if(!eyeM.has(m)){m.onBeforeCompile=q=>{q.uniforms.tp=inkU.tp;q.uniforms.ir=inkU.ir;q.vertexShader='varying vec3 vInk;\n'+q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvInk=(modelMatrix*vec4(transformed,1.)).xyz;');
    q.fragmentShader='varying vec3 vInk;uniform vec3 tp[4];uniform float ir[4];\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    {vec3 z=vInk*17.;float nz=(sin(z.x*1.3+sin(z.y*1.7))+sin(z.y*.9+sin(z.z*2.1))+sin(z.x*3.1+z.y*4.3+z.z*2.7)*.5)*.028,f=-9.;for(int i=0;i<4;i++)f=max(f,ir[i]>0.?ir[i]-distance(vInk,tp[i]):-9.);f+=nz*min(1.,max(f+.3,0.)*4.);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.008,.014),smoothstep(-.07,.0,f));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.0075,.006,.0095),smoothstep(-.01,.05,f));}`)};m.customProgramCacheKey=()=>'ink'}
  const tenM=new T.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`uniform float t;varying vec3 n,v;varying vec2 u;${NOISE}void main(){u=uv;float an=uv.y*6.2832;vec3 p=position+normal*((ns(vec2(uv.x*17.,cos(an)*1.6+3.))-.42)*.030+(ns(vec2(uv.x*46.,sin(an)*3.+7.))-.5)*.012)*(1.-smoothstep(3.2,3.95,uv.x));vec4 w=modelViewMatrix*vec4(p,1.);n=normalize(normalMatrix*normal);v=-normalize(w.xyz);gl_Position=projectionMatrix*w;}`,
    fragmentShader:`uniform float t;varying vec3 n,v;varying vec2 u;${NOISE}void main(){vec3 N=normalize(n);float f=abs(dot(N,normalize(v)));float st=ns(vec2(u.x*34.,u.y*22.))*.6+ns(vec2(u.x*90.,u.y*46.))*.4;float core=smoothstep(.70,.88,f+(st-.5)*.3);vec3 red=mix(vec3(.105,.006,.012),vec3(.42,.022,.036),st*.75+.25*max(N.y,0.));red*=.55+.6*max(dot(N,normalize(vec3(-.2,.9,.4))),0.);vec3 c=mix(red,vec3(.006,.004,.007),max(core,smoothstep(3.4,3.95,u.x)));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`});
  // 起點（畫寬、畫高的比例，從左上算）、往哪邊伸、纏在身上哪裡（人的左右、高、前後）、半徑
  const tipM=new T.MeshStandardMaterial({color:'#0b0910',roughness:.6});
  const TEN=[{p:[.03,.552],d:[-.30,.02,.30],q:[[-.36,.60,.12],[-.27,.66,-.13],[-.06,.70,-.24],[.09,.71,-.222]],r:.047,w:0},{p:[.97,.43],d:[.26,.03,.30],q:[[.30,1.02,.14],[.21,.96,-.07],[.05,.90,-.2],[-.10,.87,-.182]],r:.046,w:.35},{p:[.97,.668],d:[.28,-.06,.34],q:[[.37,.36,.12],[.25,.36,-.14],[.05,.39,-.258],[-.13,.42,-.232]],r:.044,w:.7},{p:[.205,.31],d:[-.10,-.01,.22],q:[[-.30,1.10,.12],[-.20,1.03,-.05],[-.06,1.00,-.145],[.05,1.01,-.135]],r:.034,w:1.1}]
    .map(q=>{const b=new Bend(q.r,q.r*.3,tenM,54,12);b.tip.material=tipM;b.visible=false;S.add(b);return Object.assign(q,{b,g:0,ink:0,tg:q.q.map(()=>V())})});let eW=null,ek=0;
  /* ---- CHAOS. Dangle：橘色灑到地上、畫面長出毛邊、天花板掉下一個倒吊的人 ---- */
  // 一整片：從畫的下緣沿著牆流下來，轉到地板上往外鋪開
  const SPW=4.2,SPL=3.3,spillM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{t:{value:0},hd:{value:0},fall:{value:1},hw:{value:.6},rr:{value:V(1,0,0)},nn:{value:V(0,0,1)}},
    vertexShader:`varying vec2 q;varying vec3 wp;void main(){q=uv;wp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float t,hd,fall,hw;uniform vec3 rr,nn;varying vec2 q;varying vec3 wp;${NOISE}
    float n2(vec2 p){return ns(p)*.65+ns(p*2.1+3.7)*.35;}
    /* 離液體邊緣多遠：牆上一道往下流、前端分成幾條圓圓的；地板上積成一灘 */
    float fld(vec2 c){float x=c.x,s=c.y;float wob=(ns(vec2(s*3.1,x>0.?3.:9.))-.5)*.10;float c1=x/hw*2.6+.35+.10*sin(s*4.+x*3.),id=floor(c1),u=fract(c1)-.5,rn=h1(vec2(id+20.,4.)),len=.80+.42*rn;
      /* 每一格一條：中間流得遠，兩條之間的凹處停在上面 */
      float dip=pow(abs(u)*2.,2.4),stop=.13+.16*h1(vec2(floor(c1+.5)+7.,2.)),far=hd*len-.02;float tip=mix(far,min(far,stop+.02*hd),smoothstep(.30,.86,dip+.12*(ns(vec2(s*6.,id))-.5)));float nar=.16*smoothstep(.15,.7,s)*(1.-smoothstep(fall-.20,fall+.02,s));
      float a=hw*.985+wob*smoothstep(0.,.35,s)-nar*.35+.10*smoothstep(fall-.16,fall+.04,s)-abs(x);float ga=(.5-abs(u)-.10-nar*.75+.20*smoothstep(fall-.13,fall+.03,s))*hw/2.6*1.3+max(0.,stop+.05-s)*.9;a=min(a,ga);float b=(min(tip,fall+.07)-s)*.5;float k0=.05,h0=clamp(.5+.5*(a-b)/k0,0.,1.);float st=mix(a,b,h0)-k0*h0*(1.-h0);
      float R=hd-fall+.10;vec2 d=vec2(x/1.02,max(0.,s-fall)*1.02);float pd=(R>.02?R*.84+min(R,.9)*(.62*(ns(vec2(x*1.25+2.3,s*1.25))-.5)+.20*(ns(vec2(x*3.1+8.,s*3.1))-.5))-length(vec2(max(0.,abs(d.x)-hw*.62*smoothstep(0.,.3,R)),d.y)):-1.)*.8;if(s<fall-.03)pd=min(pd,(s-fall+.03)*2.);
      float k=.10,h=clamp(.5+.5*(st-pd)/k,0.,1.);return mix(pd,st,h)+k*h*(1.-h);}
    /* 硬殼一片一片的裂縫：x＝離裂縫多遠，y＝這片的編號 */
    vec2 vor(vec2 p){vec2 i=floor(p),g=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),k=i+o;vec2 d=o+.12+.76*vec2(h1(k),h1(k+31.7))-g;float l=length(d);if(l<a){b=a;a=l;id=h1(k+9.1);}else if(l<b)b=l;}return vec2(b-a,id);}
    vec3 heat(float T){vec3 c=mix(vec3(.012,.0065,.0065),vec3(.13,.007,.003),smoothstep(.10,.30,T));c=mix(c,vec3(.58,.040,.006),smoothstep(.28,.48,T));c=mix(c,vec3(.95,.21,.012),smoothstep(.46,.66,T));c=mix(c,vec3(1.,.55,.05),smoothstep(.64,.84,T));return mix(c,vec3(1.,.86,.40),smoothstep(.84,1.02,T));}
    float hgt(vec2 c,float f){float fl=step(fall,c.y),e=clamp(f/mix(.065,.13,fl),0.,1.);vec2 w=vec2(c.x*5.5,c.y*mix(1.5,3.2,fl)-t*mix(.55,.10,fl));return mix(.026,.040,fl)*sqrt(e*(2.-e)+1e-4)+e*(mix(.012,.022,fl)*n2(w+ns(c*3.)*1.2)+.004*ns(w*3.3));}
    void main(){vec2 c=q;float f=fld(c);float aa=fwidth(f)+.002,m=smoothstep(0.,aa*1.5,f);if(c.y<-.01)discard;float gl=exp(min(f,0.)*13.)*smoothstep(-.34,-.05,f)*(.34+.07*sin(t*1.3+c.x*4.)+.05*sin(t*2.9));if(m<.01){if(gl<.015)discard;gl_FragColor=vec4(1.,.20,.018,gl*.95);
      #include <colorspace_fragment>
      return;}
      float d=.007,h=hgt(c,f);float hx=(hgt(c+vec2(d,0.),fld(c+vec2(d,0.)))-h)/d,hs=(hgt(c+vec2(0.,d),fld(c+vec2(0.,d)))-h)/d;float fl=smoothstep(fall-.07,fall+.03,c.y);
      vec3 N0=normalize(mix(nn,vec3(0.,1.,0.),fl)),S0=normalize(mix(vec3(0.,-1.,0.),nn,fl)),N=normalize(N0-rr*hx*1.15-S0*hs*1.15),Vw=normalize(cameraPosition-wp);
      vec2 wr=vec2(n2(c*3.1+t*.02),n2(c*3.1+5.2-t*.015))-.5;vec2 pw=vec2(c.x*8.5+wr.x*1.6,c.y*2.5-t*.34+wr.y*1.5),pf=vec2(c.x*4.3+wr.x*2.3,(c.y-fall)*4.3-t*.055+wr.y*2.3);vec2 P=mix(pw,pf,fl);
      vec2 P0=P;P+=(vec2(ns(P*1.7+3.),ns(P*1.7+9.))-.5)*.75+(vec2(ns(P*5.+1.),ns(P*5.+6.))-.5)*.16;vec2 v1=vor(P*vec2(1.,mix(1.,.78,fl))),vs=vor(P*2.7+wr*3.+11.);float fib=ns(vec2(c.x*70.+wr.x*9.,c.y*3.2-t*.55)),flw=n2(vec2(c.x*3.4+wr.x*2.,(c.y*mix(1.,2.6,fl))-t*mix(.30,.05,fl)));
      float cen=clamp(f/mix(.055,.16,fl),0.,1.),cov=mix(.42+.30*(1.-cen),.80+.25*(1.-cen),fl);
      /* 殼：大裂縫亮、小裂紋暗紅；流動快的地方殼比較少 */
      float cr=smoothstep(.02+.16*flw,.10+.42*flw*flw+.05,v1.x+(fib-.5)*.08)*smoothstep(1.02-cov,1.30-cov,.55*v1.y+.55*flw+.12);float fine=smoothstep(.11,.015,vs.x);
      float T=.60+.34*(flw-.35)+.16*cen*(1.-fl)+.10*(fib-.5)*(1.-fl)+.05*sin(t*1.1+v1.y*6.283);T=max(T,.98*smoothstep(.05+.10*flw,.0,v1.x)*(.50+.62*flw));T=mix(T,.10+.10*v1.y+.26*fine*(1.-.5*v1.y)+.20*smoothstep(.34,.10,v1.x),cr);T*=mix(.72,1.,smoothstep(0.,.030,f));
      float hh=cr*(.018+.010*v1.y)-fine*cr*.006+.005*ns(c*95.)*cr;vec3 dx=dFdx(wp),dy=dFdy(wp),r1=cross(dy,N),r2=cross(N,dx);float dt0=dot(dx,r1);vec3 gr=sign(dt0)*(dFdx(hh)*r1+dFdy(hh)*r2);N=normalize(abs(dt0)*N-gr*.9);
      vec3 L=normalize(vec3(0.,1.,0.)*.85+nn*.55-rr*.15),L2=normalize(vec3(0.,1.,0.)*.5+nn*.8+rr*.6);float df=max(dot(N,L),0.)*.75+max(dot(N,L2),0.)*.35+.12;
      vec3 col=heat(T)*(1.+.10*sin(t*1.9+c.x*3.))+vec3(.040,.026,.024)*(.35+1.1*ns(c*42.))*df*cr;
      float sp=pow(max(dot(N,normalize(L+Vw)),0.),70.)*.95+pow(max(dot(N,normalize(L2+Vw)),0.),34.)*.30;vec3 rf=reflect(-Vw,N);float fr=(.03+.34*pow(1.-max(dot(N,Vw),0.),3.))*mix(1.,.45,cr);col+=vec3(1.,.92,.80)*sp*mix(.85,.14,cr)*(1.-3.6*fl*(1.-fl))+fr*mix(vec3(.13,.09,.16),vec3(.62,.50,.42),smoothstep(.15,.6,rf.y+.25*(ns(rf.xz*5.+wp.xz*2.)-.5)));
      col=mix(heat(.50)*.9,col,smoothstep(0.,.018,f));
      gl_FragColor=vec4(col,m);
      #include <colorspace_fragment>
    }`});
  const spill=(()=>{const g=new T.PlaneGeometry(1,1,1,60),m=mesh(g,spillM);m.frustumCulled=false;m.visible=false;m.renderOrder=3;S.add(m);S.userData.noReflect.push(m);return m})();
  const fitSpill=w=>{const fall=EYE-w.gh/2,p=spill.geometry.attributes.position,uv=spill.geometry.attributes.uv,R=.07,c=V();for(let j=0;j<=60;j++){const s=j/60*SPL;let y,n;if(s<fall-R){y=fall-s;n=-.028}else{const a=(s-fall+R)/R;if(a<1.5708){y=R-Math.sin(a)*R+.004;n=-.028+(1-Math.cos(a))*R}else{y=.004;n=-.028+R+(a-1.5708)*R}}
      for(let i=0;i<2;i++){const x=(i-.5)*SPW,o=j*2+i;c.copy(w.home).addScaledVector(w.r,x).addScaledVector(w.n,n+.004);p.setXYZ(o,c.x,y,c.z);uv.setXY(o,x,s)}}p.needsUpdate=uv.needsUpdate=true;spillM.uniforms.fall.value=fall;spillM.uniforms.hw.value=w.gw/2;spillM.uniforms.rr.value.copy(w.r);spillM.uniforms.nn.value.copy(w.n)};
  // 畫面四周的黑毛邊，右上角藏著一隻眼睛
  const furM=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{k:{value:0},t:{value:0},as:{value:.5},bl:{value:1}},vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`uniform float k,t,as,bl;varying vec2 q;${NOISE}
    float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
    float furry(vec2 p,vec2 b,float N,float L,float sd){vec2 d=abs(p)-b;bool side=d.x>d.y;float a=side?p.y:p.x,sg=side?sign(p.x):sign(p.y)+3.;float u=a*N+sin(a*9.+t*.9+sg)*.35+sd,i=floor(u),f=abs(fract(u)-.5)*2.,ln=L*(.25+.75*h1(vec2(i,sg+sd)))*(1.+.18*sin(t*1.7+i*1.3));float e=box(p,b)+ln*(1.-f);return e;}
    void main(){float w=min(as,1.);vec2 p=vec2(q.x*as,q.y)/w;float H=1./w,A=as/w;float an=-.085*k;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));vec2 z=R*p;float grow=mix(-.42,.0,k)+.008*sin(t*1.1);vec2 b=vec2(A-.095-grow,H-.135-grow);
      float e=max(furry(z,b,24.,.105,1.),furry(z,b,39.,.07,5.));vec2 ey=vec2(A-.135,H*.56);float de=.15*k-length((p-ey)*vec2(1.,.95));{float a=atan(p.y-ey.y,p.x-ey.x)*9.;float f=abs(fract(a)-.5)*2.;e=max(e,de+.045*k*(.3+.7*h1(vec2(floor(a),9.)))*(1.-f));}
      float aa=fwidth(e)*1.2;float m=smoothstep(-aa,aa,e);if(m<.004)discard;vec2 dz=abs(z)-b;vec2 zz=dz.x>dz.y?vec2(z.x*7.,z.y*85.):vec2(z.y*7.,z.x*85.);float br=ns(zz+ns(z*6.)*4.)*.6+ns(zz*vec2(2.3,1.9)+7.)*.4;vec3 c=vec3(.0055,.0052,.0072)+vec3(.016,.016,.020)*smoothstep(.55,.85,br);
      vec2 o=(p-ey)/(.066*k+1e-4);o+=(vec2(ns(o*3.+2.),ns(o*3.+8.))-.5)*.14;float r=length(vec2(o.x,o.y/max(.06,bl)));c=mix(c,vec3(.78,.68,.05),smoothstep(1.05,.97,r)*step(.3,k));vec2 pu=o-vec2(.10*sin(t*.5),.08*cos(t*.7)-.05);float r2=length(vec2(pu.x,pu.y/max(.06,bl)));c=mix(c,vec3(.10,.006,.006),smoothstep(.56,.50,r2)*step(.3,k));c=mix(c,vec3(.50,.05,.02),smoothstep(.36,.30,r2)*step(.3,k));c=mix(c,vec3(.01),smoothstep(.17,.12,r2)*step(.3,k));
      gl_FragColor=vec4(c,m);
      #include <colorspace_fragment>
    }`});
  const fur=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));const m=mesh(g,furM);m.frustumCulled=false;m.visible=false;m.renderOrder=999;S.add(m);S.userData.noReflect.push(m);return m})();
  // 倒吊的人：兩條毛繩綁著腳，紅黑色的線從頭垂到地板
  const hang=(()=>{const g=new T.Group(),o=makeVisitor(),bkf=new T.MeshStandardMaterial({color:'#0b0a0d',roughness:.9});o.userData.pose(.2,0);o.userData.arms.forEach((a,i)=>a.rotation.set(-2.5,0,(i?1:-1)*.5));o.rotation.z=Math.PI;o.scale.setScalar(.86);g.add(o);
    const rope=()=>{const P=[],I=[],N=[],L=2.6;const q=new T.Group();q.add(mesh(new T.CylinderGeometry(.013,.013,L,8,1,true),bkf,[0,L/2,0]));for(let i=0;i<620;i++){const y=Math.random()*L,a=rnd(6.283),x=Math.cos(a),z=Math.sin(a),l=rnd(.040,.022),d=rnd(.014,-.02),b=P.length/3;P.push(x*.011-z*.0045,y,z*.011+x*.0045,x*.011+z*.0045,y,z*.011-x*.0045,x*l,y+d,z*l);N.push(x,0,z,x,0,z,x,0,z);I.push(b,b+1,b+2)}const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(P,3));h.setAttribute('normal',new T.Float32BufferAttribute(N,3));h.setIndex(I);const mt=bkf.clone();mt.side=T.DoubleSide;q.add(mesh(h,mt));return q};
    for(const s of[-1,1]){const q=rope();q.position.set(s*.085,-.03,0);q.rotation.z=-s*.022;g.add(q)}
    const th=(ph,r,mt)=>{const p=[];for(let i=0;i<=40;i++){const k=i/40;p.push(V(.05*Math.sin(k*3.2)-.12*k*k+Math.cos(k*34+ph)*.0065,-1.36-k*1.7,.02+Math.sin(k*34+ph)*.0065))}return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),150,r,6),mt)};g.add(th(0,.0085,bkf),th(Math.PI,.0075,new T.MeshStandardMaterial({color:'#b3261c',roughness:.55})));
    const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const sh=mesh(new T.PlaneGeometry(.95,.95),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.visible=false;sh.renderOrder=4;S.add(sh);S.userData.noReflect.push(sh);
    const pv=new T.Group();g.position.y=-(H-2.80);pv.add(g);pv.visible=false;S.add(pv);return{pv,g,o,sh,arms:o.userData.arms}})();
  let dW=null,dk=0,dh=0,df=0,dy=2.6,dv=0,dsw=0,dsv=0,dIn=false;
  let pa=0,pf=0,pk=0,fade=0,pW=null;
  const X=V(),Yv=V(),qA=new T.Quaternion(),lip=V(),hv=V();
  let cur=null,amt=0,tt=0,pull=0,gooA=0,gooW=null,sway=0,still=0,strW=null,ea=0,ra=0,rW=null;const rA=V(),rF=V();const kind=w=>({dark:'sky',spread:'goo',puppet:'str',feed:'milk'})[w.k]||'wash';
  function fitWall(w){const q=WALL[w.at.w],a=w.at.w[0]==='a',lo=a?RM.END:q.lo,hi=a?Z0:q.hi,s=q.x!==undefined?w.r.z:w.r.x,c=w.at.t,x=[(lo-c)*s,(hi-c)*s];const k=kind(w);if(k==='sky'&&!sky.uniforms.base.value)bakeSky();wall.material=k==='sky'?sky:wash;const u=wall.material.uniforms;u.lim.value.set(Math.min(...x)+.01,Math.max(...x)-.01);u.s.value.set(w.gw,w.gh);if(k!=='sky'){u.map.value=w.tex;u.seed.value=w.k.charCodeAt(0)*.37}wall.position.copy(w.home).addScaledVector(w.n,-.0365);wall.position.y=H/2;wall.rotation.set(0,w.ry,0);
    /* 平面中心在牆中間，著色用的原點要在畫中心 */
    const dy=EYE-H/2;wall.geometry.dispose();wall.geometry=new T.PlaneGeometry(k==='sky'?11:8,H).translate(0,-dy,0);wall.position.y=EYE}
  let front=null,seeing=null,cand=null,candT=0;return{glass,GH,GR,sway:()=>sway,front:()=>front,
   /* 開場先把每個特效都畫過一次，之後出現就不會卡 */
   warm(){if(!sky.uniforms.base.value)bakeSky();wash.uniforms.map.value??=new T.DataTexture(new Uint8Array([120,120,120,255]),1,1);wash.uniforms.map.value.needsUpdate=true;const g=new T.PlaneGeometry(.01,.01),ex=[mesh(g,wash),mesh(g,sky)];ex.forEach(m=>S.add(m));const on=[spill,fur,hang.pv,hang.sh,...TEN.map(q=>q.b),wisps,crack,imp,tie,pool,glass,hand,...strings.flatMap(q=>[q.a,q.b])],v=on.map(o=>o.visible);on.forEach(o=>o.visible=true);TEN.forEach(q=>q.b.update([V(0,0,0),V(.1,.1,0),V(.2,0,0)]));strings.forEach((q,i)=>{const p=[V(0,H,0),V(0,H-.1,0),V(0,H-.2,0)];q.a.update(p);q.b.update(p)});tie.update([V(0,0,0),V(.1,.1,0),V(.2,0,0)]);return()=>{ex.forEach(m=>S.remove(m));g.dispose();on.forEach((o,i)=>o.visible=v[i])}},
   step(dt,P,look,M){tt+=dt;wash.uniforms.t.value=sky.uniforms.t.value=goo.uniforms.t.value=tt;
    // 正在看哪幅畫：站在畫的正前方、視線正對著它、停下來一下，才算在看。路過不算
    let w=look||null;if(!w){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),at=(q,m,c,far)=>{const dx=P.x-q.home.x,dz=P.z-q.home.z,out=dx*q.n.x+dz*q.n.z,side=Math.abs(dx*q.r.x+dz*q.r.z);return out>.05&&out<far&&side<q.gw/2+m&&-(fx*q.n.x+fz*q.n.z)>c};
      if(seeing&&at(seeing,1,(P.x-seeing.home.x)*seeing.n.x+(P.z-seeing.home.z)*seeing.n.z<1.6?.42:.66,5))w=seeing;else{let c=null;for(const q of WORKS)if(at(q,.55,.8,4.6)){c=q;break}if(c&&c===cand&&P.v<1.5)candT+=dt;else candT=0;cand=c;if(c&&candT>.12)w=c}}seeing=w;
    front=w;const onWall=w&&w.tex&&w.k!=='white'?w:null;if(cur!==onWall){amt=Math.max(0,amt-dt*1.1);if(amt<=0){cur=onWall;if(cur)fitWall(cur)}}else if(cur)amt=Math.min(1,amt+dt*(kind(cur)==='sky'?.4:.48));wall.visible=!!cur&&amt>0;wall.material.uniforms.o.value=1-Math.pow(1-amt,2);
    // The Last White：黑色從深處一路吃過來，只剩門口一成是白的
    ea=clamp(ea+(w&&w.k==='white'?dt/2.2:-dt/2.4),0,1);const Lc=Z0-RM.END;room.ERO.value=ea>0?Lc*(1-RM.BLACK)+2.2+(Lc*.1-Lc*(1-RM.BLACK)-2.2)*(1-Math.pow(1-ea,2.6)):1e3;
    // CHAOS. Rift：地板裂過來
    const rf=w&&w.k==='rift'?w:null;if(rf&&ra<=0)rW=rf;ra=clamp(ra+(rf?dt/2.4:-dt/1.8),0,1);if(rW&&ra>0){rA.copy(rW.home).addScaledVector(rW.r,4.4).addScaledVector(rW.n,.9);rA.x=clamp(rA.x,-3.1,3.1);rA.y=0;const fx=Math.sin(P.face),fz=Math.cos(P.face);rF.set(P.x,0,P.z);X.subVectors(rA,rF).normalize();rF.addScaledVector(X,.47);const ln=rA.distanceTo(rF);crack.position.copy(rA).add(rF).multiplyScalar(.5);crack.position.y=.0085;X.subVectors(rF,rA).normalize();crack.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Yv.set(X.z,0,-X.x),V(0,1,0)));crack.scale.set(ln,1,1);const k=ra<1?1-Math.pow(1-ra,1.7):1;rift.uniforms.len.value=ln;rift.uniforms.o.value=k;rift.uniforms.t.value=tt;
      const j=Math.max(0,k),ix=(Math.sin(j*ln*4.7)*.03)*(1-j);imp.position.copy(rA).addScaledVector(X,ln*j).addScaledVector(Yv,ix);imp.position.y=Math.abs(Math.sin(tt*9))*.012*(j<.99?1:.25);imp.rotation.y=Math.atan2(-X.z,X.x);imp.visible=ra>.03;
      const tn=sm(.86,1,ra);tie.visible=tn>0;if(tn>0){const p0=V().copy(imp.position).addScaledVector(X,.13);p0.y=.05;const pts=[p0];const a0=Math.atan2(-X.z,-X.x);const R0=.262;for(let i=0;i<=12;i++){const a=a0+(i/12)*6.6*tn;pts.push(V(P.x+Math.cos(a)*R0,.045+i*.0022,P.z+Math.sin(a)*R0))}tie.update(pts)}}else{imp.visible=tie.visible=false;if(!rf)rW=null}crack.visible=ra>0&&!!rW;
    // Chaos In Process：等牆上顏色先暈開一點，才開始吸
    const pr=w&&w.k==='proc'?w:null;if(pr)pW=pr;pk=pr?pk+dt:0;const on=pr&&pk>.5;pa=clamp(pa+(on?dt/2:-dt/1.3),0,1);pf=on?Math.min(1.25,pf+dt/3.2):pa>0?pf:0;wisps.visible=pa>0;
    if(pa>0){const u=pullM.uniforms;u.t.value=tt;u.o.value=sm(0,1,pa);u.hd.value=pf;u.ce.value.copy(pW.home).addScaledVector(pW.r,(.40-.5)*pW.gw);u.ce.value.y=EYE+(.5-.375)*pW.gh;u.ax.value.copy(pW.r).multiplyScalar(.21*pW.gw);u.ay.value.set(0,.085*pW.gh,0).addScaledVector(pW.r,.03*pW.gw);u.na.value.copy(pW.n);me.updateMatrixWorld(true);SRC.forEach((q,i)=>me.localToWorld(u.A.value[i].set(q[0],q[1],q[2])))}
    const fd=clamp(fade+(on&&pf>.35?dt/7:-dt/3),0,1);if(fd!==fade){fade=fd;const k=sm(0,1,fade)*.5;for(const q of skin)q.m.color.copy(q.c).lerp(q.f,k)}
    // Before Earth：觸手伸出來、纏上、染黑。離開時先鬆手，黑色再慢慢退
    const bw=w&&w.k==='earth'?w:null;if(bw)eW=bw;ek=bw?ek+dt:0;if(eW){tenM.uniforms.t.value=tt;me.updateMatrixWorld(true);const sg=Math.cos(me.rotation.y)*eW.r.x-Math.sin(me.rotation.y)*eW.r.z>=0?1:-1;let live=false;
      TEN.forEach((q,i)=>{const on=bw&&ek>.6+q.w;q.g=clamp(q.g+(on?dt/2.5:-dt/1.5),0,1);q.ink=clamp(q.ink+(on&&q.g>.93?dt*.17:!bw?-dt*.5:0),0,1.35);inkU.ir.value[i]=q.ink;if(q.ink>0||q.g>0)live=true;q.b.visible=q.g>.004;
        if(bw||q.ink>0)me.localToWorld(inkU.tp.value[i].set(q.q[2][0]*sg,q.q[2][1],q.q[2][2]));if(bw)q.q.forEach((c,j)=>me.localToWorld(q.tg[j].set(c[0]*sg,c[1],c[2])));
        if(q.b.visible){const o=(x,y,z)=>V().copy(eW.home).addScaledVector(eW.r,x).addScaledVector(eW.n,z).setY(EYE+y),x0=(q.p[0]-.5)*eW.gw,y0=(.5-q.p[1])*eW.gh,wg=k=>Math.sin(tt*(1.1+i*.17)+k*1.7+i*2.1),A=o(x0,y0,-.045),B=o(x0+q.d[0]*.35,y0+q.d[1],q.d[2]*.35),C=o(x0+q.d[0]+wg(0)*.03,y0+q.d[1]*2+wg(1)*.05,q.d[2]+.05),D=C.clone().lerp(q.tg[0],.55).addScaledVector(eW.r,Math.sign(q.d[0])*.12+wg(2)*.05);D.y+=wg(3)*.06;
          const full=new T.CatmullRomCurve3([A,B,C,D,...q.tg],false,'centripetal'),e=q.g<1?1-Math.pow(1-q.g,1.8):1,pts=[];for(let j=0;j<=16;j++){const u=j/16,p=full.getPointAt(Math.max(.002,u*e));const fr=(1-e)*u*u;p.y+=Math.sin(tt*3+u*7+i)*.05*fr;pts.push(p)}q.b.update(pts)}});if(!live&&!bw)eW=null}
    // Dangle
    const dg=w&&w.k==='dangle'?w:null;if(dg&&dW!==dg){dW=dg;fitSpill(dg);hang.pv.position.copy(dg.home).addScaledVector(dg.r,dg.gw/2+.50).addScaledVector(dg.n,.62);hang.pv.position.y=H;hang.pv.rotation.y=dg.ry-.25}
    if(dW){dk=dg?dk+dt:0;dh=clamp(dh+(dg&&dk>.35?dt*(dh<EYE-dW.gh/2?.62:.50*(1.12-sm(1,2.75,dh)*.8)):-dt*2),0,2.6);spill.visible=dh>0;spillM.uniforms.hd.value=dh;spillM.uniforms.t.value=tt;
      df=clamp(df+(dg&&dk>.5?dt/1.5:-dt/.9),0,1);fur.visible=df>0;const fu=furM.uniforms;fu.k.value=sm(0,1,df);fu.t.value=tt;fu.as.value=cam.aspect;const bk=tt%4.3;fu.bl.value=bk<.16?Math.abs(bk/.08-1)*.94+.06:1;
      const down=dg&&dk>1.15;if(down&&!dIn){dIn=true;dv=0;dsv=.9}if(!down&&dIn&&!dg)dIn=false;const to=dIn?0:2.6;for(let i=0;i<2;i++){const h=dt/2;dv+=((to-dy)*(dIn?46:9)-dv*(dIn?4.2:5))*h;if(dIn)dv=Math.max(dv,-5.2);dy+=dv*h;dsv+=(-dsw*7.5-dsv*.28)*h;dsw+=dsv*h}
      hang.pv.visible=dy<2.5;hang.g.position.y=-(H-2.80)+dy;hang.pv.rotation.z=dsw*.16+Math.sin(tt*.8)*.012;hang.pv.rotation.x=Math.sin(tt*.63)*.02;hang.arms.forEach((a,i)=>a.rotation.x=-2.5+Math.sin(tt*1.6+i*1.9)*.12-clamp(dv*.12,-.5,.5));hang.sh.visible=hang.pv.visible&&dy<1.4;hang.sh.position.set(hang.pv.position.x,.0075,hang.pv.position.z);hang.sh.material.opacity=1-clamp(dy/1.4,0,1);
      if(!dg&&dh<=0&&df<=0&&!hang.pv.visible)dW=null}
    // 黏液
    const g=w&&kind(w)==='goo'?w:null;if(g&&gooW!==g&&gooA<=0){gooW=g}if(gooW){pool.position.copy(gooW.home).addScaledVector(gooW.n,-.036);pool.position.y=.0075;goo.uniforms.ra.value.copy(gooW.r);goo.uniforms.na.value.copy(gooW.n);pool.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X.copy(gooW.r),Yv.copy(gooW.n),V().crossVectors(X,Yv)))}gooA=clamp(gooA+(g&&g===gooW?dt*.27:-dt*.25),0,1);if(gooA<=0&&!g)gooW=null;pool.visible=gooA>0;goo.uniforms.o.value=sm(0,1,gooA);sway=ease(sway,g?sm(.12,.7,gooA):0,1.6,dt);
    // 傀儡線
    // 正對著畫看才垂下來；點了畫的話，等你走到定位站正了才掉（已經牽著就不放）
    let s=!!(w&&kind(w)==='str');if(s){const out=(P.x-w.home.x)*w.n.x+(P.z-w.home.z)*w.n.z,fc=-(Math.sin(P.face)*w.n.x+Math.cos(P.face)*w.n.z);still=!look||pull>0||(P.v<.12&&fc>.86)?still+dt:0;s=out>.05&&(pull>0||still>(look?.35:.05));if(s)strW=w}else still=0;pull=clamp(pull+(s?dt*.9:-dt*1.1),0,1);const lift=sm(.45,1,pull);if(pull>0){me.position.y=lift*(.075+.03*Math.sin(tt*1.7));me.rotation.z=Math.sin(tt*1.1)*.05*lift;me.rotation.y+=Math.sin(tt*.8)*.16*lift;
      M.arms.forEach((a,i)=>{const k=i?1:-1,u=lift*(.82+.18*Math.sin(tt*1.5+i*2.4));a.rotation.x=a.rotation.x*(1-lift)-u*.5;a.rotation.z=k*u*1.95});me.updateMatrixWorld(true);
      strings.forEach((q,i)=>{const k=i?1:-1;hv.set(k*.09,-.34,.09);M.arms[i].localToWorld(hv);const R=V(Math.cos(P.face),0,-Math.sin(P.face)),N=strW.n,top=V(hv.x,H-.01,hv.z).addScaledVector(R,k*.26+Math.sin(tt*.9+i)*.03).addScaledVector(N,.22),dn=1-sm(0,.42,pull),pts=[];for(let j=0;j<=9;j++){const u=j/9,y=V().lerpVectors(top,hv,u),b=Math.sin(u*Math.PI);y.addScaledVector(R,(Math.sin(u*9+i*2)*.055+Math.sin(tt*2.3+u*7+i)*.014)*b*(1.35-.6*lift)).addScaledVector(N,Math.abs(Math.cos(u*7+i))*.035*b);y.y+=(H-y.y)*dn;if(dn>0)y.y=Math.min(H,y.y);const o=(y.x-strW.home.x)*N.x+(y.z-strW.home.z)*N.z;if(o<.16)y.addScaledVector(N,.16-o);pts.push(y)}q.a.update(pts);q.b.update(pts.map(p=>V(p.x+.009,p.y,p.z+.008)));q.a.visible=q.b.visible=pull>.01})}
    else{if(strings[0].a.visible){strings.forEach(q=>q.a.visible=q.b.visible=false);me.rotation.z=0;me.position.y=0}}},
   /* 館長把牛奶頂在頭上端過來 */
   offer(on){glass.visible=on;hand.visible=false;gmU.film.value=0;if(on){S.add(glass);glass.scale.setScalar(2.1)}},
   offerStep(x,y,z){glass.position.set(x,y,z);glass.rotation.set(0,0,Math.sin(tt*2)*.03);glass.updateMatrixWorld(true);milk.uniforms.lv.value=y+GH*2.1*.8},
   /* 第一人稱喝牛奶。t＝秒；回傳鏡頭該抬多少頭 */
   drink(t){glass.visible=hand.visible=true;glass.scale.setScalar(1);const up=sm(.1,1.3,t),to=sm(1.5,2.6,t),gulp=clamp((t-2.7)/3.6,0,1),down=sm(6.5,7.5,t),out=sm(8.1,8.9,t),k=to*(1-down);
      // 歪杯子：一口一口往上抬，每口中間停一下
      const g4=gulp*4,st=(Math.floor(g4)+sm(.1,.75,g4%1))/4,th=k*(.62+1.12*st)+.05;const rim=V(0,-.082+(1-k)*.045,-.12-(1-k)*.25);rim.y-=(1-up)*.4+out*.45;rim.x=.085*(1-k)+(1-up)*.12;
      const u=V(0,Math.cos(th),Math.sin(th)),p=rim.clone().addScaledVector(u,-GH);glass.position.copy(p).applyMatrix4(cam.matrixWorld);qA.setFromUnitVectors(V(0,1,0),u);glass.quaternion.copy(cam.quaternion).multiply(qA);glass.updateMatrixWorld(true);
      // 液面不會高過杯口最低的地方
      lip.set(0,GH*.955,0).applyMatrix4(glass.matrixWorld);const U=V(0,1,0).applyQuaternion(glass.quaternion),low=lip.y-GR*.9*Math.sqrt(Math.max(0,1-U.y*U.y));const full=1-st*.97*(gulp>0?1:0),b=V(0,GH*(.075+.72*full),0).applyMatrix4(glass.matrixWorld).y+(1-full)*0;milk.uniforms.lv.value=st>=1?-9:Math.min(b+Math.sin(t*9)*.0006,low+.0005);gmU.film.value=gulp>0?clamp(1.05-Math.max(0,t-6.4)*.12,.55,1):0;
      return{head:k*(.05+.2*st),gulp:gulp>0&&gulp<1?Math.pow(Math.max(0,Math.sin((g4%1)*Math.PI)),3):0,n:Math.min(4,Math.floor(g4)),done:t>9}}}}
