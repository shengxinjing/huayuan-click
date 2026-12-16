(() => {
  if (globalThis.closeFlowerPanel) return globalThis.closeFlowerPanel();
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important';
  const root = host.attachShadow({mode:'closed'});
  root.innerHTML = `
    <style>
      * {box-sizing:border-box}
      aside {position:absolute;right:14px;top:16px;width:266px;max-height:calc(100vh - 32px);overflow:auto;padding:16px;pointer-events:auto;
        background:#fffdf7;color:#22443c;border:1px solid #dfebdf;border-radius:16px;
        font:14px/1.55 system-ui,sans-serif;box-shadow:0 6px 32px #061d2540}
      header,footer {display:flex;gap:8px;align-items:center}
      header {font-size:16px;font-weight:650;letter-spacing:.04em}
      header svg {width:26px;height:26px}
      button {font:600 13px system-ui;cursor:pointer;color:inherit;background:#edf2e7;border:0;border-radius:9px;padding:9px}
      button:disabled {opacity:.45;cursor:default}
      button:hover:enabled {filter:brightness(.94)}
      #close {margin-left:auto;background:transparent;font-size:20px;padding:0 5px}
      #status {margin:12px 0 14px;min-height:41px;font-size:13px}
      .section-title {margin:12px 0 6px;border-top:1px solid #e0e7db;padding-top:10px;font-size:13px;font-weight:600}
      .row {display:flex;gap:6px;align-items:center;flex-wrap:wrap}
      .row button {flex:1;white-space:nowrap;padding:8px 6px}
      #orderRun {background:#c87a19;color:white}
      #pearlRun {background:#2a6f97;color:white}
      #stop {background:#ffe5dc;color:#8d3224}
      label {display:flex;align-items:center;justify-content:space-between;gap:8px;margin:14px 0 4px;border-top:1px solid #e0e7db;padding-top:10px;font-size:13px;font-weight:600;cursor:pointer}
      input[type=checkbox][role=switch] {appearance:none;border:0;width:32px;height:19px;border-radius:11px;background:#bdc9c2;margin:0;cursor:pointer;flex:none}
      input[type=checkbox][role=switch]::before {content:"";display:block;width:13px;height:13px;margin:3px;border-radius:50%;background:white}
      input[type=checkbox][role=switch]:checked {background:#16664f}
      input[type=checkbox][role=switch]:checked::before {transform:translateX(13px)}
      #activity,#orderActivity,#pearlActivity {font-size:12px;color:#52685c}
      .stats-bar {margin:0 0 8px;padding:6px 9px;border-radius:8px;background:#f5efe0;color:#7a4b0c;font-size:12px;font-weight:600;line-height:1.4}
      .limit-row {display:flex;align-items:center;gap:6px;margin:6px 0 4px;font-size:12px;color:#3d574c}
      .limit-row input {width:76px;margin-left:auto;padding:4px 7px;border:1px solid #cfdcd0;border-radius:7px;background:#fff;color:#22443c;font:600 12px system-ui;text-align:right}
      .limit-row input:focus {outline:none;border-color:#16664f}
      .limit-row .unit {color:#52685c;flex:none}
      .log-head {display:flex;align-items:center;gap:6px;margin:12px 0 6px;border-top:1px solid #e0e7db;padding-top:10px;font-size:13px;font-weight:600}
      .log-btn {font:600 11px system-ui;padding:4px 8px;border-radius:6px}
      #logBox {width:100%;height:96px;resize:vertical;padding:6px 8px;border:1px solid #d5dfd5;border-radius:8px;background:#f6f8f4;color:#2c433b;font:11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;user-select:text;white-space:pre-wrap}
      small {display:block;font-size:11px;color:#65736a;margin-top:11px}
      .dot {position:absolute;transform:translate(-50%,-50%);border:2px solid white;box-shadow:0 0 0 1px #104739,0 2px 5px #0004;
        border-radius:50%;width:25px;height:25px;padding:0;background:#176956;color:#fff;pointer-events:auto;font-size:12px}
      .dot.order-dot,.dot.pearl-plus {background:#d97b14;box-shadow:0 0 0 1px #8a4b06,0 2px 5px #0004}
      .dot.order-ready,.dot.pearl-full {background:#176956}
      .dot[aria-pressed=false] {background:#364340ad;border-style:dashed}
      #wakeFx {position:fixed;inset:0;pointer-events:none}
      .wake-dot {position:absolute;width:22px;height:22px;border-radius:50%;border:2px solid #16664f;background:#16664f26;
        transform:translate(-50%,-50%) scale(.9);transition:left .18s linear,top .18s linear,opacity .22s ease}
      #wakeTest {background:#16664f;color:white}
      [hidden] {display:none!important}
    </style>
    <div id="points"></div>
    <div id="wakeFx"></div>
    <aside>
      <header><svg viewBox="0 0 32 32" aria-hidden="true"><path stroke="#16664f" stroke-width="2" fill="none" d="M16 16v14m0-3Q6 27 4 20q9-1 12 7m0 0q3-8 12-7-2 7-12 7"/><path fill="#ed9e2b" d="M16 18C6 18 4 8 5 4q6 0 8 5l3-8 3 8q2-5 8-5c1 4-1 14-11 14"/></svg>
        花田点选助手 <small style="display:inline;margin:0;font-weight:500;color:#52685c">v0.5.13</small><button id="close" aria-label="关闭">×</button></header>
      <div id="status" role="status">仅在当前游戏页生效；可先点「拖动测试」或开启保持唤醒。</div>
      <label>保持花园唤醒<input type="checkbox" role="switch" id="awake" aria-describedby="activity"></label>
      <div class="row"><button id="wakeTest">拖动测试</button><button id="frameView">全景视野</button><button id="reloadGame">刷新重进</button><button id="stop" hidden>停止</button></div>
      <div id="activity" role="status">每 15 秒静默巡检（空闲不拖动画面，避免视野偏位）；检测到省电锁屏自动向右滑动解锁，检测到弹窗/子页面自动关闭。</div>
      <div class="section-title">顾客接单（花屋）</div>
      <div id="orderStats" class="stats-bar" role="status">尚未开始接单 · 累计 0 单</div>
      <div class="row"><button id="orderScan">识别顾客</button><button id="orderRun">一键接单</button></div>
      <label>持续自动接单<input type="checkbox" role="switch" id="autoOrder" aria-describedby="orderActivity"></label>
      <div class="limit-row"><span>接满停止上限</span><input type="number" id="orderLimit" min="0" step="1" inputmode="numeric" placeholder="不限" aria-label="接单数量上限"><span class="unit">单</span></div>
      <div id="orderActivity" role="status">首次自动拉到最大视野（Ctrl+滚轮），每 10 秒静默巡检花屋绿色对勾与感叹号，空闲不拖动、锁屏自动滑动解锁；找不到花屋最多拖动 4 次后自动刷新并重新拉大视野接单；支持自动勾选「快速交付」一步制作交付。</div>
      <div class="section-title">珍珠蚌雇人（桥右侧）</div>
      <div class="row"><button id="pearlScan">预览3格</button><button id="pearlRun">检查并雇人</button></div>
      <label>自动巡检珍珠蚌<input type="checkbox" role="switch" id="autoPearl" aria-describedby="pearlActivity"></label>
      <div id="pearlActivity" role="status">每 60 秒低优先检查蚌上方 3 格加号（有待接订单时自动让路）；有空位自动切换「世界」雇佣并关闭弹窗，满员跳过。</div>
      <div class="log-head"><span>运行日志 / 报错记录</span><button id="copyLog" class="log-btn" style="margin-left:auto">复制日志</button><button id="clearLog" class="log-btn">清空</button></div>
      <textarea id="logBox" readonly placeholder="暂无异常或关键事件；遇到锁屏或报错可点右上角「复制日志」发给我排查。"></textarea>
      <small>只处理选中目标 · Esc 停止所有操作</small>
    </aside>`;
  document.documentElement.append(host);
  const $ = id => root.getElementById(id);
  const panel = root.querySelector('aside');
  const wait = ms => {
    const d = Math.max(0, Number(ms) || 0);
    if (!document.hidden || d < 40 || d > 25000 || typeof chrome === 'undefined' || !chrome?.runtime?.sendMessage) {
      return new Promise(resolve => setTimeout(resolve, d));
    }
    return new Promise(resolve => {
      let settled = false;
      const done = () => { if (!settled) { settled = true; clearTimeout(t); resolve(); } };
      const t = setTimeout(done, d + 150);
      try {
        Promise.resolve(chrome.runtime.sendMessage({kind: 'garden-wait', ms: d})).then(done, () => {});
      } catch {}
    });
  };
  const stampNow = () => new Date().toTimeString().slice(0,8);
  const PANEL_VERSION = '0.5.13';
  const MAX_LOGS = 60;
  const logEntries = [];
  function addLog(level, msg) {
    const text = String(msg || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    logEntries.push('[' + stampNow() + '] [' + level + '] ' + text);
    if (logEntries.length > MAX_LOGS) logEntries.splice(0, logEntries.length - MAX_LOGS);
    const box = $('logBox');
    if (box) {
      box.value = logEntries.join('\n');
      box.scrollTop = box.scrollHeight;
    }
  }
  function buildDiagnosticDump() {
    let engine = '未就绪', boxDesc = 'none', bottomClip = 0;
    const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1;
    try {
      const g = origin || game();
      engine = g.isLyra ? 'Lyra' : 'PaladinX';
      boxDesc = Math.round(g.box.w) + 'x' + Math.round(g.box.h) + '@' + Math.round(g.box.x) + ',' + Math.round(g.box.y);
      bottomClip = Math.max(0, Math.round(g.box.y + g.box.h - g.box.vh));
    } catch (e) {
      engine = '异常:' + (e && e.message ? e.message : e);
    }
    const header = [
      '花田点选助手 v' + PANEL_VERSION,
      'URL=' + location.href,
      'engine=' + engine + ' box=' + boxDesc + ' vp=' + innerWidth + 'x' + innerHeight + ' dpr=' + dpr + ' bottomClip=' + bottomClip + 'px hidden=' + document.hidden,
      'switches=[唤醒:' + $('awake').checked + ', 自动接单:' + $('autoOrder').checked + ', 自动珍珠:' + $('autoPearl').checked + '] wakeCount=' + wakeCount + ' errStreak=' + consecutiveOrderErrors + ' limit=' + (getOrderLimit() || '不限'),
      'stats=' + ($('orderStats')?.textContent || ''),
      '--- LOGS (' + logEntries.length + ') ---'
    ].join('\n');
    return header + '\n' + (logEntries.length ? logEntries.join('\n') : '(无日志)');
  }
  if ($('copyLog')) {
    $('copyLog').onclick = async () => {
      const dump = buildDiagnosticDump();
      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(dump);
          copied = true;
        }
      } catch {}
      const box = $('logBox');
      if (!copied && box) {
        const prev = box.value;
        box.value = dump;
        try {
          box.focus?.();
          box.select?.();
          copied = !!(document.execCommand && document.execCommand('copy'));
        } catch {}
        if (!copied) {
          $('status').textContent = '已将完整诊断信息填入日志框，请按 Cmd+C 复制。';
          return;
        }
        box.value = prev;
      }
      $('copyLog').textContent = copied ? '已复制 ✓' : '复制失败';
      setTimeout(() => { if ($('copyLog')) $('copyLog').textContent = '复制日志'; }, 1500);
    };
  }
  if ($('clearLog')) {
    $('clearLog').onclick = () => {
      logEntries.length = 0;
      if ($('logBox')) $('logBox').value = '';
    };
  }
  const lifetime = new AbortController();
  const options = {capture:true,signal:lifetime.signal};
  const AWAKE_INTERVAL = 15000;
  const ORDER_INTERVAL = 10000;
  const PEARL_INTERVAL = 60000;
  const AUTO_RELOAD_THRESHOLD = 4;
  const AUTO_RELOAD_COOLDOWN_MS = 120000;
  const RESUME_STORAGE_KEY = 'garden_click_auto_resume_v1';
  const RELOAD_AT_KEY = 'garden_click_last_reload_at_v1';
  const RESUME_TTL_MS = 180000;
  const WAIT_FRAME_MSG = '等待游戏框架加载完成…（加载完毕后自动就绪）';
  let epoch = 0, busy = false, orderPoints = [], origin, lastShot = 0, initTimer = 0, touchSeq = 10000;
  let consecutiveOrderErrors = 0, lastOrderErrorAt = 0, postReloadGraceUntil = 0, resumeHandled = false;
  const autoSkipped = [];

  function readSession(key) {
    try { return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null; } catch { return null; }
  }
  function writeSession(key, val) {
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(key, val); } catch {}
  }
  function removeSession(key) {
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(key); } catch {}
  }

  function transientError(msg) {
    const e = Error(msg);
    e.transient = true;
    return e;
  }

  function collectCanvases(doc, frames, left, top, sx, sy, depth, out, crossOrigins, visited = new Set()) {
    if (!doc || visited.has(doc)) return;
    visited.add(doc);
    let canvases = [];
    try { canvases = [...doc.querySelectorAll('canvas')]; } catch { return; }
    for (const c of canvases) {
      const r = c.getBoundingClientRect();
      const w = r.width * sx, h = r.height * sy;
      if (w > 150 && h > 300 && (!c.checkVisibility || c.checkVisibility())) {
        const preferred = frames.some(f => f.preferred);
        out.push({
          canvas: c, doc, frames, preferred, left, top, sx, sy,
          x: left + r.left * sx, y: top + r.top * sy, w, h
        });
      }
    }
    if (depth >= 6) return;
    let iframes = [];
    try { iframes = [...doc.querySelectorAll('iframe')]; } catch { return; }
    for (const f of iframes) {
      const fr = f.getBoundingClientRect();
      if (fr.width < 150 || fr.height < 250) continue;
      let path = '', srcHost = '';
      if (f.src) {
        try {
          const u = new URL(f.src, doc.location?.href || location.href);
          path = u.pathname;
          if (u.protocol !== 'about:' && u.protocol !== 'javascript:') srcHost = u.host || f.src;
        } catch { srcHost = f.src; }
      }
      const isLyra = !!(f.name && f.name.includes('lyra')) || path.startsWith('/web/');
      const preferred = f.id === 'game-iframe' || isLyra || path.startsWith('/gameIframe');
      let subDoc = null;
      try { subDoc = f.contentDocument; } catch { subDoc = null; }
      if (!subDoc) {
        if (srcHost) crossOrigins.push(srcHost);
        continue;
      }
      const fsx = f.offsetWidth ? fr.width / f.offsetWidth : 1;
      const fsy = f.offsetHeight ? fr.height / f.offsetHeight : 1;
      collectCanvases(
        subDoc,
        frames.concat([{parentDoc: doc, iframe: f, parentLeft: left, parentTop: top, parentSx: sx, parentSy: sy, preferred, isLyra}]),
        left + (fr.left + f.clientLeft * fsx) * sx,
        top + (fr.top + f.clientTop * fsy) * sy,
        sx * fsx,
        sy * fsy,
        depth + 1,
        out,
        crossOrigins,
        visited
      );
    }
  }

  function game() {
    if (location.origin !== 'https://www.wanyiwan.top' ||
        (location.pathname !== '/game/xjskp' && location.pathname !== '/game/xjskp/'))
      throw Error('当前页面不是目标游戏。');
    const found = [], crossOrigins = [];
    collectCanvases(document, [], 0, 0, 1, 1, 0, found, crossOrigins);
    const best = found.sort((a, b) => (b.preferred - a.preferred) || (b.w * b.h - a.w * a.h))[0];
    if (!best) {
      if (crossOrigins.length) {
        throw Error('检测到跨域游戏框架（' + crossOrigins[0] + '），无法访问游戏画布。');
      }
      throw transientError('游戏框架仍在加载中，请稍候进入花园。');
    }
    const box = {x: best.x, y: best.y, w: best.w, h: best.h, vw: innerWidth, vh: innerHeight};
    if (box.x < -2 || box.x + box.w > innerWidth + 2 || box.y < -box.h * 0.28 || box.y + box.h * .5 > innerHeight || box.y + box.h * .5 < 0)
      throw Error('请把花园移回可见区域（至少露出主要画面）。');
    return {
      canvas: best.canvas, doc: best.doc, frames: best.frames,
      isLyra: best.frames.some(f => f.isLyra),
      box, left: best.left, top: best.top, sx: best.sx, sy: best.sy
    };
  }

  function place(box) {
    panel.style.left = box.x > 292 && innerWidth-box.x-box.w < 292 ? '12px' : 'auto';
    panel.style.top = '16px';
    if (Math.max(box.x,innerWidth-box.x-box.w)<292) panel.style.top = Math.max(4,box.y-20)+'px';
  }

  function guard(id, reference=origin) {
    if (id !== epoch || !host.isConnected) throw Error('已停止。');
    const current = game();
    if (reference.canvas !== current.canvas ||
        Object.keys(reference.box).some(k => Math.abs(current.box[k]-reference.box[k]) > 0.6))
      throw Error('窗口或画布位置变化，请重新识别。');
    return current;
  }

  function setBusyUI(active, message) {
    busy = active;
    if (active) {
      $('points').replaceChildren();
      $('wakeTest').disabled = $('frameView').disabled = $('orderScan').disabled = $('orderRun').disabled = $('pearlScan').disabled = $('pearlRun').disabled = true;
      $('stop').hidden = false;
    } else {
      $('stop').hidden = true;
      $('wakeTest').disabled = $('frameView').disabled = $('orderScan').disabled = $('orderRun').disabled = $('pearlScan').disabled = $('pearlRun').disabled = false;
      $('orderRun').textContent = '一键接单';
    }
    if (message !== undefined) $('status').textContent = message;
  }

  function lockActions() {
    busy = $('wakeTest').disabled = $('frameView').disabled = $('orderScan').disabled = $('orderRun').disabled = $('pearlScan').disabled = $('pearlRun').disabled = true;
  }

  function clearInit() {
    if (initTimer) {
      clearTimeout(initTimer);
      initTimer = 0;
    }
  }

  function reset(message) {
    clearInit();
    epoch++;
    orderPoints = [];
    $('points').replaceChildren();
    setBusyUI(false, message);
  }

  function stopAll() {
    autoSkipped.length = 0;
    consecutiveOrderErrors = 0;
    lastOrderErrorAt = 0;
    disableAwake('保持唤醒已关闭。');
    disableAutoOrder('持续自动接单已关闭。');
    disableAutoPearl('自动巡检珍珠蚌已关闭。');
    reset('已停止。重新识别后才能继续。');
  }
  function stopTask() {
    autoSkipped.length = 0;
    consecutiveOrderErrors = 0;
    lastOrderErrorAt = 0;
    if ($('autoOrder').checked) disableAutoOrder('持续自动接单已关闭。');
    if ($('autoPearl').checked) disableAutoPearl('自动巡检珍珠蚌已关闭。');
    reset('已停止当前任务。' + ($('awake').checked ? '保持唤醒仍开启。' : '重新识别后才能继续。'));
    if ($('awake').checked) scheduleBg();
  }
  function close() {
    clearInit();
    stopAll();
    lifetime.abort();
    host.remove();
    delete globalThis.closeFlowerPanel;
  }
  globalThis.closeFlowerPanel = close;
  $('close').onclick = close;
  $('stop').onclick = stopTask;
  function onKey(e) { if (e.key === 'Escape') stopAll(); }
  function manual(e) {
    if (!e.isTrusted) return;
    autoSkipped.length = 0;
    if (busy || orderPoints.length || $('points').children.length) reset('画面或操作变化，请重新识别。');
    const now = Date.now();
    if ($('awake').checked) nextAwakeAt = now + AWAKE_INTERVAL;
    if ($('autoOrder').checked) nextOrderAt = now + ORDER_INTERVAL;
    if ($('autoPearl').checked) nextPearlAt = now + PEARL_INTERVAL;
    if (bgEnabled()) scheduleBg();
  }
  window.addEventListener('keydown', onKey, options);
  window.addEventListener('resize', manual, options);
  window.addEventListener('scroll', manual, options);
  const listening = new WeakSet();
  function listen(doc) {
    if (listening.has(doc)) return;
    listening.add(doc);
    doc.addEventListener('pointerdown', manual, options);
    doc.addEventListener('wheel', manual, options);
    doc.addEventListener('keydown', onKey, options);
  }

  let phase = '';
  document.addEventListener('visibilitychange', () => {
    if (!bgEnabled()) return;
    if (document.hidden) {
      addLog('INFO', '窗口进入后台/被其他应用遮挡，继续尝试后台巡检（请保持本标签页激活且不要最小化）');
      scheduleBg();
    } else {
      addLog('INFO', '窗口回到前台');
      if (!busy) scheduleBg(500);
    }
  }, options);

  function scanBox(box) {
    if (!panel.getBoundingClientRect) return box;
    const pr = panel.getBoundingClientRect();
    if (!pr || pr.width <= 0 || pr.height <= 0) return box;
    const x1 = Math.max(0, Math.floor(pr.left - 4 - box.x));
    const y1 = Math.max(0, Math.floor(pr.top - 4 - box.y));
    const x2 = Math.min(Math.ceil(box.w), Math.ceil(pr.right + 4 - box.x));
    const y2 = Math.min(Math.ceil(box.h), Math.ceil(pr.bottom + 4 - box.y));
    if (x1 >= x2 || y1 >= y2) return box;
    return {...box, mask: {x1, y1, x2, y2}};
  }

  async function read(id, step, point) {
    phase = step;
    for (;;) {
      await wait(Math.max(0, lastShot+720-performance.now()));
      guard(id);
      lastShot = performance.now();
      const result = await chrome.runtime.sendMessage({kind:'garden-scan',step,point,box:scanBox(origin.box)});
      guard(id);
      if (result.error) throw Error(result.error);
      return result.value;
    }
  }

  const toBox = p => ({x: (p.ox || 0) + p.x * p.scale, y: (p.oy || 0) + p.y * p.scale});

  function inputTarget(view, p) {
    const {canvas,doc,isLyra,box,left,top,sx,sy} = view;
    const x = box.x + p.x, y = box.y + p.y;
    const clientX = (x-left)/sx, clientY = (y-top)/sy;
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight || clientX < 0 || clientY < 0)
      throw Error('目标被遮挡或页面不可见，已停止。');
    const pr = panel.getBoundingClientRect?.();
    if ((pr && pr.width > 0 && pr.height > 0 && x >= pr.left && x <= pr.right && y >= pr.top && y <= pr.bottom) ||
        document.elementFromPoint(x, y) === host)
      throw Error('目标被插件面板遮挡，请移开画面或调整窗口。');
    if (!isLyra) {
      const innerHit = doc.elementFromPoint?.(clientX, clientY);
      if (innerHit && innerHit !== canvas) throw Error('目标被遮挡或页面不可见，已停止。');
    }
    return {canvas,doc,isLyra,clientX,clientY};
  }

  function mouse({canvas,doc,clientX,clientY}, action, buttons) {
    const base = {clientX,clientY,buttons,button:0,bubbles:true,cancelable:true,composed:true,
      view:doc.defaultView,pointerId:1,pointerType:'mouse',isPrimary:true,detail:action==='move'?0:1};
    const types = action==='click' ? ['click'] : ['pointer'+action,'mouse'+action];
    for (const type of types) {
      const EventClass = type.startsWith('pointer') ? PointerEvent : MouseEvent;
      canvas.dispatchEvent(new EventClass(type,base));
    }
  }

  function sendTouch({canvas,doc,clientX,clientY}, type, id) {
    const win = doc.defaultView;
    if (!win?.Touch || !win?.TouchEvent) return false;
    const touch = new win.Touch({
      identifier: id, target: canvas,
      clientX, clientY, pageX: clientX, pageY: clientY, screenX: clientX, screenY: clientY
    });
    const active = type === 'touchend' || type === 'touchcancel' ? [] : [touch];
    canvas.dispatchEvent(new win.TouchEvent(type, {
      cancelable: true, bubbles: true, composed: true,
      touches: active, targetTouches: active, changedTouches: [touch]
    }));
    return true;
  }

  async function tapView(viewObj, p) {
    lastCanvasInputAt = Date.now();
    const hit = inputTarget(viewObj, p);
    if (hit.isLyra) {
      const tid = touchSeq++;
      if (sendTouch(hit, 'touchstart', tid)) {
        await wait(60);
        sendTouch(hit, 'touchend', tid);
        lastCanvasInputAt = Date.now();
        return;
      }
    }
    mouse(hit, 'down', 1);
    await wait(30);
    mouse(hit, 'up', 0);
    mouse(hit, 'click', 0);
    lastCanvasInputAt = Date.now();
  }

  async function tap(id, p) {
    await tapView(guard(id), p);
  }

  function avoidPanelDismiss(box, area, pt) {
    const a = area && area.cw >= 120 ? area : fallbackArea(box);
    let {x, y} = pt;
    const pr = panel.getBoundingClientRect?.();
    if (pr && pr.width > 0 && pr.height > 0 &&
        box.y + y >= pr.top && box.y + y <= pr.bottom &&
        box.x + x >= pr.left && box.x + x <= pr.right) {
      const leftSafe = pr.left - 10 - box.x;
      if (leftSafe >= a.ox + a.cw * 0.68) x = leftSafe;
    }
    return {x, y};
  }

  function topDismissPoint(box, area) {
    const topClip = Math.max(0, -box.y);
    const a = area && area.cw >= 120 ? area : fallbackArea(box);
    return avoidPanelDismiss(box, a, {
      x: a.ox + a.cw * 0.92,
      y: Math.max(topClip + 16, a.oy + Math.max(12, Math.min(28, a.ch * 0.025)))
    });
  }

  async function dragPath(checkFn, path, stepMs=22, settleMs=45, forceMouse=false) {
    for (const p of path) inputTarget(checkFn(), p);
    let hit = inputTarget(checkFn(), path[0]);
    const useTouch = !forceMouse && !!(hit.isLyra && hit.doc.defaultView?.Touch && hit.doc.defaultView?.TouchEvent);
    const tid = touchSeq++;
    if (useTouch) sendTouch(hit, 'touchstart', tid);
    else mouse(hit, 'down', 1);
    try {
      for (const p of path.slice(1)) {
        await wait(stepMs);
        hit = inputTarget(checkFn(), p);
        if (useTouch) sendTouch(hit, 'touchmove', tid);
        else mouse(hit, 'move', 1);
      }
      if (settleMs > 0) await wait(settleMs);
    } finally {
      if (useTouch) sendTouch(hit, 'touchend', tid);
      else mouse(hit, 'up', 0);
      lastCanvasInputAt = Date.now();
    }
  }

  async function sendCtrlWheelZoom(checkFn, p, deltaY = -40, steps = 10) {
    let hit = inputTarget(checkFn(), p);
    const win = hit.doc.defaultView || window;
    const Kbd = win.KeyboardEvent || globalThis.KeyboardEvent;
    const Whl = win.WheelEvent || globalThis.WheelEvent;
    const keyOpts = {
      key: 'Control', code: 'ControlLeft', keyCode: 17, which: 17,
      ctrlKey: true, bubbles: true, cancelable: true, composed: true, view: win
    };
    try { if (Kbd) hit.canvas.dispatchEvent(new Kbd('keydown', keyOpts)); } catch {}
    try { if (Kbd) win.dispatchEvent?.(new Kbd('keydown', keyOpts)); } catch {}
    try {
      for (let i = 0; i < steps; i++) {
        hit = inputTarget(checkFn(), p);
        if (Whl) {
          hit.canvas.dispatchEvent(new Whl('wheel', {
            bubbles: true, cancelable: true, composed: true, view: win,
            ctrlKey: true, deltaMode: 0, deltaX: 0, deltaY, deltaZ: 0,
            clientX: hit.clientX, clientY: hit.clientY, screenX: hit.clientX, screenY: hit.clientY
          }));
        }
        await wait(45);
      }
    } finally {
      const upOpts = {...keyOpts, ctrlKey: false};
      try { if (Kbd) hit.canvas.dispatchEvent(new Kbd('keyup', upOpts)); } catch {}
      try { if (Kbd) win.dispatchEvent?.(new Kbd('keyup', upOpts)); } catch {}
    }
  }

  let bgTimer, bgSeq = 0, wakeDir = 1, wakeCount = 0, wakeUnknownSeen = false, autoZoomTried = false, nextAwakeAt = 0, nextOrderAt = 0, nextPearlAt = 0, lastCanvasInputAt = 0;
  const bgEnabled = () => $('awake').checked || $('autoOrder').checked || $('autoPearl').checked;
  function fallbackArea(box) {
    if (box.w > box.h * 0.7) {
      const cw = Math.min(box.w, box.h * 503 / 894);
      return {ox: Math.max(0, (box.w - cw) * 0.5), oy: 0, cw, ch: box.h};
    }
    return {ox: 0, oy: 0, cw: box.w, ch: box.h};
  }
  function flashWake(box, p0, p1) {
    const fx = $('wakeFx');
    if (!fx) return;
    const ring = document.createElement('div');
    ring.className = 'wake-dot';
    ring.style.left = box.x + p0.x + 'px';
    ring.style.top = box.y + p0.y + 'px';
    fx.replaceChildren(ring);
    setTimeout(() => { if (ring.isConnected) { ring.style.left = box.x + p1.x + 'px'; ring.style.top = box.y + p1.y + 'px'; } }, 60);
    setTimeout(() => { if (ring.isConnected) { ring.style.left = box.x + p0.x + 'px'; ring.style.top = box.y + p0.y + 'px'; ring.style.opacity = '0'; } }, 220);
    setTimeout(() => { if (ring.isConnected) ring.remove(); }, 460);
  }
  async function performKeepAwakeDrag(checkFn, viewObj, area) {
    const box = viewObj.box;
    const a = area && area.cw >= 120 ? area : fallbackArea(box);
    const visTop = Math.max(a.oy + 24, -box.y + 40);
    const visBot = Math.min(a.oy + a.ch - 24, box.vh - box.y - 40);
    const clampY = y => visTop <= visBot ? Math.max(visTop, Math.min(visBot, y)) : (visTop + visBot) * 0.5;
    const dragY = clampY(a.oy + a.ch * 0.29);
    const pr = panel.getBoundingClientRect?.();
    let safeLeft = a.ox + 16;
    let safeRight = a.ox + a.cw - 16;
    if (pr && pr.width > 0 && pr.height > 0 && box.y + dragY >= pr.top - 4 && box.y + dragY <= pr.bottom + 4) {
      if (pr.left > box.x + safeLeft + 48) safeRight = Math.min(safeRight, pr.left - 10 - box.x);
      else if (pr.right < box.x + safeRight - 48) safeLeft = Math.max(safeLeft, pr.right + 10 - box.x);
    }
    const dist = Math.min(
      54,
      Math.max(28, Math.round(a.cw * 0.13)),
      Math.max(24, Math.floor((safeRight - safeLeft) * 0.45))
    );
    let x0, x1;
    if (wakeDir > 0) {
      x0 = Math.min(safeRight - dist, Math.max(safeLeft, a.ox + a.cw * 0.68));
      x1 = Math.min(safeRight, x0 + dist);
    } else {
      x0 = Math.min(safeRight, Math.max(safeLeft + dist, a.ox + a.cw * 0.84));
      x1 = Math.max(safeLeft, x0 - dist);
    }
    const p0 = {x: x0, y: dragY};
    const p1 = {x: x1, y: dragY};
    const outPath = Array.from({length: 13}, (_, i) => ({x: p0.x + (p1.x - p0.x) * i / 12, y: dragY}));
    const backPath = Array.from({length: 13}, (_, i) => ({x: p1.x + (p0.x - p1.x) * i / 12, y: dragY}));
    flashWake(box, p0, p1);
    await dragPath(checkFn, outPath, 18, 90);
    await wait(160);
    await dragPath(checkFn, backPath, 18, 90);
    try { mouse(inputTarget(checkFn(), p0), 'move', 0); } catch {}
    try {
      window.dispatchEvent(new MouseEvent('mousemove', {
        clientX: box.x + p0.x, clientY: box.y + p0.y, buttons: 0, bubbles: true
      }));
    } catch {}
    wakeDir = -wakeDir;
    wakeCount++;
    lastCanvasInputAt = Date.now();
    const engine = viewObj.isLyra ? 'Lyra' : 'PaladinX';
    $('activity').textContent = ($('awake').checked ? '保持唤醒运行中（' : '自动任务联动防锁屏（') + engine + ' 引擎）· 已保活 ' + wakeCount + ' 次 · ' + stampNow();
    if (wakeCount === 1 || wakeCount % 10 === 0) {
      addLog('INFO', '防锁屏拖动 #' + wakeCount + '（' + engine + ', 唤醒=' + $('awake').checked + ', 自动接单=' + $('autoOrder').checked + '）');
    }
  }
  function scheduleBg(delayOverride) {
    clearTimeout(bgTimer);
    const seq = ++bgSeq;
    if (!bgEnabled()) return;
    let delay = delayOverride;
    if (delay === undefined) {
      const due = [];
      if ($('awake').checked) due.push(nextAwakeAt);
      if ($('autoOrder').checked) due.push(nextOrderAt);
      if ($('autoPearl').checked) due.push(nextPearlAt);
      delay = due.length ? Math.max(500, Math.min(...due) - Date.now()) : AWAKE_INTERVAL;
    }
    let fired = false;
    const fire = () => {
      if (fired || seq !== bgSeq || !bgEnabled()) return;
      fired = true;
      clearTimeout(bgTimer);
      backgroundTick(seq);
    };
    bgTimer = setTimeout(fire, delay);
    if (document.hidden && delay >= 40 && delay <= 25000 && typeof chrome !== 'undefined' && chrome?.runtime?.sendMessage) {
      try {
        Promise.resolve(chrome.runtime.sendMessage({kind: 'garden-wait', ms: delay})).then(fire, () => {});
      } catch {}
    }
  }
  function disableAwake(message) {
    wakeUnknownSeen = false;
    $('awake').checked = false;
    $('activity').textContent = message;
    scheduleBg();
  }
  function disableAutoOrder(message) {
    consecutiveOrderErrors = 0;
    lastOrderErrorAt = 0;
    $('autoOrder').checked = false;
    $('orderActivity').textContent = message;
    scheduleBg();
  }
  function disableAutoPearl(message) {
    $('autoPearl').checked = false;
    $('pearlActivity').textContent = message;
    scheduleBg();
  }
  $('awake').onchange = () => {
    if (!$('awake').checked) {
      addLog('INFO', '保持花园唤醒已关闭');
      return disableAwake('保持唤醒已关闭。');
    }
    wakeCount = 0;
    wakeUnknownSeen = false;
    nextAwakeAt = 0;
    addLog('INFO', '开启保持花园唤醒');
    $('activity').textContent = '正在检查游戏画面…';
    scheduleBg(0);
  };
  $('wakeTest').onclick = async () => {
    if (busy) return;
    const id = epoch;
    lockActions();
    try {
      origin = game();
      listen(origin.doc);
      place(origin.box);
      const engine = origin.isLyra ? 'Lyra' : 'PaladinX';
      $('status').textContent = '正在执行测试拖动…';
      await performKeepAwakeDrag(() => guard(id), origin, null);
      setBusyUI(false, '已完成一次测试拖动（' + engine + ' 引擎）。如画面有轻微左右回弹，说明保活有效。');
    } catch (e) { if (id === epoch) { addLog('ERR', '拖动测试失败: ' + (e.message || e)); reset(e.message); } }
  };
  let orderSessionStart = '', orderSessionTotal = 0;
  function getOrderLimit() {
    const el = $('orderLimit');
    if (!el) return 0;
    const raw = String(el.value ?? '').trim();
    if (!raw) return 0;
    const n = Math.floor(Number(raw));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }
  function renderOrderStats() {
    const el = $('orderStats');
    if (!el) return;
    const lim = getOrderLimit();
    const countText = lim > 0 ? (orderSessionTotal + '/' + lim) : String(orderSessionTotal);
    el.textContent = orderSessionStart
      ? ('自 ' + orderSessionStart + ' 开始接单 · 累计 ' + countText + ' 单')
      : ('尚未开始接单 · 累计 ' + countText + ' 单');
  }
  function onOrderLimitChange() {
    renderOrderStats();
    const lim = getOrderLimit();
    if ($('autoOrder').checked && !busy && lim > 0 && orderSessionTotal >= lim) {
      addLog('INFO', '已达到设定接单上限（' + orderSessionTotal + '/' + lim + ' 单），自动停止持续接单');
      disableAutoOrder('已达到设定上限（' + orderSessionTotal + '/' + lim + ' 单），持续自动接单已停止 · ' + stampNow());
    }
  }
  if ($('orderLimit')) {
    $('orderLimit').oninput = onOrderLimitChange;
    $('orderLimit').onchange = onOrderLimitChange;
  }
  function startOrderSession() {
    orderSessionStart = stampNow();
    orderSessionTotal = 0;
    renderOrderStats();
  }
  function triggerPageReload(reason, {manual = false} = {}) {
    const now = Date.now();
    if (!manual) {
      const lastReload = Number(readSession(RELOAD_AT_KEY) || 0);
      if (lastReload && now - lastReload < AUTO_RELOAD_COOLDOWN_MS) {
        const leftSec = Math.ceil((AUTO_RELOAD_COOLDOWN_MS - (now - lastReload)) / 1000);
        addLog('WARN', '距上次自动刷新不足 2 分钟（剩余 ' + leftSec + 's 冷却），暂不重复刷新');
        consecutiveOrderErrors = 0;
        lastOrderErrorAt = 0;
        return false;
      }
    }
    const payload = {
      at: now,
      reason: String(reason || '').slice(0, 120),
      awake: $('awake').checked,
      autoOrder: $('autoOrder').checked,
      autoPearl: $('autoPearl').checked,
      orderLimit: getOrderLimit(),
      orderSessionStart,
      orderSessionTotal
    };
    writeSession(RESUME_STORAGE_KEY, JSON.stringify(payload));
    if (!manual) writeSession(RELOAD_AT_KEY, String(now));
    consecutiveOrderErrors = 0;
    lastOrderErrorAt = 0;
    addLog('WARN', (manual ? '手动刷新重进：' : '连续异常 ' + AUTO_RELOAD_THRESHOLD + ' 次，自动刷新页面重置视角：') + payload.reason);
    $('orderActivity').textContent = '正在刷新页面并自动恢复挂机…';
    $('status').textContent = '正在刷新页面重置游戏视角，加载后将自动点击「开始游戏」并恢复…';
    epoch++;
    bgSeq++;
    clearTimeout(bgTimer);
    clearInit();
    try {
      location.reload();
    } catch (err) {
      addLog('ERR', '触发页面刷新失败: ' + (err && err.message ? err.message : err));
      return false;
    }
    return true;
  }
  function recordOrderError(reason) {
    if (!$('autoOrder').checked) return false;
    const now = Date.now();
    if (lastOrderErrorAt && now - lastOrderErrorAt > 300000) {
      consecutiveOrderErrors = 0;
    }
    lastOrderErrorAt = now;
    consecutiveOrderErrors++;
    if (consecutiveOrderErrors >= AUTO_RELOAD_THRESHOLD) {
      return triggerPageReload(reason);
    }
    return false;
  }
  if ($('reloadGame')) {
    $('reloadGame').onclick = () => triggerPageReload('手动刷新重进', {manual: true});
  }

  $('autoOrder').onchange = () => {
    consecutiveOrderErrors = 0;
    lastOrderErrorAt = 0;
    if (!$('autoOrder').checked) {
      addLog('INFO', '持续自动接单已关闭');
      return disableAutoOrder('持续自动接单已关闭。');
    }
    autoSkipped.length = 0;
    autoZoomTried = false;
    startOrderSession();
    const now = Date.now();
    nextOrderAt = 0;
    if (!$('awake').checked) {
      lastCanvasInputAt = now;
      nextAwakeAt = Math.max(nextAwakeAt, now + AWAKE_INTERVAL);
    }
    const lim = getOrderLimit();
    addLog('INFO', '开启持续自动接单（每 10s 静默巡检' + (lim > 0 ? '，上限 ' + lim + ' 单' : '') + '，锁屏自动滑动解锁，空闲不拖动画面）');
    $('orderActivity').textContent = '正在巡检花屋顾客…';
    scheduleBg(0);
  };
  $('autoPearl').onchange = () => {
    if (!$('autoPearl').checked) {
      addLog('INFO', '自动巡检珍珠蚌已关闭');
      return disableAutoPearl('自动巡检珍珠蚌已关闭。');
    }
    const now = Date.now();
    nextPearlAt = 0;
    if (!$('awake').checked) {
      lastCanvasInputAt = now;
      nextAwakeAt = Math.max(nextAwakeAt, now + AWAKE_INTERVAL);
    }
    addLog('INFO', '开启自动巡检珍珠蚌（每 60s 低优先巡检）');
    $('pearlActivity').textContent = '正在检查珍珠蚌雇人状态…';
    scheduleBg(0);
  };
  window.addEventListener('pagehide', close, {once:true,signal:lifetime.signal});

  function isSkippedCustomer(c, list) {
    const now = Date.now();
    const radius = Math.max(20, 36 * (c.zoom || 1));
    return list.some(s => (!s.at || now - s.at < 120000) && Math.hypot(c.x - s.x, c.y - s.y) < radius);
  }

  async function unlockSleep(checkFn, slider, readScreen, setStatus) {
    addLog('WARN', '检测到省电锁屏 slider=' + JSON.stringify(slider) + '，准备尝试解锁');
    setStatus('检测到游戏省电画面，正在向右拖动花朵箭头解锁…');
    let cur = slider;
    const again = await readScreen();
    if (again.screen !== 'sleep') {
      addLog('INFO', '省电画面已提前退回: ' + again.screen);
      return again;
    }
    if (again.slider &&
        Math.abs(again.slider.x - slider.x) <= 14 &&
        Math.abs(again.slider.end - slider.end) <= 14 &&
        Math.abs(again.slider.y - slider.y) <= 10) {
      cur = again.slider;
    } else {
      addLog('ERR', '省电滑条坐标变化: old=' + JSON.stringify(slider) + ' new=' + JSON.stringify(again.slider));
      throw Error('滑条画面已变化，请手动确认。');
    }
    const attempts = [
      {label: '触控拖动', forceMouse: false, steps: 20, stepMs: 24, settleMs: 100, padL: 0, padR: 0},
      {label: '鼠标轨迹', forceMouse: true, steps: 20, stepMs: 24, settleMs: 120, padL: 0, padR: 0},
      {label: '慢速触控加长', forceMouse: false, steps: 28, stepMs: 28, settleMs: 150, padL: 4, padR: 18},
      {label: '慢速鼠标加长', forceMouse: true, steps: 28, stepMs: 28, settleMs: 150, padL: 4, padR: 18},
    ];
    let view = again;
    for (let idx = 0; idx < attempts.length; idx++) {
      const a = attempts[idx];
      const s = view.slider || cur;
      const v = checkFn();
      const pr = panel.getBoundingClientRect?.();
      let rightLimit = Math.min(v.box.w - 8, innerWidth - v.box.x - 8);
      if (pr && pr.width > 0 && pr.height > 0 && v.box.y + s.y >= pr.top && v.box.y + s.y <= pr.bottom) {
        if (v.box.x + s.end < pr.left) rightLimit = Math.min(rightLimit, pr.left - 8 - v.box.x);
      }
      const x0 = Math.max(8, s.x - a.padL);
      const x1 = Math.max(s.end, Math.min(rightLimit, s.end + a.padR));
      const path = Array.from({length: a.steps + 1}, (_, i) => ({x: x0 + (x1 - x0) * i / a.steps, y: s.y}));
      setStatus('正在解锁省电锁屏（第 ' + (idx + 1) + '/' + attempts.length + ' 次：' + a.label + '）…');
      addLog('WARN', '省电解锁尝试 ' + (idx + 1) + '/' + attempts.length + '（' + a.label + ' x=' + Math.round(x0) + '->' + Math.round(x1) + ', y=' + Math.round(s.y) + '）');
      await dragPath(checkFn, path, a.stepMs, a.settleMs, a.forceMouse);
      await wait(1100);
      view = await readScreen();
      if (view.screen !== 'sleep') {
        addLog('INFO', '第 ' + (idx + 1) + ' 次尝试解锁省电锁屏成功 -> screen=' + view.screen);
        return view;
      }
    }
    addLog('ERR', '已连续重试 ' + attempts.length + ' 次滑动解锁省电屏均失败（slider=' + JSON.stringify(view.slider || cur) + '）');
    return view;
  }

  const ORDER_SCREENS = ['order-make', 'order-deliver', 'order-quick-deliver'];
  const PEARL_SCREENS = ['pearl-home', 'pearl-hire-friend', 'pearl-hire-select', 'pearl-hire-world', 'pearl-confirm', 'pearl-done', 'pearl-hire-empty'];

  async function clearEntryBlockers(view, fallbackBox, readScreen, clickPoint, setStatus, maxDismiss = 5, checkFn = null, {keepScreens = []} = {}) {
    let started = false;
    let dismissed = 0;
    while (dismissed < maxDismiss) {
      if (keepScreens.includes(view.screen)) break;
      if (view.screen === 'sleep') {
        if (!checkFn) break;
        dismissed++;
        view = await unlockSleep(checkFn, view.slider, readScreen, setStatus);
        if (view.screen === 'sleep') break;
        continue;
      }
      if (view.screen === 'start-game') {
        if (started) break;
        started = true;
        setStatus('检测到「开始游戏」按钮，正在点击进入游戏…');
        await clickPoint(view.button);
        await wait(3500);
        view = await readScreen();
        if (view.screen === 'unknown') {
          await wait(2500);
          view = await readScreen();
        }
        continue;
      }
      if (view.screen === 'popup-close') {
        dismissed++;
        setStatus('检测到额外弹窗，正在点击右上角红色 X 关闭（第 ' + dismissed + ' 次）…');
        await clickPoint(view.button);
        await wait(1000);
        view = await readScreen();
        continue;
      }
      if (view.screen === 'subpage-back') {
        dismissed++;
        setStatus('检测到非订单/雇佣子页面，正在点击左上角退出箭头（第 ' + dismissed + ' 次）…');
        await clickPoint(view.button);
        await wait(1100);
        view = await readScreen();
        continue;
      }
      let nextLabel = '', nextPt = null, nextWait = 950;
      if (view.screen === 'craft') {
        nextLabel = '检测到「制作花艺」弹窗，正在点击右上角关闭';
        nextPt = view.close || topDismissPoint(fallbackBox, view.content);
      } else if (view.screen === 'reward' || view.screen === 'done') {
        nextLabel = '检测到已完成提示弹窗，正在点击关闭';
        nextPt = view.button;
      } else if (ORDER_SCREENS.includes(view.screen)) {
        nextLabel = '检测到其他订单弹窗，正在关闭返回花园';
        nextPt = view.close || topDismissPoint(fallbackBox, view.content);
      } else if (PEARL_SCREENS.includes(view.screen)) {
        nextLabel = '检测到珍珠蚌弹窗，正在安全关闭返回花园';
        nextPt = view.close || topDismissPoint(fallbackBox, view.content);
      } else if (view.screen === 'menu') {
        nextLabel = '检测到花田收获菜单，正在点击右上角收起';
        nextPt = topDismissPoint(fallbackBox, view.content);
        nextWait = 900;
      } else if (view.screen === 'unknown') {
        nextLabel = '检测到遮挡弹窗，正在点击右上角关闭';
        nextPt = view.dismiss ? avoidPanelDismiss(fallbackBox, view.content, view.dismiss) : topDismissPoint(fallbackBox, view.content);
        nextWait = 1100;
      }
      if (nextPt) {
        dismissed++;
        addLog('WARN', '关闭阻挡画面 screen=' + view.screen + (view.diag ? ' [' + view.diag + ']' : '') + ' -> click(' + Math.round(nextPt.x) + ',' + Math.round(nextPt.y) + ') #' + dismissed);
        setStatus(nextLabel + '（第 ' + dismissed + ' 次）…');
        await clickPoint(nextPt);
        await wait(nextWait);
        view = await readScreen();
        continue;
      }
      break;
    }
    if (view.screen !== 'garden' && !keepScreens.includes(view.screen)) {
      addLog('WARN', '清理弹窗后仍停留在 screen=' + view.screen + '（dismissed=' + dismissed + '）');
    }
    return {view, started, dismissed};
  }

  async function backgroundTick(seq) {
    if (busy) {
      if ($('awake').checked) $('activity').textContent = '正在处理自动化任务，空闲后继续保持唤醒。';
      if ($('autoOrder').checked) $('orderActivity').textContent = '正在处理任务，空闲后继续巡检订单。';
      if ($('autoPearl').checked) $('pearlActivity').textContent = '正在处理任务，空闲后继续巡检珍珠蚌。';
      return scheduleBg(5000);
    }
    const id = epoch;
    let source, retryDelay;
    const check = () => {
      if (busy || seq !== bgSeq || !bgEnabled()) {
        const err = Error('已暂停。');
        err.paused = true;
        throw err;
      }
      return guard(id, source);
    };
    async function screen() {
      await wait(Math.max(0, lastShot+750-performance.now()));
      check();
      lastShot = performance.now();
      const result = await chrome.runtime.sendMessage({kind:'garden-scan',step:'order-ui',box:scanBox(source.box)});
      check();
      if (result.error) throw Error(result.error);
      return result.value;
    }
    async function runAwakeCycle() {
      nextAwakeAt = Date.now() + AWAKE_INTERVAL;
      wakeCount++;
      const engine = source.isLyra ? 'Lyra' : 'PaladinX';
      $('activity').textContent = '保持唤醒监测中（画面正常，不拖动页面 · ' + engine + '）· 已巡检 ' + wakeCount + ' 次 · ' + stampNow();
      if (wakeCount === 1 || wakeCount % 20 === 0) {
        addLog('INFO', '唤醒巡检 #' + wakeCount + '（画面正常，未拖动页面）');
      }
    }
    try {
      const now = Date.now();
      const orderDue = $('autoOrder').checked && now >= nextOrderAt;
      const pearlDue = $('autoPearl').checked && now >= nextPearlAt;
      const awakeDue = $('awake').checked && now >= nextAwakeAt;
      if (!orderDue && !pearlDue && !awakeDue) return;
      source = game();
      listen(source.doc);
      let view = await screen();
      if (view.screen === 'sleep') {
        const updateSleepMsg = msg => {
          if ($('awake').checked) $('activity').textContent = msg;
          else if (orderDue) $('orderActivity').textContent = msg;
          else if (pearlDue) $('pearlActivity').textContent = msg;
        };
        view = await unlockSleep(check, view.slider, screen, updateSleepMsg);
        if (view.screen === 'sleep') throw Error('未确认唤醒，请手动滑动后再开启。');
        if (orderPoints.length || $('points').children.length) reset('花园已唤醒，请重新识别。');
        nextAwakeAt = Date.now() + AWAKE_INTERVAL;
        if ($('awake').checked) {
          $('activity').textContent = '已滑动解锁省电模式，继续保持唤醒 · ' + stampNow();
          if (!orderDue && !pearlDue && view.screen === 'garden') return;
        } else if ($('autoOrder').checked) {
          $('orderActivity').textContent = '检测到省电锁屏并已滑动解锁，继续自动接单 · ' + stampNow();
          if (!orderDue && !pearlDue && view.screen === 'garden') return;
        } else if ($('autoPearl').checked) {
          $('pearlActivity').textContent = '检测到省电锁屏并已滑动解锁，继续巡检珍珠蚌 · ' + stampNow();
          if (!orderDue && !pearlDue && view.screen === 'garden') return;
        }
      }
      const bgKeep = orderDue ? ['order-deliver', 'order-quick-deliver'] : (pearlDue ? PEARL_SCREENS : []);
      if (view.screen !== 'garden' && !bgKeep.includes(view.screen)) {
        const maxDismiss = (awakeDue && !orderDue && !pearlDue && wakeUnknownSeen) ? 3 : 5;
        wakeUnknownSeen = true;
        const updateDueStatus = msg => {
          if (awakeDue) $('activity').textContent = msg;
          if (orderDue) $('orderActivity').textContent = msg;
          if (pearlDue) $('pearlActivity').textContent = msg;
        };
        const res = await clearEntryBlockers(
          view,
          source.box,
          screen,
          p => tapView(check(), p),
          updateDueStatus,
          maxDismiss,
          check,
          {keepScreens: bgKeep}
        );
        view = res.view;
        if (view.screen !== 'garden' && !bgKeep.includes(view.screen)) {
          if (res.started) {
            consecutiveOrderErrors = 0;
            lastOrderErrorAt = 0;
            postReloadGraceUntil = Date.now() + 25000;
            updateDueStatus('已点击「开始游戏」，等待进入花园… · ' + stampNow());
            retryDelay = 5000;
            return;
          }
          if (orderDue && Date.now() >= postReloadGraceUntil && recordOrderError('清理弹窗后仍停留在 ' + view.screen)) {
            return;
          }
          updateDueStatus('已尝试关闭弹窗，仍未回到花园 · ' + stampNow());
          const nextNow = Date.now();
          if (awakeDue) nextAwakeAt = nextNow + AWAKE_INTERVAL;
          if (orderDue) nextOrderAt = nextNow + ORDER_INTERVAL;
          if (pearlDue) nextPearlAt = nextNow + PEARL_INTERVAL;
          return;
        }
      }
      wakeUnknownSeen = false;
      if (view.screen === 'garden' || bgKeep.includes(view.screen)) {
        if (orderDue) {
          const lim = getOrderLimit();
          if (lim > 0 && orderSessionTotal >= lim) {
            addLog('INFO', '已达到设定接单上限（' + orderSessionTotal + '/' + lim + ' 单），自动停止持续接单');
            disableAutoOrder('已达到设定上限（' + orderSessionTotal + '/' + lim + ' 单），持续自动接单已停止 · ' + stampNow());
            return;
          }
          nextOrderAt = Date.now() + ORDER_INTERVAL;
          const openOrder = ORDER_SCREENS.includes(view.screen);
          const needsFrame = !openOrder && !view.hasHouse;
          const needsWide = !openOrder && !autoZoomTried && (!view.houseZoom || view.houseZoom > 0.75);
          const pending = openOrder || (view.hasHouse && view.customers.some(c => !isSkippedCustomer(c, autoSkipped)));
          if (pending || needsFrame || needsWide) {
            const orderRes = await runOrders({fromAuto: true});
            if (orderRes && (orderRes.reloaded || orderRes.reachedLimit)) return;
            const doneNow = Date.now();
            nextOrderAt = doneNow + (orderRes && orderRes.retryMs ? orderRes.retryMs : ORDER_INTERVAL);
            if ($('awake').checked) nextAwakeAt = doneNow + AWAKE_INTERVAL;
            return;
          }
          $('orderActivity').textContent = (view.customers.length ? '暂无可接顾客（已跳过缺料）· ' : '巡检完成，暂无可接顾客 · ') + stampNow();
        }
        if (pearlDue && (view.screen === 'garden' || PEARL_SCREENS.includes(view.screen)) && Date.now() >= nextPearlAt) {
          const hasWaitingOrder = $('autoOrder').checked && (
            ORDER_SCREENS.includes(view.screen) ||
            (view.hasHouse && view.customers.some(c => !isSkippedCustomer(c, autoSkipped)))
          );
          if (hasWaitingOrder) {
            nextOrderAt = 0;
            nextPearlAt = Date.now() + 15000;
            $('pearlActivity').textContent = '优先处理花屋接单，延后珍珠蚌巡检 · ' + stampNow();
            return;
          }
          await runPearlCheck({fromAuto: true, allowPan: true});
          const doneNow = Date.now();
          nextPearlAt = doneNow + PEARL_INTERVAL;
          if ($('awake').checked) nextAwakeAt = doneNow + AWAKE_INTERVAL;
          return;
        }
        if (awakeDue && Date.now() >= nextAwakeAt) {
          await runAwakeCycle();
        }
      } else {
        const msg = '当前有业务弹窗或花田菜单，本次跳过 · ' + stampNow();
        if (orderDue) {
          nextOrderAt = Date.now() + ORDER_INTERVAL;
          $('orderActivity').textContent = msg;
        }
        if (pearlDue) {
          nextPearlAt = Date.now() + PEARL_INTERVAL;
          $('pearlActivity').textContent = msg;
        }
        if (awakeDue && Date.now() >= nextAwakeAt) {
          await runAwakeCycle();
        }
      }
    } catch (e) {
      if (seq === bgSeq && id === epoch) {
        if (e.paused) {
          if (busy) retryDelay = 5000;
        } else if (e.transient) {
          const msg = '等待游戏框架加载完成… · ' + stampNow();
          if ($('awake').checked) $('activity').textContent = msg;
          if ($('autoOrder').checked) $('orderActivity').textContent = msg;
          if ($('autoPearl').checked) $('pearlActivity').textContent = msg;
          retryDelay = 3000;
        } else {
          const msg = e.message || '';
          const fatalPage = /当前页面不是目标游戏/.test(msg);
          const tabUnavailable = /游戏标签页已切换|浏览器窗口已最小化/.test(msg);
          const recoverable = /窗口或画布位置变化|游戏标签页已切换|浏览器窗口已最小化|可见区域|滑条|未确认唤醒|遮挡/.test(msg);
          addLog('ERR', '后台巡检异常' + (fatalPage ? '[致命]' : '') + ': ' + msg);
          if ($('awake').checked) {
            if (fatalPage) disableAwake('已暂停。' + msg);
            else {
              $('activity').textContent = '保持唤醒等待恢复（' + msg + '）· ' + stampNow();
              retryDelay = 5000;
            }
          }
          if ($('autoOrder').checked) {
            if (fatalPage) disableAutoOrder('已暂停。' + msg);
            else if (tabUnavailable) {
              $('orderActivity').textContent = '等待切回游戏标签页/还原窗口（' + msg + '）· ' + stampNow();
              nextOrderAt = Date.now() + 4800;
              retryDelay = 5000;
            } else {
              if (recordOrderError(msg)) return;
              $('orderActivity').textContent = '接单巡检异常，等待重试（连续第 ' + consecutiveOrderErrors + '/' + AUTO_RELOAD_THRESHOLD + ' 次：' + msg + '）· ' + stampNow();
              nextOrderAt = Date.now() + 4800;
              retryDelay = 5000;
            }
          }
          if ($('autoPearl').checked) {
            if (recoverable && !fatalPage) {
              $('pearlActivity').textContent = '等待恢复（' + msg + '）· ' + stampNow();
              retryDelay = 5000;
            } else {
              disableAutoPearl('已暂停。' + msg);
            }
          }
        }
      }
    } finally {
      if (seq === bgSeq && bgEnabled()) scheduleBg(retryDelay);
    }
  }

  function updateOrderCount() {
    const n = orderPoints.filter(p => p.on).length;
    $('orderRun').disabled = !n;
    $('orderRun').textContent = '接单 ' + n + ' 位';
    $('status').textContent = '花屋内标记 ' + orderPoints.length + ' 位顾客。点编号可排除，点「接单 ' + n + ' 位」开始。';
  }

  async function pollOrderUI(id, wanted, timeoutMs) {
    const deadline = performance.now() + timeoutMs;
    let last;
    for (;;) {
      last = await read(id, 'order-ui');
      if (wanted.includes(last.screen) || performance.now() >= deadline) return last;
      await wait(450);
    }
  }

  async function ensureGarden(id, {keepScreens = []} = {}) {
    let ui = await read(id, 'order-ui');
    if (ui.screen !== 'garden' && !keepScreens.includes(ui.screen)) {
      const res = await clearEntryBlockers(
        ui,
        origin.box,
        () => read(id, 'order-ui'),
        p => { phase = 'button'; return tap(id, p); },
        msg => { $('status').textContent = msg; },
        5,
        () => guard(id),
        {keepScreens}
      );
      ui = res.view;
    }
    return ui;
  }

  async function pollOrderResolvingPopups(id, wanted, timeoutMs, maxPopupDismiss = 3) {
    let dismissed = 0, sleepRecovered = 0;
    let deadline = performance.now() + timeoutMs;
    for (;;) {
      const rem = Math.max(400, deadline - performance.now());
      const ui = await pollOrderUI(id, [...wanted, 'popup-close', 'sleep'], rem);
      if (ui.screen === 'sleep' && sleepRecovered < 2) {
        sleepRecovered++;
        const unlocked = await unlockSleep(
          () => guard(id),
          ui.slider,
          () => read(id, 'order-ui'),
          msg => { $('status').textContent = msg; }
        );
        if (unlocked.screen === 'sleep') {
          throw Error('接单过程中进入锁屏，已连续重试 4 次滑动解锁仍失败（slider=' + JSON.stringify(unlocked.slider || ui.slider) + '）');
        }
        if (wanted.includes(unlocked.screen)) return unlocked;
        deadline = Math.max(deadline, performance.now() + 3000);
        continue;
      }
      if (ui.screen === 'popup-close' && dismissed < maxPopupDismiss) {
        dismissed++;
        $('status').textContent = '检测到额外弹窗，正在点击右上角红色 X 关闭（第 ' + dismissed + ' 次）…';
        phase = 'button';
        await tap(id, ui.button);
        await wait(900);
        deadline = Math.max(deadline, performance.now() + 2500);
        continue;
      }
      return ui;
    }
  }

  function isHouseWellFramed(h) {
    if (!h) return false;
    const z = h.zoom || 1;
    if (z <= 0.75) return h.x >= 95 && h.x <= 220 && h.y >= 330 && h.y <= 490;
    return h.x - 115 * z >= 18 && h.x + 115 * z <= 485 && h.y - 215 * z >= 180 && h.y <= 610;
  }

  async function ensureOrderView(id, {allowZoomOut = true, forceZoom = false, initialUi = null} = {}) {
    let ui = initialUi && initialUi.screen === 'garden' ? initialUi : await ensureGarden(id);
    if (ui.screen !== 'garden') return ui;
    const safeArea = u => (u && u.content && u.content.cw >= 120) ? u.content : fallbackArea(origin.box);
    const getSafeZoomGeometry = u => {
      const a = safeArea(u);
      const vt = Math.max(a.oy + 24, -origin.box.y + 40);
      const vb = Math.min(a.oy + a.ch - 24, origin.box.vh - origin.box.y - 40);
      const cy = vt <= vb ? (vt + vb) * 0.5 : (origin.box.h * 0.5);
      let leftBound = a.ox + 16;
      let rightBound = a.ox + a.cw - 16;
      const pr = panel.getBoundingClientRect?.();
      if (pr && pr.width > 0 && pr.height > 0 && origin.box.y + cy >= pr.top - 4 && origin.box.y + cy <= pr.bottom + 4) {
        if (pr.left > origin.box.x + leftBound + 60) rightBound = Math.min(rightBound, pr.left - 12 - origin.box.x);
        else if (pr.right < origin.box.x + rightBound - 60) leftBound = Math.max(leftBound, pr.right + 12 - origin.box.x);
      }
      const cx = Math.max(leftBound + 40, Math.min(rightBound - 40, (leftBound + rightBound) * 0.5));
      return {center: {x: cx, y: cy}};
    };

    if (allowZoomOut && (!ui.houseZoom || ui.houseZoom > 0.75) && (forceZoom || !autoZoomTried)) {
      const prevZoom = ui.houseZoom || null;
      const geom = getSafeZoomGeometry(ui);
      $('status').textContent = '正在将视野缩放到最大（Ctrl+滚轮），以便完整看到所有接单顾客…';
      await sendCtrlWheelZoom(() => guard(id), geom.center, -40, 10);
      await wait(600);
      ui = await read(id, 'order-ui');
      if (ui.screen !== 'garden') return ui;
      if (prevZoom && ui.houseZoom && ui.houseZoom >= prevZoom + 0.20) {
        addLog('INFO', '检测到滚轮缩放方向相反（' + prevZoom + ' -> ' + ui.houseZoom + '），自动反向拉大视野');
        await sendCtrlWheelZoom(() => guard(id), geom.center, 50, 18);
        await wait(600);
        ui = await read(id, 'order-ui');
        if (ui.screen !== 'garden') return ui;
      } else if (ui.houseZoom && ui.houseZoom > 0.70 && (!prevZoom || ui.houseZoom < prevZoom - 0.05)) {
        await sendCtrlWheelZoom(() => guard(id), geom.center, -40, 8);
        await wait(600);
        ui = await read(id, 'order-ui');
        if (ui.screen !== 'garden') return ui;
      }
      addLog('INFO', '最大视野调整完成: zoom=' + (prevZoom || '?') + ' -> ' + (ui.houseZoom || '?') + ' hasHouse=' + ui.hasHouse + ' cust=' + (ui.customers ? ui.customers.length : 0));
      autoZoomTried = true;
    }

    if (!ui.hasHouse) {
      const pRes = await read(id, 'pearl-scan');
      addLog('WARN', '视野内未识别到花屋（pearlFound=' + pRes.found + '），开始最多 4 次拖动寻路');
      const area = safeArea(ui);
      const panDirections = pRes.found
        ? [
            [[0.24, 0.38], [0.76, 0.60]],
            [[0.24, 0.38], [0.76, 0.60]],
            [[0.24, 0.38], [0.76, 0.60]],
            [[0.24, 0.50], [0.76, 0.50]],
          ]
        : [
            [[0.76, 0.36], [0.24, 0.64]],
            [[0.24, 0.50], [0.76, 0.50]],
            [[0.64, 0.72], [0.36, 0.28]],
            [[0.24, 0.36], [0.76, 0.64]],
          ];
      let panAttempts = 0;
      for (const [fromRel, toRel] of panDirections) {
        panAttempts++;
        $('status').textContent = '正在拖动地图寻找花屋工作台（第 ' + panAttempts + '/' + panDirections.length + ' 次）…';
        phase = 'button';
        await panMap(id, fromRel, toRel, area);
        await wait(450);
        ui = await read(id, 'order-ui');
        if (ui.screen !== 'garden' || ui.hasHouse) break;
      }
      if (ui.screen === 'garden' && ui.hasHouse) {
        addLog('INFO', '第 ' + panAttempts + ' 次拖动找到花屋 zoom=' + (ui.houseZoom || 1) + ' 顾客数=' + ui.customers.length);
      } else {
        addLog('WARN', '已连续拖动 ' + panAttempts + ' 次仍未定位到花屋（screen=' + ui.screen + '）');
      }
    }

    if (forceZoom && ui.screen === 'garden' && ui.hasHouse && ui.houseNorm && !isHouseWellFramed(ui.houseNorm)) {
      for (let step = 0; step < 2; step++) {
        const h = ui.houseNorm;
        const z = h.zoom || 1;
        const tx = z <= 0.75 ? 160 : 252;
        const ty = z <= 0.75 ? 420 : Math.min(545, Math.max(465, Math.round(220 + 225 * z)));
        const dxRel = Math.max(-0.40, Math.min(0.40, (tx - h.x) / 503));
        const dyRel = Math.max(-0.28, Math.min(0.28, (ty - h.y) / 894));
        if (Math.hypot(dxRel, dyRel) < 0.08) break;
        $('status').textContent = z <= 0.75
          ? '正在微调全景视角（花屋 + 珍珠蚌）…'
          : '正在将花屋移至画面中央以便看全所有顾客…';
        phase = 'button';
        await panMap(id, [0.5 - dxRel * 0.5, 0.44 - dyRel * 0.5], [0.5 + dxRel * 0.5, 0.44 + dyRel * 0.5], safeArea(ui));
        await wait(450);
        const next = await read(id, 'order-ui');
        if (next.screen !== 'garden') return next;
        if (!next.hasHouse || !next.houseNorm) { ui = next; break; }
        const moved = Math.hypot(next.houseNorm.x - h.x, next.houseNorm.y - h.y);
        ui = next;
        if (moved < 8 || isHouseWellFramed(ui.houseNorm)) break;
      }
    }
    return ui;
  }

  $('frameView').onclick = async () => {
    if (busy) return;
    const id = epoch;
    autoZoomTried = false;
    setBusyUI(true, '正在尝试缩小并对齐全景视野（花屋 + 珍珠蚌）…');
    orderPoints = [];
    try {
      origin = game();
      listen(origin.doc);
      place(origin.box);
      const ui = await ensureOrderView(id, {allowZoomOut: true, forceZoom: true});
      if (ui.screen !== 'garden') {
        return reset('当前不在花园主页，未能调整视野。');
      }
      const pRes = await read(id, 'pearl-scan');
      const zText = ui.houseZoom ? (' · 当前视角 ' + Math.round(ui.houseZoom * 100) + '%') : '';
      if (ui.hasHouse && pRes.found) {
        return reset('全景视野已就位：可同时看到花屋（' + ui.customers.length + ' 位待接顾客）与桥右侧珍珠蚌' + zText + '。');
      }
      if (ui.hasHouse) {
        return reset('已定位到花屋（' + ui.customers.length + ' 位待接顾客）' + zText + '；若网页拦截了自动缩放，请手动按一次 Ctrl+滚轮 缩小即可同时看到珍珠蚌。');
      }
      return reset('暂未同时框到花屋与珍珠蚌，可手动拖动或 Ctrl+滚轮 缩小后重试。');
    } catch (e) { if (id === epoch) { addLog('ERR', '全景视野失败: ' + (e.message || e)); reset(e.message); } }
  };

  $('orderScan').onclick = async () => {
    reset('正在识别花屋顾客（绿色对勾 / 感叹号）…');
    const id = epoch;
    lockActions();
    try {
      origin = game();
      listen(origin.doc);
      place(origin.box);
      const ui = await ensureGarden(id);
      if (ui.screen === 'garden') {
        await ensureOrderView(id, {allowZoomOut: true, initialUi: ui});
      }
      const res = await read(id, 'order-scan');
      setBusyUI(false);
      if (!res.customers.length) return reset(res.table === null ? '未识别到花屋，请将花屋移到画面中后重试。' : '花屋内当前没有可接单顾客。');
      orderPoints = res.customers.map(p => ({...p, on: true}));
      orderPoints.forEach((p, i) => {
        const b = document.createElement('button');
        const bp = toBox(p);
        b.className = p.ready ? 'dot order-ready' : 'dot order-dot';
        b.textContent = i + 1;
        b.style.left = origin.box.x + bp.x + 'px';
        b.style.top = origin.box.y + bp.y + 'px';
        b.setAttribute('aria-pressed', 'true');
        b.onclick = () => { p.on = !p.on; b.setAttribute('aria-pressed', String(p.on)); updateOrderCount(); };
        $('points').append(b);
      });
      updateOrderCount();
    } catch (e) { if (id === epoch) { addLog('ERR', '识别顾客失败: ' + (e.message || e)); reset(e.message); } }
  };

  async function runOrders({fromAuto = false} = {}) {
    if (busy) return;
    const id = epoch;
    let initialQueue = null;
    const batchSkipped = [];
    if (!fromAuto && orderPoints.length > 0) {
      initialQueue = orderPoints.filter(p => p.on);
      for (const p of orderPoints) {
        if (!p.on) batchSkipped.push({x: p.x, y: p.y});
      }
      if (!initialQueue.length) return reset('没有选中的顾客。');
    }
    setBusyUI(true, '正在初始化花屋接单…');
    if ((!fromAuto && (!$('autoOrder').checked || !orderSessionStart)) || (fromAuto && !orderSessionStart)) {
      startOrderSession();
    }
    orderPoints = [];
    let doneOrders = 0, skippedCount = 0, reachedLimit = false;
    try {
      origin = game();
      listen(origin.doc);
      place(origin.box);
      const recordSkip = cust => {
        if (cust) {
          const skipEntry = {x: cust.x, y: cust.y, at: Date.now()};
          batchSkipped.push(skipEntry);
          if (fromAuto) autoSkipped.push(skipEntry);
        }
        skippedCount++;
      };
      async function finishCraftModal(craft, cust) {
        if (craft.insufficient) {
          $('status').textContent = '检测到花材不足，跳过该顾客…';
          phase = 'button';
          await tap(id, craft.close);
          const afterCraftClose = await pollOrderResolvingPopups(id, [...ORDER_SCREENS, 'garden'], 3000);
          if (ORDER_SCREENS.includes(afterCraftClose.screen) && afterCraftClose.close) {
            phase = 'button';
            await tap(id, afterCraftClose.close);
            await pollOrderResolvingPopups(id, ['garden'], 3000);
          }
          recordSkip(cust);
          return null;
        }
        $('status').textContent = '正在点击制作，等待制作完成…';
        phase = 'button';
        await tap(id, craft.button);
        const done = await pollOrderResolvingPopups(id, ['done'], 13000);
        if (done.screen !== 'done') throw Error('等待制作完成超时（可能花材不足或网络延迟），已停止。');
        $('status').textContent = '制作完成，正在点击确定…';
        phase = 'button';
        await tap(id, done.button);
        const nextModal = await pollOrderResolvingPopups(id, ['order-deliver'], 6000);
        if (nextModal.screen !== 'order-deliver') throw Error('点击确定后未回到可交付订单弹窗，已停止。');
        return nextModal;
      }
      for (let round = 0; round < 10; round++) {
        if (fromAuto && !$('autoOrder').checked) break;
        const roundLimit = fromAuto ? getOrderLimit() : 0;
        if (roundLimit > 0 && orderSessionTotal >= roundLimit) {
          reachedLimit = true;
          break;
        }
        let c = null, modal = null, checkedUi = null;
        if (round === 0 && !initialQueue) {
          checkedUi = await ensureGarden(id, {keepScreens: ORDER_SCREENS});
          if (checkedUi.screen === 'sleep') {
            throw Error('进入接单时检测到锁屏，已连续重试 4 次滑动解锁仍失败（slider=' + JSON.stringify(checkedUi.slider) + '）');
          }
          if (checkedUi.screen === 'garden') {
            checkedUi = await ensureOrderView(id, {allowZoomOut: true, initialUi: checkedUi});
          }
          if (ORDER_SCREENS.includes(checkedUi.screen)) modal = checkedUi;
          else if (checkedUi.screen === 'garden' && !checkedUi.hasHouse) {
            if (fromAuto) {
              if (triggerPageReload('尝试 4 次拖动寻路后仍未识别到花屋')) {
                setBusyUI(false);
                return {reloaded: true};
              }
              $('orderActivity').textContent = '尝试 4 次拖动仍未找到花屋（刷新冷却中），稍后重试 · ' + stampNow();
              return reset('尝试 4 次拖动仍未识别到花屋（刷新冷却中），下轮继续尝试。');
            }
            return reset('已尝试 4 次拖动仍未找到花屋，可点击「刷新重进」或手动将花屋移到画面中后重试。');
          }
        }
        if (!modal) {
          let candidates;
          if (round === 0 && initialQueue) {
            candidates = initialQueue;
          } else {
            if (!checkedUi) await ensureGarden(id);
            const res = await read(id, 'order-scan');
            candidates = res.customers;
          }
          candidates = candidates.filter(cand =>
            !isSkippedCustomer(cand, batchSkipped) &&
            (!fromAuto || !isSkippedCustomer(cand, autoSkipped))
          );
          if (!candidates.length) break;
          c = candidates[0];
          $('status').textContent = '正在点击花屋第 ' + (doneOrders + 1) + ' 位顾客' + (c.ready ? '（可直接交付）…' : '…');
          phase = 'button';
          await tap(id, toBox(c));
          modal = await pollOrderResolvingPopups(id, ORDER_SCREENS, 2400);
          if (modal.screen === 'garden') {
            phase = 'button';
            await tap(id, toBox({...c, y: c.y + Math.round(40 * (c.zoom || 1))}));
            modal = await pollOrderResolvingPopups(id, ORDER_SCREENS, 2600);
          }
        }
        if (!ORDER_SCREENS.includes(modal.screen)) {
          throw Error('点击顾客后未识别到订单弹窗（当前: ' + modal.screen + (modal.diag ? ' ' + modal.diag : '') + '），已停止。');
        }
        if ((modal.screen === 'order-make' || modal.screen === 'order-quick-deliver') &&
            modal.quickDeliver && !modal.quickDeliver.checked && modal.quickDeliver.checkbox) {
          $('status').textContent = '检测到「快速交付」未勾选，正在勾选…';
          phase = 'button';
          await tap(id, modal.quickDeliver.checkbox);
          await wait(700);
          modal = await pollOrderResolvingPopups(id, ORDER_SCREENS, 2500);
          if (!ORDER_SCREENS.includes(modal.screen)) {
            throw Error('勾选快速交付后未识别到订单弹窗，已停止。');
          }
        }
        if (modal.screen === 'order-quick-deliver' && modal.insufficient) {
          $('status').textContent = '检测到快速交付花材不足，跳过该顾客…';
          phase = 'button';
          await tap(id, modal.close || topDismissPoint(origin.box, modal.content));
          await pollOrderResolvingPopups(id, ['garden'], 3000);
          recordSkip(c);
          continue;
        }
        if (modal.screen === 'order-make') {
          $('status').textContent = '订单缺货，正在前往制作…';
          phase = 'button';
          await tap(id, modal.button);
          const craft = await pollOrderResolvingPopups(id, ['craft'], 5000);
          if (craft.screen !== 'craft') throw Error('未识别到制作花艺界面，已停止。');
          const crafted = await finishCraftModal(craft, c);
          if (!crafted) continue;
          modal = crafted;
        }
        let reward = null, skippedInLoop = false;
        for (let attempt = 0; attempt < 3; attempt++) {
          $('status').textContent = modal.screen === 'order-quick-deliver'
            ? (attempt ? '弹窗已关闭，正在重新点击制作交付…' : '已勾选快速交付，正在点击制作交付…')
            : (attempt ? '弹窗已关闭，正在重新点击交付订单…' : '正在点击交付订单…');
          phase = 'button';
          await tap(id, modal.button);
          const afterDeliver = await pollOrderUI(id, ['reward', 'popup-close', 'craft', 'sleep'], 6000);
          if (afterDeliver.screen === 'sleep') {
            const unlocked = await unlockSleep(
              () => guard(id),
              afterDeliver.slider,
              () => read(id, 'order-ui'),
              msg => { $('status').textContent = msg; }
            );
            if (unlocked.screen === 'sleep') {
              throw Error('交付过程中进入锁屏，已连续重试 4 次滑动解锁仍失败（slider=' + JSON.stringify(unlocked.slider || afterDeliver.slider) + '）');
            }
            const resumed = await pollOrderResolvingPopups(id, ['order-deliver', 'order-quick-deliver', 'reward', 'garden', 'craft'], 4500);
            if (resumed.screen === 'order-deliver' || resumed.screen === 'order-quick-deliver') {
              modal = resumed;
              continue;
            }
            if (resumed.screen === 'craft') {
              const crafted = await finishCraftModal(resumed, c);
              if (!crafted) { skippedInLoop = true; break; }
              modal = crafted;
              continue;
            }
            if (resumed.screen === 'reward' || resumed.screen === 'garden') {
              reward = resumed;
              break;
            }
            throw Error('解锁省电屏后未回到订单界面（当前：' + resumed.screen + '），已停止。');
          }
          if (afterDeliver.screen === 'popup-close') {
            $('status').textContent = '交付时出现额外弹窗，正在点击右上角红色 X 关闭…';
            phase = 'button';
            await tap(id, afterDeliver.button);
            await wait(900);
            const resumed = await pollOrderResolvingPopups(id, ['order-deliver', 'order-quick-deliver', 'reward', 'garden', 'craft'], 4500);
            if (resumed.screen === 'order-deliver' || resumed.screen === 'order-quick-deliver') {
              modal = resumed;
              continue;
            }
            if (resumed.screen === 'craft') {
              const crafted = await finishCraftModal(resumed, c);
              if (!crafted) { skippedInLoop = true; break; }
              modal = crafted;
              continue;
            }
            if (resumed.screen === 'reward' || resumed.screen === 'garden') {
              reward = resumed;
              break;
            }
            throw Error('关闭交付弹窗后未回到订单界面（当前：' + resumed.screen + '），已停止。');
          }
          if (afterDeliver.screen === 'craft') {
            const crafted = await finishCraftModal(afterDeliver, c);
            if (!crafted) { skippedInLoop = true; break; }
            modal = crafted;
            continue;
          }
          reward = afterDeliver;
          break;
        }
        if (skippedInLoop) continue;
        if (!reward || (reward.screen !== 'reward' && reward.screen !== 'garden')) {
          throw Error('点击交付后未识别到奖励弹窗，已停止。');
        }
        if (reward.screen === 'reward') {
          $('status').textContent = '交付成功，正在关闭奖励弹窗…';
          phase = 'button';
          await tap(id, reward.button);
          await wait(900);
        }
        let back = await pollOrderResolvingPopups(id, ['garden', 'reward'], 2000);
        if (back.screen === 'reward') {
          phase = 'button';
          await tap(id, back.button);
          await wait(900);
          back = await pollOrderResolvingPopups(id, ['garden'], 2000);
        }
        if (back.screen !== 'garden') throw Error('关闭奖励弹窗后未回到花园，已停止。');
        doneOrders++;
        consecutiveOrderErrors = 0;
        lastOrderErrorAt = 0;
        if (!orderSessionStart) orderSessionStart = stampNow();
        orderSessionTotal++;
        renderOrderStats();
        const afterLimit = fromAuto ? getOrderLimit() : 0;
        if (afterLimit > 0 && orderSessionTotal >= afterLimit) {
          reachedLimit = true;
          break;
        }
        await wait(800);
      }
      if (fromAuto && reachedLimit) {
        const lim = getOrderLimit();
        addLog('INFO', '自动接单本轮交付 ' + doneOrders + ' 单，已达到设定上限（' + orderSessionTotal + '/' + lim + ' 单），自动停止持续接单');
        disableAutoOrder('已达到设定上限（' + orderSessionTotal + '/' + lim + ' 单），持续自动接单已停止 · ' + stampNow());
        reset('已完成设定目标：累计交付 ' + orderSessionTotal + '/' + lim + ' 单，已自动停止持续接单。');
        return {reachedLimit: true};
      }
      const summary = doneOrders || skippedCount
        ? '完成。已交付 ' + doneOrders + ' 单' + (skippedCount ? '，跳过缺料 ' + skippedCount + ' 单' : '') + '。'
        : '花屋内暂无带感叹号的顾客。';
      if (fromAuto) {
        $('orderActivity').textContent = (
          doneOrders
            ? '已交付 ' + doneOrders + ' 单' + (skippedCount ? '，跳过缺料 ' + skippedCount + ' 单' : '')
            : (skippedCount ? '本轮跳过缺料 ' + skippedCount + ' 单' : '巡检完成，花屋暂无可接顾客')
        ) + ' · ' + stampNow();
      }
      if (doneOrders || skippedCount) {
        addLog('INFO', (fromAuto ? '自动接单' : '手动接单') + '本轮交付 ' + doneOrders + ' 单' + (skippedCount ? '，跳过缺料 ' + skippedCount + ' 单' : '') + '（累计 ' + orderSessionTotal + ' 单）');
      }
      reset(summary);
    } catch (e) {
      if (id === epoch) {
        const msg = e.message || '未知错误';
        const fatalPage = /当前页面不是目标游戏/.test(msg);
        const tabUnavailable = /游戏标签页已切换|浏览器窗口已最小化/.test(msg);
        addLog('ERR', (fromAuto ? '自动接单异常' : '接单异常') + '（已交付 ' + doneOrders + ' 单）: ' + msg);
        if (fromAuto) {
          if (fatalPage) {
            disableAutoOrder('自动接单已停止。' + msg);
            reset((doneOrders ? '已交付 ' + doneOrders + ' 单。' : '') + msg);
          } else {
            const shortMsg = msg.replace(/[，。]?已停止[。]?$/, '');
            if (!tabUnavailable && recordOrderError(shortMsg)) {
              setBusyUI(false);
              return {reloaded: true};
            }
            $('orderActivity').textContent = tabUnavailable
              ? ('等待切回游戏标签页/还原窗口（' + shortMsg + '）· ' + stampNow())
              : ('本轮异常（' + shortMsg + '，连续第 ' + consecutiveOrderErrors + '/' + AUTO_RELOAD_THRESHOLD + ' 次），5 秒后自动重试 · ' + stampNow());
            reset((doneOrders ? '已交付 ' + doneOrders + ' 单，' : '') + '本轮遇到异常（' + shortMsg + '），持续自动接单保持开启并将自动重试。');
            return {retryMs: 5000};
          }
        } else {
          reset((doneOrders ? '已交付 ' + doneOrders + ' 单。' : '') + msg);
        }
      }
    }
  }

  $('orderRun').onclick = () => runOrders({fromAuto: false});

  $('pearlScan').onclick = async () => {
    reset('正在识别桥右侧珍珠蚌及上方 3 格…');
    const id = epoch;
    lockActions();
    try {
      origin = game();
      listen(origin.doc);
      place(origin.box);
      await ensureGarden(id);
      const res = await read(id, 'pearl-scan');
      setBusyUI(false);
      if (!res.found) {
        return reset('当前画面未看到珍珠蚌。可手动移到桥右侧，或直接点「检查珍珠蚌」自动过桥查找。');
      }
      const visibleSlots = res.slots.filter(s => s.visible);
      if (!visibleSlots.length) {
        return reset('识别到珍珠蚌，但上方 3 格被遮挡或不在可见区域，请稍向下拖动画面。');
      }
      visibleSlots.forEach(s => {
        const b = document.createElement('button');
        const bp = toBox(s);
        b.className = 'dot ' + (s.hasPlus ? 'pearl-plus' : 'pearl-full');
        b.textContent = s.hasPlus ? '+' : String(s.index + 1);
        b.style.left = origin.box.x + bp.x + 'px';
        b.style.top = origin.box.y + bp.y + 'px';
        b.setAttribute('aria-pressed', 'true');
        b.onclick = async () => {
          if (!s.hasPlus) return;
          try {
            $('points').replaceChildren();
            await tap(id, bp);
            reset('已点击第 ' + (s.index + 1) + ' 格加号，请查看雇人界面。');
          } catch (e) { if (id === epoch) { addLog('ERR', '预览珍珠蚌失败: ' + (e.message || e)); reset(e.message); } }
        };
        $('points').append(b);
      });
      const plusCount = visibleSlots.filter(s => s.hasPlus).length;
      $('status').textContent = plusCount
        ? '检测到 ' + plusCount + ' 格有加号，可点「检查并雇人」或直接点橙色 + 号。'
        : '珍珠蚌 3 格均无加号（满员），无需雇人。';
    } catch (e) { if (id === epoch) { addLog('ERR', '预览珍珠蚌失败: ' + (e.message || e)); reset(e.message); } }
  };

  async function panMap(id, fromRel, toRel, area) {
    const view = guard(id);
    const {ox, oy, cw, ch} = area || {ox: 0, oy: 0, cw: view.box.w, ch: view.box.h};
    const visTop = Math.max(oy + 24, -view.box.y + 24);
    const visBot = Math.min(oy + ch - 24, view.box.vh - view.box.y - 24);
    const clampY = y => visTop <= visBot ? Math.max(visTop, Math.min(visBot, y)) : (visTop + visBot) * 0.5;
    const x0 = ox + cw * fromRel[0], y0 = clampY(oy + ch * fromRel[1]);
    const x1 = ox + cw * toRel[0], y1 = clampY(oy + ch * toRel[1]);
    const path = Array.from({length: 13}, (_, i) => ({
      x: x0 + (x1 - x0) * i / 12,
      y: y0 + (y1 - y0) * i / 12
    }));
    await dragPath(() => guard(id), path, 22, 80);
  }

  async function runPearlCheck({fromAuto = false, allowPan = true} = {}) {
    if (busy) return;
    const id = epoch;
    setBusyUI(true, '正在检查珍珠蚌雇人状态…');
    orderPoints = [];
    let pannedSteps = 0;
    try {
      origin = game();
      listen(origin.doc);
      place(origin.box);
      const initUi = await ensureGarden(id, {keepScreens: PEARL_SCREENS});
      let area = initUi.content;
      async function panBackHome() {
        for (let step = 0; step < pannedSteps; step++) {
          phase = 'button';
          await panMap(id, [0.24, 0.40], [0.72, 0.56], area);
          await wait(450);
          const back = await read(id, 'pearl-scan');
          area = back.content || area;
          if (back.hasHouse) break;
        }
      }
      let ui = null;
      if (PEARL_SCREENS.includes(initUi.screen)) {
        ui = initUi;
      } else {
        let res = await read(id, 'pearl-scan');
        area = res.content || area;
        if (!res.found && allowPan && res.hasHouse) {
          for (let step = 0; step < 2 && !res.found; step++) {
            $('status').textContent = '当前未看到珍珠蚌，正在往桥右侧拖动查找…';
            phase = 'button';
            await panMap(id, [0.72, 0.56], [0.24, 0.40], area);
            pannedSteps++;
            await wait(450);
            res = await read(id, 'pearl-scan');
            area = res.content || area;
          }
        }
        if (!res.found) {
          if (pannedSteps > 0) await panBackHome();
          const msg = '未识别到桥右侧的珍珠蚌，请移到花屋或珍珠蚌附近后重试。';
          if (fromAuto) $('pearlActivity').textContent = msg + ' · ' + stampNow();
          return reset(msg);
        }
        const visibleSlots = res.slots.filter(s => s.visible);
        if (!visibleSlots.length) {
          if (pannedSteps > 0) await panBackHome();
          const msg = '识别到珍珠蚌，但上方 3 格不在可见区域，请稍向下拖动画面。';
          if (fromAuto) $('pearlActivity').textContent = msg + ' · ' + stampNow();
          return reset(msg);
        }
        const plusSlot = visibleSlots.find(s => s.hasPlus);
        if (!plusSlot) {
          if (pannedSteps > 0) {
            $('status').textContent = '珍珠蚌已满员，正在返回花屋…';
            await panBackHome();
          }
          $('pearlActivity').textContent = '珍珠蚌已满员，无需雇人 · ' + stampNow();
          return reset('珍珠蚌上方 3 格均无加号（满员），无需雇人。');
        }
        $('status').textContent = '检测到珍珠蚌空位加号，正在打开采集珍珠…';
        phase = 'button';
        await tap(id, res.clam || toBox(plusSlot));
        ui = await pollOrderUI(id, PEARL_SCREENS, 2800);
        if (ui.screen === 'garden') {
          phase = 'button';
          await tap(id, toBox(plusSlot));
          ui = await pollOrderUI(id, PEARL_SCREENS, 2800);
        }
        if (!PEARL_SCREENS.includes(ui.screen)) {
          throw Error('点击珍珠蚌后未识别到采集珍珠弹窗，已停止。');
        }
      }

      async function closePearlModal(pt) {
        for (let attempt = 0; attempt < 2; attempt++) {
          phase = 'button';
          await tap(id, pt);
          await wait(700);
          const checkUi = await read(id, 'order-ui');
          if (!PEARL_SCREENS.includes(checkUi.screen)) return checkUi;
          pt = checkUi.close || pt;
        }
        await wait(800);
        return read(id, 'order-ui');
      }

      let hiredCount = 0, stalledHires = 0, closeNote = '';
      for (let step = 0; step < 18; step++) {
        if (fromAuto && !$('autoPearl').checked) break;
        if (ui.screen === 'pearl-home') {
          $('status').textContent = '正在点击空位加号打开雇佣列表…';
          phase = 'button';
          await tap(id, ui.button);
          ui = await pollOrderUI(id, ['pearl-hire-friend', 'pearl-hire-world', 'pearl-hire-select', 'pearl-hire-empty', 'pearl-done'], 3500);
          continue;
        }
        if (ui.screen === 'pearl-hire-friend') {
          $('status').textContent = '正在切换到「世界」列表…';
          phase = 'button';
          await tap(id, ui.button);
          ui = await pollOrderUI(id, ['pearl-hire-world', 'pearl-hire-select', 'pearl-hire-empty', 'pearl-done'], 3500);
          continue;
        }
        if (ui.screen === 'pearl-hire-select') {
          $('status').textContent = '正在选中下一个空位加号…';
          phase = 'button';
          await tap(id, ui.button);
          await wait(600);
          ui = await read(id, 'order-ui');
          continue;
        }
        if (ui.screen === 'pearl-hire-world') {
          const prevEmpty = ui.emptyCount;
          $('status').textContent = '正在雇佣世界列表第 1 位（剩余 ' + prevEmpty + ' 个空位）…';
          phase = 'button';
          await tap(id, ui.button);
          await wait(500);
          const deadline = performance.now() + 3500;
          let next = await read(id, 'order-ui');
          while (next.screen === 'pearl-hire-world' && next.emptyCount >= prevEmpty && performance.now() < deadline) {
            await wait(450);
            next = await read(id, 'order-ui');
          }
          if (next.screen === 'pearl-confirm') {
            ui = next;
            stalledHires = 0;
            continue;
          }
          if (next.screen === 'pearl-done' || (next.screen === 'pearl-hire-world' && next.emptyCount < prevEmpty)) {
            hiredCount++;
            stalledHires = 0;
            ui = next;
            continue;
          }
          if (next.screen === 'pearl-hire-world') {
            stalledHires++;
            ui = next;
            if (stalledHires >= 2) {
              await closePearlModal(ui.close || ui.button);
              closeNote = '点击雇佣后未生效（可能契约不足或该玩家已被雇佣）';
              break;
            }
            continue;
          }
          ui = next;
          continue;
        }
        if (ui.screen === 'pearl-confirm') {
          $('status').textContent = '正在点击确定完成雇佣…';
          phase = 'button';
          await tap(id, ui.button);
          hiredCount++;
          stalledHires = 0;
          await wait(750);
          ui = await pollOrderUI(id, ['pearl-done', 'pearl-hire-world', 'pearl-hire-select', 'pearl-hire-friend', 'pearl-home', 'garden'], 3500);
          continue;
        }
        if (ui.screen === 'pearl-done') {
          $('status').textContent = '3 个雇员位已补满，正在点击空白处关闭弹窗…';
          await closePearlModal(ui.button);
          break;
        }
        if (ui.screen === 'pearl-hire-empty') {
          $('status').textContent = '世界列表暂无可雇佣人员，正在关闭弹窗…';
          await closePearlModal(ui.button);
          closeNote = '世界列表暂无可雇佣人员';
          break;
        }
        if (ui.screen === 'garden') break;
        break;
      }

      if (pannedSteps > 0) {
        $('status').textContent = '雇佣流程结束，正在返回花屋…';
        await panBackHome();
      }
      const summary = closeNote
        ? (hiredCount ? '本次自动雇佣 ' + hiredCount + ' 人；' : '') + closeNote + '。'
        : '本次自动雇佣 ' + hiredCount + ' 人，珍珠蚌雇员已处理完成。';
      $('pearlActivity').textContent = (hiredCount ? '本次自动雇佣 ' + hiredCount + ' 人' : (closeNote || '已完成检查')) + ' · ' + stampNow();
      if (hiredCount || closeNote) addLog(closeNote ? 'WARN' : 'INFO', summary);
      reset(summary);
    } catch (e) {
      if (id === epoch) {
        addLog('ERR', (fromAuto ? '自动巡检珍珠蚌失败: ' : '检查珍珠蚌失败: ') + (e.message || e));
        if (fromAuto) disableAutoPearl('自动巡检珍珠蚌已停止。' + e.message);
        reset(e.message);
      }
    }
  }

  $('pearlRun').onclick = () => runPearlCheck({fromAuto: false, allowPan: true});
  function restoreAutoResumeIfNeeded() {
    if (resumeHandled) return;
    resumeHandled = true;
    const raw = readSession(RESUME_STORAGE_KEY);
    if (!raw) return;
    removeSession(RESUME_STORAGE_KEY);
    let st = null;
    try { st = JSON.parse(raw); } catch { return; }
    if (!st || typeof st !== 'object' || !st.at || Date.now() - st.at > RESUME_TTL_MS) return;
    const now = Date.now();
    postReloadGraceUntil = now + 45000;
    if (st.orderSessionStart) orderSessionStart = st.orderSessionStart;
    if (typeof st.orderSessionTotal === 'number' && st.orderSessionTotal >= 0) {
      orderSessionTotal = st.orderSessionTotal;
    }
    if ($('orderLimit')) {
      $('orderLimit').value = (typeof st.orderLimit === 'number' && st.orderLimit > 0) ? String(Math.floor(st.orderLimit)) : '';
    }
    renderOrderStats();
    const resumeLimit = getOrderLimit();
    const limitReached = !!(st.autoOrder && resumeLimit > 0 && orderSessionTotal >= resumeLimit);
    addLog('INFO', '刷新重进恢复成功（上次原因: ' + (st.reason || '未知') + '，累计保留 ' + orderSessionTotal + (resumeLimit > 0 ? '/' + resumeLimit : '') + ' 单），等待自动点击「开始游戏」并继续挂机');
    const anyResume = !!(st.awake || (st.autoOrder && !limitReached) || st.autoPearl);
    if (st.awake) {
      $('awake').checked = true;
      wakeCount = 0;
      wakeUnknownSeen = false;
      nextAwakeAt = now + AWAKE_INTERVAL;
      $('activity').textContent = '刷新后已恢复保持唤醒，等待初始化完成…';
    }
    if (st.autoOrder) {
      if (limitReached) {
        addLog('INFO', '刷新恢复后已达到设定接单上限（' + orderSessionTotal + '/' + resumeLimit + ' 单），持续自动接单保持关闭');
        disableAutoOrder('已达到设定上限（' + orderSessionTotal + '/' + resumeLimit + ' 单），持续自动接单已停止 · ' + stampNow());
      } else {
        $('autoOrder').checked = true;
        consecutiveOrderErrors = 0;
        lastOrderErrorAt = 0;
        nextOrderAt = 0;
        lastCanvasInputAt = now;
        if (!st.awake) nextAwakeAt = Math.max(nextAwakeAt, now + AWAKE_INTERVAL);
        $('orderActivity').textContent = '刷新后已恢复自动接单，等待自动点击「开始游戏」…';
      }
    }
    if (st.autoPearl) {
      $('autoPearl').checked = true;
      nextPearlAt = now + PEARL_INTERVAL;
      lastCanvasInputAt = now;
      if (!st.awake) nextAwakeAt = Math.max(nextAwakeAt, now + AWAKE_INTERVAL);
      $('pearlActivity').textContent = '刷新后已恢复自动巡检珍珠蚌，等待进入花园…';
    }
    if (anyResume) {
      $('status').textContent = '已自动刷新恢复，等待点击「开始游戏」并继续挂机…';
      scheduleBg(2500);
    }
  }
  function tryAttach() {
    initTimer = 0;
    if (!host.isConnected) return;
    try {
      const g = game();
      listen(g.doc);
      place(g.box);
      const engine = g.isLyra ? 'Lyra' : 'PaladinX';
      if ($('status').textContent === WAIT_FRAME_MSG || $('status').textContent.startsWith('把花屋') || $('status').textContent.startsWith('仅在当前游戏页')) {
        $('status').textContent = '游戏已就绪（' + engine + ' 引擎）。可点「立即拖动测试」或开启保持唤醒。';
        addLog('INFO', '面板已挂载（v' + PANEL_VERSION + ', ' + engine + ' 引擎, ' + Math.round(g.box.w) + 'x' + Math.round(g.box.h) + '）');
        const bottomClip = Math.max(0, Math.round(g.box.y + g.box.h - g.box.vh));
        if (bottomClip > 16) {
          addLog('WARN', '游戏画面底部超出窗口可视区域 ' + bottomClip + 'px（box.h=' + Math.round(g.box.h) + ', vh=' + Math.round(g.box.vh) + '），若识别不到底部按钮可按 Cmd/Ctrl+- 稍微缩小页面');
        }
      }
      restoreAutoResumeIfNeeded();
    } catch (e) {
      if (e.transient && host.isConnected) {
        if (!busy && !orderPoints.length) {
          $('status').textContent = WAIT_FRAME_MSG;
        }
        initTimer = setTimeout(tryAttach, 1500);
      } else {
        addLog('ERR', '初始化挂载失败: ' + (e.message || e));
        reset(e.message);
      }
    }
  }
  tryAttach();
})();
