'use strict';
/* ===== رسومات أصلية مرسومة بالكود (بدون صور) ===== */
const INK = '#4b3557';
let c = null; // سياق الرسم الحالي
const PC = new Map();
const path = d => { let p = PC.get(d); if (!p) PC.set(d, p = new Path2D(d)); return p; };
function P(d, fill, stroke, lw) {
  const p = path(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(p); }
}
function E(x, y, rx, ry, fill, stroke, lw, rot) {
  c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry === undefined || ry === null ? rx : ry), rot || 0, 0, 7);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
}
function RR(x, y, w, h, r, fill, stroke, lw) {
  if (w <= 0 || h <= 0) return;
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
}
function at(x, y, s, fn, rot, sy) { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, sy === undefined ? s : sy); fn(); c.restore(); }
function starPath(r, r2, n) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r2 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  c.closePath();
}
const mix = (a, b, t) => {
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b);
  return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')';
};
const grey = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); const g = Math.round(v[0] * .3 + v[1] * .55 + v[2] * .15); const q = Math.min(235, g + 12).toString(16).padStart(2, '0'); return '#' + q + q + q; };
const JPF = '"UD Digi Kyokasho N-B","UD Digi Kyokasho N-R",Klee,"Klee One","YuKyokasho","Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic",Meiryo,sans-serif';
function kanaText(t, x, y, size, fill, halo) {
  c.font = '700 ' + size + 'px ' + JPF; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
  if (halo) { c.strokeStyle = halo; c.lineWidth = size * .22; c.lineJoin = 'round'; c.strokeText(t, x, y); }
  c.fillStyle = fill; c.fillText(t, x, y);
}

/* ---------- وجوه مشتركة ---------- */
function eyes(x, y, gap, r, o) {
  o = o || {};
  for (const s of [-1, 1]) {
    const ex = x + s * gap;
    if (o.blink || o.happy) {
      c.beginPath(); c.strokeStyle = INK; c.lineWidth = Math.max(2, r * .45); c.lineCap = 'round';
      if (o.happy) c.arc(ex, y + r * .4, r, Math.PI * 1.1, Math.PI * 1.9); else c.arc(ex, y - r * .3, r, Math.PI * .15, Math.PI * .85);
      c.stroke();
    } else {
      E(ex, y, r * .82, r, '#3a2a48'); E(ex + r * .25, y - r * .35, r * .32, r * .36, '#fff'); E(ex - r * .25, y + r * .4, r * .16, r * .16, '#fff');
    }
  }
}
function smile(x, y, w, open) {
  c.lineCap = 'round';
  if (open) { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * 2.1, x + w, y); c.closePath(); c.fillStyle = '#b8405c'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
  else { c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w, x + w, y); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); }
}
const cheeks = (x, y, gap, r, col) => { c.globalAlpha *= .75; E(x - gap, y, r, r * .65, col || '#ff9fb0'); E(x + gap, y, r, r * .65, col || '#ff9fb0'); c.globalAlpha /= .75; };

/* ---------- نور البطلة: القدمان عند (0,0) والارتفاع حوالي 118 ---------- */
function drawNour(o) {
  const t = o.t, w = o.walk ? Math.sin(t * 11) : 0, bob = o.walk ? Math.abs(Math.cos(t * 11)) * 3 : Math.sin(t * 2.2) * 1.2;
  const air = o.air;
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (!air) { c.globalAlpha = .18; E(0, 1, 27, 6, '#201030'); c.globalAlpha = 1; }
  // الساقان
  for (const s of [-1, 1]) {
    const a = air ? s * .5 : s * w * .6;
    at(s * 7, -22, 1, () => { RR(-5, 0, 10, 16, 4, '#fff3e6', INK, 2.5); P('M-6 13 q0 -3 4 -3 h5 q8 2 8 9 q0 3 -3 3 h-11 q-3 0 -3 -3z', '#e9574f', INK, 2.5); }, a);
  }
  c.translate(0, -bob);
  // الذراع الخلفية
  at(-13, -48, 1, () => RR(-5, 0, 10, 20, 5, '#1fa39a', INK, 2.5), air ? 2.2 : .35 - w * .6);
  // الضفيرتان
  at(-26, -84, 1, () => { E(-5, 12, 10, 13, '#5b3a4e', INK, 2.5); E(-7, 30, 7, 9, '#5b3a4e', INK, 2.5); E(-5, 21, 5, 4, '#ffcf3f', INK, 2); }, .2 + w * .12 + Math.sin(t * 2) * .05);
  // الرداء
  P('M-15 -56 Q-27 -32 -26 -19 Q0 -11 26 -19 Q27 -32 15 -56Z', '#27bdb0', INK, 3);
  P('M-25 -25 Q0 -16 25 -25 L26 -19 Q0 -11 -26 -19Z', '#ffe08a', INK, 2);
  E(-10, -33, 3, 3, '#a9f0e6'); E(9, -37, 3, 3, '#a9f0e6'); E(1, -28, 2.5, 2.5, '#a9f0e6');
  // الوشاح
  P('M-15 -58 Q0 -47 15 -58 L14 -50 Q0 -41 -14 -50Z', '#ffcf3f', INK, 2.5);
  // الرأس
  const hy = -84;
  E(0, hy - 1, 33, 32, '#5b3a4e', INK, 3);
  E(3, hy + 4, 28, 25, '#ffdcbf');
  P('M-27 -82 Q-30 -116 2 -117 Q33 -115 32 -82 Q26 -92 20 -100 Q8 -91 -6 -97 Q-16 -92 -20 -84 Q-24 -78 -27 -82Z', '#6d4760');
  c.globalAlpha = .35; P('M-16 -106 Q0 -115 15 -108 Q0 -110 -14 -101Z', '#fff'); c.globalAlpha = 1;
  at(21, -104, 1, () => { starPath(9, 4.5, 5); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }, .25);
  eyes(6, hy + 4, 11, 6, { blink: o.blink, happy: o.happy });
  cheeks(6, hy + 14, 18, 5);
  smile(6, hy + 13, 5, o.happy || o.talk);
  // الفانوس والذراع الأمامية
  const ar = o.cheer ? -2.5 : air ? -1.9 : -.75 + w * .25;
  at(13, -50, 1, () => {
    c.strokeStyle = '#9a6a43'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(0, 18); c.lineTo(0, 42); c.stroke();
    at(0, 42, 1, () => {
      const g = c.createRadialGradient(0, 8, 2, 0, 8, 30); g.addColorStop(0, 'rgba(255,230,120,.85)'); g.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = g; c.fillRect(-32, -24, 64, 64);
      E(0, 9, 9, 10, '#ffe87a', INK, 2.5); RR(-5, -3, 10, 4, 2, '#e9574f', INK, 2); RR(-5, 17, 10, 4, 2, '#e9574f', INK, 2);
    }, -ar);
    RR(-5, -2, 10, 20, 5, '#27bdb0', INK, 2.5); E(0, 19, 5, 5, '#ffdcbf', INK, 2.2);
  }, ar);
}

