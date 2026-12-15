// Coordinates are relative to a 503 x 894 portrait viewport, regardless of device pixel ratio.
const W = 503, H = 894;

function errorAt(data, samples, x, y, limit = Infinity) {
  let total = 0;
  const len = samples.length;
  const max = len * 3 * limit;
  for (let k = 0; k < len; k++) {
    const s = samples[k];
    const i = 4 * ((y + s[1]) * W + x + s[0]);
    total += Math.abs(data[i] - s[2]) + Math.abs(data[i + 1] - s[3]) + Math.abs(data[i + 2] - s[4]);
    if (total > max) return Infinity;
  }
  return total / (len * 3);
}

function errorAtScaled(data, samples, x, y, zoom = 1, limit = Infinity, drawH = H, topY = 0) {
  let total = 0;
  const len = samples.length;
  const max = len * 3 * limit;
  for (let k = 0; k < len; k++) {
    const s = samples[k];
    const xx = zoom === 1 ? x + s[0] : Math.round(x + s[0] * zoom);
    const yy = zoom === 1 ? y + s[1] : Math.round(y + s[1] * zoom);
    if (xx < 0 || xx >= W || yy < topY || yy >= drawH) return Infinity;
    const i = 4 * (yy * W + xx);
    total += Math.abs(data[i] - s[2]) + Math.abs(data[i + 1] - s[3]) + Math.abs(data[i + 2] - s[4]);
    if (total > max) return Infinity;
  }
  return total / (len * 3);
}

function locate(data, samples, x, y, rx, ry, limit) {
  let best = null;
  for (let j = y - ry; j <= y + ry; ++j) {
    for (let i = x - rx; i <= x + rx; ++i) {
      const score = errorAt(data, samples, i, j, limit);
      if (score < limit) {
        best = {x: i, y: j, score};
        limit = score;
      }
    }
  }
  return best;
}

function locateScaled(data, samples, x, y, zoom, rx, ry, limit, drawH = H, topY = 0) {
  let best = null;
  const xMin = Math.round(x - rx), xMax = Math.round(x + rx);
  const yMin = Math.round(y - ry), yMax = Math.round(y + ry);
  for (let j = yMin; j <= yMax; ++j) {
    for (let i = xMin; i <= xMax; ++i) {
      const score = errorAtScaled(data, samples, i, j, zoom, limit, drawH, topY);
      if (score < limit) {
        best = {x: i, y: j, score};
        limit = score;
      }
    }
  }
  return best;
}

function isGarden(data, drawH = H, topY = 0) {
  const y1 = Math.max(topY + 12, 35), y2 = Math.min(drawH - 20, 230);
  if (y1 <= y2) {
    let best = null, cur = 32;
    for (let y = y1; y <= y2; y += 2) {
      for (let x = 308; x <= 332; x += 2) {
        const s = errorAtScaled(data, markers.crown, x, y, 1, cur, drawH, topY);
        if (s < cur) { best = {x, y, score: s}; cur = s; }
      }
    }
    let crown = best ? locateClamped(data, markers.crown, best.x, best.y, 3, 3, 29, 10, drawH, topY) : null;
    if (!crown) {
      let wBest = null, wCur = 29;
      for (let y = y1; y <= y2; y += 2) {
        for (let x = 45; x <= 455; x += 2) {
          const s = errorAtScaled(data, markers.crown, x, y, 1, wCur, drawH, topY);
          if (s < wCur) { wBest = {x, y, score: s}; wCur = s; }
        }
      }
      crown = wBest ? locateClamped(data, markers.crown, wBest.x, wBest.y, 3, 3, 26, 10, drawH, topY) : null;
    }
    if (crown) {
      if (locateClamped(data, markers.hudFuliPill, crown.x - 164, crown.y + 10, 14, 6, 22, 8, drawH, topY) ||
          locateClamped(data, markers.hudFuli, crown.x - 164, crown.y, 10, 6, 26, 10, drawH, topY)) {
        return {crownY: crown.y};
      }
      const fy1 = Math.max(topY + 8, crown.y + 5), fy2 = Math.min(drawH - 8, crown.y + 15);
      if (fy1 <= fy2) {
        let fBest = null, fCur = 24;
        for (let y = fy1; y <= fy2; y += 2) {
          for (let x = 45; x <= 455; x += 2) {
            if (Math.abs(x - crown.x) < 50) continue;
            const s = errorAtScaled(data, markers.hudFuliPill, x, y, 1, fCur, drawH, topY);
            if (s < fCur) { fBest = {x, y, score: s}; fCur = s; }
          }
        }
        const fRef = fBest ? locateClamped(data, markers.hudFuliPill, fBest.x, fBest.y, 3, 3, 20, 8, drawH, topY) : null;
        if (fRef && Math.abs(fRef.x - crown.x) >= 50) return {crownY: crown.y};
      }
    }
  }
  if (topY < 18) {
    const water = locateClamped(data, markers.water, 16, 20, 6, 14, 24, 6, drawH, topY);
    if (water) {
      const coin = locateClamped(data, markers.coin, 246, water.y, 8, 6, 24, 6, drawH, topY);
      if (coin) return {crownY: water.y + 150};
    }
  }
  return false;
}

function findFlowers(data, drawH = H) {
  const matches = [];
  const yMax = Math.min(741, drawH - 40);
  for (let y = 241; y < yMax; y++) {
    for (let x = 36; x < W - 36; x++) {
      if ((x < 95 && (y < 313 || y > 613)) || (x > 397 && y > 515)) continue;
      const score = errorAt(data, markers.flower, x, y, 31);
      if (score < 31) matches.push({x, y, score});
    }
  }
  const points = [];
  for (const p of matches.sort((a,b) => a.score - b.score)) {
    if (!points.some(q => Math.hypot(p.x-q.x,p.y-q.y) < 47)) points.push(p);
  }
  return points.sort((a,b) => a.y - b.y);
}

// Match the color of the left hand, the two-character label and the grey glove to its right.
function ordinaryButton(data, target) {
  const x = Math.min(411, Math.max(92, target.x)) - 45;
  const y = target.y - 68;
  const hand = locate(data, markers.hand, x, y, 19, 21, 22);
  if (!hand || !locate(data, markers.label, hand.x+2, hand.y+25, 3, 3, 41) ||
      !locate(data, markers.glove, hand.x+84, hand.y, 4, 4, 21)) return null;
  return {x:hand.x,y:hand.y};
}

function openMenu(data, drawH = H, topY = 0) {
  // Recognize an existing context menu before targeting another plant.
  const yMin = Math.max(158, topY + 20);
  const yMax = Math.min(750, drawH - 35);
  for (let y = yMin; y < yMax; y += 2) {
    for (let x = 24; x < W - 103; x += 2) {
      if (errorAt(data, markers.hand, x, y, 22) <= 22 &&
          locate(data, markers.glove, x+84, y, 4, 4, 21) &&
          locate(data, markers.label, x+2, y+25, 3, 3, 41)) return true;
    }
  }
  return false;
}

