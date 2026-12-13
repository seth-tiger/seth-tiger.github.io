// ==UserScript==
// @name         雷神之虎｜iOS 相容性診斷（暫用）
// @namespace    https://seth-tiger.github.io/diagnostics
// @version      0.1.0
// @description  僅顯示瀏覽器相容性狀態，不讀取遊戲數值或控制遊戲。
// @match        https://gameweb.rsgaming966.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming999.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming955.com/Web/SlotGame5*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(() => {
  'use strict';
  if (window.top !== window.self || document.getElementById('thor-ios-compat-check')) return;
  const host = document.createElement('div');
  host.id = 'thor-ios-compat-check';
  host.style.cssText = 'position:fixed;bottom:12px;left:12px;z-index:2147483647;max-width:calc(100vw - 24px);';
  const root = host.attachShadow({mode:'closed'});
  const panel = document.createElement('div');
  panel.style.cssText = 'background:#10233e;color:#fff;border:2px solid #8bcaff;border-radius:10px;padding:10px;font:14px system-ui;box-shadow:0 4px 16px #0008;';
  const title = document.createElement('strong');title.textContent='iOS 相容性診斷';
  const close = document.createElement('button');close.textContent='關閉';close.style.cssText='margin-left:12px;padding:3px 7px;';
  const result = document.createElement('div');result.style.cssText='margin-top:8px;white-space:pre-line;';
  const note = document.createElement('small');note.textContent='只檢查環境，不收集資料、不操作遊戲。';
  panel.append(title,close,result,note);root.append(panel);document.body.append(host);
  let ticks=0,timer;
  const refresh=()=>{ticks++;try{const present=typeof window.cc!=='undefined';result.textContent='診斷腳本：已載入\n引擎全域物件：'+(present?'可見':'不可見')+'\n檢查次數：'+ticks;}catch{result.textContent='診斷腳本：已載入\n引擎全域物件：無法確認';}if(ticks>=30)clearInterval(timer);};
  close.onclick=()=>{clearInterval(timer);host.remove();};window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});refresh();timer=setInterval(refresh,1000);
})();
