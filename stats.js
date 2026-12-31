/* 人次：今天、現在在線、總共。只在公開網址上算，數字存在 Google Apps Script（程式在 counter.gs） */
const API='https://script.google.com/macros/s/AKfycbwkrkOehnpUU9GQuTvsfsaG-lL1eIJYe18LfboSWuEzyYmdowVcJltIQNyKO-iGXhS3jQ/exec';
const $=s=>document.querySelector(s);
const live=()=>API&&!window.claude&&/^https?:$/.test(location.protocol);
const get=(s,k)=>{try{return s.getItem(k)}catch{return null}},put=(s,k,v)=>{try{s.setItem(k,v)}catch{}};
const id=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>(x%36).toString(36)).join('');
const call=(a,o)=>fetch(API+'?a='+a+(a==='stat'?'':'&id='+id)+'&t='+Date.now(),o).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const mine=()=>get(localStorage,'rouyMe')==='1';
let on=false,timer=0;
const beat=()=>{if(on&&!document.hidden)call('beat').catch(()=>{})};
const gone=()=>{if(on)call('bye',{keepalive:true}).catch(()=>{})};
/* 按下進場才算一次；同一個分頁半小時內重新整理不重複算；開過後台的手機不算 */
export function enter(){if(on||!live()||mine())return;on=true;timer=setInterval(beat,6e4);addEventListener('pagehide',gone);addEventListener('pageshow',e=>e.persisted&&beat());document.addEventListener('visibilitychange',()=>document.hidden?gone():beat());
  const last=+get(sessionStorage,'rouyHit')||0;if(Date.now()-last<18e5)return beat();put(sessionStorage,'rouyHit',Date.now());call('hit').catch(()=>{})}
export const markMine=()=>{if(window.claude)return;put(localStorage,'rouyMe','1');if(on){gone();on=false;clearInterval(timer)}};
let poll=0;
async function load(){const n=$('#stn');if(!API||window.claude){n.textContent=window.claude?'人次只算公開網址的，請在那邊的後台看':'還沒接上計數';return}
  try{const d=await call('stat');['today','online','total'].forEach((k,i)=>$('#st'+i).textContent=Number(d[k]).toLocaleString());n.textContent='每 20 秒自動更新，你這支手機不算在內'}catch{n.textContent='讀不到數字，檢查一下網路'}}
export function show(v){clearInterval(poll);if(v){load();poll=setInterval(()=>{if($('#admin').hidden)clearInterval(poll);else if(!document.hidden)load()},2e4)}}
