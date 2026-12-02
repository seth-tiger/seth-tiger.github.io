// ==UserScript==
// @name         賽特之虎 RG 助手（測試版）
// @namespace    https://seth-tiger.github.io/
// @version      0.1.0
// @description  本機遊戲紀錄與自訂限額提醒；不讀取登入資料
// @match        https://casino.rgslotgame.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==
(() => {
'use strict';
if(window.top!==window.self || document.getElementById('seth-tiger-assistant'))return;
const host=document.createElement('div');host.id='seth-tiger-assistant';host.style.cssText='position:fixed;right:12px;top:calc(env(safe-area-inset-top,0px) + 72px);z-index:2147483647;';
const root=host.attachShadow({mode:'closed'});
root.innerHTML=`<style>*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer;background:#174b89;color:#e0efff;border:1px solid #80c5ff;border-radius:9px;padding:9px}#toggle{width:46px;height:46px;border-radius:50%;box-shadow:0 3px 14px #0008}#panel{width:min(310px,calc(100vw - 24px));max-height:65vh;overflow:auto;background:#10233ef5;color:#e0efff;border:1px solid #508fcf;border-radius:14px;padding:12px;font:14px system-ui;margin-top:6px}h2{font-size:16px;margin:0 0 10px}p{line-height:1.5}label{display:block;margin:8px 0}input{display:block;width:100%;padding:7px;background:#08182f;color:#fff;border:1px solid #508fcf;border-radius:6px}small{color:#a9cfff} [hidden]{display:none!important}</style><button id="toggle" aria-label="開啟賽特之虎助手">虎</button><section id="panel" hidden><h2>賽特之虎｜RG 助手</h2><small>本機測試版・未串接 RG 數據</small><p>手動記錄本次遊戲的淨盈虧與自訂限額。</p><label>止損金額<input id="loss" type="number" min="0" step="any" inputmode="decimal"></label><label>止盈金額<input id="gain" type="number" min="0" step="any" inputmode="decimal"></label><label>目前淨盈虧（手動填寫）<input id="net" type="number" step="any" inputmode="decimal"></label><button id="check">檢查限額</button><p id="status" role="status">尚未輸入</p><small>僅提供提醒，不會控制下注、讀取憑證或預測結果。</small></section>`;
const q=id=>root.getElementById(id);
q('toggle').onclick=()=>{q('panel').hidden=!q('panel').hidden};
q('check').onclick=()=>{const n=Number(q('net').value),l=Number(q('loss').value),g=Number(q('gain').value);if(q('net').value===''||!Number.isFinite(n)){q('status').textContent='請輸入淨盈虧';return}q('status').textContent=l>0&&n<=-l?'已達止損限額，建議停止遊戲。':g>0&&n>=g?'已達止盈限額，建議停止遊戲。':'尚未達到已設定的限額。'};
document.body.append(host);
})();
