// Paper History poster-style kit: puppets, printed map, camera on the beat, SFX, captions.
// Each episode copies this file next to scenes.js and imports it; parts.js, printmap.js and beats.js are per episode.
import P from './assets/parts.js';
import MAP from './assets/printmap.js';
import BEATS from './assets/beats.js';

export const INK = '#2B2219', PAPER = '#F1E8D2', CARD = '#F5E9C4', RED = '#C8463A', SEA = '#A6CCD3';
const F_SC = "'IM Fell English SC', serif", F_IT = "'IM Fell English', serif", F_SHOUT = "'Lilita One', sans-serif";
export const FULL = (s) => ({ x: s.full.w / 2, y: s.full.h / 2, w: s.full.w, h: s.full.h });
export const twos = (t) => Math.floor(t * 12) / 12;
export const FEET = 1580;                                   // where characters stand on the plaza

// ---------- basics ----------
export const img = (s, part, x, y, o = {}) => s.image(part.src, { x, y, w: part.w, h: part.h, frame: 'none', shadow: false, radius: 0, enter: 'none', sfx: false, camera: false, overlap: true, ...o });
export function panel(s, src, o = {}) {
  s.image(src, { ...FULL(s), fit: 'cover', frame: 'none', shadow: false, radius: 0, enter: o.enter || 'none', at: o.at ?? 0, out: o.out, sfx: false, camera: false, overlap: true });
}
export function prop(s, name, { x, y, h, at, out, rotate = 0, enter = 'pop', float = 0, opacity }) {
  const p = P.props[name], k = h / p.h;
  return s.image(p.src, { x, y: y + Math.sin(s.t * 2 + x) * float, w: p.w * k, h, frame: 'none', shadow: false, radius: 0, at, out, rotate, enter, sfx: false, camera: false, overlap: true, opacity });
}
export const sfx = (s, name, at, volume = 0.55) => s.sound(`assets/sfx/${name}.mp3`, { at, volume });

