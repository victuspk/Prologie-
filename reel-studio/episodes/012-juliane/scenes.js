// Juliane Koepcke — Paper History (80 s). v3: falling storm, glowing map, parallax jungle, river loop.
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, sfx, pageFrame, caption, titleCard, stamp, counter, rain, cam, printedMap, mp, subs } from './poster.js';
import { skyLayer, rays, strip, loopStrip, glowRoute, glowPin, slapIn, vignette } from './fx.js';

const FEET = 1760, GOLD = '#F2C14E', BLUE = '#2F7FD8';

// ---------- Juliane rig (sheet pins; body centre = feet - 349) ----------
// heads: calm | glasses | scared | hurt | relief ; arms(t) -> { l, r } degrees (l + = out, r - = out)
function girl(s, { x, feet = FEET, k = 0.74, heads = [['calm', -1, 999]], arms = null, walk = 0, at = -1, out, enter = 'none', rot = 0 }) {
  const G = P.jk, o = { at, out }, t = twos(s.t);
  const bob = -Math.abs(Math.sin(t * 6)) * 18 * walk + Math.sin(s.t * 1.8) * 3;
  const a = (arms && arms(s.t)) || { l: 4 + Math.sin(s.t * 1.4 + x) * 3, r: -4 - Math.sin(s.t * 1.4 + x) * 3 };
  const cy = -349;
  s.group({ x, y: feet + bob * k, scale: k, at, out, enter }, () => s.group({ x: 0, y: 0, rotate: rot + Math.sin(t * 6) * 3 * walk + Math.sin(s.t * 1.2 + x) * 1.2, at, out }, () => {
    img(s, G.body, 0, cy, o);
    s.group({ x: 57.2, y: cy - 245, rotate: a.r, ...o }, () => img(s, G.ra, 38.2, 138, o));
    s.group({ x: -84.8, y: cy - 245, rotate: a.l, ...o }, () => img(s, G.la, -37.2, 138, o));
    s.group({ x: -12.5, y: cy - 315, rotate: Math.sin(s.t * 1.7 + x) * 3, at, out }, () => {
      for (const [nm, from, to] of heads) img(s, G[nm], 0, -77, { at: from, out: to, exit: 'none' });
    });
  }));
}
// girl strapped in the seat row, spinning through the air (pivot = middle of the seats)
function falling(s, { x, y, k = 0.6, spin = 0, heads = [['scared', -1, 999]], at = -1, out }) {
  s.group({ x, y, scale: k, rotate: spin, at, out }, () => {
    img(s, P.props.seats, 0, -40, { at, out, w: 760, h: 522 });
    girl(s, { x: 0, feet: 470, k: 1, heads, at, out, arms: (t) => ({ l: 120 + Math.sin(t * 9) * 20, r: -120 - Math.sin(t * 8) * 20 }) });
  });
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity, bob = 0, rock = 0, flip = false }) {
  const p = P.props[name];
  return s.image(p.src, { x, y: y - Math.abs(Math.sin(twos(s.t) * 6 + x)) * bob, w: p.w * h / p.h * (flip ? -1 : 1), h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate: rotate + Math.sin(s.t * 1.6 + x) * (1 + rock), opacity });
}
const person = (s, n, x, o = {}) => { const h = o.h ?? 600; piece(s, n, { x, y: (o.feet ?? FEET) - h / 2, h, enter: 'none', ...o }); };
function ground(s, y0, { at = -1, out, color = ['#3E5A2C', '#22351A'] } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: { x: 540, y: (y0 + 2100) / 2, w: 1600, h: 2100 - y0 } }, (ctx) => {
    const g = ctx.createLinearGradient(0, y0, 0, 2100); g.addColorStop(0, color[0]); g.addColorStop(1, color[1]);
    ctx.fillStyle = g; ctx.fillRect(-300, y0, 1680, 2100 - y0);
  });
}
const leavesFront = (s, o = {}) => strip(s, P.props.leaves, { y: 2080, w: 1900, sway: 40, bob: 6, bobSpeed: 0.9, ...o });
const leavesBack = (s, o = {}) => strip(s, P.props.leaves, { y: 1700, w: 1700, sway: 25, phase: 2, ...o });
const river = (s, o = {}) => loopStrip(s, P.props.river, { y: 1940, w: 1900, speed: 90, bob: 5, ...o });
// streaks rushing upward = falling fast
function speedLines(s, { at = -1, out, count = 34, speed = 2600 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const x = s.rand(i) * s.full.w, len = 120 + 220 * s.rand(i + 5), y = s.full.h + 300 - ((s.t * speed * (0.6 + 0.6 * s.rand(i + 9)) + s.rand(i + 3) * 2600) % 2600);
      ctx.lineWidth = 2 + 4 * s.rand(i + 7); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + len); ctx.stroke();
    }
    ctx.restore();
  });
}
function tint(s, color, { at = -1, out, dur = 0.4 } = {}) {
  s.draw({ at, out, enter: 'fade', dur, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = color; ctx.fillRect(0, 0, s.full.w, s.full.h); });
}
function bolt(s, at, x0) {
  s.draw({ at, out: s.time(at) + 0.35, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.strokeStyle = '#FFFBEA'; ctx.lineWidth = 12; ctx.shadowColor = '#BFE3FF'; ctx.shadowBlur = 40; ctx.lineJoin = 'miter';
    ctx.beginPath(); let x = x0, y = 0; ctx.moveTo(x, y);
    for (let i = 0; i < 7; i++) { x += (s.rand(i + x0) - 0.5) * 220; y += 150; ctx.lineTo(x, y); }
    ctx.stroke(); ctx.restore();
  });
}
function fireflies(s, { at = -1, out, count = 26 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const x = s.rand(i) * s.full.w + Math.sin(s.t * 0.7 + i) * 60, y = 700 + s.rand(i + 9) * 1000 + Math.cos(s.t * 0.9 + i * 2) * 40, a = 0.4 + 0.6 * Math.max(0, Math.sin(s.t * 2.5 + i * 1.7));
      const g = ctx.createRadialGradient(x, y, 0, x, y, 18); g.addColorStop(0, `rgba(230,255,140,${a})`); g.addColorStop(1, 'rgba(230,255,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  });
}
const LABELS = [['PERU', 640, 1280, 52], ['BRAZIL', 930, 720, 34], ['ECUADOR', 300, 560, 30]];
const SEAS = [['Pacific Ocean', 230, 1500]];
// the brown river through the canopy picture (bg-canopy coordinates)
const CANOPY_RIVER = [{ x: 787, y: 373 }, { x: 661, y: 626 }, { x: 506, y: 780 }, { x: 548, y: 977 }, { x: 633, y: 1188 }, { x: 675, y: 1399 }, { x: 605, y: 1610 }, { x: 562, y: 1900 }];

export default {
  hook(s) {
    const st = s.time('#seat'), ld = s.time('#lands'), al = s.time('#alive');
    skyLayer(s, 'assets/bg-storm.png', { out: ld, zoom0: 1.05, zoom1: 1.25, dur: 6 });
    rain(s, { at: 0, out: ld });
    speedLines(s, { out: ld });
    cam(s, [[0, 540, 760, 2.2, 0], [0.15, 540, 1000, 1.05, 0.6], ['#seat', 540, 1000, 1.2, 0.4], ['#lands', 540, 1300, 1.1, 0.01], ['#alive', 540, 1150, 1.45, 0.5]]);
    falling(s, { x: 540 + Math.sin(s.t * 1.3) * 60, y: 1050 + Math.sin(s.t * 2) * 30, k: 0.62, spin: Math.sin(s.t * 1.6) * 28, out: ld });
    titleCard(s, 'SHE FELL 3 KM', 'AND LIVED', 'A TRUE STORY', { y: 560, at: 0.75, out: st });
    s.short.jolt(0.75); s.short.flash(0.75, { color: '#FFF6D8', alpha: 0.5 }); sfx(s, 'paper_slap', 0.75, 0.55); sfx(s, 'whoosh_fast', 0.1, 0.5);
    counter(s, { from: 3000, to: 0, suf: ' M', comma: true, x: 540, y: 560, at: st, out: ld, dur: 1.4, size: 130 });
    // landing in the jungle
    skyLayer(s, 'assets/bg-jungle.png', { at: ld, zoom0: 1.2, zoom1: 1.3, dur: 3 });
    leavesBack(s, { at: ld });
    ground(s, 1690, { at: ld });
    girl(s, { x: 540, at: ld, heads: [['scared', -1, al], ['hurt', al, 999]], arms: (t) => ({ l: t < al ? 60 : 8, r: t < al ? -60 : -8 }) });
    leavesFront(s, { at: ld });
    s.short.jolt(ld); s.short.flash(al, { color: '#FFFFFF', alpha: 0.6 });
    stamp(s, 'ALIVE', { x: 540, y: 600, at: al, size: 170, color: RED });
    sfx(s, 'storm', 0, 0.35); sfx(s, 'wind', 0.2, 0.45); sfx(s, 'woodcrack', '#lands', 0.5); sfx(s, 'heartbeat', '#alive', 0.6);
    vignette(s, { alpha: 0.5 }); subs(s); pageFrame(s);
  },

  flight(s) {
    const stm = s.time('#storm'), lt = s.time('#lightning'), en = s.time('#end'), br = s.time('#breaks');
    const L = mp('lima'), PU = mp('pucallpa'), C = mp('crash');
    cam(s, [[0, 560, 1050, 1.0, 0], [0.4, 520, 1080, 1.25, 1.4], [2.2, C.x, C.y + 60, 1.7, 0.8], ['#storm', 540, 960, 1.05, 0.01], ['#lightning', 540, 900, 1.25, 0.2], ['#end', 540, 1250, 1.15, 0.01], ['#breaks', 540, 960, 1.1, 0.01]]);
    slapIn(s, { at: 0, out: stm }, () => printedMap(s, { at: 0, out: stm, labels: LABELS, seas: SEAS }));
    stamp(s, '24 DEC 1971', { x: 540, y: 1560, at: 0.3, out: stm, size: 110 });
    glowPin(s, L.x, L.y, 0.4, { label: 'Lima', labelDx: -170, color: RED });
    glowRoute(s, [L, { x: 470, y: 1030 }, PU], { at: 0.8, dur: 2.4, color: RED });
    glowPin(s, PU.x, PU.y, 3.0, { label: 'Pucallpa', labelDx: 30, color: GOLD });
    { const f = s.clamp((s.t - 0.8) / 2.0, 0, 1), px = L.x + (C.x - L.x) * f, py = L.y + (C.y - L.y) * f - Math.sin(f * Math.PI) * 120;
      piece(s, 'plane', { x: px, y: py, h: 70, at: 0.8, out: stm, enter: 'none', rotate: -30 }); }
    // storm
    skyLayer(s, 'assets/bg-storm.png', { at: stm, zoom0: 1.1, zoom1: 1.25, dur: 6 });
    rain(s, { at: stm });
    const shake = s.t > lt ? Math.sin(s.t * 40) * 10 : Math.sin(s.t * 18) * 4;
    piece(s, 'plane', { x: 1300 - (s.t - stm) * 230, y: 1000 + shake, h: 300, at: stm, out: en, enter: 'none', rotate: Math.sin(s.t * 3) * 4 });
    bolt(s, '#lightning', 620); bolt(s, lt + 0.5, 300);
    s.short.flash(lt, { color: '#FFFFFF', alpha: 0.8 }); s.short.jolt(lt);
    // inside: mother beside her
    s.draw({ at: en, out: br, camera: false, overlap: true, box: FULL(s) }, (ctx) => { const g = ctx.createLinearGradient(0, 0, 0, s.full.h); g.addColorStop(0, '#3A3F4A'); g.addColorStop(1, '#1D2028'); ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h); });
    s.group({ x: Math.sin(s.t * 30) * 6, y: 0, at: en, out: br }, () => {
      img(s, P.props.seats, 540, 1350, { at: en, out: br, w: 1150, h: 790 });
      person(s, 'mother', 330, { at: en, out: br, h: 900, feet: 2050 });
      girl(s, { x: 720, feet: 2150, k: 0.95, at: en, out: br, heads: [['glasses', -1, en + 1.2], ['scared', en + 1.2, 999]] });
      img(s, P.props.seats, 540, 1930, { at: en, out: br, w: 1350, h: 928 });
    });
    caption(s, '"This is the end."', { x: 260, y: 560, at: en + 0.2, out: br, size: 54 });
    // the plane breaks apart
    tint(s, '#22262E', { at: br, dur: 0.01 });
    rain(s, { at: br });
    const d = s.t - br;
    piece(s, 'plane', { x: 540 + d * 60, y: 980 + d * d * 300, h: 300, at: br, enter: 'none', rotate: 18 + d * 40 });
    piece(s, 'wing', { x: 600 - d * 420, y: 940 - d * 200 + d * d * 500, h: 220, at: br, enter: 'none', rotate: -d * 300 });
    s.short.flash(br, { color: '#FFFFFF', alpha: 0.9 }); s.short.jolt(br);
    sfx(s, 'paper_slap', 0, 0.4); sfx(s, 'whoosh_fast', 0.8, 0.35); sfx(s, 'pop', 3.0, 0.35); sfx(s, 'storm', '#storm', 0.5); sfx(s, 'thunder', '#lightning', 0.65);
    sfx(s, 'heartbeat', '#end', 0.5); sfx(s, 'woodcrack', '#breaks', 0.6); sfx(s, 'paper_rip', br + 0.1, 0.5); sfx(s, 'wind', br, 0.5);
    vignette(s, { alpha: 0.5 }); subs(s); pageFrame(s);
  },

  fall(s) {
    const tr = s.time('#trees'), bk = s.time('#black');
    skyLayer(s, 'assets/bg-storm.png', { out: tr, zoom0: 1.2, zoom1: 1.35, dur: 2 });
    skyLayer(s, 'assets/bg-canopy.png', { at: tr, zoom0: 1.0, zoom1: 1.9, dur: 2.6 });
    speedLines(s, { speed: 3200 });
    cam(s, [[0, 540, 960, 1.15, 0], ['#trees', 540, 960, 1.0, 0.01], ['#black', 540, 1000, 1.3, 0.8]]);
    const f = s.clamp((s.t - tr) / 2.4, 0, 1);
    falling(s, { x: 540 + Math.sin(s.t * 2) * 80, y: 900 + Math.sin(s.t * 3) * 40, k: 0.62 - 0.32 * f, spin: s.t * 140 });
    stamp(s, '3,000 M', { x: 540, y: 560, at: 0.2, out: tr, size: 120 });
    tint(s, '#000000', { at: bk, dur: 1.2 });
    s.short.jolt(tr);
    sfx(s, 'wind', 0, 0.6); sfx(s, 'whoosh_fast', '#trees', 0.5); sfx(s, 'heartbeat', '#black', 0.6);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  wake(s) {
    const hu = s.time('#hurt'), gl = s.time('#glasses'), nn = s.time('#ninety'), on = s.time('#only');
    skyLayer(s, 'assets/bg-jungle.png', { zoom0: 1.05, zoom1: 1.2, dur: 12 });
    rays(s, { x: 420, y: 200, alpha: 0.12, color: '220,255,200' });
    cam(s, [[0, 540, 1100, 1.5, 0], [0.4, 540, 1200, 1.05, 1.2], ['#hurt', 540, 1050, 1.3, 0.4], ['#glasses', 540, 1250, 1.05, 0.4], ['#ninety', 540, 1100, 1.0, 0.5], ['#only', 540, 1000, 1.5, 0.8]]);
    leavesBack(s);
    ground(s, 1690);
    girl(s, { x: 540, heads: [['hurt', -1, 999]] });
    piece(s, 'seats', { x: 880, y: 1640, h: 200, at: -1, enter: 'none', rotate: -14 });
    leavesFront(s);
    tint(s, 'rgba(0,0,0,1)', { at: -1, out: 0.6 });
    stamp(s, 'BROKEN COLLARBONE', { x: 540, y: 650, at: hu, out: gl, size: 60, color: RED });
    stamp(s, 'DEEP CUT', { x: 540, y: 780, at: hu + 1.1, out: gl, size: 60, color: RED });
    stamp(s, 'ONE EYE SHUT', { x: 540, y: 910, at: hu + 2.2, out: gl, size: 60, color: RED });
    piece(s, 'specs', { x: 260, y: 1500, h: 90, at: gl, out: nn, rotate: -20 });
    piece(s, 'sandal', { x: 840, y: 1510, h: 110, at: gl + 0.8, out: nn, rotate: 12 });
    caption(s, 'no glasses · one sandal', { x: 230, y: 560, at: gl, out: nn, size: 48 });
    counter(s, { from: 0, to: 92, suf: ' ON BOARD', x: 540, y: 560, at: nn, out: on, dur: 1.3, size: 110 });
    tint(s, 'rgba(40,0,0,0.35)', { at: on, dur: 0.6 });
    stamp(s, 'ONLY SURVIVOR', { x: 540, y: 560, at: on, size: 100, color: RED });
    sfx(s, 'wind', 0, 0.3); sfx(s, 'paper_slap', '#hurt', 0.45); sfx(s, 'paper_slap', hu + 1.1, 0.4); sfx(s, 'paper_slap', hu + 2.2, 0.4);
    sfx(s, 'pop', '#glasses', 0.4); sfx(s, 'pop', gl + 0.8, 0.4); sfx(s, 'whoosh_fast', '#ninety', 0.35); sfx(s, 'heartbeat', '#only', 0.6);
    vignette(s, { alpha: 0.5 }); subs(s); pageFrame(s);
  },

  water(s) {
    const ru = s.time('#rule'), fo = s.time('#follow'), rv = s.time('#rivers'), pe = s.time('#people');
    // memory: her father, in warm sepia
    skyLayer(s, 'assets/bg-jungle.png', { out: rv, zoom0: 1.1, zoom1: 1.2 });
    tint(s, 'rgba(150,105,40,0.35)', { out: rv, dur: 0.01 });
    rays(s, { x: 700, y: 300, alpha: 0.2, out: rv });
    cam(s, [[0, 540, 1200, 1.0, 0], [0.3, 640, 1050, 1.25, 0.8], ['#rule', 540, 1200, 1.1, 0.3], ['#follow', 540, 1200, 1.18, 0.3], ['#rivers', 600, 900, 1.0, 0.01], ['#people', 600, 1500, 1.35, 0.7]]);
    ground(s, 1690, { out: rv, color: ['#7A6A3C', '#4E4326'] });
    person(s, 'father', 730, { out: rv, h: 760 });
    girl(s, { x: 400, out: rv, k: 0.66, heads: [['glasses', -1, 999]] });
    caption(s, 'her father, a biologist', { x: 220, y: 560, at: 0.4, out: ru, size: 48 });
    stamp(s, 'FIND WATER', { x: 540, y: 560, at: ru, out: fo, size: 120, color: BLUE });
    stamp(s, 'FOLLOW IT DOWNSTREAM', { x: 540, y: 560, at: fo, out: rv, size: 80, color: BLUE });
    // the river through the canopy
    skyLayer(s, 'assets/bg-canopy.png', { at: rv, zoom0: 1.0, zoom1: 1.0, drift: 0 });
    glowRoute(s, CANOPY_RIVER, { at: rv, dur: 1.4, color: BLUE, width: 12, glow: 34 });
    piece(s, 'hut', { x: 640, y: 1560, h: 260, at: pe });
    glowPin(s, 600, 1700, pe + 0.2, { label: 'people', labelDx: 40, color: GOLD });
    sfx(s, 'sparkle', 0.3, 0.35); sfx(s, 'paper_slap', '#rule', 0.4); sfx(s, 'paper_slap', '#follow', 0.4); sfx(s, 'splash', '#rivers', 0.4); sfx(s, 'pop', '#people', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },

  walk(s) {
    const sw = s.time('#sweets'), wd = s.time('#wound'), vu = s.time('#vultures');
    skyLayer(s, 'assets/bg-jungle.png', { zoom0: 1.1, zoom1: 1.22, dur: 9 });
    cam(s, [[0, 540, 1200, 1.0, 0], [0.3, 540, 1250, 1.12, 0.6], ['#sweets', 400, 1250, 1.35, 0.4], ['#wound', 540, 1150, 1.25, 0.3], ['#vultures', 540, 900, 1.0, 0.6]]);
    loopStrip(s, P.props.leaves, { y: 1560, w: 1700, speed: 60, opacity: 0.9 });
    girl(s, { x: 520, walk: 1, heads: [['hurt', -1, 999]], arms: (t) => ({ l: 10 + Math.sin(t * 6) * 14, r: -10 + Math.sin(t * 6) * 14 }) });
    river(s);
    counter(s, { from: 1, to: 9, pre: 'DAY ', x: 540, y: 560, at: 0.2, out: sw, dur: 2.0, size: 120 });
    piece(s, 'sweets', { x: 330, y: 1240, h: 170, at: sw, out: wd, bob: 8 });
    caption(s, 'her only food', { x: 300, y: 560, at: sw, out: wd, size: 50 });
    tint(s, `rgba(120,0,0,${0.15 + 0.12 * Math.sin(s.t * 6)})`, { at: wd, out: vu, dur: 0.3 });
    stamp(s, 'INFECTED', { x: 540, y: 560, at: wd, out: vu, size: 130, color: RED });
    for (let i = 0; i < 3; i++) {
      const a = (s.t - vu) * (0.9 + 0.2 * i) + i * 2.1;
      piece(s, 'vulture', { x: 540 + Math.cos(a) * (260 + i * 60), y: 640 + i * 90 + Math.sin(a) * 70, h: 150 - i * 25, at: vu + i * 0.2, rotate: Math.sin(a) * 12, flip: Math.sin(a) > 0 });
    }
    sfx(s, 'splash', 0.1, 0.3); sfx(s, 'steps', 0.4, 0.3); sfx(s, 'pop', '#sweets', 0.4); sfx(s, 'heartbeat', '#wound', 0.5); sfx(s, 'whoosh_fast', '#vultures', 0.35);
    vignette(s, { alpha: 0.5 }); subs(s); pageFrame(s);
  },

  hut(s) {
    const hu = s.time('#hut'), pt = s.time('#petrol'), wt = s.time('#waits'), vo = s.time('#voices'), fd = s.time('#found');
    skyLayer(s, 'assets/bg-jungle.png', { out: wt, zoom0: 1.12, zoom1: 1.2 });
    cam(s, [[0, 540, 1300, 1.0, 0], [0.2, 700, 1650, 1.3, 0.6], ['#hut', 640, 1250, 1.1, 0.4], ['#petrol', 420, 1300, 1.35, 0.4], ['#waits', 540, 1250, 1.05, 0.01], ['#voices', 700, 1250, 1.15, 0.4], ['#found', 540, 1200, 1.3, 0.4]]);
    ground(s, 1690, { out: wt });
    piece(s, 'hut', { x: 760, y: 1480, h: 470, at: hu, out: wt });
    girl(s, { x: 360, out: wt, heads: [['hurt', -1, 999]], arms: (t) => (t > pt ? { l: 40, r: -70 } : null) });
    piece(s, 'petrol', { x: 470, y: 1300, h: 180, at: pt, out: wt, rotate: s.t > pt + 0.3 ? 60 : 0 });
    river(s, { out: wt });
    piece(s, 'boat', { x: 700 + Math.sin(s.t) * 10, y: 1840, h: 140, at: 0.05, out: wt, enter: 'none', rock: 2 });
    stamp(s, 'DAY 9', { x: 540, y: 560, at: 0.1, out: pt, size: 130 });
    caption(s, 'petrol on the wound', { x: 250, y: 560, at: pt, out: wt, size: 48 });
    // night, waiting — then voices
    skyLayer(s, 'assets/bg-night.png', { at: wt, zoom0: 1.1, zoom1: 1.18 });
    fireflies(s, { at: wt });
    ground(s, 1690, { at: wt, color: ['#1E2A1A', '#0E140C'] });
    piece(s, 'hut', { x: 760, y: 1480, h: 470, at: wt, enter: 'none' });
    person(s, 'paddler', 900 - s.clamp((s.t - vo) / 0.8, 0, 1) * 120, { at: vo, h: 640 });
    piece(s, 'waver', { x: 680, y: 1360, h: 200, at: vo + 0.4 });
    person(s, 'kneeler', 640, { at: fd, h: 440, enter: 'pop' });
    girl(s, { x: 330, at: wt, heads: [['hurt', -1, fd + 0.4], ['relief', fd + 0.4, 999]] });
    rays(s, { x: 600, y: 600, at: fd, alpha: 0.18, color: '255,240,190' });
    stamp(s, 'FOUND', { x: 540, y: 560, at: fd, size: 160, color: GOLD });
    s.short.flash(fd, { color: '#FFF6D8', alpha: 0.6 });
    sfx(s, 'pop', '#hut', 0.4); sfx(s, 'splash', '#petrol', 0.4); sfx(s, 'wind', '#waits', 0.3); sfx(s, 'steps', '#voices', 0.5); sfx(s, 'cheer', '#found', 0.35); sfx(s, 'sparkle', fd + 0.2, 0.4);
    vignette(s, { alpha: 0.55 }); subs(s); pageFrame(s);
  },

  twist(s) {
    const bk = s.time('#back'), bi = s.time('#bio'), stn = s.time('#station'), pr = s.time('#protects');
    const PG = mp('panguana');
    skyLayer(s, 'assets/bg-jungle.png', { out: bk, zoom0: 1.15, zoom1: 1.25 });
    tint(s, 'rgba(245,233,196,0.4)', { out: bk, dur: 0.01 });
    cam(s, [[0, 540, 1100, 1.0, 0], ['#back', PG.x, PG.y, 1.2, 0.01], [bk + 0.3, PG.x, PG.y - 40, 2.2, 1.4], ['#bio', 540, 1250, 1.1, 0.01], ['#station', 540, 1000, 1.0, 0.01], ['#protects', 540, 1150, 1.2, 1.2]]);
    titleCard(s, 'THE PART', 'NOBODY KNOWS', 'AFTER THE CRASH', { y: 620, at: 0, out: bk });
    printedMap(s, { at: bk, out: bi, labels: LABELS, seas: SEAS });
    glowPin(s, PG.x, PG.y, bk + 0.4, { label: 'Panguana', labelDx: 30, color: GOLD });
    caption(s, 'back to the jungle', { x: 280, y: 560, at: bk + 0.2, out: bi, size: 48 });
    // the biologist
    skyLayer(s, 'assets/bg-jungle.png', { at: bi, out: stn, zoom0: 1.1, zoom1: 1.2 });
    rays(s, { x: 400, y: 300, at: bi, out: stn, alpha: 0.16, color: '220,255,200' });
    ground(s, 1690, { at: bi, out: stn });
    girl(s, { x: 420, at: bi, out: stn, heads: [['glasses', -1, 999]], arms: (t) => ({ l: 6, r: -100 + Math.sin(t * 3) * 10 }) });
    piece(s, 'toucan', { x: 830, y: 1150, h: 220, at: bi + 0.6, out: stn, rock: 3 });
    stamp(s, 'BIOLOGIST', { x: 540, y: 560, at: bi + 0.2, out: stn, size: 120, color: RED });
    leavesFront(s, { at: bi, out: stn });
    // the station over the canopy
    skyLayer(s, 'assets/bg-canopy.png', { at: stn, zoom0: 1.0, zoom1: 1.2, dur: 5 });
    rays(s, { x: 540, y: 200, at: stn, alpha: 0.2 });
    piece(s, 'hut', { x: 300, y: 1100, h: 220, at: stn + 0.2 });
    piece(s, 'toucan', { x: 760 + Math.sin(s.t * 1.5) * 40, y: 1350, h: 200, at: pr, rock: 3 });
    stamp(s, 'PANGUANA', { x: 540, y: 560, at: stn, out: pr, size: 130 });
    caption(s, 'protecting the rainforest', { x: 200, y: 560, at: pr, size: 50 });
    sfx(s, 'heartbeat', 0, 0.35); sfx(s, 'paper_slap', '#back', 0.4); sfx(s, 'pop', bk + 0.4, 0.4); sfx(s, 'paper_slap', bi + 0.2, 0.4); sfx(s, 'pop', bi + 0.6, 0.4);
    sfx(s, 'whoosh_fast', '#station', 0.4); sfx(s, 'sparkle', '#protects', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },

  end(s) {
    const gv = s.time('#gave');
    skyLayer(s, 'assets/bg-jungle.png', { zoom0: 1.15, zoom1: 1.3, dur: 6 });
    rays(s, { x: 540, y: 400, alpha: 0.18, color: '255,240,190' });
    cam(s, [[0, 540, 1300, 1.25, 0], ['#gave', 540, 1150, 1.0, 1.2]]);
    leavesBack(s);
    ground(s, 1690);
    girl(s, { x: 540, heads: [['relief', -1, 999]], arms: (t) => ({ l: 8, r: -8 }) });
    piece(s, 'toucan', { x: 860, y: 1250, h: 200, at: 0.3, rock: 3 });
    leavesFront(s);
    titleCard(s, 'SHE GAVE HER LIFE', 'BACK TO IT', 'JULIANE KOEPCKE · 1971', { y: 600, at: gv });
    sfx(s, 'wind', 0, 0.25); sfx(s, 'sparkle', '#gave', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },
};
