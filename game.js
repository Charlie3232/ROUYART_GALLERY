import {T,V,rnd,mesh,makeCurator,makeVisitor} from './parts.js';
import {layout,hangAll,buildRoom,hang,place,blob,Z0,HW,H,EYE,LX,LZ,WX,DOOR,TONE,BLACK,END,WALL} from './room.js';
import {WORKS} from './works.js';
/* ROUY 的 IG 帳號（不要加 @）。詢價按鈕會打開這個帳號的私訊 */
const IG='rouy_art';
import {makePaint} from './paint.js';
import {makeDraw} from './draw.js';
import {makeActs} from './acts.js';
import {makeMirror} from './mirror.js';
import {makeTV,PHOTO} from './tv.js';
import {makeAdmin} from './admin.js';
import {makeHands} from './hands.js';
import {enter as countIn} from './stats.js';
for(const q of['#go','#goq'])document.querySelector(q).addEventListener('click',()=>countIn());
import {PLACES,getRoom,makePlant} from './home.js';
const $=s=>document.querySelector(s),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),pick=a=>a[Math.random()*a.length|0],ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const turn=(a,b,k,dt)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*(1-Math.exp(-k*dt))};

/* 旁白小字 */
const SAY={proud:['館長被稱讚，腿變長了','館長現在覺得自己是大師'],angry:['館長炸毛了'],nap:['這不是作品，是館長在睡覺'],snore:['再摸五分鐘','館長睡得很熟'],steal:['有人偷畫……是館長偷自己的畫'],back:['掛歪了，點一下扶正'],straight:['正了'],paint:['那是真的畫欸……館長來擦。'],rain:['室內有雨，館長說這叫沉浸式體驗'],blink:['牠先眨眼，你贏了']};

/* ============ 場景 ============ */
let PLAN=null;try{PLAN=JSON.parse(localStorage.getItem('rouy-plan')||'null')}catch{}
layout(WORKS,PLAN);const RAIN=WORKS.find(w=>w.k==='rain');
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});let pr=Math.min(devicePixelRatio||1,2);$('#view').append(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const S=new T.Scene();S.background=new T.Color('#121116');const cam=new T.PerspectiveCamera(58,1,.05,60);cam.rotation.order='YXZ';
const hemi=new T.HemisphereLight('#fff7ea','#6b5a5c',1.9),rim=new T.DirectionalLight('#dfe4ff',1.5);rim.position.set(-1.5,3,-7);S.add(hemi,rim);const sun=new T.DirectionalLight('#fff1da',2.2);sun.position.set(2,6,5);S.add(sun);
const room=buildRoom(S,WORKS),ld=new T.TextureLoader();WORKS.forEach(w=>hang(S,w,ld));room.setFloor(0);
room.relight(TONE,BLACK);room.plants(makePlant);hemi.intensity=.5+1.4*TONE;sun.intensity=.7+1.5*TONE;
const boss=makeCurator(),me=makeVisitor();S.add(boss,me);const B=boss.userData,bS=B.S,M=me.userData;
const bBlob=blob(S,1,[0,.006,0],[.5,.5]),mBlob=blob(S,1,[0,.005,0],[.38,.38]);
const hit=(o,r,kind,y=0)=>{const m=mesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial(),[0,y,0]);m.visible=false;m.userData.kind=kind;o.add(m);return m};
const taps=[hit(B.body,.85,'boss'),room.E,room.floor];for(const w of WORKS)taps.push(w.mesh,w.label,w.zone);
const ND=70,drops=new T.InstancedMesh(new T.SphereGeometry(.024,7,6).scale(1,1.8,1),new T.MeshBasicMaterial({color:'#0b0a0f'}),ND),rq=v=>{const a=rnd(2.9,.15),b=rnd(1.4,-1.4);v.x=RAIN.home.x+RAIN.n.x*a+RAIN.r.x*b;v.z=RAIN.home.z+RAIN.n.z*a+RAIN.r.z*b;return v},dp=[...Array(ND)].map(()=>rq(V(0,rnd(H),0))),dm=new T.Matrix4();drops.frustumCulled=false;S.add(drops);drops.visible=false;
const hm=new T.Object3D();S.add(hm);

/* ============ 聲音 ============ */
let ac,mute=false;const snd=(f0,f1,d,type='sine',v=.14)=>{if(!ac||mute)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)};
const fx={boing(){snd(180,620,.12);setTimeout(()=>snd(560,150,.3),90)},pop(){snd(300,900,.09,'triangle',.09)},puff(){snd(900,90,.22,'sawtooth',.06)},snore(){snd(85,60,.55,'sawtooth',.05);setTimeout(()=>snd(210,330,.4,'sine',.04),600)},thud(){snd(150,45,.2,'sine',.22)},drip(){snd(1100,500,.05,'sine',.02)},
 talk(n){for(let i=0;i<Math.min(9,n/2);i++)setTimeout(()=>snd(rnd(210,130),rnd(190,110),.07,'triangle',.06),i*78)},hum(){snd(55,110,1.6,'sine',.12)}};
/* 斷句：只在標點後面換行，一小句不拆開 */
function phrase(el,t){const cut=(x,re)=>x.match(re)||[x],box=k=>{const e=document.createElement('span');e.className='ph';e.append(...k);return e};el.replaceChildren(...cut(t,/[^。！？…]+[。！？…」』]*|[。！？…]+/g).map(q=>box(cut(q,/[^，、：；]+[，、：；]*/g).map(p=>box([p])))))}
let sayT=0;const said={};function say(k,once){if(once&&said[k])return;said[k]=1;$('#who').hidden=true;phrase($('#line'),pick(SAY[k]));$('#say').classList.add('on');sayT=3.6}
/* 館長隔空提醒一句，不擋畫面 */
function tell(t,s=5){$('#who').hidden=false;phrase($('#line'),t);$('#say').classList.add('on');fx.talk(t.length);sayT=s}
/* 音樂：現成錄音，一首接一首 */
const TRACKS=[1,2,3,4,5,6].map(n=>'music/soft'+n+'.mp3').map(u=>[Math.random(),u]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),au=new Audio();au.preload='none';let ti=0,auV=0;au.onended=()=>{ti=(ti+1)%TRACKS.length;au.src=TRACKS[ti];au.play().catch(()=>{})};
function music(){if(!au.src){try{if(localStorage.rouyLast===TRACKS[0])TRACKS.push(TRACKS.shift());localStorage.rouyLast=TRACKS[0]}catch{}au.src=TRACKS[0];au.volume=0}if(!mute)au.play().catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden)au.pause();else if(started()||mode==='enter')music()});

/* ============ 對話框：館長講話、問問題 ============ */
let next=null;
function talk(txt,opts,then){const d=$('#talk'),o=$('#opts');d.hidden=false;phrase($('#words'),txt);fx.talk(txt.length);o.replaceChildren(...(opts||[]).map(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.onclick=e=>{e.stopPropagation();fx.pop();f()};return b}));$('#more').hidden=!then;next=then||null}
const hush=()=>{$('#talk').hidden=true;next=null};
$('#more').onclick=e=>{e.stopPropagation();const n=next;if(n){fx.pop();n()}};$('#talk').onclick=()=>$('#more').hidden||$('#more').click();

/* ============ 你 ============ */
const P={x:0,z:14.3,yaw:0,pitch:-.1,face:Math.PI,go:null,v:0};let mode='title',lookW=null,shot='follow',homeK=null;
const walking=()=>mode==='walk',started=()=>mode!=='title'&&mode!=='enter';
const keys={},joy={x:0,y:0},hands=makeHands();
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#tv').hidden)$('#tvx').click();else if(!$('#price').hidden)$('#pb').click();else if(!$('#pin').hidden)$('#pinx').click();else if(!$('#admin').hidden)$('#admin .x').click();else if(!$('#list').hidden)$('#list .x').click();else if(!$('#detail').hidden)$('#d0').click();else if(mode==='look')leave();else if(mode==='home')goGallery();return}if((e.key===' '||e.key==='Enter')&&next&&document.activeElement===document.body){e.preventDefault();$('#more').click();return}if(!started())return;keys[e.code]=1;if(e.code.startsWith('Arrow'))e.preventDefault()});addEventListener('keyup',e=>keys[e.code]=0);
/* 跟《阿姨的花市》同一套：左邊按住拖＝走路，其他地方滑＝轉頭（往右滑看右邊），點一下＝點東西 */
{const c=R.domElement,pad=$('#pad'),nub=pad.firstElementChild,pt={};let jid=null;
 c.addEventListener('click',e=>{if(mode==='title')tapTitle(e.clientX,e.clientY)});
 const rest=()=>{jid=null;joy.x=joy.y=0;nub.style.transform=pad.style.left=pad.style.top=pad.style.bottom=''};
 c.addEventListener('pointerdown',e=>{if(!started())return;try{c.setPointerCapture(e.pointerId)}catch{}const j=walking()&&e.pointerType!=='mouse'&&e.clientX<innerWidth*.45&&jid===null;pt[e.pointerId]={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,j,m:0,t:performance.now()};if(j)jid=e.pointerId});
 c.addEventListener('pointermove',e=>{const p=pt[e.pointerId];if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.m=Math.max(p.m,Math.hypot(e.clientX-p.x0,e.clientY-p.y0));if(p.m<8)return;
  if(p.j){const X=e.clientX-p.x0,Y=e.clientY-p.y0,l=Math.hypot(X,Y)||1,k=Math.min(l,50)/l;pad.style.left=p.x0-62+'px';pad.style.top=p.y0-62+'px';pad.style.bottom='auto';joy.x=X*k/50;joy.y=Y*k/50;nub.style.transform=`translate(${X*k}px,${Y*k}px)`}
  else{if(mode==='home'){Q.yaw=clamp(Q.yaw-dx*.0026,-.62,.62);Q.pitch=clamp(Q.pitch-dy*.0022,-.42,.2)}else if(walking()){hands.turned(Math.abs(dx));P.yaw-=dx*.0028;P.pitch=clamp(P.pitch-dy*.0024,-.5,.3)}p.x=e.clientX;p.y=e.clientY}});
 const up=e=>{const p=pt[e.pointerId];if(!p)return;delete pt[e.pointerId];if(p.j)rest();if(e.type==='pointerup'&&p.m<8&&performance.now()-p.t<400)tap(e.clientX,e.clientY,e.pointerType!=='mouse')};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);addEventListener('blur',()=>{for(const k in pt)delete pt[k];for(const k in keys)keys[k]=0;rest()})}
