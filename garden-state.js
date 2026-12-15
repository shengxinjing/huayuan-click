// Only count land states. Never send a packet, inspect outgoing data, or persist the reply.
(() => {
  try {
    if ((top.location.pathname !== '/game/xjskp' && top.location.pathname !== '/game/xjskp/') || top.location.origin !== location.origin) return;
  } catch { return; }

  const attribute = 'data-flower-plot-summary';
  let lands = null;
  let lastSocket;
  const valid = value => value && typeof value === 'object' && !Array.isArray(value);
  function clear() {
    lands = null;
    top.document.documentElement?.removeAttribute(attribute);
  }
  function publish() {
    const counts = {total:lands.size, ready:0, growing:0, empty:0, unknown:0, times:[], at:Date.now()};
    for (const {state, due} of lands.values()) {
      if (state === 3) counts.ready++;
      else if (state === 2) {
        counts.growing++;
        if (Number.isSafeInteger(due) && due > 1e12 && due < 1e13) counts.times.push(due);
      } else if (state === 0) counts.empty++;
      else counts.unknown++;
    }
    top.document.documentElement?.setAttribute(attribute, JSON.stringify(counts));
  }
  function receive(event) {
    if (typeof event.data !== 'string' || !event.data.includes('"100"')) return;
    let packet;
    try { packet = JSON.parse(event.data); } catch { return; }
    if (packet?.e !== 'response' || !valid(packet.d?.v?.[100])) return;
    const group = packet.d.v[100];
    const snapshot = group[0]?.[1];
    const records = snapshot ?? group[1];
    if (!valid(records)) return;
    const rows = Object.entries(records).filter(([id])=>/^1\d{3}$/.test(id));
    if (!rows.length || (!snapshot && event.target !== lastSocket)) return;
    if (snapshot) {
      lastSocket = event.target;
      lands = new Map();
    }
    if (!lands) return;
    for (const [id, row] of rows) {
      if (row == null || (valid(row) && !Object.keys(row).length)) {
        lands.set(id,{state:0});
      } else if (valid(row)) {
        const prev = lands.get(id);
        lands.set(id,{state:row[1] ?? prev?.state, due:row[5] ?? prev?.due});
      } else lands.set(id,{state:-1});
    }
    publish();
  }
  window.WebSocket = new Proxy(window.WebSocket, {
    construct(target, args, receiver) {
      const socket = Reflect.construct(target, args, receiver);
      const url = new URL(socket.url);
      if (url.protocol === 'wss:' && url.hostname.endsWith('.babigame.cn') && url.searchParams.has('sgid')) {
        socket.addEventListener('message',receive);
        socket.addEventListener('close',()=>{ if (socket===lastSocket) clear(); });
      }
      return socket;
    }
  });
  window.addEventListener('pagehide',()=>{ if (lastSocket) clear(); });
})();