// The game's sleep screen has black margins, a warm sleeping-girl illustration, and a
// horizontal pink track with white lettering and a flower-arrow thumb on the left.
function sleepSlider(data, width, height, mask = null) {
  const inMask = (x, y) => mask && x >= mask.x1 && x < mask.x2 && y >= mask.y1 && y < mask.y2;
  const isBlack = (r, g, b) => r < 22 && g < 22 && b < 22;
  const isPink = (r, g, b) => r > 188 && g > 70 && g < 205 && r - g > 40 && Math.abs(g - b) < 55;
  const isWhite = (r, g, b) => r > 224 && g > 210 && b > 204 && Math.max(r, g, b) - Math.min(r, g, b) < 42;
  const isWarm = (r, g, b) => r > 118 && r - g > 14 && r - b > 26;

  let dark = 0, total = 0;
  for (let y = 0; y < height; y += 6) {
    for (let x = 0; x < width; x += 6) {
      if (inMask(x, y)) continue;
      const i = (y * width + x) * 4;
      if (data[i + 3] < 250) continue;
      total++;
      if (isBlack(data[i], data[i + 1], data[i + 2])) dark++;
    }
  }
  if (total < 100 || dark / total < 0.52) return null;

  const minSpan = Math.max(100, Math.round(Math.min(width, height) * 0.24));
  const rowHits = [];
  for (let y = 0; y < height; y += 2) {
    let lx = -1, rx = -1, pinkCnt = 0;
    for (let x = 0; x < width; x += 2) {
      if (inMask(x, y)) continue;
      const i = (y * width + x) * 4;
      if (data[i + 3] < 250) continue;
      if (isPink(data[i], data[i + 1], data[i + 2])) {
        if (lx < 0) lx = x;
        rx = x;
        pinkCnt++;
      }
    }
    const span = rx - lx;
    if (lx >= 0 && span >= minSpan && (pinkCnt * 2) / (span + 1) >= 0.38) {
      rowHits.push({y, lx, rx, span});
    }
  }
  if (rowHits.length < 6) return null;

  const bands = [];
  let cur = null;
  for (const r of rowHits) {
    if (!cur || r.y - cur.y1 > 6) {
      if (cur) bands.push(cur);
      cur = {y0: r.y, y1: r.y, rows: [r]};
    } else {
      cur.y1 = r.y;
      cur.rows.push(r);
    }
  }
  if (cur) bands.push(cur);

  function rectRatio(test, x1, y1, x2, y2, step = 2) {
    let n = 0, h = 0;
    const xa = Math.max(0, Math.round(x1)), xb = Math.min(width - 1, Math.round(x2));
    const ya = Math.max(0, Math.round(y1)), yb = Math.min(height - 1, Math.round(y2));
    for (let y = ya; y <= yb; y += step) {
      for (let x = xa; x <= xb; x += step) {
        if (inMask(x, y)) continue;
        const i = (y * width + x) * 4;
        if (data[i + 3] < 250) continue;
        n++;
        if (test(data[i], data[i + 1], data[i + 2])) h++;
      }
    }
    return {n, r: n ? h / n : 0};
  }

  for (const b of bands) {
    const th = b.y1 - b.y0;
    if (th < 18 || th > height * 0.22) continue;
    const midRows = b.rows.slice(Math.floor(b.rows.length * 0.2), Math.ceil(b.rows.length * 0.8));
    if (!midRows.length) continue;
    const lx = Math.min(...midRows.map(r => r.lx));
    const rx = Math.max(...midRows.map(r => r.rx));
    const tw = rx - lx;
    const aspect = tw / Math.max(1, th);
    if (aspect < 3.8 || aspect > 10.5) continue;
    const cy = Math.round((b.y0 + b.y1) / 2);

    const below = rectRatio(isBlack, lx, b.y1 + Math.max(6, th * 0.2), rx, Math.min(height - 1, b.y1 + th * 1.1));
    if (below.n >= 30 && below.r < 0.86) continue;

    const thumbWhite = rectRatio(isWhite, lx, b.y0 + th * 0.15, lx + tw * 0.24, b.y1 - th * 0.15, 1);
    const trackWhite = rectRatio(isWhite, lx + tw * 0.24, b.y0 + th * 0.18, rx - tw * 0.06, b.y1 - th * 0.18, 1);
    const trackPink = rectRatio(isPink, lx + tw * 0.24, b.y0 + th * 0.12, rx - tw * 0.06, b.y1 - th * 0.12, 2);
    if (thumbWhite.r < 0.05 || trackWhite.r < 0.04 || trackPink.r < 0.45) continue;

    const warmAbove = rectRatio(isWarm, lx, Math.max(0, b.y0 - th * 4.8), rx, Math.max(0, b.y0 - th * 0.25), 3);
    if (warmAbove.n >= 40 && warmAbove.r < 0.10) continue;

    return {
      x: Math.round(lx + th * 0.52),
      y: cy,
      end: Math.min(width - 8, Math.round(rx - th * 0.08))
    };
  }
  return null;
}

function contentBounds(data, bw, bh, topClip = 0, visH = bh, mask = null) {
  const isBlack = (x, y) => {
    if (mask && x >= mask.x1 && x <= mask.x2 && y >= mask.y1 && y <= mask.y2) return true;
    const i = 4 * (y * bw + x);
    return data[i] + data[i + 1] + data[i + 2] < 24;
  };
  const visTop = Math.min(bh - 1, Math.max(0, Math.round(topClip)));
  const visBot = Math.min(bh - 1, Math.max(visTop, Math.round(topClip + visH) - 1));
  const rows = [0.22, 0.34, 0.46, 0.58, 0.70, 0.80, 0.88].map(f => Math.round(visTop + (visBot - visTop) * f));
  // Find widest contiguous non-black horizontal run (ignoring thin borders, chevrons, or margin buttons)
  let bestL = 0, bestR = bw - 1, bestW = 0;
  let curL = -1, lastContent = -1;
  for (let x = 0; x < bw; x++) {
    const hasContent = rows.some(y => !isBlack(x, y));
    if (hasContent) {
      if (curL < 0) curL = x;
      lastContent = x;
    } else if (curL >= 0 && x - lastContent > 4) {
      const w = lastContent - curL + 1;
      if (w > bestW) { bestW = w; bestL = curL; bestR = lastContent; }
      curL = -1;
    }
  }
  if (curL >= 0) {
    const w = lastContent - curL + 1;
    if (w > bestW) { bestW = w; bestL = curL; bestR = lastContent; }
  }
  const left = bestW >= 150 ? bestL : 0;
  const right = bestW >= 150 ? bestR : bw - 1;
  const cols = [0.2, 0.35, 0.5, 0.65, 0.8].map(f => Math.round(left + (right - left) * f));
  let top = 0, bottom = bh - 1;
  if (topClip <= 2) {
    while (top < bh && cols.every(x => isBlack(x, top))) top++;
    while (bottom > top && cols.every(x => isBlack(x, bottom))) bottom--;
  }
  const cw = right - left + 1, ch = bottom - top + 1;
  if (cw < 150 || ch < 250) return {ox: 0, oy: 0, cw: bw, ch: bh};
  return {ox: left, oy: top, cw, ch};
}