const ray=new T.Raycaster();
let abc=0,abcT=0;function tapTitle(x,y){ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);const h=ray.intersectObject(room.facade)[0],p=h?.point;let k=-1;if(p&&p.y>2.35&&p.y<3.4)k=room.letters.findIndex(([a,b],i)=>p.x>=a-(i?0:.15)&&p.x<b+(i<3?0:.15));
  const now=performance.now();if(now-abcT>5000)abc=0;abcT=now;abc=k===abc?abc+1:k===0?1:0;if(abc===4){abc=0;askPin()}}
function tap(x,y,touch){if(!walking())return;ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam);const h=ray.intersectObjects(taps,false).find(q=>q.object.parent!==hold?.o);if(!h){if(hold?.t==='tin')throwAt();return}const o=h.object,k=o.userData.kind;
  if(k==='tin'){near3(o.parent,()=>grab('tin',o.parent));return}if(k==='brush'){near3(o.parent,()=>grab('brush',o.parent));return}
  if(hold?.t==='tin'){throwAt();return}
  if(k==='canvas'){near3(o,openDraw);return}if(k==='tv'){openTV();return}
  if(o===room.floor){if(!touch)goTo(h.point.x,h.point.z)}/* 手機有搖桿，點地板不走，免得滑一下就被帶走 */else if(k==='boss')pokeBoss();
  else if(k==='art'){const w=o.userData.w;if(w.stolen)pokeBoss();else if(tilted(w)){w.fix=1;fx.pop();say('straight')}else startLook(w)}
  else if(o===room.E&&eyeO>.5){if(P.z>END+6)goTo(0,END+4.6)}}
const tilted=w=>Math.abs(w.mesh.rotation.z)>.02&&!w.fly;
/* 可以走的地方：長廊、大廳、兩個門、左右展間 */
const RECT=[[-HW,HW,0,5],[-LX,LX,Z0,LZ],[-WX,-LX-.24,Z0,LZ],[LX+.24,WX,Z0,LZ],[-LX-1.6,-LX+1.4,DOOR[0],DOOR[1]],[LX-1.4,LX+1.6,DOOR[0],DOOR[1]]];
const corr=()=>{RECT[0][2]=END+1.7};corr();
const inside=(x,z,m)=>RECT.some(q=>x>=q[0]+m&&x<=q[1]-m&&z>=q[2]+m&&z<=q[3]-m);
function clampIn(x,z,m){if(inside(x,z,m))return[x,z];let b=[x,z],k=1e9;for(const q of RECT){const a=clamp(x,q[0]+m,q[1]-m),c=clamp(z,q[2]+m,q[3]-m),d=(a-x)**2+(c-z)**2;if(d<k){k=d;b=[a,c]}}return b}
/* 走一步：撞牆就沿著牆滑，撞到東西就繞開 */
function slide(o,dx,dz,m){if(inside(o.x+dx,o.z+dz,m)){o.x+=dx;o.z+=dz}else if(inside(o.x+dx,o.z,m))o.x+=dx;else if(inside(o.x,o.z+dz,m))o.z+=dz;else if(!inside(o.x,o.z,m))[o.x,o.z]=clampIn(o.x,o.z,m);
  for(const[x,z,a,b]of room.SOLID){const px=a+m-Math.abs(o.x-x),pz=b+m-Math.abs(o.z-z);if(px>0&&pz>0){const nx=o.x+(px<pz?px*Math.sign(o.x-x||1):0),nz=o.z+(px<pz?0:pz*Math.sign(o.z-z||1));if(inside(nx,nz,m*.6)){o.x=nx;o.z=nz}}}}
function goTo(x,z){[x,z]=clampIn(x,z,.4);P.go={x,z,t:0,last:1e9}}

/* ============ 展間二：油漆桶、畫筆、畫布 ============ */
const KT=room.KIT;let hold=null;KT.tins.forEach(t=>taps.push(hit(t,.2,'tin',.13)));taps.push(hit(KT.jar,.24,'brush',.18),KT.canvas);
const paint=makePaint(S,()=>{snd(190,60,.16,'sawtooth',.09);snd(900,200,.12,'triangle',.07)}),wp=V();
/* 走到油漆、畫筆旁邊，館長會提醒可以點 */
const tip={tin:0,brush:0};let artT=0;const heard=new Set();function artHint(dt){artT-=dt;const w=acts.front();if(!w||!walking()||hold||P.v>.5||sayT>0||heard.has(w)||artT>0||w.stolen)return;if(w!==artHint.w){artHint.w=w;artT=.5;return}tell('點擊畫作，可以了解更多資訊。',4);artT=16;heard.add(w);setTimeout(()=>{if(!w.told)heard.delete(w)},45e3)}
function hints(dt){artHint(dt);for(const k in tip)tip[k]-=dt;if(!walking()||hold||P.x>-LX-.6)return;const q=[['tin',KT.tins.reduce((m,t)=>t.parent===S?Math.min(m,Math.hypot(t.position.x-P.x,t.position.z-P.z)):m,9),2.5,'油漆可以點，點一下就拿起來，再點哪裡就丟哪裡。'],['brush',(KT.jar.getWorldPosition(wp),Math.hypot(wp.x-P.x,wp.z-P.z)),2.1,'畫筆可以點，拿起來就能在畫布上畫畫。']];
  /* 旁邊同時有油漆和畫筆時：先講畫筆，講完再講油漆，各講各的 */
  KT.canvas.getWorldPosition(wp);q[1][1]=Math.min(q[1][1],Math.hypot(wp.x-P.x,wp.z-P.z)-.4);if(sayT>0)return;for(const[k,d,r,t]of q.reverse())if(d<r&&tip[k]<=0){tell(t);bossTo(-8.4,7.3);tip[k]=k==='tin'&&paint.count()?90:45;break}}
function near3(o,fn){o.getWorldPosition(wp);const d=Math.hypot(wp.x-P.x,wp.z-P.z);if(d<2.7)fn();else{const k=(d-1.6)/d;goTo(P.x+(wp.x-P.x)*k,P.z+(wp.z-P.z)*k);P.after=fn}}
/* 放下：從手上掉到腳邊，就留在那裡。home＝放回原本的位置 */
const falls=[];function drop(home){if(!hold)return;const h=hold;hold=null;$('#hold').hidden=true;P.after=null;const o=h.o,u=o.userData;
  if(home===true){h.par.add(o);o.position.copy(h.pos);o.rotation.copy(h.rot);if(u.so){u.so[0]=o.position.x;u.so[1]=o.position.z}}
  else{o.getWorldPosition(wp);const[x,z]=clampIn(wp.x,wp.z,.2);S.attach(o);o.position.set(x,wp.y,z);o.rotation.set(0,rnd(6.28),0);o.scale.setScalar(1);falls.push({o,v:0,n:0});if(u.so){u.so[0]=x;u.so[1]=z}}
  if(u.bl)u.bl.position.set(o.position.x,.004,o.position.z)}
