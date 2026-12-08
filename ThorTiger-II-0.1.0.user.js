// ==UserScript==
// @name         雷神之虎 II｜雷霆風暴專用
// @namespace    https://seth-tiger.github.io/thor2/
// @version      0.1.9
// @description  第二款獨立工具測試版；本機可見資料監測與限額提醒
// @match        https://gameweb.rsgaming955.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming999.com/Web/SlotGame5*
// @match        https://gameweb.rsgaming966.com/Web/SlotGame5*
// @grant        unsafeWindow
// @run-at       document-idle
// ==/UserScript==
(() => {
'use strict';
if(window.top!==window.self || new URL(location.href).searchParams.get('dir')!=='PowerOfThor2' || document.getElementById('seth-tiger-assistant'))return;
const host=document.createElement('div');host.id='seth-tiger-assistant';host.style.cssText='position:fixed;right:12px;top:12px;z-index:2147483647;transform-origin:top right';const root=host.attachShadow({mode:'closed'});
root.innerHTML=`<style>*{box-sizing:border-box}button{font:inherit;cursor:pointer;color:#e0efff;border:1px solid #79c8ff;border-radius:9px;background:#071522;padding:6px}#panel{width:138px;background:#071522ed;border:1px solid #79c8ff;border-radius:16px;padding:7px;box-shadow:0 0 9px #329cff44;font:12px system-ui;color:#e0efff}.topline{display:flex;align-items:center;justify-content:space-between;gap:4px}.topline img{width:96px;height:30px;object-fit:contain}.tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:7px}.tools button{min-height:56px;font-size:10px;font-weight:700}.tools b{display:block;font-size:19px;margin-bottom:3px}.summary{font-size:10px;color:#a9dbff;margin:5px 0}#detail{position:absolute;right:146px;top:0;width:min(260px,calc(100vw - 170px));background:#10233ef5;border:1px solid #79c8ff;border-radius:12px;padding:12px;color:#e0efff;font:13px system-ui}#detail h3{margin:0 0 8px}#toggle{border-radius:50%;width:42px;height:42px}[hidden]{display:none!important}@media(max-width:420px){#detail{right:0;top:100%;width:min(260px,calc(100vw - 24px))}} #dataPanel{width:270px;background:#0b192bee;border:1px solid #79c8ff;border-radius:15px;padding:10px;color:#e0efff;font:12px system-ui}#dataPanel .topline img{width:125px;height:38px}.data-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;border:1px solid #345778;border-radius:10px;padding:5px;margin:8px 0}.data-grid div{background:#19314a;border-radius:8px;padding:7px 5px;min-height:48px}.data-grid span{display:block;font-size:10px;color:#b9d4eb}.data-grid strong{display:block;font-size:16px;margin-top:4px}.limitBtn{width:100%;background:linear-gradient(#a7e0ff,#4389d5);color:#071522;font-size:15px;font-weight:900;padding:10px}#limitForm input{width:100%;background:#08182f;color:white;border:1px solid #508fcf;border-radius:5px;padding:6px;margin:4px 0}#limitForm label{display:block;margin:5px 0}#boardPanel{width:280px;background:#09192bf5;border:1px solid #79c8ff;border-radius:16px;padding:12px;color:#e0efff;font:13px system-ui;max-height:calc(100dvh - 24px);overflow:auto}.board-game{margin:10px 0;border:1px solid #79c8ff;border-radius:10px;padding:10px;font-weight:700;color:#a9dbff}.board-meter{border:1px solid #345778;background:#142b43;border-radius:10px;padding:10px;margin:9px 0}.board-meter progress{width:100%;accent-color:#69baff;height:12px}.board-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.board-tile{display:grid;justify-items:center;gap:5px;background:#15283e;border:1px solid #345778;border-radius:12px;padding:9px 3px;text-align:center;overflow-wrap:anywhere}.board-icon{width:48px;height:48px;object-fit:contain;display:grid;place-items:center;font-size:30px}.board-tile strong{font-size:22px;color:#8bd5ff}.board-tile span{font-size:12px}</style><button id="toggle" hidden>虎</button><section id="panel"><div class="topline"><img src="https://seth-tiger.github.io/a7c3056f-89d1-4007-ae09-2f6d51c40548.webp" alt="雷神之虎"><button id="close">×</button></div><div hidden style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:5px"><button id="smaller" aria-label="縮小">−</button><button id="larger" aria-label="放大">＋</button></div><div class="summary">● 點數變化 <span id="miniDelta">—</span></div><div class="tools"><button data-tool="data"><b>📋</b>數據</button><button data-tool="board"><b>🎯</b>盤面</button><button data-tool="rooms"><b>🔍</b>訊號</button><button id="home"><b>🏠</b>首頁</button></div></section><section id="dataPanel" hidden><div class="topline"><img src="https://seth-tiger.github.io/a7c3056f-89d1-4007-ae09-2f6d51c40548.webp" alt="雷神之虎"><button id="dataBack" aria-label="返回六格">−</button></div><div hidden style="display:flex;align-items:center;justify-content:space-between;gap:4px;margin:4px 0"><button id="dataSmaller" aria-label="縮小數據窗">−</button><span id="dataScaleLabel">100%</span><button id="dataLarger" aria-label="放大數據窗">＋</button></div><div class="summary"><span id="readState">● 等待畫面數據</span></div><div class="data-grid"><div><span>初始紀錄點數</span><strong id="initialCredit">—</strong></div><div><span>目前點數</span><strong id="currentCredit">—</strong></div><div><span>點數變化</span><strong id="creditDelta">—</strong></div><div><span>即時戰果</span><strong id="liveSpoiler">—</strong></div><div><span>本房免遊次數</span><strong id="freeCount">—</strong></div><div><span>本次完成轉數</span><strong id="roundCount">—</strong></div></div><div style="display:flex;justify-content:space-between;gap:4px;margin:6px 0;font-size:11px"><span>本局贏分：<b id="currentWin">—</b></span><span>下注：<b id="currentBet">—</b></span></div><small style="display:block;margin:5px 0;color:#b9d4eb">僅讀取畫面數字。轉點會影響點數差額；重新進入遊戲可開始新紀錄。</small><button class="limitBtn" id="limitOpen">🛡️ 止盈／止損</button><section id="limitForm" hidden><label>止盈點數<input id="gainLimit" type="number" min="0"></label><label>止損點數<input id="lossLimit" type="number" min="0"></label><button id="limitCheck">啟用監控</button><p id="limitStatus" role="status"></p></section></section><section id="boardPanel" hidden><div class="topline" id="boardMove" style="cursor:move;touch-action:none;user-select:none"><strong>✦ 雷神之虎 盤面監測</strong><button id="boardBack" aria-label="返回">−</button></div><div hidden style="display:flex;justify-content:space-between;align-items:center;gap:5px;margin-top:6px"><button id="boardSmaller" aria-label="縮小盤面">−</button><button id="boardLarger" aria-label="放大盤面">＋</button></div><div class="board-game">🎮 遊戲類別｜雷神之錘 II：雷霆風暴</div><p style="font-size:11px;color:#ffdf85;margin:5px 0">第二款專屬符號｜藍、紫、紅倍數球編號暫定；白色倍數球與 SUPER BONUS 暫未支援。</p><div style="border:1px solid #345778;border-radius:9px;padding:8px;margin:8px 0;background:#10243b"><strong style="font-size:11px">匿名盤面資料收集</strong><p style="font-size:10px;line-height:1.5;margin:5px 0;color:#b9d4eb">同意後只回傳已顯示的30格符號與符號數量，用於歷史統計；不收集帳號、密碼、餘額或下注資料。可隨時關閉。</p><button id="boardConsent" type="button" style="width:100%;font-size:11px">尚未同意｜點此啟用</button><div id="boardConsentStatus" role="status" style="font-size:10px;color:#a9dbff;margin-top:5px">資料回傳關閉</div></div><div id="boardState" class="summary" role="status">等待穩定盤面</div><div class="board-meter"><strong id="boardIndex">盤面分析 —</strong><progress id="boardIndexBar" max="100" value="0"></progress><strong id="boardSignal" style="display:block;margin-top:6px">本輪連消估計 —</strong><div id="boardCoverage" style="font-size:10px;margin-top:3px">辨識進度 0 / 30</div><progress id="boardProgress" max="30" value="0" hidden></progress><div style="display:flex;align-items:center;justify-content:flex-start;gap:8px;margin-top:6px;flex-wrap:wrap"><label style="display:flex;align-items:center;gap:3px;font-size:10px;white-space:nowrap;min-width:0">連消門檻 <select id="cascadeLimit" style="background:#10233e;color:#e0efff;border:1px solid #79c8ff;border-radius:5px;min-width:0;max-width:64px;font-size:10px"><option value="0" selected>不設定</option><option value="1">1次</option><option value="2">2次</option><option value="3">3次</option><option value="4">4次</option><option value="5">5次</option></select></label><label style="display:flex;align-items:center;gap:3px;font-size:10px;white-space:nowrap;min-width:0">指數門檻 <select id="indexLimit" style="background:#10233e;color:#e0efff;border:1px solid #79c8ff;border-radius:5px;min-width:0;max-width:64px;font-size:10px"><option value="0" selected>不設定</option><option value="60">60%</option><option value="70">70%</option><option value="80">80%</option><option value="90">90%</option><option value="100">100%</option></select></label></div><label style="display:flex;align-items:center;gap:5px;font-size:11px;margin-top:6px"><input id="boardPause" type="checkbox">達任一門檻停止自動轉動</label><div id="boardPauseStatus" role="status" style="font-size:10px;color:#a9dbff;margin-top:4px">尚未啟用</div></div><div id="boardGrid" class="board-grid"></div><small style="display:block;margin-top:9px;color:#a9dbff">僅統計畫面已顯示符號，非中獎機率。</small></section><section id="detail" hidden><h3></h3><p></p><button id="back">關閉</button></section>`;
const boardHost=document.createElement('div');boardHost.id='thor-tiger-board-host';boardHost.style.cssText='position:fixed;left:12px;top:12px;z-index:2147483647;transform-origin:top left';boardHost.hidden=true;const boardRoot=boardHost.attachShadow({mode:'closed'});boardRoot.append(root.querySelector('style').cloneNode(true),root.getElementById('boardPanel'));document.body.append(boardHost);const q=id=>root.getElementById(id)||boardRoot.getElementById(id);const messages={data:['數據','初始點數：—｜目前點數：—｜盈虧：—。RSG 數據尚未串接。'],speed:['極速','尚未支援遊戲速度控制。'],board:['盤面','尚未支援 RSG 已完成盤面辨識。'],rooms:['訊號','尚未取得授權房間資料。'],result:['即時戰果','本輪已顯示贏分：—（非提前預測）']};root.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{if(b.dataset.tool==='rooms'){q('detail').hidden=true;openSymbolReference();return}if(b.dataset.tool==='board'){q('detail').hidden=true;const opening=q('boardPanel').hidden;q('boardPanel').hidden=!opening;boardHost.hidden=!opening;if(!opening){q('boardPause').checked=false;put('boardPauseStatus','尚未啟用');}if(opening){resizeBoard(boardScale,false);refreshBoard();}return}if(b.dataset.tool==='data'){q('detail').hidden=true;q('panel').hidden=true;q('dataPanel').hidden=false;resizeUI(dataScale,false);return}const [title,msg]=messages[b.dataset.tool];q('detail').querySelector('h3').textContent=title;q('detail').querySelector('p').textContent=msg;q('detail').hidden=false});q('boardBack').onclick=()=>{q('boardPanel').hidden=true;boardHost.hidden=true;q('boardPause').checked=false;put('boardPauseStatus','尚未啟用')};q('back').onclick=()=>q('detail').hidden=true;q('close').onclick=()=>{q('panel').hidden=true;q('detail').hidden=true;q('toggle').hidden=false};q('toggle').onclick=()=>{q('panel').hidden=false;q('toggle').hidden=true};q('home').onclick=()=>location.href='https://seth-tiger.github.io/';q('dataBack').onclick=()=>{q('dataPanel').hidden=true;q('panel').hidden=false;resizeUI(scale,false)};q('limitOpen').onclick=()=>{q('limitForm').hidden=!q('limitForm').hidden;resizeUI(dataScale,false)};q('limitCheck').onclick=()=>{if(guard){guard=null;q('limitCheck').textContent='啟用監控';q('limitStatus').textContent='監控已關閉';return;}const gain=Number(q('gainLimit').value),loss=Number(q('lossLimit').value);if(!Number.isFinite(gain)||!Number.isFinite(loss)||gain<0||loss<0||!(gain>0||loss>0)){q('limitStatus').textContent='請設定有效限額';return;}if(initial===null||latest===null){q('limitStatus').textContent='等待點數讀取';return;}guard={gain,loss};q('limitCheck').textContent='關閉監控';q('limitStatus').textContent='監控中';checkGuard();resizeUI(dataScale,false);};document.body.append(host);
const platform=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':/Android/i.test(navigator.userAgent)?'android':'windows';
const key='thor-tiger-ii-ui-scale-'+platform;let saved=null;try{saved=localStorage.getItem(key)}catch{}let scale=saved===null?(platform==='windows'?1.35:1):Number(saved);if(!Number.isFinite(scale))scale=1;
const dataKey=key+'-data';let dataScale=1;try{const v=localStorage.getItem(dataKey);if(v!==null&&Number.isFinite(Number(v)))dataScale=Number(v)}catch{}const boardScaleKey=key+'-board';let boardScale=1;try{const v=localStorage.getItem(boardScaleKey);if(v!==null&&Number.isFinite(Number(v)))boardScale=Number(v)}catch{}const boardPositionKey=boardScaleKey+'-position';let boardPosition=null;try{const v=JSON.parse(localStorage.getItem(boardPositionKey)||'null');if(v&&Number.isFinite(v.x)&&Number.isFinite(v.y))boardPosition=v;}catch{}function placeBoard(){if(boardHost.hidden)return;const r=boardHost.getBoundingClientRect();const x=boardPosition?.x??12,y=boardPosition?.y??12;boardHost.style.left=Math.max(0,Math.min(x,innerWidth-r.width))+'px';boardHost.style.top=Math.max(0,Math.min(y,innerHeight-r.height))+'px';}function resizeBoard(n,persist=true){boardScale=Math.max(.30,Math.min(2,Math.round(n*100)/100));if(!q('boardPanel').hidden){const rightWidth=host.getBoundingClientRect().width;const panel=q('boardPanel');panel.style.maxHeight='none';panel.style.overflow='visible';const applied=Math.max(.05,Math.min(boardScale,Math.max(14,innerWidth-36-rightWidth)/280,(innerHeight-24)/Math.max(1,panel.offsetHeight)));boardHost.style.transform='scale('+applied+')';placeBoard();}if(persist)try{localStorage.setItem(boardScaleKey,String(boardScale))}catch{}}function resizeUI(n,persist=true){if(!q('dataPanel').hidden){dataScale=Math.max(.6,Math.min(2,Math.round(n*20)/20));const applied=Math.min(dataScale,(innerWidth-24)/270,(innerHeight-24)/Math.max(1,q('dataPanel').offsetHeight));host.style.transform='scale('+applied+')';if(persist)try{localStorage.setItem(dataKey,String(dataScale))}catch{}return;}scale=Math.max(.75,Math.min(2,Math.round(n*20)/20));const maxFit=Math.max(.5,Math.min((innerWidth-24)/(q('dataPanel').hidden?138:270),(innerHeight-24)/Math.max(280,q('panel').offsetHeight,q('dataPanel').offsetHeight)));const applied=Math.min(scale,maxFit);host.style.transform='scale('+applied+')';if(persist)try{localStorage.setItem(key,String(scale))}catch{}}
q('larger').onclick=()=>resizeUI(scale+.1);q('smaller').onclick=()=>resizeUI(scale-.1);
const grip=document.createElement('div');grip.textContent='↙';grip.title='拖曳調整大小';grip.setAttribute('aria-label','拖曳調整工具窗大小');grip.style.cssText='position:absolute;left:0;bottom:0;width:24px;height:24px;display:grid;place-items:center;color:#8bd5ff;cursor:nesw-resize;touch-action:none;user-select:none;font:18px system-ui';q('panel').style.position='relative';q('panel').style.paddingBottom='24px';q('panel').append(grip);
let drag=null;grip.addEventListener('pointerdown',e=>{e.preventDefault();drag={x:e.clientX,y:e.clientY,scale};grip.setPointerCapture(e.pointerId)});grip.addEventListener('pointermove',e=>{if(!drag)return;resizeUI(drag.scale+((drag.x-e.clientX)+(e.clientY-drag.y))/420,false)});function finish(){if(drag){drag=null;resizeUI(scale)}}grip.addEventListener('pointerup',finish);grip.addEventListener('pointercancel',finish);q('dataLarger').onclick=()=>resizeUI(dataScale+.1);q('dataSmaller').onclick=()=>resizeUI(dataScale-.1);
const dg=grip.cloneNode(true);q('dataPanel').style.position='relative';q('dataPanel').style.paddingBottom='24px';q('dataPanel').append(dg);let dd=null;dg.addEventListener('pointerdown',e=>{e.preventDefault();dd={x:e.clientX,y:e.clientY,scale:dataScale};dg.setPointerCapture(e.pointerId)});dg.addEventListener('pointermove',e=>{if(dd)resizeUI(dd.scale+((dd.x-e.clientX)+(e.clientY-dd.y))/540,false)});function df(){if(dd){dd=null;resizeUI(dataScale)}}dg.addEventListener('pointerup',df);dg.addEventListener('pointercancel',df);const mover=q('boardMove');let moving=null;mover.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();const r=boardHost.getBoundingClientRect();moving={x:e.clientX,y:e.clientY,left:r.left,top:r.top};mover.setPointerCapture(e.pointerId);});mover.addEventListener('pointermove',e=>{if(!moving)return;boardPosition={x:moving.left+e.clientX-moving.x,y:moving.top+e.clientY-moving.y};placeBoard();});function finishMove(){if(!moving)return;moving=null;boardPosition={x:parseFloat(boardHost.style.left),y:parseFloat(boardHost.style.top)};try{localStorage.setItem(boardPositionKey,JSON.stringify(boardPosition))}catch{}}mover.addEventListener('pointerup',finishMove);mover.addEventListener('pointercancel',finishMove);q('boardLarger').onclick=()=>resizeBoard(boardScale+.1);q('boardSmaller').onclick=()=>resizeBoard(boardScale-.1);const bg=grip.cloneNode(true);bg.id='boardGrip';bg.textContent='↘';bg.style.left='auto';bg.style.right='0';bg.style.cursor='nwse-resize';q('boardPanel').style.position='relative';q('boardPanel').style.paddingBottom='25px';q('boardPanel').append(bg);let bd=null;bg.addEventListener('pointerdown',e=>{e.preventDefault();bd={x:e.clientX,y:e.clientY,scale:boardScale};bg.setPointerCapture(e.pointerId)});bg.addEventListener('pointermove',e=>{if(bd)resizeBoard(bd.scale+((e.clientX-bd.x)+(e.clientY-bd.y))/540,false)});function bf(){if(bd){bd=null;resizeBoard(boardScale)}}bg.addEventListener('pointerup',bf);bg.addEventListener('pointercancel',bf);window.addEventListener('resize',()=>{resizeUI(q('dataPanel').hidden?scale:dataScale,false);resizeBoard(boardScale,false)});const boardFitObserver=new ResizeObserver(()=>{if(!q('boardPanel').hidden)resizeBoard(boardScale,false)});boardFitObserver.observe(host);window.addEventListener('pagehide',()=>boardFitObserver.disconnect(),{once:true});resizeUI(scale,false);
let guard=null,halt=null,warning=null,stopAttempted=false,stopAt=0,stopMethod=0,exitTimer=null;
let initial=null,latest=null,sceneRef=null;
function autoButtons(scene,name){try{return scene.getComponentsInChildren(page.cc.Button).filter(x=>x.enabledInHierarchy&&x.node?.activeInHierarchy&&x.interactable&&x.node.name===name&&x.node.parent?.name==='AutoPlayBtn');}catch{return [];}}
// Shared one-shot stop lock; never start or resume gameplay.
let lastStopDispatch=-Infinity;
function stopAuto(scene){
 try{
  const r=readVisible(),cc=page.cc;
  if(!r||r.scene!==scene||!Number.isFinite(r.auto)||r.auto<=0||performance.now()-lastStopDispatch<3500)return false;
  const stops=autoButtons(scene,'AutoOff');
  if(stops.length!==1||autoButtons(scene,'AutoOn').length!==0)return false;
  const button=stops[0],handlers=button.clickEvents,event=cc.Button.EventType?.CLICK||'click';
  if(Array.isArray(handlers)&&handlers.length===1&&typeof cc.Component?.EventHandler?.emitEvents==='function'){
   lastStopDispatch=performance.now();
   cc.Component.EventHandler.emitEvents(handlers,{target:button.node,currentTarget:button.node,type:'click'});
  }else if(typeof button.node.hasEventListener==='function'&&button.node.hasEventListener(event)&&(!handlers||handlers.length===0)){
   lastStopDispatch=performance.now();button.node.emit(event,button);
  }else return false;
  return true;
 }catch{return false;}
}
function protect(scene){}
function checkGuard(){if(!guard||initial===null||latest===null)return;const delta=latest-initial;const reason=guard.loss>0&&delta<=-guard.loss?'止損':guard.gain>0&&delta>=guard.gain?'止盈':null;if(!reason)return;guard=null;q('limitCheck').textContent='啟用監控';q('limitStatus').textContent='已達'+reason+'限額，請手動停止遊戲';const notice=document.createElement('div');notice.setAttribute('role','alert');notice.style.cssText='position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:2147483647;background:#4a2424;color:white;border:1px solid #ff9d9d;border-radius:10px;padding:14px;font:15px system-ui;max-width:90vw';notice.textContent='已達'+reason+'限額｜點數變化 '+fmt(delta)+'，請手動停止遊戲。';const close=document.createElement('button');close.textContent='確認';close.onclick=()=>notice.remove();notice.append(document.createElement('br'),close);document.body.append(notice);resizeUI(dataScale,false);}
let candidate=null,candidateSince=0;let freeCount=0,freeMode=null,baseSince=null,freeScene=null;let roundCount=0;let boundScene=null;let spinBindings=[];let pending=null,lastCredit=null,lastBet=null,lastAuto=null;
function clearSpinBindings(){for(const [node,event,fn] of spinBindings){try{node.off(event,fn)}catch{}}spinBindings=[];boundScene=null;}
function bindSpin(scene){if(boundScene!==scene){clearSpinBindings();boundScene=scene;}try{const c=page.cc;const event=c.Button.EventType?.CLICK||'click';for(const button of scene.getComponentsInChildren(c.Button)){const node=button.node;if(node?.name!=='TouchRect'||node.parent?.name!=='SpinBtn'||spinBindings.some(x=>x[0]===node))continue;const fn=()=>{if(!button.enabledInHierarchy||!node.activeInHierarchy||lastCredit===null||!Number.isFinite(lastBet)||lastBet<=0)return;if(!pending&&lastAuto===null&&freeMode!==true)pending={at:performance.now(),credit:lastCredit,bet:lastBet};};node.on(event,fn);spinBindings.push([node,event,fn]);}}catch{}}
const page=typeof unsafeWindow!=='undefined'?unsafeWindow:window;
const fmt=n=>Number.isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:6}):'—';
function put(id,value){const e=q(id);if(e&&e.textContent!==value)e.textContent=value}
// Thor II: count observed free-game sessions, not individual free spins.
function observeFree(scene){
 if(!scene)return;
 if(freeScene!==scene){freeScene=scene;baseSince=null;put('freeCount',String(freeCount));}
 let entry=false,remaining=false,settlement=false,base=false;
 let credit=null,bet=null,auto=null;
 try{
  const c=page.cc;
  for(const label of scene.getComponentsInChildren(c.Label)){
   if(!label.enabledInHierarchy||!label.node?.activeInHierarchy)continue;
   const name=label.node.name,parent=label.node.parent?.name,raw=String(label.string).trim();
   if(name==='free_times'&&parent==='content'&&/^\d+$/.test(raw)&&Number(raw)>0)entry=true;
   if(parent==='FreeTimes'&&/^lbRemainingTi/i.test(name)&&/^\d+$/.test(raw))remaining=true;
   if(name==='RollingScore'&&parent==='content'&&raw!=='')settlement=true;
   const n=Number(raw.replace(/,/g,''));
   if(raw!==''&&Number.isFinite(n)){
    if(name==='CreditValue'&&parent==='CreditValue')credit=n;
    if(name==='BetValue'&&parent==='BetValue')bet=n;
    if(name==='AutoPlayCount'&&parent==='SpinBtn')auto=n;
   }
  }
  const stack=[scene];while(stack.length){const node=stack.pop();if(!node.activeInHierarchy)continue;if(node.name==='base-buy-feature'&&node.parent?.name==='featureUnActive')base=true;for(const child of node.children||[])stack.push(child);}
 }catch{return;}
 const now=performance.now();
 if(entry||remaining){
  baseSince=null;
  if(freeMode!==true){freeCount++;freeMode=true;put('freeCount',String(freeCount));}
  return;
 }
 if(settlement){baseSince=null;return;}
 // Do not end a session just because a label vanishes during animation.
 const paidRound=(Number.isFinite(auto)&&Number.isFinite(lastAuto)&&auto<lastAuto)||(Number.isFinite(credit)&&Number.isFinite(lastCredit)&&Number.isFinite(bet)&&bet>0&&Math.abs(lastCredit-credit-bet)<=Math.max(0.000001,bet*0.000001));
 if(paidRound){freeMode=false;baseSince=null;return;}
 if(base){if(baseSince===null)baseSince=now;if(now-baseSince>=1200)freeMode=false;}
 else baseSince=null;
}
function readVisible(){try{const c=page.cc,scene=c?.director?.getScene();if(!scene||!c.Label)return null;const values={};const serials=new Set();const autos=new Set();const wanted=new Set(['CreditValue','WinValue','BetValue']);for(const label of scene.getComponentsInChildren(c.Label)){if(!label.enabledInHierarchy||!label.node?.activeInHierarchy)continue;if(label.node.name==='AutoPlayCount'&&label.node.parent?.name==='SpinBtn'){const raw=String(label.string).trim();if(/^\d{1,6}$/.test(raw))autos.add(Number(raw));continue;}if(label.node.name==='SerialNumber'&&label.node.parent?.name==='GameInfoH'){const serial=String(label.string).trim();if(/^\d{10,15}$/.test(serial))serials.add(serial);continue;}if(!wanted.has(label.node.name)||label.node.parent?.name!==label.node.name)continue;const raw=String(label.string).trim();if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(raw))continue;const n=Number(raw.replace(/,/g,''));if(!Number.isFinite(n))continue;const name=label.node.name;if(Object.prototype.hasOwnProperty.call(values,name)&&values[name]!==n)values[name]=NaN;else values[name]=n;}return {scene,values,auto:autos.size===1?[...autos][0]:null,serial:serials.size===1?[...serials][0]:null}}catch{return null}}
function refreshVisible(){if(halt){try{protect(page.cc?.director?.getScene());}catch{}}if(document.hidden&&!guard)return;try{observeFree(page.cc?.director?.getScene());}catch{}const result=readVisible();const v=result?.values;if(!v||!Number.isFinite(v.CreditValue)){latest=null;if(initial===null){candidate=null;candidateSince=0;}put('readState','● 等待畫面數據');put('miniState','數據：等待畫面');messages.result[1]='等待畫面數據（非提前預測）';if(!q('detail').hidden&&q('detail').querySelector('h3').textContent==='即時戰果')q('detail').querySelector('p').textContent=messages.result[1];for(const id of ['currentCredit','creditDelta','miniDelta','currentWin','currentBet','liveSpoiler'])put(id,'—');return;}if(sceneRef!==result.scene){sceneRef=result.scene;initial=null;candidate=null;candidateSince=0;clearSpinBindings();pending=null;lastCredit=null;lastBet=null;lastAuto=null;roundCount=0;put('roundCount','0');}bindSpin(result.scene);const nowRound=performance.now();const auto=result.auto;if(auto!==null||lastAuto!==null){pending=null;if(freeMode!==true&&auto!==null&&lastAuto!==null&&auto<lastAuto){roundCount+=lastAuto-auto;put('roundCount',String(roundCount));}lastAuto=auto;}else if(freeMode===true){pending=null;}else if(pending){const debit=pending.credit-v.CreditValue;const tolerance=Math.max(0.000001,pending.bet*0.000001);if(Math.abs(debit-pending.bet)<=tolerance){roundCount++;put('roundCount',String(roundCount));pending=null;}else if(nowRound-pending.at>3000){pending=null;}}lastCredit=v.CreditValue;lastBet=Number.isFinite(v.BetValue)?v.BetValue:null;latest=v.CreditValue;
if(initial===null){
const now=performance.now();
if(candidate!==latest){candidate=latest;candidateSince=now;}
const ready=Number.isFinite(v.BetValue)&&v.BetValue>0&&((latest>0&&now-candidateSince>=1000)||(latest===0&&result.serial&&now-candidateSince>=10000));
if(ready)initial=latest;
if(initial===null){put('initialCredit','—');put('currentCredit',fmt(latest));put('creditDelta','—');put('miniDelta','—');put('currentWin',fmt(v.WinValue));put('liveSpoiler',fmt(v.WinValue));put('currentBet',Number.isFinite(v.BetValue)?String(v.BetValue):'—');put('readState','● 等待初始點數');put('miniState','數據：初始化');return;}
}
checkGuard();const delta=latest-initial;put('initialCredit',fmt(initial));put('currentCredit',fmt(latest));put('creditDelta',(delta>0?'+':'')+fmt(delta));put('miniDelta',(delta>0?'+':'')+fmt(delta));q('creditDelta').style.color=delta>0?'#80dfb2':delta<0?'#ff9d9d':'#e0efff';put('currentWin',fmt(v.WinValue));put('liveSpoiler',fmt(v.WinValue));messages.result[1]='本輪已顯示贏分：'+fmt(v.WinValue)+'（非提前預測）';if(!q('detail').hidden&&q('detail').querySelector('h3').textContent==='即時戰果')q('detail').querySelector('p').textContent=messages.result[1];put('currentBet',Number.isFinite(v.BetValue)?String(v.BetValue):'—');put('readState','● 畫面數據讀取中');put('miniState','數據：畫面讀取');}

