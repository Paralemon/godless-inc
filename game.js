// Godless Inc. (working title): an evil megacorporation incremental. Prototype.
// Two layouts: wide (desktop) and tall (phone). The layout follows the screen shape.
(() => {
  let W = 384, H = 216, SW = 220, CX = 128, PORTRAIT = false;
  const PX = 224, PW = 156, GROUND = 206, SCN_W = 220;
  const RAID_EVERY = 75, SAVE_KEY = 'godless-v1';
  const cv = document.getElementById('c');
  const stage = document.getElementById('stage') || document.documentElement;
  const ctx = cv.getContext('2d');
  const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const text = (s, x, y, c, sc) => drawText(ctx, s, x, y, c, sc);
  const C = { gold: '#ffd166', cyan: '#4de8e0', mag: '#ff4fa3', red: '#ff4040', green: '#6dff8a',
    dim: '#56607a', faint: '#2e3550', white: '#dfe6f4', panel: '#0b0d16', line: '#10131f' };

  // Phones keep their progress between visits. Desktop starts fresh on every load (playtest setting).
  const MOBILE = (navigator.maxTouchPoints || 0) > 0 || window.innerHeight > window.innerWidth * 1.15;
  const KEEP_SAVE = MOBILE;

  // ---------- data ----------
  const TIERS = [
    { name: 'STARTUP', cost: null, blurb: 'ONE SMALL OFFICE AND A DREAM. THE DREAM IS MONEY.' },
    { name: 'HEAD OFFICE', cost: { cr: 600 }, blurb: 'GLASS, STEEL, AND A FOUNTAIN NOBODY MAY TOUCH.' },
    { name: 'CORPORATE TOWER', cost: { cr: 20000, data: 100 }, blurb: 'FORTY FLOORS. THE ELEVATOR ASKS FOR YOUR RANK.' },
    { name: 'ARCOLOGY', cost: { cr: 600000, data: 5000 }, blurb: 'STAFF LIVE INSIDE NOW. THE DOORS LOCK FROM OUTSIDE.' },
    { name: 'SOVEREIGN ZONE', cost: { cr: 3e7, data: 200000 }, blurb: 'THE LAW STOPS AT THE LOBBY. YOURS STARTS THERE.' },
    { name: 'THE SPIRE', cost: { cr: 1e9, data: 4e6 }, blurb: 'IT BLOCKS THE SUN. YOU SELL THE LIGHT BACK.' },
    { name: 'GODLESS', cost: { cr: 4e10, data: 1e8 }, blurb: 'THERE IS NO SKY NOW. ONLY THE LOGO.' },
  ];
  const DEPTS = [
    { id: 'vend', name: 'SOY-SNACK KIOSKS', tier: 1, cost: 10, prod: 1, res: 'cr', fl: 'TASTES LIKE CHICKEN. CONTAINS NO CHICKEN. OR TASTE.' },
    { id: 'cube', name: 'CUBICLE FARM', tier: 1, cost: 100, prod: 6, res: 'cr', fl: 'WAGE SLAVES, FREE-RANGE. THE RANGE IS ONE DESK.' },
    { id: 'data', name: 'DATA HARVESTING', tier: 2, cost: 400, prod: 0.5, res: 'data', fl: 'IF IT IS FREE, YOU ARE THE PRODUCT. IT IS NOT FREE.' },
    { id: 'sec', name: 'CORP SECURITY', tier: 2, cost: 150, prod: 2, res: 'sec', growth: 1.5, fl: 'ARMED RESPONSE IN 90 SECONDS. PLATINUM PLAN ONLY.' },
    { id: 'clinic', name: 'CHROME CLINIC', tier: 3, cost: 6000, prod: 150, res: 'cr', fl: 'NEW ARM, ZERO PERCENT FINANCING. THE ARM REPORTS TO US.' },
    { id: 'ice', name: 'BLACK ICE LAB', tier: 4, cost: 50000, prod: 30, res: 'data', fl: 'THE FIREWALL THAT STOPS YOUR HEART.' },
    { id: 'arms', name: 'ARMS DIVISION', tier: 4, cost: 90000, prod: 2000, res: 'cr', fl: 'PEACE THROUGH SUPERIOR INVOICING.' },
    { id: 'orbit', name: 'ORBITAL BANK', tier: 5, cost: 1.5e6, prod: 30000, res: 'cr', fl: 'NO TAXES IN LOW ORBIT. NO EXTRADITION EITHER.' },
    { id: 'altar', name: 'SUBLEVEL 13', tier: 6, cost: 3e7, prod: 600000, res: 'cr', fl: 'THE BOARD WANTS GROWTH. THE THING DOWNSTAIRS WANTS MORE.' },
  ];
  const DEPT = {}; DEPTS.forEach((d) => { DEPT[d.id] = d; });
  const POLICIES = [
    ['shrink', 'SHRINKFLATION', 1, { cr: 120 }, { vend: 2 }, 'SAME PRICE. NEW, LIGHTER FEEL.'],
    ['overtime', 'UNPAID OVERTIME', 1, { cr: 600 }, { cube: 2 }, 'PASSION IS ITS OWN REWARD. IT IS THE ONLY ONE.'],
    ['tos', 'TERMS OF SERVICE', 2, { cr: 2500 }, { data: 2 }, 'PAGE 400, CLAUSE 9: WE OWN YOUR DREAMS.'],
    ['scrip', 'COMPANY SCRIP', 2, { cr: 5000 }, { cube: 2 }, 'WAGES ARE NOW PAID IN STORE CREDIT.'],
    ['police', 'PRIVATE POLICE', 3, { cr: 20000 }, { sec: 2 }, 'TO PROTECT AND SERVE THE SHAREHOLDERS.'],
    ['dreamads', 'ADS IN DREAMS', 3, { cr: 30000, data: 150 }, { vend: 4 }, 'SLEEP IS JUST UNMONETIZED SCREEN TIME.'],
    ['organs', 'SUBSCRIPTION ORGANS', 3, { cr: 60000 }, { clinic: 2 }, 'MISS A PAYMENT AND THE KIDNEY LOCKS.'],
    ['pods', 'SLEEP PODS', 4, { cr: 500000 }, { cube: 4 }, 'GOING HOME WAS A SECURITY RISK ANYWAY.'],
    ['lethal', 'LETHAL FIREWALL', 4, { cr: 400000, data: 3000 }, { sec: 2, ice: 2 }, 'TRESPASSERS WILL BE DEPRECIATED.'],
    ['bothsides', 'ARM BOTH SIDES', 4, { cr: 1.5e6 }, { arms: 2 }, 'SELL TO BOTH ARMIES. SPONSOR THE PEACE TALKS.'],
    ['genome', 'PATENT THE GENOME', 5, { cr: 2e7, data: 60000 }, { clinic: 4 }, 'YOUR DNA IS NOW IN BREACH OF COPYRIGHT.'],
    ['weather', 'OWN THE WEATHER', 5, { cr: 4e7 }, { orbit: 2 }, 'RAIN IS A PREMIUM FEATURE. SO IS NO RAIN.'],
    ['govt', 'BUY THE GOVERNMENT', 6, { cr: 6e8, data: 2e6 }, { all: 2 }, 'IT TURNED OUT CHEAPER THAN LOBBYING.'],
    ['feed', 'FEED THE ALTAR', 6, { cr: 1e9 }, { altar: 3 }, 'HUMAN RESOURCES, AT LAST USED LITERALLY.'],
  ].map(([id, name, tier, cost, eff, fl]) => ({ id, name, tier, cost, eff, fl }));
  const RANKS = [[0, 'LEGITIMATE BUSINESS'], [2, 'ETHICALLY FLEXIBLE'], [5, 'MORALLY BANKRUPT'], [8, 'CARTOON VILLAIN'],
    [11, 'HUMAN RIGHTS FOOTNOTE'], [14, 'CRIME AGAINST HUMANITY'], [17, 'FULL DYSTOPIA'], [20, 'GODLESS']];

  // Playtest dial: 1 is the designed cost of everything, lower is cheaper and faster.
  const COST = 0.6;
  DEPTS.forEach((d) => { d.cost = Math.ceil(d.cost * COST); });
  for (const o of TIERS.concat(POLICIES)) if (o.cost) for (const k in o.cost) o.cost[k] = Math.ceil(o.cost[k] * COST);

  // ---------- state ----------
  const fresh = () => ({ cr: 0, data: 0, tier: 1, lvl: {}, pol: {}, runs: 0, foiled: 0, raidT: RAID_EVERY, won: false, last: 0 });
  let S = fresh(), loaded = false;
  if (KEEP_SAVE) {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (d && d.tier) { S = Object.assign(fresh(), d); loaded = true; }
    } catch (e) { S = fresh(); }
  }
  function save() {
    if (!KEEP_SAVE) return;
    S.last = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
  }

  let mouse = { x: -99, y: -99 }, btns = [], tab = 0, info = null, down = null;
  let news = null, floaters = [], overlay = null, titleUp = true, pending = null;
  let T = 0, dirty = true, shakeUntil = 0, flash = null, zapUntil = 0;
  let scroll = 0, LT = 0, LB = 0, resetArmed = 0;

  // ---------- sound and touch feedback ----------
  // Sounds are synthesized, short and quiet. Haptics use the phone's vibration where the
  // browser offers it; on iPhones, which do not, a hidden switch control is toggled instead,
  // which makes recent iOS versions give one light tick.
  let sndMode = 'all', actx = null, lastCoin = 0; // 'all' = music and effects, 'fx' = effects only, 'off'
  try { const m = localStorage.getItem('godless-sound'); sndMode = m === 'off' ? 'off' : m === 'fx' ? 'fx' : 'all'; } catch (e) {}
  let soundOn = sndMode !== 'off';
  const sndLabel = () => (sndMode === 'all' ? 'MUSIC ON' : sndMode === 'fx' ? 'FX ONLY' : 'MUTED');
  function audio() {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { try { actx = new AC(); } catch (e) {} } }
    if (actx && actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!soundOn) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function buzz(pattern) {
    try {
      if (navigator.vibrate) { navigator.vibrate(pattern); return; }
      const label = document.createElement('label'); label.setAttribute('aria-hidden', 'true'); label.style.display = 'none';
      const input = document.createElement('input'); input.type = 'checkbox'; input.setAttribute('switch', '');
      label.appendChild(input); document.head.appendChild(label); label.click(); document.head.removeChild(label);
    } catch (e) {}
  }
  const FX = {
    coin() { if (T - lastCoin > 0.05) { lastCoin = T; tone(1175, 0.06, 'triangle', 0.05, 0, 1568); } buzz(8); },
    tab() { tone(700, 0.03, 'square', 0.02); buzz(6); },
    deny() { tone(130, 0.09, 'sine', 0.07, 0, 90); buzz(12); },
    buy() { tone(523, 0.07, 'triangle', 0.06); tone(784, 0.09, 'triangle', 0.06, 0.06); buzz(14); },
    policy() { tone(196, 0.22, 'sawtooth', 0.03); tone(233, 0.22, 'sawtooth', 0.03, 0.02); tone(392, 0.12, 'triangle', 0.04, 0.16); buzz([14, 40, 14]); },
    expand() {
      [262, 330, 392, 523, 659].forEach((f, i) => tone(f, 0.16, 'triangle', 0.07, i * 0.09));
      tone(65, 0.9, 'sine', 0.12, 0.05, 40); buzz([30, 50, 30, 50, 80]);
    },
    foiled() { tone(400, 0.12, 'square', 0.03, 0, 1400); tone(1047, 0.1, 'triangle', 0.05, 0.12); buzz([10, 30, 10]); },
    raid() { for (let i = 0; i < 3; i++) { tone(620, 0.13, 'square', 0.035, i * 0.3); tone(440, 0.13, 'square', 0.035, i * 0.3 + 0.15); } buzz([60, 60, 60, 60, 120]); },
    start() { tone(330, 0.12, 'triangle', 0.06); tone(494, 0.18, 'triangle', 0.06, 0.1); buzz(10); },
  };
  const fx = (name) => { try { FX[name](); } catch (e) {} };
  function toggleSound() {
    sndMode = sndMode === 'all' ? 'fx' : sndMode === 'fx' ? 'off' : 'all';
    soundOn = sndMode !== 'off';
    try { localStorage.setItem('godless-sound', sndMode); } catch (e) {}
    if (sndMode === 'all') startMusic(); else stopMusic();
    if (soundOn) fx('tab'); else buzz(6);
  }

  // ---------- music ----------
  // A dark synthwave loop, generated live: no audio file. Eight bars in A minor
  // (Am, F, Dm, E) at 92 beats a minute. Layers join as the tower grows:
  // snare and arpeggio at tier 2, busier hats at 3, a lead line at 4, and the
  // whole track drops three semitones at tier 6.
  const S16 = 60 / 92 / 4;
  const ROOTS = [45, 41, 38, 40], CHORDS = [[57, 60, 64], [57, 60, 65], [57, 62, 65], [56, 59, 64]];
  const LEAD = [[0, 76, 3], [3, 74, 1], [4, 72, 2], [6, 71, 1], [7, 69, 1], [8, 72, 3], [11, 69, 1], [12, 65, 3], [15, 67, 1],
    [16, 69, 2], [18, 74, 2], [20, 77, 3], [23, 76, 1], [24, 76, 2], [26, 71, 2], [28, 68, 3], [31, 71, 1]];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let mus = null;
  function musicSetup(a) {
    const out = a.createGain(); out.gain.value = 0.0001;
    const comp = a.createDynamicsCompressor(); out.connect(comp); comp.connect(a.destination);
    const delay = a.createDelay(1); delay.delayTime.value = S16 * 3;
    const fb = a.createGain(); fb.gain.value = 0.35;
    const wet = a.createGain(); wet.gain.value = 0.3;
    delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(out);
    const nb = a.createBuffer(1, a.sampleRate, a.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return { out, delay, nb, step: 0, loop: 0, next: 0, timer: 0 };
  }
  function voice(a, m, type, f, t, dur, vol, o) {
    o = o || {};
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = type; osc.frequency.setValueAtTime(f, t); if (o.detune) osc.detune.value = o.detune;
    let node = osc;
    if (o.lp) {
      const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = o.q || 1;
      fl.frequency.setValueAtTime(o.lp, t); if (o.lpTo) fl.frequency.exponentialRampToValueAtTime(o.lpTo, t + dur);
      osc.connect(fl); node = fl;
    }
    const att = o.att || 0.005, rel = o.rel || 0.05;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att);
    g.gain.setValueAtTime(vol, Math.max(t + att, t + dur - rel)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    node.connect(g); g.connect(m.out); if (o.send) g.connect(m.delay);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  function noiseHit(a, m, t, dur, vol, type, freq) {
    const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    src.buffer = m.nb; fl.type = type; fl.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(m.out);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }
  function schedStep(a, m, step, t, tier) {
    const tr = tier >= 6 ? -3 : 0, bar = step >> 4, ci = (bar >> 1) & 3, s = step & 15;
    if (s % 4 === 0) { // kick
      const osc = a.createOscillator(), g = a.createGain();
      osc.frequency.setValueAtTime(150, t); osc.frequency.exponentialRampToValueAtTime(48, t + 0.11);
      g.gain.setValueAtTime(0.42, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(g); g.connect(m.out); osc.start(t); osc.stop(t + 0.25);
    }
    if (tier >= 2 && (s === 4 || s === 12)) { noiseHit(a, m, t, 0.2, 0.12, 'bandpass', 1900); voice(a, m, 'triangle', 185, t, 0.1, 0.07); }
    if (s % 4 === 2) noiseHit(a, m, t, 0.04, 0.045, 'highpass', 7000);
    else if (tier >= 3 && s % 2 === 1) noiseHit(a, m, t, 0.025, 0.02, 'highpass', 8000);
    if (s % 2 === 0) { // rolling bass
      const n = ROOTS[ci] + tr + [0, 0, 12, 0, 0, 0, 12, 0][s >> 1];
      voice(a, m, 'sawtooth', hz(n), t, S16 * 1.8, 0.16, { lp: 900, lpTo: 220, q: 3, rel: 0.04 });
    }
    if (step % 32 === 0) { // pad, one chord every two bars
      const dur = S16 * 32 + 0.4;
      for (const n of CHORDS[ci]) for (const det of [-8, 8]) voice(a, m, 'sawtooth', hz(n + tr), t, dur, 0.022, { detune: det, lp: tier >= 6 ? 700 : 1100, att: 0.7, rel: 1.2 });
      voice(a, m, 'triangle', hz(ROOTS[ci] + tr + 12), t, dur, 0.04, { att: 0.7, rel: 1.2 });
    }
    if (tier >= 2) { // arpeggio with echo
      const n = CHORDS[ci][[0, 1, 2, 1][s % 4]] + 12 + tr + (s >= 8 && bar % 2 ? 12 : 0);
      voice(a, m, 'square', hz(n), t, S16 * 0.9, 0.02, { lp: 2400, send: true, rel: 0.05 });
    }
    if (tier >= 4 && m.loop % 2 === 1) { // lead, every other time round
      for (const [b, n, d] of LEAD) if (b * 4 === step) voice(a, m, 'sawtooth', hz(n + tr), t, d * 4 * S16 * 0.95, 0.045, { lp: 2000, q: 2, att: 0.03, rel: 0.12, send: true });
    }
  }
  function musicTick() {
    const a = actx; if (!a || !mus || a.state !== 'running') return;
    if (mus.next < a.currentTime) mus.next = a.currentTime + 0.06;
    while (mus.next < a.currentTime + 0.35) {
      schedStep(a, mus, mus.step, mus.next, S.tier);
      mus.next += S16; mus.step++;
      if (mus.step >= 128) { mus.step = 0; mus.loop++; }
    }
  }
  function startMusic() {
    if (sndMode !== 'all') return;
    const a = audio(); if (!a) return;
    if (!mus) mus = musicSetup(a);
    const t = a.currentTime;
    mus.out.gain.cancelScheduledValues(t); mus.out.gain.setValueAtTime(0.0001, t);
    mus.out.gain.exponentialRampToValueAtTime(0.5, t + 2.5);
    if (!mus.timer) { mus.step = 0; mus.next = 0; mus.timer = setInterval(musicTick, 90); }
  }
  function stopMusic() {
    if (!mus || !actx) return;
    const t = actx.currentTime;
    mus.out.gain.cancelScheduledValues(t); mus.out.gain.setValueAtTime(Math.max(0.0001, mus.out.gain.value), t);
    mus.out.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    clearInterval(mus.timer); mus.timer = 0;
  }
  // Renders the track offline and reports its loudness; used for testing only.
  async function measureMusic(seconds, tier) {
    const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const a = new OC(1, 44100 * seconds, 44100), m = musicSetup(a);
    m.out.gain.value = 0.5; m.loop = 1;
    for (let st = 0, t = 0.05; t < seconds - 0.3; st++, t += S16) schedStep(a, m, st % 128, t, tier);
    const buf = await a.startRendering(), d = buf.getChannelData(0);
    let peak = 0, sum = 0, bad = 0;
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; sum += v * v; if (!isFinite(v)) bad++; }
    return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(3), bad };
  }

  // ---------- rules ----------
  const lv = (id) => S.lvl[id] || 0;
  function polMult(id) {
    let m = 1;
    for (const p of POLICIES) if (S.pol[p.id]) { if (p.eff[id]) m *= p.eff[id]; if (p.eff.all && id !== 'sec') m *= p.eff.all; }
    return m;
  }
  const tierMult = () => Math.pow(2, S.tier - 1);
  const unit = (d) => d.prod * polMult(d.id) * (d.res === 'sec' ? 1 : tierMult());
  const prod = (d) => lv(d.id) * unit(d);
  function rate(res) { let r = 0; for (const d of DEPTS) if (d.res === res) r += prod(d); return r; }
  const deptCost = (d) => Math.ceil(d.cost * Math.pow(d.growth || 1.15, lv(d.id)));
  const threat = () => (S.tier < 2 ? 0 : Math.round(5 * Math.pow(2, S.tier - 2)));
  const security = () => rate('sec');
  const afford = (c) => S.cr >= (c.cr || 0) && S.data >= (c.data || 0);
  const pay = (c) => { S.cr -= c.cr || 0; S.data -= c.data || 0; };
  const evil = () => S.tier - 1 + Object.keys(S.pol).length;
  function rank() { let r = RANKS[0][1]; for (const [n, name] of RANKS) if (evil() >= n) r = name; return r; }
  const clickGain = () => Math.max(1, rate('cr') * 0.1);
  const totalLevels = () => DEPTS.reduce((a, d) => a + lv(d.id), 0);
  const unitName = (d) => (d.res === 'cr' ? 'CR/S' : d.res === 'data' ? 'DATA/S' : 'SECURITY');
  const effText = (p) => Object.keys(p.eff).map((k) => (k === 'all' ? 'EVERYTHING' : DEPT[k].name) + ' X' + p.eff[k]).join(', ');
  const availPolicies = () => POLICIES.filter((p) => !S.pol[p.id] && p.tier <= S.tier);

  function fmt(n) {
    if (n < 0) return '-' + fmt(-n);
    if (n < 10) return (Math.floor(n * 10) / 10).toFixed(1).replace(/\.0$/, '');
    if (n < 1000) return String(Math.floor(n));
    const u = ['K', 'M', 'B', 'T']; let i = -1;
    while (n >= 1000 && i < 3) { n /= 1000; i++; }
    return (n < 100 ? (Math.floor(n * 10) / 10).toFixed(1).replace(/\.0$/, '') : String(Math.floor(n))) + u[i];
  }
  const fmtCost = (c) => [c.cr ? fmt(c.cr) + ' CR' : '', c.data ? fmt(c.data) + ' DT' : ''].filter(Boolean).join(' ');
  const say = (title, sub, secs) => { news = { title, sub, until: T + (secs || 7) }; };
  const floatText = (s, x, y, c) => { floaters.push({ s, x, y, c, life: 1 }); };

  function buyDept(id) {
    const d = DEPT[id], c = { cr: deptCost(d) };
    if (d.tier > S.tier || !afford(c)) return false;
    pay(c); S.lvl[id] = lv(id) + 1; dirty = true; fx('buy');
    if (S.lvl[id] === 1) say('NEW DEPARTMENT: ' + d.name, d.fl);
    save();
    return true;
  }
  function buyPol(id) {
    const p = POLICIES.find((q) => q.id === id);
    if (!p || S.pol[id] || p.tier > S.tier || !afford(p.cost)) return false;
    pay(p.cost); S.pol[id] = 1; dirty = true; fx('policy');
    say('POLICY ENACTED: ' + p.name, p.fl);
    save();
    return true;
  }
  function expand() {
    const next = TIERS[S.tier];
    if (!next || !afford(next.cost)) return false;
    pay(next.cost); S.tier++; dirty = true; fx('expand');
    shakeUntil = T + 0.8; flash = { c: '255,255,255', until: T + 0.5 };
    say('THE TOWER GROWS: ' + next.name, next.blurb, 10);
    if (S.tier === 2) S.raidT = RAID_EVERY;
    if (S.tier === TIERS.length && !S.won) {
      S.won = true;
      overlay = ['THE TOWER IS FINISHED', '', 'IT HAS NO TOP FLOOR.', 'IT HAS NO GOD ABOVE IT.', 'IT HAS EXCELLENT MARGINS.', '', 'END OF THE PROTOTYPE.'];
    }
    save();
    return true;
  }
  function resolveRaid() {
    S.runs++;
    if (security() >= threat()) {
      S.foiled++;
      const bounty = Math.max(50, rate('cr') * 20);
      S.cr += bounty; zapUntil = T + 0.8; fx('foiled');
      say('BREAK-IN FOILED. SECURITY HELD.', 'THE INTRUDERS ACCEPTED UNPAID INTERNSHIPS. +' + fmt(bounty) + ' CR');
    } else {
      const lc = S.cr * 0.25, ld = S.data * 0.4;
      S.cr -= lc; S.data -= ld; flash = { c: '255,40,40', until: T + 0.9 }; fx('raid');
      say('BREAK-IN! RUNNERS HIT THE VAULT.', 'LOST ' + fmt(lc) + ' CR AND ' + fmt(ld) + ' DATA. BUY SECURITY.', 9);
    }
  }
  function tick(dt) {
    S.cr += rate('cr') * dt; S.data += rate('data') * dt;
    if (S.tier >= 2) { S.raidT -= dt; if (S.raidT <= 0) { resolveRaid(); S.raidT = RAID_EVERY; } }
  }

  // ---------- scene ----------
  function rng(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const SKY = [
    ['#2b2d5c', '#5a3d7a', '#c0567a', '#f0a070'], ['#252850', '#4a3870', '#a04c74', '#d88868'],
    ['#1e2244', '#3a3360', '#70446a', '#a87060'], ['#181c34', '#2c2c48', '#4c3c50', '#6c5848'],
    ['#12141f', '#22222e', '#3a2c30', '#54382c'], ['#0c0c14', '#1a1218', '#30141a', '#4a1a18'],
    ['#080408', '#200608', '#4a0a0c', '#7a1410'],
  ];
  const SUN = ['#ffe9b0', '#f6d9a0', '#d8b888', '#a88c6c', '#7a5a48', '#6a2a20', '#8a1810'];
  const FAR = ['#3a3466', '#322e5c', '#2a2850', '#22223e', '#1a1a2c', '#14121e', '#120a10'];
  const NEAR = ['#1e1c3c', '#1a1936', '#16162e', '#121226', '#0e0e1c', '#0a0a14', '#07060a'];
  const TB = ['#56627e', '#465274', '#384464', '#2a3350', '#1e2439', '#131724', '#0a0b12'];
  const TL = ['#7a88a6', '#66749a', '#526088', '#3e4a70', '#2c3552', '#1d2336', '#14161f'];
  const TD = ['#3a4460', '#303a58', '#262f4a', '#1c233a', '#141928', '#0c0f18', '#050609'];
  const WIN = ['#ffd98a', '#ffd98a', '#9fe8ff', '#7fe0ff', '#ff7ad0', '#ff5a6a', '#ff2a2a'];
  const SEGS = [
    [[26, 22]], [[32, 26], [26, 18]], [[38, 30], [30, 24], [22, 18]],
    [[64, 26], [40, 32], [30, 26], [22, 18]],
    [[72, 28], [46, 38], [36, 32], [26, 24], [14, 14]],
    [[76, 30], [50, 40], [40, 36], [30, 30], [18, 20], [6, 12]],
    [[80, 32], [54, 42], [44, 38], [32, 32], [22, 22], [10, 14], [2, 8]],
  ];
  const [scn, sx] = mkCanvas(SCN_W, 216);
  let towerTop = GROUND;

  function buildScene() {
    const r = (x, y, w, h, c) => { sx.fillStyle = c; sx.fillRect(x, y, w, h); };
    const t = S.tier, ti = t - 1, sky = SKY[ti], BAY = [[0.2, 0.6], [0.8, 0.4]];
    for (let y = 13; y < GROUND; y++) {
      const p = (y - 13) / (GROUND - 13) * 3, i = Math.min(2, p | 0), f = p - i;
      for (let x = 0; x < SCN_W; x++) r(x, y, 1, 1, f > BAY[y & 1][x & 1] ? sky[i + 1] : sky[i]);
    }
    let rand = rng(5);
    const stars = [46, 34, 20, 9, 0, 0, 0][ti];
    for (let i = 0; i < 46; i++) { const x = (rand() * SCN_W) | 0, y = 14 + ((rand() * 90) | 0); if (i < stars) r(x, y, 1, 1, '#e8ecf4'); }
    for (let dy = -11; dy <= 11; dy++) { const w = Math.round(Math.sqrt(121 - dy * dy)); r(CX - w, 58 + dy, w * 2, 1, SUN[ti]); }
    // far skyline
    rand = rng(11);
    for (let x = -2; x < SCN_W;) {
      const w = 6 + ((rand() * 10) | 0), h = 18 + ((rand() * 48) | 0);
      r(x, GROUND - h, w, h, FAR[ti]);
      for (let wy = GROUND - h + 2; wy < GROUND - 2; wy += 4) for (let wx = x + 1; wx < x + w - 1; wx += 3) {
        if (rand() < 0.16) r(wx, wy, 1, 1, t < 4 ? '#c8b070' : '#8a7a90');
      }
      x += w + ((rand() * 3) | 0);
    }
    if (t >= 3) r(0, 150, SCN_W, 56, 'rgba(110,90,60,' + (0.07 * (t - 2)) + ')');
    // near skyline
    rand = rng(23);
    for (let x = -3; x < SCN_W;) {
      const w = 10 + ((rand() * 11) | 0), h = 12 + ((rand() * 33) | 0);
      r(x, GROUND - h, w, h, NEAR[ti]); r(x, GROUND - h, 1, h, FAR[ti]);
      for (let wy = GROUND - h + 3; wy < GROUND - 2; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 4) {
        if (rand() < 0.3) r(wx, wy, 2, 1, rand() < 0.6 ? '#ffcf70' : '#6fd8e8');
      }
      if (rand() < 0.45) r(x + 2, GROUND - h + 3, 2, 7, rand() < 0.5 ? C.mag : C.cyan);
      if (rand() < 0.4) r(x + (w >> 1), GROUND - h - 4, 1, 4, NEAR[ti]);
      x += w + 1 + ((rand() * 3) | 0);
    }
    // street
    r(0, GROUND, SCN_W, 10, '#06060a'); r(0, GROUND, SCN_W, 1, '#24243a');
    for (let x = 3; x < SCN_W; x += 10) r(x, 211, 4, 1, '#38382c');
    // tower
    const segs = SEGS[ti], lit = Math.min(0.85, 0.22 + totalLevels() / 140);
    rand = rng(77);
    let y = GROUND; const tops = [];
    segs.forEach(([w, h]) => {
      const x = CX - (w >> 1); y -= h; tops.push(y);
      r(x, y, w, h, TB[ti]); r(x, y, 1, h, TL[ti]); r(x, y, w, 1, TL[ti]);
      if (w > 4) r(x + w - 2, y + 1, 2, h - 1, TD[ti]);
      if (w >= 12) {
        for (let wy = y + 3; wy < y + h - 2; wy += 4) for (let wx = x + 3; wx < x + w - 4; wx += 3) {
          r(wx, wy, 2, 2, rand() < lit ? WIN[ti] : TD[ti]);
        }
      }
    });
    towerTop = y;
    const base = segs[0], bx0 = CX - (base[0] >> 1);
    r(CX - 3, GROUND - 6, 6, 6, '#05060a'); r(CX - 2, GROUND - 5, 4, 5, WIN[ti]);
    if (t <= 2) {
      r(CX - 7, towerTop - 9, 14, 8, '#0a0a12'); r(CX - 5, towerTop - 1, 1, 1, TD[ti]); r(CX + 4, towerTop - 1, 1, 1, TD[ti]);
      drawText(sx, 'INC', CX - 5, towerTop - 8, C.mag);
    } else {
      const sy = tops[1] + 3;
      r(CX - 3, sy - 2, 7, 45, '#07070d');
      'GODLESS'.split('').forEach((ch, i) => drawText(sx, ch, CX - 1, sy + i * 6, t >= 6 ? C.red : C.mag));
    }
    if (t >= 4) { // habitat wings and vents on the podium
      r(bx0 - 3, GROUND - 12, 3, 12, TD[ti]); r(bx0 + base[0], GROUND - 12, 3, 12, TD[ti]);
      for (let i = 0; i < 4; i++) r(bx0 + 4 + i * 5, tops[0] - 2, 3, 2, TD[ti]);
    }
    if (t >= 5) { // perimeter wall and gun towers
      r(CX - 54, 199, 108, 7, '#0b0c13'); r(CX - 54, 199, 108, 1, '#2a2d3e');
      for (let x = CX - 53; x < CX + 54; x += 3) r(x, 198, 1, 1, '#4a4e62');
      r(CX - 57, 191, 6, 15, '#0b0c13'); r(CX + 51, 191, 6, 15, '#0b0c13');
      r(CX - 57, 191, 6, 1, '#2a2d3e'); r(CX + 51, 191, 6, 1, '#2a2d3e');
    }
    if (t >= 6) { for (let i = 0; i < 3; i++) r(CX - 1 + (i - 1) * 3, towerTop - 3 - (i === 1 ? 3 : 0), 1, 3 + (i === 1 ? 3 : 0), TL[ti]); }
    dirty = false;
  }

  function line(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }

  // Draws the scene in its own coordinates: sky starts at y 13, street ends at y 216.
  function drawScene() {
    if (dirty) buildScene();
    const t = S.tier, sh = shakeUntil > T ? (((T * 40) | 0) % 2 ? 1 : -1) : 0;
    ctx.drawImage(scn, sh, 0);
    if (t === 7) { // the sky is a logo now
      const a = 0.3 + 0.18 * Math.sin(T * 2), col = 'rgba(255,50,40,' + a.toFixed(2) + ')';
      const ex = PORTRAIT ? 36 : 48, ey = 64;
      for (let i = 0; i < 6; i++) {
        const a0 = Math.PI / 3 * i + Math.PI / 6, a1 = a0 + Math.PI / 3;
        line(ex + Math.cos(a0) * 26, ey + Math.sin(a0) * 26, ex + Math.cos(a1) * 26, ey + Math.sin(a1) * 26, (x, y) => R(x, y, 1, 1, col));
      }
      for (let i = 0; i < 60; i++) { const an = i / 60 * Math.PI * 2; R(Math.round(ex + Math.cos(an) * 14), Math.round(ey + Math.sin(an) * 7), 1, 1, col); }
      R(ex - 1, ey - 5, 3, 11, col);
      text('GODLESS', ex - 27, 98, col, 2);
    }
    // air traffic
    for (let i = 0; i < Math.min(6, t + 1); i++) {
      const dir = i % 2 ? 1 : -1, sp = 9 + i * 4;
      let x = ((T * sp + i * 83) % (SW + 30)) - 15; if (dir < 0) x = SW - x;
      const y = 40 + (i * 29) % 110;
      R(Math.round(x), y, 2, 1, '#e8ecf4'); R(Math.round(x) - dir, y, 1, 1, C.red);
    }
    if (t >= 5) { // searchlights
      [-54, 54].forEach((off, i) => {
        const an = -Math.PI / 2 + Math.sin(T * 0.6 + i * 2.1) * 0.7;
        line(CX + off, 191, CX + off + Math.cos(an) * 110, 191 + Math.sin(an) * 110, (x, y, k) => {
          if (y > 13) R(x - (k >> 5), y, 1 + (k >> 4), 1, 'rgba(255,250,210,0.13)');
        });
        if (((T * 3) | 0) % 2) R(CX + off - 1, 189, 2, 2, C.red);
      });
    }
    if (t >= 3 && ((T * 1.5) | 0) % 2) R(CX - 1, towerTop - (t >= 6 ? 8 : 3), 2, 2, C.red);
    if (t >= 3) { // rain
      const n = 18 + t * 8;
      for (let i = 0; i < n; i++) {
        const x = (i * 37 + T * 50 + i * i * 3) % SW, y = 13 + ((i * 53 + T * (150 + (i % 5) * 20)) % (GROUND - 13));
        R(Math.round(x), Math.round(y), 1, 2, t >= 6 ? 'rgba(255,120,120,0.35)' : 'rgba(170,200,230,0.3)');
      }
    }
    // people on the street
    for (let i = 0; i < 7; i++) {
      const x = ((T * (3 + i % 3) * (i % 2 ? 1 : -1) + i * 41) % SW + SW) % SW;
      R(Math.round(x), 208, 1, 2, '#3c4058');
    }
    // runners coming for the vault
    const edge = CX - (SEGS[t - 1][0][0] >> 1) - (t >= 5 ? 20 : 2);
    if (t >= 2 && S.raidT < 6) {
      const p = 1 - S.raidT / 6;
      for (let i = 0; i < 3; i++) {
        const x = Math.round(-6 - i * 7 + p * (edge + 6 + i * 4)), bob = ((T * 8 + i) | 0) % 2;
        R(x, 203 - bob, 2, 4, '#0a0a10'); R(x + 1, 203 - bob, 1, 1, C.cyan);
      }
    }
    if (zapUntil > T) line(CX, GROUND - 14, edge - 6, 204, (x, y, k) => R(x, y + ((k + ((T * 30) | 0)) % 3) - 1, 1, 1, C.gold));
    if (t >= 6) { // dry lightning
      const k = Math.floor(T / 5), f = T / 5 - k;
      if ((k * 7) % 3 === 0 && (f < 0.03 || (f > 0.06 && f < 0.08))) R(0, 13, SW, GROUND - 13, 'rgba(255,220,220,0.16)');
    }
    for (const f of floaters) text(f.s, Math.round(f.x), Math.round(f.y - (1 - f.life) * 16), f.c);
    if (news && news.until > T) {
      const ny = PORTRAIT ? 38 : 16, nw = SW - 4;
      R(2, ny, nw, 16, 'rgba(5,7,13,0.88)'); R(2, ny, 1, 16, C.cyan);
      text(news.title, 6, ny + 2, C.gold); text(news.sub, 6, ny + 9, C.white);
    }
    if (flash && flash.until > T) R(0, 13, SW, 203, 'rgba(' + flash.c + ',' + (0.3 * ((T * 12 | 0) % 2 ? 1 : 0.5)) + ')');
  }

  // ---------- wide layout ----------
  function button(x, y, w, h, label, enabled, fn, right, tip) {
    const hover = mouse.x >= x && mouse.x < x + w && mouse.y >= y && mouse.y < y + h;
    R(x, y, w, h, enabled ? C.cyan : C.faint);
    R(x + 1, y + 1, w - 2, h - 2, enabled ? (hover ? '#17454a' : '#0e2a30') : '#0e111c');
    const c = enabled ? (hover ? '#d8fffb' : C.cyan) : C.dim, ty = y + ((h - 5) >> 1);
    text(label, x + 3, ty, c);
    if (right) text(right, x + w - 3 - textW(right), ty, c);
    if (hover && tip) info = tip;
    btns.push({ x, y, w, h, fn, enabled });
  }

  function drawPanel() {
    R(SW, 13, W - SW, H - 13, C.panel);
    for (let y = 14; y < H; y += 2) R(SW + 1, y, W - SW - 1, 1, C.line);
    R(SW, 13, 1, H - 13, '#1e2a44');
    info = null;
    text('GODLESS INC.', PX, 16, C.gold);
    const tn = 'TIER ' + S.tier + '/' + TIERS.length;
    text(tn, PX + PW - textW(tn), 16, C.cyan);
    text(TIERS[S.tier - 1].name, PX, 23, C.white);
    text('EVIL: ' + rank(), PX, 30, C.red);

    const avail = availPolicies(), canPol = avail.some((p) => afford(p.cost));
    [['DEPARTMENTS', 0], ['POLICIES' + (avail.length ? ' (' + avail.length + ')' : ''), 1]].forEach(([lab, i]) => {
      const x = PX + i * 79, on = tab === i;
      R(x, 38, 77, 10, on ? C.mag : (i === 1 && canPol && ((T * 2) | 0) % 2 ? C.gold : C.faint));
      R(x + 1, 39, 75, on ? 9 : 8, on ? '#2a0f24' : '#0e111c');
      text(lab, x + 3, 41, on ? '#ffd0ea' : C.dim);
      btns.push({ x, y: 38, w: 77, h: 10, enabled: true, fn: () => { tab = i; fx('tab'); } });
    });

    if (tab === 0) {
      DEPTS.forEach((d, i) => {
        const y = 51 + i * 12;
        if (d.tier > S.tier) { text('LOCKED UNTIL TIER ' + d.tier, PX + 3, y + 3, C.faint); return; }
        const c = deptCost(d);
        button(PX, y, PW, 11, d.name + (lv(d.id) ? ' X' + lv(d.id) : ''), S.cr >= c, () => buyDept(d.id), fmt(c) + ' CR',
          ['+' + fmt(unit(d)) + ' ' + unitName(d) + ' EACH. NOW ' + fmt(prod(d)) + '.', d.fl]);
      });
    } else {
      avail.slice(0, 9).forEach((p, i) => {
        button(PX, 51 + i * 12, PW, 11, p.name, afford(p.cost), () => buyPol(p.id), fmtCost(p.cost), [effText(p), p.fl]);
      });
      if (!avail.length) {
        const left = POLICIES.filter((p) => !S.pol[p.id]).length;
        text(left ? 'NOTHING LEFT TO ENACT AT THIS TIER.' : 'EVERY POLICY ENACTED. WELL DONE.', PX, 54, C.dim);
        if (left) text('EXPAND THE TOWER FOR WORSE IDEAS.', PX, 61, C.dim);
      }
    }

    R(PX, 160, PW, 1, '#1e2a44');
    const lines = info ? [info[0]].concat(wrapText(info[1], 38)) : wrapText(TIERS[S.tier - 1].blurb, 38);
    lines.slice(0, 3).forEach((ln, i) => text(ln, PX, 163 + i * 6, i === 0 && info ? C.green : C.dim));

    R(PX, 180, PW, 1, '#1e2a44');
    if (S.tier < 2) text('NOBODY HAS NOTICED YOU YET.', PX, 184, C.faint);
    else {
      const ok = security() >= threat();
      text('BREAK-IN IN ' + Math.ceil(S.raidT) + 'S', PX, 183, ok ? C.dim : C.red);
      const s = 'SECURITY ' + fmt(security()) + '/' + threat();
      text(s, PX + PW - textW(s), 183, ok ? C.green : C.red);
      R(PX, 190, PW, 2, '#05060a'); R(PX, 190, Math.round(PW * (1 - S.raidT / RAID_EVERY)), 2, ok ? C.green : C.red);
    }

    const next = TIERS[S.tier];
    if (next) {
      const can = afford(next.cost), hover = mouse.x >= PX && mouse.x < PX + PW && mouse.y >= 195 && mouse.y < 214;
      const pulse = can && ((T * 3) | 0) % 2;
      R(PX, 195, PW, 19, can ? (pulse ? C.gold : C.mag) : C.faint);
      R(PX + 1, 196, PW - 2, 17, can ? (hover ? '#4a1838' : '#2a0f24') : '#0e111c');
      text('EXPAND: ' + next.name, PX + 4, 199, can ? C.gold : C.dim);
      text(fmtCost(next.cost).replace(' DT', ' DATA'), PX + 4, 206, can ? '#ffd0ea' : C.dim);
      btns.push({ x: PX, y: 195, w: PW, h: 19, enabled: can, fn: expand });
    } else {
      text('NOTHING STANDS ABOVE THE TOWER.', PX, 199, C.red); text('NOT EVEN WEATHER.', PX, 206, C.dim);
    }
  }

  function drawTopBar() {
    R(0, 0, W, 13, '#06070d'); R(0, 12, W, 1, '#1e2a44');
    let e = text('CR ' + fmt(S.cr), 4, 4, C.gold);
    text('+' + fmt(rate('cr')) + '/S', e + 3, 4, C.dim);
    if (S.tier >= 2) { e = text('DATA ' + fmt(S.data), 110, 4, C.cyan); text('+' + fmt(rate('data')) + '/S', e + 3, 4, C.dim); }
    const s = 'CLICK THE TOWER: +' + fmt(clickGain()) + ' CR';
    text(s, W - 4 - textW(s), 4, C.faint);
    text(sndLabel(), 226, 4, soundOn ? C.dim : C.faint);
    btns.push({ x: 222, y: 0, w: 42, h: 12, enabled: true, fn: toggleSound });
  }

  // ---------- tall layout (phones) ----------
  function drawPortrait() {
    ctx.save(); ctx.translate(0, -13); drawScene(); ctx.restore();

    // money bar over the top of the sky
    R(0, 0, W, 22, 'rgba(6,7,13,0.86)'); R(0, 22, W, 1, '#1e2a44');
    text('CR ' + fmt(S.cr), 4, 3, C.gold, 2); text('+' + fmt(rate('cr')) + '/S', 4, 15, C.dim);
    if (S.tier >= 2) { text('DATA ' + fmt(S.data), 96, 3, C.cyan, 2); text('+' + fmt(rate('data')) + '/S', 96, 15, C.dim); }
    const armed = resetArmed > T, rl = armed ? 'SURE?' : 'RESET';
    text(rl, W - 4 - textW(rl), 15, armed ? C.red : C.faint);
    const sl = sndLabel();
    text(sl, W - 4 - textW(sl), 4, soundOn ? C.dim : C.faint);
    btns.push({ x: W - 36, y: 0, w: 36, h: 11, enabled: true, fn: toggleSound });
    btns.push({ x: W - 36, y: 11, w: 36, h: 11, enabled: true, fn: () => {
      if (resetArmed > T) { S = fresh(); resetArmed = 0; scroll = 0; tab = 0; dirty = true; save(); fx('deny'); say('A FRESH START.', 'THE OLD COMPANY NEVER EXISTED. LEGAL CONFIRMS.'); }
      else { resetArmed = T + 3; fx('tab'); }
    } });

    // status strip
    R(0, 203, W, H - 203, C.panel);
    for (let y = 204; y < H; y += 2) R(0, y, W, 1, C.line);
    R(0, 203, W, 1, '#1e2a44');
    text('T' + S.tier + '/' + TIERS.length + ' ' + TIERS[S.tier - 1].name, 4, 207, C.cyan);
    const rk = rank(); text(rk, W - 4 - textW(rk), 207, C.red);

    // tabs
    const avail = availPolicies(), canPol = avail.some((p) => afford(p.cost));
    [['DEPARTMENTS', 0], ['POLICIES' + (avail.length ? ' (' + avail.length + ')' : ''), 1]].forEach(([lab, i]) => {
      const x = 2 + i * 107, on = tab === i;
      R(x, 215, 105, 16, on ? C.mag : (i === 1 && canPol && ((T * 2) | 0) % 2 ? C.gold : C.faint));
      R(x + 1, 216, 103, on ? 15 : 14, on ? '#2a0f24' : '#0e111c');
      text(lab, x + 4, 218, on ? '#ffd0ea' : C.dim, 2);
      btns.push({ x, y: 215, w: 105, h: 16, enabled: true, fn: () => { tab = i; scroll = 0; fx('tab'); } });
    });

    // the list
    LT = 233; LB = H - 47;
    const rows = [];
    if (tab === 0) {
      for (const d of DEPTS) {
        if (d.tier > S.tier) { rows.push({ h: 11, note: 'LOCKED UNTIL TIER ' + d.tier }); continue; }
        const c = deptCost(d);
        rows.push({ h: 23, name: d.name, sub: (lv(d.id) ? 'X' + lv(d.id) + '  ' : '') + '+' + fmt(unit(d)) + ' ' + unitName(d) + ' EACH',
          right: fmt(c) + ' CR', enabled: S.cr >= c, fn: () => buyDept(d.id) });
      }
    } else {
      for (const p of avail) rows.push({ h: 23, name: p.name, sub: effText(p), right: fmtCost(p.cost), enabled: afford(p.cost), fn: () => buyPol(p.id) });
      if (!avail.length) {
        const left = POLICIES.filter((p) => !S.pol[p.id]).length;
        rows.push({ h: 11, note: left ? 'NOTHING LEFT TO ENACT AT THIS TIER.' : 'EVERY POLICY ENACTED. WELL DONE.' });
        if (left) rows.push({ h: 11, note: 'EXPAND THE TOWER FOR WORSE IDEAS.' });
      }
    }
    const total = rows.reduce((a, r) => a + r.h, 0), view = LB - LT;
    scroll = Math.max(0, Math.min(Math.max(0, total - view), scroll));
    ctx.save(); ctx.beginPath(); ctx.rect(0, LT, W, view); ctx.clip();
    let y = LT - Math.round(scroll);
    for (const r of rows) {
      if (y + r.h > LT && y < LB) {
        if (r.note) text(r.note, 6, y + 3, C.faint);
        else {
          R(2, y, W - 6, 22, r.enabled ? C.cyan : C.faint);
          R(3, y + 1, W - 8, 20, r.enabled ? '#0e2a30' : '#0e111c');
          text(r.name, 6, y + 3, r.enabled ? C.cyan : C.dim, 2);
          text(r.sub, 6, y + 15, r.enabled ? '#8fc4c8' : C.faint);
          // the price goes big beside the name when there is room, small below it otherwise
          const big = textW(r.name, 2) + textW(r.right, 2) + 22 <= W;
          if (big) text(r.right, W - 8 - textW(r.right, 2), y + 3, r.enabled ? C.gold : C.dim, 2);
          else text(r.right, W - 8 - textW(r.right), y + 15, r.enabled ? C.gold : C.dim);
          btns.push({ x: 2, y, w: W - 6, h: 22, enabled: r.enabled, fn: r.fn, list: true });
        }
      }
      y += r.h;
    }
    ctx.restore();
    if (total > view) {
      const bh = Math.max(8, Math.round(view * view / total)), by = LT + Math.round((view - bh) * scroll / (total - view));
      R(W - 3, LT, 2, view, '#0e111c'); R(W - 3, by, 2, bh, C.dim);
    }

    // break-ins and the expand button
    const y0 = H - 46;
    R(0, y0, W, 1, '#1e2a44');
    if (S.tier < 2) text('NOBODY HAS NOTICED YOU YET.', 4, y0 + 4, C.faint);
    else {
      const ok = security() >= threat();
      text('BREAK-IN IN ' + Math.ceil(S.raidT) + 'S', 4, y0 + 4, ok ? C.dim : C.red);
      const s = 'SECURITY ' + fmt(security()) + '/' + threat();
      text(s, W - 4 - textW(s), y0 + 4, ok ? C.green : C.red);
      R(4, y0 + 11, W - 8, 2, '#05060a'); R(4, y0 + 11, Math.round((W - 8) * (1 - S.raidT / RAID_EVERY)), 2, ok ? C.green : C.red);
    }
    const next = TIERS[S.tier], by = y0 + 15, bh = 29;
    if (next) {
      const can = afford(next.cost), pulse = can && ((T * 3) | 0) % 2;
      R(2, by, W - 4, bh, can ? (pulse ? C.gold : C.mag) : C.faint);
      R(3, by + 1, W - 6, bh - 2, can ? '#2a0f24' : '#0e111c');
      text('EXPAND: ' + next.name, 7, by + 3, can ? C.gold : C.dim, 2);
      text(fmtCost(next.cost).replace(' DT', ' DATA'), 7, by + 16, can ? '#ffd0ea' : C.dim, 2);
      btns.push({ x: 2, y: by, w: W - 4, h: bh, enabled: can, fn: expand });
    } else {
      text('NOTHING STANDS ABOVE', 7, by + 3, C.red, 2); text('THE TOWER.', 7, by + 16, C.red, 2);
    }
  }

  // ---------- shared screens ----------
  function drawTitle() {
    R(0, 0, W, H, 'rgba(4,5,10,0.86)');
    const a = 'GODLESS ', b = 'INC.', sc = 4, x0 = (W - textW(a + b, sc)) >> 1, y0 = (H >> 1) - 46;
    text(a + b, x0 + 2, y0 + 2, '#000000', sc);
    text(a, x0, y0, C.white, sc); text(b, x0 + a.length * 4 * sc, y0, C.mag, sc);
    const sub = 'BUILD THE TOWER. BLOT OUT THE SUN.';
    text(sub, (W - textW(sub)) >> 1, y0 + 32, C.cyan);
    R((W >> 1) - 70, y0 + 44, 140, 1, '#1e2a44');
    const go = PORTRAIT ? 'TAP TO BEGIN' : 'CLICK TO BEGIN';
    if (((T * 2) | 0) % 2 === 0) text(go, (W - textW(go, PORTRAIT ? 2 : 1)) >> 1, y0 + 58, C.gold, PORTRAIT ? 2 : 1);
    const foot = PORTRAIT ? 'ALL RIGHTS, AND EVERYTHING ELSE, RESERVED.' : 'WORKING TITLE. ALL RIGHTS, AND EVERYTHING ELSE, RESERVED.';
    text(foot, (W - textW(foot)) >> 1, H - 16, C.faint);
  }

  function render() {
    btns = [];
    if (PORTRAIT) drawPortrait();
    else { drawScene(); drawPanel(); drawTopBar(); }
    if (overlay) {
      R(0, 0, W, H, 'rgba(0,0,0,0.6)');
      const ox = PORTRAIT ? 28 : 30, oy = PORTRAIT ? (H >> 1) - 50 : 52;
      R(ox, oy, 160, 100, C.mag); R(ox + 1, oy + 1, 158, 98, '#0b0d16');
      overlay.forEach((ln, i) => text(ln, ox + 80 - (textW(ln) >> 1), oy + 11 + i * 10, i === 0 ? C.gold : C.white));
      const go = PORTRAIT ? 'TAP TO CONTINUE' : 'CLICK TO CONTINUE';
      text(go, ox + 80 - (textW(go) >> 1), oy + 86, C.dim);
    }
    if (titleUp) drawTitle();
  }

  // ---------- input ----------
  function setMouse(e) {
    const r = cv.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * W / r.width; mouse.y = (e.clientY - r.top) * H / r.height;
  }
  function activate(x, y) {
    for (const b of btns) {
      if (b.list && (y < LT || y >= LB)) continue;
      if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) { if (b.enabled) b.fn(); else fx('deny'); return; }
    }
    const inScene = PORTRAIT ? (y > 22 && y < 203) : (x < SW && y > 13);
    if (inScene) {
      const g = clickGain(); S.cr += g; fx('coin');
      floatText('+' + fmt(g), x - 6, y - 8 + (PORTRAIT ? 13 : 0), C.gold);
    }
  }
  cv.addEventListener('pointerdown', (e) => {
    setMouse(e);
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    if (titleUp) { titleUp = false; fx('start'); startMusic(); if (pending) { say(pending[0], pending[1], 12); pending = null; } return; }
    if (overlay) { overlay = null; return; }
    down = { x: mouse.x, y: mouse.y, s0: scroll, moved: false, inList: PORTRAIT && mouse.y >= LT && mouse.y < LB };
  });
  cv.addEventListener('pointermove', (e) => {
    setMouse(e);
    if (down && down.inList) {
      const dy = mouse.y - down.y;
      if (Math.abs(dy) > 4) down.moved = true;
      if (down.moved) scroll = down.s0 - dy;
    }
  });
  cv.addEventListener('pointerup', (e) => {
    setMouse(e);
    const d = down; down = null;
    if (d && !d.moved) activate(d.x, d.y);
    if (e.pointerType === 'touch') { mouse.x = -99; mouse.y = -99; }
  });
  cv.addEventListener('pointercancel', () => { down = null; });
  cv.addEventListener('pointerleave', () => { if (!down) { mouse.x = -99; mouse.y = -99; } });
  cv.addEventListener('wheel', (e) => { if (PORTRAIT) { scroll += e.deltaY * 0.3; e.preventDefault(); } }, { passive: false });

  function fit() {
    const st = getComputedStyle(stage);
    const aw = stage.clientWidth - (parseFloat(st.paddingLeft) || 0) - (parseFloat(st.paddingRight) || 0);
    const ah = stage.clientHeight - (parseFloat(st.paddingTop) || 0) - (parseFloat(st.paddingBottom) || 0);
    PORTRAIT = ah > aw * 1.15;
    if (PORTRAIT) { W = 216; H = Math.max(340, Math.min(520, Math.round(216 * ah / aw))); SW = 216; CX = 108; }
    else { W = 384; H = 216; SW = 220; CX = 128; }
    dirty = true;
    // Draw at the next whole multiple and let the browser scale down, so pixels stay even.
    const s = Math.min(aw / W, ah / H), dpr = window.devicePixelRatio || 1;
    const k = Math.max(1, Math.ceil(s * dpr - 0.01));
    cv.width = W * k; cv.height = H * k;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.imageSmoothingEnabled = false;
    cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
    cv.style.imageRendering = Math.abs(s * dpr - k) < 0.02 ? 'pixelated' : 'auto';
  }
  window.addEventListener('resize', fit); fit();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { save(); if (actx) actx.suspend(); }
    else if (actx && !titleUp) actx.resume();
  });

  // ---------- loop ----------
  pending = ['GODLESS INC. IS OPEN FOR BUSINESS.', (PORTRAIT ? 'TAP' : 'CLICK') + ' THE TOWER TO CLOSE DEALS. THEN HIRE SOMEONE TO.'];
  if (loaded) {
    const away = Math.min(8 * 3600, Math.max(0, (Date.now() - (S.last || Date.now())) / 1000));
    if (away > 60) {
      const gc = rate('cr') * away * 0.5, gd = rate('data') * away * 0.5;
      S.cr += gc; S.data += gd;
      pending = ['WELCOME BACK. THE TOWER NEVER SLEEPS.', 'WHILE YOU WERE AWAY: +' + fmt(gc) + ' CR' + (gd >= 1 ? ', +' + fmt(gd) + ' DATA' : '') + '.'];
    } else pending = ['WELCOME BACK.', 'THE TOWER MISSED YOU. IT SAID SO IN AN INVOICE.'];
  }
  let lastWall = Date.now(), lastFrame = performance.now(), saveAt = 5;
  function frame(now) {
    const fdt = Math.min(0.25, (now - lastFrame) / 1000); lastFrame = now; T += fdt;
    const wall = Date.now(); let dt = (wall - lastWall) / 1000; lastWall = wall;
    if (titleUp) dt = 0;
    if (dt > 1) { const n = Math.min(3600, Math.floor(dt)); for (let i = 0; i < n; i++) tick(1); } else if (dt > 0) tick(dt);
    for (const f of floaters) f.life -= fdt * 1.3;
    floaters = floaters.filter((f) => f.life > 0);
    if (T > saveAt && !titleUp) { save(); saveAt = T + 5; }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.G = { get S() { return S; }, tick, buyDept, buyPol, expand, rate, threat, security, deptCost, afford, unit,
    DEPTS, POLICIES, TIERS, measureMusic, redraw: () => { dirty = true; }, layout: () => ({ W, H, PORTRAIT, LT, LB, KEEP_SAVE }) };
})();
