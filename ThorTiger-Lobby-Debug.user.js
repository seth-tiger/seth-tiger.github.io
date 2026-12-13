// ==UserScript==
// @name         雷神之虎｜選房資料診斷（測試）
// @namespace    https://seth-tiger.github.io/
// @version      0.1.0
// @description  攔截選房畫面資料結構，只顯示欄位名稱，不修改遊戲
// @match        *://casino.rgslotgame.com/*
// @match        *://*.rgslotgame.com/*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';
  var pageWindow = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var panel = null;
  var seen = {};

  function ensurePanel() {
    if (panel && panel.isConnected) return panel;
    if (!document.body) return null;
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:10px;top:10px;z-index:2147483647;max-width:92vw;' +
      'max-height:80dvh;overflow:auto;background:rgba(7,21,34,.96);color:#dff3ff;' +
      'border:1px solid #79c8ff;border-radius:12px;padding:10px 12px;font:12px/1.5 monospace;' +
      'white-space:pre-wrap;word-break:break-all';
    panel.textContent = '選房診斷已載入，等待資料…（請停在選房畫面）';
    document.body.append(panel);
    return panel;
  }

  function summarize(obj, depth) {
    if (depth > 3) return '…';
    if (Array.isArray(obj)) {
      return 'Array(' + obj.length + ') ' + (obj.length ? summarize(obj[0], depth + 1) : '');
    }
    if (obj && typeof obj === 'object') {
      return '{' + Object.keys(obj).slice(0, 20).map(function (k) {
        var v = obj[k];
        var s = (v && typeof v === 'object') ? summarize(v, depth + 1)
          : typeof v === 'string' && v.length > 40 ? '"…長字串…"'
          : JSON.stringify(v);
        return k + ':' + s;
      }).join(', ') + '}';
    }
    return JSON.stringify(obj);
  }

  function inspect(data) {
    if (!data || typeof data !== 'object') return;
    var text = '';
    try { text = JSON.stringify(data); } catch (e) { return; }
    if (text.length < 80) return;
    // 只看像選房/機台的資料
    if (!/machine|room|lobby|percent|rate|rtp|winrate|score/i.test(text)) return;
    var summary = summarize(data, 0);
    var key = summary.slice(0, 120);
    if (seen[key]) return;
    seen[key] = true;
    var p = ensurePanel();
    if (p) p.textContent = '選房資料結構（截圖給安妮亞）：\n' + summary.slice(0, 3000);
  }

  try {
    var pageJSON = pageWindow.JSON;
    if (pageJSON && !pageJSON.__thorLobbyHooked) {
      var originalParse = pageJSON.parse;
      var hooked = function () {
        var result = originalParse.apply(this, arguments);
        try { inspect((result && (result.Data || result.data)) || result); } catch (e) {}
        return result;
      };
      hooked.__thorLobbyHooked = true;
      pageJSON.parse = hooked;
    }
  } catch (e) {}

  setInterval(function () { ensurePanel(); }, 1000);
})();