function stepFalls(dt){for(let i=falls.length-1;i>=0;i--){const f=falls[i];if(f.o.parent!==S){falls.splice(i,1);continue}f.v-=9.8*dt;f.o.position.y+=f.v*dt;if(f.o.position.y<=0){f.o.position.y=0;f.n?0:fx.thud();if(++f.n>2||f.v>-.5)falls.splice(i,1);else f.v*=-.26}}}
function grab(t,o){drop();if(o.userData.so){o.userData.so[0]=999;o.userData.bl.position.y=-9}hold={t,o,par:o.parent,pos:o.position.clone(),rot:o.rotation.clone()};me.add(o);if(t==='tin'){o.position.set(-.27,.44,.24);o.rotation.set(0,0,.05)}else{o.position.set(-.24,.5,.22);o.rotation.set(.2,0,.1);const c=V();KT.canvas.getWorldPosition(c);if(Math.hypot(c.x-P.x,c.z-P.z)<3.4)P.after=null,setTimeout(()=>{if(hold?.t==='brush'&&walking())openDraw()},650)}fx.pop();$('#htext').textContent=t==='tin'?'點哪裡就丟哪裡':'點畫布開始畫';$('#hold').hidden=false;$('#hclean').hidden=!paint.count()&&!draw2.splashed()}
const walls=()=>S.children.filter(o=>o.isMesh&&o.geometry.type==='ShapeGeometry');
function face(h){const o=h.object,p=h.point;if(o===room.floor){const q=Math.abs(p.x)<HW&&p.z<Z0?[-HW,HW,END,Z0]:Math.abs(p.x)<LX?[-LX,LX,Z0,LZ]:p.x<0?[-WX,-LX-.24,Z0,LZ]:[LX+.24,WX,Z0,LZ];return{c:V((q[0]+q[1])/2,0,(q[2]+q[3])/2),ax:V(1,0,0),ay:V(0,0,-1),n:V(0,1,0),hw:(q[1]-q[0])/2,hh:(q[3]-q[2])/2}}
  const w=o.userData.w;if(w){return{c:w.home.clone().addScaledVector(w.n,.036),ax:w.r,ay:V(0,1,0),n:w.n,hw:w.gw/2,hh:w.gh/2,art:w,wall:behindArt(w)}}
  if(o===KT.canvas){const m=o.matrixWorld,ax=V(),ay=V(),n=V();m.extractBasis(ax,ay,n);return{c:V().setFromMatrixPosition(m),ax,ay,n,hw:.575,hh:.675,cv:1}}
  if(o===room.end)return{c:V(0,H/2,END),ax:V(1,0,0),ay:V(0,1,0),n:V(0,0,1),hw:HW,hh:H/2};
  const ry=o.rotation.y,n=V(Math.sin(ry),0,Math.cos(ry)),l=o.userData.len||o.scale.x;const f={c:V(o.position.x,H/2,o.position.z),ax:V(Math.cos(ry),0,-Math.sin(ry)),ay:V(0,1,0),n,hw:l/2,hh:H/2},q=o.userData.hole;
  if(q)f.rects=[[-l/2,q[0]-l/2,-H/2,H/2],[q[0]-l/2,q[1]-l/2,q[2]-H/2,H/2],[q[1]-l/2,l/2,-H/2,H/2]];return f}
/* 潑到畫框外的那些，會落在畫後面的牆上 */
function behindArt(w){const q=WALL[w.at.w],a=w.at.w[0]==='a',lo=a?END:q.lo,hi=a?Z0:q.hi,m=(lo+hi)/2;return{c:q.x!==undefined?V(q.x,H/2,m):V(m,H/2,q.z),ax:w.r,ay:V(0,1,0),n:w.n,hw:(hi-lo)/2,hh:H/2,art:w}}
function throwAt(){const h=ray.intersectObjects([room.floor,room.end,...room.walls.map(w=>w.m),...walls(),KT.canvas,...WORKS.map(w=>w.mesh),...taps.filter(o=>o.userData.kind==='boss')],false)[0];if(!h)return;const c=hold.o.userData.color,bo=h.object.userData.kind==='boss';me.localToWorld(wp.set(-.27,.75,.3));P.face=Math.atan2(h.point.x-P.x,h.point.z-P.z);P.swing=.45;snd(260,520,.16,'sine',.08);
  const f=bo?null:face(h),to=h.point.clone();if(f&&f.art)to.copy(f.c).addScaledVector(f.ax,h.point.clone().sub(f.c).dot(f.ax)).addScaledVector(f.ay,h.point.y-f.c.y);
  paint.toss(wp,to,f,c,()=>{$('#hclean').hidden=false;if(bo){C.dye=9;C.wash=0;B.fur.color.set(c);rage()}else if(f?.cv){const d=to.clone().sub(f.c);draw2.splash(d.dot(f.ax)/f.hw*.5+.5,d.dot(f.ay)/f.hh*.5+.5,c,paint.stamp(),rnd(.52,.4))}else if(f?.art&&f.wall){if(!dirty.includes(f.art)){dirty.push(f.art);say('paint')}dirtyT=1.1}})}
/* 潑到畫上：館長過來擦，只擦畫，牆上的留著 */
const dirty=[];let dirtyT=0;const rag=(()=>{const g=new T.PlaneGeometry(.2,.17,6,5),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.012*Math.sin(p.getX(i)*60)*Math.cos(p.getY(i)*50)+.012);g.computeVertexNormals();const m=mesh(g,new T.MeshStandardMaterial({color:'#efe9dc',roughness:1,side:T.DoubleSide}));m.visible=false;S.add(m);return m})();
function goWipe(dt){if(!dirty.length||mode==='look'||(dirtyT-=dt)>0||!['roam','nap'].includes(C.st)||C.art)return;const w=dirty[0];if(w.stolen||!paint.onArt(w)){dirty.shift();return}const q=from(w,.62,0),far=Math.hypot(q.x-C.x,q.z-C.z);
  if(far>6){for(const[o,r]of[[1.2,3.2],[1.2,-3.2],[2.4,4.2],[2.4,-4.2]]){const s=from(w,o,r);if(inside(s.x,s.z,.6)&&!seen(s.x,.35,s.z)){C.x=s.x;C.z=s.z;C.vx=C.vz=0;break}}}
  C.w=null;C.want=w;setBoss('wipe',16);routeTo(q.x,q.z);C.wp=0}
$('#hdrop').onclick=()=>drop();$('#hclean').onclick=()=>{paint.clean();draw2.wash();$('#hclean').hidden=true;tell('顏料就像你生活中的混亂，一點一滴消失了。',7)};
const acts=makeActs(S,room,WORKS,me,boss,cam,R),mirror=makeMirror(S,room,me,cam),tv=makeTV(S),calmEyes=matchMedia('(prefers-reduced-motion:reduce)').matches;let swT=0;
taps.push(tv.scr);$('#ig').href='https://www.instagram.com/'+IG+'/';if(PHOTO){$('#tvp').src=PHOTO;$('#tvp').hidden=false}
/* 點電視：看全文 */
function openTV(){P.go=null;mode='tv';$('#tv').hidden=false;$('#tv').scrollTop=0}
$('#tvx').onclick=()=>{$('#tv').hidden=true;mode='walk'};
let artTex=null;const draw2=makeDraw({pop:()=>fx.pop(),onChange(c){if(!artTex){artTex=new T.CanvasTexture(c);artTex.colorSpace=T.SRGBColorSpace;artTex.anisotropy=8;KT.canvas.material.map=artTex;KT.canvas.material.color.set('#fff');KT.canvas.material.needsUpdate=true}artTex.needsUpdate=true},onDone(){mode='walk';document.body.classList.remove('busy');snapCam=true;size();step(.001);draw()},photo});
function openDraw(){drop(true);mode='draw';document.body.classList.add('busy');P.go=null;draw2.open()}
/* 跟館長合照：館長站在你的畫旁邊 */
async function photo(){const w=864,h=1080,o=KT.canvas,q=V(),n=V(),ax=V(),ay=V();o.updateWorldMatrix(true,false);o.matrixWorld.extractBasis(ax,ay,n);n.y=0;n.normalize();q.setFromMatrixPosition(o.matrixWorld);const bx=boss.position.clone(),br=boss.rotation.clone(),vis=me.visible,bv=boss.visible,blv=bBlob.visible;boss.visible=bBlob.visible=true;boss.position.set(q.x+ax.x*1.02+n.x*.15,0,q.z+ax.z*1.02+n.z*.15);boss.rotation.set(0,Math.atan2(n.x-ax.x*.25,n.z-ax.z*.25),0);const keepS={...bS};Object.assign(bS,{leg:.8,horn:.8,fur:1,lid:1,sq:0,amp:0});B.pose(0);me.visible=false;
  R.setPixelRatio(1);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=42;cam.updateProjectionMatrix();cam.position.set(q.x+n.x*3.6+ax.x*.44,1.5,q.z+n.z*3.6+ax.z*.44);cam.lookAt(q.x+ax.x*.44,1.06,q.z+ax.z*.44);cam.updateMatrixWorld();look(B.e,1);bBlob.position.set(boss.position.x,.006,boss.position.z);room.reflect(R,cam);R.render(S,cam);const k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(R.domElement,0,0,w,h);Object.assign(bS,keepS);boss.position.copy(bx);boss.rotation.copy(br);me.visible=vis;boss.visible=bv;bBlob.visible=blv;snapCam=true;size();return k}