/* ---------- موتشي الرفيق ---------- */
function drawHat(id) {
  if (id === 'leaf') P('M0 -24 Q-3 -36 -16 -38 Q-15 -26 0 -24 Q4 -38 17 -42 Q18 -28 0 -24Z', '#6cc644', INK, 2.3);
  if (id === 'flower') at(0, -30, .32, () => ICON.hana());
  if (id === 'straw') { E(0, -21, 31, 7, '#f3cf7a', INK, 2.3); P('M-16 -22 Q-15 -42 0 -42 Q15 -42 16 -22 Q0 -17 -16 -22Z', '#f9dd94', INK, 2.3); P('M-16 -26 Q0 -21 16 -26 L16 -22 Q0 -17 -16 -22Z', '#e9574f'); }
  if (id === 'bow') { P('M0 -28 L-20 -40 Q-24 -28 -19 -18Z M0 -28 L20 -40 Q24 -28 19 -18Z', '#ff6fa3', INK, 2.3); E(0, -28, 6, 6, '#ff9cc2', INK, 2.3); }
  if (id === 'chef') { P('M-15 -20 L-16 -33 Q-30 -40 -18 -50 Q-12 -62 2 -56 Q18 -62 21 -48 Q29 -38 16 -33 L15 -20 Q0 -15 -15 -20Z', '#fff', INK, 2.3); }
  if (id === 'crown') { P('M-18 -20 L-21 -42 L-10 -32 L0 -47 L10 -32 L21 -42 L18 -20 Q0 -14 -18 -20Z', '#ffcf3f', INK, 2.3); E(0, -27, 3.5, 3.5, '#f0453f'); E(-11, -26, 2.5, 2.5, '#3b82f0'); E(11, -26, 2.5, 2.5, '#3fb559'); }
}
function drawMochi(o) {
  const t = o.t, sq = 1 + Math.sin(t * 3.4) * .045;
  c.lineJoin = 'round'; c.save(); c.scale(2 - sq, sq);
  P('M-27 6 Q-31 -24 0 -25 Q31 -24 27 6 Q26 20 0 20 Q-26 20 -27 6Z', '#fffdf7', INK, 2.8);
  c.globalAlpha *= .5; P('M-24 8 Q-20 18 0 18 Q20 18 24 8 Q18 13 0 13 Q-18 13 -24 8Z', '#ffd9e6'); c.globalAlpha /= .5;
  eyes(0, -3, 10, 4.3, { blink: o.blink, happy: o.happy }); cheeks(0, 4, 17, 4.5); smile(0, 2, 4, o.talk || o.happy);
  E(-29, 4 + Math.sin(t * 5) * 2, 5, 4, '#fffdf7', INK, 2.3); E(29, 4 - Math.sin(t * 5) * 2, 5, 4, '#fffdf7', INK, 2.3);
  drawHat(o.hat || 'leaf'); c.restore();
}

