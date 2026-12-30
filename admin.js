/* 後台：平面圖上直接拖畫的位置。儲存後大家打開都是新的位置 */
import {show,markMine} from './stats.js';
import {WALL,Z0,HW,LX,LZ,WX,DOOR,BLACK,L,slotsOf} from './room.js';
const $=s=>document.querySelector(s),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function makeAdmin({works,apply,save,auto,look,saveLook,COLORS,FONTS}){
  const box=$('#plan'),PAD=1.2,EX=.6;let sc=10,back=0,sel=null,dirty=false,slots=[];
  const x2=x=>(x+WX+PAD)*sc,z2=z=>(z-back)*sc;
  const spot=a=>{const q=WALL[a.w];return q.x!==undefined?[q.x+q.n[0]*1.45,a.t]:[a.t,q.z+q.n[1]*1.45]},same=(a,b)=>a.w===b.w&&Math.abs(a.t-b.t)<1.2,at=q=>works.find(w=>same(w.at,q));
  function draw(){slots=slotsOf(works);const r=box.parentElement.getBoundingClientRect(),deep=Math.min(...slots.filter(q=>q.w[0]==='a').map(q=>q.t));back=Math.min(Z0-L,deep-2.4)-EX;const mw=(WX+PAD)*2,mh=LZ-back+PAD;sc=Math.max(11.5,Math.min(r.width/mw,Math.max(r.height/mh,14)));box.style.width=mw*sc+'px';box.style.height=mh*sc+'px';
    const N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),rect=(x,z,w,h,f,o='')=>`<rect x="${x2(x)}" y="${z2(z)}" width="${w*sc}" height="${h*sc}" fill="${f}" ${o}/>`,tx=(x,z,t,k=14,f='#6d655e')=>`<text x="${x2(x)}" y="${z2(z)}" font-size="${k}" fill="${f}" text-anchor="middle">${t}</text>`,ln='stroke="#1b1a20" stroke-width="3"',top=back+EX;s.setAttribute('width','100%');s.setAttribute('height','100%');
    s.innerHTML=`<defs><linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15141b"/><stop offset="${BLACK-.05}" stop-color="#15141b"/><stop offset="${BLACK+.05}" stop-color="#f4f0e6"/></linearGradient></defs>`+rect(-HW,top,HW*2,Z0-top,'url(#bk)',ln)+rect(-LX,Z0,LX*2,LZ-Z0,'#f4f0e6',ln)+rect(-WX,Z0,WX-LX-.24,LZ-Z0,'#f4f0e6',ln)+rect(LX+.24,Z0,WX-LX-.24,LZ-Z0,'#f4f0e6',ln)+rect(-HW+.1,Z0-.3,HW*2-.2,.6,'#f4f0e6')+rect(-LX-.5,DOOR[0],.8,DOOR[1]-DOOR[0],'#f4f0e6')+rect(LX-.2,DOOR[0],.8,DOOR[1]-DOOR[0],'#f4f0e6')
      +tx(0,top+1.1,'眼睛',12,'#e8b93a')+tx(0,Z0-.2,'ROOM 1',13)+tx(0,7.4,'大廳')+tx(0,LZ-.5,'門口',13)+tx(-7.9,7.3,'ROOM 2',13)+tx(9.4,7.3,'ROOM 3',13);
    box.replaceChildren(s,...slots.map(cell),...works.map(card))}
  const S=()=>Math.max(30,2.75*sc);
  function cell(q,i){const e=document.createElement('button'),[x,z]=spot(q);e.className='cell';e.style.cssText=`left:${x2(x)}px;top:${z2(z)}px;width:${S()}px;height:${S()}px`;e.setAttribute('aria-label','格子 '+(i+1));e.onclick=()=>{if(sel)move(sel,q)};q.el=e;return e}
  /* 搬到格子：有畫就對調，空的就直接過去 */
  function move(w,q){const o=at(q),a={...w.at};if(o===w){sel=null;draw();return}w.at={w:q.w,t:q.t};if(o)o.at=a;sel=null;dirty=true;note(o?`${w.t} 和 ${o.t} 對調了，還沒儲存`:`${w.t} 搬過去了，還沒儲存`);apply();draw()}
  function card(w){const el=document.createElement('button'),i=new Image,q=slots.find(q=>same(q,w.at)),[x,z]=spot(q||w.at);el.className='pc';el.setAttribute('aria-label',w.t);i.src='art/'+w.k+'.webp';i.alt='';i.draggable=false;const k=S()-8;i.style.width=k*(w.gw>w.gh?1:w.gw/w.gh)+'px';el.append(i);if(sel===w)el.classList.add('on');el.style.left=x2(x)+'px';el.style.top=z2(z)+'px';let d=null,hot=null;
    el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);d={x:e.clientX,y:e.clientY,m:0}};
    el.onpointermove=e=>{if(!d)return;d.m=Math.max(d.m,Math.hypot(e.clientX-d.x,e.clientY-d.y));if(d.m<6)return;const r=box.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;el.classList.add('drag');el.style.left=X+'px';el.style.top=Y+'px';let b=1e9,h=null;for(const q of slots){const[a,c]=spot(q),k=Math.hypot(x2(a)-X,z2(c)-Y);if(k<b){b=k;h=q}}if(b>S()*1.3)h=null;if(h!==hot){hot?.el.classList.remove('hot');h?.el.classList.add('hot');hot=h}};
    el.onpointerup=el.onpointercancel=e=>{if(!d)return;const o=d;d=null;if(o.m<6)tapCard(w);else if(hot&&e.type==='pointerup')move(w,hot);else draw()};
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tapCard(w)}};return el}
  function tapCard(w){if(sel&&sel!==w)return move(sel,slots.find(q=>same(q,w.at))||w.at);sel=sel===w?null:w;if(sel){info(w);note('再點另一幅就對調，點空格就搬過去')}draw()}
  const note=t=>$('#anote').textContent=t,info=w=>$('#asel').textContent=w.t+'，'+w.s;
  $('#asave').onclick=async()=>{note('儲存中');try{await save(Object.fromEntries(works.map(w=>[w.k,{w:w.at.w,t:Math.round(w.at.t*100)/100}])));dirty=false;note('存好了，大家打開都是這個位置')}catch(e){note('沒有存成功：'+(e?.message||'請再試一次'))}};
  $('#aauto').onclick=()=>{auto();dirty=true;note('還沒儲存');apply();draw()};addEventListener('resize',()=>{if(!$('#admin').hidden)draw()});
  /* 對話框的顏色和字體 */
  const lk={...look};const drawLook=()=>{$('#lkc').replaceChildren(...COLORS.map((q,i)=>opt(q.n,lk.c===i,()=>lk.c=i,b=>{b.style.background=q.bg;b.style.color=q.fg})));$('#lkf').replaceChildren(...FONTS.map((q,i)=>opt(q.n,lk.f===i,()=>lk.f=i,b=>b.style.fontFamily=q.css)));saveLook(lk,true)};
  const opt=(n,on,set,st)=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',on);st(b);b.onclick=()=>{set();drawLook()};return b};
  $('#lks').onclick=async()=>{$('#lkn').textContent='儲存中';try{await saveLook(lk);$('#lkn').textContent='存好了'}catch(e){$('#lkn').textContent='沒有存成功：'+(e?.message||'請再試一次')}};
  const tab=k=>{for(const q of['pos','look','stat']){$('#t-'+q).setAttribute('aria-pressed',q===k);$('#p-'+q).hidden=q!==k}show(k==='stat');if(k==='pos')draw();else if(k==='look')drawLook()};$('#t-pos').onclick=()=>tab('pos');$('#t-look').onclick=()=>tab('look');$('#t-stat').onclick=()=>tab('stat');
  return{setLook(v){Object.assign(lk,v)},open(){markMine();tab('pos');$('#admin').hidden=false;note(dirty?'還沒儲存':'拖到另一幅上面就對調，拖到空格就搬過去');draw();const p=box.parentElement;p.scrollTop=p.scrollHeight;p.scrollLeft=(p.scrollWidth-p.clientWidth)/2}}}