/* ============ 看畫：館長過來陪你、講解、問要不要掛回家 ============ */
/* 站的位置：推近看時兩個人往旁邊讓開 */
const from=(w,out,r)=>({x:w.home.x+w.n.x*out+w.r.x*r,z:w.home.z+w.n.z*out+w.r.z*r}),standAt=(w,s)=>from(w,1.7,s*(shot==='close'?w.gw/2+.75:.62));
function startLook(w){if(w.big)loadBig(w).catch(()=>{});w.told=1;heard.add(w);$('#say').classList.remove('on');sayT=0;drop();acts.offer(false);P.after=null;if(C.art)giveBack();lookW=w;mode='look';shot='look';hush();P.go={...standAt(w,-1),t:0,last:1e9};document.body.classList.add('look');C.y=0;C.path=null;const q=from(w,1.7,.62),d=Math.hypot(q.x-C.x,q.z-C.z);if(d>4.6||reg(C.x,C.z)!==reg(q.x,q.z)){const a=from(w,4.3,2.3),b=from(w,4.3,-2.3),e=Math.hypot(a.x-C.x,a.z-C.z)<Math.hypot(b.x-C.x,b.z-C.z)?a:b;[C.x,C.z]=clampIn(e.x,e.z,.5);C.vx=C.vz=0}setBoss('come',6);fx.pop()}
function begin(){const w=lookW;let i=0;const step=()=>{if(lookW!==w)return;shot=i?'close':'look';if(i<w.say.length){const t=w.say[i++];talk(t,null,step)}else{shot='look';w.k==='feed'?milk():ask()}};step()}
function ask(){talk('就這樣。接下來想看什麼？',[['看細節',detail],['看擺設',where],['詢價',price],['回展間',leave]])}
/* 牛奶：館長頂在頭上端來，喝不喝自己選 */
function milk(){acts.offer(true);talk('這次換我請你。是牛奶，喝嗎？',[['喝下',()=>{hush();shot='drink';dk=0;gl=0}],['先不要',()=>{acts.offer(false);ask()}]])}
let dk=0,gl=0;
/* 詢價：先複製一段話，再打開 IG 私訊貼上 */
function price(){const w=lookW;$('#pt').value=`你好，我在 ROUY ART GALLERY 看到〈${w.t}〉（${w.s}），想詢問這幅作品的價格，謝謝！`;$('#pn').textContent='';$('#pc').textContent='複製這段話';const a=$('#pi');if(IG){a.href='https://ig.me/m/'+IG;a.removeAttribute('aria-disabled');a.textContent='打開 IG 私訊'}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.textContent='IG 帳號還沒設定'}$('#price').hidden=false}
$('#pc').onclick=async()=>{const t=$('#pt');let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch{t.focus();t.select();try{ok=document.execCommand('copy')}catch{}}$('#pc').textContent=ok?'已複製':'複製這段話';$('#pn').textContent=ok?'打開 IG 私訊，貼上就可以送出。':'這個瀏覽器不給自動複製，長按文字就能複製。'};
$('#pb').onclick=()=>{$('#price').hidden=true};
function where(){talk('你想掛在哪裡？',[...PLACES.map(p=>[p.n,()=>goHome(p.k)]),['返回',ask]])}
/* 看細節：畫擺正，自己拖放大鏡 */
const LP={x:.5,y:.42,z:3};
/* 大圖在點畫的時候就先載好、解開，打開時才不會閃一下 */
const bigImg={};function loadBig(w){const b=bigImg[w.k]??=(()=>{const m=new Image;m.src='art/'+w.k+'_l.webp';const o={m};o.p=m.decode().then(()=>{o.ok=1});return o})();return b.p}
function detail(){const w=lookW,i=$('#big');hush();const small='art/'+w.k+'.webp',big='art/'+w.k+'_l.webp',put=s=>{i.src=s;$('#loupe').style.backgroundImage=`url(${s})`;requestAnimationFrame(loupe)};i.alt=w.t;if(w.big&&bigImg[w.k]?.ok)put(big);else{put(small);if(w.big)loadBig(w).then(()=>{if(lookW===w&&!$('#detail').hidden)put(big)}).catch(()=>{})}$('#dt').replaceChildren(...[w.t+', '+(w.y||2026),w.m||'Acrylic on canvas',w.s].map((s,n)=>{const e=document.createElement(n?'span':'b');e.textContent=s;return e}));LP.x=.5;LP.y=.45;$('#detail').hidden=false;document.body.classList.add('detail');i.onload=loupe;loupe()}
function loupe(){const i=$('#big'),l=$('#loupe'),W=i.clientWidth,H=i.clientHeight,r=l.offsetWidth/2;if(!W)return;l.style.left=i.offsetLeft+LP.x*W-r+'px';l.style.top=i.offsetTop+LP.y*H-r+'px';l.style.backgroundSize=W*LP.z+'px '+H*LP.z+'px';l.style.backgroundPosition=(r-LP.x*W*LP.z)+'px '+(r-LP.y*H*LP.z)+'px'}
{const st=$('#stage');let on=null;const mv=e=>{const b=$('#big').getBoundingClientRect(),up=e.pointerType==='mouse'?0:78;LP.x=clamp((e.clientX-b.left)/b.width,0,1);LP.y=clamp((e.clientY-up-b.top)/b.height,0,1);loupe()};st.addEventListener('pointerdown',e=>{on=e.pointerId;st.setPointerCapture(on);mv(e)});st.addEventListener('pointermove',e=>{if(e.pointerId===on||(e.pointerType==='mouse'&&e.buttons===0))mv(e)});for(const t of['pointerup','pointercancel'])st.addEventListener(t,()=>on=null);$('#dz').oninput=e=>{LP.z=+e.target.value;loupe()};addEventListener('resize',()=>loupe())}
const endDetail=()=>{$('#detail').hidden=true;document.body.classList.remove('detail')};
$('#d1').onclick=()=>{endDetail();where()};$('#d2').onclick=()=>{endDetail();leave()};$('#d0').onclick=()=>{endDetail();ask()};
function leave(){if(mode!=='look')return;acts.offer(false);const w=lookW;mode='walk';shot='follow';lookW=null;hush();document.body.classList.remove('look');P.yaw=w.ry*(w.room?1:.55);P.pitch=-.1;P.go=null;trail.length=0;roam(4)}

/* 閉眼、換地方、睜眼 */
let busyBlink=false;const wait=t=>new Promise(r=>setTimeout(r,t));
async function blink(fn){if(busyBlink)return;busyBlink=true;hush();sayT=0;$('#say').classList.remove('on');const l=$('#lids');l.classList.add('shut');await wait(620);fn();draw();await wait(480);l.classList.remove('shut');await wait(700);busyBlink=false}
const Q={yaw:0,pitch:0,t:0};let H0=null;
const goHome=k=>blink(()=>{acts.offer(false);homeK=k;H0=getRoom(k);H0.set(lookW);mode='home';document.body.classList.remove('look');document.body.classList.add('home');Q.yaw=Q.pitch=0;Q.t=0;Q.z=0;H0.g.scale.setScalar(.001);
  const[x,y,z,s]=H0.D.boss;H0.S.add(boss);boss.position.set(Math.max(x,Math.min(.4,lookW.w/2+.17)),y,z);boss.rotation.set(0,Math.atan2(-x,1.6-z),0);boss.scale.setScalar(s);C.home=1;R.shadowMap.needsUpdate=true;size();
  $('#where').replaceChildren(...PLACES.map(p=>{const b=document.createElement('button');b.textContent=p.n;b.setAttribute('aria-pressed',p.k===k);b.onclick=()=>{if(p.k!==homeK)goHome(p.k)};return b}));$('#size').textContent=lookW.t+'，'+lookW.s+'（真實大小）'});
const goGallery=()=>blink(()=>{mode='look';document.body.classList.remove('home');homeK=null;S.add(boss);C.home=0;leave();const w=WORKS.find(q=>q===lastW)||WORKS[0];Object.assign(P,from(w,2.3,0));Object.assign(C,from(w,2,1));P.yaw=w.ry*(w.room?1:.4);snapCam=true;size()});
let lastW=null,snapCam=true;$('#back').onclick=()=>goGallery();let far=false;$('#far').onclick=()=>{far=!far;fx.pop();$('#far').textContent=far?'靠近一點':'站遠一點'};

/* ============ 館長 ============ */
const C={st:'greet',t:0,x:1.0,z:3.7,vx:0,vz:0,y:0,yaw:0,tx:0,tz:0,pokes:0,pokeT:0,art:null,next:80,home:0,going:0,calm:0};
const trail=[];
function setBoss(s,t=0){C.st=s;C.t=t}
/* 自己在館裡到處走：挑個地方，穿過門口走過去，停一下再走 */
const reg=(x,z)=>z<Z0?'a':x<-LX?'b':x>LX?'c':'l';
const GATE={a:[[0,Z0-.6],[0,Z0+1]],b:[[-LX-1.5,7],[-LX+1.3,7]],c:[[LX+1.5,7],[LX-1.3,7]]};
function routeTo(x,z){const s=reg(C.x,C.z),d=reg(x,z),p=[];if(s!==d){if(s!=='l')p.push(...GATE[s]);if(d!=='l')p.push(GATE[d][1],GATE[d][0])}p.push([x,z]);C.path=p;C.stuck=0;C.last=1e9}
function roam(wait=0){C.pause=wait;C.path=null;setBoss('roam')}
function spot(){for(let i=0;i<14;i++){let x,z,w=null;const u=Math.random();if(u<.45){w=pick(WORKS);const q=from(w,rnd(1.7,1.15),rnd(.7,-.7));x=q.x;z=q.z}else if(u<.75){const a=rnd(6.28),d=rnd(6,2.4);x=P.x+Math.cos(a)*d;z=P.z+Math.sin(a)*d}else[x,z]=pick([[rnd(3.6,-3.6),rnd(9.8,4)],[rnd(-6.8,-9),rnd(9.6,4.4)],[rnd(8.4,6.8),rnd(9.6,4.4)],[rnd(2,-2),rnd(1,END+7)]]);
    if(!inside(x,z,.6)||Math.hypot(x-P.x,z-P.z)<1.7||room.SOLID.some(([a,b,c,d])=>Math.abs(x-a)<c+.4&&Math.abs(z-b)<d+.4))continue;C.w=w;return[x,z]}return[C.x,C.z]}
