'use strict';
/* ===== الصوت: النطق من أصوات الجهاز، والموسيقى والمؤثرات مولّدة بالكود ===== */
const Snd = (() => {
  let ac = null, out, mus, timer = 0, nextT = 0, beat = 0, tune = 'forest', musicOn = true, tellOn = true;
  let ja = null, ar = null, token = 0, warmed = false, keep = null;
  const synth = window.speechSynthesis || null;

  // ----- اختيار الأصوات -----
  const NOVELTY = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|bahh|bells|jester|organ|whisper|zarvox/i;
  function pick(prefix, good) {
    if (!synth) return null;
    const v = synth.getVoices().filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(prefix));
    const score = v => (v.localService ? 20 : 0) + (good.test(v.name) ? 10 : 0) + (/enhanced|premium|siri|natural/i.test(v.name) ? 6 : 0) - (NOVELTY.test(v.name) ? 15 : 0);
    return v.sort((a, b) => score(b) - score(a))[0] || null;
  }
  function refresh() { ja = pick('ja', /kyoko|o-ren|hattori|haruka|ayumi|nanami|google/i); ar = pick('ar', /majed|maged|naayf|hamed|zariyah|mariam|tarik|laila|google/i); }
  if (synth) { refresh(); if (synth.addEventListener) synth.addEventListener('voiceschanged', refresh); else synth.onvoiceschanged = refresh; for (const ms of [300, 1200, 3000]) setTimeout(refresh, ms); }

  function utter(text, v, rate, my) {
    return new Promise(res => {
      let done = false; const end = () => { if (!done) { done = true; res(); } };
      const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = rate; u.pitch = 1; u.onend = u.onerror = end; keep = u;
      setTimeout(end, 2500 + text.length * 260);
      setTimeout(() => { if (my !== token) return end(); try { synth.resume(); synth.speak(u); } catch (e) { end(); } }, 30);
    });
  }
  // ----- التسجيلات الجاهزة (voice.js)، وصوت الجهاز بديل عند غيابها -----
  const bare = x => x.replace(/[\u064b-\u0652]/g, '').replace(/[.!،:؟…]/g, ' ').replace(/\s+/g, ' ').trim();
  const clip = (l, x) => window.CLIPS && window.CLIPS[l === 'ar' ? bare(x) : x];
  const bufs = new Map(); let src = null;
  async function load(b64) {
    if (bufs.has(b64)) return bufs.get(b64);
    const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    const b = await new Promise((ok, no) => { const p = ac.decodeAudioData(a.buffer, ok, no); if (p && p.catch) p.catch(no); });
    if (bufs.size > 60) bufs.delete(bufs.keys().next().value); bufs.set(b64, b); return b;
  }
  async function play(b64, my) {
    if (ac.state !== 'running') await Promise.race([ac.resume().catch(() => { }), new Promise(r => setTimeout(r, 400))]);
    const b = await load(b64); if (my !== token) return;
    await new Promise(res => { const n = src = ac.createBufferSource(); n.buffer = b; n.connect(out); n.onended = res; endsAt = Date.now() + b.duration * 1000; setTimeout(res, b.duration * 1000 + 400); n.start(); });
  }
  const mute = () => { if (src) { try { src.stop(); } catch (e) { } src = null; } };
  /* list: [['ar', نص], ['ja', معرّف أو نص], ...]
     كلام المعلّق لا يقطع جملة بدأت: ينتظر نهايتها، وإن تراكم الكلام يُقال الأحدث فقط.
     أما ضغط الطفلة على كلمة يابانية أو cut فيُسمع فوراً. */
  let now = null, queued = 0, endsAt = 0;
  async function speak(list, cut) {
    list = list.filter(q => q[1]);
    const mine = ++queued;
    if (!cut && list.length && list[0][0] === 'ar') { while (now) { await now; if (mine !== queued) return; } }
    // ضغطة على كلمة والجملة العربية توشك أن تنتهي: نتركها تكمل
    else if (!cut && now && endsAt - Date.now() < 1700) { await now; if (mine !== queued) return; }
    return run(list);
  }
  const say1 = async p => { now = p; await p; if (now === p) now = null; };
  async function run(list) {
    const my = ++token; mute();
    if (synth) { try { if (synth.speaking || synth.pending) synth.cancel(); } catch (e) { } }
    duck(true);
    for (const [l, x] of list) {
      if (my !== token) return;
      const rec = (l === 'ja' || tellOn) && clip(l, l === 'ja' ? item0(x).ja : x);
      if (rec && ac) { try { await say1(play(rec, my)); if (l === 'ar') await new Promise(r => setTimeout(r, 120)); continue; } catch (e) { now = null; } }
      if (l === 'ar') { if (ar && tellOn) { endsAt = Date.now() + 700 + 110 * x.replace(/[\u064b-\u0652]/g, '').length; await say1(utter(x, ar, 1, my)); await new Promise(r => setTimeout(r, 180)); } }
      else {
        const w = item0(x);
        endsAt = 0; if (ja) await say1(utter(w.ja, ja, w.ja.length < 2 ? .7 : .78, my));
        else { w.ja.split('').forEach((_, i) => tone(660 + 90 * (i % 3), i * .16, .2, .1, 'triangle')); await new Promise(r => setTimeout(r, 260 + w.ja.length * 160)); }
      }
    }
    if (my === token) duck(false);
  }
  const item0 = x => (KANA[x] || WORDS[x]) ? item(x) : { ja: x };
  function hush() { token++; mute(); queued++; now = null; if (synth) try { synth.cancel(); } catch (e) { } duck(false); }

  // ----- محرك الصوت -----
  function unlock() {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
      ac = new A(); out = ac.createGain(); out.gain.value = .8; out.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5; mus.connect(out);
      nextT = ac.currentTime + .1; timer = setInterval(sched, 90);
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
    if (synth && !warmed) { warmed = true; refresh(); try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { } }
  }
  for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); if (ac) ac.suspend().catch(() => { }); } else if (ac) { ac.resume().catch(() => { }); nextT = ac.currentTime + .2; } });

  function tone(f, d, len, vol, type, to, dest) {
    if (!ac || ac.state !== 'running') return;
    const t = ac.currentTime + (d || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + len + .03);
  }
  const FX = {
    tap: () => tone(620, 0, .08, .12, 'triangle', 820),
    petal: () => { tone(1180, 0, .12, .1); tone(1570, .05, .16, .09); },
    good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .075, .3, .15, 'triangle')),
    oops: () => { tone(330, 0, .16, .12, 'sine', 270); tone(270, .15, .22, .11, 'sine', 225); },
    hop: () => tone(300, 0, .2, .14, 'sine', 720),
    pop: () => tone(900, 0, .09, .16, 'square', 250),
    splash: () => { tone(240, 0, .25, .14, 'sine', 90); tone(700, .03, .18, .05, 'triangle', 200); },
    open: () => [392, 494, 587, 784].forEach((f, i) => tone(f, i * .1, .45, .13, 'triangle')),
    stroke: () => { tone(880, 0, .12, .1, 'triangle'); tone(1320, .07, .18, .08, 'triangle'); },
    win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .13, .42, .16, 'triangle'); tone(f / 2, i * .13, .4, .08); }),
    bang: () => { tone(160, 0, .5, .2, 'sine', 50);[1568, 2093, 1760].forEach((f, i) => tone(f, .08 + i * .06, .35, .05)); }
  };
  // ----- موسيقى خماسية هادئة -----
  const SC = { forest: [392, 440, 523, 587, 659, 784], beach: [349, 392, 440, 523, 587, 698], color: [440, 494, 587, 659, 740, 880], food: [392, 440, 494, 587, 659, 784], star: [330, 392, 440, 494, 587, 659] };
  const SEQ = [0, -1, 2, 3, 4, -1, 3, 2, 0, -1, 1, 2, 3, -1, -1, -1, 4, -1, 5, 4, 3, -1, 2, 3, 2, -1, 1, 0, 1, -1, -1, -1];
  function sched() {
    if (!ac || ac.state !== 'running') return;
    if (nextT < ac.currentTime - .3) nextT = ac.currentTime + .05;
    const s = SC[tune] || SC.forest, L = tune === 'star' ? .34 : .27;
    while (nextT < ac.currentTime + .3) {
      if (musicOn) { const d = nextT - ac.currentTime, n = SEQ[beat % 32]; if (n >= 0) tone(s[n], d, .5, .085, 'triangle', 0, mus); if (beat % 8 === 0) tone(s[[0, 2, 1, 0][(beat / 8 | 0) % 4]] / 2, d, 1.5, .1, 'sine', 0, mus); if (beat % 8 === 4) tone(s[3] / 2, d, .9, .05, 'sine', 0, mus); }
      beat++; nextT += L;
    }
  }
  function duck(on) { if (ac) mus.gain.setTargetAtTime(on ? .13 : .5, ac.currentTime, .12); }
  return {
    speak, hush, unlock, fx: n => FX[n](), tune: n => { tune = n; },
    set music(v) { musicOn = v; }, set tell(v) { tellOn = v; },
    get rec() { return !!window.CLIPS; }, get hasJa() { return !!window.CLIPS || !!ja; }, get jaName() { return ja ? ja.name : ''; }, get jaRemote() { return !!ja && !ja.localService; }, get hasAr() { return !!ar; }, refresh
  };
})();
