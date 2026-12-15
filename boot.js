(() => {
  if (location.origin !== 'https://www.wanyiwan.top' ||
      (location.pathname !== '/game/xjskp' && location.pathname !== '/game/xjskp/')) {
    return;
  }
  const KEY = 'garden_click_auto_resume_v1';
  const TTL_MS = 180000;
  let raw = null;
  try { raw = sessionStorage.getItem(KEY); } catch { return; }
  if (!raw) return;
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch {
    try { sessionStorage.removeItem(KEY); } catch {}
    return;
  }
  if (!parsed || typeof parsed !== 'object' || !parsed.at || Date.now() - parsed.at > TTL_MS) {
    try { sessionStorage.removeItem(KEY); } catch {}
    return;
  }
  if (globalThis.closeFlowerPanel) return;
  setTimeout(() => {
    if (globalThis.closeFlowerPanel) return;
    try {
      Promise.resolve(chrome.runtime.sendMessage({kind: 'garden-reopen'})).catch(() => {});
    } catch {}
  }, 1200);
})();