// Visible settled-layout summary only; no hidden outcomes or wager actions.
const boardSymbols={'16':['藍色倍數球','🔵'],'17':['紫色倍數球','🟣'],'18':['紅色倍數球','🔴'],'1':['BONUS','🎁'],'3':['頭盔','🪖'],'4':['雷神之錘','🔨'],'12':['綠寶石','🟢'],'15':['綠色倍數球','🟢'],'9':['紅寶石','🔴'],'10':['紫寶石','🟣'],'11':['黃寶石','🟡'],'13':['藍寶石','🔵'],'6':['金幣','🪙'],'5':['盾牌','🛡️']};
const boardIcons={"1":"https://seth-tiger.github.io/thor2-symbols/bonus.webp","3":"https://seth-tiger.github.io/thor2-symbols/helmet.webp","4":"https://seth-tiger.github.io/thor2-symbols/hammer.webp","5":"https://seth-tiger.github.io/thor2-symbols/shield.webp","6":"https://seth-tiger.github.io/thor2-symbols/coin.webp","9":"https://seth-tiger.github.io/thor2-symbols/red-gem.webp","10":"https://seth-tiger.github.io/thor2-symbols/purple-gem.webp","11":"https://seth-tiger.github.io/thor2-symbols/yellow-gem.webp","12":"https://seth-tiger.github.io/thor2-symbols/green-gem.webp","13":"https://seth-tiger.github.io/thor2-symbols/blue-gem.webp","15":"https://seth-tiger.github.io/thor2-symbols/multiplier-green.webp","16":"https://seth-tiger.github.io/thor2-symbols/multiplier-blue.webp","17":"https://seth-tiger.github.io/thor2-symbols/multiplier-purple.webp","18":"https://seth-tiger.github.io/thor2-symbols/multiplier-red.webp"}; // Thor II dedicated assets.