/* ---------- أيقونات الكلمات: داخل مربع 100×100 مركزه (0,0) ---------- */
const lw = 3.2;
function critter(o) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (o.tail) o.tail();
  P('M-22 44 Q-29 8 0 8 Q29 8 22 44 Q0 50 -22 44Z', o.col, INK, lw);
  if (o.belly) E(0, 32, 12, 13, o.belly);
  E(-12, 45, 9, 5, o.paw || o.col, INK, 2.6); E(12, 45, 9, 5, o.paw || o.col, INK, 2.6);
  if (o.ears) o.ears();
  E(0, -10, 32, 27, o.col, INK, lw);
  if (o.mask) o.mask();
  eyes(0, -11, 13, 5.6, o.face); cheeks(0, 0, 21, 5);
  if (o.nose) o.nose(); else { E(0, -3, 3.6, 2.6, INK); smile(-3.5, 1, 3.5); smile(3.5, 1, 3.5); }
}
const ICON = {
  inu(f) { critter({ face: f, col: '#e8a860', belly: '#fff1dc', paw: '#fff1dc', tail: () => P('M18 34 Q42 30 36 10 Q30 2 25 10 Q30 22 14 26Z', '#e8a860', INK, lw), ears: () => { P('M-26 -24 Q-46 -26 -40 4 Q-30 8 -24 -8Z', '#a86a38', INK, lw); P('M26 -24 Q46 -26 40 4 Q30 8 24 -8Z', '#a86a38', INK, lw); }, mask: () => E(0, 2, 15, 12, '#fff1dc') }); },
  neko(f) {
    critter({ face: f, col: '#ffb45e', belly: '#fff4e0', paw: '#fff4e0', tail: () => { c.strokeStyle = INK; c.lineWidth = 13; c.stroke(path('M16 38 Q44 38 38 12')); c.strokeStyle = '#ffb45e'; c.lineWidth = 7.5; c.stroke(path('M16 38 Q44 38 38 12')); }, ears: () => { P('M-30 -20 L-30 -46 L-8 -33Z M30 -20 L30 -46 L8 -33Z', '#ffb45e', INK, lw); P('M-26 -26 L-26 -38 L-15 -31Z M26 -26 L26 -38 L15 -31Z', '#ff9fb0'); }, mask: () => { P('M-3 -37 h6 l-1 11 h-4z M-14 -34 l5 -1 l2 9 l-4 1z M14 -34 l-5 -1 l-2 9 l4 1z', '#e08934'); } });
    c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(path('M-27 -2 L-42 -5 M-27 3 L-42 5 M27 -2 L42 -5 M27 3 L42 5'));
  },
  usagi(f) { critter({ face: f, col: '#fff6f8', belly: '#ffe3ea', tail: () => E(24, 36, 8, 8, '#fff', INK, 2.6), ears: () => { P('M-16 -28 Q-28 -58 -14 -60 Q0 -58 -3 -30Z M16 -28 Q28 -58 14 -60 Q0 -58 3 -30Z', '#fff6f8', INK, lw); P('M-13 -32 Q-20 -53 -13 -54 Q-6 -52 -7 -33Z M13 -32 Q20 -53 13 -54 Q6 -52 7 -33Z', '#ffb3c6'); }, nose: () => { E(0, -3, 3.4, 2.5, '#f2718d'); smile(-3, 0, 3); smile(3, 0, 3); } }); },
  tori(f) {
    c.lineJoin = 'round'; P('M-9 36 v10 M9 36 v10 M-15 47 h11 M4 47 h11', null, '#f08a2c', 4);
    P('M26 14 L48 2 L44 18 L50 26 L26 28Z', '#3f8fe0', INK, lw);
    P('M-34 2 Q-34 -38 0 -38 Q34 -38 34 4 Q34 38 0 38 Q-34 38 -34 2Z', '#63b8ff', INK, lw); E(0, 18, 20, 17, '#fff7df');
    P('M28 0 Q40 16 22 28 Q14 14 28 0Z M-28 0 Q-40 16 -22 28 Q-14 14 -28 0Z', '#3f8fe0', INK, 2.6);
    P('M0 -37 Q-10 -50 -2 -52 Q2 -46 3 -40 Q8 -52 13 -46 Q12 -38 4 -36Z', '#3f8fe0', INK, 2.4);
    eyes(0, -12, 14, 5.6, f); cheeks(0, -2, 22, 5); P('M-7 -6 Q0 -11 7 -6 Q3 5 0 5 Q-3 5 -7 -6Z', '#ffb02e', INK, 2.4);
  },
  sakana(f) {
    c.lineJoin = 'round'; P('M22 0 L48 -24 Q42 0 48 24Z', '#ff8a4c', INK, lw); P('M-8 -24 Q4 -42 20 -20Z M-4 24 Q6 38 16 20Z', '#ff8a4c', INK, lw);
    P('M-46 2 Q-30 -30 2 -27 Q24 -22 32 0 Q24 24 2 28 Q-30 30 -46 2Z', '#ffa869', INK, lw);
    P('M-6 -26 Q6 0 -6 27 L4 27 Q16 0 4 -26Z', '#fff3e0'); P('M-46 2 Q-30 -30 2 -27 Q24 -22 32 0 Q24 24 2 28 Q-30 30 -46 2Z', null, INK, lw);
    if (f && f.happy) eyes(-25, -3, 0, 6, f); else { E(-25, -4, 6, 7, '#3a2a48'); E(-23, -7, 2.3, 2.5, '#fff'); } E(-20, 9, 5, 3, '#ff8fa3'); smile(-34, 8, 4);
  },
  kani(f) {
    c.lineJoin = 'round'; c.lineCap = 'round'; P('M-24 24 L-38 34 M-18 30 L-28 43 M24 24 L38 34 M18 30 L28 43 M-28 4 L-38 -10 M28 4 L38 -10', null, INK, 8); P('M-24 24 L-38 34 M-18 30 L-28 43 M24 24 L38 34 M18 30 L28 43 M-28 4 L-38 -10 M28 4 L38 -10', null, '#f2604f', 4);
    P('M-38 -8 Q-54 -22 -42 -40 L-37 -28 L-27 -38 Q-20 -18 -38 -8Z M38 -8 Q54 -22 42 -40 L37 -28 L27 -38 Q20 -18 38 -8Z', '#f2604f', INK, lw);
    P('M-12 -6 V-20 M12 -6 V-20', null, INK, 4); E(0, 12, 34, 23, '#f2604f', INK, lw); E(-12, -24, 8, 8, '#fff', INK, 2.6); E(12, -24, 8, 8, '#fff', INK, 2.6); eyes(0, -24, 12, 4.4, f); cheeks(0, 12, 21, 5, '#ffb0a0'); smile(0, 12, 7, 1);
  },
  tako(f) {
    c.lineJoin = 'round'; for (const x of [-30, -11, 11, 30]) P(`M${x - 9} 14 Q${x - 13} 42 ${x} 44 Q${x + 13} 42 ${x + 9} 14Z`, '#f37a8c', INK, lw);
    P('M-38 20 Q-44 -42 0 -44 Q44 -42 38 20 Q20 28 0 22 Q-20 28 -38 20Z', '#f37a8c', INK, lw); E(-16, -28, 8, 5, '#ffb3be', null, 0, -.5); eyes(0, -6, 15, 6, f); cheeks(0, 6, 25, 5, '#ff4f72'); E(0, 7, 5, 5.5, '#b8405c', INK, 2.3);
  },
  ie() { c.lineJoin = 'round'; RR(16, -40, 11, 22, 2, '#a86a52', INK, lw); RR(-32, -8, 64, 52, 5, '#fff0d4', INK, lw); P('M-46 -4 L0 -44 L46 -4 Q46 2 40 2 L-40 2 Q-46 2 -46 -4Z', '#f0605a', INK, lw); RR(-9, 14, 18, 30, 8, '#9a6a43', INK, lw); E(5, 30, 1.8, 1.8, '#ffd23f'); RR(-27, 12, 13, 13, 3, '#9be0ff', INK, 2.4); RR(14, 12, 13, 13, 3, '#9be0ff', INK, 2.4); },
  kao() { E(0, 2, 40, 38, '#5b3a4e', INK, lw); E(0, 7, 34, 31, '#ffdcbf'); P('M-37 2 Q-38 -36 0 -37 Q38 -36 37 2 Q26 -8 20 -20 Q6 -10 -12 -17 Q-22 -12 -37 2Z', '#6d4760'); eyes(0, 7, 14, 6.5); cheeks(0, 18, 22, 6); smile(0, 18, 8, 1); },
  isu() { c.lineJoin = 'round'; P('M-22 14 L-26 46 M22 14 L26 46 M-14 14 V36 M14 14 V36', null, INK, 9); P('M-22 14 L-26 46 M22 14 L26 46 M-14 14 V36 M14 14 V36', null, '#c98a4f', 4.5); RR(-22, -46, 44, 54, 9, '#e0a566', INK, lw); RR(-13, -36, 26, 32, 6, '#ffd9a0', INK, 2.3); RR(-29, 4, 58, 13, 6, '#f0605a', INK, lw); },
  kasa() { c.lineJoin = 'round'; c.lineCap = 'round'; P('M0 -40 V32 Q0 44 10 44 Q19 44 19 34', null, INK, 8); P('M0 -40 V32 Q0 44 10 44 Q19 44 19 34', null, '#d79a52', 3.6); P('M-46 4 Q-44 -38 0 -40 Q44 -38 46 4 Q38 -6 30 3 Q22 -6 15 3 Q7 -6 0 3 Q-7 -6 -15 3 Q-22 -6 -30 3 Q-38 -6 -46 4Z', '#ff6f91', INK, lw); P('M0 -40 Q-20 -24 -15 3 Q-7 -6 0 3 Q7 -6 15 3 Q20 -24 0 -40Z', '#ffd0dc', INK, 2.3); },
  hana() { c.lineJoin = 'round'; for (let i = 0; i < 5; i++) at(0, 0, 1, () => P('M0 -8 Q-22 -26 -12 -43 Q-5 -44 0 -37 Q5 -44 12 -43 Q22 -26 0 -8Z', '#ff9cc2', INK, lw), i * Math.PI * .4); E(0, 0, 11, 11, '#ffd23f', INK, lw); },
  ringo() { c.lineJoin = 'round'; P('M0 -22 Q-20 -36 -36 -18 Q-48 4 -28 34 Q-16 48 0 40 Q16 48 28 34 Q48 4 36 -18 Q20 -36 0 -22Z', '#f0453f', INK, lw); P('M0 -20 Q0 -34 6 -44', null, INK, 5); P('M4 -32 Q16 -50 32 -42 Q24 -26 4 -32Z', '#6cc644', INK, 2.6); E(-22, -6, 6, 11, 'rgba(255,255,255,.55)', null, 0, .4); },
  ichigo() { c.lineJoin = 'round'; P('M0 46 Q-40 20 -38 -10 Q-34 -28 0 -24 Q34 -28 38 -10 Q40 20 0 46Z', '#ff4f63', INK, lw); for (const [x, y] of [[-20, -4], [0, -6], [20, -4], [-12, 10], [11, 10], [0, 24]]) E(x, y, 2.2, 3.6, '#ffe27a'); P('M0 -20 L-30 -18 L-20 -30 L-30 -42 L-10 -36 L0 -48 L10 -36 L30 -42 L20 -30 L30 -18Z', '#58b947', INK, 2.8); },
  mizu() { c.lineJoin = 'round'; P('M-30 -40 L30 -40 L22 42 Q0 48 -22 42Z', '#e8f8ff', INK, lw); P('M-27 -16 Q-14 -24 0 -16 Q14 -8 27 -16 L21 39 Q0 44 -21 39Z', '#5cc0f5'); E(-10, 6, 4, 4, '#bfeaff'); E(8, 18, 5, 5, '#bfeaff'); E(3, -3, 3, 3, '#bfeaff'); P('M-30 -40 L30 -40 L22 42 Q0 48 -22 42Z', null, INK, lw); E(0, -40, 30, 5, '#fff', INK, 2.6); },
  onigiri() { c.lineJoin = 'round'; P('M0 -42 Q12 -42 22 -24 L42 18 Q48 38 30 40 L-30 40 Q-48 38 -42 18 L-22 -24 Q-12 -42 0 -42Z', '#fffdf7', INK, lw); RR(-17, 8, 34, 32, 3, '#3f5a48', INK, lw); eyes(0, -7, 10, 4); cheeks(0, 0, 17, 4); },
  tamago() { c.lineJoin = 'round'; P('M0 -42 Q30 -34 32 8 Q32 42 0 43 Q-32 42 -32 8 Q-30 -34 0 -42Z', '#fff1dc', INK, lw); E(-12, -14, 6, 12, '#fff', null, 0, .3); P('M-31 18 L-20 10 L-10 20 L0 10 L10 20 L20 10 L31 18 Q28 42 0 43 Q-28 42 -31 18Z', '#ffdca8', INK, 2.3); },
  hoshi(f) { c.lineJoin = 'round'; at(0, 4, 1, () => { starPath(46, 25, 5); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw + 1; c.stroke(); eyes(0, -1, 11, 5, f); cheeks(0, 8, 17, 4, '#ff9a5c'); smile(0, 7, 5); }); },
  tsuki(f) { c.lineJoin = 'round'; P('M14 -44 Q-34 -40 -36 4 Q-32 44 14 44 Q34 42 40 26 Q4 30 0 -4 Q-2 -30 14 -44Z', '#ffe58a', INK, lw + .5); E(-19, 0, 4, 5, '#3a2a48'); E(-17.5, -2, 1.5, 1.7, '#fff'); E(-16, 12, 5, 3, '#ffb36b'); smile(-10, 11, 4); },
  konnichiwa() { at(0, -2, 1, () => { for (let i = 0; i < 10; i++) at(0, 0, 1, () => P('M-6 -31 L0 -46 L6 -31Z', '#ffb02e', INK, 2.3), i * Math.PI / 5); E(0, 0, 29, 29, '#ffd84d', INK, lw); eyes(0, -3, 11, 5.5); cheeks(0, 7, 18, 5, '#ff9a5c'); smile(0, 6, 8, 1); }); wave(36, 30); },
  arigatou() { P('M0 42 Q-48 12 -44 -14 Q-38 -40 -14 -36 Q-4 -34 0 -22 Q4 -34 14 -36 Q38 -40 44 -14 Q48 12 0 42Z', '#ff6f91', INK, lw); eyes(0, -8, 13, 5.5, { happy: 1 }); cheeks(0, 2, 22, 5, '#ffc0cf'); smile(0, 2, 6, 1); },
  oyasumi() { at(-6, 4, .92, () => { P('M14 -44 Q-34 -40 -36 4 Q-32 44 14 44 Q34 42 40 26 Q4 30 0 -4 Q-2 -30 14 -44Z', '#ffe58a', INK, lw); eyes(-17, 0, 6, 4, { blink: 1 }); smile(-14, 11, 4); }); c.font = '900 24px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#7f8cff'; c.fillText('z', 18, -6); c.font = '900 32px sans-serif'; c.fillText('Z', 34, -20); },
  itadakimasu() { c.lineJoin = 'round'; P('M-8 -40 Q-16 -30 -8 -22 M10 -42 Q2 -32 10 -24', null, '#c9b8d8', 4.5); E(0, -6, 38, 12, '#fffdf7', INK, lw); P('M-40 -4 Q-38 38 0 40 Q38 38 40 -4 Q0 12 -40 -4Z', '#e9574f', INK, lw); P('M-36 12 Q0 30 36 12', null, '#ffd23f', 4); c.lineCap = 'round'; P('M14 -10 L44 -42 M24 -8 L50 -34', null, INK, 6); P('M14 -10 L44 -42 M24 -8 L50 -34', null, '#d79a52', 2.8); },
  oishii() { E(0, 0, 40, 38, '#ffe08a', INK, lw); eyes(0, -8, 15, 7, { happy: 1 }); cheeks(0, 6, 25, 7); P('M-18 8 Q0 34 18 8Z', '#b8405c', INK, lw); P('M-6 18 Q4 12 12 20 Q8 30 0 26Z', '#ff8fa3'); }
};
function wave(x, y) { at(x, y, 1, () => { c.lineCap = 'round'; P('M-9 9 Q-15 -4 -9 -6 L-5 -2 L-6 -15 Q-3 -19 0 -15 L2 -6 L4 -14 Q8 -17 10 -12 L9 2 Q8 14 -2 14Z', '#ffdcbf', INK, 2.5); }, .2); }
function numIcon(n, mode) {
  // بطاقة عدد: أصداف أو نجوم
  RR(-46, -46, 92, 92, 18, mode === 'star' ? '#3d3a86' : '#fff4d6', INK, lw);
  const cols = n <= 2 ? n : n <= 4 ? 2 : n <= 9 ? 3 : 4, rows = Math.ceil(n / cols), s = Math.min(76 / cols, 76 / rows);
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), inRow = r === rows - 1 ? n - r * cols : cols;
    const x = (i % cols - (inRow - 1) / 2) * s, y = (r - (rows - 1) / 2) * s;
    at(x, y, s / 104, mode === 'star' ? ICON.hoshi : shell);
  }
}
function shell() { c.lineJoin = 'round'; P('M0 40 Q-14 40 -16 28 Q-50 10 -40 -18 Q-34 -34 -20 -32 Q-10 -46 0 -40 Q10 -46 20 -32 Q34 -34 40 -18 Q50 10 16 28 Q14 40 0 40Z', '#ffb3c6', INK, 4.5); P('M0 26 V-26 M-10 24 Q-20 0 -22 -18 M10 24 Q20 0 22 -18', null, '#e8708f', 4.5); }
function paintIcon(col) { c.lineJoin = 'round'; P('M-40 6 Q-50 -22 -24 -28 Q-16 -48 6 -40 Q30 -46 34 -22 Q52 -8 40 12 Q40 32 18 30 Q12 46 -6 38 Q-30 44 -32 22 Q-42 18 -40 6Z', col, INK, lw); E(-14, -18, 9, 6, 'rgba(255,255,255,.55)', null, 0, -.5); }
function wordIcon(id, o) {
  const w = WORDS[id];
  if (!w) { kanaText(id, 0, 2, 76, '#6b3fa0', '#fff'); return; }
  c.lineCap = 'butt';
  if (w.k === 'num') numIcon(w.n, w.n > 5 ? 'star' : 'shell'); else if (w.k === 'color') paintIcon(w.c); else ICON[id](o);
}

