// ==UserScript==
// @name         雷神之虎｜遊戲劇透（測試版）
// @namespace    https://seth-tiger.github.io/spoiler
// @version      0.3.0
// @description  按下轉動後，提早顯示伺服器已回傳的本局結果（贏分／倍率／免費遊戲）。只讀取、不修改任何遊戲資料。
// @match        https://casino.rgslotgame.com/*
// @match        https://rgslotgame.com/*
// @match        https://gameweb.rsgaming955.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming966.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming999.com/Web/SlotGame5*
// @grant        unsafeWindow
// @run-at       document-start
// @downloadURL  https://seth-tiger.github.io/ThorTiger-Spoiler.user.js
// @updateURL    https://seth-tiger.github.io/ThorTiger-Spoiler.user.js
// ==/UserScript==

(function () {
  'use strict';

  // game=3045 符號名稱（其他遊戲只顯示代碼）
  var SYMBOL_NAMES_3045 = {
    1: '荷魯斯之眼', 2: '眼鏡蛇', 3: '弓箭', 4: '彎刀',
    5: '黃橙寶石', 6: '紅寶石', 7: '紫寶石', 8: '藍菱寶石', 9: '綠菱寶石',
    10: 'SCATTER', 11: '特殊SCATTER', 12: '男賽特', 13: '女賽特',
    14: '固定倍率球', 15: '累進倍率球'
  };

  var enabled = true;
  var panel = null;
  var bodyEl = null;
  var badge = null;
  var msgCount = 0;
  var lastBetID = null;

  function ensureBadge() {
    if (badge || !document.body) return;
    badge = document.createElement('div');
    badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;background:rgba(8,24,47,.85);color:#a9dbff;border:1px solid #3979b8;border-radius:8px;padding:2px 8px;font:11px system-ui,sans-serif';
    badge.textContent = '🔍 劇透已載入 v0.3';
    document.body.append(badge);
  }

  function ensurePanel() {
    if (panel || !document.body) return;
    panel = document.createElement('div');
    panel.id = 'thor-tiger-spoiler';
    panel.style.cssText = [
      'position:fixed', 'top:10px', 'left:50%', 'transform:translateX(-50%)',
      'z-index:2147483647', 'background:rgba(8,24,47,.94)', 'color:#e0efff',
      'border:1px solid #d4af37', 'border-radius:12px', 'padding:10px 14px',
      'font:14px/1.6 system-ui,sans-serif', 'text-align:center',
      'box-shadow:0 4px 18px rgba(0,0,0,.5)', 'max-width:92vw', 'display:none'
    ].join(';');

    var title = document.createElement('div');
    title.textContent = '🔍 遊戲劇透';
    title.style.cssText = 'font-weight:700;color:#ffd75e';

    bodyEl = document.createElement('div');

    var bar = document.createElement('div');
    bar.style.cssText = 'margin-top:6px;font-size:12px';

    var toggle = document.createElement('button');
    toggle.textContent = '關閉劇透';
    toggle.style.cssText = 'background:#102b4b;color:#a9dbff;border:1px solid #3979b8;border-radius:8px;padding:3px 10px';
    toggle.onclick = function () {
      enabled = !enabled;
      toggle.textContent = enabled ? '關閉劇透' : '開啟劇透';
      if (!enabled) panel.style.display = 'none';
    };

    var hide = document.createElement('button');
    hide.textContent = '收起';
    hide.style.cssText = toggle.style.cssText + ';margin-left:6px';
    hide.onclick = function () { panel.style.display = 'none'; };

    bar.append(toggle, hide);
    panel.append(title, bodyEl, bar);
    document.body.append(panel);
  }

  function fmt(n) {
    if (n === undefined || n === null || n === '') return '—';
    var num = Number(n);
    return isFinite(num) ? num.toLocaleString('en-US') : String(n);
  }

  function showResult(data) {
    ensurePanel();
    if (!panel || !enabled) return;

    var lines = [];
    var totalWin = Number(data.TotalWin || 0);
    lines.push(totalWin > 0
      ? '本局贏分：<b style="color:#ffd75e;font-size:18px">' + fmt(data.TotalWin) + '</b>'
      : '本局贏分：<b>0</b>（沒中）');
    if (data.Multiple) lines.push('總倍率：<b>' + fmt(data.Multiple) + 'x</b>');
    if (data.TotalBet) lines.push('本局下注：' + fmt(data.TotalBet));

    var feature = data.Feature || {};
    var freeSpin = data.FreeSpin || {};
    if (feature.FreeSpinRound) {
      lines.push('🎰 進免費遊戲：<b>' + fmt(feature.FreeSpinRound) + ' 局</b>');
    } else if (freeSpin.RestFreeSpin) {
      lines.push('免費遊戲剩餘：<b>' + fmt(freeSpin.RestFreeSpin) + ' 局</b>' +
        (freeSpin.CumulativeWin ? '｜累計贏分 ' + fmt(freeSpin.CumulativeWin) : ''));
    }

    if (Array.isArray(data.Turns) && data.Turns.length > 1) {
      lines.push('連鎖段數：' + data.Turns.length + ' 段');
    }

    // 最終盤面（最後一段的 Symbols 代碼）
    var turns = data.Turns;
    if (Array.isArray(turns) && turns.length) {
      var symbols = turns[turns.length - 1].Symbols;
      if (Array.isArray(symbols) && symbols.length) {
        var is3045 = /[?&]game=3045\b/.test(location.href);
        var grid = symbols.map(function (row) {
          if (!Array.isArray(row)) return fmt(row);
          return row.map(function (id) {
            return is3045 && SYMBOL_NAMES_3045[id] ? SYMBOL_NAMES_3045[id] : id;
          }).join('｜');
        }).join('<br>');
        lines.push('<span style="font-size:12px;color:#a9dbff">最終盤面<br>' + grid + '</span>');
      }
    }

    bodyEl.innerHTML = lines.join('<br>');
    panel.style.display = 'block';
  }

  function handleMessage(event) {
    msgCount++;
    ensureBadge();
    if (badge) badge.textContent = '🔍 劇透已載入 v0.3｜訊息 ' + msgCount;
    if (!enabled) return;
    if (typeof event.data !== 'string') {
      // 二進位訊息：轉成文字再解析
      var blob = event.data instanceof Blob ? event.data
        : new Blob([event.data]);
      blob.text().then(function (text) {
        handleMessage({ data: text });
      }).catch(function () {});
      return;
    }
    var msg;
    try { msg = JSON.parse(event.data); } catch (e) { return; }
    var data = (msg && (msg.Data || msg.data)) || msg;
    // playGame 回傳：Data 內含 TotalWin 與 Turns 盤面
    if (data && ('TotalWin' in data) && Array.isArray(data.Turns)) {
      if (data.BetID && data.BetID === lastBetID) return;
      lastBetID = data.BetID || null;
      showResult(data);
    }
  }

  // 在遊戲建立 WebSocket 之前先掛勾，只旁聽訊息，不修改、不阻擋
  var pageWindow = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var OriginalWebSocket = pageWindow.WebSocket;
  if (OriginalWebSocket && !pageWindow.__thorTigerSpoilerHooked) {
    pageWindow.__thorTigerSpoilerHooked = true;
    // 備援：攔截 onmessage 設定，連已建立的連線也抓得到
    try {
      var desc = Object.getOwnPropertyDescriptor(OriginalWebSocket.prototype, 'onmessage');
      if (desc && desc.set && desc.configurable) {
        Object.defineProperty(OriginalWebSocket.prototype, 'onmessage', {
          configurable: true,
          enumerable: desc.enumerable,
          get: desc.get,
          set: function (handler) {
            var wrapped = typeof handler === 'function'
              ? function (event) { handleMessage(event); return handler.call(this, event); }
              : handler;
            desc.set.call(this, wrapped);
          }
        });
      }
    } catch (e) {}
    var HookedWebSocket = function (url, protocols) {
      var ws = protocols !== undefined
        ? new OriginalWebSocket(url, protocols)
        : new OriginalWebSocket(url);
      ws.addEventListener('message', handleMessage);
      return ws;
    };
    HookedWebSocket.prototype = OriginalWebSocket.prototype;
    ['CONNECTING', 'OPEN', 'CLOSING', 'CLOSED'].forEach(function (key) {
      HookedWebSocket[key] = OriginalWebSocket[key];
    });
    pageWindow.WebSocket = HookedWebSocket;
  }

  // 備援 2：攔截遊戲自己的 JSON.parse，結果一解析就先看到
  try {
    var pageJSON = pageWindow.JSON;
    if (pageJSON && !pageJSON.__thorTigerSpoilerHooked) {
      var originalParse = pageJSON.parse;
      var hookedParse = function (text) {
        var result = originalParse.apply(this, arguments);
        try {
          var data = (result && (result.Data || result.data)) || result;
          if (enabled && data && ('TotalWin' in data) && Array.isArray(data.Turns)) {
            if (!(data.BetID && data.BetID === lastBetID)) {
              lastBetID = data.BetID || null;
              msgCount++;
              ensureBadge();
              if (badge) badge.textContent = '🔍 劇透已載入 v0.3｜訊息 ' + msgCount;
              showResult(data);
            }
          }
        } catch (e) {}
        return result;
      };
      hookedParse.__thorTigerSpoilerHooked = true;
      pageJSON.parse = hookedParse;
    }
  } catch (e) {}

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { ensurePanel(); ensureBadge(); });
  } else {
    ensurePanel();
    ensureBadge();
  }
})();
