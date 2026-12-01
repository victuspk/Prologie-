// The Christmas Truce of 1914: history on a map, with faceless silhouettes.
import * as K from './kit.js';
import europe from './assets/map.js';

const FRONT = ['nieuwpoort', 'ypres', 'ploegsteert', 'arras', 'soissons', 'reims', 'verdun', 'nancy', 'swiss'];
const VIEW = { fx: 470, fy: 520, k: 1.7 };
const COLD = { color: '#121a30', glow: '#ffd27a' };

function soldiers(s, { at = -1, out, gap = 230, size = 330, wave = false } = {}) {
  K.figure(s, 'soldier', { x: s.cx - gap, y: s.safe.bottom - 40, size, at, out, hat: 'cap', wave });
  K.figure(s, 'soldier', { x: s.cx + gap, y: s.safe.bottom - 40, size, at, out, flip: true, wave });
}

export default {
  hook(s) {
    s.camera([]);
    K.backdrop(s, { ...COLD, gy: s.safe.y + s.safe.h * 0.75 });
    K.floor(s, { at: -1, style: 'mud' });
    K.weather(s, { at: -1, kind: 'snow' });
    s.short.hook('They *stopped* the war', { kicker: 'Christmas 1914', y: s.safe.y + 120, at: -1 });
    soldiers(s, { at: -1, gap: 260, size: 300 });
    K.tree(s, { x: s.cx, y: s.safe.bottom - 40, size: 280, at: 'war' });
    s.short.sticker('No general *ordered* it', { x: s.cx, y: s.safe.y + 320, size: 50, at: '#why', overlap: true });
  },

  front(s) {
    s.camera([]);
    K.backdrop(s, { pattern: 'dots' });
    K.map(s, europe, { at: 0, view: VIEW });
    K.weather(s, { at: 0, kind: 'dust' });
    s.short.kicker('The Western Front', { x: s.cx, y: s.safe.y + 60, at: 'December' });
    K.mapLine(s, europe, FRONT, { view: VIEW, at: '#front', dur: 2.6, color: K.RED, width: 10 });
    const p = (n) => ({ x: s.cx + (europe.points[n][0] - VIEW.fx) * VIEW.k, y: s.full.h * 0.5 + (europe.points[n][1] - VIEW.fy) * VIEW.k });
    const y = p('ypres');
    s.text('British', { x: y.x - 200, y: y.y + 60, size: 52, bold: true, color: '#ffffff', bg: 'rgba(14,20,36,0.85)', padding: 12, radius: 10, at: 'places' });
    s.text('German', { x: y.x + 230, y: y.y - 40, size: 52, bold: true, color: '#ffffff', bg: 'rgba(14,20,36,0.85)', padding: 12, radius: 10, at: 'and#2' });
    s.short.sticker('Close enough to *shout*', { x: s.cx, y: s.safe.y + 190, size: 50, at: '#close', overlap: true });
    s.icon('megaphone', { x: s.safe.right - 110, y: s.safe.y + 330, size: 110, color: '#ffd27a', at: 'shout' });
  },

  eve(s) {
    s.camera([]);
    K.backdrop(s, { ...COLD, gy: s.safe.y + s.safe.h * 0.8 });
    K.floor(s, { at: 0, style: 'mud' });
    K.weather(s, { at: 0, kind: 'snow' });
    s.short.kicker('Christmas Eve', { x: s.cx, y: s.safe.y + 60, at: 'Eve' });
    K.figure(s, 'soldier', { x: s.cx - 300, y: s.safe.bottom - 40, size: 300, hat: 'cap', at: 'the#1' });
    K.figure(s, 'soldier', { x: s.cx + 300, y: s.safe.bottom - 40, size: 300, flip: true, at: 'the#1' });
    const row = Array.from({ length: 7 }, (_, i) => [s.cx + 30 + i * 60, s.safe.bottom - 55 - (i % 2) * 8]);
    K.candles(s, row, { at: '#candles' });
    K.tree(s, { x: s.cx + 130, y: s.safe.bottom - 60, size: 240, at: 'trenches' });
    s.icon('music', { x: s.cx + 250, y: s.safe.y + 260, size: 110, color: '#ffd27a', at: '#sing', float: 8 });
    s.short.sticker('Silent *night*', { x: s.cx + 120, y: s.safe.y + 400, size: 46, at: 'carols', overlap: true });
    s.icon('music-2', { x: s.cx - 250, y: s.safe.y + 260, size: 110, color: '#ffd27a', at: '#answer', float: 8 });
  },

  meet(s) {
    s.camera([]);
    K.backdrop(s, { color: '#2a3350', glow: '#ffe2a8', gy: s.safe.y + s.safe.h * 0.6 });
    K.weather(s, { at: -1, kind: 'dust' });
    K.floor(s, { at: 0, style: 'mud' });
    s.short.kicker('Christmas morning', { x: s.cx, y: s.safe.y + 60, at: 'morning' });
    soldiers(s, { at: 0, out: '#nomans', gap: 320, size: 300 });
    soldiers(s, { at: '#nomans', gap: 110, size: 330 });
    s.text("No man's land", { x: s.cx, y: s.safe.y + 180, size: 60, bold: true, color: '#ffffff', at: '#nomans' });
    const iy = s.safe.y + 360;
    s.icon('handshake', { x: s.cx, y: iy, size: 150, color: '#ffd27a', bg: 'circle', at: '#hands', out: '#gifts', exit: 'none' });
    s.icon('gift', { x: s.cx, y: iy, size: 150, color: K.RED, bg: 'circle', at: '#gifts', out: '#bury', exit: 'none' });
    s.icon('flower', { x: s.cx, y: iy, size: 150, color: '#c9d4ee', bg: 'circle', at: '#bury' });
  },

  ball(s) {
    s.camera([]);
    K.backdrop(s, { color: '#2a3350', glow: '#ffe2a8', gy: s.safe.y + s.safe.h * 0.6 });
    K.weather(s, { at: -1, kind: 'dust' });
    K.floor(s, { at: -1, style: 'mud' });
    soldiers(s, { at: -1, gap: 290, size: 300 });
    const base = s.safe.bottom - 60;
    s.draw({ at: 0, box: { x: s.cx, y: base - 150, w: 420, h: 300 } }, (ctx, life) => {
      const ph = (life.local * 0.9) % 2, f = ph < 1 ? ph : 2 - ph;
      const x = s.cx - 190 + f * 380, y = base - Math.sin(f * Math.PI) * 260;
      ctx.fillStyle = '#f4ecd8'; ctx.shadowColor = K.AMBER; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#1b2440'; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    });
    s.short.sticker('Even *football*', { x: s.cx, y: s.safe.y + 200, size: 60, at: 'football', overlap: true });
    s.short.kicker('Some accounts say', { x: s.cx, y: s.safe.y + 60, at: '#ball' });
  },

  end(s) {
    s.camera([]);
    K.backdrop(s, { ...COLD, gy: s.safe.y + s.safe.h * 0.8 });
    K.floor(s, { at: -1, style: 'mud' });
    K.weather(s, { at: -1, kind: 'snow' });
    K.tree(s, { x: s.cx, y: s.safe.bottom - 40, size: 300, at: -1 });
    s.short.flash('again#1', { color: '#7a1010', alpha: 0.45 });
    s.short.kicker('The fighting returned', { x: s.cx, y: s.safe.y + 60, at: 'again#1', out: '#once' });
    s.text('*Never* again like that', { x: s.cx, y: s.safe.y + 190, size: 56, bold: true, color: '#ffffff', at: '#never', out: '#once' });
    s.short.payoff({ tone: 'dark', icon: 'heart', title: 'For one Christmas, enemies chose peace', y: s.safe.y + 200, w: 760, at: 'Christmas' });
  },
};