/* ---------- شخصيات الطريق ---------- */
function hedgehog(f) {
  c.lineJoin = 'round'; c.beginPath();
  for (let i = 0; i <= 18; i++) { const a = Math.PI * (1 + i / 18), r = i % 2 ? 40 : 50; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, 22 + Math.sin(a) * r * 1.15); }
  c.lineTo(38, 44); c.quadraticCurveTo(0, 50, -38, 44); c.closePath(); c.fillStyle = '#a9744f'; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
  P('M-30 18 Q-28 -12 0 -12 Q28 -12 30 18 Q30 46 0 46 Q-30 46 -30 18Z', '#ffe6c8', INK, 2.6); eyes(0, 10, 12, 5.4, f); cheeks(0, 21, 20, 5); E(0, 17, 4.4, 3.4, INK); smile(0, 23, 5, f && f.talk);
}
/* ---------- أصدقاء الجزر الكبار (الأقدام عند 0) ---------- */
const FRIEND = {
  snail(t, f) {
    c.lineJoin = 'round'; P('M-110 0 Q-120 -26 -84 -26 L50 -28 Q72 -34 70 -78 Q72 -112 104 -110 Q136 -106 132 -70 Q128 -4 78 0Z', '#ffe0a8', INK, 4);
    at(88, -106, 1, () => { P('M-6 2 Q-14 -26 -12 -38 M22 2 Q28 -26 28 -38', null, INK, 8); P('M-6 2 Q-14 -26 -12 -38 M22 2 Q28 -26 28 -38', null, '#ffe0a8', 3.5); E(-12, -42, 7, 7, '#ff9cc2', INK, 3); E(28, -42, 7, 7, '#ff9cc2', INK, 3); }, Math.sin(t * 2) * .05);
    eyes(102, -78, 13, 7, f); cheeks(102, -64, 22, 6); smile(102, -66, 7, f.happy);
    E(-22, -82, 76, 72, '#ff9cc2', INK, 4); E(-22, -78, 55, 51, '#ffc4da', INK, 3); E(-20, -74, 34, 31, '#ff9cc2', INK, 3); E(-18, -70, 15, 14, '#ffe3ee', INK, 3);
    for (const [x, y] of [[-70, -120], [-10, -146], [40, -112], [-88, -70]]) at(x, y, .26, ICON.hana);
    P('M-60 -136 Q-40 -152 -14 -152', null, 'rgba(255,255,255,.7)', 7);
  },
  whale(t, f) {
    c.lineJoin = 'round'; P('M-92 -60 Q-140 -70 -146 -116 Q-120 -118 -108 -100 Q-104 -124 -78 -128 Q-74 -90 -74 -60Z', '#4d8fe0', INK, 4);
    P('M-100 -40 Q-100 -130 10 -134 Q120 -134 124 -56 Q124 0 20 0 Q-90 0 -100 -40Z', '#63a8f5', INK, 4); P('M122 -62 Q124 0 20 0 Q-62 0 -88 -24 Q10 -14 122 -62Z', '#eaf6ff', INK, 3);
    P('M-20 -6 Q-36 24 4 20 Q20 8 14 -8Z', '#4d8fe0', INK, 4);
    if (f.happy) { c.lineCap = 'round'; for (const s of [-1, 0, 1]) P(`M10 -138 Q${10 + s * 16} -178 ${10 + s * 34} ${-168 + Math.abs(s) * 14 + Math.sin(t * 6) * 4}`, null, '#a6e4ff', 9); }
    eyes(74, -74, 26, 8, f); cheeks(74, -54, 38, 9); smile(74, -56, 9, f.happy);
  },
  chameleon(t, f) {
    const cols = ['#58c878', '#ffd24d', '#ff8a5c', '#e76fc0', '#6aa8ff'], h = f.happy ? Math.floor(t * 2) % 5 : f.k > .5 ? 0 : -1, C = h < 0 ? '#b9b9b9' : cols[h];
    c.lineJoin = 'round'; c.lineCap = 'round'; const tail = 'M-70 -34 Q-128 -32 -124 -78 Q-118 -104 -94 -98 Q-76 -88 -86 -72 Q-96 -64 -102 -76'; P(tail, null, INK, 25); P(tail, null, C, 18);
    for (const x of [-52, -14, 34]) RR(x, -28, 22, 30, 9, C, INK, 4);
    P('M-84 -40 Q-70 -110 0 -106 Q30 -104 48 -84 L66 -24 Q0 -8 -66 -18 Q-84 -24 -84 -40Z', C, INK, 4);
    P('M-62 -76 Q-50 -98 -34 -98 L-44 -24 L-60 -24Z M-18 -104 L-4 -104 L-12 -18 L-26 -20Z', 'rgba(255,255,255,.35)');
    P('M34 -60 Q22 -140 76 -142 Q134 -138 132 -86 Q128 -44 84 -44 Q48 -42 34 -60Z', C, INK, 4); P('M40 -112 Q30 -152 62 -156 Q82 -150 88 -140', C, INK, 4);
    eyes(88, -96, 19, 9, f); cheeks(88, -76, 31, 7); smile(88, -76, 9, f.happy);
  },
  frog(t, f) {
    c.lineJoin = 'round'; E(-56, -10, 34, 13, '#4fae55', INK, 4); E(56, -10, 34, 13, '#4fae55', INK, 4);
    P('M-62 -12 Q-74 -96 0 -98 Q74 -96 62 -12 Q0 2 -62 -12Z', '#6cc868', INK, 4); P('M-40 -60 L40 -60 L46 -10 Q0 0 -46 -10Z', '#fffdf7', INK, 3); P('M-10 -48 h20 v8 h-20z', '#ffcf3f', INK, 2.4);
    E(-36, -152, 20, 20, '#6cc868', INK, 4); E(36, -152, 20, 20, '#6cc868', INK, 4); E(0, -118, 68, 42, '#6cc868', INK, 4); E(-36, -153, 13, 13, '#fff'); E(36, -153, 13, 13, '#fff');
    eyes(0, -152, 36, 8.5, f); cheeks(0, -110, 44, 9); c.lineCap = 'round'; if (f.happy) { P('M-26 -112 Q0 -76 26 -112Z', '#b8405c', INK, 3.5); } else P('M-28 -110 Q0 -96 28 -110', null, INK, 4);
    at(0, -134, 1.15, () => drawHat('chef'));
  },
  moonbun(t, f) {
    c.globalAlpha = .55; E(0, -84, 128, 128, '#fff2b0'); c.globalAlpha = 1; at(0, -62, 1.5, () => ICON.usagi(f));
    at(0, -24, .5, () => { starPath(30, 15, 5); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); });
  }
};

