importScripts('markers.js', 'vision.js');

function isGame(url) {
  if (!url) return false;
  const u = new URL(url);
  return u.origin === 'https://www.wanyiwan.top' && (u.pathname === '/game/xjskp' || u.pathname === '/game/xjskp/');
}

async function note(tab, text) {
  await chrome.action.setBadgeText({tabId: tab.id, text: text ? '!' : ''});
  await chrome.action.setTitle({tabId: tab.id, title: text || '打开或关闭花田点选助手'});
}

chrome.action.onClicked.addListener(async tab => {
  if (!isGame(tab.url)) return note(tab, '请先打开玩一玩网页版《我的花园世界》');
  try {
    await note(tab, '');
    await chrome.scripting.executeScript({target:{tabId:tab.id},files:['panel.js']});
  } catch {
    await note(tab, '无法打开，请刷新游戏页面后重试');
  }
});

async function analyze({box, step, point}, sender) {
  const tab = sender.tab;
  if (!tab || sender.frameId !== 0 || !isGame(sender.url)) throw Error('仅支持指定的游戏页面。');
  async function checkTab() {
    const current = await chrome.tabs.get(tab.id);
    if (!current.active || current.windowId !== tab.windowId || !isGame(current.url)) {
      throw Error('游戏标签页已切换，请重新识别。');
    }
  }
  await checkTab();
  const shot = await chrome.tabs.captureVisibleTab(tab.windowId, {format:'png'});
  await checkTab();
  const image = await createImageBitmap(await (await fetch(shot)).blob());
  try {
    return inspect(image, box, step, point);
  } finally {
    image.close();
  }
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg.kind !== 'garden-scan') return;
  analyze(msg, sender).then(value => reply({value}), error => reply({error:error.message}));
  return true;
});
