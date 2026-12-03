// The 33 Chilean miners — Paper History (63 s).
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, panel, sfx, pageFrame, caption, titleCard, stamp, counter, overlay, petals, cam, printedMap, mp, pin, subs } from './poster.js';

const FLOOR = 1650;
// the main miner: one body piece with swappable heads over its own ('worried' | 'tired' | 'hope' | 'joy')
function miner(s, { x, feet = FLOOR, size = 640, heads = [['worried', -1, 999]], at = -1, out, enter = 'none', hop = 0, opacity }) {
  const M = P.man, k = size / M.body.h, t = twos(s.t);
  const dy = -Math.abs(Math.sin(t * 6 + x)) * 18 * hop;
  s.group({ x, y: feet + dy, scale: k, rotate: Math.sin(s.t * 2.1 + x) * 2, at, out, enter }, () => {
    img(s, M.body, 0, -M.body.h / 2, { at, out, opacity });
    for (const [nm, from, to] of heads) { const h = M[nm]; img(s, { ...h, w: h.w * 1.14, h: h.h * 1.14 }, -19, -M.body.h / 2 - 236, { at: from, out: to, exit: 'none', opacity }); }
  });
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity, bob = 0 }) {
  const p = P.props[name];
  return s.image(p.src, { x, y: y - Math.abs(Math.sin(twos(s.t) * 6 + x)) * bob, w: p.w * h / p.h, h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate: rotate + Math.sin(s.t * 2 + x) * 1.5, opacity });
}
const crew = (s, { at = -1, out, opacity, hop = 0 } = {}) => {
  piece(s, 'm1', { x: 170, y: FLOOR - 230, h: 460, at, out, enter: 'none', opacity, bob: hop * 16 });
  piece(s, 'm3', { x: 910, y: FLOOR - 235, h: 470, at, out, enter: 'none', opacity, bob: hop * 16 });
};
function rocks(s, { at, dur = 1.4 }) {
  s.draw({ at, camera: false, overlap: true, box: FULL(s) }, (ctx, life) => {
    const T = life.local; if (T > dur + 1) return;
    for (let i = 0; i < 26; i++) {
      const d = s.rand(i) * 0.5, tt = Math.max(0, T - d), x = 60 + s.rand(i + 9) * 960, y = -80 + tt * tt * 1600, r = 22 + s.rand(i + 4) * 46;
      if (tt <= 0 || y > 1800) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tt * (s.rand(i + 2) * 6 - 3));
      ctx.fillStyle = ['#6E4B33', '#8A5E3C', '#5A3D2A'][i % 3]; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, rr = r * (0.75 + 0.25 * s.rand(i * 7 + k)); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  });
}
function note(s, { at, out }) {
  s.draw({ at, out, enter: 'zoom', dur: 0.3, camera: false, overlap: true, box: { x: 540, y: 1050, w: 900, h: 560 } }, (ctx) => {
    ctx.save(); ctx.translate(540, 1050); ctx.rotate(-0.05);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#FBF6EA'; ctx.fillRect(-420, -250, 840, 500); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(80,110,160,0.25)'; ctx.lineWidth = 2; for (let y = -170; y < 240; y += 60) { ctx.beginPath(); ctx.moveTo(-390, y); ctx.lineTo(390, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(200,70,58,0.75)'; ctx.fillRect(-120, -275, 240, 50);
    ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.font = 'italic 78px "IM Fell English"';
    ctx.fillText('Estamos bien', 0, -100); ctx.fillText('en el refugio', 0, 0); ctx.fillText('los 33.', 0, 100);
    ctx.restore();
  });
}
const LABELS = [['CHILE', 300, 1300, 40], ['ARGENTINA', 820, 1250, 34], ['BOLIVIA', 820, 420, 32]];
const SEAS = [['Pacific Ocean', 170, 900]];

