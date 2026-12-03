// Shackleton — Paper History (79 s). v3 look: parallax layers, living skies, glowing maps.
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, sfx, pageFrame, caption, titleCard, stamp, counter, overlay, rain, cam, printedMap, mp, subs } from './poster.js';
import { skyLayer, stars, aurora, rays, strip, snow, glowRoute, glowPin, slapIn, vignette } from './fx.js';

const ICE = 1700; // where feet stand on the ice strip

// ---------- Shackleton rig (pins read off the sheet; body centre = feet - 305) ----------
// heads: [[name, from, to]] ('determined' | 'frozen' | 'tired' | 'joy'); arms(t) -> { lu, lf, ru, rf } degrees
function shack(s, { x, feet = ICE, size = 640, heads = [['determined', -1, 999]], arms = () => ({}), at = -1, out, enter = 'none', walk = 0, hop = 0 }) {
  const S = P.sh, k = size / 920, t = twos(s.t), o = { at, out };
  const a = { lu: 0, lf: 0, ru: 0, rf: 0, ...arms(s.t) };
  const dy = -Math.abs(Math.sin(t * 7)) * (12 * walk + 22 * hop);
  s.group({ x, y: feet + dy, scale: k, rotate: Math.sin(s.t * 2.2 + x) * 2 + Math.sin(t * 7) * 2 * walk, at, out, enter }, () => {
    const cy = -305;
    s.group({ x: -133, y: cy - 188, rotate: a.lu, ...o }, () => {
      s.group({ x: -48, y: 144, rotate: a.lf, ...o }, () => img(s, S.lf, -0.5, 98.5, o));
      img(s, S.lu, -32.5, 63.5, o);
    });
    img(s, S.body, 0, cy, o);
    s.group({ x: 117, y: cy - 189, rotate: a.ru, ...o }, () => {
      s.group({ x: 51, y: 144, rotate: a.rf, ...o }, () => img(s, S.rf, 22.5, 103, o));
      img(s, S.ru, 38, 63.5, o);
    });
    s.group({ x: -11, y: cy - 291, rotate: Math.sin(s.t * 1.7 + x) * 3, ...o }, () => {
      for (const [nm, from, to] of heads) img(s, S[nm], 0, -140, { at: from, out: to, exit: 'none' });
    });
  });
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity, bob = 0, rock = 0 }) {
  const p = P.props[name];
  return s.image(p.src, { x, y: y - Math.abs(Math.sin(twos(s.t) * 6 + x)) * bob, w: p.w * h / p.h, h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate: rotate + Math.sin(s.t * 1.6 + x) * (1.5 + rock), opacity });
}
const crewLine = (s, { at = -1, out, xs = [130, 300, 790, 950], hop = 0, feet = ICE, h = 380 } = {}) =>
  ['c1', 'c2', 'c3', 'c4'].forEach((n, i) => piece(s, n, { x: xs[i], y: feet - h / 2, h, at, out, enter: 'none', bob: hop * 18 }));
// point along a polyline at fraction q (0..1)
function along(pts, q) {
  const seg = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); tot += l; }
  let left = tot * q; for (let i = 1; i < pts.length; i++) { if (left <= seg[i - 1]) { const f = left / seg[i - 1]; return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f }; } left -= seg[i - 1]; }
  return pts[pts.length - 1];
}
// the polar base: far sky (fixed), then the camera, then mountains + ice in front
function polar(s, { at = -1, out, night = true, mountains = true, iceY = 1920, peaksY = 1330 } = {}) {
  skyLayer(s, 'assets/bg-sky.png', { at, out });
  if (night) { stars(s, { at, out }); aurora(s, { at, out, y: 380, alpha: 0.16 }); }
}
function front(s, { at = -1, out, peaksY = 1330, iceY = 1930, mountains = true } = {}) {
  if (mountains) { strip(s, P.props.peaks, { y: peaksY, w: 1700, at, out, sway: 40, phase: 1 }); snowfield(s, peaksY - 30, { at, out }); }
  strip(s, P.props.ice, { y: iceY, w: 1600, at, out, sway: 70, phase: 2 });
}
function snowfield(s, y0 = 1300, { at = -1, out, sea = false } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: { x: 540, y: (y0 + 2000) / 2, w: 1400, h: 2000 - y0 } }, (ctx) => {
    const g = ctx.createLinearGradient(0, y0, 0, 2000);
    if (sea) { g.addColorStop(0, '#1E4160'); g.addColorStop(1, '#0E2236'); } else { g.addColorStop(0, '#CFE0EC'); g.addColorStop(1, '#F3F7FA'); }
    ctx.fillStyle = g; ctx.fillRect(-200, y0, 1480, 2000 - y0);
    ctx.strokeStyle = sea ? 'rgba(160,200,230,0.35)' : 'rgba(120,150,180,0.25)'; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const y = y0 + 40 + i * 70, o = Math.sin(s.t * (sea ? 1.4 : 0.3) + i) * 30; ctx.beginPath(); ctx.moveTo(-100 + o, y); ctx.quadraticCurveTo(540, y - 18, 1180 + o, y); ctx.stroke(); }
  });
}
const LABELS = [['ANTARCTICA', 850, 1800, 34]];
const SEAS = [['Weddell Sea', 720, 1150], ['Southern Ocean', 520, 420]];
const PTS = (names) => names.map(mp);

