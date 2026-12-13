// ==UserScript==
// @name         雷神之虎｜遊戲劇透（測試版）
// @namespace    https://seth-tiger.github.io/spoiler
// @version      0.9.3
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
  var SYMBOL_NAMES_3045 = {
    1: '荷魯斯之眼', 2: '眼鏡蛇', 3: '弓箭', 4: '彎刀',
    5: '黃橙寶石', 6: '紅寶石', 7: '紫寶石', 8: '藍菱寶石', 9: '綠菱寶石',
    10: 'SCATTER', 11: '特殊SCATTER', 12: '男賽特', 13: '女賽特',
    14: '固定倍率球', 15: '累進倍率球'
  };

  var SHORT_NAMES_3045 = {
    1: '眼睛', 2: '蛇', 3: '弓箭', 4: '彎刀', 5: '黃寶石', 6: '紅寶石',
    7: '紫寶石', 8: '藍寶石', 9: '綠寶石', 10: 'SCATTER', 11: '特殊SCATTER',
    12: '男賽特', 13: '女賽特', 14: '固定倍率', 15: '累進倍率'
  };
  // 3045 圖集座標（scene.webp 2048x2048，每格 200x200）
  var ATLAS_3045 = {
    1: [1692, 800], 2: [1692, 1000], 3: [0, 1541], 4: [0, 1741],
    5: [200, 1541], 6: [200, 1741], 7: [400, 1536], 8: [600, 1536],
    9: [400, 1736], 10: [600, 1736], 11: [800, 1541], 12: [800, 1741],
    13: [1000, 1541]
  };
  var ATLAS_URL = 'https://casino.rgslotgame.com/src/image/3045/universal/scene.webp';

  var enabled = true;
  var host = null;
  var badge = null;
  var msgCount = 0;
  var lastBetID = null;
  var lastData = null;
  var view = 'main';
  var bannerOn = false;
  var banner = null;
  var els = {};
  var session = { initial: null, current: null, spins: 0, freeCount: 0 };
  var limitGain = null;
  var limitLoss = null;
  var scale = 1;
  try {
    var saved = parseFloat(localStorage.getItem('thor-spoiler-scale'));
    if (isFinite(saved) && saved >= 0.6 && saved <= 2) scale = saved;
  } catch (e) {}

  var CSS = [
    '.tt-panel{background:#071522ed;border:1px solid #79c8ff;border-radius:16px;padding:7px;',
    'box-shadow:0 0 9px #329cff44;font:12px system-ui;color:#e0efff;position:relative;padding-bottom:24px}',
    '.tt-topline{display:flex;align-items:center;justify-content:space-between;gap:4px}',
    '.tt-topline img{width:96px;height:30px;object-fit:contain}',
    '.tt-summary{font-size:10px;color:#a9dbff;margin:5px 0}',
    '.tt-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:7px}',
    '.tt-tools button{min-height:56px;font-size:10px;font-weight:700}',
    '.tt-tools b{display:block;font-size:19px;margin-bottom:3px}',
    '.tt-btn{color:#e0efff;border:1px solid #79c8ff;border-radius:9px;background:#071522;padding:6px;cursor:pointer}',
    '.tt-data-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;',
    'border:1px solid #345778;border-radius:10px;padding:5px;margin:8px 0}',
    '.tt-data-grid div{background:#19314a;border-radius:8px;padding:7px 5px;min-height:48px}',
    '.tt-data-grid span{display:block;font-size:10px;color:#b9d4eb}',
    '.tt-data-grid strong{display:block;font-size:16px;margin-top:4px}',
    '.tt-limit{width:100%;background:linear-gradient(#a7e0ff,#4389d5);color:#071522;',
    'font-size:15px;font-weight:900;padding:10px;border:none;border-radius:9px;cursor:pointer}',
    '.tt-grip{position:absolute;left:2px;bottom:0;width:22px;height:22px;color:#79c8ff;',
    'cursor:nwse-resize;touch-action:none;user-select:none;font:18px system-ui}',
    '[hidden]{display:none!important}'
  ].join('');

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function fmt(n) {
    if (n === undefined || n === null || n === '') return '—';
    var num = Number(n);
    return isFinite(num) ? num.toLocaleString('en-US') : String(n);
  }

  function applyScale() {
    if (host) host.style.transform = 'scale(' + scale + ')';
  }

  function addGrip(panel) {
    var grip = el('div', 'tt-grip', '↙');
    var drag = null;
    grip.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      drag = { x: e.clientX, y: e.clientY, scale: scale };
      grip.setPointerCapture(e.pointerId);
    });
    grip.addEventListener('pointermove', function (e) {
      if (!drag) return;
      scale = Math.max(0.6, Math.min(2,
        Math.round((drag.scale + ((drag.x - e.clientX) + (e.clientY - drag.y)) / 420) * 20) / 20));
      applyScale();
    });
    function finish() {
      if (!drag) return;
      drag = null;
      try { localStorage.setItem('thor-spoiler-scale', String(scale)); } catch (e) {}
    }
    grip.addEventListener('pointerup', finish);
    grip.addEventListener('pointercancel', finish);
    panel.append(grip);
  }

  function topline(backLabel, onBack) {
    var line = el('div', 'tt-topline');
    var img = document.createElement('img');
    img.src = LOGO_URL;
    img.alt = '雷神之虎';
    var btn = el('button', 'tt-btn', backLabel);
    btn.onclick = onBack;
    line.append(img, btn);
    return line;
  }

  function showView(name) {
    view = name;
    ['main', 'data', 'board', 'result'].forEach(function (key) {
      if (els[key]) els[key].hidden = key !== name;
    });
    render();
  }

  function ensureBanner() {
    if (banner || !document.body) return;
    banner = el('div');
    banner.style.cssText = 'position:fixed;top:36px;left:50%;transform:translateX(-50%);' +
      'z-index:2147483646;background:rgba(20,16,8,.92);border:1.5px solid #d4af37;' +
      'border-radius:14px;padding:8px 26px;text-align:center;color:#fff;' +
      'font:14px/1.5 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.55);display:none;' +
      'pointer-events:none;white-space:nowrap';
    document.body.append(banner);
  }

  function renderBanner() {
    ensureBanner();
    if (!banner) return;
    if (!bannerOn) { banner.style.display = 'none'; return; }
    var amount = lastData ? fmt(lastData.TotalWin) : '等待轉動';
    var extra = '';
    if (lastData && lastData.Feature && lastData.Feature.FreeSpinRound) {
      extra = '<div style="font-size:13px;color:#7ee2a0">🎰 進免費遊戲 ' +
        fmt(lastData.Feature.FreeSpinRound) + ' 局</div>';
    }
    banner.innerHTML = '<div style="color:#ffb3c7;font-weight:700">📢 下輪開獎結果</div>' +
      '<div style="color:#ffd75e;font-size:26px;font-weight:900;line-height:1.2">' + amount + '</div>' + extra;
    banner.style.display = 'block';
  }

  function ensureBadge() {
    if (badge || !document.body) return;
    badge = el('div', null, '🔍 劇透已載入 v0.9.3');
    badge.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:2147483647;' +
      'background:rgba(8,24,47,.85);color:#a9dbff;border:1px solid #3979b8;border-radius:8px;' +
      'padding:2px 8px;font:11px system-ui,sans-serif;cursor:pointer';
    badge.onclick = function () {
      if (!host || !host.isConnected) { host = null; els = {}; }
      ensurePanel();
      if (host) {
        if (!host.isConnected && document.body) document.body.append(host);
        host.style.display = host.style.display === 'none' ? 'block' : 'none';
        if (host.style.display === 'block') showView(view || 'main');
      }
    };
    document.body.append(badge);
  }

  function ensurePanel() {
    if (host || !document.body) return;

    host = el('div');
    host.style.cssText = 'position:fixed;right:10px;top:10px;z-index:2147483647;transform-origin:top right';
    var style = el('style');
    style.textContent = CSS;
    host.append(style);

    // 主工具格子（138px，跟 RSG 一樣）
    var main = el('section', 'tt-panel');
    main.style.width = '138px';
    main.append(topline('×', function () { host.style.display = 'none'; }));
    els.miniDelta = el('div', 'tt-summary', '● 點數變化 —');
    main.append(els.miniDelta);
    var tools = el('div', 'tt-tools');
    [['data', '📋', '數據'], ['board', '🎯', '盤面'],
     ['result', '🔍', '劇透'], ['home', '🏠', '首頁']].forEach(function (tool) {
      var btn = el('button', 'tt-btn');
      btn.innerHTML = '<b>' + tool[1] + '</b>' + tool[2];
      btn.onclick = function () {
        if (tool[0] === 'home') { location.href = 'https://seth-tiger.github.io/'; return; }
        if (tool[0] === 'result') {
          bannerOn = !bannerOn;
          btn.style.borderColor = bannerOn ? '#ffd75e' : '#79c8ff';
          btn.style.background = bannerOn ? '#1a4a7a' : '#071522';
          renderBanner();
          return;
        }
        showView(tool[0]);
      };
      tools.append(btn);
    });
    main.append(tools);
    addGrip(main);
    els.main = main;

    // 數據（270px，取代主格子，跟 RSG dataPanel 一樣）
    var dataPanel = el('section', 'tt-panel');
    dataPanel.style.width = '270px';
    dataPanel.hidden = true;
    var dataLine = topline('−', function () { showView('main'); });
    dataLine.querySelector('img').style.width = '125px';
    dataLine.querySelector('img').style.height = '38px';
    dataPanel.append(dataLine);
    els.readState = el('div', 'tt-summary', '● 等待轉動數據');
    dataPanel.append(els.readState);
    els.dataGrid = el('div', 'tt-data-grid');
    dataPanel.append(els.dataGrid);
    els.winBet = el('div');
    els.winBet.style.cssText = 'display:flex;justify-content:space-between;gap:4px;margin:6px 0;font-size:11px';
    dataPanel.append(els.winBet);
    var note = el('small', null, '數據來自伺服器回傳。轉點會影響點數差額；重新進入遊戲可開始新紀錄。');
    note.style.cssText = 'display:block;margin:5px 0;color:#b9d4eb';
    dataPanel.append(note);
    var limitBtn = el('button', 'tt-limit', '🛡️ 止盈／止損');
    dataPanel.append(limitBtn);
    var limitForm = el('section');
    limitForm.hidden = true;
    limitForm.innerHTML =
      '<label style="display:block;margin:5px 0">止盈點數' +
      '<input id="tt-gain" type="number" min="0" style="width:100%;background:#08182f;color:white;' +
      'border:1px solid #508fcf;border-radius:5px;padding:6px;margin:4px 0"></label>' +
      '<label style="display:block;margin:5px 0">止損點數' +
      '<input id="tt-loss" type="number" min="0" style="width:100%;background:#08182f;color:white;' +
      'border:1px solid #508fcf;border-radius:5px;padding:6px;margin:4px 0"></label>';
    var limitCheck = el('button', 'tt-btn', '啟用監控');
    limitCheck.style.width = '100%';
    els.limitStatus = el('p');
    limitForm.append(limitCheck, els.limitStatus);
    dataPanel.append(limitForm);
    limitBtn.onclick = function () { limitForm.hidden = !limitForm.hidden; };
    limitCheck.onclick = function () {
      var gain = document.getElementById('tt-gain').value;
      var loss = document.getElementById('tt-loss').value;
      limitGain = gain && isFinite(Number(gain)) ? Number(gain) : null;
      limitLoss = loss && isFinite(Number(loss)) ? Number(loss) : null;
      els.limitStatus.textContent = '監控中：止盈 ' +
        (limitGain === null ? '未設定' : '+' + fmt(limitGain)) +
        '｜止損 ' + (limitLoss === null ? '未設定' : '-' + fmt(limitLoss));
    };
    addGrip(dataPanel);
    els.data = dataPanel;

    // 盤面（280px）
    var boardPanel = el('section', 'tt-panel');
    boardPanel.style.width = '280px';
    boardPanel.style.background = '#14101cf2';
    boardPanel.style.borderColor = '#d4af37';
    boardPanel.hidden = true;
    var boardLine = el('div', 'tt-topline');
    els.boardTitle = el('strong', null, '✦ 雷神之虎 盤面監測');
    boardLine.append(els.boardTitle);
    var boardBack = el('button', 'tt-btn', '−');
    boardBack.onclick = function () { showView('main'); };
    boardLine.append(boardBack);
    boardPanel.append(boardLine);
    els.boardGame = el('div', null, '🎮 遊戲類別｜—');
    els.boardGame.style.cssText = 'margin:10px 0;border:1px solid #d4af37;border-radius:10px;' +
      'padding:10px;font-weight:700;color:#ffd75e';
    boardPanel.append(els.boardGame);
    els.boardState = el('div', 'tt-summary', '等待轉動盤面');
    boardPanel.append(els.boardState);
    els.boardGrid = el('div');
    boardPanel.append(els.boardGrid);
    addGrip(boardPanel);
    els.board = boardPanel;

    // 劇透（270px）
    var resultPanel = el('section', 'tt-panel');
    resultPanel.style.width = '270px';
    resultPanel.hidden = true;
    resultPanel.append(topline('−', function () { showView('main'); }));
    els.resultBody = el('div');
    els.resultBody.style.cssText = 'text-align:center;margin-top:8px';
    resultPanel.append(els.resultBody);
    var toggle = el('button', 'tt-btn', '關閉劇透');
    toggle.style.cssText += ';width:100%;margin-top:10px';
    toggle.onclick = function () {
      enabled = !enabled;
      toggle.textContent = enabled ? '關閉劇透' : '開啟劇透';
    };
    resultPanel.append(toggle);
    addGrip(resultPanel);
    els.result = resultPanel;

    host.append(main, dataPanel, boardPanel, resultPanel);
    document.body.append(host);
    applyScale();
    render();
  }

  function changeValue() {
    return (session.initial !== null && session.current !== null)
      ? session.current - session.initial : null;
  }

  function render() {
    if (!host) return;
    var data = lastData || {};
    var change = changeValue();
    els.miniDelta.textContent = '● 點數變化 ' + (change === null ? '—' : fmt(change));

    // 數據
    els.readState.textContent = lastData ? '● 伺服器數據已更新' : '● 等待轉動數據';
    var box = function (label, value) {
      return '<div><span>' + label + '</span><strong>' + value + '</strong></div>';
    };
    els.dataGrid.innerHTML =
      box('初始紀錄點數', session.initial === null ? '—' : fmt(session.initial)) +
      box('目前點數', session.current === null ? '—' : fmt(session.current)) +
      box('點數變化', change === null ? '—' : fmt(change)) +
      box('即時戰果', lastData ? fmt(data.TotalWin) : '—') +
      box('本房免遊次數', session.freeCount) +
      box('本次完成轉數', session.spins);
    els.winBet.innerHTML = '<span>本局贏分：<b>' + fmt(data.TotalWin) + '</b></span>' +
      '<span>下注：<b>' + fmt(data.TotalBet) + '</b></span>';

    // 盤面
    var is3045 = /[?&]game=3045\b/.test(location.href);
    els.boardTitle.textContent = is3045 ? '✦ 賽特神諭 盤面監測' : '✦ 雷神之虎 盤面監測';
    els.boardGame.textContent = '🎮 遊戲類別｜' + (is3045 ? '👁 戰神賽特2' : 'RG 電子');
    els.boardGame.style.borderColor = '#d4af37';
    els.boardGame.style.color = '#ffd75e';
    var turns = data.Turns;
    var symbols = Array.isArray(turns) && turns.length ? turns[turns.length - 1].Symbols : null;
    if (Array.isArray(symbols) && symbols.length) {
      var counts = {};
      symbols.flat().forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
      var sorted = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      var maxCount = counts[sorted[0]] || 0;
      var signal = Math.min(100, Math.round(maxCount / 10 * 100));
      els.boardState.innerHTML = '<span style="color:#7ee2a0">● 已完成盤面偵測｜' +
        (is3045 ? '戰神賽特2' : 'RG 電子') + '</span>';
      var tiles = sorted.map(function (id) {
        var icon;
        if (is3045 && ATLAS_3045[id]) {
          var xy = ATLAS_3045[id];
          icon = '<div style="width:52px;height:52px;margin:0 auto;background-image:url(' + ATLAS_URL + ');' +
            'background-size:492px 492px;background-position:-' + Math.round(xy[0] * 0.24) +
            'px -' + Math.round(xy[1] * 0.24) + 'px;background-repeat:no-repeat"></div>';
        } else {
          icon = '<div style="font-size:30px;line-height:52px">🎰</div>';
        }
        var name = is3045 && SHORT_NAMES_3045[id] ? SHORT_NAMES_3045[id] : '符號 ' + id;
        return '<div style="background:#1d1826;border:1px solid #4a3f2a;border-radius:12px;' +
          'padding:9px 3px;text-align:center">' + icon +
          '<div style="font-size:12px;margin-top:4px">' + name + '</div>' +
          '<b style="color:#ffd75e;font-size:20px">×' + counts[id] + '</b></div>';
      }).join('');
      els.boardGrid.innerHTML =
        '<div style="border:1.5px solid #d4af37;border-radius:12px;padding:10px;margin:8px 0;background:#1d1826">' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
        '<b style="color:#ffd75e">📡 盤面訊號 ' + signal + '%</b>' +
        '<span>' + (Number(data.TotalWin || 0) > 0 ? '條件達標' : '未達標') + '</span></div>' +
        '<div style="height:8px;background:#333;border-radius:4px;margin-top:8px">' +
        '<div style="height:8px;width:' + signal + '%;background:#d4af37;border-radius:4px"></div></div>' +
        '<div style="font-size:10px;color:#a9dbff;margin-top:5px">依最終盤面最高符號數量計算｜連鎖 ' +
        turns.length + ' 段</div></div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px">' + tiles + '</div>';
    } else {
      els.boardState.textContent = '等待轉動盤面';
      els.boardGrid.innerHTML = '';
    }


    // 劇透
    if (!lastData) {
      els.resultBody.innerHTML = '按下轉動後<br>這裡會提早顯示結果';
    } else {
      var totalWin = Number(data.TotalWin || 0);
      var html = totalWin > 0
        ? '本局贏分<br><b style="color:#ffd75e;font-size:28px">' + fmt(data.TotalWin) + '</b>'
        : '本局贏分<br><b style="font-size:28px">0</b><br>（沒中）';
      if (data.Multiple) html += '<br>總倍率 <b>' + fmt(data.Multiple) + 'x</b>';
      var feature = data.Feature || {};
      var freeSpin = data.FreeSpin || {};
      if (feature.FreeSpinRound) {
        html += '<br>🎰 進免費遊戲 <b>' + fmt(feature.FreeSpinRound) + ' 局</b>';
      } else if (freeSpin.RestFreeSpin) {
        html += '<br>免費遊戲剩餘 <b>' + fmt(freeSpin.RestFreeSpin) + ' 局</b>' +
          (freeSpin.CumulativeWin ? '<br>累計贏分 ' + fmt(freeSpin.CumulativeWin) : '');
      }
      els.resultBody.innerHTML = html;
    }
  }

  function checkLimits() {
    var change = changeValue();
    if (change === null) return;
    if (limitGain !== null && change >= limitGain) {
      els.limitStatus.textContent = '🛡️ 已達止盈 +' + fmt(change);
      limitGain = null;
    } else if (limitLoss !== null && change <= -limitLoss) {
      els.limitStatus.textContent = '🛡️ 已達止損 ' + fmt(change);
      limitLoss = null;
    }
  }

  function handleData(data) {
    if (!enabled || !data) return;
    if (('TotalWin' in data) && Array.isArray(data.Turns)) {
      if (data.BetID && data.BetID === lastBetID) return;
      lastBetID = data.BetID || null;
      lastData = data;
      session.spins++;
      if (data.Feature && data.Feature.FreeSpinRound) session.freeCount++;
      if (data.Balance !== undefined) {
        session.current = Number(data.Balance);
        if (session.initial === null) {
          session.initial = session.current -
            (Number(data.TotalWin || 0) - Number(data.TotalBet || 0));
        }
      }
      msgCount++;
      ensureBadge();
      if (badge) badge.textContent = '🔍 劇透已載入 v0.9.3｜訊息 ' + msgCount;
      ensurePanel();
      if (host) host.style.display = 'block';
      checkLimits();
      render();
      renderBanner();
    }
  }

  function handleMessage(event) {
    if (!enabled) return;
    if (typeof event.data !== 'string') {
      var blob = event.data instanceof Blob ? event.data : new Blob([event.data]);
      blob.text().then(function (text) { handleMessage({ data: text }); }).catch(function () {});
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

  try {
    var pageJSON = pageWindow.JSON;
    if (pageJSON && !pageJSON.__thorTigerSpoilerHooked) {
      var originalParse = pageJSON.parse;
      var hookedParse = function (text) {
        var result = originalParse.apply(this, arguments);
        try { handleData((result && (result.Data || result.data)) || result); } catch (e) {}
        return result;
      };
      hookedParse.__thorTigerSpoilerHooked = true;
      pageJSON.parse = hookedParse;
    }
  } catch (e) {}

  // 遊戲若重建畫面把工具清掉，自動補回來
  setInterval(function () {
    if (!document.body) return;
    if (host && !host.isConnected) { host = null; els = {}; }
    try { ensurePanel(); } catch (e) {
      host = null; els = {};
      if (badge) badge.textContent = '🔍 劇透錯誤：' + e.message;
    }
    ensureBadge();
    if (host && !host.isConnected) document.body.append(host);
    if (badge && !badge.isConnected) document.body.append(badge);
    if (banner && !banner.isConnected) document.body.append(banner);
  }, 1000);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { ensurePanel(); ensureBadge(); });
  } else {
    ensurePanel();
    ensureBadge();
  }
})();