/* ---------- خلفيات العوالم ---------- */
const PAL = {
  forest: { sky: ['#a5e0ff', '#e9f6ff', '#ffeaf3'], far: '#bfe6cf', mid: '#96d3a6', top: '#8ad672', top2: '#6fc25b', dirt: '#d7a777', dirt2: '#c08f60', water: '#5cc0f5' },
  beach: { sky: ['#6fd0ff', '#c4efff', '#fff6dd'], far: '#8fe0e4', mid: '#45b9e6', top: '#ffe6a6', top2: '#f7d284', dirt: '#f5cf85', dirt2: '#e8b865', water: '#3fb2ec' },
  color: { sky: ['#9ddcff', '#ffe9c9', '#ffd3e4'], far: '#c9a8f5', mid: '#ffb38a', top: '#9fdd62', top2: '#7fc847', dirt: '#eaa27c', dirt2: '#d58662', water: '#6cc3f7' },
  food: { sky: ['#ff9d76', '#ffc98f', '#fff0c4'], far: '#c08ac0', mid: '#e58f86', top: '#e6c79d', top2: '#d3ae7f', dirt: '#b98563', dirt2: '#a06f51', water: '#58b3e0' },
  star: { sky: ['#15164a', '#37327f', '#7a5bb0'], far: '#453f92', mid: '#5b52ad', top: '#9a8df0', top2: '#7f70da', dirt: '#5d52b0', dirt2: '#4a4196', water: '#4a7be0' }
};
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
function cloud(x, y, s, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, 22 * s, 0, 7); c.arc(x + 26 * s, y - 10 * s, 27 * s, 0, 7); c.arc(x + 56 * s, y, 21 * s, 0, 7); c.rect(x, y, 56 * s, 21 * s); c.fill(); }
function hills(cam, k, y, amp, col, seed, VW, VH) {
  c.fillStyle = col; c.beginPath(); c.moveTo(-5, VH);
  for (let x = -5; x <= VW + 20; x += 20) { const q = (x + cam * k) / 170 + seed; c.lineTo(x, y - amp * (.5 + .35 * Math.sin(q) + .25 * Math.sin(q * 2.3 + 1))); }
  c.lineTo(VW + 20, VH); c.fill();
}
const PROPS = {
  forest(i, t) { // شجرة ساكورا
    const h = 120 + rnd(i) * 50, s = Math.sin(t * .8 + i) * .012; c.rotate(s);
    P(`M-9 4 Q-4 ${-h * .5} -12 ${-h} L12 ${-h} Q5 ${-h * .5} 11 4Z`, '#9b6b5a');
    const a = ['#ffb7d2', '#ffc9de', '#ffa5c6'][i % 3 < 0 ? 0 : i % 3]; E(-34, -h, 38, 34, a); E(34, -h - 4, 40, 35, a); E(0, -h - 32, 46, 40, a); E(0, -h + 4, 40, 28, a); c.globalAlpha = .5; E(-14, -h - 44, 22, 14, '#fff'); E(28, -h - 20, 14, 9, '#fff'); c.globalAlpha = 1;
  },
  beach(i, t) {
    if (i % 3 === 0) { P('M-34 4 L-26 -30 H26 L34 4Z', '#ffe9b5'); P('M-16 -30 V-58 H16 V-30Z', '#ffdf9a'); P('M-20 -58 L0 -84 L20 -58Z', '#ff8a7a'); E(0, -12, 8, 11, '#e0b668'); return; }
    const h = 130 + rnd(i) * 40; P(`M-8 4 Q10 ${-h * .5} -4 ${-h} L8 ${-h} Q24 ${-h * .5} 10 4Z`, '#c08f60');
    for (let q = 0; q < 6; q++) at(2, -h, 1, () => P('M0 0 Q34 -30 78 4 Q40 -8 0 8Z', q % 2 ? '#58b96a' : '#45a65a'), q * 1.05 + Math.sin(t + i) * .03 - .3); E(-4, -h + 10, 7, 7, '#9b6b3a'); E(9, -h + 12, 7, 7, '#9b6b3a');
  },
  color(i, t, g) {
    const C = ['#ff7f7f', '#ffcf4d', '#6aa8ff', '#c98af5', '#58c878'][((i % 5) + 5) % 5], h = 100 + rnd(i) * 70, q = g(C);
    P(`M-5 4 Q3 ${-h * .5} -4 ${-h} L5 ${-h} Q11 ${-h * .5} 5 4Z`, g('#5aa851')); P(`M0 ${-h * .35} Q30 ${-h * .6} 40 ${-h * .5} Q28 ${-h * .25} 0 ${-h * .25}Z`, g('#6fc25b'));
    at(0, -h, 1, () => { P('M-34 -6 Q-38 -56 -20 -58 L-10 -40 L0 -64 L10 -40 L20 -58 Q38 -56 34 -6 Q0 22 -34 -6Z', q); c.globalAlpha = .3; P('M-24 -8 Q-28 -40 -18 -46 Q-10 -20 -14 2Z', '#fff'); c.globalAlpha = 1; }, Math.sin(t + i) * .04);
  },
  food(i, t) {
    const C = ['#e9574f', '#3f8fb0', '#f0a030'][((i % 3) + 3) % 3]; RR(-62, -104, 124, 108, 6, '#fff0d8'); RR(-54, -56, 108, 60, 4, '#a8704e'); RR(-46, -50, 92, 34, 3, '#ffd98a');
    P('M-82 -98 Q0 -126 82 -98 L66 -140 Q0 -158 -66 -140Z', '#5f5480'); for (let q = -2; q < 3; q++) P(`M${q * 22 - 11} -102 h22 v18 q-11 10 -22 0z`, q % 2 ? '#fff' : C);
    for (const x of [-70, 70]) { at(x, -96, 1, () => { c.globalAlpha = .35; E(0, 16, 26, 28, '#ffe27a'); c.globalAlpha = 1; E(0, 16, 12, 15, '#ff7a5c'); RR(-6, 0, 12, 4, 2, '#4b3557'); RR(-6, 29, 12, 4, 2, '#4b3557'); }, Math.sin(t * 1.3 + i + x) * .07); }
  },
  star(i, t) {
    const h = 80 + rnd(i) * 70; for (let q = 0; q < 3; q++) at((q - 1) * 26, 4, 1, () => { const H = h * (q === 1 ? 1 : .62); P(`M-14 0 L-11 ${-H} L0 ${-H - 20} L12 ${-H + 2} L14 0Z`, ['#8fd6ff', '#c3a6ff', '#ffb3e0'][(q + Math.abs(i)) % 3]); c.globalAlpha = .45; P(`M-10 0 L-7 ${-H} L0 ${-H - 16} L-2 0Z`, '#fff'); c.globalAlpha = 1; }, (q - 1) * .2);
    c.globalAlpha = .18 + .1 * Math.sin(t * 2 + i); E(0, -h * .5, 64, h * .7, '#d9d0ff'); c.globalAlpha = 1;
  }
};
/* رسم الخلفية: VW×VH حجم المشهد، gy خط الأرض، cam الكاميرا، ck نسبة الألوان (1 كاملة) */
function drawBack(pal, t, VW, VH, gy, cam, ck) {
  const A = PAL[pal], g = ck >= 1 ? (x => x) : (x => mix(grey(x), x.length === 7 ? x : '#cccccc', ck));
  const G = c.createLinearGradient(0, 0, 0, gy); A.sky.forEach((s, i) => G.addColorStop(i / 2, g(s))); c.fillStyle = G; c.fillRect(0, 0, VW, gy + 30);
  if (pal === 'star') {
    for (let i = 0; i < 46; i++) { c.globalAlpha = .35 + .5 * Math.abs(Math.sin(t * (.6 + rnd(i)) + i)); E((rnd(i) * 1400 - cam * .05 + 4200) % (VW + 30) - 10, rnd(i + 99) * gy * .8, 1 + rnd(i + 5) * 1.8, null, '#fff'); } c.globalAlpha = 1;
  } else { c.globalAlpha = .9; E(VW * .78, gy * .2, 32, 32, g('#fff3b8')); c.globalAlpha = .25; E(VW * .78, gy * .2, 50, 50, g('#fff3b8')); c.globalAlpha = .85; for (let i = 0; i < 5; i++) cloud(((i * 310 + t * 7 - cam * .08) % (VW + 260) + VW + 260) % (VW + 260) - 130, gy * (.13 + .32 * rnd(i + 3)), .7 + rnd(i) * .6, '#ffffff'); c.globalAlpha = 1; }
  if (pal === 'beach') {
    c.fillStyle = A.mid; c.fillRect(0, gy - 96, VW, 130); c.globalAlpha = .5; c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const x = ((i * 97 - cam * .2 + Math.sin(t + i) * 8) % (VW + 80) + VW + 80) % (VW + 80) - 40, y = gy - 84 + (i % 4) * 20; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 7, x + 24, y); c.stroke(); } c.globalAlpha = 1;
    hills(cam, .3, gy - 4, 34, '#ffedbd', 2, VW, VH);
  } else { hills(cam, .15, gy - 50, 120, g(A.far), 0, VW, VH); hills(cam, .3, gy - 14, 84, g(A.mid), 4, VW, VH); }
  const sp = pal === 'food' ? 300 : 210, k = .55, i0 = Math.floor((cam * k - 120) / sp), i1 = Math.ceil((cam * k + VW + 120) / sp);
  for (let i = i0; i <= i1; i++) at(i * sp + rnd(i + 31) * 70 - cam * k, gy + 2, .95, () => PROPS[pal](i, t, g));
}
function drawGround(pal, t, VW, VH, gy, cam, gaps, ck) {
  const A = PAL[pal], g = ck >= 1 ? (x => x) : (x => mix(grey(x), x, ck));
  c.fillStyle = A.water; c.fillRect(0, gy + 16, VW, VH);
  if (gaps.length) { c.globalAlpha = .4; c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = ((i * 83 - cam + Math.sin(t * 1.2 + i) * 10) % (VW + 60) + VW + 60) % (VW + 60) - 30, y = gy + 34 + (i * 37) % Math.max(40, VH - gy - 30); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 11, y - 7, x + 22, y); c.stroke(); } c.globalAlpha = 1; }
  let x = cam - 60; const end = cam + VW + 60, segs = [];
  for (const q of gaps) { if (q[1] < x) continue; if (q[0] > end) break; if (q[0] > x) segs.push([x, q[0]]); x = q[1]; } if (x < end) segs.push([x, end]);
  for (const [a, b] of segs) {
    const X = a - cam, W = b - a; RR(X, gy, W, VH - gy + 60, 22, g(A.dirt)); c.fillStyle = g(A.dirt2);
    for (let i = Math.ceil((a + 24) / 70); i * 70 < b - 24; i++) { c.beginPath(); c.ellipse(i * 70 - cam, gy + 62 + rnd(i) * (VH - gy - 60), 13 + rnd(i + 7) * 12, 7, 0, 0, 7); c.fill(); }
    RR(X, gy - 6, W, 34, 17, g(A.top)); c.fillStyle = g(A.top2); for (let i = Math.ceil((a + 20) / 34); i * 34 < b - 20; i++) { c.beginPath(); c.arc(i * 34 - cam, gy + 25, 12, 0, 7); c.fill(); }
    c.globalAlpha = .35; RR(X + 8, gy - 3, W - 16, 5, 3, '#fff'); c.globalAlpha = 1;
    for (let i = Math.ceil((a + 30) / 88); i * 88 < b - 30; i++) { const q = rnd(i + 50); if (q < .7) at(i * 88 + q * 30 - cam, gy - 4, .5 + q * .3, () => tuft(pal, i, t, g)); }
  }
}
function tuft(pal, i, t, g) {
  c.rotate(Math.sin(t * 1.6 + i) * .06);
  if (pal === 'beach') { if (i % 2) at(0, -8, .32, shell); else P('M0 2 L-7 -14 L-2 -8 L1 -20 L4 -8 L10 -13 L5 2Z', '#9ccf6a'); return; }
  P('M-10 2 Q-16 -14 -18 -20 Q-6 -14 -4 0 Q-2 -20 2 -28 Q6 -12 5 0 Q10 -14 18 -18 Q14 -6 10 2Z', g(PAL[pal].top2));
  if (i % 2) { P('M0 0 V-34', null, g('#5aa851'), 3); const C = g(['#ff8fb8', '#ffffff', '#ffd24d'][Math.abs(i) % 3]); for (let q = 0; q < 5; q++) E(Math.cos(q * 1.257) * 8, -38 + Math.sin(q * 1.257) * 8, 6, 6, C); E(0, -38, 5, 5, g('#ffb02e')); }
}