/* 叫牠過去某處；太遠又看不到就從門口進來 */
function bossTo(x,z){if(C.st!=='roam'&&C.st!=='nap')return;if(Math.hypot(C.x-x,C.z-z)>7&&!seen(C.x,.35,C.z)&&!seen(-LX+1,.35,7)){C.x=-LX+1;C.z=7;C.vx=C.vz=0}C.w=null;setBoss('roam');C.pause=0;routeTo(x,z)}
function ahead(a,b){const s=-Math.sin(P.yaw),c=-Math.cos(P.yaw),d=rnd(b,a),q=pick([-1,1])*rnd(1.05,.4);[C.tx,C.tz]=clampIn(P.x+s*d-c*q,P.z+c*d+s*q,.7)}
function flee(){ahead(2.2,4)}
function pokeBoss(){if(C.art){giveBack();return}C.pokes++;C.pokeT=6;if(C.st==='nap'){if(C.pokes<4){fx.snore();bS.sq=-.1;say('snore')}else rage();return}if(C.pokes>=4)rage();else{setBoss('proud',3);fx.boing();say('proud')}}
function rage(){C.pokes=0;fx.puff();say('angry');setBoss('angry',1.8)}
function giveBack(){const w=C.art;C.art=null;S.attach(w.mesh);w.fly={t:0,p:w.mesh.position.clone(),q:w.mesh.quaternion.clone(),z:pick([-1,1])*rnd(.16,.1)};fx.boing();setBoss('angry',1.4);C.next=120}
/* 走路：加速減速都是漸進的，腳步跟速度一致，所以不會抖 */
function moveTo(x,z,max,dt){const dx=x-C.x,dz=z-C.z,d=Math.hypot(dx,dz),v=d<.05?0:Math.min(max,d*2.4);C.vx=ease(C.vx,d?dx/d*v:0,6,dt);C.vz=ease(C.vz,d?dz/d*v:0,6,dt);
  const px=C.x-P.x,pz=C.z-P.z,pd=Math.hypot(px,pz);if(pd<.62&&pd>.01){const k=(.62-pd)*3*dt;C.x+=px/pd*k;C.z+=pz/pd*k}
  if(pd<1.05&&pd>.01){const t=-(C.vx*px+C.vz*pz)/pd;if(t>0){C.vx+=px/pd*t;C.vz+=pz/pd*t}}
  slide(C,C.vx*dt,C.vz*dt,.3);const sp=Math.hypot(C.vx,C.vz);if(sp>.15)C.yaw=turn(C.yaw,Math.atan2(C.vx,C.vz),5,dt);bS.step+=Math.min(sp*7,9.5)*dt;bS.amp=ease(bS.amp,clamp(sp/.9,0,1)*.8,6,dt);return d<.12}
const fwd=V(),tmp=V(),tmp2=V();
const seen=(x,y,z)=>{tmp.set(x-cam.position.x,y-cam.position.y,z-cam.position.z);const d=tmp.length();return d<9&&tmp.dot(fwd)/d>(innerWidth<innerHeight?.945:.83)};
const INK=new T.Color('#0f0e13');
function updBoss(dt){const g={leg:.45,fur:1,lid:1,horn:0,sq:0};let walk=false;const dP=Math.hypot(P.x-C.x,P.z-C.z),toP=Math.atan2(P.x-C.x,P.z-C.z);C.t-=dt;if((C.pokeT-=dt)<0)C.pokes=0;if(walking())C.next-=dt;
  if(C.home){const n=H0.D.nap;if(n){g.leg=.06;g.lid=.12;g.sq=Math.sin(bS.t*1.7)*.05-.04}else g.leg=.12;for(const k in g)bS[k]=ease(bS[k],g[k],10,dt);bS.amp=0;look(B.e,.16);B.pose(dt);return}
  if(C.dye>0&&(C.dye-=dt)<=0){C.dye=0;C.wash=4}if(C.wash>0){C.wash-=dt;B.fur.color.lerp(INK,1-Math.exp(-1.3*dt));if(C.wash<=0)B.fur.color.copy(INK)}
  const near=(x,z,s)=>{walk=true;return moveTo(x,z,s,dt)};
  switch(C.st){
   case'greet':C.yaw=turn(C.yaw,toP,4,dt);break;
   case'hello':if(near(P.x+.85,P.z-1.75,.72))setBoss('hi');break;
   case'hi':C.path=null;g.leg=1.05;g.horn=.3+Math.sin(bS.t*2.3)*.25;C.yaw=turn(C.yaw,Math.atan2(cam.position.x-C.x,cam.position.z-C.z),5,dt);break;
   case'roam':{if(!C.path){C.pause-=dt;if(C.w&&C.pause>.6)C.yaw=turn(C.yaw,Math.atan2(-C.w.n.x,-C.w.n.z),3,dt);else if(dP<4.5)C.yaw=turn(C.yaw,toP,2,dt);
        if(C.pause<=0){if(Math.random()<.13&&dP>2.4){setBoss('nap',rnd(26,14));break}
          if(C.next<0){const c=WORKS.filter(w=>!w.room&&!w.fly&&seen(w.home.x,EYE,w.z)&&Math.hypot(w.home.x-P.x,w.z-P.z)>2.4&&Math.hypot(w.home.x-P.x,w.z-P.z)<8&&reg(C.x,C.z)==='a'&&Math.abs(w.z-C.z)<7);if(c.length){C.want=pick(c);setBoss('sneak',14);break}C.next=12}
          routeTo(...spot());C.sp=rnd(1,.62)}break}
      const[x,z]=C.path[0],end=C.path.length===1;near(x,z,C.sp||.8);const d=Math.hypot(x-C.x,z-C.z);if(d<(end?.25:.45)){C.path.shift();if(!C.path.length){C.path=null;C.pause=rnd(C.w?8:5,2)}break}
      if((C.stuck+=dt)>1.2){if(C.last-d<.12){C.path=null;C.pause=.4;C.w=null}C.last=d;C.stuck=0}break}
   case'nap':g.leg=.06;g.lid=.12;g.sq=Math.sin(bS.t*1.7)*.05-.04;g.horn=-.12;if(dP<3)say('nap',true);if(C.t<0)roam(.5);break;
   case'come':{const w=lookW;if(!w){roam(1);break}const q=standAt(w,1);if(near(q.x,q.z,1.9)||C.t<0){setBoss('guide');fx.boing();begin()}break}
   case'guide':{if(!lookW){roam(1);break}const q=standAt(lookW,1);near(q.x,q.z,1.6);g.leg=1.15;g.horn=.25+Math.sin(bS.t*2.3)*.2;if(Math.hypot(q.x-C.x,q.z-C.z)<.4)C.yaw=turn(C.yaw,Math.atan2(cam.position.x-C.x,cam.position.z-C.z),5,dt);break}
   case'wipe':{const w=C.want;g.fur=1.15;if(C.path){const[x,z]=C.path[0];near(x,z,2.3);if(Math.hypot(x-C.x,z-C.z)<(C.path.length>1?.45:.2)||C.t<8)if(C.path.length>1&&C.t>=8)C.path.shift();else C.path=null;if(!C.path){C.wp=0;C.t=99;paint.wipeArt(w);fx.pop()}break}
     C.wp+=dt;const k=C.wp,sx=Math.sin(k*5.2)*Math.min(.34,w.gw*.34),sy=Math.cos(k*2.1)*w.gh*.3;C.vx=C.vz=0;const q=from(w,.62,sx*.45);C.x=ease(C.x,q.x,7,dt);C.z=ease(C.z,q.z,7,dt);C.yaw=turn(C.yaw,Math.atan2(-w.n.x,-w.n.z)+Math.sin(k*5.2)*.25,9,dt);g.leg=1.7+.25*Math.sin(k*2.1+1.5);g.horn=.3+Math.sin(k*10)*.15;g.sq=Math.sin(k*10.4)*.05;
     rag.visible=true;rag.position.copy(w.home).addScaledVector(w.n,.05).addScaledVector(w.r,sx);rag.position.y=w.home.y+sy;rag.rotation.set(0,w.ry,0);rag.rotateZ(Math.sin(k*5.2)*.35);
     if(k>3.3&&!paint.onArt(w)||k>7){rag.visible=false;dirty.shift();dirtyT=.5;if(mode==='walk')tell('擦好了。',2.5);roam(1)}else if(paint.onArt(w)&&k>1)paint.wipeArt(w);break}
   case'sneak':{g.horn=.4;const w=C.want,q=from(w,.75,0);if(near(q.x,q.z,1.1)||C.t<0){C.art=w;w.stolen=true;B.hold.attach(w.mesh);w.mesh.position.set(0,w.gh/.6/2-.05,0);w.mesh.rotation.set(0,0,.1);fx.puff();say('steal');flee();setBoss('run',12)}break}
   case'run':g.horn=.5;if(near(C.tx,C.tz,1.7))flee();if(C.t<0)giveBack();break;
   case'proud':C.yaw=turn(C.yaw,toP,6,dt);g.leg=1.35;g.horn=1;if(C.t<0)roam(1);break;
   case'angry':C.yaw=turn(C.yaw,toP,8,dt);g.fur=2.3+Math.sin(bS.t*30)*.12;g.lid=1.15;g.horn=.55;if(C.t<0){flee();setBoss('scoot',4)}break;
   case'scoot':g.fur=1.4;if(near(C.tx,C.tz,1.5)||C.t<0)roam(1);break}
  if(!walk){C.vx=C.vz=0;bS.amp=ease(bS.amp,0,7,dt)}
  for(const k in g)bS[k]=ease(bS[k],g[k],k==='leg'?5:11,dt);
  boss.rotation.set(0,C.yaw,0);
  boss.scale.setScalar(.6);boss.position.set(C.x,C.y,C.z);bBlob.position.set(C.x,.006,C.z);bBlob.material.opacity=clamp(1-C.y/1.2,0,1);
  B.hold.rotation.y=C.art?Math.atan2(cam.position.x-C.x,cam.position.z-C.z)-C.yaw:0;look(B.e,.16);B.pose(dt)}
