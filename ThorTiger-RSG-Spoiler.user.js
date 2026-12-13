// ==UserScript==
// @name         雷神之虎｜RSG 遊戲劇透（測試）
// @namespace    https://seth-tiger.github.io/
// @version      0.1.0
// @description  RSG 電子遊戲劇透：按下轉動後提早顯示本局結果。只讀取、不修改遊戲資料。
// @match        https://gameweb.rsgaming955.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming966.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming999.com/Web/SlotGame5*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';
  var W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  var banner = null;
  var badge = null;
  var enabled = true;

  function fmt(n) {
    var v = Number(n || 0);
    return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function ensureBanner() {
    if (!document.body) return;
    if (!badge) {
      badge = document.createElement('div');
      badge.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:2147483647;cursor:pointer;' +
        'background:rgba(7,21,34,.92);color:#a9dbff;border:1px solid #79c8ff;border-radius:999px;' +
        'padding:5px 12px;font:12px system-ui,sans-serif';
      badge.textContent = '🔍 RSG 劇透已載入 v0.1｜點我開關';
      badge.onclick = function () {
        enabled = !enabled;
        if (banner) banner.style.display = enabled ? 'block' : 'none';
        badge.textContent = enabled ? '🔍 RSG 劇透已載入 v0.1｜點我開關' : '🔍 RSG 劇透已關閉｜點我開啟';
      };
      document.body.append(badge);
    }
    if (!banner) {
      banner = document.createElement('div');
      banner.style.cssText = 'position:fixed;top:36px;left:50%;transform:translateX(-50%);' +
        'z-index:2147483646;background:rgba(20,16,8,.92);border:1.5px solid #d4af37;' +
        'border-radius:14px;padding:8px 26px;text-align:center;color:#fff;' +
        'font:14px/1.5 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.55);display:none;' +
        'pointer-events:none;white-space:nowrap';
      document.body.append(banner);
    }
  }

  function showResult(amount, extra) {
    ensureBanner();
    if (!banner || !enabled) return;
    banner.innerHTML = '<div style="color:#ffb3c7;font-weight:700">📢 下輪開獎結果</div>' +
      '<div style="color:#ffd75e;font-size:26px;font-weight:900;line-height:1.2">' + fmt(amount) + '</div>' +
      (extra ? '<div style="font-size:13px;color:#7ee2a0">' + extra + '</div>' : '');
    banner.style.display = 'block';
  }

  function handle(obj) {
    try {
      if (!obj || obj.Type !== 'ServerResponseGameStart') return;
      var extra = obj.ExtraData || {};
      var ex = extra.Extra || {};
      // TumblingWin 單位為分（20 = 0.20），Win 為本段贏分
      var total = Number(ex.TumblingWin || 0) / 100;
      var note = '';
      if (Number(ex.AddFreeSpinTime || 0) > 0) {
        note = '🎰 進免費遊戲 ' + ex.AddFreeSpinTime + ' 局';
      } else if (Number(ex.TotalMultiple || 0) > 0) {
        note = '總倍率 ' + ex.TotalMultiple + 'x';
      }
      showResult(total, note);
      if (badge) {
        badge.textContent = '🔍 RSG 劇透 v0.1｜Win ' + fmt(extra.Win) +
          '｜TumblingWin ' + fmt(total) + '｜點我開關';
      }
    } catch (e) {}
  }

  var origParse = W.JSON.parse;
  W.JSON.parse = function (text) {
    var result = origParse.apply(this, arguments);
    handle(result);
    return result;
  };

  setInterval(ensureBanner, 1000);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureBanner);
  } else ensureBanner();
})();