function scanLocate(data, samples, x1, y1, x2, y2, limit) {
  let best = null;
  let cur = limit;
  for (let y = y1; y <= y2; y += 2) {
    for (let x = x1; x <= x2; x += 2) {
      const score = errorAt(data, samples, x, y, cur);
      if (score < cur) {
        best = {x, y, score};
        cur = score;
      }
    }
  }
  return best ? locate(data, samples, best.x, best.y, 3, 3, limit) : null;
}

function locateClamped(data, samples, cx, cy, rx, ry, limit, margin, drawH, topY = 0) {
  const yMin = Math.max(topY + margin, cy - ry);
  const yMax = Math.min(drawH - margin, cy + ry);
  if (yMin > yMax) return null;
  let best = null;
  for (let j = yMin; j <= yMax; ++j) {
    for (let i = cx - rx; i <= cx + rx; ++i) {
      const score = errorAt(data, samples, i, j, limit);
      if (score < limit) {
        best = {x: i, y: j, score};
        limit = score;
      }
    }
  }
  return best;
}

function findHouseTable(data, drawH = H, topY = 0) {
  const y1 = Math.max(130, topY + 25), y2 = Math.min(700, drawH - 25);
  if (y1 > y2) return null;
  const zooms = [1, 0.58, 0.5, 0.65, 0.72, 0.85, 1.15, 1.3, 1.45, 1.6];
  function matchTable(samples, wideLimit, normalLimit) {
    let bestMatch = null;
    for (const zoom of zooms) {
      const limit = zoom < 0.8 ? wideLimit : normalLimit;
      const scaled = zoom === 1 ? samples : samples.map(s => [Math.round(s[0] * zoom), Math.round(s[1] * zoom), s[2], s[3], s[4]]);
      let minDx = 0, maxDx = 0, minDy = 0, maxDy = 0;
      for (let k = 0; k < scaled.length; k++) {
        const s = scaled[k];
        if (s[0] < minDx) minDx = s[0];
        if (s[0] > maxDx) maxDx = s[0];
        if (s[1] < minDy) minDy = s[1];
        if (s[1] > maxDy) maxDy = s[1];
      }
      const cx1 = Math.max(50, -minDx), cx2 = Math.min(455, W - 1 - maxDx);
      const cy1 = Math.max(y1, topY - minDy), cy2 = Math.min(y2, drawH - 1 - maxDy);
      if (cx1 > cx2 || cy1 > cy2) continue;
      let best = null, cur = Math.max(26, limit + 5);
      for (let y = cy1; y <= cy2; y += 2) {
        for (let x = cx1; x <= cx2; x += 2) {
          const score = errorAt(data, scaled, x, y, cur);
          if (score < cur) {
            best = {x, y, score, zoom};
            cur = score;
          }
        }
      }
      if (best) {
        let fine = best, fineLim = best.score;
        const fx1 = Math.max(40, -minDx, best.x - 3), fx2 = Math.min(465, W - 1 - maxDx, best.x + 3);
        const fy1 = Math.max(cy1, best.y - 3), fy2 = Math.min(cy2, best.y + 3);
        for (let y = fy1; y <= fy2; y++) {
          for (let x = fx1; x <= fx2; x++) {
            const score = errorAt(data, scaled, x, y, fineLim);
            if (score < fineLim) {
              fine = {x, y, score, zoom};
              fineLim = score;
            }
          }
        }
        if (fine.score < limit && (!bestMatch || fine.score < bestMatch.score)) {
          bestMatch = fine;
          if (fine.score < 12) break;
        }
      }
    }
    return bestMatch;
  }
  const classic = matchTable(markers.houseTable, 20, 18);
  if (classic && classic.score < 15) return classic;
  const wood = matchTable(markers.houseTableWood, 25, 21);
  if (!classic) return wood;
  if (!wood) return classic;
  return wood.score < classic.score ? wood : classic;
}

function rgbDiff(data, i1, i2) {
  return (Math.abs(data[i1] - data[i2]) + Math.abs(data[i1 + 1] - data[i2 + 1]) + Math.abs(data[i1 + 2] - data[i2 + 2])) / 3;
}

function rgbDiffVal(data, i, r, g, b) {
  return (Math.abs(data[i] - r) + Math.abs(data[i + 1] - g) + Math.abs(data[i + 2] - b)) / 3;
}

function isPlusSlot(data, cx, cy, drawH = H) {
  const c8 = [[-8, -8], [8, -8], [-8, 8], [8, 8]];
  const c6 = [[-6, -6], [6, -6], [-6, 6], [6, 6]];
  for (let oy = -2; oy <= 2; oy++) {
    for (let ox = -2; ox <= 2; ox++) {
      const x = cx + ox, y = cy + oy;
      if (x < 10 || x >= W - 10 || y < 10 || y >= drawH - 10) continue;
      let br = 0, bg = 0, bb = 0;
      for (const [dx, dy] of c8) {
        const i = 4 * ((y + dy) * W + x + dx);
        br += data[i]; bg += data[i + 1]; bb += data[i + 2];
      }
      br /= 4; bg /= 4; bb /= 4;
      let diagErr = 0;
      for (const [dx, dy] of [...c8, ...c6]) {
        diagErr += rgbDiffVal(data, 4 * ((y + dy) * W + x + dx), br, bg, bb);
      }
      if (diagErr / 8 >= 24) continue;
      let symTot = 0, symN = 0;
      for (let ddy = -8; ddy <= 8; ddy += 2) {
        for (let ddx = -8; ddx <= 8; ddx += 2) {
          const i = 4 * ((y + ddy) * W + x + ddx);
          const ix = 4 * ((y + ddy) * W + x - ddx);
          const iy = 4 * ((y - ddy) * W + x + ddx);
          symTot += rgbDiff(data, i, ix) + rgbDiff(data, i, iy);
          symN += 2;
        }
      }
      if (symTot / symN >= 26) continue;
      const ci = 4 * (y * W + x);
      const cr = data[ci], cg = data[ci + 1], cb = data[ci + 2];
      for (const arm of [3, 4]) {
        const arms = [
          4 * (y * W + x - arm),
          4 * (y * W + x + arm),
          4 * ((y - arm) * W + x),
          4 * ((y + arm) * W + x)
        ];
        let armContrast = rgbDiffVal(data, ci, br, bg, bb);
        let armUniform = 0;
        for (const ai of arms) {
          armContrast = Math.min(armContrast, rgbDiffVal(data, ai, br, bg, bb));
          armUniform = Math.max(armUniform, rgbDiffVal(data, ai, cr, cg, cb));
        }
        if (armContrast >= 24 && armUniform < 26) return true;
      }
    }
  }
  return false;
}

