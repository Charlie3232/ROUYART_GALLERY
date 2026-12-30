/* 人次：今天、現在在線、總共。只在公開網址上算，資料放 Firebase Realtime Database */
const DB=''; // 例如 https://xxxx-default-rtdb.asia-southeast1.firebasedatabase.app
const $=s=>document.querySelector(s),BEAT=30e3,ALIVE=75e3;
const base=DB.replace(/\/+$/,''),live=()=>base&&!window.claude&&/^https?:$/.test(location.protocol);
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const req=(p,m,b,o)=>fetch(base+p+'.json',{method:m||'GET',body:b?JSON.stringify(b):undefined,...o}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
const get=(s,k)=>{try{return s.getItem(k)}catch{return null}},put=(s,k,v)=>{try{s.setItem(k,v)}catch{}};
const id=[...crypto.getRandomValues(new Uint8Array(10))].map(x=>(x%36).toString(36)).join('')+'0'.repeat(6);
const mine=()=>get(localStorage,'rouyMe')==='1',NOW={'.sv':'timestamp'},ADD={'.sv':{increment:1}};
let on=false,timer=0;
const beat=()=>{if(on&&!document.hidden)req('/on/'+id,'PUT',NOW).catch(()=>{})};
const gone=()=>{if(on)req('/on/'+id,'DELETE',null,{keepalive:true}).catch(()=>{})};
/* 按下進場才算一次；同一個分頁半小時內重新整理不重複算；開過後台的手機不算 */
export function enter(){if(on||!live()||mine())return;on=true;beat();timer=setInterval(beat,BEAT);addEventListener('pagehide',gone);addEventListener('pageshow',e=>e.persisted&&beat());document.addEventListener('visibilitychange',()=>document.hidden?gone():beat());
  const last=+get(sessionStorage,'rouyHit')||0;if(Date.now()-last<18e5)return;put(sessionStorage,'rouyHit',Date.now());req('/','PATCH',{['days/'+today()]:ADD,total:ADD}).catch(()=>{})}
export function stop(){if(on){gone();on=false;clearInterval(timer)}}
export const markMine=()=>{if(!window.claude){put(localStorage,'rouyMe','1');stop()}};
/* 後台的數字。用資料庫的時間判斷誰還在，不受手機時鐘影響 */
let poll=0;
async function load(){const n=$('#stn');if(!base||window.claude){n.textContent=window.claude?'人次只算公開網址的，請在那邊的後台看':'還沒接上計數資料庫';return}
  try{await req('/clock','PUT',NOW);const[a,t,o,c]=await Promise.all([req('/days/'+today()),req('/total'),req('/on'),req('/clock')]);const L=Object.entries(o||{});$('#st0').textContent=(a||0).toLocaleString();$('#st1').textContent=L.filter(q=>c-q[1]<ALIVE).length.toLocaleString();$('#st2').textContent=(t||0).toLocaleString();n.textContent='每 15 秒自動更新，你這支手機不算在內';
    for(const[k,v]of L)if(c-v>6e5)req('/on/'+k,'DELETE').catch(()=>{})}catch{n.textContent='讀不到數字，檢查一下網路'}}
export function show(v){clearInterval(poll);if(v){load();poll=setInterval(()=>{if($('#admin').hidden)clearInterval(poll);else if(!document.hidden)load()},15e3)}}
