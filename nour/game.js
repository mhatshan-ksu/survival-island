'use strict';
/* ===== نور وجزر الكلمات: محرك المغامرة ===== */
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  map: svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'), ear: svg('<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), ok: svg('<path d="M4 13l5 5L20 6"/>'), gear: svg('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>'),
  book: svg('<path d="M12 6c-2-2-6-2-9-1v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zM12 6v14"/>'), call: svg('<path d="M4 10v4h3l9 5V5l-9 5z" fill="currentColor"/><path d="M19.5 9.5v5"/>'),
  hand: '<svg viewBox="0 0 44 44"><path d="M16 40c-6-6-9-11-11-15-1-3 2-5 5-2l4 4V8c0-5 6-5 6 0v10c1-3 6-3 6 1 1-3 6-2 6 1 2-2 6-1 6 3v8c0 4-3 7-4 9z" fill="#ffdcbf" stroke="#4b3557" stroke-width="3" stroke-linejoin="round"/></svg>'
};

/* ---------- الحفظ على الجهاز والتكرار المتباعد ---------- */
const KEY = 'nour-islands-1';
const fresh = () => ({ items: {}, done: {}, petals: 0, hats: ['leaf'], hat: 'leaf', intro: 0, open: 0, music: 1, tell: 1, end: 0 });
let S = fresh();
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
Snd.music = !!S.music; Snd.tell = !!S.tell;
const MIN = 6e4, DAY = 864e5, GAP = [0, 4 * MIN, 20 * MIN, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
function mark(id, ok) {
  const q = S.items[id] || (S.items[id] = { b: 0, d: 0, s: 0, m: 0 }); q.s++;
  if (ok) q.b = Math.min(6, q.b + 1); else { q.m++; q.b = Math.max(0, q.b - 1); }
  q.d = Date.now() + GAP[q.b]; save();
}
const seen = id => !!S.items[id];
const due = () => Object.keys(S.items).filter(id => S.items[id].d <= Date.now());
function pickReview(n, not) { // الأقدم موعداً والأضعف أولاً
  const now = Date.now(), pr = id => { const q = S.items[id]; return (q.d <= now ? 0 : 1e3) + q.b * 10 - q.m + Math.random() * 6; };
  return Object.keys(S.items).filter(id => !not.includes(id)).map(id => [pr(id), id]).sort((a, b) => a[0] - b[0]).slice(0, n).map(a => a[1]);
}
const doneOf = w => S.done[w.id] || [0, 0, 0, 0];
const worldOpen = i => i === 0 || !!S.open || doneOf(WORLDS[i - 1])[3];
const worldDone = i => !!doneOf(WORLDS[i])[3];

/* ---------- الشاشة والحلقة ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
let W = 1, H = 1, DPR = 1, Z = 1, VW = 390, VH = 700, gy = 430, T = 0;
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(2, devicePixelRatio || 1); cv.width = W * DPR; cv.height = H * DPR;
  Z = Math.min(1.75, Math.max(.5, (H * .635 - 150) / 290), Math.max(W / 560, Math.min(W / 390, H / 610))); if (H < 520) Z = H / 530;
  VW = W / Z; VH = H / Z; gy = VH * (H < 520 ? .66 : .635); if (mode === 'map') showMap();
}
let mode = 'title', scene = null, RUN = 0, timers = [], anims = [], parts = [];
const live = p => { const r = RUN; return new Promise(res => p.then(v => { if (r === RUN) res(v); })); };
const wait = ms => new Promise(res => timers.push({ t: ms / 1000, res }));
const anim = (sec, fn) => new Promise(res => { anims.push({ t: 0, sec, fn, res }); });
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
function resetRun() { RUN++; timers = []; anims = []; parts = []; Snd.hush(); hideSay(); hideBar(); closeOv(); }
function burst(x, y, n, cols, pw) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = (pw || 130) * (.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, l: 1, d: .8 + Math.random() * .7, c: cols[i % cols.length], r: 3 + Math.random() * 5, star: i % 3 === 0 }); } }
const PARTY = ['#ffd23f', '#ff9cc2', '#8ee07f', '#6ac8ff', '#ffffff'];
function step(dt) {
  T += dt;
  for (const q of timers.slice()) if ((q.t -= dt) <= 0) { timers.splice(timers.indexOf(q), 1); q.res(); }
  for (const a of anims.slice()) { a.t += dt; const k = Math.min(1, a.t / a.sec); a.fn(k); if (k >= 1) { const i = anims.indexOf(a); if (i >= 0) anims.splice(i, 1); a.res(); } }
  for (const p of parts) { p.l -= dt / p.d; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; } parts = parts.filter(p => p.l > 0);
  if (scene && scene.update) scene.update(dt);
}
function render() {
  c = ctx; c.setTransform(DPR * Z, 0, 0, DPR * Z, 0, 0); c.globalAlpha = 1;
  if (mode === 'map') drawMap(); else if (scene) scene.draw();
}
let lastF = 0;
function frame(now) { const dt = Math.min(.05, (now - lastF) / 1000 || 0); lastF = now; requestAnimationFrame(frame); step(dt); render(); }
function drawParts(cam) { for (const p of parts) { c.globalAlpha = Math.min(1, p.l * 1.6); if (p.star) at(p.x - cam, p.y, 1, () => { starPath(p.r * 1.4, p.r * .65, 5); c.fillStyle = p.c; c.fill(); }, p.l * 5); else E(p.x - cam, p.y, p.r, p.r, p.c); } c.globalAlpha = 1; }

/* ---------- عناصر الواجهة ---------- */
function pic(fn, px, cls) { const q = el('canvas', cls || ''); const n = px * 2; q.width = q.height = n; const old = c; c = q.getContext('2d'); c.translate(n / 2, n / 2); c.scale(n / 112, n / 112); fn(); c = old; return q; }
const wpic = (id, px, cls) => pic(() => wordIcon(id), px, cls);
const jaSpan = t => `<span class="ja" lang="ja">${t}</span>`;
const press = (b, fn) => { b.addEventListener('click', e => { e.stopPropagation(); Snd.fx('tap'); fn(e); }); return b; };
let lastSay = [], told = new Set();
function talk(text, o) {
  o = o || {}; const s = $('#say'); s.hidden = false; s.querySelector('p').textContent = text; const ch = s.querySelector('.chips'); ch.innerHTML = '';
  const f = s.querySelector('.face'); f.width = 120; f.height = 110; const old = c; c = f.getContext('2d'); c.translate(60, 70); c.scale(1.65, 1.65); drawMochi({ t: 0, hat: S.hat, talk: 1, happy: o.happy }); c = old;
  if (o.pic) ch.append(wpic(o.pic, 52));
  if (o.ja) ch.append(hearBtn(o.ja, o));
  s.classList.toggle('two', !!(o.pic && o.ja)); const v = o.voice || vo(text); lastSay = [['ar', v]]; if (o.ja) lastSay.push(['ja', o.ja]);
  if (o.quiet) return Promise.resolve(); const again = told.has(v) && o.ja; told.add(v); // التعليمات المكررة: نكتفي بالكلمة اليابانية
  return Snd.speak(again ? [['ja', o.ja]] : lastSay, o.cut);
}
function hearBtn(id, o) {
  const w = item(id), help = o.help || !Snd.hasJa; const b = el('button', 'hear', I.ear + `<span class="t">${o.hide ? '' : jaSpan(w.ja)}${help ? `<small>${w.pr} <span class="ro">(${w.ro})</span></small>` : ''}</span>`);
  b.setAttribute('aria-label', 'اسمعي'); b.onclick = e => { e.stopPropagation(); Snd.speak([['ja', id]]); }; return b;
}
$('#say').onclick = () => Snd.speak(lastSay, 1);
const hideSay = () => { $('#say').hidden = true; }, hideBar = () => { const b = $('#bar'); b.hidden = true; b.innerHTML = ''; };
function ov(node, clear) { const o = $('#ov'); o.innerHTML = ''; o.style.background = ''; o.className = clear ? 'clear' : ''; o.append(node); o.hidden = false; return node; }
function closeOv() { const o = $('#ov'); o.hidden = true; o.innerHTML = ''; }
function hud(on) { $('#hud').hidden = !on; $('#cnt b').textContent = S.petals; }
function addPetal(n) { S.petals += n; $('#cnt b').textContent = S.petals; }

/* خيارات أسفل الشاشة. ترجع عدد الأخطاء.
   show: pic صورة | kana حرف | word كلمة (تُسمع أولاً ثم زر نادي) */
function choose(o) {
  const bar = $('#bar'); bar.innerHTML = ''; bar.hidden = false; let miss = 0, busy = false, sel = null, go = null; const btn = {};
  return live(new Promise(res => {
    const hint = () => { const b = btn[o.ans]; b.classList.add('hint'); if (!b.querySelector('.hand')) b.append(el('span', 'hand', I.hand)); };
    const commit = async id => {
      if (busy) return; busy = true; if (go) { go.remove(); go = null; }
      if (id === o.ans) { btn[id].classList.remove('hint'); btn[id].classList.add('ok'); Snd.fx('good'); if (o.track !== false) mark(o.ans, miss === 0); await live(wait(350)); hideBar(); return res(miss); }
      miss++; btn[id].classList.remove('sel'); btn[id].classList.add('no'); btn[id].disabled = true; Snd.fx('oops');
      if (o.wrong) await live(Promise.resolve(o.wrong(id)));
      if (o.retry) o.retry(miss); if (miss >= (o.list.length > 2 ? 2 : 1)) hint(); busy = false;
    };
    for (const id of o.list) {
      const w = item(id), b = el('button', 'opt ' + o.show); btn[id] = b; b.dataset.id = id;
      if (o.show === 'pic') { b.append(wpic(id, 84)); b.setAttribute('aria-label', w.ar); }
      if (o.show === 'kana') { b.innerHTML = jaSpan(id); if (!Snd.hasJa) { const r = el('small', 'ro', ''); b.append(r); } }
      if (o.show === 'word') { b.innerHTML = I.ear + jaSpan(w.ja) + (Snd.hasJa ? '' : `<small>${w.pr}</small>`); if (w.ja.length > 4) b.classList.add('long'); }
      b.onclick = () => {
        if (busy) return;
        if (o.show !== 'word') return commit(id);
        Snd.fx('tap'); Snd.speak([['ja', id]]); if (sel) btn[sel].classList.remove('sel'); sel = id; b.classList.add('sel');
        if (!go) { go = el('button', 'big go', I.call + (o.goText || 'نادي!')); go.onclick = () => commit(sel); bar.append(go); }
      };
      bar.append(b);
    }
    if (o.guide || o.list.length === 1) hint();
  }));
}
function others(id, n) {
  const w = item(id), bag = []; const add = l => { for (const q of shuffle(l)) if (q !== id && bag.length < n && !bag.includes(q) && item(q).ja !== w.ja) bag.push(q); };
  if (w.k === 'kana') { add(Object.keys(S.items).filter(isKana)); return shuffle([id, ...bag]); }
  const grp = k => ({ animal: 1, thing: 1, sky: 1 })[k] ? 'see' : k;
  add(Object.keys(S.items).filter(q => WORDS[q] && grp(WORDS[q].k) === grp(w.k)));
  if (w.k !== 'greet' && !bag.length) add(Object.keys(S.items).filter(q => WORDS[q] && WORDS[q].k !== 'greet'));
  return shuffle([id, ...bag]);
}

/* ---------- بطاقة التعلّم ---------- */
const EX = { // مثال مصوّر لكل حرف
  'あ': ['あひる', 'بطة', 'duck'], 'い': ['いぬ', 'كلب', 'inu'], 'う': ['うさぎ', 'أرنب', 'usagi'], 'え': ['えんぴつ', 'قلم', 'pencil'], 'お': ['おにぎり', 'كرة أرز', 'onigiri'],
  'か': ['かに', 'سلطعون', 'kani'], 'き': ['きのこ', 'فطر', 'mush'], 'く': ['くつ', 'حذاء', 'shoe'], 'け': ['けむし', 'يرقة', 'worm'], 'こ': ['ねこ', 'قطة', 'neko'],
  'さ': ['さかな', 'سمكة', 'sakana'], 'し': ['しろ', 'أبيض', 'shiro'], 'す': ['すいか', 'بطيخ', 'melon'], 'せ': ['せかい', 'العالم', 'globe'], 'そ': ['そら', 'سماء', 'skyc'],
  'た': ['たこ', 'أخطبوط', 'tako'], 'ち': ['ちず', 'خريطة', 'chart'], 'つ': ['つき', 'قمر', 'tsuki'], 'て': ['て', 'يد', 'hand'], 'と': ['とり', 'طائر', 'tori'],
  'な': ['なな', 'سبعة', 'nana'], 'に': ['にじ', 'قوس قزح', 'bow'], 'ぬ': ['いぬ', 'كلب', 'inu'], 'ね': ['ねこ', 'قطة', 'neko'], 'の': ['きのこ', 'فطر', 'mush']
};
const XI = {
  duck() { c.lineJoin = 'round'; P('M-34 10 Q-44 -2 -46 -12 Q-30 -4 -20 2 Q0 -2 8 4 Q36 2 40 14 Q36 40 2 40 Q-30 38 -34 10Z', '#ffe066', INK, lw); E(20, -18, 23, 21, '#ffe066', INK, lw); P('M38 -18 Q52 -20 50 -12 Q48 -6 36 -8Z', '#ff9a3c', INK, 2.6); E(24, -22, 4.5, 5.5, '#3a2a48'); E(25.5, -24, 1.6, 1.8, '#fff'); E(18, -11, 4, 3, '#ff9fb0'); P('M-14 14 Q4 30 18 14', '#ffd23f', INK, 2.6); },
  pencil() { at(0, 0, 1, () => { c.lineJoin = 'round'; RR(-11, -46, 22, 15, 5, '#ff8fa3', INK, lw); RR(-11, -34, 22, 52, 1, '#ffcf3f', INK, lw); P('M-11 18 L11 18 L0 46Z', '#ffe6c8', INK, lw); P('M-4 36 L4 36 L0 46Z', INK); RR(-11, -35, 22, 8, 1, '#c9c4d6', INK, 2.4); }, .6); },
  mush() { c.lineJoin = 'round'; P('M-15 4 Q-20 42 0 44 Q20 42 15 4Z', '#fff4e0', INK, lw); P('M-44 8 Q-46 -40 0 -42 Q46 -40 44 8 Q0 20 -44 8Z', '#f0605a', INK, lw); E(-20, -14, 8, 7, '#fff'); E(6, -26, 7, 6, '#fff'); E(24, -6, 8, 7, '#fff'); eyes(0, 23, 7, 3.4); smile(0, 29, 3); },
  shoe() { c.lineJoin = 'round'; P('M-40 -24 Q-30 -18 -14 -26 Q-4 -4 24 0 Q46 4 44 22 L-40 22Z', '#4d9bf0', INK, lw); RR(-43, 18, 90, 13, 6, '#fff', INK, lw); P('M-10 -14 L2 -20 M-2 -6 L10 -12 M8 -1 L18 -8', null, '#fff', 4); E(-26, 4, 7, 7, '#ffd23f', INK, 2.3); },
  worm() { c.lineJoin = 'round'; for (let i = 4; i > 0; i--) { const x = -40 + (4 - i) * 17, y = 14 + Math.sin(i * 1.6) * 7; P(`M${x - 4} ${y - 12} l-3 -9 M${x + 4} ${y - 12} l3 -9`, null, INK, 2.6); E(x, y, 15, 15, i % 2 ? '#8ee07f' : '#b6ee9f', INK, lw); } E(26, 2, 21, 20, '#8ee07f', INK, lw); P('M18 -17 Q14 -32 8 -32 M34 -17 Q38 -32 44 -32', null, INK, 3); E(8, -33, 3.5, 3.5, '#ff8fa3'); E(44, -33, 3.5, 3.5, '#ff8fa3'); eyes(28, 0, 8, 4.5); cheeks(28, 8, 13, 3.5); smile(28, 8, 4); },
  melon() { c.lineJoin = 'round'; P('M-46 -14 Q0 62 46 -14Z', '#58b947', INK, lw); P('M-39 -14 Q0 48 39 -14Z', '#fff'); P('M-35 -14 Q0 41 35 -14Z', '#ff5a6b'); for (const [x, y] of [[-17, -4], [0, -5], [17, -4], [-8, 7], [8, 7]]) E(x, y, 2.3, 3.8, INK); },
  globe() { E(0, 0, 40, 40, '#6ac8ff', INK, lw); P('M-30 -22 Q-16 -36 -4 -28 Q2 -16 -12 -10 Q-10 2 -24 2 Q-36 -6 -30 -22Z M8 -4 Q24 -14 34 -2 Q32 20 16 28 Q8 18 10 8Z M-18 16 Q-8 12 -4 22 Q-6 32 -14 30Z', '#7ed07a', INK, 2.2); E(0, 0, 40, 40, null, INK, lw); },
  skyc() { RR(-46, -40, 92, 80, 20, '#8fd4ff', INK, lw); cloud(-32, 12, .8, '#fff'); cloud(2, -10, .6, '#fff'); },
  chart() { c.lineJoin = 'round'; P('M-44 -28 L-15 -36 L15 -28 L44 -36 V28 L15 36 L-15 28 L-44 36Z', '#ffe9b5', INK, lw); P('M-15 -36 V28 M15 -28 V36', null, '#d9b06a', 2.6); c.setLineDash([6, 6]); P('M-34 20 Q-18 -6 2 8 Q18 18 28 -8', null, '#e9574f', 4); c.setLineDash([]); P('M22 -20 l12 12 M34 -20 l-12 12', null, '#e9574f', 4.5); },
  hand() { c.save(); c.scale(2.1, 2.1); c.translate(-22, -22); c.fillStyle = '#ffdcbf'; c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round'; const p = path('M14 40c-4-4-7-9-10-14-1-3 3-5 5-2l4 5V10c0-4 5-4 5 0v10V6c0-4 5-4 5 0v14V8c0-4 5-4 5 0v13l0-8c0-4 5-4 5 0v17c0 5-2 8-4 10z'); c.fill(p); c.stroke(p); c.restore(); },
  bow() { c.lineCap = 'butt';['#f0453f', '#ff9a3c', '#ffd23f', '#58c878', '#4d9bf0', '#a77be8'].forEach((k, i) => { c.beginPath(); c.arc(0, 24, 44 - i * 5.5, Math.PI, 0); c.strokeStyle = k; c.lineWidth = 6; c.stroke(); }); cloud(-50, 26, .5, '#fff'); cloud(20, 26, .5, '#fff'); }
};
const expic = (k, px) => pic(() => { const q = EX[k][2]; XI[q] ? XI[q]() : wordIcon(q); }, px);
function learn(id) {
  const w = item(id), k = isKana(id); if (!S.items[id]) { S.items[id] = { b: 0, d: 0, s: 0, m: 0 }; save(); }
  return live(new Promise(res => {
    const card = el('div', 'card learn'); const pics = el('div', 'pics'); let stop = null;
    if (k) { const q = el('canvas', 'main'); q.width = q.height = 380; pics.append(q); stop = demo(q, id); } else pics.append(wpic(id, 190, 'main'));
    card.append(pics); card.append(el('div', 'w' + (w.ja.length > 4 ? ' l' : ''), k ? '' : jaSpan(w.ja)));
    if (!k) card.append(el('div', 'm', w.ar)); else card.lastChild.remove();
    card.append(el('div', k ? 'm' : 'p', `${w.pr} · <span class="ro">${w.ro}</span>`));
    if (k) { const [ja, ar] = EX[id], x = el('button', 'ex'); x.append(expic(id, 54), el('span', '', jaSpan(ja.replace(id, `<em>${id}</em>`))), el('span', '', ar)); x.onclick = () => Snd.speak([['ja', ja]]); card.append(x); }
    const say = () => Snd.speak([['ja', id]]);
    const b = el('button', 'big sun', I.ear + 'اسمعي وقولي'); let n = 0;
    b.onclick = () => { say(); if (++n === 1) { const g = el('button', 'big', I.ok + 'حفظتها!'); g.onclick = () => { if (stop) stop(); Snd.fx('petal'); closeOv(); res(); }; card.append(g); } };
    card.append(b); ov(card);
    Snd.speak([['ar', k ? '' : va(id)], ['ja', id]]);
  }));
}
// عرض متحرك لترتيب كتابة الحرف
function demo(q, k) {
  let on = true, t0 = performance.now(); const st = strokesOf(k), tot = st.reduce((a, s) => a + s.length + 14, 0);
  const f = () => { if (!on || !q.isConnected && performance.now() - t0 > 500) return; let n = ((performance.now() - t0) / 22) % (tot + 50); const old = c; c = q.getContext('2d'); c.setTransform(q.width / 100, 0, 0, q.width / 100, 0, 0); c.clearRect(0, 0, 100, 100); for (const s of st) ink(s, s.length, '#eadff5', 11); let tip = null; for (const s of st) { if (n <= 0) break; ink(s, Math.min(s.length, n | 0), '#6b3fa0', 9); if (n < s.length) tip = s[n | 0]; n -= s.length + 14; } if (tip) E(tip[0], tip[1], 6, 6, '#ffb02e', INK, 1.6); c = old; requestAnimationFrame(f); };
  f(); return () => { on = false; };
}
function ink(s, n, col, w) { if (n < 1) return; c.beginPath(); c.moveTo(s[0][0], s[0][1]); for (let i = 1; i < n; i++) c.lineTo(s[i][0], s[i][1]); if (n === 1) c.lineTo(s[0][0] + .1, s[0][1]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); }

/* ---------- رسم الحرف بالإصبع ---------- */
function trace(k) {
  return live(new Promise(res => {
    const st = strokesOf(k), box = el('div', 'card trace'), q = el('canvas', 'tr'); q.width = q.height = 720;
    const row = el('div', 'row'); row.append(hearBtn(k, {}), el('b', '', 'ارسمي من النقطة')); box.append(row, q); ov(box);
    Snd.speak([['ar', told.has('trace') ? '' : 'اُرْسُمِي الحَرْف.'], ['ja', k]]);
    told.add('trace'); let si = 0, idx = 0, down = false, lp = null, slips = 0, moved = 0, idle = 0, fin = 0, r0 = RUN, pid = null;
    const pos = e => { const r = q.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100]; };
    const feed = p => {
      const s = st[si]; if (!s) return;
      for (let g = 0; g < 6; g++) {
        let best = -1, bd = idx === 0 ? 17 : 15; for (let j = idx; j <= Math.min(s.length - 1, idx + 7); j++) { const d = Math.hypot(p[0] - s[j][0], p[1] - s[j][1]); if (d < bd) { bd = d; best = j; } }
        if (best > idx) { idx = best; moved = 1; idle = 0; } else break;
      }
      if (idx >= s.length - 3) {
        Snd.fx('stroke'); si++; idx = 0; down = false;
        if (si >= st.length) { fin = T || .01; mark(k, slips < 4); Snd.fx('good'); setTimeout(() => Snd.speak([['ja', k]]), 250); setTimeout(() => { if (r0 === RUN) { closeOv(); res(slips); } }, 1500); }
      }
    };
    q.addEventListener('pointerdown', e => { if (down && e.pointerId !== pid) return; e.preventDefault(); pid = e.pointerId; try { q.setPointerCapture(pid); } catch (x) { } down = true; moved = 0; lp = pos(e); feed(lp); });
    q.addEventListener('pointermove', e => { if (!down || e.pointerId !== pid) return; const p = pos(e), n = Math.ceil(Math.hypot(p[0] - lp[0], p[1] - lp[1]) / 3); for (let i = 1; i <= n && down; i++) feed([lp[0] + (p[0] - lp[0]) * i / n, lp[1] + (p[1] - lp[1]) * i / n]); lp = p; });
    const up = e => { if (e.pointerId !== pid) return; if (down && !moved) { slips++; Snd.fx('oops'); idle = 9; } down = false; };
    q.addEventListener('pointerup', up); q.addEventListener('pointercancel', up);
    let pt = performance.now();
    const f = now => {
      if (!q.isConnected) return; idle += Math.min(.1, (now - pt) / 1000 || 0); pt = now; const old = c; c = q.getContext('2d'); c.setTransform(7.2, 0, 0, 7.2, 0, 0); c.clearRect(0, 0, 100, 100);
      c.setLineDash([2, 3]); P('M50 2 V98 M2 50 H98', null, '#eadff5', .7); c.setLineDash([]);
      for (const s of st) ink(s, s.length, '#e6d9f2', 12);
      st.forEach((s, i) => { if (i < si) ink(s, s.length, fin ? ['#ff8a4c', '#ffb02e', '#58c878', '#4d9bf0'][(i + (now / 180 | 0)) % 4] : '#6b3fa0', 10); });
      const s = st[si];
      if (s) {
        ink(s, s.length, '#cdb4e6', 12); c.setLineDash([.1, 4]); ink(s, s.length, '#fff', 2); c.setLineDash([]); if (idx) ink(s, idx + 1, '#1aa79b', 10);
        if (!down && idle > 1.1) { const n = ((now / 24) % (s.length - idx + 22)) | 0, p = s[Math.min(s.length - 1, idx + n)]; c.globalAlpha = .9; E(p[0], p[1], 5.5, 5.5, '#ffb02e', INK, 1.2); c.globalAlpha = 1; }
        const p = s[idx], z = 1 + Math.sin(now / 160) * .12; E(p[0], p[1], 6 * z, 6 * z, '#e9574f', '#fff', 1.6); c.font = '800 7px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.fillText(si + 1, p[0], p[1] + .5);
      }
      c = old; requestAnimationFrame(f);
    }; requestAnimationFrame(f);
  }));
}

/* ---------- مشهد المرحلة ---------- */
const NPC = [f => hedgehog(f), f => ICON.kani(f), f => ICON.usagi(f), f => ICON.neko(f), f => ICON.inu(f)];
function makeScene(pal, opt) {
  const s = {
    pal, cam: 0, focus: null, hero: { x: 90, y: 0, tx: null, jump: 0, vy: 0, face: 1, walk: false, cheer: 0, happy: 0, ride: null }, mo: { x: 20, y: 0, happy: 0 }, ents: [], petals: [], gaps: [], free: true, max: 1e9, ck: 1, idle: 0, tap: null, clouds: 0
  };
  const h = s.hero;
  const overGap = x => s.gaps.some(g => !g[2] && x > g[0] - 24 && x < g[1] + 24);
  s.update = dt => {
    if (s.free) {
      const kd = keys.r - keys.l; if (kd) h.tx = h.x + kd * 40; if (hold && !s.tap) h.tx = s.cam + hold.x / Z;
      if (h.tx !== null) {
        const d = h.tx - h.x; if (Math.abs(d) < 6) { h.tx = null; h.walk = false; if (h.wantJump) { h.wantJump = 0; s.hop(); } } else {
          let nx = h.x + Math.sign(d) * Math.min(Math.abs(d), 215 * dt); nx = clamp(nx, 40, s.max); if (overGap(nx) && !overGap(h.x)) nx = h.x; if (nx === h.x) { h.tx = null; h.walk = false; } else { h.face = Math.sign(d); h.x = nx; h.walk = true; }
        } s.idle = 0;
      } else { h.walk = false; s.idle += dt; }
      if (h.y < 0 || h.vy < 0) { h.vy += 1500 * dt; h.y += h.vy * dt; if (h.y >= 0) { h.y = 0; h.vy = 0; } }
    }
    const want = s.focus !== null ? s.focus : h.x - VW * .36; s.cam += ((s.focus !== null ? want : Math.max(0, want)) - s.cam) * Math.min(1, dt * 4.5);
    s.mo.x += (h.x - 52 * h.face - s.mo.x) * Math.min(1, dt * 4); s.mo.y += (h.y * .6 - 118 + Math.sin(T * 2.4) * 8 - s.mo.y) * Math.min(1, dt * 4);
    for (const p of s.petals) if (!p.got && Math.abs(p.x - h.x) < 42 && Math.abs(p.y - (h.y - 62)) < 62) { p.got = 1; addPetal(1); Snd.fx('petal'); burst(p.x, gy + p.y, 5, ['#ff9cc2', '#ffd23f'], 70); }
    for (const e of s.ents) if (e.sh) e.sh = Math.max(0, e.sh - dt * 1.6);
    if (s.tick) s.tick(dt); if (opt && opt.update) opt.update(dt);
  };
  s.hop = () => { if (h.y === 0) { h.vy = -560; Snd.fx('hop'); } };
  s.draw = () => {
    drawBack(s.pal, T, VW, VH, gy, s.cam, s.ck); if (s.sky) s.sky(); for (const e of s.ents) if (e.back && vis(e)) at(e.x - s.cam, gy + (e.y || 0), 1, () => e.draw(T));
    drawGround(s.pal, T, VW, VH, gy, s.cam, s.gaps.filter(g => !g[2]), s.ck);
    for (const e of s.ents) if (!e.back && !e.front && vis(e)) at(e.x - s.cam, gy + (e.y || 0), 1, () => e.draw(T));
    s.petals.forEach((p, i) => { if (!p.got && Math.abs(p.x - s.cam - VW / 2) < VW) at(p.x - s.cam, gy + p.y + Math.sin(T * 3 + i) * 5, 1, () => petal(T, i)); });
    const bl = (T % 3.7) < .13;
    at(s.mo.x - s.cam, gy + s.mo.y, .82, () => drawMochi({ t: T, hat: S.hat, blink: (T % 4.3) < .13, happy: s.mo.happy }));
    at(h.x - s.cam, gy + h.y, 1, () => drawNour({ t: T, walk: h.walk, air: h.y < -4 && !h.ride, blink: bl, happy: h.happy, cheer: h.cheer, talk: h.talk }));
    for (const e of s.ents) if (e.front && vis(e)) at(e.x - s.cam, gy + (e.y || 0), 1, () => e.draw(T));
    drawParts(s.cam);
    if (s.free && s.idle > 2.2 && h.x < s.max - 30) { const x = Math.min(VW - 60, h.x - s.cam + 95) + Math.sin(T * 5) * 9; at(x, gy - 60, 1, () => P('M-20 -11 H4 V-25 L32 0 L4 25 V11 H-20Z', '#ffd23f', INK, 4)); }
  };
  const vis = e => e.x - s.cam > -330 && e.x - s.cam < VW + 330;
  return s;
}
let hold = null; const keys = { l: 0, r: 0 };
cv.addEventListener('pointerdown', e => {
  if (!e.isPrimary || !scene || mode !== 'stage') return; const x = e.clientX / Z, y = e.clientY / Z, s = scene;
  if (s.tap) { s.tap(x + s.cam, y - gy); return; } if (!s.free) return;
  for (const q of s.ents) if (q.poke && Math.abs(q.x - s.cam - x) < 52 && y > gy - 90 && y < gy + 20) { if (q.poke()) return; }
  hold = { x: e.clientX }; const wx = x + s.cam; s.hero.tx = wx; s.hero.wantJump = y < gy - 125; if (s.hero.wantJump && Math.abs(wx - s.hero.x) < 30) { s.hop(); s.hero.wantJump = 0; s.hero.tx = null; hold = null; } else if (s.hero.wantJump) hold = null;
});
addEventListener('pointermove', e => { if (hold && e.isPrimary) hold.x = e.clientX; });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { if (hold && scene && !scene.hero.wantJump && ev === 'pointerup' && Math.abs(hold.x / Z + scene.cam - scene.hero.x) < 20) scene.hero.tx = null; hold = null; });
addEventListener('keydown', e => { if (e.key === 'ArrowRight') keys.r = 1; if (e.key === 'ArrowLeft') keys.l = 1; if ((e.key === ' ' || e.key === 'ArrowUp') && mode === 'stage' && scene && scene.free && e.target === document.body) { e.preventDefault(); scene.hop(); } });
addEventListener('keyup', e => { if (e.key === 'ArrowRight') keys.r = 0; if (e.key === 'ArrowLeft') keys.l = 0; });