function findPearlClam(data, drawH = H, topY = 0) {
  const bY1 = Math.max(70, topY + 28), bY2 = Math.min(680, drawH - 28);
  const cY1 = Math.max(140, topY + 28), cY2 = Math.min(720, drawH - 28);
  const zooms = [1.0, 0.58, 0.72, 0.85, 1.15, 1.3, 1.45];
  function scanScaled(samples, x1, y1, x2, y2, zoom, limit) {
    if (x1 > x2 || y1 > y2) return null;
    let best = null, cur = zoom < 0.8 ? limit + 6 : limit;
    for (let y = y1; y <= y2; y += 2) {
      for (let x = x1; x <= x2; x += 2) {
        const score = errorAtScaled(data, samples, x, y, zoom, cur, drawH, topY);
        if (score < cur) {
          best = {x, y, score};
          cur = score;
        }
      }
    }
    return best ? locateScaled(data, samples, best.x, best.y, zoom, 3, 3, limit, drawH, topY) : null;
  }
  let anchor = null, clamClick = null, rawSlots = null, z = 1;
  let bestBridge = null;
  for (const zoom of zooms) {
    const bridge = scanScaled(markers.clamBridge, 50, bY1, 455, bY2, zoom, 18);
    if (!bridge) continue;
    const vx = bridge.x - 33 * zoom, vy = bridge.y + 160 * zoom;
    if (vx >= 30 * zoom && vy + 24 * zoom < drawH && vy - 24 * zoom >= topY &&
        !locateScaled(data, markers.clamLeft, vx, vy, zoom, Math.max(10, Math.round(14 * zoom)), Math.max(10, Math.round(14 * zoom)), 24, drawH, topY)) {
      continue;
    }
    if (!bestBridge || bridge.score < bestBridge.score) {
      bestBridge = {bridge, zoom, score: bridge.score};
    }
    if (bridge.score < 13) break;
  }
  if (bestBridge) {
    z = bestBridge.zoom;
    const bridge = bestBridge.bridge;
    anchor = {x: bridge.x, y: bridge.y};
    clamClick = {x: Math.round(bridge.x - 5 * z), y: Math.round(bridge.y + 180 * z)};
    rawSlots = [
      {index: 0, x: Math.round(bridge.x - 56 * z), y: Math.round(bridge.y + 96 * z)},
      {index: 1, x: Math.round(bridge.x - 18 * z), y: Math.round(bridge.y + 96 * z)},
      {index: 2, x: Math.round(bridge.x + 20 * z), y: Math.round(bridge.y + 96 * z)}
    ];
  }
  if (!anchor) {
    let bestClam = null;
    for (const zoom of zooms) {
      const clam = scanScaled(markers.clamLeft, 50, cY1, 455, cY2, zoom, 18);
      if (!clam) continue;
      if (!bestClam || clam.score < bestClam.score) {
        bestClam = {clam, zoom, score: clam.score};
      }
      if (clam.score < 13) break;
    }
    if (bestClam) {
      z = bestClam.zoom;
      const clam = bestClam.clam;
      anchor = {x: clam.x, y: clam.y};
      clamClick = {x: Math.round(clam.x + 28 * z), y: Math.round(clam.y + 22 * z)};
      rawSlots = [
        {index: 0, x: Math.round(clam.x - 24 * z), y: Math.round(clam.y - 65 * z)},
        {index: 1, x: Math.round(clam.x + 14 * z), y: Math.round(clam.y - 65 * z)},
        {index: 2, x: Math.round(clam.x + 52 * z), y: Math.round(clam.y - 65 * z)}
      ];
    }
  }
  if (!anchor) return null;
  const slotMinY = Math.max(85, topY + 14);
  const slots = rawSlots.map(s => {
    const visible = s.x >= 14 && s.x <= W - 14 && s.y >= slotMinY && s.y <= Math.min(760, drawH - 14);
    const plusMatch = visible ? locateScaled(data, markers.clamPlus, s.x, s.y, z, Math.max(5, Math.round(6 * z)), Math.max(5, Math.round(6 * z)), 24, drawH, topY) : null;
    const hasPlus = visible ? (!!plusMatch || (z === 1 && isPlusSlot(data, s.x, s.y, drawH))) : false;
    return plusMatch
      ? {index: s.index, x: plusMatch.x, y: plusMatch.y, visible, hasPlus}
      : {...s, visible, hasPlus};
  });
  return {anchor, clamClick, slots, zoom: z};
}

function findCustomers(data, drawH = H, topY = 0) {
  const table = findHouseTable(data, drawH, topY);
  if (!table) return {table: null, customers: []};
  const z = table.zoom || 1;
  const x1 = Math.max(12, Math.round(table.x - 215 * z)), x2 = Math.min(W - 12, Math.round(table.x + 145 * z));
  const y1 = Math.max(95, topY + 14, Math.round(table.y - 235 * z)), y2 = Math.min(drawH - 60, 720, Math.round(table.y + 20 * z));
  const matches = [];
  for (let y = y1; y <= y2; y++) {
    for (let x = x1; x <= x2; x++) {
      const score = errorAtScaled(data, markers.bubble, x, y, z, 19, drawH, topY);
      if (score < 19) matches.push({x, y, score, ready: false});
      const checkScore = errorAtScaled(data, markers.checkBubble, x, y, z, 22, drawH, topY);
      if (checkScore < 22) matches.push({x, y, score: checkScore, ready: true});
    }
  }
  const points = [];
  const minDist = 28 * z;
  for (const p of matches.sort((a, b) => a.score - b.score)) {
    if (!points.some(q => Math.hypot(p.x - q.x, p.y - q.y) < minDist)) points.push(p);
  }
  return {table, customers: points.sort((a, b) => (b.ready - a.ready) || (a.y - b.y) || (a.x - b.x))};
}

function hasInsufficientIngredients(data, craftBtnY = 804, drawH = H, topY = 0) {
  const y1 = Math.max(topY, craftBtnY - 119), y2 = Math.min(drawH - 1, craftBtnY - 107);
  for (let sx = 95; sx <= 345; sx += 15) {
    let red = 0, green = 0;
    for (let y = y1; y <= y2; y++) {
      for (let x = sx; x <= sx + 60; x++) {
        const i = 4 * (y * W + x);
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 205 && r - g > 85 && r - b > 85) red++;
        if (g > 195 && g - r > 55 && g - b > 55) green++;
      }
    }
    if (red >= 18 && green < 15) return true;
  }
  return false;
}