// Local symbol-count reference panel. No game control or prediction.
let symbolReferenceHost=null;
function openSymbolReference(){
 if(symbolReferenceHost){const closed=symbolReferenceHost.style.getPropertyValue('display')==='none';symbolReferenceHost.hidden=!closed;if(closed)symbolReferenceHost.style.removeProperty('display');else symbolReferenceHost.style.setProperty('display','none','important');return;}
 const wrap=document.createElement('div');symbolReferenceHost=wrap;
 wrap.style.cssText='position:fixed;left:12px;top:12px;z-index:2147483647';
 const shadow=wrap.attachShadow({mode:'closed'});
 const panel=document.createElement('section');
 panel.style.cssText='box-sizing:border-box;width:min(340px,calc(100vw - 24px));height:min(570px,calc(100dvh - 24px));min-width:220px;min-height:200px;max-width:calc(100vw - 24px);max-height:calc(100dvh - 24px);resize:both;overflow:auto;background:#0b192bf5;color:#e0efff;border:1px solid #79c8ff;border-radius:15px;padding:12px;font:12px system-ui;position:relative';
 const header=document.createElement('div');header.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px';
 const title=document.createElement('strong');title.textContent='🔔 雷神之虎 II｜符號訊號設定';
 const makeButton=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='background:#10243b;color:#e0efff;border:1px solid #79c8ff;border-radius:6px;padding:5px 9px;cursor:pointer';b.onclick=fn;return b;};
 header.append(title,makeButton('×',()=>{wrap.hidden=true;wrap.style.setProperty('display','none','important');}));
 const note=document.createElement('p');note.textContent='建議不要使用加速模式效果更好';
 note.style.cssText='font-size:14px;font-weight:700;color:#ffdf36;background:#3a2a00;padding:8px 10px;border-radius:8px;margin:8px 0;text-align:center;border:1px solid #ffdf36';
 const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px';
 const key='thor_tiger_ii_symbol_reference_v1';let targets={};try{targets=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 const currentLabels=new Map();const labels=new Map();const persist=()=>{try{localStorage.setItem(key,JSON.stringify(targets))}catch{}};
 const status=document.createElement('p');status.setAttribute('role','status');status.style.cssText='position:sticky;top:0;z-index:1;background:#10243b;padding:9px;border-radius:8px;border:1px solid #345778';
 const enable=document.createElement('input');enable.type='checkbox';enable.checked=true;
 const enableLabel=document.createElement('label');enableLabel.append(enable,document.createTextNode(' 顯示達標提醒'));
 const autoStop=document.createElement('input');autoStop.type='checkbox';
 autoStop.checked=false;
 const autoStopLabel=document.createElement('label');autoStopLabel.style.cssText='display:block;margin-top:6px';autoStopLabel.append(autoStop,document.createTextNode(' 達標時自動停止轉動'));
 autoStop.onchange=()=>{notified=false;};
 let seen='',since=0,notified=false;
 const show=()=>{seen='';since=0;notified=false;status.textContent='等待完整盤面｜已設定 '+Object.keys(boardSymbols).filter(id=>Number(targets[id])>0).length+' 種符號';status.style.color='#e0efff';};
 enable.onchange=show;
 const banner=document.createElement('div');banner.setAttribute('role','status');banner.style.cssText='position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#14342d;color:#d2ffdf;border:1px solid #80dfb2;border-radius:10px;padding:12px;font: bold 14px system-ui;pointer-events:none;display:none';
 document.body.append(banner);let bannerTimer=0;
 function updateReference(){
  if(document.hidden){seen='';since=0;return;}
  let cells=readBoard();if(cells&&cells.length===30&&!cells.some(v=>!boardSymbols[v.id])){/* full */}else{seen='';since=0;for(const v of currentLabels.values())v.textContent='目前 —';status.textContent='讀取中…';status.style.color='#e0efff';return;}
  const signature=cells.map(v=>v.id).join(',');
  if(signature!==seen){seen=signature;since=performance.now();return;}
  if(performance.now()-since<120)return;
  const counts={};for(const v of cells)counts[v.id]=(counts[v.id]||0)+1;
  for(const [id,v] of currentLabels){const t='目前 '+(counts[id]||0)+' 顆';if(v.textContent!==t)v.textContent=t;}
  const ids=Object.keys(boardSymbols).filter(id=>targets[id]>0);
  const match=ids.length>0&&ids.every(id=>(counts[id]||0)===targets[id]);
  status.textContent=!ids.length?'尚未設定條件':match?'✓ 已符合全部設定條件':'尚未符合全部條件';
  status.style.color=match?'#80dfb2':'#e0efff';
  if(match&&enable.checked&&!notified){banner.textContent='🔔 符號條件已全部達標';banner.style.display='block';clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>{banner.style.display='none';},4000);}
  if(match&&autoStop.checked&&!notified){
    // Only request a stop when the existing auto-play state and its exact stop button agree.
    // Never press AutoOn, SpinBtn, or issue repeated clicks.
    const showStopMessage=(message)=>{banner.textContent=message;banner.style.display='block';clearTimeout(bannerTimer);bannerTimer=setTimeout(()=>{banner.style.display='none';},5000);};
    try{
      const r=readVisible(),scene=r?.scene;
      const stops=scene?autoButtons(scene,'AutoOff'):[],starts=scene?autoButtons(scene,'AutoOn'):[];
      if(!scene||!Number.isFinite(r.auto)||r.auto<=0||stops.length!==1||starts.length!==0||performance.now()-lastStopDispatch<3500){
        showStopMessage('🔔 符號達標｜未確認自動轉動中，請手動停止');
      }else{
        const button=stops[0],cc=page.cc;
        const handlers=button.clickEvents;
        const event=cc.Button.EventType?.CLICK||'click';
        // Disarm before dispatch. Use one event mechanism only.
        autoStop.checked=false;
        if(Array.isArray(handlers)&&handlers.length===1&&typeof cc.Component?.EventHandler?.emitEvents==='function'){
          lastStopDispatch=performance.now();cc.Component.EventHandler.emitEvents(handlers,{target:button.node,currentTarget:button.node,type:'click'});
        }else if(typeof button.node.hasEventListener==='function'&&button.node.hasEventListener(event)&&(!handlers||handlers.length===0)){
          lastStopDispatch=performance.now();button.node.emit(event,button);
        }else{
          showStopMessage('🔔 符號達標｜停止按鈕結構待確認，請手動停止');
          notified=match;
          return;
        }
        showStopMessage('🔔 符號達標｜正在確認是否已停止');
        const checkStart=performance.now();
        const verify=()=>{
          if(page.cc?.director?.getScene()!==scene){showStopMessage('停止狀態未確認，請手動檢查');return;}
          if(autoButtons(scene,'AutoOff').length===0&&autoButtons(scene,'AutoOn').length===1){showStopMessage('🔔 已確認自動轉動停止');return;}
          if(performance.now()-checkStart>3000){showStopMessage('未確認停止，請手動停止自動轉動');return;}
          setTimeout(verify,200);
        };
        setTimeout(verify,200);
      }
    }catch{autoStop.checked=false;showStopMessage('🔔 停止狀態未確認，請手動停止');}
  }
  notified=match;
 }
 const referenceTimer=setInterval(()=>{if(!wrap.hidden||enable.checked||autoStop.checked)updateReference();},200);
 window.addEventListener('pagehide',()=>{clearInterval(referenceTimer);clearTimeout(bannerTimer);banner.remove();},{once:true});
 for(const [id,info] of Object.entries(boardSymbols)){
  const tile=document.createElement('div');tile.style.cssText='background:#15283e;border:1px solid #345778;border-radius:9px;padding:7px;min-width:0';
  const name=document.createElement('div');name.style.cssText='display:flex;align-items:center;gap:5px';
  const img=document.createElement(boardIcons[id]?'img':'span');if(boardIcons[id]){img.src=boardIcons[id];img.alt='';}else{img.textContent=info[1];img.style.fontSize='24px';}img.style.cssText+=';width:32px;height:32px;object-fit:contain;display:grid;place-items:center';
  const label=document.createElement('span');label.textContent=info[0];name.append(img,label);
  const controls=document.createElement('div');controls.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:4px;margin-top:6px';
  const value=document.createElement('strong');targets[id]=Math.max(0,Math.min(30,Math.trunc(Number(targets[id])||0)));value.textContent=String(targets[id]);labels.set(id,value);
  const change=d=>{targets[id]=Math.max(0,Math.min(30,targets[id]+d));value.textContent=String(targets[id]);persist();show();};
  controls.append(makeButton('−',()=>change(-1)),value,makeButton('＋',()=>change(1)));const current=document.createElement('div');current.textContent='目前 —';current.style.cssText='color:#a9dbff;font-size:11px;margin-top:4px';currentLabels.set(id,current);tile.append(name,current,controls);grid.append(tile);
 }
 panel.append(header,note,enableLabel,autoStopLabel,status,grid,makeButton('重置全部條件',()=>{for(const [id,label] of labels){targets[id]=0;label.textContent='0';}persist();show();}));shadow.append(panel);document.body.append(wrap);show();
}
const boardPreloaded=new Map();for(const [id,url] of Object.entries(boardIcons)){const image=new Image();image.decoding='async';image.src=url;boardPreloaded.set(id,image);if(image.decode)image.decode().catch(()=>{});}let boardKey='',boardSince=0,boardRendered='';const boardTiles=new Map();
const boardConsentKey='thor_tiger_ii_board_consent_v2';
const boardCollectUrl='https://thor-tiger-api.love06270430.workers.dev/collect/board';
let boardConsent=false,boardLastSent='',boardSendBusy=false,boardRetryAfter=0;
try{boardConsent=localStorage.getItem(boardConsentKey)==='yes'}catch{}
function paintBoardConsent(){const b=q('boardConsent');if(!b)return;b.textContent=boardConsent?'已同意收集｜點此關閉':'尚未同意｜點此啟用';q('boardConsentStatus').textContent=boardConsent?'已啟用：只回傳完整且穩定的盤面':'資料回傳關閉';}
q('boardConsent').onclick=()=>{boardConsent=!boardConsent;try{localStorage.setItem(boardConsentKey,boardConsent?'yes':'no')}catch{}if(!boardConsent)boardLastSent='';paintBoardConsent();};
q('boardConsent').disabled=false;paintBoardConsent();
async function collectSettledBoard(cells,key){
 if(!boardConsent||boardSendBusy||performance.now()<boardRetryAfter||!cells||cells.length!==30||cells.some(v=>!boardSymbols[v.id]))return;
 const signature=cells.map(v=>v.id).join(',');
 if(key!==boardKey){boardKey=key;boardSince=performance.now();return;}
 if(performance.now()-boardSince<1200||signature===boardLastSent)return;
 const counts={};for(const cell of cells)counts[cell.id]=(counts[cell.id]||0)+1;
 const payload={event_id:crypto.randomUUID(),game:'thor-hammer-ii',symbols:cells.map(v=>String(v.id)),symbol_counts:counts,bonus_count:cells.filter(v=>v.id==='1').length,multiplier_count:cells.filter(v=>['15','16','17','18'].includes(v.id)).length,board_index:boardIndexValue};
 boardSendBusy=true;
 try{const r=await fetch(boardCollectUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true});if(r.ok){boardLastSent=signature;if(boardConsent)put('boardConsentStatus','已回傳一筆第二款盤面紀錄');}else{boardRetryAfter=performance.now()+(r.status===429?60000:30000);if(boardConsent)put('boardConsentStatus',r.status===429?'已達收集上限，暫緩回傳':'回傳尚未完成，稍後重試');}}
 catch{boardRetryAfter=performance.now()+30000;if(boardConsent)put('boardConsentStatus','回傳連線失敗，稍後重試');}
 finally{boardSendBusy=false;}
}
let boardGeometry=null,boardScene=null;
function readBoard(){
 try{
 const c=page.cc,scene=c?.director?.getScene();if(!scene||!c.Sprite)return null;
 if(boardScene!==scene){boardScene=scene;boardGeometry=null;}
 const sprites=scene.getComponentsInChildren(c.Sprite).filter(v=>v.enabledInHierarchy&&v.node?.activeInHierarchy&&v.node.name==='img_symbol'&&v.spriteFrame);
 const cells=sprites.map(v=>({id:/^symbol_(\d+)$/.exec(v.node.parent?.name||'')?.[1],x:Math.round(v.node.worldPosition.x),y:Math.round(v.node.worldPosition.y)})).filter(v=>v.id&&Number.isFinite(v.x)&&Number.isFinite(v.y));
 const xs=[...new Set(cells.map(v=>v.x))].sort((a,b)=>a-b),ys=[...new Set(cells.map(v=>v.y))].sort((a,b)=>b-a);
 const regular=v=>v.length>1&&v.slice(1).every((x,i)=>Math.abs(Math.abs(x-v[i])-Math.abs(v[1]-v[0]))<=2)&&Math.abs(v[1]-v[0])>10;
 if(cells.length===30&&xs.length===6&&ys.length===5&&regular(xs)&&regular(ys)&&new Set(cells.map(v=>v.x+','+v.y)).size===30)boardGeometry={xs,ys};
 if(!boardGeometry)return null;
 const {xs:gx,ys:gy}=boardGeometry,slots=new Map(),ambiguous=new Set();
 const nearest=(v,arr)=>arr.reduce((best,x,i)=>Math.abs(x-v)<Math.abs(arr[best]-v)?i:best,0);
 for(const v of cells){const col=nearest(v.x,gx),row=nearest(v.y,gy);if(Math.abs(v.x-gx[col])>2||Math.abs(v.y-gy[row])>2)continue;const k=row*6+col;if(slots.has(k)){ambiguous.add(k);continue;}slots.set(k,{id:v.id,x:gx[col],y:gy[row]});}
 for(const k of ambiguous)slots.delete(k);
 return [...slots.entries()].sort((a,b)=>a[0]-b[0]).map(v=>v[1]);
 }catch{return null}
}
let lastFullBoard=null;let boardIndexValue=null,signalStop=null,cascadeScene=null,cascadeRound=null,cascadeAuto=null,cascadeCount=0,cascadeFull=false,cascadeEvent=null,cascadeLastWin=null;
function resetCascade(){resetIndex();cascadeScene=null;cascadeRound=null;cascadeAuto=null;cascadeCount=0;cascadeFull=false;cascadeEvent=null;cascadeLastWin=null;put('boardSignal','本輪連消估計 —');}
function resetIndex(){boardIndexValue=null;put('boardIndex','盤面分析 —');q('boardIndexBar').value=0;}
function calculateIndex(cells){if(!cells||cells.length!==30||cells.some(v=>!boardSymbols[v.id])){resetIndex();return;}const counts=new Map();for(const cell of cells)counts.set(cell.id,(counts.get(cell.id)||0)+1);const pairs=[...counts.values()].reduce((sum,n)=>sum+n*(n-1),0);const displayScore=Math.max(50,Math.min(100,Math.round(50+50*(pairs-36)/134)));boardIndexValue=displayScore;put('boardIndex','盤面分析 '+displayScore+' 分');q('boardIndexBar').value=displayScore;}
q('boardPause').checked=false;put('boardPauseStatus','尚未啟用');q('boardPause').onchange=()=>{if(q('boardPause').checked&&!Number(q('cascadeLimit').value)&&!Number(q('indexLimit').value)){q('boardPause').checked=false;put('boardPauseStatus','請先設定至少一項門檻');return;}put('boardPauseStatus',q('boardPause').checked?'監控中｜任一門檻達標停止':'尚未啟用');};
function updateBoardSignal(cells){
 const r=readVisible(),win=r?.values?.WinValue;
 if(!r||!Number.isFinite(win)){cascadeEvent=null;cascadeFull=false;cascadeLastWin=null;return;}
 if(cascadeScene!==r.scene||cascadeRound!==roundCount||cascadeAuto!==r.auto||(cascadeLastWin!==null&&win<cascadeLastWin)){cascadeScene=r.scene;cascadeRound=roundCount;cascadeAuto=r.auto;cascadeCount=0;cascadeFull=false;cascadeEvent=null;cascadeLastWin=0;cascadeFull=true;}
 const now=performance.now(),n=cells?.length||0;
 if(n===30){if(cascadeEvent&&now-cascadeEvent.at>700)cascadeEvent=null;cascadeFull=true;}
 else if(n>0&&n<=22&&(cascadeFull||cascadeCount===0&&!cascadeEvent)){cascadeFull=false;cascadeEvent={at:now,win:cascadeCount===0?0:(cascadeLastWin??win)};}
 if(cascadeEvent&&now-cascadeEvent.at<=700&&win>cascadeEvent.win+0.0000001){cascadeCount++;cascadeEvent=null;}
 else if(cascadeEvent&&now-cascadeEvent.at>700)cascadeEvent=null;
 cascadeLastWin=win;put('boardSignal','本輪連消估計 '+cascadeCount+' 次');
 const cascadeLimit=Number(q('cascadeLimit').value),indexLimit=Number(q('indexLimit').value);const cascadeHit=cascadeLimit>0&&cascadeCount>=cascadeLimit,indexHit=indexLimit>0&&boardIndexValue!==null&&boardIndexValue>=indexLimit;if(!q('boardPause').checked||signalStop||halt||!(cascadeHit||indexHit))return;
 const scene=r.scene;
 q('boardPause').checked=false;
 const reason=cascadeHit?'連消':'指數';
 if(stopAuto(scene)){signalStop={scene,at:now};put('boardPauseStatus',reason+'達標｜正在確認停止');}
 else{signalStop=null;put('boardPauseStatus',reason+'達標｜未確認停止，請手動停止自動轉動');}
}
function verifySignalStop(){if(!signalStop)return;const scene=page.cc?.director?.getScene();if(halt){signalStop=null;put('boardPauseStatus','已交由止盈止損監控處理');return;}if(scene===signalStop.scene&&autoButtons(scene,'AutoOn').length===1&&autoButtons(scene,'AutoOff').length===0){signalStop=null;put('boardPauseStatus','已確認自動轉動停止；監控已關閉');return;}if(scene!==signalStop.scene||performance.now()-signalStop.at>3500){signalStop=null;put('boardPauseStatus','未確認停止，請手動停止自動轉動');return;}}
function refreshBoard(){verifySignalStop();
 if(q('boardPanel').hidden||document.hidden){if(cascadeScene)resetCascade();return;}
 const cells=readBoard();if(cells&&cells.length===30)lastFullBoard=cells;calculateIndex(cells);updateBoardSignal(cells);
 if(!cells||!cells.length){put('boardState','● 等待可辨識畫面');q('boardState').style.color='#a9dbff';put('boardCoverage','目前無法確認格數');q('boardProgress').value=0;if(boardRendered){q('boardGrid').style.opacity='.45';q('boardGrid').setAttribute('aria-label','上一個已讀取盤面');}return;}
 const key=cells.map(v=>v.id+':'+v.x+':'+v.y).join('|');if(boardConsent){if(key!==boardKey){boardKey=key;boardSince=performance.now();}else collectSettledBoard(cells,key);}
 const counts=new Map();for(const v of cells)counts.set(v.id,(counts.get(v.id)||0)+1);
 const known=cells.filter(v=>boardSymbols[v.id]).length;
 put('boardState',known===30?'● 已讀取30格｜雷神之錘 II（待核對）':cells.length<30?'● 畫面變動中｜部分格數':'● 已讀取盤面，部分符號待命名');q('boardState').style.color=known===30?'#80dfb2':'#a9dbff';put('boardCoverage','已辨識 '+known+' / 30 格'+(cells.length<30?'（部分）':''));q('boardProgress').value=known;
 q('boardGrid').style.opacity='1';q('boardGrid').removeAttribute('aria-label');if(boardRendered===key)return;
 boardRendered=key;
 const nodes=[...counts].filter(([id])=>id!=='19').sort((a,b)=>b[1]-a[1]||Number(a[0])-Number(b[0])).map(([id,n])=>{
 const info=boardSymbols[id]||['符號 '+id,'?'];if(boardTiles.has(id)){const tile=boardTiles.get(id);tile.querySelector('strong').textContent='×'+n;tile.setAttribute('aria-label',info[0]+' ×'+n);return tile;}const tile=document.createElement('div');tile.className='board-tile';
 const icon=boardPreloaded.get(id)||document.createElement('div');icon.className='board-icon';if(boardIcons[id]){icon.src=boardIcons[id];icon.alt=info[0];icon.addEventListener('error',()=>{const fallback=document.createElement('div');fallback.className='board-icon';fallback.textContent=info[1];icon.replaceWith(fallback);},{once:true});}else icon.textContent=info[1];
 const label=document.createElement('span');label.textContent=info[0];const count=document.createElement('strong');count.textContent='×'+n;tile.append(icon,count);tile.setAttribute('aria-label',info[0]+' ×'+n);boardTiles.set(id,tile);return tile;
 });for(const node of nodes)q('boardGrid').append(node);for(const node of Array.from(q('boardGrid').children))if(!nodes.includes(node))node.remove();resizeBoard(boardScale,false);
}
const boardTimer=setInterval(refreshBoard,100);window.addEventListener('pagehide',()=>clearInterval(boardTimer),{once:true});
const timer=setInterval(refreshVisible,200);document.addEventListener('visibilitychange',refreshVisible);window.addEventListener('pagehide',()=>{clearInterval(timer);clearSpinBindings();},{once:true});refreshVisible();return;
})();
