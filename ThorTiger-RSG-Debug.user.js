// ==UserScript==
// @name         雷神之虎｜RSG 訊息診斷（測試）
// @namespace    https://seth-tiger.github.io/
// @version      0.4.0
// @description  診斷 RSG 遊戲回傳訊息格式，判斷能否做遊戲劇透。只讀取、不修改。
// @match        https://gameweb.rsgaming955.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming966.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming999.com/Web/SlotGame5*
// @run-at       document-start
// @grant        unsafeWindow
// ==/UserScript==

(function () {
  'use strict';
  var W = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
  var count = 0;
  var panel = null;

  function ensurePanel() {
    if (panel || !document.body) return;
    panel = document.createElement('div');
    panel.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:2147483647;' +
      'background:rgba(7,21,34,.95);color:#e0efff;border:1px solid #79c8ff;border-radius:10px;' +
      'padding:10px;font:12px/1.6 monospace;max-width:520px;max-height:45vh;overflow:auto;white-space:pre-wrap;word-break:break-all';
    panel.textContent = 'RSG 診斷已載入，等待訊息…';
    document.body.append(panel);
  }

  function structure(text) {
    var lines = ['長度 ' + text.length];
    lines.push('開頭字元: ' + text.slice(0, 12).replace(/[A-Za-z0-9]/g, 'x'));
    lines.push('含 { : ' + text.includes('{') + '｜含 " : ' + text.includes('"') +
      '｜點號數: ' + (text.match(/\./g) || []).length +
      '｜冒號數: ' + (text.match(/:/g) || []).length);
    try {
      var obj = JSON.parse(text);
      lines.push('JSON 欄位: ' + Object.keys(obj).join(', '));
      return lines.join('\n');
    } catch (e) {}
    // 試 base64 解碼
    try {
      var bin = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      lines.push('base64 解碼後 ' + bytes.length + ' bytes');
      lines.push('前80 bytes: ' + Array.from(bytes.slice(0, 80)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join(' '));
      var txt = new TextDecoder().decode(bytes.slice(0, 300));
      lines.push('文字預覽: ' + txt.replace(/[^\x20-\x7e]/g, '.').slice(0, 200));
    } catch (e) {
      lines.push('不是 base64');
    }
    return lines.join('\n');
  }

  function preview(data) {
    if (typeof data === 'string') return structure(data);
    if (data instanceof ArrayBuffer) {
      var bytes = new Uint8Array(data);
      var text = '[binary ' + bytes.length + ' bytes] ' +
        Array.from(bytes.slice(0, 80)).map(function (b) {
          return b.toString(16).padStart(2, '0');
        }).join(' ');
      try { text += '\n文字: ' + new TextDecoder().decode(bytes.slice(0, 400)); } catch (e) {}
      return text;
    }
    if (data && data.size !== undefined) return '[blob ' + data.size + ' bytes]';
    return String(data).slice(0, 300);
  }

  var wsCount = 0;
  function show(kind, data) {
    wsCount++;
    ensurePanel();
    if (panel && !panel.dataset.json) {
      panel.textContent = 'RSG 診斷｜WS 訊息 ' + wsCount + '（加密）\n等待解密後 JSON…轉一局看看';
    }
  }

  var OrigWS = W.WebSocket;
  function HookedWS(url, protocols) {
    var ws = protocols ? new OrigWS(url, protocols) : new OrigWS(url);
    ws.addEventListener('message', function (ev) { show('WS 收到', ev.data); });
    var origSend = ws.send.bind(ws);
    ws.send = function (data) { show('WS 送出', data); return origSend(data); };
    return ws;
  }
  HookedWS.prototype = OrigWS.prototype;
  HookedWS.CONNECTING = OrigWS.CONNECTING;
  HookedWS.OPEN = OrigWS.OPEN;
  HookedWS.CLOSING = OrigWS.CLOSING;
  HookedWS.CLOSED = OrigWS.CLOSED;
  W.WebSocket = HookedWS;

  // 攔截解密後的 JSON（如果遊戲解密後有 JSON.parse）
  var origParse = W.JSON.parse;
  W.JSON.parse = function (text) {
    var result = origParse.apply(this, arguments);
    try {
      if (typeof text === 'string' && text.length > 80 && result && typeof result === 'object') {
        count++;
        ensurePanel();
        if (panel) {
          panel.dataset.json = '1';
          panel.textContent = 'RSG 診斷｜訊息 ' + count + '｜JSON.parse 長度 ' + text.length +
            '\n欄位: ' + Object.keys(result).join(', ') +
            '\n預覽: ' + text.replace(/[A-Za-z0-9+/=_-]{32,}/g, '<長字串已遮>').slice(0, 700);
        }
      }
    } catch (e) {}
    return result;
  };

  setInterval(ensurePanel, 1000);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensurePanel);
  } else ensurePanel();
})();