/* حركة نور بقفزة قوسية */
async function leap(x, y, high, sec) { const h = scene.hero, x0 = h.x, y0 = h.y; Snd.fx('hop'); h.face = x >= x0 ? 1 : -1; h.ride = null; await live(anim(sec || .55, k => { h.x = x0 + (x - x0) * k; h.y = y0 + (y - y0) * k - Math.sin(k * Math.PI) * (high || 80); })); h.y = y; }
async function walkTo(x) { const h = scene.hero, x0 = h.x, d = Math.abs(x - x0); if (d < 4) return; h.walk = true; h.face = x > x0 ? 1 : -1; await live(anim(d / 210, k => { h.x = x0 + (x - x0) * k; })); h.walk = false; h.face = 1; }
function bubbleEnt(x, y, id) { return { x, y, front: 1, k: 0, draw() { this.k = Math.min(1, this.k + .07); c.scale(this.k, this.k); E(-34, 52, 7, 7, '#fff', INK, 2.5); E(-24, 38, 11, 10, '#fff', INK, 2.5); E(0, 0, 46, 42, '#fff', INK, 3.5); at(0, 0, .62, () => id ? wordIcon(id) : kanaText('?', 0, 2, 60, '#6b3fa0')); } }; }
const rm = e => { const a = scene.ents, i = a.indexOf(e); if (i >= 0) a.splice(i, 1); };
function cheer() { const h = scene.hero; h.happy = h.cheer = 1; scene.mo.happy = 1; burst(h.x, gy - 90, 16, PARTY); setTimeout(() => { h.happy = h.cheer = 0; if (scene) scene.mo.happy = 0; }, 1300); }
const OK = ['رائع!', 'أحسنتِ!', 'ممتاز!', 'يا بطلة!', 'ما شاء الله!'];
const praise = () => talk(OK[Math.random() * OK.length | 0], { happy: 1 });
const GREET = { konnichiwa: ['صديق جديد! سلّمي عليه.', 'مرحباً!'], arigatou: ['أعطاك هدية! قولي له شكراً.', 'على الرحب!'], itadakimasu: ['الأكل جاهز! ماذا نقول قبله؟', 'هيا نأكل!'], oishii: ['ذقتِ الطعام. إنه لذيذ! قوليها.', 'سعيد أنه أعجبك!'], oyasumi: ['صديقنا نعسان. قولي: تصبح على خير.', 'زززز…'] };

