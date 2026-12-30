// 從 IG、LINE、FB 等 App 裡點開時，提示改用手機瀏覽器。一般瀏覽器不會顯示。
// 網址加 ?hint=1 可以強制預覽。
(()=>{
const ua=navigator.userAgent,q=new URLSearchParams(location.search);
const clean=()=>{const u=new URL(location.href);u.searchParams.delete('openExternalBrowser');u.searchParams.delete('hint');return u};
const app=/Instagram|FBAN|FBAV|FB_IAB|\bLine\/|Barcelona|Threads|MicroMessenger|BytedanceWebview|musical_ly|TikTok/i.test(ua)||(/Android/.test(ua)&&/; wv\)/.test(ua));
if(!app){if(q.has('openExternalBrowser'))history.replaceState(null,'',clean());if(!q.has('hint'))return}
const css=document.createElement('style');
css.textContent=`#ia{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(14,12,17,.55);padding:130px 20px 20px}
#iac{width:min(320px,100%);background:#1a171c;color:#f4f0e6;border:1px solid rgba(244,240,230,.2);border-radius:18px;padding:22px 20px;text-align:center}
#iac b{display:block;font-weight:400;font-size:20px;line-height:1.5}#iac p{margin:8px 0 0;font-size:16px;line-height:1.5}#iac span{display:inline-block}
#iac button,#iac a{display:flex;align-items:center;justify-content:center;width:100%;min-height:50px;margin-top:14px;border-radius:12px;background:#f4f0e6;color:#1a171c;font-size:18px;text-decoration:none}
#iac #ian{margin-top:6px;background:none;color:#f4f0e6;font-size:16px;min-height:44px}
#iab{position:fixed;top:12px;right:10px;z-index:51;background:#e8b93a;color:#1a171c;padding:9px 15px;border-radius:14px;font-size:16px;line-height:1.45;pointer-events:none}
#iab::before{content:"";position:absolute;right:14px;top:-9px;border:10px solid transparent;border-top:0;border-bottom-color:#e8b93a}
@media (prefers-reduced-motion:no-preference){#iab{animation:iab 1.4s ease-in-out infinite alternate}@keyframes iab{to{translate:0 5px}}}`;
document.head.append(css);
document.body.insertAdjacentHTML('beforeend',`<div id="ia"><div id="iac" role="dialog" aria-modal="true" aria-label="用瀏覽器開啟"><b>用瀏覽器開啟<br>逛起來更順</b><p id="iap" role="status" hidden></p><button id="iao">用瀏覽器開啟</button><button id="ian">沒關係，直接逛</button></div></div><div id="iab">也可以點 ⋯<br>選「在瀏覽器開啟」</div>`);
const $=i=>document.getElementById(i);
const stuck=()=>{if(document.hidden||!$('ia'))return;$('iap').hidden=false;$('iap').innerHTML='<span>這裡沒辦法自動跳過去。</span><br><span>請點 ⋯，</span><span>選「在瀏覽器開啟」。</span>';$('iao').hidden=true};
$('iao').onclick=()=>{
 const u=clean(),rest=u.host+u.pathname+u.search,ios=/iPhone|iPad|iPod/.test(ua),v=+(ua.match(/OS (\d+)_/)||[])[1]||0;
 if(/\bLine\//.test(ua)){u.searchParams.set('openExternalBrowser','1');location.href=u.href}
 else if(/Android/.test(ua))location.href='intent://'+rest+'#Intent;scheme=https;action=android.intent.action.VIEW;end';
 else if(ios&&v>=17)location.href='x-safari-https://'+rest;
 else{stuck();return}
 setTimeout(stuck,1800)};
if(app&&q.has('openExternalBrowser'))stuck();
$('ian').onclick=()=>{$('ia').remove();$('iab').remove()};
})();
