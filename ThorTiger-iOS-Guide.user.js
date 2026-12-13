// ==UserScript==
// @name         雷神之虎｜iOS 入口提示
// @namespace    https://seth-tiger.github.io/ios-guide
// @version      1.0.0
// @description  僅提供雷神之錘 I、II 入口的畫面提示；不操作遊戲或讀取登入資料。
// @match        https://seth-tiger.github.io/rsg.html*
// @match        https://rggo5269.com/*
// @match        https://lobby.rsghub.io/*
// @grant        GM.getValue
// @grant        GM.setValue
// @inject-into  content
// @run-at       document-idle
// @downloadURL  https://seth-tiger.github.io/ThorTiger-iOS-Guide.user.js
// @updateURL    https://seth-tiger.github.io/ThorTiger-iOS-Guide.user.js
// ==/UserScript==
(async () => {
'use strict';
if(window.top!==window.self || document.getElementById('seth-tiger-assistant'))return;
// Thor II entry selection; first-game guide below is left unchanged.
const stGuideKey='st_entry_game_v1';
async function stChooseGuide(id){try{const value={id,expires:Date.now()+20*60*1000};if(typeof GM_setValue==='function')await GM_setValue(stGuideKey,value);else if(typeof GM!=='undefined'&&typeof GM.setValue==='function')await GM.setValue(stGuideKey,value)}catch(e){console.warn('[Thor Tiger] Entry selection storage unavailable',e)}}
async function stThor2Selected(){try{const v=typeof GM_getValue==='function'?await GM_getValue(stGuideKey,null):typeof GM!=='undefined'&&typeof GM.getValue==='function'?await GM.getValue(stGuideKey,null):null;return v?.id==='thor2'&&v.expires>Date.now()}catch{return false}}
if(location.hostname==='seth-tiger.github.io'){
 document.getElementById('rsgGame1')?.addEventListener('click',()=>stChooseGuide('thor1'),true);
 document.getElementById('rsgGame2')?.addEventListener('click',()=>stChooseGuide('thor2'),true);
 return;
}
const stRequestedGame=new URL(location.href).searchParams.get('st_game');
if(location.hostname==='rggo5269.com'&&['thor1','thor2'].includes(stRequestedGame))await stChooseGuide(stRequestedGame);
const stGameHost=['gameweb.rsgaming955.com','gameweb.rsgaming966.com','gameweb.rsgaming999.com'].includes(location.hostname);
const stGameDir=new URL(location.href).searchParams.get('dir');
if(stGameHost&&stGameDir==='PowerOfThor2'){
 // Do not mount the first-game tool on Thor II; consume the entry selection.
 stChooseGuide('thor1');
 return;
}
// Preserve the original SlotGame5 mounting behavior on all three known RSG hosts. Thor II is excluded above.

function highlight(target){
 if(!document.getElementById('seth-tiger-guide-style')){
 const style=document.createElement('style');style.id='seth-tiger-guide-style';style.textContent='.seth-tiger-highlight{outline:4px solid #ffdf36!important;outline-offset:3px!important;box-shadow:0 0 12px 3px #ffdf36aa!important;animation:sethTigerGlow 2s ease-in-out infinite!important}@keyframes sethTigerGlow{50%{box-shadow:0 0 22px 6px #ffdf3677}}@media(prefers-reduced-motion:reduce){.seth-tiger-highlight{animation:none!important}}';document.head.append(style);}
 target.classList.add('seth-tiger-highlight');
}
function guide(note,target){
 note.style.cssText='position:fixed;bottom:calc(16px + env(safe-area-inset-bottom,0px));left:12px;right:12px;max-width:460px;margin:auto;background:#302807;color:#fff4bb;border:2px solid #ffdf36;border-radius:12px;padding:14px;font:bold 15px system-ui;z-index:2147483647;box-shadow:0 0 15px #ffdf3655;pointer-events:none';
 const arrow=document.createElement('div');arrow.textContent='▼';arrow.setAttribute('aria-hidden','true');arrow.style.cssText='position:fixed;color:#ffdf36;font:bold 24px system-ui;text-shadow:0 0 8px #e9a500;z-index:2147483646;pointer-events:none';
 const position=()=>{if(!target.isConnected||!note.isConnected){arrow.remove();window.removeEventListener('scroll',position,true);window.removeEventListener('resize',position);return}const b=target.getBoundingClientRect();arrow.style.left=(b.left+b.width/2-12)+'px';arrow.style.top=Math.max(0,b.top-29)+'px';arrow.hidden=b.bottom<0||b.top>innerHeight||b.right<0||b.left>innerWidth};
 document.body.append(arrow);window.addEventListener('scroll',position,true);window.addEventListener('resize',position);position();
}
if(location.hostname==='rggo5269.com'){
 let target=null,step=0,scheduled=false,active=true,label=null,close=null;
 const style=document.createElement('style');style.textContent='.st-member-focus{outline:4px solid #00f5ff!important;outline-offset:2px!important;box-shadow:0 0 16px 4px #00eaff!important;border-radius:6px}';document.head.append(style);
 const visible=e=>{const b=e.getBoundingClientRect();if(b.width<2||b.height<2||b.bottom<=0||b.top>=innerHeight||b.right<=0||b.left>=innerWidth)return false;for(let a=e;a&&a!==document.documentElement;a=a.parentElement){const s=getComputedStyle(a);if(s.visibility==='hidden'||s.display==='none'||Number(s.opacity)<.05)return false;const r=a.getBoundingClientRect();if(/hidden|clip|scroll|auto/.test(s.overflowY)&&(b.top>=r.bottom||b.bottom<=r.top))return false}const x=Math.max(0,Math.min(innerWidth-1,b.left+b.width/2)),y=Math.max(0,Math.min(innerHeight-1,b.top+b.height/2));const hit=document.elementFromPoint(x,y);return !!hit&&(e.contains(hit)||hit.contains(e))};
 const norm=s=>(s||'').replace(/\s+/g,'').trim();
 function position(){if(!target||!label)return;const b=target.getBoundingClientRect();label.hidden=!visible(target);const w=label.offsetWidth||220;const left=Math.max(4,Math.min(innerWidth-w-4,b.left+b.width/2-w/2))+'px',top=(step===1?b.bottom+8:Math.max(4,b.top-45))+'px';if(label.style.left!==left)label.style.left=left;if(label.style.top!==top)label.style.top=top}
 function reset(){target?.classList.remove('st-member-focus');target=null;step=0;label?.remove();close?.remove();label=null;close=null}
 function dismiss(){active=false;reset();observer.disconnect();window.removeEventListener('scroll',position,true);window.removeEventListener('resize',position)}
 function locate(){if(!active)return;if(/\/entry\/login(?:\/|$)/.test(location.pathname)||[...document.querySelectorAll('input[type=password]')].some(visible)){reset();return}
 const all=[...document.querySelectorAll('a,button,li,div,span,p,img')];
 const provider=all.filter(e=>visible(e)&&/^RSG電子$/i.test(norm(e.tagName==='IMG'?e.alt:e.textContent))&&e.getBoundingClientRect().top>=65&&e.getBoundingClientRect().top<innerHeight*.65).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top||a.getBoundingClientRect().width-b.getBoundingClientRect().width)[0];
 const nav=all.filter(e=>visible(e)&&norm(e.textContent)==='電子'&&e.getBoundingClientRect().top<120).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top||a.getBoundingClientRect().width-b.getBoundingClientRect().width)[0];
 let next=provider||nav;const n=provider?2:1;if(!next){reset();return}
 if(provider){const base=provider.getBoundingClientRect();const mobile=innerWidth<768;const maxWidth=mobile?innerWidth*.55:Math.min(350,innerWidth*.35);let best=provider;for(let a=provider.parentElement,depth=0;a&&a!==document.body&&depth<7;a=a.parentElement,depth++){const b=a.getBoundingClientRect();if(b.width>maxWidth||b.height>(mobile?innerWidth*.65:240))break;if(!visible(a))continue;if(b.width>=base.width*.95&&b.height>=base.height&&b.height>=b.width*.55&&b.height<=b.width*1.6){const names=norm(a.textContent);if(!/(富遊真人|富遊彩票|富遊電子|QT電子|BNG電子)/i.test(names))best=a}}next=best;const wrap=provider.closest('a,button,li,[role=button]');if(best===provider&&wrap&&visible(wrap)&&wrap.getBoundingClientRect().width<=maxWidth)next=wrap}
 else {const wrap=nav.closest('a,button,li,[role=button]');if(wrap&&visible(wrap)&&wrap.getBoundingClientRect().width<200)next=wrap}
 if(next!==target){target?.classList.remove('st-member-focus');target=next;target.classList.add('st-member-focus')}
 if(!label){label=document.createElement('div');label.style.cssText='position:fixed;z-index:2147483646;background:#06354b;color:#bfffff;border:2px solid #00f5ff;border-radius:9px;padding:8px 12px;font:bold 16px system-ui;box-shadow:0 0 15px #00d5ff88;pointer-events:none;white-space:nowrap';document.body.append(label);close=document.createElement('button');close.type='button';close.textContent='取消提示';close.style.cssText='position:fixed;bottom:16px;right:12px;z-index:2147483647;background:#10233e;color:#e0efff;border:1px solid #80c5ff;border-radius:8px;padding:8px 12px;font:13px system-ui';close.onclick=dismiss;document.body.append(close)}
 if(step!==n){step=n;label.textContent=n===1?'▲ 步驟 1：電子':'▼ 步驟 2：RSG電子'}position()}
 const schedule=()=>{if(!active||scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;locate()})};
 const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-expanded','hidden','style']});window.addEventListener('resize',schedule);window.addEventListener('scroll',position,true);document.addEventListener('pointerover',schedule,true);document.addEventListener('click',schedule,true);locate();window.addEventListener('pagehide',dismiss,{once:true});return;
}
// Independent Thor II guide. It runs only for the second-game selection.
if(location.hostname==='lobby.rsghub.io'&&await stThor2Selected()){
 const style=document.createElement('style');style.textContent='.st-thor2-focus{outline:3px solid #00f5ff!important;outline-offset:3px!important;box-shadow:0 0 14px #00eaff!important;border-radius:6px}';document.head.append(style);
 const label=document.createElement('div'),close=document.createElement('button');
 label.style.cssText='position:fixed;z-index:2147483646;background:#06354b;color:#bfffff;border:2px solid #00f5ff;border-radius:9px;padding:8px 12px;font:bold 15px system-ui;pointer-events:none;max-width:calc(100vw - 12px);overflow-wrap:anywhere';
 close.type='button';close.textContent='取消提示';close.style.cssText='position:fixed;bottom:12px;right:12px;z-index:2147483647;background:#10233e;color:#e0efff;border:1px solid #80c5ff;border-radius:8px;padding:8px 12px';document.body.append(label,close);
 let target=null,active=true,scheduled=false,step=0;
 const norm=v=>(v||'').normalize('NFKC').replace(/[\s：:・·＿_—–-]/g,'').trim().toLowerCase();
 const isThor2=v=>/^(?:雷神之[錘鎚锤](?:ii|2|二)?雷霆風暴|雷神之[錘鎚锤](?:ii|2|二)|雷霆風暴)$/.test(norm(v));
 const visible=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&e.getClientRects().length>0};
 function position(){if(!target||!target.isConnected){label.hidden=false;label.style.left='8px';label.style.top='8px';return}const b=target.getBoundingClientRect();label.hidden=b.bottom<0||b.top>innerHeight;label.style.left=Math.max(4,Math.min(innerWidth-label.offsetWidth-4,b.left))+'px';label.style.top=Math.max(4,b.top-label.offsetHeight-6)+'px'}
 function locate(){if(!active)return;
 const all=[...document.querySelectorAll('button,a,[role=button],div,span,p,img')].filter(e=>e!==label&&e!==close&&visible(e));
 const hot=all.filter(e=>norm(e.textContent)==='熱門'&&e.tagName!=='IMG').sort((a,b)=>a.getBoundingClientRect().width-b.getBoundingClientRect().width)[0];
 const thor=all.find(e=>isThor2(e.getAttribute('aria-label'))||isThor2(e.getAttribute('title'))||(e.tagName==='IMG'&&(isThor2(e.alt)||/(?:^|\/)game-129(?:[_./-]|$)/i.test(e.getAttribute('src')||'')))||(e.tagName!=='IMG'&&isThor2(e.textContent)));
 let next=hot?.closest('button,a,[role=button]')||hot||null,n=3;
 if(thor){n=4;next=thor;for(let a=thor.parentElement,i=0;a&&i<5;a=a.parentElement,i++){const b=a.getBoundingClientRect();if(b.width>Math.min(400,innerWidth*.85)||b.height>450)break;if(a.querySelector('img')&&b.width>70&&b.height>70){next=a;break}}}
 if(next!==target){target?.classList.remove('st-thor2-focus');target=next;target?.classList.add('st-thor2-focus');if(n===4)target?.scrollIntoView({block:'center',behavior:'auto'})}
 step=n;const msg=n===4?'▼ 步驟 4：雷神之錘 II：雷霆風暴':next?'▼ 步驟 3：熱門':'請尋找雷神之錘 II：雷霆風暴（25000X）';if(label.textContent!==msg)label.textContent=msg;position();
 }
 const schedule=()=>{if(!active||scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;locate()})};
 const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-selected','alt','src','title','aria-label']});
 function clear(){active=false;observer.disconnect();target?.classList.remove('st-thor2-focus');label.remove();close.remove();window.removeEventListener('scroll',position,true);window.removeEventListener('resize',schedule)}
 close.onclick=()=>{stChooseGuide('thor1');clear()};window.addEventListener('scroll',position,true);window.addEventListener('resize',schedule);window.addEventListener('pagehide',clear,{once:true});locate();return;
}
if(location.hostname==='lobby.rsghub.io'){
const style=document.createElement('style');style.textContent='.st-rsg-focus{outline:3px solid #00f5ff!important;outline-offset:3px!important;box-shadow:0 0 14px #00eaff!important}';document.head.append(style);
const label=document.createElement('div'),close=document.createElement('button');label.style.cssText='position:fixed;z-index:2147483646;background:#06354b;color:#bfffff;border:2px solid #00f5ff;border-radius:9px;padding:8px 12px;font:bold 15px system-ui;pointer-events:none;white-space:nowrap';close.textContent='取消提示';close.style.cssText='position:fixed;bottom:12px;right:12px;z-index:2147483647;background:#10233e;color:#e0efff;border:1px solid #80c5ff;border-radius:8px;padding:8px 12px';document.body.append(label,close);
let target=null,active=true,scheduled=false,selected=false;
const norm=v=>(v||'').replace(/\s+/g,'').trim();
const visible=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&e.getClientRects().length>0};
function position(){if(!target||!target.isConnected){label.hidden=true;return}const b=target.getBoundingClientRect();label.hidden=b.bottom<0||b.top>innerHeight;label.style.left=Math.max(4,Math.min(innerWidth-label.offsetWidth-4,b.left))+'px';label.style.top=Math.max(4,b.top-42)+'px'}
function locate(){if(!active)return;const all=[...document.querySelectorAll('button,a,[role=button],div,span,p,img')].filter(e=>e!==label&&e!==close&&visible(e));const hot=all.filter(e=>norm(e.textContent)==='熱門'&&e.tagName!=='IMG').sort((a,b)=>a.getBoundingClientRect().width-b.getBoundingClientRect().width)[0];const hotWrap=hot?.closest('button,a,[role=button]')||hot;const thor=all.find(e=>norm(e.tagName==='IMG'?e.alt:e.textContent)==='雷神之錘');let next=hotWrap,step=3;if(thor){step=4;next=thor;for(let a=thor.parentElement,i=0;a&&i<5;a=a.parentElement,i++){const b=a.getBoundingClientRect();if(b.width>Math.min(400,innerWidth*.85)||b.height>450)break;if(a.querySelector('img')&&b.width>70&&b.height>70){next=a;break}}}if(!next){label.hidden=true;target?.classList.remove('st-rsg-focus');target=null;return}if(next!==target){target?.classList.remove('st-rsg-focus');target=next;target.classList.add('st-rsg-focus');if(step===4)target.scrollIntoView({block:'center',behavior:'auto'})}const message=step===3?'▼ 步驟 3：熱門':'▼ 步驟 4：雷神之錘';if(label.textContent!==message)label.textContent=message;position()}
const schedule=()=>{if(!active||scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;locate()})};const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','aria-selected','alt']});function clear(){active=false;observer.disconnect();target?.classList.remove('st-rsg-focus');label.remove();close.remove();window.removeEventListener('scroll',position,true);window.removeEventListener('resize',schedule)}close.onclick=clear;window.addEventListener('scroll',position,true);window.addEventListener('resize',schedule);window.addEventListener('pagehide',clear,{once:true});locate();return;
}

})();
