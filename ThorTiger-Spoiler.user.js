// ==UserScript==
// @name         雷神之虎｜遊戲劇透（測試版）
// @namespace    https://seth-tiger.github.io/spoiler
// @version      0.6.0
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

  var LOGO_URL = 'https://seth-tiger.github.io/a7c3056f-89d1-4007-ae09-2f6d51c40548.webp';

  // game=3045 符號名稱（其他遊戲只顯示代碼）
  var SYMBOL_NAMES_3045 = {
    1: '荷魯斯之眼', 2: '眼鏡蛇', 3: '弓箭', 4: '彎刀',
    5: '黃橙寶石', 6: '紅寶石', 7: '紫寶石', 8: '藍菱寶石', 9: '綠菱寶石',
    10: 'SCATTER', 11: '特殊SCATTER', 12: '男賽特', 13: '女賽特',
    14: '固定倍率球', 15: '累進倍率球'
  };

  var enabled = true;
  var panel = null;
  var badge = null;
  var msgCount = 0;
  var lastBetID = null;
  var lastData = null;
  var currentTab = 'result';
  var session = { initial: null, current: null, spins: 0, freeCount: 0, totalBet: 0, totalWin: 0 };
  var limitGain = null;
  var limitLoss = null;
  var els = {};

  function el(tag, css, text) {
    var node = document.createElement(tag);
    if (css) node.style.cssText = css;
    if (text) node.textContent = text;
    return node;
  }

  function ensureBadge() {
    if (badge || !document.body) return;
    badge = el('div',
      'position:fixed;left:8px;bottom:8px;z-index:2147483647;background:rgba(8,24,47,.85);' +
      'color:#a9dbff;border:1px solid #3979b8;border-radius:8px;padding:2px 8px;' +
      'font:11px system-ui,sans-serif;cursor:pointer',
      '🔍 劇透已載入 v0.6');
    badge.title = '點我打開劇透面板';
    badge.onclick = function () {
      ensurePanel();
      if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    };
    document.body.append(badge);
  }

  function ensurePanel() {
    if (panel || !document.body) return;

    panel = el('div',
      'position:fixed;top:10px;right:10px;z-index:2147483647;' +
      'width:230px;max-width:62vw;background:linear-gradient(160deg,#0d2a4d,#07182f);' +
      'border:2px solid #79c8ff;border-radius:18px;padding:12px;color:#e0efff;' +
      'font:14px/1.6 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.6);display:block');

    // 標頭：LOGO + 關閉
    var header = el('div', 'display:flex;align-items:center;justify-content:space-between');
    var logo = document.createElement('img');
    logo.src = LOGO_URL;
    logo.alt = '雷神之虎';
    logo.style.cssText = 'height:36px;max-width:150px;object-fit:contain';
    var close = el('button',
      'background:transparent;color:#e0efff;border:1.5px solid #79c8ff;border-radius:10px;' +
      'width:36px;height:36px;font-size:16px;cursor:pointer', '✕');
    close.onclick = function () { panel.style.display = 'none'; };
    header.append(logo, close);

    // 狀態列
    els.status = el('div',
      'text-align:center;color:#a9dbff;font-size:13px;margin:4px 0 10px',
      '● 點數變化 0.00');

    // 工具格子 2x2
    var grid = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:10px');
    var tabs = [
      ['data', '📋', '數據'],
      ['board', '🎯', '盤面'],
      ['result', '🔍', '劇透'],
      ['home', '🏠', '首頁']
    ];
    els.tabButtons = {};
    tabs.forEach(function (tab) {
      var btn = el('button',
        'background:#102b4b;color:#e0efff;border:1.5px solid #79c8ff;border-radius:14px;' +
        'padding:12px 0 10px;font-size:15px;cursor:pointer;line-height:1.5');
      btn.innerHTML = '<span style="font-size:22px">' + tab[1] + '</span><br>' + tab[2];
      btn.onclick = function () {
        if (tab[0] === 'home') {
          location.href = 'https://seth-tiger.github.io/';
          return;
        }
        currentTab = tab[0];
        els.content.style.display = 'block';
        render();
      };
      els.tabButtons[tab[0]] = btn;
      grid.append(btn);
    });

    // 內容區
    els.content = el('div',
      'margin-top:12px;background:rgba(16,43,75,.65);border:1px solid #3979b8;' +
      'border-radius:12px;padding:10px;text-align:center;min-height:64px;display:none');

    // 底部開關
    var bar = el('div', 'margin-top:10px;text-align:center');
    var toggle = el('button',
      'background:#102b4b;color:#a9dbff;border:1px solid #3979b8;border-radius:8px;' +
      'padding:4px 14px;cursor:pointer', '關閉劇透');
    toggle.onclick = function () {
      enabled = !enabled;
      toggle.textContent = enabled ? '關閉劇透' : '開啟劇透';
      if (!enabled) panel.style.display = 'none';
    };
    bar.append(toggle);

    panel.append(header, els.status, grid, els.content, bar);
    document.body.append(panel);
    render();
  }

  function fmt(n) {
    if (n === undefined || n === null || n === '') return '—';
    var num = Number(n);
    return isFinite(num) ? num.toLocaleString('en-US') : String(n);
  }

  function render() {
    if (!panel) return;
    Object.keys(els.tabButtons).forEach(function (key) {
      els.tabButtons[key].style.background = key === currentTab ? '#1a4a7a' : '#102b4b';
      els.tabButtons[key].style.borderColor = key === currentTab ? '#ffd75e' : '#79c8ff';
    });

    var data = lastData;
    if (!data && currentTab !== 'data') {
      els.content.innerHTML = '按下轉動後<br>這裡會提早顯示結果';
      return;
    }
    if (!data) data = {};

    if (currentTab === 'board') {
      var turns = data.Turns;
      var symbols = Array.isArray(turns) && turns.length
        ? turns[turns.length - 1].Symbols : null;
      if (Array.isArray(symbols) && symbols.length) {
        var is3045 = /[?&]game=3045\b/.test(location.href);
        els.content.innerHTML = '<b style="color:#ffd75e">最終盤面</b><br>' +
          '<span style="font-size:12px">' + symbols.map(function (row) {
            if (!Array.isArray(row)) return fmt(row);
            return row.map(function (id) {
              return is3045 && SYMBOL_NAMES_3045[id] ? SYMBOL_NAMES_3045[id] : id;
            }).join('｜');
          }).join('<br>') + '</span>';
      } else {
        els.content.innerHTML = '尚無盤面資料';
      }
      return;
    }

    if (currentTab === 'data') {
      var change = (session.initial !== null && session.current !== null)
        ? session.current - session.initial : null;
      var box = function (label, value) {
        return '<div style="background:#102b4b;border:1px solid #3979b8;border-radius:8px;padding:5px 2px">' +
          '<div style="font-size:10px;color:#a9dbff">' + label + '</div>' +
          '<b style="font-size:14px">' + value + '</b></div>';
      };
      els.content.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
        box('初始紀錄點數', session.initial === null ? '—' : fmt(session.initial)) +
        box('目前點數', session.current === null ? '—' : fmt(session.current)) +
        box('點數變化', change === null ? '0.00' : fmt(change)) +
        box('本局倍率', data.Multiple ? fmt(data.Multiple) + 'x' : '—') +
        box('本房免費次數', session.freeCount) +
        box('本次完成轉數', session.spins) +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;font-size:12px;margin-top:8px">' +
        '<span>本局贏分：' + fmt(data.TotalWin) + '</span>' +
        '<span>下注：' + fmt(data.TotalBet) + '</span></div>' +
        '<div style="font-size:11px;color:#a9dbff;text-align:left;margin-top:4px">' +
        '數據來自伺服器回傳；重新進入遊戲可開始新紀錄。</div>' +
        '<button id="thor-spoiler-limit" style="width:100%;margin-top:8px;background:linear-gradient(180deg,#7ec3ff,#3d8bdb);' +
        'color:#06233f;border:none;border-radius:10px;padding:9px;font-size:14px;font-weight:700;cursor:pointer">' +
        '🛡️ 止盈 / 止損</button>';
      var limitBtn = document.getElementById('thor-spoiler-limit');
      if (limitBtn) {
        limitBtn.onclick = function () {
          var gain = prompt('止盈：點數變化達到多少提醒？（留空不設定）', limitGain || '');
          var loss = prompt('止損：點數變化虧損達到多少提醒？（留空不設定）', limitLoss || '');
          limitGain = gain && isFinite(Number(gain)) ? Number(gain) : null;
          limitLoss = loss && isFinite(Number(loss)) ? Number(loss) : null;
          els.status.textContent = '🛡️ 止盈 ' + (limitGain === null ? '未設定' : '+' + fmt(limitGain)) +
            '｜止損 ' + (limitLoss === null ? '未設定' : '-' + fmt(limitLoss));
        };
      }
      return;
    }

    // result
    var totalWin = Number(data.TotalWin || 0);
    var html = totalWin > 0
      ? '本局贏分<br><b style="color:#ffd75e;font-size:26px">' + fmt(data.TotalWin) + '</b>'
      : '本局贏分<br><b style="font-size:26px">0</b><br>（沒中）';
    if (data.Multiple) html += '<br>總倍率 <b>' + fmt(data.Multiple) + 'x</b>';

    var feature = data.Feature || {};
    var freeSpin = data.FreeSpin || {};
    if (feature.FreeSpinRound) {
      html += '<br>🎰 進免費遊戲 <b>' + fmt(feature.FreeSpinRound) + ' 局</b>';
    } else if (freeSpin.RestFreeSpin) {
      html += '<br>免費遊戲剩餘 <b>' + fmt(freeSpin.RestFreeSpin) + ' 局</b>' +
        (freeSpin.CumulativeWin ? '<br>累計贏分 ' + fmt(freeSpin.CumulativeWin) : '');
    }
    els.content.innerHTML = html;
  }

  function showResult(data) {
    lastData = data;
    ensurePanel();
    if (!panel || !enabled) return;
    var diff = Number(data.TotalWin || 0) - Number(data.TotalBet || 0);
    els.status.textContent = '● 點數變化 ' + (diff >= 0 ? '+' : '') + fmt(diff);
    els.status.style.color = diff >= 0 ? '#7ee2a0' : '#ff9d9d';
    els.content.style.display = 'block';
    render();
    panel.style.display = 'block';
  }

  function checkLimits() {
    if (session.initial === null || session.current === null) return;
    var change = session.current - session.initial;
    if (limitGain !== null && change >= limitGain) {
      els.status.textContent = '🛡️ 已達止盈 +' + fmt(change);
      limitGain = null;
    } else if (limitLoss !== null && change <= -limitLoss) {
      els.status.textContent = '🛡️ 已達止損 ' + fmt(change);
      limitLoss = null;
    }
  }

  function handleData(data) {
    if (!enabled || !data) return;
    if (('TotalWin' in data) && Array.isArray(data.Turns)) {
      if (data.BetID && data.BetID === lastBetID) return;
      lastBetID = data.BetID || null;
      session.spins++;
      session.totalBet += Number(data.TotalBet || 0);
      session.totalWin += Number(data.TotalWin || 0);
      if (data.Feature && data.Feature.FreeSpinRound) session.freeCount++;
      if (data.Balance !== undefined) {
        session.current = Number(data.Balance);
        if (session.initial === null) {
          session.initial = session.current - (Number(data.TotalWin || 0) - Number(data.TotalBet || 0));
        }
      }
      checkLimits();
      msgCount++;
      ensureBadge();
      if (badge) badge.textContent = '🔍 劇透已載入 v0.6｜訊息 ' + msgCount;
      showResult(data);
    }
  }

  function handleMessage(event) {
    if (!enabled) return;
    if (typeof event.data !== 'string') {
      var blob = event.data instanceof Blob ? event.data : new Blob([event.data]);
      blob.text().then(function (text) {
        handleMessage({ data: text });
      }).catch(function () {});
      return;
    }
    var msg;
    try { msg = JSON.parse(event.data); } catch (e) { return; }
    handleData((msg && (msg.Data || msg.data)) || msg);
  }

  var pageWindow = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  var OriginalWebSocket = pageWindow.WebSocket;
  if (OriginalWebSocket && !pageWindow.__thorTigerSpoilerHooked) {
    pageWindow.__thorTigerSpoilerHooked = true;

    // 備援 1：攔截 onmessage 設定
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
          handleData((result && (result.Data || result.data)) || result);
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
