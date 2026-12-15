// ==UserScript==
// @name         雷神之虎｜遊戲劇透（測試版）
// @namespace    https://seth-tiger.github.io/spoiler
// @version      1.6.22
// @description  按下轉動後，提早顯示伺服器已回傳的本局結果（贏分／倍率／免費遊戲）。只讀取、不修改任何遊戲資料。
// @match        https://seth-tiger.github.io/rg.html*
// @match        https://seth-tiger.github.io/rsg.html*
// @match        https://rggo5269.com/*
// @match        https://casino.rgslotgame.com/*
// @match        https://rgslotgame.com/*
// @match        https://gameweb.rsgaming955.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming966.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming999.com/Web/SlotGame5*
// @grant        unsafeWindow
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM.getValue
// @grant        GM.setValue
// @run-at       document-start
// @downloadURL  https://seth-tiger.github.io/ThorTiger-Spoiler.user.js
// @updateURL    https://seth-tiger.github.io/ThorTiger-Spoiler.user.js
// ==/UserScript==

(function () {
  'use strict';

  // ===== 富遊電子入口藍框提示（像 RSG）=====
  var GUIDE_KEY='thor_fuyou_guide_v1';
  var GUIDE_GAMES={game2:'戰神賽特Ⅰ',seth:'戰神賽特Ⅱ',game3:'屠龍勇者',game4:'魔龍傳奇',game5:'忍',game6:'爆爆怪妞',game7:'大法師',game8:'搖滾派對'};
  function guideSet(v){try{if(typeof GM_setValue==='function')GM_setValue(GUIDE_KEY,v);else if(typeof GM!=='undefined'&&GM.setValue)GM.setValue(GUIDE_KEY,v);else localStorage.setItem(GUIDE_KEY,JSON.stringify(v));}catch(e){}}
  function guideGet(cb){try{if(typeof GM_getValue==='function'){var v=GM_getValue(GUIDE_KEY,null);if(v&&v.then)v.then(cb);else cb(v);}else if(typeof GM!=='undefined'&&GM.getValue){GM.getValue(GUIDE_KEY,null).then(cb);}else cb(JSON.parse(localStorage.getItem(GUIDE_KEY)||'null'));}catch(e){cb(null);}}
  if(location.hostname==='seth-tiger.github.io'&&location.pathname==='/rsg.html'){guideSet(null);return;}
  if(location.hostname==='seth-tiger.github.io'&&location.pathname==='/rg.html'){
    // 只記錄選了哪款遊戲，不攔截點擊：不 preventDefault、不 stopPropagation，
    // 頁面原本的 onclick 跳轉照常執行，進富遊大廳後藍框才知道要框哪款。
    document.addEventListener('click',function(e){
      var btn=e.target&&e.target.closest?e.target.closest('#seth'):null;
      if(btn)guideSet({game:GUIDE_GAMES.seth,expires:Date.now()+30*60*1000});
    },true);
    return;
  }
  if(location.hostname==='rggo5269.com'||(/rgslotgame\.com$/.test(location.hostname)&&!/game=/.test(location.search))){
    guideGet(function(sel){
      if(!sel||!sel.game||sel.expires<Date.now())return;
      window.__thorFuyouGuide=true;try{localStorage.setItem('thor_fuyou_guide_active',String(sel.expires))}catch(e){}
      var gameName=sel.game;
      function start(){
        var style=document.createElement('style');
        style.textContent='.thor-guide-focus{outline:4px solid #00f5ff!important;outline-offset:2px!important;box-shadow:0 0 16px 4px #00eaff!important;border-radius:6px}';
        document.head.append(style);
        var label=document.createElement('div'),close=document.createElement('button');
        label.style.cssText='position:fixed;z-index:2147483646;background:#06354b;color:#bfffff;border:2px solid #00f5ff;border-radius:9px;padding:8px 12px;font:bold 16px system-ui;box-shadow:0 0 15px #00d5ff88;pointer-events:none;white-space:nowrap';
        close.type='button';close.textContent='取消提示';
        close.style.cssText='position:fixed;bottom:12px;right:12px;z-index:2147483647;background:#10233e;color:#e0efff;border:1px solid #80c5ff;border-radius:8px;padding:8px 12px;font:13px system-ui';
        var frame=document.createElement('div');frame.style.cssText='position:fixed;z-index:2147483645;border:4px solid #00f5ff;border-radius:10px;box-shadow:0 0 14px 3px #00eaff,0 0 28px 5px #009dff99;pointer-events:none';document.body.append(frame,label,close);
        var target=null,active=true,scheduled=false,step=1;document.addEventListener('click',function(e){var el=e.target.closest&&e.target.closest('a,button,li,[role=button],div,span');if(el&&(el.textContent||'').replace(/\s+/g,'')==='電子')step=2;},true);
        var norm=function(s){return (s||'').replace(/\s+/g,'').trim();};
        var visible=function(e){var b=e.getBoundingClientRect();if(b.width<2||b.height<2||b.bottom<=0||b.top>=innerHeight||b.right<=0||b.left>=innerWidth)return false;for(var a=e;a&&a!==document.documentElement;a=a.parentElement){var s=getComputedStyle(a);if(s.visibility==='hidden'||s.display==='none'||Number(s.opacity)<.05)return false;var r=a.getBoundingClientRect();if(/hidden|clip|scroll|auto/.test(s.overflowY)&&(b.top>=r.bottom||b.bottom<=r.top))return false;}var x=Math.max(0,Math.min(innerWidth-1,b.left+b.width/2)),y=Math.max(0,Math.min(innerHeight-1,b.top+b.height/2));var hit=document.elementFromPoint(x,y);return !!hit&&(e.contains(hit)||hit.contains(e));};
        function position(){if(!target||!target.isConnected){label.hidden=true;frame.hidden=true;return;}var b=target.getBoundingClientRect();label.hidden=b.bottom<0||b.top>innerHeight;frame.hidden=true;if((target.textContent||'').replace(/\s+/g,'')==='富遊電子'){var rsg=findExact('RSG電子'),qt=findExact('QT電子'),cx=b.left+b.width/2,cy=b.bottom;if(rsg&&qt){var rb=rsg.getBoundingClientRect(),qb=qt.getBoundingClientRect(),gap=(qb.left+qb.width/2)-(rb.left+rb.width/2);if(gap>60&&gap<320){cx=(rb.left+rb.width/2)-gap;cy=rb.bottom;}}var fw=150;frame.style.left=(cx-fw/2)+'px';frame.style.top=(cy-135)+'px';frame.style.width=(fw-8)+'px';frame.style.height='128px';}else{frame.style.left=(b.left-5)+'px';frame.style.top=(b.top-5)+'px';frame.style.width=(b.width+2)+'px';frame.style.height=(b.height+2)+'px';}var w=label.offsetWidth||220;label.style.left=Math.max(4,Math.min(innerWidth-w-4,b.left+b.width/2-w/2))+'px';label.style.top=(b.top<90?b.bottom+8:Math.max(4,b.top-48))+'px';}
        function findExact(text,topMax){
          var all=[].slice.call(document.querySelectorAll('a,button,li,div,span,p,img'));
          return all.filter(function(e){return visible(e)&&norm(e.tagName==='IMG'?e.alt:e.textContent)===norm(text)&&(!topMax||e.getBoundingClientRect().top<topMax);})
            .sort(function(a,b){return a.getBoundingClientRect().width-b.getBoundingClientRect().width;})[0]||null;
        }
        function wrapCard(el){
          var base=el.getBoundingClientRect(),mobile=innerWidth<768,maxWidth=mobile?innerWidth*.55:Math.min(350,innerWidth*.35),best=el;
          for(var a=el.parentElement,depth=0;a&&a!==document.body&&depth<7;a=a.parentElement,depth++){
            var b=a.getBoundingClientRect();
            if(b.width>maxWidth||b.height>(mobile?innerWidth*.65:240))break;
            if(!visible(a))continue;
            if(b.width>=base.width*.95&&b.height>=base.height&&b.height>=b.width*.55&&b.height<=b.width*1.6){
              var names=(a.textContent||'').replace(/\s+/g,'');
              if(!/(RSG電子|QT電子|BNG電子|ZG電子|DB電子)/i.test(names.replace('富遊電子','')))best=a;
            }
          }
          if(best===el){var wrap=el.closest('a,button,li,[role=button]');if(wrap&&visible(wrap)&&wrap.getBoundingClientRect().width<=maxWidth)best=wrap;}
          return best;
        }
        function locate(){
          if(!active)return;
          if(/\/entry\/login/.test(location.pathname)||[].slice.call(document.querySelectorAll('input[type=password]')).some(visible)){
            if(target){target.classList.remove('thor-guide-focus');target=null;}label.hidden=true;return;
          }
          var next=null,msg='';
          var gameEl=findExact(gameName)||findExact(gameName.replace('Ⅰ','I').replace('Ⅱ','II'));if(!gameEl){var key=gameName.replace('Ⅱ','2').replace('Ⅰ','');gameEl=[].slice.call(document.querySelectorAll('a,button,li,div,span,p')).filter(function(e){return visible(e)&&(e.textContent||'').replace(/\s+/g,'').indexOf(key)>-1;}).sort(function(a,b){return a.getBoundingClientRect().width-b.getBoundingClientRect().width;})[0]||null;}
          if(!gameEl&&gameName.indexOf('戰神賽特')===0){
            var imgs=[].slice.call(document.querySelectorAll('img[alt]'));
            gameEl=imgs.filter(function(i){return visible(i)&&/戰神賽特/.test(i.alt)&&((gameName.indexOf('Ⅱ')>-1)==/2|Ⅱ/.test(i.alt));})[0]||null;
          }
          var provider=findExact('富遊電子');
          var nav=findExact('電子',140);
          if(gameEl){next=wrapCard(gameEl);msg='▼ 請選擇此遊戲：'+gameName;}
          else if(step===1&&nav){next=nav.closest('a,button,li,[role=button]')||nav;msg='▼ 步驟 1：電子';}
          else if(provider){next=wrapCard(provider);msg='▼ 步驟 2：富遊電子';}
          else if(nav){next=nav.closest('a,button,li,[role=button]')||nav;msg='▼ 步驟 1：電子';}
          if(!next){label.hidden=true;if(target){target.classList.remove('thor-guide-focus');target=null;}return;}
          if(next!==target){
            if(target)target.classList.remove('thor-guide-focus');
            target=next;target.classList.add('thor-guide-focus');
            if(gameEl)target.scrollIntoView({block:'center',behavior:'auto'});
          }
          if(label.textContent!==msg)label.textContent=msg;
          position();
        }
        function schedule(){if(!active||scheduled)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;locate();});}
        var observer=new MutationObserver(schedule);
        observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style','alt']});
        function clear(){active=false;observer.disconnect();if(target)target.classList.remove('thor-guide-focus');label.remove();close.remove();frame.remove();window.removeEventListener('scroll',position,true);window.removeEventListener('resize',schedule);}
        close.onclick=function(){guideSet(null);clear();};
        window.addEventListener('scroll',position,true);
        window.addEventListener('resize',schedule);
        document.addEventListener('click',schedule,true);
        window.addEventListener('pagehide',clear,{once:true});
        locate();
      }
      if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
    });
    return;
  }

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
    13: [1000, 1541], 14: [1728, 0], 15: [1000, 1741]
  };
  // 倍率球依等級：<10 綠、<50 藍、<100 紫、>=100 紅（與遊戲相同）
  var BALL_ATLAS = {
    14: { 1: [1728, 0], 2: [1728, 200], 3: [1728, 400], 4: [1728, 600] },
    15: { 1: [1000, 1741], 2: [1200, 1541], 3: [1200, 1741], 4: [1400, 1541] }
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
  var stopSentFor = null;
  var signalTargets = {};
  var signalCounts = {};
  var signalStopFor = null;
  var SIGNAL_SYMBOLS = [
    ['10', 'SCATTER'], ['11', '特殊SCATTER'], ['12', '男賽特'], ['13', '女賽特'],
    ['1', '眼睛'], ['2', '蛇'], ['3', '弓箭'], ['4', '彎刀'],
    ['5', '黃寶石'], ['6', '紅寶石'], ['7', '紫寶石'], ['8', '藍寶石'], ['9', '綠寶石'],
    ['ball_1', '綠色倍數球'], ['ball_2', '藍色倍數球'],
    ['ball_3', '紫色倍數球'], ['ball_4', '紅色倍數球']
  ];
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
    ['main', 'data', 'board', 'result', 'signal', 'room'].forEach(function (key) {
      if (els[key]) els[key].hidden = key !== name;
    });
    if (name === 'signal') renderSignal();
    if (name === 'room') renderRoom();
    render();
  }

  // 點遊戲畫面的「停止自動」按鈕（設計座標 950,1595／1080x1920，查自遊戲程式）
  function clickStopAuto() {
    var canvas = document.querySelector('canvas');
    if (!canvas) return false;
    var rect = canvas.getBoundingClientRect();
    var scale = Math.min(rect.width / 1080, rect.height / 1920);
    var x = rect.left + (rect.width - 1080 * scale) / 2 + 950 * scale;
    var y = rect.top + (rect.height - 1920 * scale) / 2 + 1595 * scale;
    ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (type) {
      var ev;
      try {
        ev = new PointerEvent(type, {
          bubbles: true, cancelable: true, clientX: x, clientY: y,
          pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0
        });
      } catch (e) {
        ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 });
      }
      canvas.dispatchEvent(ev);
    });
    return true;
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
    } else if (lastData && lastData.FreeSpin &&
        (lastData.FreeSpin.RestFreeSpin || lastData.FreeSpin.CumulativeWin)) {
      var fs = lastData.FreeSpin;
      extra = '<div style="font-size:13px;color:#7ee2a0">🎰 免遊累計 ' +
        fmt(fs.CumulativeWin) + '｜剩餘 ' + fmt(fs.RestFreeSpin) + ' 局</div>';
      if (!fs.RestFreeSpin) {
        extra = '<div style="font-size:15px;color:#7ee2a0;font-weight:900">🎰 免費遊戲總結 ' +
          fmt(fs.CumulativeWin) + '</div>';
      }
    }
    banner.innerHTML = '<div style="color:#ffb3c7;font-weight:700">📢 下輪開獎結果</div>' +
      '<div style="color:#ffd75e;font-size:26px;font-weight:900;line-height:1.2">' + amount + '</div>' + extra;
    banner.style.display = 'block';
  }

  function ensureBadge() {
    if (!/game=/.test(location.href)) return;
    if (badge || !document.body) return;
    badge = el('div', null, '🔍 劇透已載入 v1.6.22');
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
    if (!/game=/.test(location.href)) return;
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
     ['result', '🔍', '劇透'], ['room', '🏆', '房號'],
     ['home', '🏠', '首頁'], ['signal', '🔔', '訊號']].forEach(function (tool) {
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
    boardPanel.hidden = true;
    var boardLine = el('div', 'tt-topline');
    els.boardTitle = el('strong', null, '✦ 雷神之虎 盤面監測');
    boardLine.append(els.boardTitle);
    var boardBack = el('button', 'tt-btn', '−');
    boardBack.onclick = function () { showView('main'); };
    boardLine.append(boardBack);
    boardPanel.append(boardLine);
    els.boardGame = el('div', null, '🎮 遊戲類別｜—');
    els.boardGame.style.cssText = 'margin:10px 0;border:1px solid #79c8ff;border-radius:10px;' +
      'padding:10px;font-weight:700;color:#a9dbff';
    boardPanel.append(els.boardGame);
    els.boardState = el('div', 'tt-summary', '等待轉動盤面');
    boardPanel.append(els.boardState);
    var meter = el('div');
    meter.style.cssText = 'border:1px solid #345778;background:#142b43;border-radius:10px;padding:10px;margin:9px 0;text-align:center';
    meter.innerHTML =
      '<strong id="tt-board-index">盤面分析 —</strong>' +
      '<progress id="tt-board-bar" max="100" value="0" style="width:100%;accent-color:#69baff;height:12px"></progress>' +
      '<strong id="tt-board-cascade" style="display:block;margin-top:6px">本輪連消估計 —</strong>' +
      '<div id="tt-board-coverage" style="font-size:10px;margin-top:3px">辨識進度 0 / 30</div>' +
      '<div style="display:flex;align-items:center;justify-content:flex-start;gap:8px;margin-top:6px;flex-wrap:wrap">' +
      '<label style="display:flex;align-items:center;gap:3px;font-size:10px;white-space:nowrap">連消門檻 ' +
      '<select id="tt-cascade-limit" style="background:#10233e;color:#e0efff;border:1px solid #79c8ff;border-radius:5px;max-width:64px;font-size:10px">' +
      '<option value="0" selected>不設定</option><option value="1">1次</option><option value="2">2次</option>' +
      '<option value="3">3次</option><option value="4">4次</option><option value="5">5次</option></select></label>' +
      '<label style="display:flex;align-items:center;gap:3px;font-size:10px;white-space:nowrap">指數門檻 ' +
      '<select id="tt-index-limit" style="background:#10233e;color:#e0efff;border:1px solid #79c8ff;border-radius:5px;max-width:64px;font-size:10px">' +
      '<option value="0" selected>不設定</option><option value="60">60%</option><option value="70">70%</option>' +
      '<option value="80">80%</option><option value="90">90%</option><option value="100">100%</option></select></label></div>' +
      '<label style="display:flex;align-items:center;gap:5px;font-size:11px;margin-top:6px;text-align:left">' +
      '<input id="tt-board-pause" type="checkbox">達任一門檻停止自動轉動</label>' +
      '<div id="tt-board-pause-status" style="font-size:10px;color:#a9dbff;margin-top:4px">尚未啟用</div>';
    boardPanel.append(meter);
    els.boardGrid = el('div');
    boardPanel.append(els.boardGrid);
    addGrip(boardPanel);
    els.board = boardPanel;
    boardPanel.querySelector('#tt-board-pause').onchange = function (e) {
      var status = boardPanel.querySelector('#tt-board-pause-status');
      var cl = Number(boardPanel.querySelector('#tt-cascade-limit').value);
      var il = Number(boardPanel.querySelector('#tt-index-limit').value);
      if (e.target.checked && !cl && !il) {
        e.target.checked = false;
        status.textContent = '請先設定至少一項門檻';
        return;
      }
      status.textContent = e.target.checked ? '監控中｜任一門檻達標自動停止' : '尚未啟用';
    };

    // 符號訊號設定（280px）
    var signalPanel = el('section', 'tt-panel');
    signalPanel.style.width = 'min(94vw, 440px)';
    signalPanel.style.position = 'fixed';
    signalPanel.style.right = '10px';
    signalPanel.style.top = '10px';
    signalPanel.style.zIndex = '2147483647';
    signalPanel.style.maxHeight = 'calc(100dvh - 24px)';
    signalPanel.style.fontSize = '16px';
    signalPanel.style.overflowY = 'scroll';
    signalPanel.style.overscrollBehavior = 'contain';
    signalPanel.style.touchAction = 'pan-y';
    signalPanel.style.scrollbarWidth = 'thin';
    signalPanel.addEventListener('wheel', function (e) { e.stopPropagation(); }, { passive: true });
    signalPanel.hidden = true;
    var signalLine = el('div', 'tt-topline');
    signalLine.append(el('strong', null, '🔔 雷神之虎｜符號訊號設定'));
    var signalBack = el('button', 'tt-btn', '×');
    signalBack.onclick = function () { showView('main'); };
    signalLine.append(signalBack);
    signalPanel.append(signalLine);
    var warn = el('div', null, '建議不要使用加速模式效果更好');
    warn.style.cssText = 'border:1px solid #d4af37;color:#ffd75e;border-radius:8px;' +
      'padding:7px;text-align:center;font-size:11px;margin:8px 0';
    signalPanel.append(warn);
    var signalOpts = el('div');
    signalOpts.innerHTML =
      '<label style="display:block;font-size:12px;margin:4px 0">' +
      '<input id="tt-signal-remind" type="checkbox" checked> 顯示達標提醒</label>' +
      '<label style="display:block;font-size:12px;margin:4px 0">' +
      '<input id="tt-signal-stop" type="checkbox"> 達標時自動停止轉動</label>' +
      '<div id="tt-signal-status" style="border:1px solid #345778;border-radius:8px;' +
      'padding:7px;text-align:center;font-size:11px;color:#a9dbff;margin:8px 0">尚未設定條件</div>';
    signalPanel.append(signalOpts);
    els.signalList = el('div');
    els.signalList.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:5px';
    signalPanel.append(els.signalList);
    // 訊號面板自己的縮放把手（左下角拖曳）
    signalPanel.style.transformOrigin = 'top right';
    var signalScale = 1;
    try {
      var savedSignalScale = Number(localStorage.getItem('thor-signal-scale'));
      if (savedSignalScale >= 0.5 && savedSignalScale <= 1.5) signalScale = savedSignalScale;
    } catch (e) {}
    signalPanel.style.transform = 'scale(' + signalScale + ')';
    var signalGrip = el('div', null, '↙');
    signalGrip.style.cssText = 'position:absolute;bottom:6px;left:6px;width:32px;height:32px;z-index:5;' +
      'background:rgba(7,21,34,.85);border:1px solid #79c8ff;border-radius:8px;text-align:center;line-height:30px;' +
      'color:#79c8ff;font-size:18px;cursor:nwse-resize;touch-action:none;user-select:none';
    signalGrip.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      var startX = e.clientX;
      var startScale = signalScale;
      function move(ev) {
        signalScale = Math.max(0.5, Math.min(1.5, startScale + (startX - ev.clientX) / 220));
        signalPanel.style.transform = 'scale(' + signalScale + ')';
      }
      function up() {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        try { localStorage.setItem('thor-signal-scale', String(signalScale)); } catch (err) {}
      }
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
    signalPanel.append(signalGrip);
    els.signal = signalPanel;

    // 房號分析（固定面板，不受縮放影響）
    var roomPanel = el('section', 'tt-panel');
    roomPanel.style.width = 'min(94vw, 440px)';
    roomPanel.style.position = 'fixed';
    roomPanel.style.right = '10px';
    roomPanel.style.top = '10px';
    roomPanel.style.zIndex = '2147483647';
    roomPanel.style.maxHeight = 'calc(100dvh - 24px)';
    roomPanel.style.overflowY = 'scroll';
    roomPanel.style.overscrollBehavior = 'contain';
    roomPanel.style.touchAction = 'pan-y';
    roomPanel.hidden = true;
    var roomBack = topline('×', function () { showView('main'); });
    roomPanel.append(roomBack);
    var roomTitle = el('div', null, '🏆 雷神之虎｜房號分析');
    roomTitle.style.cssText = 'font-size:17px;font-weight:900;color:#7ee2ff;margin:6px 0';
    roomPanel.append(roomTitle);
    els.roomBody = el('div', null, '等待選房資料…請停在選房畫面');
    els.roomBody.style.cssText = 'font-size:14px;line-height:1.6';
    roomPanel.append(els.roomBody);
    els.room = roomPanel;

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
    document.body.append(signalPanel);
    document.body.append(roomPanel);
    document.body.append(host);
    applyScale();
    render();
  }

  function changeValue() {
    return (session.initial !== null && session.current !== null)
      ? session.current - session.initial : null;
  }

  function signalIcon(key) {
    var xy = null;
    if (key.indexOf('ball_') === 0) xy = BALL_ATLAS[14][key.split('_')[1]];
    else xy = ATLAS_3045[key];
    if (!xy) return '<span style="font-size:22px">🎰</span>';
    return '<div style="width:42px;height:42px;background-image:url(' + ATLAS_URL + ');' +
      'background-size:477.9px 477.9px;background-position:-' + ((xy[0] + 10) * 0.2333) +
      'px -' + ((xy[1] + 10) * 0.2333) + 'px;background-repeat:no-repeat"></div>';
  }

  function renderSignal() {
    if (!els.signalList) return;
    els.signalList.innerHTML = SIGNAL_SYMBOLS.map(function (s) {
      var key = s[0];
      var target = signalTargets[key] || 0;
      var current = signalCounts[key] || 0;
      var hit = target > 0 && current === target;
      return '<div style="background:#0a2438;border:1px solid ' + (hit ? '#7ee2a0' : '#2b6ea8') +
        ';border-radius:12px;padding:8px">' +
        '<div style="display:flex;align-items:center;gap:6px">' + signalIcon(key) +
        '<b style="font-size:16px">' + s[1] + '</b></div>' +
        '<div style="font-size:14px;color:#a9dbff;margin:4px 0">目前 ' + current + ' 顆</div>' +
        '<div style="display:flex;align-items:center;gap:6px">' +
        '<button class="tt-btn" data-signal="' + key + '" data-delta="-1" style="flex:1;font-size:18px;padding:6px 0">−</button>' +
        '<b style="min-width:20px;text-align:center">' + target + '</b>' +
        '<button class="tt-btn" data-signal="' + key + '" data-delta="1" style="flex:1;font-size:18px;padding:6px 0">+</button>' +
        '</div></div>';
    }).join('');
    els.signalList.querySelectorAll('[data-signal]').forEach(function (btn) {
      btn.onclick = function () {
        var key = btn.dataset.signal;
        var next = (signalTargets[key] || 0) + Number(btn.dataset.delta);
        signalTargets[key] = Math.max(0, Math.min(30, next));
        renderSignal();
        updateSignalStatus();
      };
    });
  }

  function updateSignalStatus() {
    if (!els.signal) return;
    var status = els.signal.querySelector('#tt-signal-status');
    var active = SIGNAL_SYMBOLS.filter(function (s) { return (signalTargets[s[0]] || 0) > 0; });
    if (!active.length) { status.textContent = '尚未設定條件'; return; }
    status.textContent = '監控中：' + active.map(function (s) {
      return s[1] + ' = ' + signalTargets[s[0]] + ' 顆';
    }).join('、');
  }

  function checkSignal(data) {
    renderSignal();
    if (!els.signal) return;
    var remind = els.signal.querySelector('#tt-signal-remind').checked;
    var autoStop = els.signal.querySelector('#tt-signal-stop').checked;
    var hits = SIGNAL_SYMBOLS.filter(function (s) {
      return (signalTargets[s[0]] || 0) > 0 && (signalCounts[s[0]] || 0) === signalTargets[s[0]];
    });
    if (!hits.length) { updateSignalStatus(); return; }
    var names = hits.map(function (s) { return s[1] + ' ' + signalCounts[s[0]] + ' 顆'; }).join('、');
    var status = els.signal.querySelector('#tt-signal-status');
    status.textContent = '✅ 達標：' + names;
    if (remind) {
      ensureBanner();
      if (banner) {
        banner.innerHTML = '<div style="color:#7ee2a0;font-weight:900;font-size:18px">🔔 符號達標</div>' +
          '<div style="font-size:14px">' + names + '</div>';
        banner.style.display = 'block';
      }
    }
    if (autoStop && signalStopFor !== data.BetID) {
      signalStopFor = data.BetID;
      setTimeout(clickStopAuto, 800);
    }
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
    els.boardTitle.textContent = '✦ 雷神之虎 盤面監測';
    els.boardGame.textContent = '🎮 遊戲類別｜' + (is3045 ? '👁 戰神賽特2' : 'RG 電子');
    els.boardGame.style.borderColor = '#79c8ff';
    els.boardGame.style.color = '#a9dbff';
    var turns = data.Turns;
    var symbols = Array.isArray(turns) && turns.length ? turns[turns.length - 1].Symbols : null;
    if (Array.isArray(symbols) && symbols.length) {
      var counts = {};
      var multMap = turns[turns.length - 1].Multiplier || {};
      symbols.flat().forEach(function (id, idx) {
        var key = id;
        if (id === 14 || id === 15) {
          var val = Number(multMap[idx] || multMap[String(idx)] || 0);
          var lv = val < 10 ? 1 : val < 50 ? 2 : val < 100 ? 3 : 4;
          key = id + '_' + lv;
        }
        counts[key] = (counts[key] || 0) + 1;
      });
      var sorted = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
      // 與 RSG 版相同公式：pairs = Σ n(n-1)，分數 50–100
      signalCounts = {};
      Object.keys(counts).forEach(function (k) {
        var parts = String(k).split('_');
        if ((parts[0] === '14' || parts[0] === '15') && parts[1]) {
          signalCounts['ball_' + parts[1]] = (signalCounts['ball_' + parts[1]] || 0) + counts[k];
        } else {
          signalCounts[parts[0]] = (signalCounts[parts[0]] || 0) + counts[k];
        }
      });
      checkSignal(data);
      var pairs = sorted.reduce(function (sum, id) { return sum + counts[id] * (counts[id] - 1); }, 0);
      var score = Math.max(50, Math.min(100, Math.round(50 + 50 * (pairs - 36) / 134)));
      var cascade = Math.max(0, turns.length - 1);
      els.boardState.innerHTML = '<span style="color:#7ee2a0">● 已完成盤面偵測｜' +
        (is3045 ? '戰神賽特2' : 'RG 電子') + '</span>';
      var tiles = sorted.map(function (key) {
        var id = String(key).split('_')[0];
        var lv = String(key).split('_')[1];
        var icon;
        var xy = is3045 && lv && BALL_ATLAS[id] ? BALL_ATLAS[id][lv]
          : is3045 ? ATLAS_3045[id] : null;
        if (xy) {
          icon = '<div style="width:52px;height:52px;margin:0 auto;background-image:url(' + ATLAS_URL + ');' +
            'background-size:591.7px 591.7px;background-position:-' + ((xy[0] + 10) * 0.2889) +
            'px -' + ((xy[1] + 10) * 0.2889) + 'px;background-repeat:no-repeat"></div>';
        } else {
          icon = '<div style="font-size:30px;line-height:52px">🎰</div>';
        }
        return '<div style="background:#0a2438;border:1px solid #2b6ea8;border-radius:12px;' +
          'padding:9px 3px;text-align:center">' + icon +
          '<b style="color:#7ee2ff;font-size:20px">×' + counts[key] + '</b></div>';
      }).join('');
      els.boardGrid.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px">' + tiles + '</div>';
      var q = function (id) { return els.board.querySelector(id); };
      q('#tt-board-index').textContent = '盤面分析 ' + score + ' 分';
      q('#tt-board-bar').value = score;
      q('#tt-board-cascade').textContent = '本輪連消估計 ' + cascade + ' 次';
      q('#tt-board-coverage').textContent = '已辨識 ' + symbols.flat().length + ' / 30 格';
      var pauseBox = q('#tt-board-pause');
      if (pauseBox.checked) {
        var cl2 = Number(q('#tt-cascade-limit').value);
        var il2 = Number(q('#tt-index-limit').value);
        var hit = (cl2 > 0 && cascade >= cl2) ? '連消' : (il2 > 0 && score >= il2) ? '指數' : null;
        if (hit && stopSentFor !== data.BetID) {
          stopSentFor = data.BetID;
          pauseBox.checked = false;
          q('#tt-board-pause-status').textContent = '⚠️ ' + hit + '達標｜正在停止自動轉動';
          setTimeout(function () {
            var ok = clickStopAuto();
            var st = els.board && els.board.querySelector('#tt-board-pause-status');
            if (st) st.textContent = ok ? '✅ ' + hit + '達標｜已停止自動轉動' : '⚠️ 找不到遊戲畫面，請手動停止';
          }, 800);
        } else if (!hit) {
          q('#tt-board-pause-status').textContent = '監控中｜任一門檻達標自動停止';
        }
      }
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
    var hit = null;
    if (limitGain !== null && change >= limitGain) hit = '止盈 +' + fmt(change);
    else if (limitLoss !== null && change <= -limitLoss) hit = '止損 ' + fmt(change);
    if (hit) {
      limitGain = null;
      limitLoss = null;
      els.limitStatus.textContent = '🛡️ 已達' + hit + '｜正在停止自動轉動';
      setTimeout(function () {
        var ok = clickStopAuto();
        if (els.limitStatus) {
          els.limitStatus.textContent = ok
            ? '✅ 已達' + hit + '｜已停止自動轉動'
            : '⚠️ 已達' + hit + '，請手動停止';
        }
      }, 800);
    }
  }

  var roomData = null;
  var roomPrev = null;
  try { roomPrev = JSON.parse(localStorage.getItem('thor-room-prev') || 'null'); } catch (e) {}
  var roomSavedAt = 0;

  function clickDesign(x, y) {
    var canvas = document.querySelector('canvas');
    if (!canvas) return false;
    var rect = canvas.getBoundingClientRect();
    var scale = Math.min(rect.width / 1080, rect.height / 1920);
    var cx = rect.left + (rect.width - 1080 * scale) / 2 + x * scale;
    var cy = rect.top + (rect.height - 1920 * scale) / 2 + y * scale;
    function fire(type) {
      var ev;
      try {
        ev = new PointerEvent(type, { bubbles: true, clientX: cx, clientY: cy,
          pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0,
          buttons: type === 'pointerdown' ? 1 : 0 });
      } catch (e) {
        ev = new MouseEvent(type, { bubbles: true, clientX: cx, clientY: cy });
      }
      canvas.dispatchEvent(ev);
    }
    fire('pointerdown');
    fire('mousedown');
    setTimeout(function () {
      fire('pointerup');
      fire('mouseup');
      fire('click');
    }, 90);
    return true;
  }

  // 一鍵進房：模擬點翻頁箭頭→點機台→點選台（座標查自遊戲程式）
  function enterRoom(id) {
    if (!roomData) return;
    var list = Object.keys(roomData);
    var idx = list.indexOf(String(id));
    if (idx < 0) return;
    var col = Math.floor(idx / 5);
    var row = idx % 5;
    var pages = Math.floor(col / 5);
    var step = 0;
    var timer = setInterval(function () {
      step++;
      if (step <= 20) { clickDesign(39, 932); return; }        // 回到第一頁
      if (step <= 20 + pages) { clickDesign(1040, 932); return; } // 翻到目標頁
      clearInterval(timer);
      setTimeout(function () {
        clickDesign(165.5 + 189.5 * (col % 5), 436 + 240.5 * row);
        setTimeout(function () { clickDesign(958, 1823); }, 900);
      }, 600);
    }, 550);
  }

  function renderRoom() {
    if (!els.roomBody) return;
    if (!roomData) {
      els.roomBody.textContent = '等待選房資料…請停在選房畫面';
      return;
    }
    var rows = Object.keys(roomData).map(function (id) {
      var m = roomData[id] || {};
      var pct = m.Bet > 0 ? m.Win / m.Bet * 100 : 0;
      var score = Math.max(50, Math.min(100, Math.round(50 + 50 * Math.log(Math.max(pct, 1) / 50) / Math.log(80))));
      var prev = roomPrev && roomPrev[id];
      var prevScore = prev ? Math.max(50, Math.min(100, Math.round(50 + 50 * Math.log(Math.max(prev, 1) / 50) / Math.log(80)))) : null;
      var delta = prevScore !== null ? score - prevScore : null;
      return { id: id, pct: pct, score: score, bet: m.Bet || 0, win: m.Win || 0,
        occupied: !!m.Occupied, live: !!m.Anchor, delta: delta };
    }).sort(function (a, b) { return b.score - a.score || b.pct - a.pct; });
    rows = rows.filter(function (r) { return !r.occupied; });
    var top = rows.filter(function (r) { return r.score >= 75; }).slice(0, 3);
    var html = '<div style="background:#0a2438;border:1px solid #ffd75e;border-radius:12px;' +
      'padding:8px 10px;margin-bottom:8px">⭐ 推薦關注：' +
      (top.length ? top.map(function (r) {
        return '<b style="color:#ffd75e">' + r.id + ' 號 ' + r.score + '%</b>';
      }).join('、') : '目前沒有 75% 以上的空房') +
      '</div>';
    html += rows.slice(0, 10).map(function (r, i) {
      var arrow = !r.delta ? '' : r.delta > 0
        ? ' <span style="color:#7ee2a0">▲' + r.delta + '</span>'
        : ' <span style="color:#ff9d9d">▼' + Math.abs(r.delta) + '</span>';
      return '<div style="display:flex;justify-content:space-between;gap:6px;' +
        'padding:10px 8px;border-bottom:1px solid #1d4a6b;font-size:16px">' +
        '<span>' + (i + 1) + '. <b style="font-size:19px">' + r.id + ' 號</b>' +
        (r.live ? ' <span style="color:#ff9d9d">Live</span>' : '') +
        (r.occupied ? '' : ' <span style="color:#7ee2a0">空台</span>') + '</span>' +
        '<span><b style="color:' + (r.score >= 75 ? '#7ee2a0' : '#dff3ff') +
        ';font-size:19px">' + r.score + '%</b>' + arrow +
        '</span></div>';
    }).join('');
    els.roomBody.innerHTML = html;
  }

  // 一進遊戲就抓餘額（登入回傳裡的 Balance），不用等轉一次
  function captureBalance(obj, depth) {
    if (!obj || typeof obj !== 'object' || depth > 4) return false;
    var keys = ['Balance', 'PlayerBalance', 'Credit', 'Money', 'Wallet'];
    for (var i = 0; i < keys.length; i++) {
      var v = obj[keys[i]];
      if (v !== undefined && v !== null && isFinite(Number(v)) && Number(v) > 0) {
        if (session.initial === null) {
          session.initial = Number(v);
          session.current = Number(v);
          ensurePanel();
          render();
        }
        return true;
      }
    }
    return Object.keys(obj).some(function (k) { return captureBalance(obj[k], depth + 1); });
  }

  function handleData(data) {
    if (!enabled || !data) return;
    if (session.initial === null && !('TotalWin' in data)) captureBalance(data, 0);
    if (data.MachineState && typeof data.MachineState === 'object') {
      roomData = data.MachineState;
      var now = Date.now();
      if (now - roomSavedAt > 60000) {
        roomSavedAt = now;
        var snap = {};
        Object.keys(roomData).forEach(function (id) {
          var m = roomData[id] || {};
          if (m.Bet > 0) snap[id] = m.Win / m.Bet * 100;
        });
        try { localStorage.setItem('thor-room-prev', JSON.stringify(snap)); } catch (e) {}
      }
      ensurePanel();
      if (view === 'room') renderRoom();
    }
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
      if (badge) badge.textContent = '🔍 劇透已載入 v1.6.22｜訊息 ' + msgCount;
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
