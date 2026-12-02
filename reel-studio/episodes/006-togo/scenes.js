// Togo — Paper History (68 s).
import P from './assets/parts.js';
import { INK, RED, FULL, twos, img, panel, prop, sfx, pageFrame, caption, titleCard, stamp, counter, overlay, paperSnow, petals, cam, printedMap, mp, pin, subs } from './poster.js';

const SNOW = 1640; // where feet stand on the snow panels

// ---------- Togo (pins read off the sheet: run neck (158.5,-105.5) tail (-137.5,-33.5); stand neck (150,-129) tail (-121,-97)) ----------
// heads: [[name, from, to]] ('fierce' | 'howl' | 'tired'); size = body height in px
const HEAD = { fierce: [68, -90], howl: [92, -121], tired: [95, -108] };
function togo(s, { x, feet = SNOW, size = 300, pose = 'stand', heads = [['fierce', -1, 999]], at = -1, out, enter = 'none', flip = false, opacity }) {
  const D = P.husky, run = pose === 'run', B = run ? D.run : D.stand, k = size / B.h, t = twos(s.t);
  const neck = run ? [158.5, -105.5] : [150, -129], tail = run ? [-137.5, -33.5] : [-121, -97];
  const bob = run ? -Math.abs(Math.sin(t * 9)) * 14 : -Math.sin(s.t * 3) * 3;
  const o = { at, out, opacity };
  s.group({ x, y: feet + bob, scale: k, rotate: run ? Math.sin(t * 9) * 3 : 0, at, out, enter }, () => {
    const by = -B.h / 2;
    s.group({ x: tail[0], y: by + tail[1], rotate: Math.sin(s.t * (run ? 14 : 6)) * 12, ...o }, () => img(s, D.tail, -71, -58.5, o));
    img(s, B, 0, by, o);
    s.group({ x: neck[0], y: by + neck[1], rotate: run ? Math.sin(t * 9 + 1) * 4 : Math.sin(s.t * 1.7) * 3, ...o }, () => {
      for (const [nm, from, to] of heads) img(s, D[nm], HEAD[nm][0], HEAD[nm][1], { at: from, out: to, exit: 'none', opacity });
    });
  });
}
// the musher: one body piece with swappable hood heads over its own
function man(s, { x, feet = SNOW, size = 520, heads = [['determined', -1, 999]], at = -1, out, enter = 'none', bob = 1 }) {
  const M = P.man, k = size / M.body.h;
  s.group({ x, y: feet - Math.abs(Math.sin(twos(s.t) * 9)) * 6 * bob, scale: k, rotate: Math.sin(s.t * 2.2 + x) * 2, at, out, enter }, () => {
    img(s, M.body, 0, -M.body.h / 2, { at, out });
    for (const [nm, from, to] of heads) img(s, M[nm], 0, -M.body.h / 2 - 280, { at: from, out: to, exit: 'none' });
  });
}
// the whole team: musher on the sled, two grey dogs, Togo in the lead. x = Togo's position.
function team(s, { x, feet = SNOW, scale = 1, at = -1, out, heads = [['fierce', -1, 999]], manHeads = [['determined', -1, 999]] }) {
  const t = twos(s.t);
  s.group({ x, y: feet, scale, at, out }, () => {
    const sled = P.props.sled, sk = 170 / sled.h;
    man(s, { x: -760, feet: -40, size: 330, heads: manHeads });
    s.image(sled.src, { x: -700, y: -85 - Math.abs(Math.sin(t * 9)) * 6, w: sled.w * sk, h: 170, frame: 'none', shadow: false, radius: 0, enter: 'none', sfx: false, camera: false, overlap: true });
    // harness line
    s.draw({ camera: false, overlap: true, box: { x: -300, y: -120, w: 900, h: 40 } }, (ctx) => { ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-560, -110); ctx.lineTo(-20, -120); ctx.stroke(); });
    for (const [nm, dx, ph] of [['grey2', -430, 0.6], ['grey1', -200, 0.2]]) {
      const p = P.props[nm], h = 170;
      s.image(p.src, { x: dx, y: -h / 2 - Math.abs(Math.sin(t * 9 + ph)) * 12, w: p.w * h / p.h, h, frame: 'none', shadow: false, radius: 0, enter: 'none', sfx: false, camera: false, overlap: true });
    }
    togo(s, { x: 40, feet: 0, size: 175, pose: 'run', heads });
  });
}
function piece(s, name, { x, y, h, at, out, enter = 'pop', rotate = 0, opacity }) {
  const p = P.props[name];
  return s.image(p.src, { x, y, w: p.w * h / p.h, h, frame: 'none', shadow: false, radius: 0, at, out, enter, sfx: false, camera: false, overlap: true, rotate, opacity });
}
// a dashed route drawn along map points
function route(s, names, { at, dur = 1.2, color = RED, width = 8 }) {
  const pts = names.map(mp);
  s.draw({ at, camera: false, overlap: true, box: { x: 540, y: 960, w: 1080, h: 400 } }, (ctx, life) => {
    const q = s.ease.inOut(s.clamp(life.local / dur, 0, 1));
    const seg = []; let total = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); seg.push(l); total += l; }
    let left = total * q; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash([14, 9]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length && left > 0; i++) { const f = Math.min(1, left / seg[i - 1]); ctx.lineTo(pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f); left -= seg[i - 1]; }
    ctx.stroke(); ctx.restore();
  });
}
function snowstorm(s, { at = 0, out, count = 90, wind = 900 } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < count; i++) {
      const sp = 0.6 + s.rand(i) * 0.8, x = ((s.rand(i + 7) * 1400 + s.t * wind * sp) % 1400) - 160, y = (s.rand(i + 3) * 2100 + s.t * 260 * sp) % 2000 - 40;
      ctx.beginPath(); ctx.ellipse(x, y, 7 * sp, 3 * sp, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  });
}
function paperPage(s, { at = 0, out } = {}) {
  s.draw({ at, out, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.fillStyle = '#E9DFC6'; ctx.fillRect(0, 0, s.full.w, s.full.h);
    for (let i = 0; i < 1400; i++) { ctx.fillStyle = `rgba(80,60,30,${0.03 + 0.05 * s.rand(i)})`; ctx.fillRect(s.rand(i + 1) * s.full.w, s.rand(i + 2) * s.full.h, 2, 2); }
  });
}
const LABELS = [['ALASKA', 640, 1230, 40], ['CANADA', 980, 1500, 30]];
const SEAS = [['Bering Sea', 200, 1330], ['Norton Sound', 330, 1080]];
const ROUTE = ['nenana', 'tanana', 'nulato', 'unalakleet', 'shaktoolik', 'golovin', 'bluff', 'nome'];

