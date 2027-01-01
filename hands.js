/* 第一次進場：兩隻透明的手示範操作。走過路左手消失，轉過頭右手消失，學會了就不再出現 */
const KEY='rouyHands',K=.92,OUT='M-70 260 L-70 158 C-62 116 -32 96 -8 72 C4 40 10 14 20 -8 C32 -42 92 -42 100 -4 C104 26 95 58 86 86 C80 122 72 176 42 260 Z';
const svg=`<svg viewBox="-70 -60 200 320" width="${200*K}" height="${320*K}" aria-hidden="true"><path d="${OUT}" fill="#fff" fill-opacity=".34" stroke="#fff" stroke-width="2.6" stroke-linejoin="round"/><path d="M39 6 C38 -24 82 -24 82 4 C82 14 79 22 76 29 M28 52 q17 9 37 5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".85"/></svg>`;
const AR={l:'<svg viewBox="0 0 24 48" width="24" height="48"><path d="M12 44V6M3 15l9-10 9 10"/></svg>',r:'<svg viewBox="0 0 96 24" width="96" height="24"><path d="M6 12h84M16 3L6 12l10 9M80 3l10 9-10 9"/></svg>'};
export function makeHands(){
  let seen=false;try{seen=localStorage.getItem(KEY)==='1'}catch{}
  const pad=document.querySelector('#pad');let el=null,walk=0,turn=0;const on={l:false,r:false};
  const end=k=>{if(!on[k])return;on[k]=false;el.querySelector('.'+k).classList.add('off');if(k==='l')pad.classList.remove('teach');if(!on.l&&!on.r){try{localStorage.setItem(KEY,'1')}catch{}setTimeout(()=>{el?.remove();el=null},700)}};
  return{
    show(){if(seen||el||!matchMedia('(pointer:coarse)').matches)return;seen=true;on.l=on.r=true;
      el=document.createElement('div');el.id='hands';el.innerHTML=`<div class="l"><div class="a">${AR.l}</div><div class="h">${svg}</div><p>左手拖曳走路</p></div><div class="r"><div class="a">${AR.r}</div><div class="h"><div class="m">${svg}</div></div><p>右手滑動轉頭</p></div>`;
      const q=pad.getBoundingClientRect(),cy=innerHeight-(q.top+q.height/2);el.style.setProperty('--x',q.left+q.width/2-130*K+'px');el.style.setProperty('--b',cy+60*K-320*K+'px');el.style.setProperty('--c',cy+'px');el.style.setProperty('--m',q.left+q.width/2+'px');
      document.querySelector('#say').before(el);pad.classList.add('teach');requestAnimationFrame(()=>requestAnimationFrame(()=>el?.classList.add('in')))},
    walked(dt){if(on.l){pad.classList.remove('teach');if((walk+=dt)>.7)end('l')}},
    turned(px){if(on.r&&(turn+=px)>70)end('r')}}}
