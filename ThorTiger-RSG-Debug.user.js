// ==UserScript==
// @name         雷神之虎｜RSG 訊息診斷（測試）
// @namespace    https://seth-tiger.github.io/
// @version      0.1.0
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

  function preview(data) {
    var text;
    if (typeof data === 'string') text = data;
    else if (data instanceof ArrayBuffer) {
      var bytes = new Uint8Array(data);
      text = '[binary ' + bytes.length + ' bytes] ' +
        Array.from(bytes.slice(0, 80)).map(function (b) {
          return b.toString(16).padStart(2, '0');
        }).join(' ');
      try { text += '\n文字: ' + new TextDecoder().decode(bytes.slice(0, 400)); } catch (e) {}
      return text;
    } else if (data && data.size !== undefined) return '[blob ' + data.size + ' bytes]';
    else text = String(data);
    // 遮掉長字串（token 等）
    text = text.replace(/[A-Za-z0-9+/=_-]{32,}/g, '<長字串已遮>');
    return text.slice(0, 900);
  }

  function show(kind, data) {
    count++;
    ensurePanel();
    if (panel) panel.textContent = 'RSG 診斷｜訊息 ' + count + '｜' + kind + '\n' + preview(data);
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

  setInterval(ensurePanel, 1000);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensurePanel);
  } else ensurePanel();
})();
