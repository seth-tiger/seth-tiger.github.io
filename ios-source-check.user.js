// ==UserScript==
// @name         雷神之虎｜來源診斷
// @namespace    https://seth-tiger.github.io/diagnostics
// @version      1.0.0
// @description  僅在本機顯示網域及瀏覽器提供的來源網域，不讀取網址參數、帳密或遊戲資料。
// @match        https://gameweb.rsgaming955.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming966.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming999.com/Web/SlotGame5*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(() => {
  'use strict';
  if(document.getElementById('thor-source-check'))return;
  const host=document.createElement('div');
  host.id='thor-source-check';
  host.style.cssText='position:fixed;bottom:calc(12px + env(safe-area-inset-bottom,0px));left:12px;z-index:2147483647;max-width:calc(100vw - 24px)';
  const root=host.attachShadow({mode:'closed'});
  const panel=document.createElement('section');
  panel.style.cssText='background:#10233e;color:white;border:2px solid #8bcaff;border-radius:10px;padding:12px;font:14px system-ui;overflow-wrap:anywhere';
  const title=document.createElement('strong');title.textContent='娛樂城來源診斷';
  const close=document.createElement('button');close.textContent='關閉';close.style.cssText='margin-left:12px;padding:5px;touch-action:manipulation';close.onclick=()=>host.remove();
  const result=document.createElement('div');result.style.cssText='white-space:pre-line;margin-top:8px';
  let source='未提供';try{if(document.referrer)source=new URL(document.referrer).hostname||'未提供';}catch{}
  result.textContent='遊戲網域：'+location.hostname+'\n上一頁來源網域：'+source+'\n頁面：'+(window.top===window.self?'主頁面':'內嵌頁面');
  const note=document.createElement('small');note.textContent='只在本機顯示，不上傳任何資料。';
  panel.append(title,close,result,note);root.append(panel);document.body.append(host);
})();
