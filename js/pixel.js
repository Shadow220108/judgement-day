// Shared pixel-art helpers. Classic script: exposes window.Pixel.
(function () {
  'use strict';

  const FONT = '"Press Start 2P", monospace';
  const INK = '#14121f';

  // A 16 colour retro palette (PICO-8 style): has usable skin tones, so faces survive quantising.
  const PALETTE = [
    '#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8',
    '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa',
  ];
  const PAL_RGB = PALETTE.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));

  const makeCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  };

  // ---- seeded random ----
  function hash(str) {                      // FNV-1a
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {                      // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---- placeholder face ----
  const SKINS  = ['#ffccaa', '#f0b48a', '#d9955f', '#b8703f', '#8a4f2c', '#ffe0c8'];
  const HAIRS  = ['#2b1d14', '#5a3418', '#a8602a', '#e8c23a', '#c2c3c7', '#c0392b', '#1d2b53', '#e86fa8'];
  const DARK   = '#1b1530';

  function shade(hex, f) {
    const n = [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))));
    return '#' + n.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  // Draws a deterministic face on a 16x16 grid, then upscales with nearest neighbour.
  function placeholder(judge, size) {
    size = size || 16;
    const r = rng(hash(judge.name || 'judge'));
    const pick = a => a[Math.floor(r() * a.length)];
    const skin = pick(SKINS), hair = pick(HAIRS);
    const style = Math.floor(r() * 4), eyes = Math.floor(r() * 2), mouth = Math.floor(r() * 3);
    const glasses = r() < 0.45;
    const shirt = judge.color || '#888888';

    const g16 = makeCanvas(16, 16), g = g16.getContext('2d');
    const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

    px(0, 0, shade(shirt, 0.28), 16, 16);                         // background
    px(3, 13, DARK, 10, 3); px(4, 13, shirt, 8, 3);               // shoulders
    // head outline then fill (corners notched)
    px(3, 3, DARK, 10, 10);
    for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) px(x, y, shade(shirt, 0.28));
    px(4, 3, skin, 8, 9);
    px(4, 3, skin, 8, 9);

    // hair
    if (style === 0) { px(3, 2, DARK, 10, 1); px(4, 3, hair, 8, 2); px(4, 5, hair, 1, 1); px(11, 5, hair, 1, 1); }
    if (style === 1) { px(3, 1, DARK, 10, 1); px(3, 2, hair, 10, 3); px(3, 5, hair, 2, 7); px(11, 5, hair, 2, 7); px(3, 4, hair, 10, 1); }
    if (style === 2) { for (const x of [4, 6, 8, 10]) { px(x, 1, hair, 2, 2); } px(4, 3, hair, 8, 2); px(4, 5, hair, 1, 1); px(11, 5, hair, 1, 1); }
    if (style === 3) { px(7, 0, DARK, 3, 3); px(7, 1, hair, 2, 2); px(4, 3, hair, 8, 2); px(4, 5, hair, 2, 1); }

    // eyes (and glasses frames around them)
    if (eyes === 0) { px(5, 7, DARK, 1, 2); px(10, 7, DARK, 1, 2); }
    else { px(5, 7, '#ffffff', 2, 2); px(9, 7, '#ffffff', 2, 2); px(6, 8, DARK); px(9, 8, DARK); }
    if (glasses) {
      for (const x0 of [4, 8]) {
        px(x0, 6, DARK, 4, 1); px(x0, 9, DARK, 4, 1); px(x0, 7, DARK, 1, 2); px(x0 + 3, 7, DARK, 1, 2);
      }
    }
    // mouth
    if (mouth === 0) { px(5, 10, DARK); px(10, 10, DARK); px(6, 11, DARK, 4, 1); }          // smile
    if (mouth === 1) { px(6, 11, DARK, 4, 1); }                                              // flat
    if (mouth === 2) { px(6, 10, DARK, 4, 2); px(7, 11, '#ff004d', 2, 1); }                  // open

    if (size === 16) return g16;
    const out = makeCanvas(size, size), o = out.getContext('2d');
    o.imageSmoothingEnabled = false;
    o.drawImage(g16, 0, 0, size, size);
    return out;
  }

  // ---- photo sprite ----
  function quantise(canvas) {
    const g = canvas.getContext('2d');
    const img = g.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
    const boost = 1.2;
    for (let i = 0; i < d.length; i += 4) {
      const c = [0, 1, 2].map(k => Math.max(0, Math.min(255, (d[i + k] - 128) * boost + 128)));
      let best = 0, bd = Infinity;
      for (let p = 0; p < PAL_RGB.length; p++) {
        const q = PAL_RGB[p];
        // weighted distance: eyes are more sensitive to green
        const dr = c[0] - q[0], dg = c[1] - q[1], db = c[2] - q[2];
        const dist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
        if (dist < bd) { bd = dist; best = p; }
      }
      d[i] = PAL_RGB[best][0]; d[i + 1] = PAL_RGB[best][1]; d[i + 2] = PAL_RGB[best][2]; d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }

  function fromImage(im, size) {
    const s = Math.min(im.naturalWidth || im.width, im.naturalHeight || im.height);
    const sx = ((im.naturalWidth || im.width) - s) / 2, sy = ((im.naturalHeight || im.height) - s) / 2;
    // Step down by halves so the final small draw averages instead of skipping pixels.
    let cur = makeCanvas(s, s);
    let g = cur.getContext('2d');
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, sx, sy, s, s, 0, 0, s, s);
    while (cur.width > size * 2) {
      const n = Math.max(size, Math.floor(cur.width / 2));
      const next = makeCanvas(n, n), ng = next.getContext('2d');
      ng.imageSmoothingEnabled = true; ng.imageSmoothingQuality = 'high';
      ng.drawImage(cur, 0, 0, n, n);
      cur = next;
    }
    const small = makeCanvas(size, size), sg = small.getContext('2d');
    sg.imageSmoothingEnabled = true; sg.imageSmoothingQuality = 'high';
    sg.drawImage(cur, 0, 0, size, size);
    try { quantise(small); } catch (e) { /* tainted canvas (file://): keep the plain small canvas */ }
    return small;
  }

  function loadSprite(judge, size) {
    size = size || 16;
    return new Promise(resolve => {
      if (!judge || !judge.photo) { resolve(placeholder(judge || {}, size)); return; }
      const im = new Image();
      im.onload = () => {
        try { resolve(fromImage(im, size)); } catch (e) { resolve(placeholder(judge, size)); }
      };
      im.onerror = () => resolve(placeholder(judge, size));
      im.src = judge.photo;
    });
  }

  // ---- optional hand-drawn art (see ASSETS.md) ----
  // Every file is optional: a missing one is skipped silently and the caller draws its built-in art.
  const ASSET_FILES = {
    player: 'assets/sprites/player.png',
    background: 'assets/sprites/background.png',
    start: 'assets/sprites/start.png',
    walls: 'assets/sprites/walls.png',
    wall: 'assets/sprites/wall.png',
    pellet: 'assets/sprites/pellet.png',
    power: 'assets/sprites/power.png',
    logo: 'assets/sprites/logo.png',
    floor: 'assets/sprites/floor.png',
    life: 'assets/sprites/life.png',
    duck: 'assets/sprites/duck.png',
    panel: 'assets/sprites/panel.png',
    judgeScared: 'assets/sprites/judge-scared.png',
    judgeFrame: 'assets/sprites/judge-frame.png',
    playerCaught: 'assets/sprites/player-caught.png',
    bubble: 'assets/sprites/bubble.png',
    abilityHype: 'assets/sprites/ability-hype.png',
    abilityRip: 'assets/sprites/ability-rip.png',
    abilityHuddle: 'assets/sprites/ability-huddle.png',
    abilityLockin: 'assets/sprites/ability-lockin.png',
  };
  function loadImage(src) {
    return new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve(im.naturalWidth ? im : null);
      im.onerror = () => resolve(null);                      // missing file: stay silent
      im.src = src;
    });
  }
  let assetsPromise = null;
  function loadAssets() {
    if (!assetsPromise) {
      const keys = Object.keys(ASSET_FILES);
      assetsPromise = Promise.all(keys.map(k => loadImage(ASSET_FILES[k]))).then(imgs => {
        const map = {};
        keys.forEach((k, i) => { if (imgs[i]) map[k] = imgs[i]; });
        return map;
      });
    }
    return assetsPromise;
  }

  // Hand-pixelled face `judges/<id>-<art>.png` (art = 16 for the game, 64 for the home screen);
  // otherwise the photo / generated face at `size`. Resolves a canvas.
  function loadFace(judge, art, size) {
    const fallback = () => loadSprite(judge, size);
    if (!judge || !judge.id) return fallback();
    return loadImage('judges/' + judge.id + '-' + art + '.png').then(im => {
      if (!im) return fallback();
      const c = makeCanvas(im.naturalWidth, im.naturalHeight);
      c.getContext('2d').drawImage(im, 0, 0);
      return c;
    });
  }

  // Copy of `img` recoloured to `color`, keeping its shading (white stays the colour, grey goes darker).
  const tintCache = new Map();
  function tint(img, color) {
    const key = color + '|' + (img.src || img.width);
    if (tintCache.has(key)) return tintCache.get(key);
    const c = makeCanvas(img.width, img.height), g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'multiply'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0);
    tintCache.set(key, c);
    return c;
  }

  // 9-slice: corners (`corner` px) keep their size, edges and middle stretch.
  function nineSlice(ctx, img, x, y, w, h, corner) {
    const c = corner || 8, iw = img.width, ih = img.height;
    const xs = [0, c, iw - c, iw], ys = [0, c, ih - c, ih];
    const dx = [x, x + c, x + w - c, x + w], dy = [y, y + c, y + h - c, y + h];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const dw = dx[i + 1] - dx[i], dh = dy[j + 1] - dy[j];
      if (dw > 0 && dh > 0) ctx.drawImage(img, xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j], dx[i], dy[j], dw, dh);
    }
  }

  // ---- misc helpers ----

  // Largest whole number of device pixels per logical pixel that fits, as a CSS scale.
  function integerScale(availW, availH, w, h, dpr) {
    dpr = dpr || 1;
    const k = Math.max(1, Math.floor(Math.min(availW * dpr / w, availH * dpr / h) + 1e-9));
    return k / dpr;
  }

  // Pixel-art frame with notched corners. Draws a border of `t` pixels just inside x,y,w,h.
  function frame(ctx, x, y, w, h, color, t, fill) {
    t = t || 1;
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    ctx.fillStyle = color;
    ctx.fillRect(x + t, y, w - 2 * t, t);
    ctx.fillRect(x + t, y + h - t, w - 2 * t, t);
    ctx.fillRect(x, y + t, t, h - 2 * t);
    ctx.fillRect(x + w - t, y + t, t, h - 2 * t);
  }

  // Bevelled block: light top/left, dark bottom/right.
  function bevel(ctx, x, y, w, h, base, light, dark) {
    ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = light; ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y, 1, h);
    ctx.fillStyle = dark; ctx.fillRect(x, y + h - 1, w, 1); ctx.fillRect(x + w - 1, y, 1, h);
  }

  // Text in the pixel font at whole-pixel positions. `size` should be a multiple of 8.
  function text(ctx, str, x, y, color, size, align) {
    size = size || 8;
    ctx.font = size + 'px ' + FONT;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    const w = Math.round(ctx.measureText(str).width);
    if (align === 'center') x -= Math.floor(w / 2);
    else if (align === 'right') x -= w;
    ctx.fillStyle = color;
    ctx.fillText(str, Math.round(x), Math.round(y));
    return w;
  }
  function textWidth(ctx, str, size) {
    ctx.font = (size || 8) + 'px ' + FONT;
    return Math.round(ctx.measureText(str).width);
  }

  // Resolves once the pixel font is usable (or after a short timeout, so nothing ever hangs).
  function fontReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([
      document.fonts.load('8px "Press Start 2P"'),
      new Promise(r => setTimeout(r, 1500)),
    ]).catch(() => {});
  }

  window.Pixel = {
    FONT, INK, PALETTE, makeCanvas, hash, rng, placeholder, loadSprite, loadAssets, loadFace, loadImage, tint, nineSlice,
    integerScale, frame, bevel, text, textWidth, fontReady, shade,
  };
})();
