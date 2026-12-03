// ==UserScript==
// @name         賽特之虎 RG 助手（測試版）
// @namespace    https://seth-tiger.github.io/
// @version      0.9.0
// @description  本機遊戲紀錄與自訂限額提醒；不讀取登入資料
// @match        https://casino.rgslotgame.com/*
// @match        https://rgslotgame.com/*
// @match        https://rggo5269.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(() => {
'use strict';
if(window.top!==window.self || document.getElementById('seth-tiger-assistant'))return;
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
 const provider=all.filter(e=>visible(e)&&/^(?:RG)?富遊電子$/.test(norm(e.tagName==='IMG'?e.alt:e.textContent))&&e.getBoundingClientRect().top>=65&&e.getBoundingClientRect().top<innerHeight*.65).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top||a.getBoundingClientRect().width-b.getBoundingClientRect().width)[0];
 const nav=all.filter(e=>visible(e)&&norm(e.textContent)==='電子'&&e.getBoundingClientRect().top<120).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top||a.getBoundingClientRect().width-b.getBoundingClientRect().width)[0];
 let next=provider||nav;const n=provider?2:1;if(!next){reset();return}
 if(provider){const base=provider.getBoundingClientRect();const mobile=innerWidth<768;const maxWidth=mobile?innerWidth*.55:Math.min(350,innerWidth*.35);let best=provider;for(let a=provider.parentElement,depth=0;a&&a!==document.body&&depth<7;a=a.parentElement,depth++){const b=a.getBoundingClientRect();if(b.width>maxWidth||b.height>(mobile?innerWidth*.65:240))break;if(!visible(a))continue;if(b.width>=base.width*.95&&b.height>=base.height&&b.height>=b.width*.55&&b.height<=b.width*1.6){const names=norm(a.textContent);if(!/(富遊真人|富遊彩票|RSG電子|QT電子|BNG電子)/i.test(names))best=a}}next=best;const wrap=provider.closest('a,button,li,[role=button]');if(best===provider&&wrap&&visible(wrap)&&wrap.getBoundingClientRect().width<=maxWidth)next=wrap}
 else {const wrap=nav.closest('a,button,li,[role=button]');if(wrap&&visible(wrap)&&wrap.getBoundingClientRect().width<200)next=wrap}
 if(next!==target){target?.classList.remove('st-member-focus');target=next;target.classList.add('st-member-focus')}
 if(!label){label=document.createElement('div');label.style.cssText='position:fixed;z-index:2147483646;background:#06354b;color:#bfffff;border:2px solid #00f5ff;border-radius:9px;padding:8px 12px;font:bold 16px system-ui;box-shadow:0 0 15px #00d5ff88;pointer-events:none;white-space:nowrap';document.body.append(label);close=document.createElement('button');close.type='button';close.textContent='取消提示';close.style.cssText='position:fixed;bottom:16px;right:12px;z-index:2147483647;background:#10233e;color:#e0efff;border:1px solid #80c5ff;border-radius:8px;padding:8px 12px;font:13px system-ui';close.onclick=dismiss;document.body.append(close)}
 if(step!==n){step=n;label.textContent=n===1?'▲ 步驟 1：電子':'▼ 步驟 2：富遊電子'}position()}
 const schedule=()=>{if(!active||scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;locate()})};
 const observer=new MutationObserver(schedule);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','aria-expanded','hidden','style']});window.addEventListener('resize',schedule);window.addEventListener('scroll',position,true);document.addEventListener('pointerover',schedule,true);document.addEventListener('click',schedule,true);locate();window.addEventListener('pagehide',dismiss,{once:true});return;
}
if(location.hostname==='rgslotgame.com'){
 let lastCard=null,scheduled=false,active=true,group=null,label=null,close=null;
 const style=document.createElement('style');style.id='seth-tiger-lobby-focus';style.textContent='.st-focus-group>li:not(.st-focus-card){filter:brightness(.30)!important;transition:filter .22s ease}.st-focus-card{outline:4px solid #00f5ff!important;outline-offset:3px!important;box-shadow:0 0 12px 3px #00eaff,0 0 26px 4px #009dff99!important;filter:none!important}@media(prefers-reduced-motion:reduce){.st-focus-group>li{transition:none!important}}';document.head.append(style);
 const clear=()=>{active=false;group?.classList.remove('st-focus-group');lastCard?.classList.remove('st-focus-card');label?.remove();close?.remove();window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true);observer.disconnect()};
 function position(){if(!label||!lastCard)return;const b=lastCard.getBoundingClientRect();label.style.left=Math.min(Math.max(b.left+b.width/2,100),innerWidth-100)+'px';label.style.top=Math.max(4,b.top-48)+'px';label.hidden=b.bottom<0||b.top>innerHeight||b.right<0||b.left>innerWidth}
 const locate=()=>{if(!active)return;const image=[...document.querySelectorAll('img[alt]')].find(i=>/戰神賽特\s*[2Ⅱ]/.test(i.alt));if(!image)return;const card=image.closest('li');if(!card||card===lastCard)return;group?.classList.remove('st-focus-group');lastCard?.classList.remove('st-focus-card');lastCard=card;group=card.parentElement;group.classList.add('st-focus-group');card.classList.add('st-focus-card');card.scrollIntoView({block:'center',behavior:'auto'});if(!label){label=document.createElement('div');label.textContent='▼ 請選擇此遊戲';label.style.cssText='position:fixed;transform:translateX(-50%);padding:8px 12px;border:2px solid #00f5ff;border-radius:9px;background:#06354b;color:#bfffff;box-shadow:0 0 15px #00d5ff88;font:bold 18px system-ui;white-space:nowrap;pointer-events:none;z-index:2147483646';document.body.append(label);close=document.createElement('button');close.type='button';close.textContent='取消聚焦';close.style.cssText='position:fixed;bottom:12px;right:12px;z-index:2147483647;background:#10233e;color:#e0efff;border:1px solid #80c5ff;border-radius:8px;padding:8px 12px;font:13px system-ui;cursor:pointer';close.onclick=clear;document.body.append(close);window.addEventListener('resize',position);window.addEventListener('scroll',position,true)}position()};
 const observer=new MutationObserver(()=>{if(scheduled||!active)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;locate()})});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['alt']});locate();window.addEventListener('pagehide',clear,{once:true});return;
}
const host=document.createElement('div');host.id='seth-tiger-assistant';host.style.cssText='position:fixed;right:12px;top:calc(env(safe-area-inset-top,0px) + 72px);z-index:2147483647;';
const root=host.attachShadow({mode:'closed'});
root.innerHTML=`<style>*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer;background:#174b89;color:#e0efff;border:1px solid #80c5ff;border-radius:9px;padding:9px}#toggle{width:46px;height:46px;border-radius:50%;box-shadow:0 3px 14px #0008}#panel{width:min(310px,calc(100vw - 24px));max-height:65vh;overflow:auto;background:#10233ef5;color:#e0efff;border:1px solid #508fcf;border-radius:14px;padding:12px;font:14px system-ui;margin-top:6px}h2{font-size:16px;margin:0 0 10px}p{line-height:1.5}label{display:block;margin:8px 0}input{display:block;width:100%;padding:7px;background:#08182f;color:#fff;border:1px solid #508fcf;border-radius:6px}small{color:#a9cfff} [hidden]{display:none!important}</style><button id="toggle" aria-label="開啟賽特之虎助手">虎</button><section id="panel" hidden><h2>賽特之虎｜RG 助手</h2><small>本機測試版・未串接 RG 數據</small><p>手動記錄本次遊戲的淨盈虧與自訂限額。</p><label>止損金額<input id="loss" type="number" min="0" step="any" inputmode="decimal"></label><label>止盈金額<input id="gain" type="number" min="0" step="any" inputmode="decimal"></label><label>目前淨盈虧（手動填寫）<input id="net" type="number" step="any" inputmode="decimal"></label><button id="check">檢查限額</button><p id="status" role="status">尚未輸入</p><small>僅提供提醒，不會控制下注、讀取憑證或預測結果。</small></section>`;
const q=id=>root.getElementById(id);
q('toggle').onclick=()=>{q('panel').hidden=!q('panel').hidden};
q('check').onclick=()=>{const n=Number(q('net').value),l=Number(q('loss').value),g=Number(q('gain').value);if(q('net').value===''||!Number.isFinite(n)){q('status').textContent='請輸入淨盈虧';return}q('status').textContent=l>0&&n<=-l?'已達止損限額，建議停止遊戲。':g>0&&n>=g?'已達止盈限額，建議停止遊戲。':'尚未達到已設定的限額。'};
document.body.append(host);
})();