function detectQuickDeliverBox(data, rightX, btnY, drawH = H, topY = 0) {
  const y1 = Math.max(topY, btnY + 26), y2 = Math.min(drawH - 1, btnY + 72);
  const bx1 = Math.max(0, rightX - 62), bx2 = Math.min(W - 1, rightX - 18);
  const tx1 = Math.max(0, rightX - 18), tx2 = Math.min(W - 1, rightX + 76);
  if (y1 >= y2) return null;
  let greenChk = 0, boxEdge = 0, brownText = 0;
  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (let y = y1; y <= y2; y++) {
    for (let x = bx1; x <= tx2; x++) {
      const i = 4 * (y * W + x);
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (x <= bx2) {
        if (g > 140 && g - r > 35 && g - b > 45) {
          greenChk++;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        } else if (r < 175 && g < 155 && b < 130 && r > 60 && r - b > 12) {
          boxEdge++;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      } else if (x >= tx1) {
        if (r < 175 && g < 155 && b < 130 && r > 60 && r - b > 12) brownText++;
      }
    }
  }
  if (boxEdge < 45 || brownText < 90) return null;
  const cx = minX <= maxX ? Math.round((minX + maxX) / 2) : rightX - 38;
  const cy = minY <= maxY ? Math.round((minY + maxY) / 2) : btnY + 46;
  return {present: true, checked: greenChk >= 40, checkbox: {x: cx, y: cy}};
}

function isGreenActionButton(data, cx, cy, drawH = H, topY = 0) {
  const x1 = Math.max(0, cx - 64), x2 = Math.min(W - 1, cx + 64);
  const y1 = Math.max(topY, cy - 18), y2 = Math.min(drawH - 1, cy + 18);
  if (x1 >= x2 || y1 >= y2) return false;
  let total = 0, green = 0, white = 0;
  for (let y = y1; y <= y2; y += 2) {
    for (let x = x1; x <= x2; x += 2) {
      const i = 4 * (y * W + x);
      const r = data[i], g = data[i + 1], b = data[i + 2];
      total++;
      if (g > 160 && g - b > 50 && g - r > 12) green++;
      if (r > 205 && g > 215 && b > 175) white++;
    }
  }
  return total >= 200 && green / total >= 0.45 && white / total >= 0.05;
}

function isYellowActionButton(data, cx, cy, drawH = H, topY = 0) {
  const x1 = Math.max(0, cx - 64), x2 = Math.min(W - 1, cx + 64);
  const y1 = Math.max(topY, cy - 18), y2 = Math.min(drawH - 1, cy + 18);
  if (x1 >= x2 || y1 >= y2) return false;
  let total = 0, yellow = 0, white = 0;
  for (let y = y1; y <= y2; y += 2) {
    for (let x = x1; x <= x2; x += 2) {
      const i = 4 * (y * W + x);
      const r = data[i], g = data[i + 1], b = data[i + 2];
      total++;
      if (r > 215 && g > 175 && b < 115) yellow++;
      if (r > 220 && g > 210 && b > 155) white++;
    }
  }
  return total >= 200 && yellow / total >= 0.45 && white / total >= 0.06;
}

function scanBand(data, samples, x1, y1, x2, y2, coarseLim, fineLim, margin, drawH, topY = 0) {
  const sy1 = Math.max(topY + margin, y1), sy2 = Math.min(drawH - margin, y2);
  if (sy1 > sy2) return null;
  let best = null, cur = coarseLim;
  for (let y = sy1; y <= sy2; y += 2) {
    for (let x = x1; x <= x2; x += 2) {
      const s = errorAtScaled(data, samples, x, y, 1, cur, drawH, topY);
      if (s < cur) { best = {x, y, score: s}; cur = s; }
    }
  }
  return best ? locateClamped(data, samples, best.x, best.y, 3, 3, fineLim, margin, drawH, topY) : null;
}

function hasQuickOrderInsufficient(data, btnY, drawH = H, topY = 0) {
  const y1 = Math.max(topY, btnY - 124), y2 = Math.min(drawH - 1, btnY - 108);
  if (y1 >= y2) return false;
  for (let sx = 150; sx <= 360; sx += 10) {
    let red = 0, green = 0;
    for (let y = y1; y <= y2; y++) {
      for (let x = sx; x <= Math.min(W - 1, sx + 40); x++) {
        const i = 4 * (y * W + x);
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 205 && r - g > 85 && r - b > 85) red++;
        if (g > 195 && g - r > 55 && g - b > 55) green++;
      }
    }
    if (red >= 15 && green < 15) return true;
  }
  return false;
}

function detectOrderModal(data, drawH = H, topY = 0) {
  const noStock = scanBand(data, markers.orderNoStock, 112, 460, 196, 835, 32, 27, 14, drawH, topY);
  if (noStock) {
    const closeMatch = scanBand(data, markers.orderClose, 435, noStock.y - 560, 490, noStock.y - 440, 32, 28, 12, drawH, topY);
    const close = closeMatch || {x: 473, y: Math.max(topY + 20, noStock.y - 500)};
    const rightX = closeMatch ? Math.round((noStock.x + closeMatch.x) * 0.5 + 34) : Math.min(W - 80, noStock.x + 194);
    const deliver = locateClamped(data, markers.orderDeliver, rightX, noStock.y, 20, 14, 26, 14, drawH, topY);
    const make = locateClamped(data, markers.orderMake, rightX, noStock.y, 20, 14, 26, 14, drawH, topY);
    const quick = detectQuickDeliverBox(data, rightX, noStock.y, drawH, topY);
    const quickMeta = quick ? {quickDeliver: {checked: quick.checked, checkbox: quick.checkbox}} : {};
    if (quick && isGreenActionButton(data, rightX, noStock.y, drawH, topY)) {
      return {
        screen: 'order-quick-deliver',
        button: {x: rightX, y: noStock.y},
        close: {x: close.x, y: close.y},
        insufficient: hasQuickOrderInsufficient(data, noStock.y, drawH, topY),
        ...quickMeta
      };
    }
    if (deliver && deliver.score < 17 && (!make || deliver.score < make.score)) {
      return {screen: 'order-deliver', button: {x: deliver.x, y: deliver.y}, close: {x: close.x, y: close.y}, ...quickMeta};
    }
    if (make && (!deliver || make.score < deliver.score)) {
      return {screen: 'order-make', button: {x: make.x, y: make.y}, close: {x: close.x, y: close.y}, ...quickMeta};
    }
    if (deliver) {
      return {screen: 'order-deliver', button: {x: deliver.x, y: deliver.y}, close: {x: close.x, y: close.y}, ...quickMeta};
    }
    if (closeMatch && isGreenActionButton(data, rightX, noStock.y, drawH, topY)) {
      return {screen: 'order-deliver', button: {x: rightX, y: noStock.y}, close: {x: close.x, y: close.y}, ...quickMeta};
    }
    if (closeMatch && isYellowActionButton(data, rightX, noStock.y, drawH, topY)) {
      return {screen: 'order-make', button: {x: rightX, y: noStock.y}, close: {x: close.x, y: close.y}, ...quickMeta};
    }
  }
  const closeFallback = scanBand(data, markers.orderClose, 442, 60, 490, 340, 26, 20, 12, drawH, topY);
  if (closeFallback) {
    const rbY1 = closeFallback.y + 420, rbY2 = closeFallback.y + 565;
    const deliver2 = scanBand(data, markers.orderDeliver, 305, rbY1, 390, rbY2, 28, 24, 14, drawH, topY);
    const make2 = scanBand(data, markers.orderMake, 305, rbY1, 390, rbY2, 28, 24, 14, drawH, topY);
    const btnCand = deliver2 && (!make2 || deliver2.score < make2.score)
      ? {kind: 'deliver', ...deliver2}
      : (make2 ? {kind: 'make', ...make2} : null);
    if (btnCand) {
      const quick2 = detectQuickDeliverBox(data, btnCand.x, btnCand.y, drawH, topY);
      const qMeta = quick2 ? {quickDeliver: {checked: quick2.checked, checkbox: quick2.checkbox}} : {};
      if (quick2 && isGreenActionButton(data, btnCand.x, btnCand.y, drawH, topY)) {
        return {
          screen: 'order-quick-deliver',
          button: {x: btnCand.x, y: btnCand.y},
          close: {x: closeFallback.x, y: closeFallback.y},
          insufficient: hasQuickOrderInsufficient(data, btnCand.y, drawH, topY),
          ...qMeta
        };
      }
      return {
        screen: btnCand.kind === 'deliver' ? 'order-deliver' : 'order-make',
        button: {x: btnCand.x, y: btnCand.y},
        close: {x: closeFallback.x, y: closeFallback.y},
        ...qMeta
      };
    }
  }
  const craftBtn = scanBand(data, markers.craftBtn, 225, 520, 277, 865, 30, 25, 14, drawH, topY);
  if (craftBtn) {
    const craftQty = locateClamped(data, markers.craftQty, craftBtn.x + 127, craftBtn.y - 63, 22, 14, 26, 10, drawH, topY);
    if (craftQty) {
      const close = locateClamped(data, markers.craftClose, 465, craftBtn.y - 666, 18, 22, 28, 12, drawH, topY) ||
        {x: 465, y: Math.max(topY + 20, craftBtn.y - 666)};
      return {
        screen: 'craft',
        button: {x: craftBtn.x, y: craftBtn.y},
        close: {x: close.x, y: close.y},
        insufficient: hasInsufficientIngredients(data, craftBtn.y, drawH, topY)
      };
    }
  }
  const doneOk = scanBand(data, markers.doneOk, 225, 440, 277, 780, 30, 25, 14, drawH, topY);
  if (doneOk) {
    const doneTitle = locateClamped(data, markers.doneTitle, doneOk.x - 3, doneOk.y - 455, 22, 26, 28, 20, drawH, topY);
    if (doneTitle) return {screen: 'done', button: {x: doneOk.x, y: doneOk.y}};
  }
  const rewardTitle = scanBand(data, markers.rewardTitle, 220, 120, 276, 440, 32, 28, 20, drawH, topY);
  if (rewardTitle) {
    const rewardClose = scanBand(data, markers.rewardClose, 220, rewardTitle.y + 240, 284, rewardTitle.y + 460, 32, 27, 12, drawH, topY);
    if (rewardClose) return {screen: 'reward', button: {x: rewardClose.x, y: rewardClose.y}};
  }
  return null;
}