function look(e,k){tmp2.copy(cam.position);e.parent.worldToLocal(tmp2).sub(e.position).normalize();const i=e.userData.iris,r=e.userData.r;i.position.x+=(clamp(tmp2.x,-1,1)*r*1.5-i.position.x)*k;i.position.y+=(clamp(tmp2.y,-1,1)*r*1.5-i.position.y)*k}

/* ============ 盡頭的眼睛：先全黑，走近才慢慢張開 ============ */
let eyeT=0,lidT=4,eyeO=0,hummed=false,stare=0,blinkT=0,dripT=0;
function updWorld(dt){for(const w of WORKS){const m=w.mesh;if(w.fly){const f=w.fly;f.t=Math.min(1,f.t+dt*1.3);const k=1-Math.pow(1-f.t,3);m.position.lerpVectors(f.p,w.home,k);m.position.y+=Math.sin(k*Math.PI)*.4;hm.rotation.set(0,w.ry,0);hm.rotateZ(f.z);m.quaternion.slerpQuaternions(f.q,hm.quaternion,k);if(f.t>=1){m.rotation.set(0,w.ry,0,'YXZ');m.rotation.z=f.z;w.fly=null;w.stolen=false;fx.thud();say('back')}}if(w.fix){m.rotation.z=ease(m.rotation.z,0,8,dt);if(Math.abs(m.rotation.z)<.002){m.rotation.z=0;w.fix=0}}}
  const wet=(walking()||mode==='look')&&acts.front()===RAIN;drops.visible=wet;if(wet){say('rain',true);for(let i=0;i<ND;i++){const d=dp[i];d.y-=dt*3.6;if(d.y<0){d.y=H;rq(d)}dm.setPosition(d);drops.setMatrixAt(i,dm)}drops.instanceMatrix.needsUpdate=true;if((dripT-=dt)<0){dripT=rnd(.25,.08);fx.drip()}}
  const want=sm(END+17,END+12.5,P.z);eyeO+=clamp(want-eyeO,-dt*.5,dt*.16);if(eyeO>.02&&!hummed&&started()){hummed=true;fx.hum()}if(eyeO<.005)hummed=false;
  const E=room.E,U=E.material.uniforms;E.visible=eyeO>.004;room.glow.material.opacity=eyeO*eyeO*.55;eyeT+=dt;U.t.value=eyeT;
  // 先出現一條黃線，再慢慢撐開，中間停一下；張開後偶爾眨眼
  U.vis.value=sm(0,.14,eyeO);const op=sm(.12,.5,eyeO)*.35+sm(.58,1,eyeO)*.65;if((lidT-=dt)<0&&eyeO>.95&&stare<1){lidT=rnd(7,3.5);blinkT=.26}
  if(walking()&&eyeO>.95&&P.v<.1&&fwd.z<-.93)stare+=dt;else stare=Math.max(0,stare-dt*2);if(stare>10){stare=-25;blinkT=.26;fx.pop();say('blink')}
  blinkT=Math.max(0,blinkT-dt);U.open.value=op*(blinkT?clamp(Math.abs(blinkT-.13)/.13,0,1):1);
  const g=U.gaze.value,gx=clamp(P.x*.075,-.26,.26)+Math.sin(eyeT*.7)*.012,gy=-.05-clamp((5-(P.z-END))*.022,-.03,.07);g.x=ease(g.x,gx,Math.abs(gx-g.x)>.03?14:3,dt);g.y=ease(g.y,gy,6,dt)}

/* ============ 走路 ============ */
/* 進場：黑色筆觸刷開外牆，你走進洞裡，鏡頭跟著穿過去 */
let enT=0;function enterStep(dt){enT+=dt;const t=enT;room.face.uniforms.p.value=.29*sm(.05,2.6,t);const k=sm(.75,4.3,t),z=14.3+(7.4-14.3)*k,v=(P.z-z)/dt;P.z=z;P.v=Math.min(2.4,v);P.face=Math.PI;me.position.set(P.x,0,P.z);me.rotation.y=P.face;M.pose(dt,Math.min(1.8,v));mBlob.position.set(P.x,.005,P.z);
  if(t>.1&&!enT.a&&!said.br){said.br=1;snd(70,210,2.2,'sawtooth',.05);snd(300,60,1.8,'triangle',.06)}
  if(t>3.1&&C.st==='greet'){setBoss('hello');hello()}if(k>=1){room.facade.visible=false;mode='intro';trail.length=0}}
function updPlayer(dt){let f=0,s=0;if(started()&&mode!=='home'){f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y;s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x}
  const push=Math.hypot(f,s)>.12;if(push&&walking())hands.walked(dt);if(walking())P.yaw+=((keys.ArrowLeft||keys.KeyQ?1:0)-(keys.ArrowRight||keys.KeyE?1:0))*1.1*dt;
  let vx=0,vz=0;const sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);
  if(push&&walking()){P.go=P.after=null;const l=Math.max(1,Math.hypot(f,s));vx=(-sn*f+cs*s)/l*2.2;vz=(-cs*f-sn*s)/l*2.2}
  else if(P.go){const g=P.go,dx=g.x-P.x,dz=g.z-P.z,d=Math.hypot(dx,dz);g.t+=dt;if(g.t>.5){if(g.last-d<.05)g.stop=1;g.last=d;g.t=0}if(d<.05||(g.stop&&mode!=='look')){P.go=null;const fn=P.after;P.after=null;if(fn)fn()}else{const v=Math.min(mode==='look'&&d>2?3.4:2.2,d*3.2+.15);vx=dx/d*v;vz=dz/d*v}}
  if(mode==='enter'){enterStep(dt);return}if(mode==='title'){P.v=0;me.position.set(P.x,0,P.z);me.rotation.y=P.face;M.pose(dt,0);mBlob.position.set(P.x,.005,P.z);return}
  P.vx=ease(P.vx||0,vx,10,dt);P.vz=ease(P.vz||0,vz,10,dt);{let mx=P.vx*dt,mz=P.vz*dt;const v=Math.hypot(mx,mz);
    // 館長擋在前面：往牠那邊的力道拿掉，不會把你推走
    if(!C.home){const bx=C.x-P.x,bz=C.z-P.z,bd=Math.hypot(bx,bz);if(bd<.8&&bd>.01){const t=(mx*bx+mz*bz)/bd;if(t>0){mx-=bx/bd*t;mz-=bz/bd*t}}}
    if(v>1e-5&&!inside(P.x+mx,P.z+mz,.32)&&inside(P.x,P.z,.32)){const kx=inside(P.x+mx,P.z,.32),kz=inside(P.x,P.z+mz,.32);if(kx!==kz){const t=Math.abs(kx?mx:mz)/v,k=sm(.42,.85,t);if(kx)mx*=k;else mz*=k;if(k<.05){P.vx*=.5;P.vz*=.5}}}
    slide(P,mx,mz,.32)}{const l=trail[trail.length-1];if(!l||Math.hypot(l[0]-P.x,l[1]-P.z)>.12){trail.push([P.x,P.z]);if(trail.length>60)trail.shift()}}hints(dt);
  // 跟館長不會重疊：牠先讓開，讓不開（靠牆）就換你停下來
  if(!C.home&&C.st!=='run'){const R0=.74;let dx=C.x-P.x,dz=C.z-P.z,d=Math.hypot(dx,dz);if(d<R0){if(d<.01){dx=.01;dz=0;d=.01}const k=(R0-d)/d;slide(C,dx*k,dz*k,.3);dx=C.x-P.x;dz=C.z-P.z;d=Math.hypot(dx,dz);/* 牠靠牆讓不開：往旁邊鑽出去，不推你 */if(d<R0-.03&&P.v<.3){const s=C.side??=pick([-1,1]);slide(C,-dz/d*s*.9*dt,dx/d*s*.9*dt,.3)}else C.side=null}}
  if(mode==='look'&&lookW&&!P.go){const q=standAt(lookW,-1);if(Math.hypot(q.x-P.x,q.z-P.z)>.12)P.go={...q,t:0,last:1e9}}P.v=Math.hypot(P.vx,P.vz);if(P.v>.12)P.face=turn(P.face,Math.atan2(P.vx,P.vz),9,dt);else if(mode==='look'&&lookW)P.face=turn(P.face,Math.atan2(lookW.home.x-P.x,lookW.z-P.z),6,dt);else if(walking()&&acts.front())P.face=turn(P.face,Math.atan2(-acts.front().n.x,-acts.front().n.z),4,dt);
  me.position.set(P.x,0,P.z);me.rotation.y=P.face;M.S.lean=ease(M.S.lean,mode==='look'?1:0,3,dt);M.pose(dt,P.v);if((P.swing=Math.max(0,(P.swing||0)-dt))>0||hold){const a=M.arms[0];a.rotation.x=P.swing>0?-2.3*Math.sin(P.swing/.45*Math.PI)-.4:-.55;if(hold)hold.o.position.y=(hold.t==='tin'?.44:.5)+(P.swing>0?.55*Math.sin(P.swing/.45*Math.PI):0)}mBlob.position.set(P.x,.005,P.z);look(M.e,.2);}