export default {
  hook(s) {
    const far = s.time('#far'), who = s.time('#who');
    cam(s, [[0, 540, 1250, 1.1, 0], ['dying', 560, 1350, 1.22, 0.3], ['#far', 540, 1100, 1.0, 0.35], ['miles', 560, 1180, 1.12, 0.3], ['#who', 640, 1380, 1.3, 0.45]]);
    panel(s, 'assets/panel-nome.png', { at: -1 });
    overlay(s, 'rgba(18,22,48,0.45)', { at: -1 });
    paperSnow(s, { at: -1, count: 50 });
    piece(s, 'bottle', { x: 300, y: 1480, h: 210, at: 'children', enter: 'pop', rotate: -6 });
    stamp(s, '1925', { x: 320, y: 1150, at: 'frozen', out: '#far', size: 90, color: RED });
    togo(s, { x: 680, size: 330, at: -1, heads: [['howl', -1, who], ['tired', who, 999]] });
    titleCard(s, 'THE DOG', 'HISTORY FORGOT', 'A TRUE STORY · ALASKA 1925', { y: 610, at: -1, out: far });
    counter(s, { from: 0, to: 674, x: 540, y: 660, at: far, dur: 0.9, size: 150 });
    caption(s, 'miles away', { x: 380, y: 780, at: far + 0.4, out: who, size: 44 });
    overlay(s, 'rgba(10,10,25,0.35)', { at: who, dur: 0.4 });
    sfx(s, 'howl', 0.1, 0.4); sfx(s, 'whoosh_fast', '#far', 0.4); sfx(s, 'heartbeat', '#who', 0.55);
    subs(s); pageFrame(s);
  },

  nome(s) {
    const N = mp('nome'), Ne = mp('nenana');
    cam(s, [[0, 540, 960, 1.0, 0], ['#map', N.x + 120, N.y, 1.5, 0.35], ['#serum', Ne.x - 60, Ne.y, 1.5, 0.5], ['#noway', 520, 980, 1.2, 0.4], ['#dogs', 540, 1000, 1.35, 0.3]]);
    printedMap(s, { at: 0, labels: LABELS, seas: SEAS });
    pin(s, N.x, N.y, '#map', 'Nome');
    stamp(s, 'DIPHTHERIA', { x: 540, y: 680, at: '#sick', out: '#serum', size: 110, color: RED });
    pin(s, Ne.x, Ne.y, '#serum', 'Nenana');
    piece(s, 'bottle', { x: Ne.x - 10, y: Ne.y + 110, h: 120, at: s.time('#serum') + 0.25, enter: 'drop' });
    stamp(s, 'NO ROAD', { x: 540, y: 660, at: '#noway', out: 'plane', size: 110 });
    stamp(s, 'NO PLANE', { x: 540, y: 660, at: 'plane', out: '#dogs', size: 110 });
    togo(s, { x: 470, feet: 1130, size: 150, pose: 'run', at: '#dogs', enter: 'pop' });
    sfx(s, 'paper_slap', '#sick', 0.5); sfx(s, 'paper_slap', '#noway', 0.4); sfx(s, 'bark', '#dogs', 0.5);
    subs(s); pageFrame(s);
  },

  relay(s) {
    const pass = s.time('#pass'), cold = s.time('#cold');
    cam(s, [[0, 520, 960, 1.35, 0], ['#chain', 500, 960, 1.45, 0.4], ['hundred', 600, 960, 1.6, 0.4], ['#pass', 540, 1380, 1.1, 0.01], ['#cold', 600, 1450, 1.25, 0.4]]);
    printedMap(s, { at: 0, out: pass, labels: LABELS, seas: SEAS });
    route(s, ROUTE, { at: '#chain', dur: 1.6 });
    ROUTE.forEach((n, i) => { const p = mp(n); s.draw({ at: s.time('#chain') + i * 0.18, out: pass, camera: false, overlap: true, box: { x: p.x, y: p.y, w: 30, h: 30 } }, (ctx) => { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill(); }); });
    counter(s, { from: 1, to: 20, x: 540, y: 660, at: 'twenty', dur: 0.7, size: 130 });
    caption(s, 'mushers', { x: 640, y: 660, at: s.time('twenty') + 0.3, out: pass, size: 44 });
    panel(s, 'assets/panel-storm.png', { at: pass });
    team(s, { x: 380 + (s.t - pass) * 160, scale: 0.85, at: pass });
    snowstorm(s, { at: pass, count: 110 });
    stamp(s, '-50°', { x: 760, y: 700, at: cold, size: 140, color: '#2F5D8A' });
    s.short.flash(pass, { color: '#FFFFFF', alpha: 0.5 });
    sfx(s, 'pop', '#chain', 0.35); sfx(s, 'bells', '#pass', 0.4); sfx(s, 'blizzard', '#pass', 0.45);
    subs(s); pageFrame(s);
  },

  togo(s) {
    const tg = s.time('#togo'), old = s.time('#old');
    cam(s, [[0, 380, 1300, 1.2, 0], ['#togo', 560, 1350, 1.25, 0.4], ['#old', 640, 1300, 1.2, 0.3]]);
    panel(s, 'assets/panel-storm.png', { at: 0 });
    snowstorm(s, { at: 0, count: 70, wind: 500 });
    man(s, { x: 330, size: 620, at: 0, enter: 'pop', heads: [['determined', -1, s.time('hardest')], ['frozen', s.time('hardest'), 999]] });
    togo(s, { x: 760, size: 360, at: '#togo', enter: 'pop', heads: [['fierce', -1, old + 0.6], ['tired', old + 0.6, 999]] });
    titleCard(s, 'TOGO', 'THE LEAD DOG', 'SIBERIAN HUSKY', { y: 640, at: '#togo', out: old });
    stamp(s, 'AGE 11', { x: 760, y: 700, at: old + 0.35, size: 130, color: RED });
    caption(s, 'Leonhard Seppala', { x: 90, y: 760, at: 0, out: tg, size: 42 });
    sfx(s, 'whoosh_fast', 0, 0.3); sfx(s, 'bark', '#togo', 0.5); sfx(s, 'paper_slap', '#old', 0.45);
    subs(s); pageFrame(s);
  },

  ice(s) {
    const ck = s.time('#crack'), dr = s.time('#drift'), lp = s.time('#leap'), pl = s.time('#pull');
    // the floe drifts out after the crack, then Togo pulls it back
    const gap = s.t < dr ? 0 : s.t < pl ? Math.min(1, (s.t - dr) / 1.2) * 220 : 220 * Math.max(0, 1 - (s.t - pl) / 1.0);
    cam(s, [[0, 540, 1350, 1.05, 0], ['save', 640, 1400, 1.18, 0.4], ['#crack', 540, 1450, 1.2, 0.15], ['#drift', 640, 1400, 1.15, 0.4], ['#leap', 420, 1400, 1.25, 0.3], ['#pull', 520, 1350, 1.1, 0.5]]);
    panel(s, 'assets/panel-ice.png', { at: 0 });
    // open water opens between the floe (with the team) and the near shore (bottom)
    s.draw({ at: ck, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
      const top = 1585 - gap, bot = 1600 + gap * 0.25;
      ctx.fillStyle = '#0E1A33'; ctx.beginPath(); ctx.moveTo(0, top); for (let x = 0; x <= 1080; x += 60) ctx.lineTo(x, top + Math.sin(x * 0.05) * 8);
      ctx.lineTo(1080, bot); for (let x = 1080; x >= 0; x -= 60) ctx.lineTo(x, bot + Math.cos(x * 0.04) * 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(200,225,240,0.8)'; ctx.lineWidth = 3; ctx.stroke();
    });
    const tx = Math.min(900, -300 + s.t * 520);
    team(s, { x: tx, feet: 1575 - gap, scale: 0.8 - gap * 0.0006, at: 0, heads: [['fierce', -1, 999]], manHeads: [['frozen', -1, 999]] });
    if (s.t >= lp) {
      const f = s.clamp((s.t - lp) / 0.5, 0, 1);
      togo(s, { x: 900 - 160 * f, feet: (1575 - gap) + (1800 - 1575 + gap) * f - Math.sin(Math.PI * f) * 260, size: 210, pose: s.t > lp + 0.5 ? 'stand' : 'run', at: lp, heads: [['fierce', -1, 999]] });
    }
    s.short.jolt(ck); s.short.flash(lp, { color: '#FFFFFF', alpha: 0.35 });
    caption(s, 'Norton Sound, at night', { x: 70, y: 760, at: 0, out: ck, size: 42 });
    sfx(s, 'bells', 0, 0.3); sfx(s, 'ice_crack', '#crack', 0.7); sfx(s, 'splash', '#leap', 0.55); sfx(s, 'bark', '#pull', 0.5);
    subs(s); pageFrame(s);
  },

  balto(s) {
    const dy = s.time('#days'), lv = s.time('#lived');
    cam(s, [[0, 540, 1350, 1.15, 0], ['thick', 380, 1450, 1.3, 0.4], ['Balto', 600, 1400, 1.3, 0.3], ['ran', 520, 1300, 1.15, 0.4], ['normally', 540, 1000, 1.12, 0.4], ['#days', 540, 1100, 1.0, 0.3], ['#lived', 540, 1300, 1.15, 0.4]]);
    panel(s, 'assets/panel-storm.png', { at: 0, out: lv });
    snowstorm(s, { at: 0, out: lv, count: 160, wind: 1300 });
    overlay(s, 'rgba(235,240,250,0.35)', { at: 0, out: s.time('Balto') });
    piece(s, 'balto', { x: 200 + s.t * 70, y: SNOW - 160 - Math.abs(Math.sin(twos(s.t) * 8)) * 10, h: 320, at: 0, enter: 'fade', opacity: s.t < s.time('Balto') ? 0.35 : 1 });
    caption(s, 'A total whiteout', { x: 90, y: 760, at: 'blizzard', out: 'Balto', size: 42 });
    caption(s, 'Balto', { x: 520, y: 760, at: 'Balto', out: dy, size: 46 });
    counter(s, { from: 25, to: 5, x: 540, y: 660, at: dy, dur: 0.8, size: 150 });
    caption(s, 'and a half days', { x: 300, y: 790, at: dy + 0.5, out: lv, size: 42 });
    panel(s, 'assets/panel-nome.png', { at: lv, enter: 'fade' });
    man(s, { x: 360, size: 560, at: lv, heads: [['tears', -1, 999]] });
    piece(s, 'balto', { x: 760, y: SNOW - 150, h: 300, at: lv });
    petals(s, { at: lv, count: 20 });
    sfx(s, 'blizzard', 0, 0.45); sfx(s, 'whoosh_fast', '#days', 0.4); sfx(s, 'sparkle', '#lived', 0.5);
    subs(s); pageFrame(s);
  },

  fame(s) {
    const st = s.time('#statue');
    cam(s, [[0, 540, 1000, 1.15, 0], ['star', 540, 1050, 1.25, 0.3], ['#statue', 540, 1250, 1.05, 0.4]]);
    paperPage(s, { at: 0 });
    // a newspaper front page
    s.draw({ at: 0, enter: 'drop', dur: 0.25, out: st, camera: false, overlap: true, box: { x: 540, y: 1100, w: 860, h: 1000 } }, (ctx) => {
      ctx.save(); ctx.translate(540, 1100); ctx.rotate(-0.04);
      ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#F4EEDC'; ctx.fillRect(-420, -480, 840, 960); ctx.shadowColor = 'transparent';
      ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.font = '64px "IM Fell English SC"'; ctx.fillText('THE DAILY NEWS', 0, -390);
      ctx.fillRect(-380, -360, 760, 4); ctx.font = '96px "Old Standard TT"'; ctx.fillText('HERO DOG', 0, -250); ctx.fillText('SAVES NOME', 0, -150);
      ctx.fillStyle = 'rgba(43,34,25,0.25)'; for (let i = 0; i < 9; i++) { ctx.fillRect(-380, 230 + i * 26, 340, 10); ctx.fillRect(40, 230 + i * 26, 340, 10); }
      ctx.restore();
    });
    piece(s, 'balto', { x: 540, y: 1180, h: 300, at: 0.15, out: st, enter: 'pop' });
    piece(s, 'pedestal', { x: 540, y: 1480, h: 420, at: st, enter: 'drop' });
    piece(s, 'balto', { x: 540, y: 1140, h: 300, at: st + 0.2, enter: 'drop' });
    caption(s, 'Central Park, New York', { x: 110, y: 760, at: st, size: 42 });
    sfx(s, 'camera_shutter', 0.1, 0.5); sfx(s, 'paper_slap', '#statue', 0.4); sfx(s, 'crowd_applause', s.time('#statue') + 0.3, 0.45);
    subs(s); pageFrame(s);
  },

  twist(s) {
    const mi = s.time('#miles'), fv = s.time('#five'), si = s.time('#silent');
    cam(s, [[0, 540, 960, 1.0, 0], ['#miles', 300, 970, 1.6, 0.4], ['#five', 260, 960, 1.9, 0.4], ['#silent', 540, 1200, 1.0, 0.5]]);
    printedMap(s, { at: 0, out: si, labels: LABELS, seas: SEAS });
    titleCard(s, 'THE PART', 'NOBODY KNOWS', 'TOGO VS BALTO', { y: 620, at: 0, out: mi });
    route(s, ['nome', 'golovin', 'shaktoolik', 'golovin'], { at: '#miles', dur: 1.2, color: RED, width: 10 });
    route(s, ['bluff', 'nome'], { at: '#five', dur: 0.5, color: '#2F5D8A', width: 10 });
    counter(s, { from: 0, to: 260, x: 540, y: 660, at: mi, dur: 1.0, size: 140 });
    caption(s, 'Togo: 260+ miles', { x: 300, y: 800, at: mi + 0.3, out: si, size: 40 });
    caption(s, 'Balto: 53 miles', { x: 300, y: 870, at: fv + 0.3, out: si, size: 40 });
    panel(s, 'assets/panel-storm.png', { at: si, enter: 'fade' });
    overlay(s, 'rgba(10,12,30,0.55)', { at: si, dur: 0.5 });
    togo(s, { x: 540, size: 380, at: si, heads: [['tired', -1, 999]] });
    sfx(s, 'heartbeat', '#nobody', 0.5); sfx(s, 'whoosh_fast', '#miles', 0.4); sfx(s, 'wind', '#silent', 0.45);
    subs(s); pageFrame(s);
  },

  end(s) {
    const nm = s.time('#name');
    cam(s, [[0, 540, 1300, 1.15, 0], ['#best', 600, 1350, 1.25, 0.4], ['#name', 540, 1150, 1.0, 0.5]]);
    panel(s, 'assets/panel-nome.png', { at: -1 });
    man(s, { x: 330, size: 600, at: -1, heads: [['tears', -1, 999]] });
    togo(s, { x: 760, size: 380, at: -1, heads: [['fierce', -1, nm], ['howl', nm, 999]] });
    caption(s, '"I never had a better dog."', { x: 150, y: 760, at: '#best', out: nm, size: 44 });
    titleCard(s, 'HIS NAME', 'WAS TOGO', 'REMEMBER IT', { y: 620, at: nm });
    petals(s, { at: nm, count: 26 });
    sfx(s, 'howl', '#name', 0.45); sfx(s, 'sparkle', '#name', 0.4);
    subs(s); pageFrame(s);
  },
};