function isModalSlotSelected(data, cx, cy, drawH = H, topY = 0) {
  let gold = 0;
  for (const r of [31, 33, 35]) {
    for (let t = -20; t <= 20; t += 5) {
      for (const [x, y] of [[cx + t, cy - r], [cx + t, cy + r], [cx - r, cy + t], [cx + r, cy + t]]) {
        if (x < 0 || x >= W || y < topY || y >= drawH) continue;
        const i = 4 * (y * W + x);
        if (data[i] > 235 && data[i + 1] > 175 && data[i + 2] < 120) gold++;
      }
    }
  }
  return gold >= 20;
}

function detectPearlModal(data, drawH = H, topY = 0) {
  const cy1 = Math.max(topY + 16, 300), cy2 = Math.min(drawH - 16, 650);
  if (cy1 <= cy2) {
    let bestOk = null, curOk = 30;
    for (let y = cy1; y <= cy2; y += 2) {
      for (let x = 235; x <= 267; x += 2) {
        const score = errorAtScaled(data, markers.pearlConfirmOk, x, y, 1, curOk, drawH, topY);
        if (score < curOk) {
          bestOk = {x, y, score};
          curOk = score;
        }
      }
    }
    if (bestOk) {
      const ok = locateClamped(data, markers.pearlConfirmOk, bestOk.x, bestOk.y, 3, 3, 22, 14, drawH, topY);
      if (ok && locateClamped(data, markers.pearlConfirmTitle, ok.x, ok.y - 190, 16, 16, 26, 12, drawH, topY)) {
        const redClose = detectPopupRedClose(data, drawH, topY);
        const close = redClose ? redClose.button : {x: Math.min(W - 20, ok.x + 200), y: Math.max(topY + 20, ok.y - 195)};
        return {screen: 'pearl-confirm', button: {x: ok.x, y: ok.y}, close};
      }
    }
  }
  const vy1 = Math.max(topY + 20, 120), vy2 = Math.min(drawH - 24, 460);
  if (vy1 > vy2) return null;
  let bestVip = null, curVip = 34;
  for (let y = vy1; y <= vy2; y += 2) {
    for (let x = 372; x <= 400; x += 2) {
      const score = errorAtScaled(data, markers.pearlVipSlot, x, y, 1, curVip, drawH, topY);
      if (score < curVip) {
        bestVip = {x, y, score};
        curVip = score;
      }
    }
  }
  if (!bestVip) return null;
  const vip = locateClamped(data, markers.pearlVipSlot, bestVip.x, bestVip.y, 3, 3, 22, 20, drawH, topY);
  if (!vip) return null;
  if (vip.y - 69 >= topY + 12) {
    if (!locateClamped(data, markers.pearlMyWorkers, 251, vip.y - 69, 14, 14, 34, 10, drawH, topY)) return null;
  } else {
    const hasEvidence =
      locateClamped(data, markers.pearlTabWorldOff, 211, vip.y + 88, 12, 12, 20, 12, drawH, topY) ||
      locateClamped(data, markers.pearlTabWorldOn, 211, vip.y + 88, 12, 12, 20, 12, drawH, topY) ||
      [-273, -182, -91].some(dx => locateClamped(data, markers.pearlModalPlus, vip.x + dx, vip.y, 6, 6, 20, 20, drawH, topY));
    if (!hasEvidence) return null;
  }
  const closePt = {x: 16, y: Math.min(drawH - 30, Math.max(topY + 30, vip.y))};
  const slots = [-273, -182, -91].map((dx, index) => {
    const sx = vip.x + dx, sy = vip.y;
    const hasPlus = !!locateClamped(data, markers.pearlModalPlus, sx, sy, 6, 6, 24, 20, drawH, topY);
    const selected = isModalSlotSelected(data, sx, sy, drawH, topY);
    return {index, x: sx, y: sy, hasPlus, selected};
  });
  const emptySlots = slots.filter(s => s.hasPlus);
  if (!emptySlots.length) {
    return {screen: 'pearl-done', emptyCount: 0, button: closePt, close: closePt};
  }
  const worldOff = locateClamped(data, markers.pearlTabWorldOff, 211, vip.y + 88, 12, 12, 22, 12, drawH, topY);
  const worldOn = locateClamped(data, markers.pearlTabWorldOn, 211, vip.y + 88, 12, 12, 22, 12, drawH, topY);
  if (worldOff && (!worldOn || worldOff.score < worldOn.score)) {
    return {screen: 'pearl-hire-friend', emptyCount: emptySlots.length, button: {x: worldOff.x, y: worldOff.y}, close: closePt};
  }
  if (worldOn) {
    if (!emptySlots.some(s => s.selected)) {
      return {screen: 'pearl-hire-select', emptyCount: emptySlots.length, button: {x: emptySlots[0].x, y: emptySlots[0].y}, close: closePt};
    }
    const hy1 = Math.max(topY + 14, vip.y + 130);
    const hy2 = Math.min(drawH - 14, vip.y + 460);
    let hire = null;
    for (let y = hy1; y <= hy2 && !hire; y += 2) {
      for (let x = 352; x <= 376; x += 2) {
        if (errorAtScaled(data, markers.pearlHireBtn, x, y, 1, 30, drawH, topY) < 30) {
          hire = locateClamped(data, markers.pearlHireBtn, x, y, 4, 4, 22, 12, drawH, topY);
          if (hire) break;
        }
      }
    }
    if (hire) {
      return {screen: 'pearl-hire-world', emptyCount: emptySlots.length, button: {x: hire.x, y: hire.y}, close: closePt};
    }
    return {screen: 'pearl-hire-empty', emptyCount: emptySlots.length, button: closePt, close: closePt};
  }
  return {screen: 'pearl-home', emptyCount: emptySlots.length, button: {x: emptySlots[0].x, y: emptySlots[0].y}, close: closePt};
}