/* ---------- أشياء الطريق ---------- */
function bush(t, sh, pal) { const C = pal === 'star' ? ['#7f8cff', '#99a4ff'] : pal === 'beach' ? ['#6cc08a', '#86d3a0'] : ['#5cb85a', '#78cc70']; c.rotate(sh ? Math.sin(t * 40) * .05 * sh : 0); E(-30, -20, 28, 24, C[0]); E(30, -20, 28, 24, C[0]); E(0, -32, 36, 34, C[1]); E(0, -10, 50, 15, C[0]); for (const [x, y] of [[-22, -28], [10, -44], [28, -22]]) E(x, y, 4.5, 4.5, '#ff7f9f'); }
function gate(open, kana, t, glow) { // بوابة حديقة خشبية
  c.lineJoin = 'round'; for (const s of [-1, 1]) RR(s * 62 - 9, -150, 18, 156, 5, '#b9784e', INK, 3.5);
  for (const s of [-1, 1]) { const w = 52 * (1 - open * .8); c.save(); c.translate(s * 53, 0); c.scale(-s, 1); RR(0, -122, w, 122, 3, '#e3aa6c', INK, 3); c.globalAlpha = .5; for (let i = 1; i < 3; i++) { c.fillStyle = '#b9784e'; c.fillRect(w * i / 3, -118, 2.5, 114); } c.globalAlpha = 1; c.restore(); }
  P('M-96 -142 Q0 -172 96 -142 L84 -174 Q0 -200 -84 -174Z', '#5aa0b8', INK, 3.5); P('M-88 -160 Q0 -188 88 -160', null, 'rgba(255,255,255,.4)', 4);
  if (kana && open < .1) { const s = 1 + Math.sin(t * 3) * .04; at(0, -66, s, () => { c.globalAlpha = .4; E(0, 0, 46, 46, '#fff2a0'); c.globalAlpha = 1; E(0, 0, 33, 33, '#fffdf7', '#e9574f', 5); kanaText(kana, 0, 2, 40, '#6b3fa0'); }); }
}
function pad(kana, t, st) { c.globalAlpha = .25; E(0, 10, 44, 13, '#123'); c.globalAlpha = 1; E(0, 7, 42, 16, '#4f9f57', INK, 3); E(0, 2, 42, 16, st === 'hint' ? '#ffe27a' : '#7ed07a', INK, 3); at(0, -24, 1, () => { E(0, 0, 29, 29, '#fffdf7', st === 'hint' ? '#ffb02e' : INK, st === 'hint' ? 6 : 3); kanaText(kana, 0, 2, 38, '#6b3fa0'); }); }
function lantern(kana, t, col) { const g = c.createRadialGradient(0, 0, 8, 0, 0, 58); g.addColorStop(0, 'rgba(255,240,160,.7)'); g.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = g; c.fillRect(-60, -60, 120, 120); P('M0 42 V58', null, '#e9574f', 4); E(0, 0, 37, 39, col, INK, 3); P('M-33 -16 Q0 -8 33 -16 M-33 18 Q0 26 33 18', null, 'rgba(255,255,255,.55)', 3); RR(-15, -45, 30, 9, 4, INK); RR(-15, 36, 30, 9, 4, INK); E(0, 0, 25, 25, '#fffdf7'); kanaText(kana, 0, 2, 36, '#6b3fa0'); }
function chest(open, t) { c.lineJoin = 'round'; if (open) { c.globalAlpha = .5; P('M-30 -34 L-60 -130 L60 -130 L30 -34Z', '#fff2a0'); c.globalAlpha = 1; } RR(-38, -38, 76, 40, 7, '#c9824f', INK, 3.5); at(0, -38, 1, () => { P('M-40 0 Q-40 -30 0 -30 Q40 -30 40 0Z', '#e09a5f', INK, 3.5); P('M-22 -26 V0 M22 -26 V0', null, '#ffcf3f', 6); }, open ? -.5 : 0); RR(-25, -36, 6, 38, 1, '#ffcf3f'); RR(19, -36, 6, 38, 1, '#ffcf3f'); RR(-9, -42, 18, 17, 5, '#ffcf3f', INK, 3); E(0, -34, 3, 3, INK); }
function stoneLantern(lit, t) { c.lineJoin = 'round'; if (lit) { c.globalAlpha = .35 + .08 * Math.sin(t * 5); E(0, -78, 74, 74, '#ffe27a'); c.globalAlpha = 1; } P('M-26 2 L-18 -16 H18 L26 2Z', '#a9a5bd', INK, 3.5); RR(-9, -56, 18, 42, 3, '#bdb9cf', INK, 3.5); RR(-22, -96, 44, 40, 6, '#bdb9cf', INK, 3.5); RR(-13, -89, 26, 26, 5, lit ? '#ffe87a' : '#6e6a85', INK, 2.5); P('M-42 -92 Q-20 -104 0 -124 Q20 -104 42 -92Z', '#8f8ba8', INK, 3.5); E(0, -126, 6, 6, '#a9a5bd', INK, 3); }
function petal(t, i) { at(0, 0, .2, ICON.hana, t * 1.4 + i); }
function island(i, done, open, t) {
  const A = PAL[WORLDS[i].pal]; const g = open ? (x => x) : grey;
  c.globalAlpha = .25; E(0, 26, 84, 22, '#0a3a66'); c.globalAlpha = 1; P('M-76 0 Q-70 40 0 44 Q70 40 76 0Z', g(A.dirt2), INK, 3.5); E(0, 0, 77, 25, g(A.top), INK, 3.5); E(-12, -5, 46, 12, g(A.top2));
  c.save(); if (!open) c.globalAlpha = .55;
  if (i === 4) { c.globalAlpha *= .3; E(0, -40, 74, 60, '#2b2a72'); c.globalAlpha = open ? 1 : .55; }
  at(-42, 2, i === 3 ? .42 : .52, () => PROPS[WORLDS[i].pal](i === 1 ? 4 : i + 1, t, g)); at(50, 4, i === 3 ? .34 : .4, () => PROPS[WORLDS[i].pal](i === 1 ? 3 : i + 6, t, g));
  c.restore(); at(6, 10, .5, () => stoneLantern(done, t + i));
}