export function pageFrame(s) {
  s.draw({ at: -1, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    const g = 26, W = s.full.w, H = s.full.h;
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, g); ctx.fillRect(0, H - g, W, g); ctx.fillRect(0, 0, g, H); ctx.fillRect(W - g, 0, g, H);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.strokeRect(g, g, W - 2 * g, H - 2 * g);
  });
}
export function caption(s, text, { x = 70, y = 330, at = 0, out, size = 46 } = {}) {
  if (y < 430) y += 120;  // keep clear of the captions at the top
  s.draw({ at, out, enter: 'drop', dur: 0.25, camera: false, box: { x: x + 280, y: y + 40, w: 560, h: 90 } }, (ctx) => s.short.screen(() => {
    ctx.font = `italic ${size}px ${F_IT}`;
    const bw = ctx.measureText(text).width + 56, bh = size + 40;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.012);
    ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = CARD; ctx.fillRect(0, 0, bw, bh); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(0, 0, bw, bh);
    ctx.fillStyle = INK; ctx.textBaseline = 'middle'; ctx.fillText(text, 28, bh / 2 + 2);
    ctx.restore();
  }));
}
export function titleCard(s, l1, l2, kicker, { y = 430, at = -1, out } = {}) {
  y = Math.max(y, 610);   // screen layout: captions 330, cards 450, stamps 640, title cards 610+
  s.draw({ at, out, camera: false, box: { x: s.full.w / 2, y, w: 900, h: 330 } }, (ctx) => s.short.screen(() => {
    ctx.save(); ctx.translate(s.full.w / 2, y); ctx.rotate(-0.02);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8;
    ctx.fillStyle = CARD; ctx.fillRect(-430, -150, 860, 300); ctx.shadowColor = 'transparent';
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.strokeRect(-430, -150, 860, 300);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = RED; ctx.font = `38px ${F_SC}`; ctx.fillText(kicker, 0, -98);
    ctx.fillStyle = INK; ctx.font = `96px ${F_SHOUT}`; ctx.fillText(l1, 0, -14);
    ctx.fillStyle = RED; ctx.fillText(l2, 0, 84);
    ctx.restore();
  }));
}
// A big year stamped onto the page (paper slap).
export function stamp(s, text, { x = 540, y = 640, at, out, size = 150, color = INK } = {}) {
  y = Math.max(y, 640);
  s.draw({ at, out, enter: 'zoom', dur: 0.22, camera: false, box: { x, y, w: size * 3, h: size * 1.2 } }, (ctx) => s.short.screen(() => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05);
    ctx.font = `${size}px ${F_SHOUT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 14; ctx.strokeStyle = CARD; ctx.strokeText(text, 0, 0);
    ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
  }));
  sfx(s, 'paper_slap', at, 0.6);
}
export function counter(s, { from, to, x = 540, y = 640, at, out, dur = 1.1, size = 150, pre = '', suf = '', comma = false }) {
  y = Math.max(y, 640);
  s.draw({ at, out, enter: 'pop', dur: 0.2, camera: false, box: { x, y, w: Math.min(1000, size * 6), h: size * 1.2 } }, (ctx, life) => s.short.screen(() => {
    const v = Math.round(from + (to - from) * Math.min(1, life.local / dur) ** 0.7);
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.04);
    ctx.font = `${size}px ${F_SHOUT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const txt = pre + (comma ? v.toLocaleString('en-US') : String(v)) + suf;
    ctx.lineWidth = 14; ctx.strokeStyle = CARD; ctx.strokeText(txt, 0, 0); ctx.fillStyle = RED; ctx.fillText(txt, 0, 0); ctx.restore();
  }));
}
export function overlay(s, color, { at, out, enter = 'fade', dur = 0.3 } = {}) {
  s.draw({ at, out, enter, dur, camera: false, overlap: true, box: FULL(s) }, (ctx) => { ctx.fillStyle = color; ctx.fillRect(0, 0, s.full.w, s.full.h); });
}
export function rain(s, { at, out }) {
  s.draw({ at, out, enter: 'fade', dur: 0.2, camera: false, overlap: true, box: FULL(s) }, (ctx, life) => {
    ctx.strokeStyle = 'rgba(190,210,255,0.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 120; i++) { const x = s.rand(i) * s.full.w, y = (s.rand(i + 300) * s.full.h + life.local * 1700) % s.full.h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 46); ctx.stroke(); }
  });
}
export function paperSnow(s, { at, out, count = 70 }) {
  s.draw({ at, out, enter: 'fade', dur: 0.3, camera: false, overlap: true, box: FULL(s) }, (ctx, life) => {
    for (let i = 0; i < count; i++) {
      const x = (s.rand(i) * s.full.w + Math.sin(life.local * 1.8 + i) * 22), y = (s.rand(i + 500) * s.full.h + life.local * (120 + 90 * s.rand(i + 900))) % s.full.h, r = 6 + 7 * s.rand(i + 1200);
      ctx.fillStyle = '#FBF6EA'; ctx.strokeStyle = 'rgba(43,34,25,0.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  });
}
export function petals(s, { at, out, count = 34 }) {
  s.draw({ at, out, enter: 'fade', dur: 0.3, camera: false, overlap: true, box: FULL(s) }, (ctx, life) => {
    for (let i = 0; i < count; i++) {
      const x = (s.rand(i + 40) * s.full.w + Math.sin(life.local * 1.3 + i) * 60), y = (s.rand(i + 77) * s.full.h + life.local * (150 + 80 * s.rand(i))) % s.full.h;
      ctx.save(); ctx.translate(x, y); ctx.rotate(life.local * 2 + i);
      ctx.fillStyle = i % 3 ? '#F4B6C2' : '#FBD3DB'; ctx.beginPath(); ctx.ellipse(0, 0, 13, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  });
}

// ---------- camera: a key per beat, snapped to the music, kept inside the picture ----------
export function cam(s, shots) {
  const ax = s.cx, ay = s.cy, W = s.full.w, H = s.full.h;
  const cxc = (x, z) => Math.min(W - (W - ax) / z, Math.max(ax / z, x));
  const cyc = (y, z) => Math.min(H - (H - ay) / z, Math.max(ay / z, y));
  const start = s.T - s.t;                                   // scene start in video seconds
  const snap = (t) => { const T = start + t; let best = T; for (const b of BEATS) if (Math.abs(b - T) < Math.abs(best - T) && Math.abs(b - T) < 0.13) best = b; return Math.max(0, best - start); };
  const keys = shots.map(([t, x, y, zoom, dur = 0.3]) => {
    const z = Math.max(1, zoom), at = typeof t === 'number' && t === 0 ? 0 : snap(s.time(t));
    return { at, x, y, zoom: z, dur };
  });
  const out = [];
  keys.forEach((k, i) => {
    const next = i + 1 < keys.length ? keys[i + 1].at : s.dur;
    const z = k.zoom;
    out.push({ at: k.at, x: z <= 1 ? ax : cxc(k.x, z), y: z <= 1 ? ay : cyc(k.y, z), zoom: z, dur: k.dur });
    const t1 = k.at + k.dur + 0.02, gap = next - t1;
    if (gap > 0.35) { const z2 = z + Math.min(0.09, gap * 0.035); out.push({ at: t1, x: cxc(k.x, z2), y: cyc(k.y, z2), zoom: z2, dur: gap - 0.04 }); }
  });
  s.camera(out);
}

// ---------- printed map ----------
export function printedMap(s, { at = 0, out, labels = [], seas = [] } = {}) {
  s.draw({ at, out, enter: 'fade', dur: 0.3, camera: false, overlap: true, box: FULL(s) }, (ctx) => {
    ctx.fillStyle = SEA; ctx.fillRect(0, 0, s.full.w, s.full.h);
    const lands = [...MAP.others, ...MAP.countries.flatMap((c) => c.paths)].map((d) => new Path2D(d));
    for (const [w, c] of [[64, '#B7D7DC'], [50, SEA], [38, '#B7D7DC'], [26, SEA], [16, '#C3DDE1']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineJoin = 'round'; for (const p of lands) ctx.stroke(p); }
    ctx.setLineDash([6, 10]); ctx.strokeStyle = 'rgba(43,34,25,0.18)'; ctx.lineWidth = 2;
    for (let x = 120; x < s.full.w; x += 240) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, s.full.h); ctx.stroke(); }
    for (let y = 140; y < s.full.h; y += 260) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s.full.w, y); ctx.stroke(); }
    ctx.setLineDash([]);
    ctx.fillStyle = '#DCCFAF'; for (const d of MAP.others) ctx.fill(new Path2D(d));
    for (const c of MAP.countries) for (const d of c.paths) { const p = new Path2D(d); ctx.fillStyle = c.color; ctx.fill(p); ctx.save(); ctx.clip(p); ctx.strokeStyle = 'rgba(255,250,235,0.35)'; ctx.lineWidth = 26; ctx.stroke(p); ctx.restore(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; for (const p of lands) ctx.stroke(p);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(80,60,30,${0.03 + 0.04 * s.rand(i)})`; ctx.fillRect(s.rand(i + 1) * s.full.w, s.rand(i + 2) * s.full.h, 2, 2); }
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [t, x, y, size = 40] of labels) { ctx.font = `${size}px ${F_SC}`; ctx.fillText(t.split('').join(' '), x, y); }
    for (const [t, x, y] of seas) { ctx.font = `italic 40px ${F_IT}`; ctx.fillText(t, x, y); }
  });
}
export const mp = (n) => ({ x: MAP.points[n][0], y: MAP.points[n][1] });
export function pin(s, x, y, at, label) {
  s.draw({ at, camera: false, overlap: true, box: { x, y: y - 60, w: 80, h: 140 } }, (ctx, life) => {
    const d = s.ease.outBack(s.clamp(life.local / 0.3, 0, 1)), py = y - 200 * (1 - d);
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x, py - 70); ctx.stroke();
    ctx.fillStyle = RED; ctx.beginPath(); ctx.arc(x, py - 80, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });
  if (label) caption(s, label, { x: x + 40, y: y - 40, at: s.time(at) + 0.15, size: 40 });
  sfx(s, 'pop', at, 0.5);
}

// ---------- the dog (pins read off the sheet) ----------
// pose 'sit' | 'stand'; heads: [[name, from, to]] ('happy' | 'hope' | 'sad'); size = height in px; tilt = body rotation (deg)
export function dog(s, { x, feet = FEET, size = 560, pose = 'sit', heads = [['hope', -1, 999]], at = -1, out, hops = [], tilt = 0, wag = 1, enter = 'none' }) {
  const D = P.dog, sit = pose === 'sit';
  const k = size / (sit ? 732 : 722), t = twos(s.t);
  let dx = 0, dy = 0;
  for (const [t0, d, hgt, run] of hops) { const T0 = s.time(t0); if (t >= T0 + d) dx += run; else if (t > T0) { const f = (t - T0) / d; dx += run * f; dy -= Math.sin(Math.PI * f) * hgt; } }
  const o = { at, out };
  const breathe = Math.sin(s.t * 3.1 + x) * 2.4 + Math.sin(twos(s.t) * 5.3) * 1.2;
  s.group({ x: x + dx, y: feet + dy, scale: k, rotate: tilt + breathe, at, out, enter }, () => {
    const L = sit ? { body: [-72.5, -232.5], neck: [15, -413], tail: [-238, -175] } : { body: [-71.5, -219.5], neck: [125, -403], tail: [-255, -398] };
    s.group({ x: L.tail[0], y: L.tail[1], rotate: Math.sin(s.t * 9 * wag) * 14 * wag, ...o }, () => img(s, D.tail, 62.5, -66, o));
    img(s, sit ? D.sit : D.stand, L.body[0], L.body[1], o);
    s.group({ x: L.neck[0], y: L.neck[1], rotate: Math.sin(s.t * 1.9 + x) * 4, ...o }, () => {
      for (const [nm, from, to] of heads) img(s, D[nm], 95, -126, { at: from, out: to, exit: 'none' });
    });
  });
}

// ---------- the professor ----------
// heads: [[name, from, to]] ('smile' | 'laugh' | 'sad'); arms(t) -> { lu, lf, ru, rf } extra degrees; size = height in px
export function prof(s, { x, feet = FEET, size = 760, heads = [['smile', -1, 999]], arms = () => ({}), at = -1, out, hops = [], enter = 'none', hat = true, tilt = 0 }) {
  const G = P.prof, k = size / 893, t = twos(s.t);
  let dx = 0, dy = 0;
  for (const [t0, d, hgt, run] of hops) { const T0 = s.time(t0); if (t >= T0 + d) dx += run; else if (t > T0) { const f = (t - T0) / d; dx += run * f; dy -= Math.sin(Math.PI * f) * hgt; } }
  const a = { lu: 0, lf: 0, ru: 0, rf: 0, ...arms(t) }, o = { at, out };
  s.group({ x: x + dx, y: feet + dy, scale: k, rotate: tilt + Math.sin(s.t * 2.3 + x) * 2.6, at, out, enter }, () => {
    img(s, G.body, 0.5, -274.5, o);
    s.group({ x: -130, y: -486, rotate: a.lu, ...o }, () => {
      s.group({ x: -65, y: 117, rotate: a.lf, ...o }, () => img(s, G.lf, 24, 80.5, o));
      img(s, G.lu, -30, 64, o);
    });
    s.group({ x: 130, y: -485, rotate: a.ru, ...o }, () => {
      s.group({ x: 80, y: 111, rotate: a.rf, ...o }, () => img(s, G.rf, -15.5, 81.5, o));
      img(s, G.ru, 40, 62.5, o);
    });
    s.group({ x: 0, y: -542, rotate: Math.sin(s.t * 1.6 + x) * 3, ...o }, () => {
      for (const [nm, from, to] of heads) img(s, G[nm], 0, -120, { at: from, out: to, exit: 'none' });
      if (hat) img(s, G.hat, 0, -258, o);
    });
  });
}


// ---------- captions: our own, in the sky above the characters, fixed while the camera moves ----------
// 1–3 words at a time from the narration's word timings; the word being spoken is red.
export function subs(s, { y = 330, size = 64 } = {}) {
  const words = (s.words || []).filter((w) => w.text && w.text.trim());
  if (!words.length) return;
  const chunks = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.,!?;:]$/.test(w.text) || cur.length === 3 || i === words.length - 1;
    if (end) { chunks.push(cur); cur = []; }
  });
  s.draw({ at: 0, camera: false, overlap: true, box: { x: 540, y, w: 960, h: size + 50 } }, (ctx) => {
    const t = s.t;
    let k = -1;
    for (let i = 0; i < chunks.length; i++) if (t >= chunks[i][0].start - 0.05) k = i;
    if (k < 0) return;
    const ch = chunks[k], last = ch[ch.length - 1];
    const next = chunks[k + 1];
    if (!next && t > last.end + 0.6) return;
    s.short.screen(() => {
      ctx.font = `${size}px ${F_SHOUT}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const parts = ch.map((w) => w.text.replace(/[*]/g, '').toUpperCase());
      const sp = size * 0.28, widths = parts.map((p) => ctx.measureText(p).width);
      const total = widths.reduce((a, b) => a + b, 0) + sp * (parts.length - 1);
      const pop = Math.min(1, (t - ch[0].start + 0.05) / 0.12), sc = 0.85 + 0.15 * pop;
      ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc); ctx.rotate(-0.015);
      const bw = total + 64, bh = size + 34;
      ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
      ctx.fillStyle = CARD; ctx.fillRect(-bw / 2, -bh / 2, bw, bh); ctx.shadowColor = 'transparent';
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      let x = -total / 2;
      parts.forEach((p, i) => {
        const w = ch[i], on = t >= w.start - 0.03 && t <= (ch[i + 1] ? ch[i + 1].start : w.end + 0.3);
        ctx.fillStyle = on ? RED : INK; ctx.fillText(p, x, 3); x += widths[i] + sp;
      });
      ctx.restore();
    });
  });
}