export default {
  hook(s) {
    const nr = s.time('#noradio'), pr = s.time('#promise');
    polar(s);
    cam(s, [[0, 540, 1250, 1.05, 0], ['stranded', 540, 1300, 1.15, 0.4], ['#noradio', 540, 1200, 1.08, 0.4], ['#promise', 560, 1260, 1.45, 0.6]]);
    front(s);
    piece(s, 'peng1', { x: 140, y: 1640, h: 220, at: -1, enter: 'none' }); piece(s, 'peng2', { x: 960, y: 1650, h: 200, at: -1, enter: 'none' });
    crewLine(s, { xs: [250, 380, 720, 850], h: 340 });
    shack(s, { x: 545, size: 620, heads: [['frozen', -1, pr], ['determined', pr, 999]] });
    snow(s, { count: 90, wind: 160 });
    titleCard(s, '28 MEN', 'ONE PROMISE', 'A TRUE STORY · ANTARCTICA 1915', { y: 610, at: -1, out: nr });
    stamp(s, 'NO RADIO', { x: 540, y: 660, at: nr, out: 'rescue', size: 120 });
    stamp(s, 'NO RESCUE', { x: 540, y: 660, at: 'rescue', out: pr, size: 120, color: RED });
    rays(s, { x: 545, y: 1000, at: pr, alpha: 0.12 });
    sfx(s, 'blizzard', 0, 0.4); sfx(s, 'paper_slap', '#noradio', 0.45); sfx(s, 'heartbeat', '#promise', 0.55);
    vignette(s); subs(s); pageFrame(s);
  },

  ship(s) {
    const G = mp('grytviken'), T = mp('trapped'), ic = s.time('#ice');
    cam(s, [[0, 540, 960, 1.0, 0], ['#map', 620, 700, 1.12, 0.4], ['#plan', 640, 960, 1.0, 0.6], ['#ice', 540, 1250, 1.1, 0.01], ['#fist', 540, 1300, 1.3, 0.25]]);
    slapIn(s, { at: 0, out: ic }, () => printedMap(s, { at: 0, out: ic, labels: LABELS, seas: SEAS }));
    stamp(s, '1914', { x: 300, y: 660, at: 0.2, out: '#plan', size: 120 });
    glowPin(s, G.x, G.y + 6, '#map', { label: 'South Georgia', labelDx: -260 });
    const route = PTS(['grytviken', 'trapped']), rp = s.clamp((s.t - s.time('#plan')) / 2.2, 0, 1), sp = along(route, s.ease.inOut(rp));
    glowRoute(s, route, { at: '#plan', dur: 2.2, color: '#2F7FD8' });
    piece(s, 'ship', { x: sp.x, y: sp.y - 40, h: 110, at: '#plan', out: ic, enter: 'pop' });
    // in the ice
    skyLayer(s, 'assets/bg-sky.png', { at: ic, zoom0: 1.1, zoom1: 1.2 });
    const close = s.clamp((s.t - ic) / 1.6, 0, 1);
    strip(s, P.props.peaks, { y: 1330, w: 1700, at: ic, sway: 40 });
    snowfield(s, 1300, { at: ic, sea: true });
    piece(s, 'ship', { x: 540, y: 1440, h: 520, at: ic, enter: 'none', rock: 1 });
    strip(s, P.props.ice, { y: 2150 - 380 * s.ease.out(close), w: 1700, at: ic, x: 540 - 120 * (1 - close) });
    strip(s, P.props.ice, { y: 2200 - 330 * s.ease.out(close), w: 1500, at: ic, x: 720 + 240 * (1 - close), phase: 3, rotate: 180 * 0 });
    snow(s, { at: ic, count: 70 });
    s.short.jolt('#fist');
    sfx(s, 'paper_slap', 0, 0.4); sfx(s, 'pop', '#map', 0.4); sfx(s, 'whoosh_fast', '#plan', 0.4); sfx(s, 'creak', '#ice', 0.5); sfx(s, 'ice_crack', '#fist', 0.6);
    vignette(s); subs(s); pageFrame(s);
  },

  crush(s) {
    const sq = s.time('#squeeze'), ck = s.time('#crack'), sk = s.time('#sink');
    polar(s);
    cam(s, [[0, 540, 1250, 1.1, 0], ['#squeeze', 540, 1300, 1.25, 0.3], ['#crack', 540, 1320, 1.4, 0.15], ['#sink', 540, 1250, 1.05, 0.5]]);
    strip(s, P.props.peaks, { y: 1330, w: 1700, sway: 40 });
    snowfield(s, 1300);
    const shake = s.t > sq && s.t < sk ? Math.sin(s.t * 60) * 6 * s.clamp((s.t - sq) / 1, 0, 1) : 0;
    const tilt = s.clamp((s.t - sq) / 1.5, 0, 1) * 9;
    piece(s, 'ship', { x: 540 + shake, y: 1450, h: 520, at: -1, out: sk, enter: 'none', rotate: tilt });
    const down = s.clamp((s.t - sk) / 1.6, 0, 1);
    piece(s, 'wreck', { x: 540, y: 1470 + 380 * s.ease.in(down), h: 470, at: sk, enter: 'none', rotate: -4 - 8 * down, opacity: 1 - 0.3 * down });
    strip(s, P.props.ice, { y: 1870, w: 1700, x: 540 - shake * 2 });
    strip(s, P.props.ice, { y: 1930, w: 1500, x: 760 + shake * 2, phase: 3 });
    stamp(s, '10 MONTHS', { x: 540, y: 660, at: 0.1, out: sq, size: 120 });
    s.short.flash(ck, { color: '#FFFFFF', alpha: 0.5 }); s.short.jolt(ck);
    snow(s, { count: 80 });
    sfx(s, 'creak', '#squeeze', 0.6); sfx(s, 'woodcrack', '#crack', 0.7); sfx(s, 'ice_crack', '#sink', 0.5);
    vignette(s); subs(s); pageFrame(s);
  },

  floe(s) {
    const br = s.time('#breaks'), il = s.time('#island');
    polar(s, { out: il });
    cam(s, [[0, 540, 1300, 1.1, 0], ['#breaks', 540, 1350, 1.2, 0.3], ['#island', 540, 820, 1.08, 0.01]]);
    strip(s, P.props.peaks, { y: 1330, w: 1700, sway: 40, out: il });
    // sea behind the floe
    snowfield(s, 1300, { out: il, sea: true });
    const bobF = s.t > br ? 1 : 0.2;
    strip(s, P.props.ice, { y: 1880, w: 1500, bob: 14 * bobF, bobSpeed: 1.4, out: il });
    [[230, 0], [540, 0.15], [850, 0.3]].forEach(([x, d]) => piece(s, 'boat', { x, y: 1590, h: 170, at: d, out: il, enter: 'drop', rock: bobF * 2 }));
    crewLine(s, { xs: [150, 380, 700, 930], h: 300, feet: 1700, out: il });
    snow(s, { count: 70, out: il });
    // the escape on the map
    printedMap(s, { at: il, labels: LABELS, seas: SEAS });
    glowRoute(s, PTS(['sink', 'floe', 'elephant']), { at: il, dur: 1.0, color: '#2F7FD8' });
    glowPin(s, mp('elephant').x, mp('elephant').y, il + 0.6, { label: 'Elephant Island' });
    sfx(s, 'ice_crack', '#breaks', 0.5); sfx(s, 'oars', s.time('#breaks') + 0.5, 0.5); sfx(s, 'pop', '#island', 0.4);
    vignette(s); subs(s); pageFrame(s);
  },

  caird(s) {
    const fv = s.time('#five'), bt = s.time('#boat'), st = s.time('#storm'), wv = s.time('#waves');
    skyLayer(s, 'assets/bg-island.png', { at: -1, out: bt });
    skyLayer(s, 'assets/bg-storm.png', { at: st, zoom0: 1.12, zoom1: 1.25 });
    const E = mp('elephant'), H = mp('haakon');
    cam(s, [[0, 540, 1300, 1.08, 0], ['#five', 540, 1350, 1.2, 0.3], ['#boat', 560, 800, 1.05, 0.01], ['eight', 560, 760, 1.12, 0.6], ['#storm', 540, 1300, 1.1, 0.01], ['#waves', 540, 1250, 1.25, 0.5]]);
    shack(s, { x: 540, feet: 1700, size: 600, out: bt, heads: [['determined', -1, 999]], arms: (t) => ({ ru: -120 * s.clamp((t - fv) / 0.3, 0, 1), rf: -20 }) });
    piece(s, 'c1', { x: 200, y: 1530, h: 340, at: fv, out: bt }); piece(s, 'c3', { x: 880, y: 1525, h: 350, at: fv + 0.15, out: bt });
    printedMap(s, { at: bt, out: st, labels: LABELS, seas: SEAS });
    const route = PTS(['elephant', 'haakon']), rq = s.clamp((s.t - bt) / 1.8, 0, 1), bp = along(route, s.ease.inOut(rq));
    glowRoute(s, route, { at: bt, dur: 1.8, color: RED });
    piece(s, 'boat', { x: bp.x, y: bp.y - 30, h: 80, at: bt, out: st, enter: 'pop' });
    counter(s, { from: 0, to: 800, x: 540, y: 660, at: s.time('eight'), out: st, dur: 1.0, size: 140 });
    caption(s, 'miles', { x: 700, y: 760, at: s.time('eight') + 0.4, out: st, size: 44 });
    // the storm: boat between two wave layers
    strip(s, P.props.waves, { y: 1560, w: 1700, at: st, bob: 40, bobSpeed: 1.6, sway: 80, phase: 0 });
    piece(s, 'boat', { x: 540, y: 1360 + Math.sin(s.t * 1.9) * 70, h: 300, at: st, enter: 'none', rotate: Math.sin(s.t * 1.9 + 0.8) * 14 });
    strip(s, P.props.waves, { y: 1900, w: 1800, at: st, bob: 55, bobSpeed: 1.3, sway: 120, phase: 2.2 });
    rain(s, { at: st });
    s.short.flash(st + 0.3, { color: '#E8F0FF', alpha: 0.45 }); s.short.flash(wv + 0.4, { color: '#E8F0FF', alpha: 0.6 });
    counter(s, { from: 1, to: 16, x: 540, y: 660, at: wv, dur: 1.0, size: 140 });
    caption(s, 'days', { x: 660, y: 760, at: wv + 0.4, size: 44 });
    sfx(s, 'wind', 0, 0.35); sfx(s, 'whoosh_fast', '#boat', 0.4); sfx(s, 'storm', '#storm', 0.6); sfx(s, 'thunder', wv + 0.4, 0.6); sfx(s, 'wavecrash', wv, 0.5);
    vignette(s); subs(s); pageFrame(s);
  },

  climb(s) {
    const cr = s.time('#cross'), hr = s.time('#hours'), wh = s.time('#whistle');
    skyLayer(s, 'assets/bg-georgia.png', { zoom0: 1.04, zoom1: 1.22, dur: 10 });
    rays(s, { x: 640, y: 560, alpha: 0.1 + (s.t > wh ? 0.12 : 0) });
    cam(s, [[0, 540, 1250, 1.1, 0], ['#wrong', 540, 1300, 1.2, 0.3], ['#cross', 500, 1350, 1.3, 0.5], ['#hours', 540, 1150, 1.05, 0.5], ['#whistle', 600, 1200, 1.25, 0.5]]);
    const wx = 260 + (s.t - cr) * 70;
    shack(s, { x: Math.max(260, wx) + 150, feet: 1720, size: 560, walk: s.t > cr ? 1 : 0, heads: [['frozen', -1, wh], ['joy', wh, 999]] });
    piece(s, 'c3', { x: Math.max(260, wx) - 60, y: 1560, h: 330, at: -1, enter: 'none', bob: s.t > cr ? 10 : 0 });
    piece(s, 'c2', { x: Math.max(260, wx) - 230, y: 1570, h: 310, at: -1, enter: 'none', bob: s.t > cr ? 10 : 0 });
    stamp(s, 'WRONG SIDE', { x: 540, y: 660, at: '#wrong', out: cr, size: 110, color: RED });
    stamp(s, 'NO MAP', { x: 540, y: 660, at: cr + 0.6, out: hr, size: 120 });
    counter(s, { from: 0, to: 36, x: 540, y: 660, at: hr, out: wh + 1.2, dur: 1.0, size: 140 });
    caption(s, 'hours without sleep', { x: 280, y: 790, at: hr + 0.4, out: wh, size: 40 });
    snow(s, { count: 60, wind: 220 });
    sfx(s, 'wind', 0, 0.4); sfx(s, 'steps', '#cross', 0.5); sfx(s, 'whistle', '#whistle', 0.6);
    vignette(s); subs(s); pageFrame(s);
  },

  wait(s) {
    const bs = s.time('#boss');
    skyLayer(s, 'assets/bg-island.png', { zoom0: 1.05, zoom1: 1.16 });
    cam(s, [[0, 540, 1300, 1.1, 0], ['#wild', 620, 1300, 1.3, 0.4], ['#boss', 560, 1250, 1.15, 0.4]]);
    crewLine(s, { xs: [130, 290, 790, 950], h: 380, hop: s.t > bs + 1.5 ? 0.6 : 0 });
    piece(s, 'c3', { x: 560, y: 1500, h: 420, at: -1, enter: 'none' });
    piece(s, 'peng1', { x: 380, y: 1640, h: 160, at: 0.3 });
    caption(s, 'Frank Wild', { x: 600, y: 760, at: '#wild', out: bs, size: 42 });
    caption(s, '"The Boss may come today."', { x: 140, y: 800, at: bs + 0.3, size: 42 });
    snow(s, { count: 60 });
    sfx(s, 'wind', 0, 0.4); sfx(s, 'pop', '#wild', 0.35);
    vignette(s); subs(s); pageFrame(s);
  },

  rescue(s) {
    const sl = s.time('#sail'), ct = s.time('#count'), sh = s.time('#shout'), rp = s.time('#reply'), nn = s.time('#none');
    skyLayer(s, 'assets/bg-island.png', { zoom0: 1.08, zoom1: 1.2 });
    rays(s, { x: 900, y: 700, at: sl, alpha: 0.12 });
    cam(s, [[0, 540, 1250, 1.05, 0], ['#count', 780, 1200, 1.4, 0.4], ['#shout', 760, 1200, 1.3, 0.3], ['#reply', 400, 1350, 1.2, 0.3], ['#none', 540, 1200, 1.0, 0.5]]);
    const tx = 1400 - 600 * s.ease.out(s.clamp((s.t - sl) / 2.2, 0, 1));
    s.group({ x: tx, y: 1300 + Math.sin(s.t * 1.5) * 10, at: sl, rotate: Math.sin(s.t * 1.5) * 2 }, () => {
      shack(s, { x: -110, feet: 30, size: 260, at: sl, heads: [['determined', -1, sh], ['joy', sh, 999]], arms: (t) => ({ ru: -140 + Math.sin(t * 6) * 20 * (t > ct ? 1 : 0), rf: -30 }) });
      piece(s, 'tug', { x: 0, y: 40, h: 260, at: sl, enter: 'none' });
    });
    crewLine(s, { xs: [110, 240, 370, 500], h: 330, hop: s.t > rp ? 1 : 0 });
    caption(s, '"Are you all well?"', { x: 420, y: 760, at: '#shout', out: rp, size: 44 });
    caption(s, '"All safe! All well!"', { x: 120, y: 760, at: '#reply', out: nn, size: 44 });
    stamp(s, 'NOT ONE MAN LOST', { x: 540, y: 680, at: nn, size: 100, color: RED });
    s.burst({ x: 540, y: 1000, at: nn, count: 50, colors: ['#FBF6EA', RED, '#2F7FD8'] });
    sfx(s, 'whistle', '#sail', 0.45); sfx(s, 'cheer', '#reply', 0.55); sfx(s, 'sparkle', '#none', 0.45);
    vignette(s); subs(s); pageFrame(s);
  },

  twist(s) {
    const fd = s.time('#found'), dp = s.time('#deep'), nm = s.time('#name'), yr = s.time('#years');
    const W = mp('wreck');
    cam(s, [[0, 540, 960, 1.0, 0], ['#found', W.x + 60, W.y, 1.2, 0.5], ['#deep', 540, 1150, 1.0, 0.01], ['#name', 380, 1250, 1.7, 0.6], ['#years', 540, 1150, 1.05, 0.5]]);
    printedMap(s, { at: 0, out: dp, labels: LABELS, seas: SEAS });
    titleCard(s, 'THE PART', 'NOBODY KNOWS', '2022', { y: 620, at: 0, out: fd });
    glowPin(s, W.x, W.y, '#found', { color: '#F2C14E', label: 'Endurance', labelDx: 40 });
    // the deep: dark water, a searchlight, the wreck standing upright
    s.draw({ at: dp, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, s.full.h); g.addColorStop(0, '#0B2238'); g.addColorStop(1, '#02070E');
      ctx.fillStyle = g; ctx.fillRect(0, 0, s.full.w, s.full.h);
      for (let i = 0; i < 90; i++) { ctx.fillStyle = `rgba(200,230,255,${0.15 + 0.2 * s.rand(i)})`; ctx.fillRect(s.rand(i + 1) * s.full.w, (s.rand(i + 2) * s.full.h - s.t * 30 * (0.5 + s.rand(i))) % s.full.h + (s.t * 30 > 0 ? 0 : 0), 3, 3); }
      ctx.fillStyle = '#1A140E'; ctx.fillRect(0, 1560, s.full.w, 400);
    });
    piece(s, 'ship', { x: 540, y: 1380, h: 520, at: dp, enter: 'fade', rock: -1.4 });
    s.draw({ at: dp, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const sx = 980 + Math.sin(s.t * 0.8) * 40, g = ctx.createRadialGradient(sx, 500, 10, sx, 500, 1100);
      g.addColorStop(0, 'rgba(255,240,200,0.45)'); g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx, 500); ctx.lineTo(80, 1500); ctx.lineTo(760, 1600); ctx.closePath(); ctx.fill(); ctx.restore();
    });
    s.draw({ at: nm, enter: 'fade', dur: 0.5, camera: false, overlap: true, box: { x: 330, y: 1480, w: 360, h: 80 } }, (ctx) => {
      ctx.save(); ctx.shadowColor = '#FFD978'; ctx.shadowBlur = 30 + 10 * Math.sin(s.t * 4); ctx.fillStyle = '#FFE7A3';
      ctx.font = '52px "Old Standard TT"'; ctx.textAlign = 'center'; ctx.fillText('ENDURANCE', 330, 1495); ctx.restore();
    });
    counter(s, { from: 0, to: 3008, x: 540, y: 660, at: dp + 0.2, out: yr, dur: 1.0, size: 130 });
    caption(s, 'metres down', { x: 380, y: 780, at: dp + 0.5, out: nm, size: 42 });
    counter(s, { from: 1915, to: 2022, x: 540, y: 660, at: yr, dur: 1.0, size: 130 });
    sfx(s, 'heartbeat', '#nobody', 0.45); sfx(s, 'pop', '#found', 0.4); sfx(s, 'whoosh_fast', '#deep', 0.45); sfx(s, 'sparkle', '#name', 0.5);
    vignette(s, { alpha: 0.6 }); subs(s); pageFrame(s);
  },

  end(s) {
    const pm = s.time('#promise2');
    polar(s);
    cam(s, [[0, 540, 1250, 1.2, 0], ['#promise2', 540, 1200, 1.0, 0.6]]);
    front(s);
    rays(s, { x: 540, y: 900, at: pm, alpha: 0.14 });
    crewLine(s, { xs: [150, 310, 770, 930], h: 360, hop: s.t > pm ? 1 : 0 });
    shack(s, { x: 540, size: 640, heads: [['tired', -1, pm], ['joy', pm, 999]], arms: (t) => ({ lu: t > pm ? 140 : 0, lf: t > pm ? 20 : 0, ru: t > pm ? -140 : 0, rf: t > pm ? -20 : 0 }), hop: s.t > pm ? 0.6 : 0 });
    titleCard(s, 'THE PROMISE', 'WAS KEPT', 'ALL 28 CAME HOME', { y: 620, at: pm });
    snow(s, { count: 50 });
    s.burst({ x: 540, y: 1000, at: pm, count: 40, colors: ['#FBF6EA', RED, '#7FE7FF'] });
    sfx(s, 'sparkle', '#promise2', 0.45); sfx(s, 'cheer', s.time('#promise2') + 0.2, 0.4);
    vignette(s); subs(s); pageFrame(s);
  },
};