function detectStartGame(data, drawH = H, topY = 0) {
  const y1 = Math.max(26, topY + 26, Math.round(drawH * 0.45));
  const y2 = Math.min(drawH - 26, H - 26);
  if (y1 > y2) return null;
  const btn = scanLocate(data, markers.startGameBtn, 225, y1, 277, y2, 20);
  return btn ? {screen: 'start-game', button: {x: btn.x, y: btn.y}} : null;
}

function detectBackArrow(data, drawH = H, topY = 0) {
  const y1 = Math.max(topY + 18, 18);
  const y2 = Math.min(drawH - 18, 78);
  if (y1 > y2) return null;
  let best = null, cur = 28;
  for (let y = y1; y <= y2; y += 2) {
    for (let x = 24; x <= 58; x += 2) {
      const score = errorAtScaled(data, markers.backArrow, x, y, 1, cur, drawH, topY);
      if (score < cur) {
        best = {x, y, score};
        cur = score;
      }
    }
  }
  const refined = best ? locateScaled(data, markers.backArrow, best.x, best.y, 1, 3, 3, 20, drawH, topY) : null;
  return refined ? {screen: 'subpage-back', button: {x: refined.x, y: refined.y}} : null;
}

function detectPopupRedClose(data, drawH = H, topY = 0) {
  const y1 = Math.max(topY + 16, 70), y2 = Math.min(drawH - 16, 560);
  if (y2 <= y1) return null;
  let best = null, cur = 24;
  for (let y = y1; y <= y2; y += 3) {
    for (let x = 360; x <= 488; x += 3) {
      const e = errorAtScaled(data, markers.popupRedClose, x, y, 1, cur, drawH, topY);
      if (e < cur) { cur = e; best = {x, y}; }
    }
  }
  const refined = best ? locateScaled(data, markers.popupRedClose, best.x, best.y, 1, 3, 3, 18, drawH, topY) : null;
  return refined ? {screen: 'popup-close', button: {x: refined.x, y: refined.y}} : null;
}