const ENC = {
  L: { stop: 6, async run(e) { rm(e.ent); burst(e.x, gy - 60, 12, PARTY); Snd.fx('petal'); await learn(e.arg); addPetal(1); } },
  G: {
    stop: 128, async run(e) {
      talk('البوابة مقفلة! ارسمي الحرف.', { ja: e.arg, quiet: 1 }); await live(wait(700)); await trace(e.arg); hideSay(); Snd.fx('open'); burst(e.x, gy - 70, 22, PARTY); await live(anim(.8, k => { e.ent.open = ease(k); })); praise(); await live(wait(500));
    }
  },
  C: {
    stop: 165, async run(e) {
      const id = e.arg, w = item(id), sky = w.k === 'sky', b = bubbleEnt(e.x - 62, -195, id); scene.ents.push(b);
      const pop = async (q, ok) => {
        const n = { x: e.x + (ok ? 0 : 40), y: 0, s: .9, draw() { at(0, -46, this.s, () => wordIcon(q, { happy: ok })); } }; scene.ents.push(n); if (!sky) e.ent.sh = 1; Snd.speak([['ja', q]]);
        await live(anim(.7, k => { n.y = sky && ok ? -260 * ease(k) : -Math.sin(k * Math.PI) * 90; if (ok && !sky) n.x = e.x - 62 * k; })); if (sky && ok) { scene.skyIcons.push(q); rm(n); burst(n.x, gy - 300, 20, PARTY); return n; } if (ok) for (let i = 0; i < 2; i++) await live(anim(.35, k => { n.y = -Math.sin(k * Math.PI) * 32; })); return n;
      };
      talk((sky ? 'أضيئي السماء! نادي: ' : 'من يختبئ؟ نادي: ') + w.ar, { pic: id, voice: `نَادِي: ${va(id)}.` });
      await choose({ ans: id, list: others(id, 2), show: 'word', wrong: async q => { const n = await pop(q, false); talk(`هذا ${item(q).ar}! نريد: ${w.ar}`, { pic: id, voice: `نَادِي: ${va(id)}.` }); await live(wait(900)); await live(anim(.4, k => { n.s = .9 * (1 - k); })); rm(n); }, retry: () => talk('اسمعي: ' + w.ar, { ja: id, help: 1, voice: 'اِسْمَعِي الكَلِمَة.' }) });
      rm(b); await pop(id, true); cheer(); praise(); await live(wait(1000));
    }
  },
  T: {
    stop: 125, async run(e) {
      const id = e.arg, G = GREET[id]; e.ent.look = {}; if (id === 'itadakimasu' || id === 'oishii') e.ent.food = 1;
      talk(G[0], { pic: id }); await choose({ ans: id, list: others(id, 2), show: 'word', goText: 'قولي!', guide: S.items[id].s === 0, wrong: q => { talk(`هذه تعني: ${item(q).ar}. جرّبي غيرها.`, { voice: 'هَذِهِ كَلِمَةٌ أُخْرَى. جَرِّبِي غَيْرَهَا.' }); return wait(1600); }, retry: () => talk(G[0], { ja: id, help: 1 }) });
      scene.hero.talk = 1; await live(Snd.speak([['ja', id]])); scene.hero.talk = 0; e.ent.look = { happy: 1, talk: 1 }; talk(G[1], { happy: 1 }); cheer(); for (let i = 0; i < 2; i++) await live(anim(.35, k => { e.ent.y = -Math.sin(k * Math.PI) * 26; })); if (id === 'arigatou' || id === 'konnichiwa') { addPetal(3); Snd.fx('petal'); } await live(wait(900));
    }
  },
  N: {
    stop: 150, async run(e) {
      const id = e.arg, w = item(id), star = w.n > 5, tot = Math.min(12, w.n + 2), cols = Math.min(VW > 780 ? 12 : 6, tot), rows = Math.ceil(tot / cols), x0 = e.x - 50; let miss = 0;
      for (; ;) {
        const objs = []; for (let i = 0; i < tot; i++) { const r = i / cols | 0, inR = r === rows - 1 ? tot - r * cols : cols; objs.push({ x: x0 + (i % cols - (inR - 1) / 2) * 60, y: -182 - (rows - 1 - r) * 64, on: 0, front: 1, s: .44, draw(t) { at(0, Math.sin(t * 2 + i) * 4, this.s, () => { if (!this.on) { c.globalAlpha = .4; E(0, 0, 62, 62, star ? '#8f8bff' : '#fff'); c.globalAlpha = star ? .45 : 1; } star ? ICON.hoshi() : shell(); c.globalAlpha = 1; }); } }); }
        scene.ents.push(...objs); let n = 0; e.ent.look = {};
        talk((star ? 'أضيئي هذا العدد:' : 'المسي هذا العدد:') + (miss ? ` ${w.ar}` : ''), { ja: id, help: miss, pic: miss ? id : null, voice: star ? 'أَضِيئِي هَذَا العَدَد.' : 'اِلْمِسِي هَذَا العَدَد.' });
        const ok = await live(new Promise(res => {
          const bar = $('#bar'); bar.innerHTML = ''; bar.hidden = false; const b = el('button', 'big', I.ok + 'هذا هو!'); b.onclick = () => { if (!n) return talk('المسي واحدة أولاً.', { ja: id, help: miss }); res(n === w.n); }; bar.append(b);
          scene.tap = (x, y) => { let best = null, bd = 36; for (const q of objs) if (!q.on) { const d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = q; } } if (!best) return; best.on = 1; n++; Snd.fx('petal'); if (NUMS[n]) Snd.speak([['ja', NUMS[n]]]); burst(best.x, gy + best.y, 6, PARTY, 70); if (star) { best.s = .56; return; } const q = best, a = q.x, d = q.y, slot = n; anim(.5, k => { q.x = a + (e.x + 26 + (slot % 3) * 11 - a) * ease(k); q.y = d + (-24 - (slot / 3 | 0) * 8 - d) * ease(k); q.s = .44 - .2 * k; }); };
        })); scene.tap = null; hideBar(); await live(wait(300));
        if (ok) { mark(id, miss === 0); Snd.fx('good'); e.ent.look = { happy: 1 }; cheer(); talk(`صحيح! ${w.ar}`, { ja: id, happy: 1, voice: va(id) }); await live(wait(1700)); objs.forEach(rm); return; }
        miss++; Snd.fx('oops'); objs.forEach(rm); talk(n > w.n ? 'كثير! نجرّب عدداً أقل.' : 'نحتاج أكثر!'); await live(wait(1900));
      }
    }
  },
  P: {
    stop: 150, async run(e) {
      const id = e.arg, w = item(id); talk('الفراشة بلا لون! لوّنيها:', { ja: id });
      await choose({ ans: id, list: others(id, 2), show: 'pic', wrong: async q => { e.ent.col = WORDS[q].c || '#b9b9b9'; burst(e.x, gy - 90, 14, [e.ent.col]); Snd.speak([['ja', q]]); await live(wait(1100)); }, retry: () => talk(`نريد: ${w.ar}`, { ja: id, help: 1, voice: `نُرِيدُ: ${va(id)}.` }) });
      e.ent.col = w.c; burst(e.x, gy - 90, 26, [w.c, '#fff', '#ffd23f']); talk(w.ar + '!', { ja: id, happy: 1, voice: va(id) }); scene.ckTo = Math.min(1, scene.ckTo + .2); cheer(); await live(wait(900)); await live(anim(1.3, k => { e.ent.y = -330 * ease(k); e.ent.x = e.x + Math.sin(k * 9) * 30; })); rm(e.ent);
    }
  },
  O: {
    stop: 165, async run(e) {
      const id = e.arg, w = item(id); e.ent.look = { talk: 1 }; talk('أنا جائع! أريد:', { ja: id }); const fly = async q => { const f = { x: scene.hero.x + 20, y: -60, front: 1, draw() { at(0, 0, .5, () => wordIcon(q)); } }; scene.ents.push(f); const a = f.x; await live(anim(.6, k => { f.x = a + (e.x - a) * k; f.y = -60 - Math.sin(k * Math.PI) * 90; })); return f; };
      await choose({ ans: id, list: others(id, 2), show: 'pic', wrong: async q => { const f = await fly(q); Snd.speak([['ja', q]]); await live(anim(.5, k => { e.ent.x = e.x + Math.sin(k * 19) * 6; })); await live(wait(500)); rm(f); }, retry: () => talk(`أريد: ${w.ar}`, { ja: id, help: 1, voice: `أُرِيدُ: ${va(id)}.` }) });
      const f = await fly(id); e.ent.look = { happy: 1 }; Snd.fx('pop'); await live(anim(.4, () => { })); rm(f); talk('لذيذ! شكراً!', { ja: 'oishii', happy: 1 }); cheer(); await live(wait(1500));
    }
  },
  S: {
    stop: 45, async run(e) {
      const set = [...e.set], h = scene.hero; let bag = shuffle(set);
      for (let r = 0; r < e.rounds; r++) {
        const ans = bag[r % bag.length], base = e.x + r * 300, opts = shuffle([ans, ...shuffle(set.filter(k => k !== ans)).slice(0, 2)]); const side = 78 + Math.max(0, (VW - 400) / 2); scene.focus = base - side;
        const pads = opts.map((k, i) => ({ k, x: base + (opts.length === 2 ? [105, 235] : [75, 170, 265])[i], y: [34, 78, 40][i], a: 0, hintOn: 0, draw(t) { c.globalAlpha = 1; at(0, Math.sin(t * 2 + i) * 3, 1, () => pad(this.k, t, this.hintOn ? 'hint' : '')); } })); scene.ents.push(...pads);
        talk(r ? 'اقفزي على:' : 'نعبر النهر! اقفزي على الحرف:', { ja: ans, hide: 1, voice: 'اِقْفِزِي عَلَى الحَرْف.' }); let miss = 0;
        const hit = await live(new Promise(res => { let busy = false; scene.tap = async (x, y) => { if (busy) return; let p = null, bd = 50; for (const q of pads) { const d = Math.hypot(q.x - x, q.y - 16 - y); if (d < bd) { bd = d; p = q; } } if (!p) return; busy = true; if (p.k === ans) return res(p); miss++; Snd.fx('splash'); burst(p.x, gy + p.y, 14, ['#a6e4ff', '#fff'], 110); Snd.speak([['ja', p.k]]); const y0 = p.y; await live(anim(.9, k => { p.y = y0 + Math.sin(k * Math.PI) * 46; })); pads.forEach(q => { if (q.k === ans && (miss > 1 || pads.length === 2)) q.hintOn = 1; }); talk('هذا حرف آخر. اسمعي:', { ja: ans, hide: miss < 2, help: miss > 1 }); busy = false; }; }));
        scene.tap = null; mark(ans, miss === 0); for (const q of pads) if (q !== hit) rm(q); await leap(hit.x, hit.y - 2, 90); Snd.fx('good'); burst(hit.x, gy + hit.y, 12, PARTY);
        if (r < e.rounds - 1) { const x0 = hit.x, y0 = hit.y, x1 = base + 300 - 22; scene.focus = base + 300 - side; await live(anim(.9, k => { hit.x = x0 + (x1 - x0) * ease(k); hit.y = y0 + (40 - y0) * k; h.x = hit.x; h.y = hit.y - 2; h.ride = 1; })); if (e.last) rm(e.last); e.last = hit; } else { await live(wait(350)); scene.focus = null; await leap(e.end + 45, 0, 150, .8); rm(hit); if (e.last) rm(e.last); }
      }
      praise(); cheer(); await live(wait(600));
    }
  },
  B: {
    stop: 45, async run(e) {
      const id = e.arg, w = item(id), L = [...w.ja]; seen(id) || (S.items[id] = { b: 0, d: 0, s: 0, m: 0 }); const extra = shuffle(Object.keys(S.items).filter(k => isKana(k) && !L.includes(k))).slice(0, L.length < 3 ? 1 : 1); const tiles = shuffle([...L, ...extra]); let n = 0, miss = 0, m2 = 0;
      const planks = L.map((k, i) => ({ x: e.x + 15 + 42 + i * 84, y: 4, k, on: 0, draw() { if (!this.on) { c.setLineDash([7, 7]); RR(-38, -6, 76, 40, 9, 'rgba(255,255,255,.35)', '#fff', 3); c.setLineDash([]); kanaText(this.k, 0, 15, 30, 'rgba(75,53,87,.35)'); } else { RR(-41, -6, 82, 42, 9, '#e3aa6c', INK, 3); kanaText(this.k, 0, 16, 32, '#6b3fa0', '#fff6e0'); } } })); scene.ents.push(...planks);
      talk(`الجسر مكسور! ركّبي كلمة: ${w.ar}`, { ja: id, pic: id, voice: `رَكِّبِي كَلِمَةَ: ${va(id)}.` });
      await live(new Promise(res => {
        const bar = $('#bar'); bar.innerHTML = ''; bar.hidden = false; const B = tiles.map(k => { const b = el('button', 'opt kana', jaSpan(k)); b.dataset.id = k; bar.append(b); return b; }); const order = () => B.forEach(b => b.classList.toggle('hint', m2 > 1 && !b.disabled && b.dataset.id === L[n])); bar.style.direction = 'ltr';
        B.forEach(b => b.onclick = () => { const k = b.dataset.id; if (b.disabled || n >= L.length) return; if (k === L[n]) { b.disabled = true; b.style.visibility = 'hidden'; planks[n].on = 1; Snd.fx('pop'); burst(planks[n].x, gy, 8, PARTY, 80); n++; m2 = 0; order(); Snd.speak([['ja', k]]); if (n === L.length) { bar.style.direction = ''; wait(700).then(() => { hideBar(); res(); }); } } else { miss++; m2++; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 450); Snd.fx('splash'); burst(planks[n].x, gy + 40, 12, ['#a6e4ff', '#fff'], 100); Snd.speak([['ja', L[n]]]); order(); } });
      })); mark(id, miss < 2); e.gap[2] = 1; scene.back = e; talk(w.ar + '!', { ja: id, pic: id, happy: 1, voice: va(id) }); scene.focus = null; await walkTo(e.end + 50); cheer(); await live(wait(500));
    }
  },
  F: {
    stop: 0, async run(e) {
      const set = [...e.set], need = Math.max(5, Math.min(6, set.length + 2)); let got = 0, tgt = null, miss = 0, mine = 0; const L = [], cols = ['#ff8a7a', '#ffb02e', '#58c878', '#6ac8ff', '#c9a0ff'];
      const next = () => { const o = tgt; do { tgt = set[Math.random() * set.length | 0]; } while (set.length > 1 && tgt === o); miss = 0; mine = 0; talk('صيدي الفانوس! المسي الحرف:', { ja: tgt, hide: 1 }); };
      const lane = Math.min(VW - 90, 420), x0 = scene.hero.x + 60; scene.focus = x0 - VW / 2; let cd = 0, ln = 0; const top = -gy + (H < 520 ? 60 : 150) ;
      scene.tick = dt => { cd -= dt; if (cd <= 0 && L.length < 5) { cd = 1.05; const has = L.some(q => q.k === tgt && q.y < -130); ln = (ln + 1 + (Math.random() * 2 | 0)) % 4; const q = { k: has ? set[Math.random() * set.length | 0] : tgt, x: x0 + (ln / 3 - .5) * lane, y: top, front: 1, s: 0, w: Math.random() * 6, col: cols[Math.random() * 5 | 0], draw(t) { at(Math.sin(t * 1.5 + this.w) * 8, 0, this.s * (this.k === tgt && miss > 1 ? 1.08 + Math.sin(t * 7) * .1 : 1), () => { if (this.k === tgt && miss > 1) E(0, 0, 47, 47, '#ffe27a'); lantern(this.k, t, this.col); }, Math.sin(t * 1.5 + this.w) * .08); } }; L.push(q); scene.ents.push(q); } for (const q of L.slice()) { q.s = Math.min(1, q.s + dt * 3); q.y += dt * (46 + got * 3); if (q.y > 40) { L.splice(L.indexOf(q), 1); rm(q); } } };
      next(); await live(new Promise(res => { scene.tap = (x, y) => { let q = null, bd = 52; for (const p of L) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; q = p; } } if (!q) return; if (q.k === tgt) { L.splice(L.indexOf(q), 1); rm(q); Snd.fx('pop'); burst(q.x, gy + q.y, 18, [q.col, '#ffd23f', '#fff']); addPetal(1); got++; mine++; if (mine === 1) mark(tgt, miss === 0); if (got >= need) return res(); if (mine >= 2 || Math.random() < .5) next(); else Snd.speak([['ja', tgt]]); } else { miss++; Snd.fx('oops'); q.y -= 60; q.w += 2; talk('ليس هذا. اسمعي:', { ja: tgt, hide: miss < 2, help: miss > 1 }); } }; }));
      scene.tap = scene.tick = null; L.forEach(rm); scene.focus = null; praise(); cheer(); await live(wait(900));
    }
  },
  Z: {
    stop: 195, async run(e) {
      const wd = e.world, f = e.ent, all = [...new Set(wd.stages.flat().map(q => q.split(':')).filter(q => q[0] === 'L').map(q => q[1]))], weak = a => a.sort((x, y) => ((S.items[x] || {}).b || 0) - ((S.items[y] || {}).b || 0) + Math.random() - .5); all.forEach(q => { if (!seen(q)) S.items[q] = { b: 0, d: 0, s: 0, m: 0 }; });
      const ws = weak(all.filter(q => !isKana(q))).slice(0, 4), ks = weak(all.filter(isKana)).slice(0, 3); const seq = [ws[0], ks[0], ws[1], ks[1], ws[2], ws[3]].filter(Boolean); f.n = seq.length + 1; f.look = {};
      await live(talk(wd.sad)); await live(wait(300)); let i = 0; const clear = () => { f.gone++; f.k = f.gone / f.n; Snd.fx('petal'); burst(f.x, gy - 90, 22, PARTY); f.look = { happy: 1 }; setTimeout(() => { if (f.gone < f.n) f.look = {}; }, 900); };
      for (const id of seq) {
        const w = item(id); let o;
        if (isKana(id)) { const p = (m) => talk('أي حرف هذا؟', { ja: id, hide: m < 2, help: m > 1 }); p(0); o = { show: 'kana', retry: p }; }
        else if (i % 2 || w.k === 'color') { const p = m => talk(m ? `اسمعي: ${w.ar}` : 'أين هو؟ اسمعي:', { ja: id, help: m, voice: m ? va(id) : 'اِسْمَعِي، ثُمَّ اخْتَارِي الصُّورَة.' }); p(0); o = { show: 'pic', retry: p }; }
        else { const p = m => talk(`كيف نقول: ${w.ar}؟`, Object.assign({ voice: 'كَيْفَ نَقُولُ هَذِهِ الكَلِمَة؟' }, m ? { ja: id, help: 1 } : { pic: id })); p(0); o = { show: 'word', goText: 'قولي!', retry: p }; }
        await choose(Object.assign({ ans: id, list: others(id, 2), wrong: q => { Snd.speak([['ja', q]]); return wait(900); } }, o)); clear(); if (!isKana(id)) Snd.speak([['ja', id]]); await live(wait(900)); i++;
      }
      talk('آخر كلمة نور! ارسميها.', {}); await live(wait(1100)); hideSay(); await trace(ks[2] || ks[0]); clear(); f.look = { happy: 1 }; Snd.fx('win'); await live(talk(wd.happy, { happy: 1 })); scene.hero.happy = scene.hero.cheer = 1; scene.mo.happy = 1; f.lit = 1;
      for (let q = 0; q < 6; q++) { Snd.fx('bang'); burst(scene.cam + VW * (.15 + .7 * Math.random()), gy - 190 - Math.random() * 170, 34, [PARTY[q % 5], PARTY[(q + 1) % 5]], 210); f.y = 0; await live(anim(.42, k => { f.y = -Math.sin(k * Math.PI) * 20; scene.hero.y = -Math.sin(k * Math.PI) * 34; })); } scene.hero.y = 0;
    }
  }
};

