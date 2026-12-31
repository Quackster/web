/* The dusk the loading screen stands in, rebuilt as one SVG. Every rectangle here is the rectangle
   packs/pi_client/src/client/render/LoaderArtBackdrop.java draws — the same stars, the same moon
   built from four pixel-wide rings of glow, the same three clouds, hills, pines, far houses, ground
   bands and boardwalk planks. Colours are read from css/tokens.css so the art and the chrome can
   never drift apart. The scene is decoration, so the page works without it. */

(() => {
  const svg = document.getElementById('scene-art');
  if (!svg) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const style = getComputedStyle(document.documentElement);
  const HORIZON = 396;
  const SKY_POS = [0, 0.24, 0.44, 0.62, 0.76, 0.87, 0.95, 1];

  function rgb(name) {
    const raw = style.getPropertyValue(name).trim();
    const hex = raw.length === 4
      ? raw[1] + raw[1] + raw[2] + raw[2] + raw[3] + raw[3]
      : raw.slice(1);
    return parseInt(hex, 16);
  }

  const stops = SKY_POS.map((_, i) => rgb('--sky-' + i));
  const C = {
    hillFar: rgb('--hill-far'),
    hillMid: rgb('--hill-mid'),
    hillNear: rgb('--hill-near'),
    pineDark: rgb('--pine-dark'),
    pineLight: rgb('--pine-light'),
    pineTrunk: rgb('--pine-trunk'),
    houseBody: rgb('--house-body'),
    houseRoof: rgb('--house-roof'),
    houseWindow: rgb('--house-window'),
    houseWindowDim: rgb('--house-window-dim'),
    ground0: rgb('--ground-0'),
    ground1: rgb('--ground-1'),
    ground2: rgb('--ground-2'),
    groundLip: rgb('--ground-lip'),
    plankEdge: rgb('--plank-edge'),
    plankA: rgb('--plank-face-a'),
    plankB: rgb('--plank-face-b'),
    plankSeam: rgb('--plank-seam'),
    moon: rgb('--moon'),
    moonCrater: rgb('--moon-crater'),
    moonLit: rgb('--moon-lit'),
  };
  const STAR_COLORS = [0xfff6e0, 0xd7e4ff, 0xffe7a8, 0xe2d1ff];
  const SKY_AT_150 = skyAt(150);

  function hex(color) {
    return '#' + color.toString(16).padStart(6, '0');
  }

  function mix(a, b, f) {
    const k = Math.max(0, Math.min(1, f));
    const part = (shift) => {
      const from = (a >> shift) & 255;
      const to = (b >> shift) & 255;
      return Math.round(from + (to - from) * k) & 255;
    };
    return (part(16) << 16) | (part(8) << 8) | part(0);
  }

  function skyAt(y) {
    const f = Math.max(0, Math.min(1, y / HORIZON));
    let i = 0;
    while (i < SKY_POS.length - 2 && f > SKY_POS[i + 1]) i++;
    const span = SKY_POS[i + 1] - SKY_POS[i];
    const u = span <= 0 ? 0 : (f - SKY_POS[i]) / span;
    return mix(stops[i], stops[i + 1], u);
  }

  function s4(v) {
    return Math.floor(v / 4) * 4;
  }

  function group(cls, parent, custom) {
    const g = document.createElementNS(SVG_NS, 'g');
    if (cls) g.setAttribute('class', cls);
    if (custom) g.setAttribute('style', custom);
    (parent || svg).appendChild(g);
    return g;
  }

  function rect(parent, x, y, w, h, color) {
    if (w <= 0 || h <= 0) return;
    const r = document.createElementNS(SVG_NS, 'rect');
    r.setAttribute('x', x);
    r.setAttribute('y', y);
    r.setAttribute('width', w);
    r.setAttribute('height', h);
    r.setAttribute('fill', typeof color === 'string' ? color : hex(color));
    (parent || svg).appendChild(r);
  }

  // The moon is a disc built from four pixel-tall rows at a time, each row mixed a little further
  // towards the glow colour, so the halo is blocky rather than a soft gradient.
  function glowDisc(parent, cx, cy, radius, color, amount) {
    for (let dy = -radius; dy < radius; dy += 4) {
      const yy = dy + 2;
      const half = Math.sqrt(radius * radius - yy * yy);
      const hw = Math.floor(half / 4) * 4;
      rect(parent, cx - hw, cy + dy, hw * 2, 4, mix(skyAt(cy + yy), color, amount));
    }
  }

  function stars(parent) {
    for (let i = 0; i < 64; i++) {
      const x = 12 + ((i * 149 + 37) % 936);
      const y = 6 + ((i * 61 + (i % 7) * 17) % 232);
      const size = i % 9 === 0 ? 3 : 2;
      const color = STAR_COLORS[i % 4];
      // The engine blinks each star on sin(t * (0.8 + (i % 5) * 0.32) + i * 1.9), so the CSS
      // animation gets that star's own period and phase.
      const omega = 0.8 + (i % 5) * 0.32;
      const motion =
        'animation-duration:' + (Math.PI * 2 / omega).toFixed(2) + 's;' +
        'animation-delay:' + (-i * 1.9 / omega).toFixed(2) + 's;';
      const g = group('star', parent, motion);
      rect(g, x, y, size, size, color);
      if (i % 11 === 0) {
        rect(g, x - 2, y + 0.5, 2, 1, color);
        rect(g, x + size, y + 0.5, 2, 1, color);
      }
    }
  }

  function moon(parent) {
    const mx = 804;
    const my = 94;
    glowDisc(parent, mx, my, 58, 0xfff0cc, 0.1);
    glowDisc(parent, mx, my, 48, 0xfff0cc, 0.16);
    glowDisc(parent, mx, my, 38, 0xfff3d4, 0.26);
    glowDisc(parent, mx, my, 28, C.moon, 1);
    rect(parent, mx - 16, my - 16, 10, 4, C.moonLit);
    rect(parent, mx - 8, my - 8, 8, 6, C.moonCrater);
    rect(parent, mx + 6, my + 4, 7, 6, C.moonCrater);
    rect(parent, mx + 2, my - 12, 4, 4, C.moonCrater);
  }

  function shootingStar(parent) {
    const g = group('shooting', parent);
    for (let i = 0; i < 5; i++) {
      const k = i / 5;
      rect(g, 70 - i * 7, 44 - i * 2.5, i === 0 ? 4 : 2, 2,
        mix(0x3a2e68, 0xfff6e0, 1 - k * 0.6));
    }
  }

  // Clouds are stacked blocks: a shade strip under the body, three humps above it and three lit
  // caps along the top. Each one starts off the left edge of the art and the CSS animation carries
  // it 1120 units across before it wraps, exactly as the backdrop's (t * speed) % 1120 does; the
  // phase picks up the same cloud the backdrop is showing at its own t = 0.
  function cloud(parent, y, w, speed, phase) {
    const body = mix(SKY_AT_150, 0xe8b8c6, 0.34);
    const shade = mix(SKY_AT_150, 0x1a1438, 0.3);
    const light = mix(SKY_AT_150, 0xfff2dc, 0.58);
    const h = w * 0.36;
    const x = -160;
    const g = group('cloud', parent,
      'animation-duration:' + (1120 / speed).toFixed(1) + 's;' +
      'animation-delay:' + (-phase / speed).toFixed(1) + 's;');
    rect(g, s4(x + w * 0.06), s4(y + h * 0.62), s4(w * 0.88), s4(h * 0.22), shade);
    rect(g, s4(x), s4(y + h * 0.36), s4(w * 0.32), s4(h * 0.46), body);
    rect(g, s4(x + w * 0.14), s4(y + h * 0.14), s4(w * 0.36), s4(h * 0.5), body);
    rect(g, s4(x + w * 0.38), s4(y), s4(w * 0.34), s4(h * 0.62), body);
    rect(g, s4(x + w * 0.66), s4(y + h * 0.24), s4(w * 0.34), s4(h * 0.52), body);
    rect(g, s4(x + w * 0.76), s4(y + h * 0.52), s4(w * 0.18), s4(h * 0.16), shade);
    rect(g, s4(x + w * 0.12), s4(y + h * 0.18), s4(w * 0.22), s4(h * 0.12), light);
    rect(g, s4(x + w * 0.42), s4(y + h * 0.06), s4(w * 0.2), s4(h * 0.1), light);
    rect(g, s4(x + w * 0.7), s4(y + h * 0.28), s4(w * 0.1), s4(h * 0.1), light);
  }

  function pine(parent, cx, baseY, w, h) {
    rect(parent, cx - w * 0.08, baseY - h * 0.24, w * 0.16, h * 0.24, C.pineTrunk);
    const top = baseY - h;
    for (let i = 0; i < 4; i++) {
      const ty = top + h * (0.16 * i);
      const tw = w * (0.38 + i * 0.2);
      rect(parent, cx - tw * 0.5, ty, tw, h * 0.28, C.pineDark);
      rect(parent, cx - tw * 0.5, ty, tw * 0.42, h * 0.12, C.pineLight);
    }
  }

  function farHouse(parent, x, baseY, w, h) {
    rect(parent, x, baseY - h, w, h, C.houseBody);
    rect(parent, x - 4, baseY - h - 6, w + 8, 6, C.houseRoof);
    rect(parent, x + w * 0.4, baseY - h - 12, w * 0.2, 6, C.houseRoof);
    rect(parent, x + w * 0.2, baseY - h * 0.64, 6, 8, C.houseWindow);
    rect(parent, x + w * 0.62, baseY - h * 0.58, 5, 6, C.houseWindowDim);
  }

  function hills(parent) {
    const g = group(null, parent);
    const far = [
      [0, 356, 120, 40], [96, 342, 104, 54], [180, 350, 90, 46], [250, 362, 90, 34],
      [680, 356, 110, 40], [760, 340, 100, 56], [842, 348, 118, 48], [132, 330, 26, 12],
      [142, 322, 14, 8], [798, 326, 26, 14], [808, 316, 14, 10],
    ];
    far.forEach((r) => rect(g, r[0], r[1], r[2], r[3], C.hillFar));
    const mid = [
      [0, 376, 210, 20], [170, 366, 150, 30], [660, 372, 160, 24], [790, 362, 170, 34],
    ];
    mid.forEach((r) => rect(g, r[0], r[1], r[2], r[3], C.hillMid));
    pine(g, 28, 396, 26, 42);
    pine(g, 222, 396, 22, 34);
    pine(g, 252, 396, 18, 28);
    pine(g, 712, 396, 22, 36);
    pine(g, 902, 396, 26, 42);
    pine(g, 936, 396, 20, 30);
    rect(g, 0, 386, 280, 10, C.hillNear);
    rect(g, 700, 386, 260, 10, C.hillNear);
    farHouse(g, 174, 396, 28, 24);
    farHouse(g, 206, 396, 24, 20);
    farHouse(g, 234, 396, 26, 26);
    farHouse(g, 706, 396, 26, 24);
    farHouse(g, 736, 396, 28, 30);
    farHouse(g, 766, 396, 24, 20);
  }

  function ground(parent) {
    const g = group(null, parent);
    rect(g, 0, 396, 960, 34, C.ground0);
    rect(g, 0, 430, 960, 60, C.ground1);
    rect(g, 0, 490, 960, 50, C.ground2);
    rect(g, 0, 396, 960, 4, C.groundLip);
    const widths = [64, 72, 80, 88, 98, 108, 118, 128];
    widths.forEach((ww, i) => {
      const px = 480 - ww * 0.5;
      const py = 396 + i * 8;
      rect(g, px, py, ww, 8, C.plankEdge);
      rect(g, px + 4, py + 1, ww - 8, 6, i % 2 === 0 ? C.plankA : C.plankB);
      const seam = px + 12 + (i % 2) * 18;
      if (seam + 2 < px + ww - 8) rect(g, seam, py + 1, 2, 6, C.plankSeam);
    });
  }

  stars(svg);
  moon(svg);
  shootingStar(svg);
  cloud(svg, 150, 150, 5.5, 110);
  cloud(svg, 180, 108, 3.4, 520);
  cloud(svg, 118, 126, 7, 760);
  hills(svg);
  ground(svg);
})();