export default {
  hook(s) {
    const dp = s.time('#deep'), fa = s.time('#father');
    cam(s, [[0, 540, 1250, 1.1, 0], ['alive', 540, 1300, 1.2, 0.3], ['#deep', 540, 1100, 1.0, 0.35], ['#father', 540, 1250, 1.3, 0.45]]);
    panel(s, 'assets/panel-cave.png', { at: -1 });
    overlay(s, 'rgba(10,8,6,0.35)', { at: -1 });
    crew(s);
    piece(s, 'm2', { x: 330, y: FLOOR - 250, h: 500, at: 'thirty-three', enter: 'pop' });
    miner(s, { x: 680, size: 680, at: -1, heads: [['worried', -1, fa], ['hope', fa, 999]] });
    titleCard(s, '33 MEN', 'BURIED ALIVE', 'A TRUE STORY · CHILE 2010', { y: 610, at: -1, out: dp });
    counter(s, { from: 0, to: 700, x: 540, y: 660, at: dp, dur: 0.9, size: 150 });
    caption(s, 'metres down', { x: 380, y: 790, at: dp + 0.4, out: fa, size: 44 });
    piece(s, 'candle', { x: 860, y: 1180, h: 200, at: fa, enter: 'pop' });
    sfx(s, 'collapse', 0, 0.35); sfx(s, 'whoosh_fast', '#deep', 0.4); sfx(s, 'heartbeat', '#father', 0.55);
    subs(s); pageFrame(s);
  },

  mine(s) {
    const M = mp('mine'), cl = s.time('#collapse');
    cam(s, [[0, 540, 960, 1.0, 0], ['#map', M.x, M.y, 1.6, 0.4], ['#shift', M.x + 60, M.y + 40, 1.8, 0.4], ['#collapse', 540, 1300, 1.15, 0.01], ['#gone', 540, 1250, 1.3, 0.3]]);
    printedMap(s, { at: 0, out: cl, labels: LABELS, seas: SEAS });
    pin(s, M.x, M.y, '#map', 'San José mine');
    stamp(s, 'AUG 5, 2010', { x: 540, y: 660, at: '#shift', out: cl, size: 110 });
    panel(s, 'assets/panel-cave.png', { at: cl });
    miner(s, { x: 540, size: 660, at: cl, heads: [['worried', -1, 999]] });
    rocks(s, { at: cl });
    s.short.jolt(cl); s.short.flash(cl, { color: '#2a1a10', alpha: 0.6 });
    overlay(s, 'rgba(15,10,5,0.4)', { at: s.time('#gone'), dur: 0.4 });
    stamp(s, 'NO WAY OUT', { x: 540, y: 680, at: '#gone', size: 120, color: RED });
    sfx(s, 'paper_slap', '#shift', 0.45); sfx(s, 'collapse', '#collapse', 0.75); sfx(s, 'paper_rip', '#gone', 0.4);
    subs(s); pageFrame(s);
  },

  food(s) {
    const bs = s.time('#boss'), sp = s.time('#spoons');
    cam(s, [[0, 540, 1300, 1.1, 0], ['#two', 540, 1200, 1.2, 0.3], ['#boss', 540, 1250, 1.3, 0.4], ['#spoons', 540, 1150, 1.1, 0.35]]);
    panel(s, 'assets/panel-cave.png', { at: 0 });
    crew(s);
    miner(s, { x: 540, size: 620, at: 0, heads: [['worried', -1, bs], ['tired', bs, 999]] });
    stamp(s, 'FOOD FOR 2 DAYS', { x: 540, y: 660, at: '#two', out: bs, size: 100, color: RED });
    caption(s, 'Luis Urzúa, the foreman', { x: 110, y: 760, at: bs, out: sp, size: 42 });
    piece(s, 'tuna', { x: 330, y: 1250, h: 170, at: sp, enter: 'drop' });
    piece(s, 'milk', { x: 750, y: 1250, h: 160, at: sp + 0.2, enter: 'drop' });
    piece(s, 'crackers', { x: 540, y: 1430, h: 140, at: sp + 0.4, enter: 'drop' });
    stamp(s, 'EVERY 48 HOURS', { x: 540, y: 660, at: 'every', size: 100 });
    sfx(s, 'paper_slap', '#two', 0.45); sfx(s, 'pop', '#spoons', 0.5); sfx(s, 'clank', s.time('#spoons') + 0.2, 0.4);
    subs(s); pageFrame(s);
  },

  wait(s) {
    const hc = s.time('#hopecamp'), sv = s.time('#seventeen');
    cam(s, [[0, 540, 1300, 1.12, 0], ['#hopecamp', 540, 1150, 1.0, 0.4], ['#seventeen', 540, 1250, 1.2, 0.4]]);
    panel(s, 'assets/panel-camp.png', { at: 0 });
    piece(s, 'tent', { x: 230, y: 1520, h: 260, at: 0, enter: 'drop' });
    piece(s, 'tent', { x: 860, y: 1540, h: 240, at: 0.2, enter: 'drop' });
    piece(s, 'mom', { x: 560, y: FLOOR - 270, h: 540, at: 0.3, enter: 'pop' });
    [180, 300, 420, 660, 780, 900].forEach((x, i) => piece(s, 'candle', { x, y: 1720, h: 120, at: hc + i * 0.12, enter: 'pop' }));
    titleCard(s, 'CAMP', 'HOPE', 'CAMPAMENTO ESPERANZA', { y: 620, at: hc, out: sv - 0.1 });
    counter(s, { from: 1, to: 17, x: 540, y: 660, at: sv + 0.35, dur: 1.0, size: 150 });
    caption(s, 'days of silence', { x: 340, y: 790, at: sv + 0.4, size: 44 });
    sfx(s, 'wind', 0, 0.35); sfx(s, 'sparkle', '#hopecamp', 0.4); sfx(s, 'heartbeat', '#seventeen', 0.5);
    subs(s); pageFrame(s);
  },

  note(s) {
    const dr = s.time('#drill'), pu = s.time('#pulled'), wo = s.time('#words'), ch = s.time('#cheer'), tb = s.time('#tube');
    cam(s, [[0, 540, 1100, 1.05, 0], ['through', 540, 1250, 1.2, 0.15], ['#pulled', 540, 1050, 1.1, 0.3], ['#words', 540, 1050, 1.05, 0.3], ['#cheer', 540, 1150, 1.0, 0.3], ['#tube', 540, 1250, 1.15, 0.4]]);
    panel(s, 'assets/panel-cave.png', { at: 0, out: pu });
    crew(s, { out: pu });
    miner(s, { x: 540, size: 600, at: 0, out: pu, heads: [['tired', -1, s.time('through')], ['hope', s.time('through'), 999]] });
    const d = s.clamp((s.t - dr) / 0.7, 0, 1);
    piece(s, 'drill', { x: 860, y: -500 + 1000 * s.ease.out(d), h: 900, at: dr, out: pu, enter: 'none' });
    panel(s, 'assets/panel-camp.png', { at: pu });
    const u = s.clamp((s.t - pu) / 0.6, 0, 1);
    piece(s, 'drill', { x: 540, y: 1500 - 500 * s.ease.out(u), h: 900, at: pu, out: wo, enter: 'none' });
    note(s, { at: wo, out: tb });
    caption(s, '"We are fine in the shelter. The 33."', { x: 70, y: 760, at: wo + 0.3, out: tb, size: 38 });
    s.burst({ x: 540, y: 900, at: ch, count: 50, colors: ['#D52B1E', '#FFFFFF', '#0039A6'] });
    miner(s, { x: 540, feet: 1800, size: 520, at: tb, heads: [['joy', -1, 999]], enter: 'pop', hop: 1 });
    s.short.jolt(s.time('through'));
    sfx(s, 'drill', '#drill', 0.55); sfx(s, 'winch', '#pulled', 0.45); sfx(s, 'paper_slap', '#words', 0.45); sfx(s, 'cheer', '#cheer', 0.55);
    subs(s); pageFrame(s);
  },

  rescue(s) {
    const cp = s.time('#capsule'), up = s.time('#up'), bl = s.time('#billion');
    cam(s, [[0, 540, 1200, 1.1, 0], ['#capsule', 540, 1150, 1.2, 0.4], ['#oct', 540, 1000, 1.05, 0.3], ['#up', 540, 1200, 1.15, 0.3], ['#billion', 540, 1000, 1.0, 0.4]]);
    panel(s, 'assets/panel-camp.png', { at: 0 });
    caption(s, 'A much wider hole', { x: 110, y: 760, at: 0, out: cp, size: 42 });
    piece(s, 'capsule', { x: 540, y: FLOOR - 330, h: 660, at: cp, enter: 'drop' });
    stamp(s, 'OCTOBER 2010', { x: 540, y: 660, at: '#oct', out: up - 0.05, size: 110 });
    [['m1', 160], ['m2', 300], ['m3', 790], ['m1', 930]].forEach(([n, x], i) => {
      const t0 = up + i * 0.35, f = s.clamp((s.t - t0) / 0.4, 0, 1);
      piece(s, n, { x: 540 + (x - 540) * s.ease.out(f), y: FLOOR - 200 - 160 * Math.sin(Math.PI * f), h: 400, at: t0, enter: 'none', bob: f >= 1 ? 14 : 0 });
    });
    counter(s, { from: 1, to: 33, x: 540, y: 660, at: up + 0.35, dur: 1.3, size: 140 });
    stamp(s, '1 BILLION WATCHING', { x: 540, y: 800, at: bl, size: 90, color: RED });
    s.burst({ x: 540, y: 1000, at: bl, count: 40, colors: ['#D52B1E', '#FFFFFF', '#0039A6'] });
    sfx(s, 'clank', '#capsule', 0.5); sfx(s, 'winch', '#up', 0.45); sfx(s, 'cheer', '#billion', 0.5);
    subs(s); pageFrame(s);
  },

  twist(s) {
    const ar = s.time('#ariel'), nm = s.time('#named'), hp = s.time('#hope');
    cam(s, [[0, 540, 1100, 1.0, 0], ['#ariel', 540, 1250, 1.15, 0.4], ['#named', 540, 1150, 1.25, 0.4], ['#hope', 540, 1100, 1.05, 0.5]]);
    panel(s, 'assets/panel-camp.png', { at: 0 });
    overlay(s, 'rgba(10,10,30,0.3)', { at: 0 });
    titleCard(s, 'THE PART', 'NOBODY KNOWS', 'SEPTEMBER 2010', { y: 620, at: 0, out: ar });
    piece(s, 'mom', { x: 560, y: FLOOR - 300, h: 600, at: ar, enter: 'drop' });
    caption(s, 'Ariel Ticona, still underground', { x: 80, y: 760, at: ar, out: nm, size: 40 });
    titleCard(s, 'ESPERANZA', '', '', { y: 640, at: nm, out: hp });
    stamp(s, '"HOPE"', { x: 540, y: 660, at: hp, size: 140, color: RED });
    petals(s, { at: nm, count: 24 });
    sfx(s, 'heartbeat', '#nobody', 0.45); sfx(s, 'baby', '#ariel', 0.35); sfx(s, 'sparkle', '#named', 0.5);
    subs(s); pageFrame(s);
  },

  end(s) {
    const ls = s.time('#last'), dy = s.time('#days'), al = s.time('#all');
    cam(s, [[0, 540, 1300, 1.2, 0], ['#days', 540, 1150, 1.05, 0.4], ['#all', 540, 1100, 1.0, 0.5]]);
    panel(s, 'assets/panel-camp.png', { at: -1 });
    piece(s, 'capsule', { x: 820, y: FLOOR - 300, h: 600, at: -1, enter: 'none' });
    miner(s, { x: 420, size: 640, at: -1, heads: [['joy', -1, 999]] });
    caption(s, 'Luis Urzúa, the last man out', { x: 90, y: 760, at: 0, out: dy, size: 40 });
    counter(s, { from: 1, to: 69, x: 540, y: 660, at: dy, dur: 1.0, size: 150 });
    caption(s, 'days underground', { x: 340, y: 790, at: dy + 0.4, out: al, size: 42 });
    crew(s, { at: al, hop: 1 });
    piece(s, 'mom', { x: 640, y: FLOOR - 230, h: 460, at: al, enter: 'pop' });
    titleCard(s, 'ALL 33', 'CAME HOME', 'CHILE · 13 OCTOBER 2010', { y: 620, at: al });
    petals(s, { at: al, count: 28 });
    s.burst({ x: 540, y: 900, at: al, count: 40, colors: ['#D52B1E', '#FFFFFF', '#0039A6'] });
    sfx(s, 'winch', 0, 0.35); sfx(s, 'cheer', '#all', 0.5); sfx(s, 'sparkle', '#all', 0.4);
    subs(s); pageFrame(s);
  },
};
