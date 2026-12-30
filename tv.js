/* 第一幅畫右邊的電視：畫家和系列介紹，一張一張換。點電視看全文 */
import {T,mesh} from './parts.js';
import {HW} from './room.js';
export const PHOTO='art/artist.webp'; // 畫家照片
const W=1.5,H=.844,CW=1280,CH=720;
/* 兩張輪播。h＝標題，l＝內文，空字串＝空半行 */
const CARDS=[{h:'我是 ROUY Art',l:['創造生命的壓克力藝術家，','同時也是科技業工程師。','','白天用邏輯和流程解決問題，','下班後，畫那些','怎麼整理都整理不掉的東西。'],ph:1},{h:'混亂，是這個液態時代的症候群。',l:['我把它畫出來，','讓看不見的情緒，','成為可以被看見、被解決的課題。']}];
export function makeTV(S){
  const g=new T.Group(),blk=new T.MeshStandardMaterial({color:'#0c0b0f',roughness:.35,metalness:.3});g.add(mesh(new T.BoxGeometry(W+.026,H+.046,.03),blk,[0,-.01,0]),mesh(new T.BoxGeometry(W*.62,H*.6,.03),blk,[0,-.03,-.026]));
  // 細節：一圈細金屬邊、下緣待機燈、螢幕上一道很淡的反光
  const mtl=new T.MeshStandardMaterial({color:'#8d8a86',metalness:.8,roughness:.32}),fw=W+.034,fh=H+.054;for(const[w,h,x,y]of[[fw,.005,0,fh/2-.01],[fw,.005,0,-fh/2-.01],[.005,fh,fw/2,-.01],[.005,fh,-fw/2,-.01]])g.add(mesh(new T.BoxGeometry(w,h,.034),mtl,[x,y,0]));
  g.add(mesh(new T.CircleGeometry(.0045,14),new T.MeshBasicMaterial({color:'#ff3b30'}),[W/2-.03,-H/2-.0185,.0158]));
  const sc=document.createElement('canvas');sc.width=256;sc.height=144;{const k=sc.getContext('2d'),e=k.createLinearGradient(40,0,190,144);e.addColorStop(0,'rgba(255,255,255,.10)');e.addColorStop(.42,'rgba(255,255,255,.035)');e.addColorStop(.43,'rgba(255,255,255,0)');k.fillStyle=e;k.fillRect(0,0,256,144)}const st=new T.CanvasTexture(sc);st.colorSpace=T.SRGBColorSpace;const sheen=mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false}),[0,0,.018]);sheen.renderOrder=4;g.add(sheen);
  const c=document.createElement('canvas');c.width=CW;c.height=CH;const q=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
  const scr=mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:tex}),[0,0,.0165]);scr.userData.kind='tv';g.add(scr);g.position.set(HW-.045,1.88,1.42);g.rotation.y=-Math.PI/2;S.add(g);
  const font='Huninn,"PingFang TC","Noto Sans TC",sans-serif';let ph=null,t=0,i=0,last=-1;
  function card(i,a){const d=CARDS[i];q.globalAlpha=a;q.fillStyle='#070a09';q.fillRect(0,0,CW,CH);let x=CW/2,z=72,b=52,g1=1.65;q.textAlign='center';q.textBaseline='middle';
    if(d.ph){x=84;q.textAlign='left';z=64;b=41;if(ph){const h=CH-120,w=h*ph.width/ph.height;q.drawImage(ph,CW-84-w,60,w,h)}}
    const hs=d.l.map(s=>s?b*g1:b*.75),tot=z*1.75+hs.reduce((m,v)=>m+v,0);let y=(CH-tot)/2+z*.6;q.fillStyle='#f4f0e6';q.font=z+'px '+font;q.fillText(d.h,x,y);y+=z*1.05+b*.5;q.fillStyle='#c4c0b8';q.font=b+'px '+font;d.l.forEach((s,j)=>{if(s)q.fillText(s,x,y);y+=hs[j]});q.globalAlpha=1}
  const draw=()=>{card(i,1);tex.needsUpdate=true};draw();document.fonts?.load('40px Huninn','畫家').then(()=>draw()).catch(()=>{});if(PHOTO){const m=new Image;m.src=PHOTO;m.decode().then(()=>{ph=m;draw()}).catch(()=>{})}
  return{g,scr,step(dt,P){if(Math.hypot(P.x-g.position.x,P.z-g.position.z)>13)return;t+=dt;if(t>8){t-=8;i=(i+1)%CARDS.length;last=-1}const f=Math.min(1,t/.9);if(f<1||last<1){if(f<1)card((i+CARDS.length-1)%CARDS.length,1);card(i,f);tex.needsUpdate=true;last=f}}}}