function expand(codes) { // R تتحول إلى لقاءات من العناصر المستحقة للمراجعة
  const fresh = codes.filter(q => q[0] === 'L').map(q => q.slice(2)), used = fresh.slice(); const out = [];
  const code = { animal: 'C', thing: 'C', sky: 'C', num: 'N', color: 'P', food: 'O', greet: 'T' };
  for (const q of codes) { if (q[0] !== 'R') { out.push(q); continue; } const n = +q.slice(2) || 2, ids = pickReview(n, used); used.push(...ids); const ks = ids.filter(isKana); for (const id of ids) if (!isKana(id)) out.push(code[WORDS[id].k] + ':' + id); if (ks.length) { const fill = shuffle(Object.keys(S.items).filter(k => isKana(k) && !ks.includes(k))).slice(0, Math.max(0, 3 - ks.length)); const set = [...ks, ...fill]; out.push(set.length > 1 ? (Math.random() < .5 ? 'S:' + set.join('') + ':3' : 'F:' + set.join('')) : 'G:' + ks[0]); } }
  return out;
}
let played = 0, curStage = null;
async function startStage(wi, si) {
  resetRun(); told = new Set(); showHome(); const r = RUN, wd = WORLDS[wi], daily = si < 0; curStage = [wi, si]; mode = 'stage'; $('#map').hidden = true; hud(true); Snd.tune(wd.pal); $('#prog i').style.width = '0';
  const codes = expand(daily ? ['R:6'] : wd.stages[si]), s = scene = makeScene(wd.pal); s.skyIcons = []; s.ckTo = s.ck = wd.id === 'color' && !worldDone(wi) ? [.15, .35, .6, .7][Math.max(0, si)] : 1;
  const t0 = s.update; s.update = dt => { t0(dt); s.ck += (s.ckTo - s.ck) * dt; }; s.sky = () => s.skyIcons.forEach((q, i) => { c.globalAlpha = .3; E(70 + i * 90, 190 + (i % 2) * 40, 44, 44, '#fff6c0'); c.globalAlpha = 1; at(70 + i * 90, 190 + (i % 2) * 40, .6, () => wordIcon(q)); });
  let x = 430; const list = [];
  for (const q of codes) {
    const [t, arg, n] = q.split(':'), e = { t, arg, x, world: wd }; list.push(e); e.stop = x - ENC[t].stop;
    if (t === 'L') { e.ent = { x, y: 0, draw(tm) { at(0, -64 + Math.sin(tm * 2.5) * 7, 1, () => { c.globalAlpha = .35; E(0, 0, 44 + Math.sin(tm * 4) * 4, 44 + Math.sin(tm * 4) * 4, '#ffe87a'); c.globalAlpha = 1; E(0, 0, 30, 30, '#fffdf7', '#ffb02e', 5); at(0, 0, .46, () => isKana(arg) ? kanaText(arg, 0, 2, 82, '#6b3fa0') : wordIcon(arg)); }); } }; x += 250; }
    if (t === 'G') { e.ent = { x, open: 0, draw(tm) { gate(this.open, arg, tm); } }; x += 400; }
    if (t === 'C') { e.ent = { x, sh: 0, draw(tm) { bush(tm, this.sh, wd.pal); } }; if (item(arg).k === 'sky') e.ent.draw = () => stoneLantern(1, T); x += 430; }
    if (t === 'T' || t === 'N' || t === 'O') { const k = t === 'O' ? (list.length % 2 ? 2 : 3) : wi; e.ent = { x, y: 0, look: {}, draw() { if (t === 'O' || this.food) { at(0, -52, 1, () => NPC[k](this.look)); RR(-62, -36, 124, 40, 7, '#c9824f', INK, 3.5); RR(-68, -44, 136, 13, 6, '#ffe9c4', INK, 3.5); if (this.food) at(36, -62, .4, ICON.itadakimasu); } else { at(0, -46, .95, () => NPC[k](this.look)); if (t === 'N' && item(arg).n < 6) { P('M14 -26 L62 -26 L54 4 L22 4Z', '#d79a52', INK, 3.5); P('M18 -14 H58', null, '#b9784e', 3); } } } }; x += 430; }
    if (t === 'P') { e.ent = { x, y: 0, col: '#c4c4c4', draw(tm) { at(0, -92 + Math.sin(tm * 2) * 7, 1, () => { const f = .8 + Math.sin(tm * 7) * .2; for (const q of [-1, 1]) { c.save(); c.scale(q * f, 1); c.lineJoin = 'round'; P('M4 0 Q20 -56 56 -46 Q72 -14 8 4Z M4 4 Q52 2 46 32 Q24 50 4 10Z', this.col, INK, 3.5); E(38, -28, 9, 9, 'rgba(255,255,255,.55)'); E(28, 20, 6, 6, 'rgba(255,255,255,.55)'); c.restore(); } P('M-3 -16 Q-8 -38 -18 -40 M3 -16 Q8 -38 18 -40', null, INK, 3); E(0, 4, 8, 24, '#6d4760', INK, 3); E(0, -18, 13, 12, '#ffdcbf', INK, 3); eyes(0, -18, 5, 3); smile(0, -13, 2.5); }); } }; x += 430; }
    if (t === 'S') { e.set = arg; e.rounds = +n || 3; e.end = x + e.rounds * 300 + 20; e.gap = [x, e.end]; s.gaps.push(e.gap); x = e.end + 330; }
    if (t === 'B') { e.end = x + [...item(arg).ja].length * 84 + 30; e.gap = [x, e.end]; s.gaps.push(e.gap); x = e.end + 330; }
    if (t === 'F') { e.set = arg; x += 420; }
    if (t === 'Z') { e.x = x += 90; e.stop = x - ENC.Z.stop; e.ent = { x, gone: 0, n: 7, k: 0, look: { blink: 1 }, draw(tm) { at(-128, 0, 1, () => stoneLantern(this.lit, tm)); FRIEND[wd.friend](tm, Object.assign({ k: this.k }, this.look)); for (let i = this.gone; i < this.n; i++) { const a = i * 6.28 / this.n + tm * .3; c.globalAlpha = .88; cloud(Math.cos(a) * 92 - 28, -92 + Math.sin(a) * 66, .85, '#aaa3bd'); at(Math.cos(a) * 92, -92 + Math.sin(a) * 66, 1, () => eyes(0, 0, 7, 3, { blink: 1 })); c.globalAlpha = 1; } } }; x += 460; }
    if (e.ent) s.ents.push(e.ent);
  }
  const endX = x, last = codes[codes.length - 1] === 'Z'; let box = null;
  if (!last) { box = { x: endX, open: 0, n: 0, draw(tm) { at(0, 0, 1 + (this.open ? 0 : Math.sin(tm * 5) * .03), () => chest(this.open, tm)); } }; s.ents.push(box); }
  for (let px = 210, i = 0; px < endX - 100; px += 92, i++) { if (s.gaps.some(g => px > g[0] - 50 && px < g[1] + 50) || list.some(e => Math.abs(e.x - px) < (e.t === 'Z' ? 300 : 105))) continue; s.petals.push({ x: px, y: i % 4 === 2 ? -178 : -48 - (i % 3) * 14 }); if (i % 6 === 3) s.ents.push({ x: px + 40, sh: 0, used: 0, draw(tm) { at(0, 0, .8, () => bush(tm, this.sh, wd.pal)); }, poke() { if (this.used) return false; this.used = 1; this.sh = 1; Snd.fx('pop'); addPetal(3); burst(this.x, gy - 50, 14, ['#ff9cc2', '#ffd23f', '#fff']); return true; } }); }
  if (!daily && si === 0) talk(wd.intro); else talk(daily ? 'هيا نتذكّر الكلمات!' : 'هيا نكمل المغامرة!');
  let n = 0;
  for (const e of list) {
    s.max = e.stop; s.free = true; await live(new Promise(res => { const chk = () => { if (r !== RUN) return; if (s.hero.x >= e.stop - 3) res(); else wait(60).then(chk); }; chk(); }));
    while (s.hero.y < 0) await live(wait(40)); s.free = false; s.hero.tx = null; s.hero.walk = false; s.hero.vy = 0; hold = null; s.hero.face = 1;
    if (e.t !== 'L' && e.t !== 'F' && e.t !== 'S') s.focus = e.t === 'B' ? (e.x + e.end) / 2 - VW / 2 : e.x - (e.t === 'Z' ? 54 : 50) - VW / 2;
    await ENC[e.t].run(e); s.focus = null; s.tap = null; n++; $('#prog i').style.width = n / list.length * 100 + '%'; if (e.t !== 'L') setTimeout(() => { if (r === RUN && s.free) hideSay(); }, 2200); else hideSay();
  }
  if (box) {
    s.max = endX - 75; s.free = true; await live(new Promise(res => { const chk = () => s.hero.x >= s.max - 3 ? res() : wait(60).then(chk); chk(); })); s.free = false; s.hero.walk = false; s.hero.tx = null; s.focus = endX - 30 - VW / 2;
    talk('صندوق! المسيه.'); await live(new Promise(res => { s.tap = (x, y) => { if (Math.abs(x - endX) < 75 && y > -120 && y < 40) { s.tap = null; res(); } }; })); box.open = 1; Snd.fx('win'); addPetal(8); burst(endX, gy - 60, 46, PARTY, 230); cheer(); await live(wait(1500));
  }
  finish(wi, si, [...new Set(codes.filter(q => /^[LB]/.test(q)).map(q => q.split(':')[1]))]);
}
function finish(wi, si, got) {
  const wd = WORLDS[wi]; if (si >= 0) { const d = doneOf(wd).slice(); d[si] = 1; S.done[wd.id] = d; } addPetal(5); save(); played++; hideSay(); const last = si === 3, theEnd = last && wi === WORLDS.length - 1;
  const k = el('div', 'card'); k.append(el('h2', '', last ? `أضأتِ فانوس ${wd.name}!` : 'أحسنتِ يا بطلة!'));
  if (last) k.append(pic(() => { c.translate(0, 50); c.scale(.385, .385); FRIEND[wd.friend](0, { happy: 1, k: 1 }); }, 130)); else k.append(pic(() => { c.translate(0, 50); c.scale(.84, .84); drawNour({ t: 0, happy: 1, cheer: 1 }); }, 120));
  if (last) k.append(el('div', 'p', `${wd.friendName} صار صديقك!`));
  if (got.length) { const g = el('div', 'got'); for (const id of got) { const b = el('button'); b.append(wpic(id, 44), el('span', '', isKana(id) ? item(id).pr : jaSpan(item(id).ja))); b.onclick = () => Snd.speak([['ja', id]]); g.append(b); } k.append(g); }
  if (played % 2 === 0) k.append(el('div', 'p', 'موتشي تعب قليلاً. نرتاح ونكمل لاحقاً؟'));
  const row = el('div', 'next'); const nx = theEnd ? null : last ? [wi + 1, 0] : si >= 0 ? [wi, si + 1] : null;
  const mp = press(el('button', 'big ' + (nx && played % 2 ? 'soft' : ''), 'الخريطة'), () => { showMap(); if (theEnd && !S.end) ending(); }); row.append(mp); if (nx) row.append(press(el('button', 'big ' + (played % 2 ? '' : 'soft'), 'التالي'), () => startStage(...nx))); k.append(row); ov(k);
  Snd.speak([['ar', last ? `أَحْسَنْتِ! أَضَأْتِ فَانُوسَ ${vo(wd.name)}.` : 'أَحْسَنْتِ يَا بَطَلَة!']]);
}