/* ============ 鏡頭：固定跟在背後，不晃、不自己轉 ============ */
const camP=V(),camL=V(),wantP=V(),wantL=V();
function updCam(dt){const port=innerWidth<innerHeight;
  if(mode==='draw')return;if(mode==='home'){boss.visible=true;Q.t+=dt;const k=1-Math.pow(1-clamp((Q.t-1.3)/.7,0,1),3);H0.g.scale.setScalar(Math.max(.001,k*(1+.06*Math.sin(k*Math.PI))));if(!Q.p&&Q.t>1.35){Q.p=1;fx.pop()}if(Q.t<1)Q.p=0;if(Q.t>2.1&&!Q.s){Q.s=1;$('#who').hidden=true;phrase($('#line'),H0.D.say);$('#say').classList.add('on');fx.talk(12);sayT=4.5}if(Q.t<1)Q.s=0;
    // 近：固定站在畫前 2.15 公尺，大小畫才比得出來。遠：退到房間中間
    const tv=Math.tan(cam.fov*Math.PI/360),nz=port?2.15:2,z=far?3.7:nz,y=far?1.38:H0.y-tv*nz*.26;Q.z=Q.z?ease(Q.z,z,4,dt):z;Q.y=Q.z===z?y:ease(Q.y,y,4,dt);
    cam.position.set(Math.sin(Q.yaw)*Q.z*.32,Q.y,Q.z);cam.rotation.set((far?-.06:0)+Q.pitch,Q.yaw,0);cam.updateMatrixWorld();cam.getWorldDirection(fwd);return}
  if(shot==='follow'||!lookW){const sn=Math.sin(P.yaw),cs=Math.cos(P.yaw),D=port?2.75:2.4;const free=mode==='title'||mode==='enter',o=free?0:.34,ox=cs*o,oz=-sn*o;let t=0;for(let k=.2;k<=D+.01;k+=.15){if(!free&&!inside(P.x+sn*k+ox*Math.min(1,k),P.z+cs*k+oz*Math.min(1,k),.14))break;t=k}t=Math.max(t,.5);
    const j=Math.min(1,t),up=1.8+(D-t)*.14-P.pitch*1.1;wantP.set(P.x+sn*t+ox*j,clamp(up,.5,3.4),P.z+cs*t+oz*j);wantL.set(P.x-sn*1.6+ox,1.36+(free&&!port?.42:0)+P.pitch*1.6,P.z-cs*1.6+oz)}
  else if(shot==='drink'){const q=from(lookW,2.15,.05);wantP.set(q.x,1.42,q.z);wantL.set(lookW.home.x,1.62,lookW.home.z)}
  else{const w=lookW;if(shot==='look'){const d=port?Math.max(4.9,w.gw/.52):4.5;const q=from(w,d+(w.k==='rift'?.35:0),0);const lo=w.k==='spread'?1:w.k==='rift'?(port?1.85:1.2):0;wantP.set(q.x,1.7+lo*.75,q.z);wantL.set(w.home.x,(port?1.5:1.6)-lo*.42,w.home.z)}
    else{const tv=Math.tan(cam.fov*Math.PI/360),m=Math.max(w.w,w.h)*100,f=clamp(.38+.0088*m,.5,.9),d=Math.max(w.gw/(2*tv*cam.aspect*f),w.gh/(2*tv*f*.68));const q=from(w,d+.03,0);wantP.set(q.x,EYE-tv*d*.24,q.z);wantL.set(w.home.x,EYE-tv*d*.24,w.home.z)}}
  const k=snapCam?1:1-Math.exp(-(shot==='follow'?7.5:3.2)*dt);snapCam=false;camP.lerp(wantP,k);camL.lerp(wantL,k);cam.position.copy(camP);cam.lookAt(camL);
  {const s=calmEyes?0:acts.sway();if(s>.004){swT+=dt;cam.rotateZ(Math.sin(swT*1.05)*.05*s);cam.rotateY(Math.sin(swT*.72+1)*.035*s);cam.position.y+=Math.sin(swT*1.4)*.025*s}}
  if(shot==='drink'){dk+=dt;const t=dk-1.2;if(t>0){cam.updateMatrixWorld();const d=acts.drink(t);cam.rotateX(d.head+d.gulp*.022);cam.position.y+=d.gulp*.012;cam.updateMatrixWorld();acts.drink(t);if(d.gulp>.5&&gl<d.n+1){gl=d.n+1;snd(190,82,.13,'sine',.2);setTimeout(()=>snd(120,65,.09,'sine',.12),90)}if(d.done){shot='look';acts.offer(false);talk('喝完了。那現在……到底是誰在灌溉誰……？',null,ask)}}}
  cam.updateMatrixWorld();cam.getWorldDirection(fwd);
  me.visible=Math.hypot(camP.x-P.x,camP.z-P.z)>.5&&!(shot==='drink'&&dk>.45);boss.visible=mode==='home'||Math.hypot(camP.x-C.x,camP.z-C.z)>1.2}