function inspect(image, box, step, point) {
  const ctx = new OffscreenCanvas(W, H).getContext('2d', {willReadFrequently:true});
  const sx = image.width / box.vw, sy = image.height / box.vh;
  const bw = Math.max(1, Math.round(box.w)), bh = Math.max(1, Math.round(box.h));
  const rawCtx = new OffscreenCanvas(bw, bh).getContext('2d', {willReadFrequently:true});
  const topClip = Math.max(0, -box.y);
  const visY = Math.max(0, box.y);
  const visH = Math.max(0, Math.min(box.h - topClip, box.vh - visY));
  if (visH > 0) {
    rawCtx.drawImage(image, box.x * sx, visY * sy, box.w * sx, visH * sy, 0, Math.round(topClip), bw, Math.round(visH));
  }
  const rawData = rawCtx.getImageData(0, 0, bw, bh).data;
  if (step === 'awake' || step === 'order-ui') {
    const slider = sleepSlider(rawData, bw, bh, box.mask || null);
    if (slider) return {screen:'sleep', slider};
  }
  const bounds = contentBounds(rawData, bw, bh, topClip, visH, box.mask || null);
  const ox = Number.isFinite(point?.ox) ? point.ox : bounds.ox;
  const oy = Number.isFinite(point?.oy) ? point.oy : bounds.oy;
  const {cw, ch} = bounds;
  const content = {ox, oy, cw, ch};
  const dismiss = {
    x: ox + cw * 0.92,
    y: Math.max(topClip + 16, oy + Math.max(12, Math.min(28, ch * 0.025)))
  };
  const scales = point
    ? [point.scale]
    : [...new Set([cw / W, 1, ch / H])].filter(s => s > 0.25 && W * s <= cw + 2 && s * 300 <= ch);
  const minX = Math.max(0, -box.x);
  const minY = topClip;
  const maxX = Math.min(box.w, box.vw - box.x);
  const maxY = Math.min(box.h, box.vh - box.y);
  let backFallback = null, popupFallback = null, firstPrimary = null;
  for (const scale of scales) {
    const topY = Math.min(H - 1, Math.round(Math.max(0, topClip - oy) / scale));
    const visSrcY = Math.max(0, box.y + oy);
    const visCanvasH = Math.max(0, Math.min(ch - Math.max(0, topClip - oy), box.vh - visSrcY));
    const visDrawH = Math.min(H - topY, Math.round(visCanvasH / scale));
    const drawH = topY + visDrawH;
    if (visDrawH < 240) continue;
    const matchedContent = {ox, oy, cw: Math.min(cw, Math.round(W * scale)), ch: Math.min(ch, Math.round(visDrawH * scale))};
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(image, (box.x + ox) * sx, visSrcY * sy, W * scale * sx, visDrawH * scale * sy, 0, topY, W, visDrawH);
    const data = ctx.getImageData(0, 0, W, H).data;
    if (!firstPrimary && step === 'order-ui') {
      firstPrimary = {scale, visSrcY, visDrawH, drawH, topY};
    }
    const inBox = (p, pxPad, pyPad) =>
      ox + (p.x - pxPad) * scale >= minX &&
      ox + (p.x + pxPad) * scale < maxX &&
      oy + (p.y - pyPad) * scale >= minY &&
      oy + (p.y + pyPad) * scale < maxY;
    const checkFallback = () => {
      if (!popupFallback) {
        const popup = detectPopupRedClose(data, drawH, topY);
        if (popup && inBox(popup.button, 12, 12)) {
          popupFallback = {
            screen: 'popup-close',
            scale,
            content: matchedContent,
            button: {x: ox + popup.button.x * scale, y: oy + popup.button.y * scale}
          };
        }
      }
      if (!backFallback) {
        const back = detectBackArrow(data, drawH, topY);
        if (back && inBox(back.button, 12, 12)) {
          backFallback = {
            screen: 'subpage-back',
            scale,
            content: matchedContent,
            button: {x: ox + back.button.x * scale, y: oy + back.button.y * scale}
          };
        }
      }
    };
    if (step === 'order-ui') {
      const modal = detectOrderModal(data, drawH, topY) || detectPearlModal(data, drawH, topY);
      if (modal) {
        return {
          ...modal,
          scale,
          content: matchedContent,
          button: {x: ox + modal.button.x * scale, y: oy + modal.button.y * scale},
          ...(modal.close ? {close: {x: ox + modal.close.x * scale, y: oy + modal.close.y * scale}} : {}),
          ...(modal.quickDeliver ? {
            quickDeliver: {
              checked: modal.quickDeliver.checked,
              checkbox: {
                x: ox + modal.quickDeliver.checkbox.x * scale,
                y: oy + modal.quickDeliver.checkbox.y * scale
              }
            }
          } : {})
        };
      }
      const start = detectStartGame(data, drawH, topY);
      if (start) {
        return {
          screen: 'start-game',
          scale,
          content: matchedContent,
          button: {x: ox + start.button.x * scale, y: oy + start.button.y * scale}
        };
      }
      if (!isGarden(data, drawH, topY)) { checkFallback(); continue; }
      if (openMenu(data, drawH, topY)) return {screen:'menu', scale, content: matchedContent};
      const {table, customers} = findCustomers(data, drawH, topY);
      const tz = table ? (table.zoom || 1) : 1;
      return {
        screen: 'garden',
        scale,
        content: matchedContent,
        hasHouse: !!table,
        houseZoom: table ? tz : null,
        houseNorm: table ? {x: table.x, y: table.y, zoom: tz} : null,
        customers: customers.filter(p => inBox(p, 14, 14)).map(({x, y, ready}) => ({x, y, scale, ox, oy, zoom: tz, ready: !!ready}))
      };
    }
    if (step === 'awake') {
      if (isGarden(data, drawH, topY)) return {screen: openMenu(data, drawH, topY) ? 'menu' : 'garden', content: matchedContent};
      if (detectOrderModal(data, drawH, topY) || detectPearlModal(data, drawH, topY)) return {screen: 'modal', content: matchedContent};
      const start = detectStartGame(data, drawH, topY);
      if (start) {
        return {
          screen: 'start-game',
          scale,
          content: matchedContent,
          button: {x: ox + start.button.x * scale, y: oy + start.button.y * scale}
        };
      }
      checkFallback();
      continue;
    }
    if (!isGarden(data, drawH, topY)) continue;
    if (step === 'button') {
      const hand = ordinaryButton(data, point);
      if (!hand) throw Error('没有确认普通收获按钮，已停止。');
      return {x: ox + hand.x * scale, y: oy + hand.y * scale};
    }
    if (openMenu(data, drawH, topY)) throw Error('请先收起花田菜单，再重新识别。');
    if (step === 'order-scan') {
      const {table, customers} = findCustomers(data, drawH, topY);
      if (!table) throw Error('未认出花屋工作台。请把花田右侧的花屋完整移到画面中。');
      const tz = table.zoom || 1;
      return {
        table: {x: ox + table.x * scale, y: oy + table.y * scale, normX: table.x, normY: table.y, zoom: tz},
        customers: customers.filter(p => inBox(p, 14, 14)).map(({x, y, ready}) => ({x, y, scale, ox, oy, zoom: tz, ready: !!ready}))
      };
    }
    if (step === 'pearl-scan') {
      const clam = findPearlClam(data, drawH, topY);
      const table = findHouseTable(data, drawH, topY);
      return {
        found: !!clam,
        hasHouse: !!table,
        zoom: clam ? (clam.zoom || 1) : (table ? (table.zoom || 1) : null),
        houseNorm: table ? {x: table.x, y: table.y, zoom: table.zoom || 1} : null,
        content: matchedContent,
        clam: clam && inBox(clam.clamClick, 18, 18) ? {x: ox + clam.clamClick.x * scale, y: oy + clam.clamClick.y * scale} : null,
        slots: clam ? clam.slots.map(s => ({
          ...s,
          scale,
          ox,
          oy,
          visible: s.visible && inBox(s, 14, 14)
        })) : []
      };
    }
    if (step === 'scan') {
      return findFlowers(data, drawH).filter(p =>
        inBox(p, 32, 38) &&
        oy + (p.y + 38) * scale < Math.min(oy + ch - 130, box.vh - box.y) &&
        !(p.x * scale > cw - 110 && p.y * scale > ch - 352)
      ).map(({x, y}) => ({x, y, scale, ox, oy}));
    }
    const plant = locate(data, markers.flower, point.x, point.y, 5, 5, 32);
    if (step === 'check') {
      if (!plant) throw Error('花已变化或画面被遮挡，请重新识别。');
      return {x: ox + plant.x * scale, y: oy + plant.y * scale};
    }
    if (step === 'verify') return {gone: !plant};
  }
  if ((step === 'awake' || step === 'order-ui') && (popupFallback || backFallback)) return popupFallback || backFallback;
  if (step === 'awake' || step === 'order-ui') {
    let diag;
    if (firstPrimary) {
      const p = firstPrimary;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(image, (box.x + ox) * sx, p.visSrcY * sy, W * p.scale * sx, p.visDrawH * p.scale * sy, 0, p.topY, W, p.visDrawH);
      const pd = ctx.getImageData(0, 0, W, H).data;
      const ns = scanBand(pd, markers.orderNoStock, 112, 460, 196, 835, 65, 65, 14, p.drawH, p.topY);
      const cl = scanBand(pd, markers.orderClose, 435, 60, 490, 340, 65, 65, 12, p.drawH, p.topY);
      diag = 'sc=' + p.scale.toFixed(3) + ' dH=' + p.drawH + ' topY=' + p.topY + ' cw=' + cw + ' ch=' + ch +
        ' vw=' + box.vw + 'x' + box.vh + ' by=' + Math.round(box.y) + ' bh=' + Math.round(box.h) +
        ' ns=' + (ns ? ns.y + ':' + ns.score.toFixed(1) : 'none') +
        ' cl=' + (cl ? cl.y + ':' + cl.score.toFixed(1) : 'none');
    }
    return {screen:'unknown', dismiss, content, ...(diag ? {diag} : {})};
  }
  throw Error('未认出花园主页。请关闭弹窗、退出省电模式，并让画面顶部完整可见。');
}