/* ---------- الخريطة ---------- */
const MP = () => H < 520 || W > H * 1.25 ? [[.13, .66], [.31, .36], [.5, .64], [.69, .34], [.87, .62]] : [[.27, .715], [.72, .59], [.28, .455], [.72, .32], [.36, .18]];
const mapScale = () => Math.min(1.25, VW / 420 + .05, VH / 560);
function drawMap() {
  const G = c.createLinearGradient(0, 0, 0, VH); G.addColorStop(0, '#4aa8e8'); G.addColorStop(1, '#7fd8ef'); c.fillStyle = G; c.fillRect(0, 0, VW, VH); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 34; i++) { const x = rnd(i) * VW + Math.sin(T + i) * 7, y = rnd(i + 40) * VH; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 6, x + 20, y); c.stroke(); }
  const P0 = MP().map(p => [p[0] * VW, p[1] * VH]); c.setLineDash([3, 14]); c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); P0.forEach((p, i) => { if (!i) return c.moveTo(...p); const q = P0[i - 1]; c.quadraticCurveTo((p[0] + q[0]) / 2 + (i % 2 ? 30 : -30), (p[1] + q[1]) / 2 + 20, ...p); }); c.stroke(); c.setLineDash([]);
  const s = mapScale(); let cur = 0; P0.forEach((p, i) => { if (worldOpen(i) && !worldDone(i) && !WORLDS.slice(0, i).some((_, j) => !worldDone(j))) cur = i; else if (worldDone(i) && i === WORLDS.length - 1) cur = i; });
  P0.forEach((p, i) => at(p[0], p[1], s, () => island(i, worldDone(i), worldOpen(i), T)));
  const p = P0[cur]; at(p[0] - 20 * s, p[1] + 16 * s, .5 * s, () => drawNour({ t: T, blink: (T % 3.7) < .13 })); at(p[0] - 52 * s, p[1] - 34 * s + Math.sin(T * 2) * 4, .45 * s, () => drawMochi({ t: T, hat: S.hat }));
  if (WORLDS.every((_, i) => worldDone(i)) && Math.random() < .012) burst(Math.random() * VW, Math.random() * VH * .5, 24, PARTY, 130); drawParts(0);
}
function showMap() {
  if (mode !== 'map') resetRun(); mode = 'map'; scene = null; hud(true); $('#bHome').style.visibility = 'hidden'; $('#prog').style.visibility = 'hidden'; Snd.tune('forest');
  const m = $('#map'); m.innerHTML = ''; m.hidden = false;
  MP().forEach((p, i) => { const wd = WORLDS[i], op = worldOpen(i), d = doneOf(wd), b = el('button', 'isl' + (op ? '' : ' lock') + (op && !worldDone(i) ? ' now' : ''), `<span>${wd.name} ${op ? d.map(q => `<i class="${q ? 'd' : ''}"></i>`).join('') : '🔒'}</span>`); b.style.left = p[0] * 100 + '%'; b.style.top = p[1] * 100 + '%'; b.style.width = 164 * mapScale() * Z + 'px'; b.style.height = 150 * mapScale() * Z + 'px'; press(b, () => op ? stageSheet(i) : Snd.speak([['ar', 'أَضِيئِي الجَزِيرَةَ السَّابِقَةَ أَوَّلاً.']], 1)); m.append(b); });
  const dk = el('div', 'dock'), bt = (html, lbl, fn) => { const b = el('button', '', typeof html === 'string' ? html : ''); if (typeof html !== 'string') b.append(html); b.setAttribute('aria-label', lbl); press(b, fn); dk.append(b); return b; };
  const nd = due().length; if (nd >= 4) { const b = bt(pic(() => { c.scale(1.5, 1.5); drawMochi({ t: 0, hat: 'leaf', happy: 1 }); }, 42), 'مراجعة مع موتشي', () => { let hi = 0; WORLDS.forEach((_, i) => { if (worldOpen(i) && doneOf(WORLDS[i])[0]) hi = i; }); startStage(hi, -1); }); b.append(el('span', 'dot', Math.min(99, nd))); }
  bt(I.book, 'كتاب الكلمات', showBook); bt(pic(() => { c.translate(0, 50); c.scale(1.7, 1.7); drawHat('straw'); }, 42), 'قبعات موتشي', showHats); bt(I.gear, 'للأهل', showParents); m.append(dk);
}
const sheet = (title, wide) => { const k = el('div', 'card' + (wide ? ' wide' : '')); k.append(el('h2', '', title)); const x = el('button', 'ib x', I.x); x.setAttribute('aria-label', 'إغلاق'); press(x, () => { closeOv(); Snd.hush(); if (mode === 'map') showMap(); }); k.append(x); return ov(k); };
function stageSheet(i) {
  const wd = WORLDS[i], d = doneOf(wd), k = sheet(wd.name); k.append(pic(() => { c.translate(0, 50); c.scale(.385, .385); if (!d[3]) c.globalAlpha = .9; FRIEND[wd.friend](0, { happy: d[3], k: d[3], blink: !d[3] }); }, 130), el('div', 'p', d[3] ? wd.friendName : wd.intro));
  const r = el('div', 'stages'); let nx = d.indexOf(0); wd.stages.forEach((_, j) => { const ok = j === 0 || d[j - 1] || d[j] || S.open, b = el('button', d[j] ? 'd' : !ok ? 'l' : j === nx ? 'n' : '', d[j] ? I.ok.replace('<svg', '<svg width="34" height="34"') : ok ? String(j + 1) : '🔒'); b.setAttribute('aria-label', 'مرحلة ' + (j + 1)); if (ok) press(b, () => startStage(i, j)); else b.disabled = true; r.append(b); }); k.append(r); Snd.speak([['ar', vo(wd.name)]], 1);
}
function showBook() {
  const k = sheet('كتاب الكلمات', 1), sc = el('div', 'scroll'), g = el('div', 'grid'); const ids = [...new Set(WORLDS.flatMap(w => w.stages.flat()).filter(q => /^[LB]/.test(q)).map(q => q.split(':')[1]))];
  for (const id of ids) { if (!seen(id)) { g.append(el('div', 'q', '؟')); continue; } const w = item(id), b = el('button', isKana(id) ? 'k' : ''); if (!isKana(id)) b.append(wpic(id, 58)); b.append(el('span', w.ja.length > 4 ? 'lg' : '', jaSpan(w.ja)), el('span', '', isKana(id) ? w.pr : w.ar), el('span', 'st', '★'.repeat(Math.min(5, S.items[id].b)) || '·')); b.onclick = () => Snd.speak([['ja', id]]); g.append(b); } sc.append(g); k.append(sc);
}
function showHats() {
  const k = sheet('قبعات موتشي'), g = el('div', 'grid'); g.style.width = '100%';
  for (const h of HATS) { const own = S.hats.includes(h.id), b = el('button', S.hat === h.id ? 'on' : ''); b.append(pic(() => { c.translate(0, 22); c.scale(1.25, 1.25); drawMochi({ t: 0, hat: h.id, happy: S.hat === h.id }); }, 58), el('span', '', h.name), el('span', 'st', own ? (S.hat === h.id ? 'يلبسها' : 'عندك') : `${h.cost} زهرة`)); b.onclick = () => { if (!own && S.petals < h.cost) { Snd.fx('oops'); Snd.speak([['ar', `اِجْمَعِي ${h.cost} زَهْرَة.`]], 1); return; } if (!own) { S.petals -= h.cost; S.hats.push(h.id); Snd.fx('win'); } else Snd.fx('petal'); S.hat = h.id; save(); hud(true); showHats(); }; g.append(b); } k.append(g);
}
function showParents() {
  const k = sheet('للأهل', 1), sc = el('div', 'scroll'), p = el('div', 'par'); Snd.refresh();
  const sw = (t, key, fn) => { const b = el('button', 'sw' + (S[key] ? ' on' : ''), `<span>${t}</span><b>${S[key] ? 'نعم' : 'لا'}</b>`); b.onclick = () => { S[key] = S[key] ? 0 : 1; save(); if (fn) fn(); showParents(); }; return b; };
  const n = Object.keys(S.items).length, strong = Object.values(S.items).filter(q => q.b >= 3).length, hard = Object.keys(S.items).filter(q => S.items[q].m > 1).sort((a, b) => S.items[b].m - S.items[a].m).slice(0, 6).map(q => jaSpan(item(q).ja)).join('، ');
  const t = el('button', 'sw', `<span>جرّب الصوت الياباني</span><b>${I.ear.replace('<svg', '<svg width="26" height="26"')}</b>`); t.onclick = () => Snd.speak([['ja', 'konnichiwa']]);
  p.append(el('h3', '', 'الصوت الياباني'), el('p', '', Snd.rec ? 'مسجّل داخل اللعبة، ويعمل على كل الأجهزة حتى بلا إنترنت بعد فتحها.' : Snd.hasJa ? `موجود على هذا الجهاز: <span class="ro">${Snd.jaName.replace(/[<&]/g, '')}</span>${Snd.jaRemote ? ' (هذا الصوت يعمل عبر الإنترنت من المتصفح، ويُرسل له نص الكلمة اليابانية فقط)' : ''}` : 'غير موجود على هذا الجهاز. اللعبة تعمل وتعرض النطق مكتوباً بالعربية بدل الصوت. على الآيفون: الإعدادات، ثم تسهيلات الاستخدام، ثم المحتوى المنطوق، ثم الأصوات، ثم اليابانية.'), t,
    sw('الموسيقى', 'music', () => { Snd.music = !!S.music; }), sw('صوت التعليمات العربية', 'tell', () => { Snd.tell = !!S.tell; }), sw('افتح كل الجزر والمراحل', 'open'),
    el('h3', '', 'تقدّم الطفلة'), el('p', '', `تعلّمت ${n} من الحروف والكلمات، وثبت منها ${strong}.${hard ? ' تحتاج مراجعة: ' + hard : ''}`),
    el('p', '', 'النطق المكتوب بالعربية تقريبي، لأن العربية لا تفرّق كتابةً بين بعض الأصوات مثل u وo. الصوت الياباني هو المرجع. وقد يختلف شكل بعض الحروف قليلاً في الخطوط المطبوعة عن خط اليد.'),
    el('p', '', 'جلسة من مرحلة أو مرحلتين في اليوم تكفي. التقدّم محفوظ على هذا الجهاز فقط. لا إعلانات ولا روابط ولا جمع بيانات.'));
  const rs = el('button', 'sw', '<span>ابدأ من جديد (اضغط مطوّلاً ٣ ثوانٍ)</span><b>مسح</b>'); let tm; rs.onpointerdown = () => { rs.style.background = '#ffd0cc'; tm = setTimeout(() => { S = fresh(); save(); location.reload(); }, 3000); }; rs.onpointerup = rs.onpointerleave = rs.onpointercancel = () => { clearTimeout(tm); rs.style.background = ''; }; p.append(rs); sc.append(p); k.append(sc);
}
async function ending() { S.end = 1; save(); for (let i = 0; i < 9; i++) setTimeout(() => { if (mode === 'map') { Snd.fx('bang'); burst(Math.random() * VW, VH * (.1 + Math.random() * .5), 40, PARTY, 220); } }, i * 450); const k = el('div', 'card'); k.append(el('h2', '', 'عاد النور إلى كل الجزر!'), pic(() => { c.translate(0, 50); c.scale(.84, .84); drawNour({ t: 0, happy: 1, cheer: 1 }); }, 120), el('div', 'w', jaSpan('ありがとう')), el('div', 'p', 'أنتِ بطلة الكلمات!'), press(el('button', 'big', 'يا سلام!'), closeOv)); ov(k).parentNode.style.background = 'none'; Snd.speak([['ar', 'عَادَ النُّورُ إِلَى كُلِّ الجُزُر. أَنْتِ بَطَلَةُ الكَلِمَات!'], ['ja', 'arigatou']]); }