/* ============ 介面 ============ */
function openList(){$('#list').hidden=false;$('#list .x').focus()}
function fillGrid(){$('#grid').replaceChildren(...WORKS.map(w=>{const b=document.createElement('button'),i=new Image,s=document.createElement('span');i.src='art/'+w.k+'.webp';i.alt='';s.textContent=w.t+'\n'+w.s;b.append(i,s);b.onclick=()=>visit(w);return b}))}
function visit(w){$('#list').hidden=true;blink(()=>{if(C.home){S.add(boss);C.home=0;document.body.classList.remove('home')}mode='walk';if(C.art)giveBack();Object.assign(P,from(w,2.6,-.6));Object.assign(C,from(w,2.6,1.4));startLook(w);snapCam=true;size()})}
fillGrid();
/* 後台：只有你（擁有者）看得到。位置存在這個作品的資料庫 */
function rehang(){hangAll(WORKS);room.fit();corr();WORKS.forEach(place);room.relight(TONE,BLACK);room.rebuild();if(!inside(P.x,P.z,.3)&&mode!=='title'&&mode!=='enter')[P.x,P.z]=clampIn(P.x,P.z,.4)}
let db=null;const usePlan=p=>{if(!p||JSON.stringify(p)===JSON.stringify(PLAN))return;PLAN=p;try{localStorage.setItem('rouy-plan',JSON.stringify(p))}catch{}layout(WORKS,p);rehang()};
/* 對話框的五種顏色、五種字體 */
const COLORS=[{n:'米紙',bg:'#f4f0e6',fg:'#1a171c',ac:'#a3283b',mo:'#7a5200',btn:'#1a171c',bt:'#f4f0e6'},{n:'墨黑',bg:'#17151b',fg:'#f4f0e6',ac:'#e8b93a',mo:'#e8b93a',btn:'#f4f0e6',bt:'#1a171c'},{n:'領結紅',bg:'#a11d2a',fg:'#fff6e8',ac:'#ffd66b',mo:'#ffd66b',btn:'#fff6e8',bt:'#7a1019'},{n:'眼睛黃',bg:'#e8ad1c',fg:'#1a171c',ac:'#7d1220',mo:'#5a2c00',btn:'#1a171c',bt:'#ffe9ae'},{n:'深海青',bg:'#174c53',fg:'#f3efe2',ac:'#f0c04a',mo:'#f0c04a',btn:'#f3efe2',bt:'#123c42'}];
const FB=',"PingFang TC","Noto Sans TC",sans-serif',FONTS=[{n:'粉圓',g:'Huninn',css:'Huninn'+FB},{n:'文楷',g:'LXGW+WenKai+TC',css:'"LXGW WenKai TC"'+FB},{n:'明體',g:'Noto+Serif+TC:wght@500',css:'"Noto Serif TC",serif'},{n:'手寫',g:'Iansui',css:'Iansui'+FB},{n:'招牌字',g:'WDXL+Lubrifont+TC',css:'"WDXL Lubrifont TC"'+FB}];
const LOOK={c:1,f:0};try{Object.assign(LOOK,JSON.parse(localStorage.getItem('rouy-look')||'{}'))}catch{}
const needFont=i=>{const id='gf'+i;if(i&&!document.getElementById(id)){const l=document.createElement('link');l.id=id;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+FONTS[i].g+'&display=swap';document.head.append(l)}};
function useLook(l){const q=COLORS[l.c]||COLORS[0],f=FONTS[l.f]||FONTS[0],s=document.documentElement.style;needFont(l.f);for(const[k,v]of[['bg',q.bg],['fg',q.fg],['ac',q.ac],['mo',q.mo],['btn',q.btn],['bt',q.bt],['ff',f.css]])s.setProperty('--t-'+k,v)}useLook(LOOK);
/* 開場點 ROUY 那幾個字，輸入密碼進後台 */
const PIN='1309';let pin='';const showPin=()=>{$('#dots').textContent='●'.repeat(pin.length)+'○'.repeat(4-pin.length)};
function askPin(){pin='';showPin();$('#pinm').textContent='';$('#pin').hidden=false}
function pinKey(k){if(k==='del')pin=pin.slice(0,-1);else if(pin.length<4)pin+=k;showPin();if(pin.length===4){if(pin===PIN){$('#pin').hidden=true;FONTS.forEach((_,i)=>needFont(i));admin.open()}else{$('#pinm').textContent='密碼不對，再試一次';pin='';setTimeout(showPin,350)}}}
$('#keys').replaceChildren(...['1','2','3','4','5','6','7','8','9','','0','del'].map(k=>{const b=document.createElement(k?'button':'i');if(k){b.textContent=k==='del'?'刪除':k;b.onclick=()=>pinKey(k)}return b}));$('#pinx').onclick=()=>$('#pin').hidden=true;
addEventListener('keydown',e=>{if($('#pin').hidden)return;if(/^\d$/.test(e.key))pinKey(e.key);else if(e.key==='Backspace')pinKey('del')});
const admin=makeAdmin({look:LOOK,COLORS,FONTS,async saveLook(l,pre){useLook(l);if(pre)return;if(!db)throw new Error('這裡連不到資料庫，請在 claude.ai 上打開');await db.doc('hang/look').set({c:l.c,f:l.f});Object.assign(LOOK,l);try{localStorage.setItem('rouy-look',JSON.stringify(l))}catch{}},works:WORKS,apply:rehang,auto(){layout(WORKS,null)},
 async save(p){if(!db)throw new Error('這裡連不到資料庫，請在 claude.ai 上打開');await db.doc('hang/plan').set({pos:p});PLAN=p;try{localStorage.setItem('rouy-plan',JSON.stringify(p))}catch{}}});
$('#admin .x').onclick=()=>{$('#admin').hidden=true;useLook(LOOK)};
(async()=>{const c=window.claude;if(!c?.use)return;phrase($('#lkp p'),$('#lkp p').textContent);db=await c.use('db').catch(()=>null);if(!db)return;db.doc('hang/plan').onSnapshot(s=>{const d=s.exists&&s.data();if(d?.pos&&mode!=='look'&&mode!=='home'&&$('#admin').hidden)usePlan(JSON.parse(JSON.stringify(d.pos)))},()=>{});db.doc('hang/look').onSnapshot(s=>{const d=s.exists&&s.data();if(d&&$('#admin').hidden){Object.assign(LOOK,{c:d.c|0,f:d.f|0});admin.setLook(LOOK);useLook(LOOK);try{localStorage.setItem('rouy-look',JSON.stringify(LOOK))}catch{}}},()=>{})})();
$('#list .x').onclick=()=>{$('#list').hidden=true};$('#bList').onclick=openList;$('#exit').onclick=()=>leave();
$('#bSnd').onclick=e=>{mute=!mute;if(mute)au.pause();else music();e.currentTarget.setAttribute('aria-pressed',mute);e.currentTarget.textContent=mute?'開聲':'靜音'};
const enter=quiet=>{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume?.();mute=quiet;$('#bSnd').setAttribute('aria-pressed',mute);$('#bSnd').textContent=mute?'開聲':'靜音';music();mode='enter';enT=0;room.sign.visible=true;$('#title').hidden=true;document.body.classList.add('play','look','intro')};$('#go').onclick=()=>enter(false);$('#goq').onclick=()=>enter(true);
function hello(){talk('你好，歡迎光臨。',null,()=>talk('我是「混亂」本亂，AKA 你的館長。',null,()=>talk('慢慢逛。想看哪一幅，就點那幅畫。',[['開始逛',()=>{if(mode!=='intro')return;hush();mode='walk';document.body.classList.remove('look','intro');trail.length=0;roam(1);hands.show()}]])))}
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(pr);R.setSize(w,h);cam.aspect=w/h;cam.fov=mode==='home'?(w<h?58:44):(w<h?68:50);cam.updateProjectionMatrix();const k=pr*.5;room.rt.setSize(w*k|0,h*k|0)}addEventListener('resize',()=>{size();draw()});
let last=performance.now(),slow=0,n=0;
function step(dt){if(lookW)lastW=lookW;updPlayer(dt);updBoss(dt);updWorld(dt);stepFalls(dt);if(started()&&mode!=='home'&&mode!=='draw'){acts.step(dt,P,mode==='look'?lookW:null,M);mirror.step(dt,P);tv.step(dt,P);if(!said.mir&&walking()&&sayT<=0&&Math.abs(P.z-mirror.z())<1.5&&P.x<0){said.mir=1;tell('鏡子裡的，是你，還是我？',5)}if(acts.glass.visible&&!(shot==='drink'&&dk>1.2)){B.hold.getWorldPosition(wp);acts.offerStep(wp.x,wp.y+.015,wp.z)}}paint.step(dt);draw2.tick(dt);if(C.st!=='wipe')rag.visible=false;goWipe(dt);updCam(dt);if(!mute&&auV<1&&!au.paused){auV=Math.min(1,auV+dt*.3);au.volume=auV}if(sayT>0&&(sayT-=dt)<=0)$('#say').classList.remove('on')}
function draw(){if(mode==='home')R.render(H0.S,cam);else{room.reflect(R,cam);mirror.render(R,P);R.render(S,cam)}}
size();step(.016);
/* 開場時把所有材質、貼圖先送進顯示卡 */
let warmed=false;function warm(){const back=[acts.warm(),paint.warm()],d=drops.visible,sv=room.sign.visible,ev=room.E.visible,cull=[];drops.visible=room.sign.visible=room.E.visible=true;S.traverse(o=>{if(o.isMesh&&o.frustumCulled){o.frustumCulled=false;cull.push(o)}});room.reflect(R,cam);mirror.force(true);mirror.render(R,P);mirror.force(false);R.render(S,cam);cull.forEach(o=>o.frustumCulled=true);back.forEach(f=>f());drops.visible=d;room.sign.visible=sv;room.E.visible=ev;warmed=true;draw()}
const upQ=new Set(WORKS);function upload(){for(const w of upQ)if(w.tex){R.initTexture(w.tex);upQ.delete(w);return}}
/* 家裡的房間也趁開場排隊蓋好 */
const homeQ=PLACES.map(p=>p.k);let ready=false;
function prep(){if(!warmed){warm();return}if(upQ.size)upload();if(homeQ.length&&mode==='title'){const h=getRoom(homeQ.shift());const a=R.shadowMap.needsUpdate;R.shadowMap.needsUpdate=true;R.compile(h.S,cam);R.shadowMap.needsUpdate=a}if(!ready&&(!homeQ.length||mode!=='title')){ready=true;$('#go').disabled=false;$('#go').textContent='有音樂進場';$('#goq').hidden=false}}
R.setAnimationLoop(now=>{const raw=(now-last)/1000;last=now;if(mode!=='title'&&++n>90&&raw<.5){slow=slow*.97+raw*.03;if(slow>.034&&pr>1){pr=Math.max(1,pr-.35);n=0;slow=0;size()}}step(Math.min(.05,raw));if($('#detail').hidden&&$('#tv').hidden)draw();if(frames++>1)prep()});let frames=0;
if(matchMedia('(pointer:fine)').matches)$('#hint').textContent='WASD 走路，滑鼠拖曳轉頭';
if(location.hash==='#test')window.G={P,C,Q,R,S,cam,step,draw,setBoss,WORKS,startLook,leave,goHome,goGallery,tap,bS,get END(){return END},room,inside,trail,admin,acts,mirror,tv,stepFalls,drop,milk,price,begin,askPin,pinKey,useLook,roam,hints,au,reg,routeTo,rehang,grab,throwAt,openDraw,draw2,paint,KT,usePlan,st:()=>[mode,shot,homeK,C.st,eyeO]};