/* ---------- البداية والقصة ---------- */
function title() {
  resetRun(); mode = 'title'; const s = scene = makeScene('forest'); s.free = false; s.hero.x = VW / 2 + 20; s.focus = 0; s.mo.x = VW / 2 - 60; s.ents.push({ x: VW / 2 + 110, draw: t => stoneLantern(1, t) }); hud(false);
  const k = el('div', 'title'); k.append(el('div', '', `<h1>نور وجزر الكلمات</h1><div style="height:10px"></div>${jaSpan('ことばのしま')}`)); const b = el('button', 'big sun', 'هيا نلعب!'); b.style.cssText = 'font-size:32px;padding:12px 48px'; b.onclick = () => { Snd.unlock(); Snd.fx('good'); $('#bHome').style.visibility = ''; S.intro ? showMap() : story(); }; k.append(b); ov(k, 1);
}
async function story() {
  closeOv(); const s = scene; s.hero.cheer = 0; let lit = 1; s.ents.length = 0; s.ents.push({ x: VW / 2 + 110, draw: t => stoneLantern(lit, t) }, { x: VW / 2 - 130, draw: t => stoneLantern(lit, t) });
  const tapNext = () => live(new Promise(res => { const bar = $('#bar'); bar.innerHTML = ''; bar.hidden = false; const b = el('button', 'big', 'التالي'); b.onclick = () => { Snd.fx('tap'); hideBar(); res(); }; bar.append(b); }));
  talk('أنا نور، وهذا صديقي موتشي!', { cut: 1 }); s.hero.happy = 1; await tapNext();
  talk('هذه الجزر تضيء بكلمات يابانية جميلة.', { cut: 1 }); s.hero.happy = 0; await tapNext();
  lit = 0; Snd.fx('splash'); const w = { x: -80, y: -170, front: 1, draw: t => { cloud(0, 0, 1.4, '#c9c3da'); eyes(36, -6, 12, 5, { blink: 1 }); P('M-20 20 H-70 M-10 34 H-84', null, '#e6e1f0', 6); } }; s.ents.push(w); anim(3.5, k => { w.x = -80 + k * (VW + 260); }); talk('جاء نسيم النسيان، فانطفأت الفوانيس!', { cut: 1 }); await tapNext();
  talk('كل كلمة نتعلّمها تعيد الضوء. هيا معنا!', { cut: 1 }); s.hero.cheer = 1; s.hero.happy = 1; await tapNext(); S.intro = 1; save(); startStage(0, 0);
}
function showHome() { $('#bHome').style.visibility = ''; $('#prog').style.visibility = ''; }
$('#bHome').innerHTML = I.map; $('#bHome').onclick = () => { Snd.fx('tap'); save(); showMap(); };
{ const q = pic(ICON.hana, 26); $('#cnt canvas').replaceWith(q); }

/* ---------- منع التكبير على الآيفون ---------- */
for (const ev of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !(e.target.closest && e.target.closest('.scroll'))) e.preventDefault(); }, { passive: false });
let lastTouch = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTouch < 320 && !(e.target.closest && e.target.closest('button'))) e.preventDefault(); lastTouch = n; }, { passive: false });
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250)); addEventListener('pagehide', save);
resize(); title(); requestAnimationFrame(frame);
