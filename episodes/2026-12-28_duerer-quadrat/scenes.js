// Folge: Albrecht Dürers magisches Quadrat im Kupferstich „Melencolia I“ (Nürnberg, 1514).
// 4×4-Quadrat mit 1–16: Zeilen, Spalten, Diagonalen, Ecken, Viertel, Mitte = 34; unten Mitte 15 | 14 = 1514.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (Renaissance), keine Porträts.
const DUERER = {kleidung: 'gewand', farbe: K.braun, guertel: K.senf, haar: 'lang', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};
const MEL = {kleidung: 'kleid', farbe: K.blau, haar: 'lang', haarFarbe: K.haarDunkel, kopf: 'lorbeer'};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0, behind = '') => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, behind + figure(spec, {blink: blinkAt(t, seed), ...pose}));
const figL = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : G(`translate(${2 * x} 0) scale(-1 1)`, fig(spec, t, x, s, pose, seed, dy));

function titel(txt, t, a, d = .5) {
  const size = Math.min(64, Math.floor(64 * 850 / tw(txt, 64, true)));
  return chalkText(txt, X0, TITLE_Y, {size, p: prog(t, a, d)});
}
function fitText(txt, x, y, size, maxW, o = {}) {
  const disp = o.disp !== false;
  const sz = Math.min(size, Math.floor(size * maxW / tw(txt, size, disp)));
  return chalkText(txt, x, y, {...o, size: sz});
}
const at = (x, y, s, inner, rot = 0) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`, inner, RIM);
const f1 = v => v.toFixed(1);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
function stern5(r = 22) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? ' L' : 'M') + f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)); }
  return P(d + ' Z', K.gelb, 4);
}
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, stern5(20), RIM);

// ---------- Das Quadrat ----------
const Q = [16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1];
// x0,y0 = linke obere Ecke, c = Feldgrösse. o: {lp: Linien 0..1, np(i, v) → 0..1 Zahl, hi: {index: [farbe, scale]}}
function quadrat(x0, y0, c, o = {}) {
  let s = '';
  const lp = o.lp === undefined ? 1 : o.lp, hi = o.hi || {};
  // Markierungen (hinter den Zahlen)
  for (const k in hi) {
    const [col, sc] = hi[k]; if (sc <= 0) continue;
    const i = +k, x = x0 + (i % 4) * c + c / 2, y = y0 + Math.floor(i / 4) * c + c / 2, h = (c - 16) / 2;
    s += G(`translate(${f1(x)} ${f1(y)}) scale(${sc.toFixed(3)})`, R(-h, -h, 2 * h, 2 * h, 12, col, 4), RIM);
  }
  const W = 4 * c;
  s += chalkLine(`M${x0},${y0} L${x0 + W},${y0} L${x0 + W},${y0 + W} L${x0},${y0 + W} Z`, lp, 8);
  for (let k = 1; k < 4; k++) {
    s += chalkLine(`M${x0 + k * c},${y0} L${x0 + k * c},${y0 + W}`, prog(lp, .2 + k * .1, .5), 6);
    s += chalkLine(`M${x0},${y0 + k * c} L${x0 + W},${y0 + k * c}`, prog(lp, .25 + k * .1, .5), 6);
  }
  const size = Math.round(c * .5);
  Q.forEach((v, i) => {
    const p = o.np ? o.np(i, v) : 1; if (p <= 0) return;
    const x = x0 + (i % 4) * c + c / 2, y = y0 + Math.floor(i / 4) * c + c / 2 + size * .36;
    const txt = o.mask ? '?' : String(v);
    s += chalkText(txt, x, y, {size, anchor: 'middle', color: hi[i] && hi[i][1] > .5 ? K.gd : K.weiss, p});
  });
  return s;
}
// Feldmitte
const cell = (x0, y0, c, i) => [x0 + (i % 4) * c + c / 2, y0 + Math.floor(i / 4) * c + c / 2];
// „= 34“ Etikett
const summe = (x, y, p, size = 56, anchor = 'start') => p <= 0 ? '' : chalkText('= 34', x, y, {size, anchor, p});

// ---------- Requisiten ----------
// Kupferplatte mit eingeritzter Skizze, Mitte 0,0 (260 × 190). sk = 0..1 Skizze
function kupferplatte(sk = 0) {
  let s = R(-130, -95, 260, 190, 10, K.orange) + R(-112, -77, 224, 154, 6, 'none', 3.5);
  if (sk > 0) {
    s += chalkLine('M-80,50 L-80,-10 Q-60,-40 -40,-10 L-40,50', clamp(sk * 3), 5, K.gd);           // Gestalt
    s += chalkLine('M-60,-20 Q-110,-60 -90,10', clamp(sk * 3 - .5), 5, K.gd);                      // Flügel
    s += chalkLine('M20,-60 L90,-60 L90,10 L20,10 Z M55,-60 L55,10 M20,-25 L90,-25', clamp(sk * 3 - 1.2), 5, K.gd); // Quadrat
    s += chalkLine('M-10,50 L30,10 L70,50 Z', clamp(sk * 3 - 2), 5, K.gd);                         // Polyeder
  }
  return s;
}
// Grabstichel (Spitze nach rechts)
const stichel = () => E(-6, 0, 18, 13, K.holz, 4) + P('M10,-5 L70,-2 L80,0 L70,2 L10,5 Z', K.metall, 4);
// Sanduhr, Mitte 0,0 (Höhe ≈ 190); fl = 0..1 Sand oben→unten
function sanduhr(fl = .4) {
  let s = R(-56, -98, 112, 18, 6, K.holz) + R(-56, 80, 112, 18, 6, K.holz);
  s += P('M-40,-80 L40,-80 L6,0 L40,80 L-40,80 L-6,0 Z', K.weiss, 4.5);
  const top = 70 * (1 - fl), bot = 70 * fl;
  if (top > 2) s += P(`M${f1(-6 - 34 * top / 80)},${f1(-top)} L${f1(6 + 34 * top / 80)},${f1(-top)} L4,-4 L-4,-4 Z`, K.senf, 3);
  if (bot > 2) s += P(`M-38,78 L38,78 L${f1(4 + 30 * (1 - bot / 80))},${f1(78 - bot * .6)} L${f1(-4 - 30 * (1 - bot / 80))},${f1(78 - bot * .6)} Z`, K.senf, 3);
  s += LN('M-50,-80 L-50,80 M50,-80 L50,80', 5);
  return s;
}
// Flügel hinter der Figur (lokale Figuren-Koordinaten 400 × 560); flap = Schwingen in Grad
function fluegel(flap = 0) {
  const w = d => `<path d="${d}" fill="${K.weiss}" stroke="#111111" stroke-width="6"/>` ;
  const left = w('M170,300 C110,210 30,170 -20,190 C10,215 0,250 30,262 C5,280 15,310 50,318 C40,340 70,360 110,352 C130,350 160,340 175,330 Z') +
    LN('M150,300 Q80,250 10,215 M150,315 Q90,290 40,280 M155,330 Q110,330 70,340', 4);
  return G(`rotate(${f1(-flap)} 170 310)`, left) + G(`translate(400 0) scale(-1 1) rotate(${f1(-flap)} 170 310)`, left);
}
const melFig = (t, x, s, pose, seed = 3) => fig(MEL, t, x, s, pose, seed, 0, fluegel(Math.sin(t * 2.2) * 4));
// Polyeder-Kreideskizze (wie im Kupferstich), Mitte 0,0
const polyeder = () => P('M-60,40 L-70,-20 L-20,-70 L50,-50 L70,10 L20,60 Z', K.gh, 5) + P('M-70,-20 L0,-10 L50,-50 L-20,-70 Z', K.weiss, 4) + LN('M0,-10 L20,60', 4.5);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tj = Math.min(kw('hook', 'jahr'), b.end - 1.4), tr = Math.min(kw('hook', 'raetsel'), b.end - .8);
    const x0 = 420, y0 = 680, c = 120;
    const hi = {13: [K.gelb, pop(t, tj, .35)], 14: [K.gelb, pop(t, tj + .1, .35)]};
    s += quadrat(x0, y0, c, {lp: prog(t, .05, .8), hi, np: (i) => prog(t, .4 + i * .05, .3), mask: t < tj});
    s += fig(DUERER, t, 220, .52 * pop(t, .1, .4), {...(t > tj ? POSE.zeigenSeite : POSE.denken), expr: t > tj ? 'zwinkern' : 'denken', tilt: idle(t, 1.2, 3)}, 1);
    if (t > tr) s += frage(860, 640 + idle(t, 2, 6), pop(t, tr, .3) * .6, 10);
    return s;
  },
  nuernberg(t, b) {
    let s = titel(T('titel2'), t, b.start, .5);
    const tn = kw('nuernberg', 'name'), tk = Math.min(kw('nuernberg', 'kupfer'), b.end - 2), tw0 = Math.min(kw('nuernberg', 'werk'), b.end - 1);
    s += chalkText(T('name'), X0, 450, {size: 44, disp: false, p: prog(t, tn - .3, .6)});
    // Kupferplatte auf einem Tisch
    s += at(640, 1262, pop(t, b.start + .1, .4), R(-230, -150, 460, 30, 8, K.holz) + R(-200, -120, 22, 120, 5, K.braun) + R(178, -120, 22, 120, 5, K.braun));
    s += at(640, 1000, .95 * pop(t, b.start + .2, .4), kupferplatte(prog(t, tk, b.end - tk - .2)), -4);
    if (t > tk) s += chalkText(T('kupfer'), 640, 820, {size: 44, disp: false, anchor: 'middle', p: prog(t, tk, .5)});
    if (t > tw0) s += chalkText(T('werk'), 640, 650, {size: 64, anchor: 'middle', p: prog(t, tw0, .5)}) + chalkUnderline(500, 780, 672, prog(t, tw0 + .4, .3));
    const carving = t > tk && t < b.end - .2;
    s += fig(DUERER, t, 250, .56 * pop(t, b.start + .05, .4), {...POSE.geben, lE: -22 + (carving ? Math.sin(t * 18) * 8 : 0),
      lProp: t > tk - .3 ? at(0, 0, pop(t, tk - .3, .3), stichel()) : '', expr: t > tw0 ? 'lachen' : 'freundlich'}, 2);
    return s;
  },
  engel(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const tf = kw('engel', 'fluegel'), tw0 = kw('engel', 'werkzeug'), ts = kw('engel', 'sanduhr'), tq = Math.min(kw('engel', 'quadrat'), b.end - 1.2);
    // Wand rechts oben: Sanduhr + Quadrat
    if (t > tw0 - .1) {
      s += at(190, 560, pop(t, tw0 - .1, .35), zirkel(.9), -20);
      s += at(150, 1190, 1.1 * pop(t, tw0 + .15, .35), polyeder());
    }
    if (t > ts - .1) {
      const fl = prog(t, ts, 6);
      s += at(560, 700, .9 * pop(t, ts - .1, .35), sanduhr(.2 + .6 * fl));
      if (t > ts) s += chalkText(T('sanduhr'), 560, 830, {size: 34, disp: false, anchor: 'middle', p: prog(t, ts + .1, .4)});
    }
    if (t > tq - .1) {
      const x0 = 680, y0 = 560, c = 58;
      s += at(x0 + 2 * c, y0 + 2 * c, pop(t, tq - .1, .35), R(-2 * c - 10, -2 * c - 10, 4 * c + 20, 4 * c + 20, 8, K.gd, 5));
      s += quadrat(x0, y0, c, {lp: prog(t, tq, .5), np: i => prog(t, tq + .2 + i * .03, .2)});
    }
    if (t > tw0) s += chalkText(T('werkzeug'), 250, 560, {size: 34, disp: false, p: prog(t, tw0, .4)});
    s += melFig(t, 400, .64 * pop(t, b.start + .05, .4), {...POSE.denken, expr: 'denken', tilt: -6 + idle(t, 1, 2), lProp: '' });
    if (t > tf) s += chalkArrow(140, 900, 225, 960, prog(t, tf, .35));
    return s;
  },
  quadrat(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const tz = kw('quadrat', 'zahlen'), tl = Math.min(kw('quadrat', 'zeile'), b.end - 2.4), ti = Math.min(kw('quadrat', 'immer'), b.end - 1.2);
    const x0 = 90, y0 = 560, c = 150;
    const hi = {};
    const rowT = [tl, tl + .5, tl + 1, tl + 1.5];
    const cols = [K.gelb, K.wasser, K.gruen, K.orange];
    for (let r = 0; r < 4; r++) {
      const active = t > rowT[r] && t < rowT[r] + .7;
      if (t > rowT[r]) for (let k = 0; k < 4; k++) hi[r * 4 + k] = [cols[r], active ? pop(t, rowT[r], .25) : 0];
    }
    // Zahlen erscheinen der Reihe nach 1 … 16
    const dz = Math.max(.08, Math.min(.12, (tl - tz) / 17));
    s += quadrat(x0, y0, c, {lp: prog(t, b.start + .05, .7), hi, np: (i, v) => prog(t, tz - .2 + (v - 1) * dz, .2)});
    for (let r = 0; r < 4; r++) if (t > rowT[r] + .2) s += summe(x0 + 4 * c + 22, y0 + r * c + c / 2 + 20, prog(t, rowT[r] + .2, .3), 56);
    if (t > ti) s += stern(860, 500, pop(t, ti, .3));
    return s;
  },
  spalten(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const tsp = kw('spalten', 'spalte'), td = Math.min(kw('spalten', 'diag'), b.end - 2), ta = Math.min(kw('spalten', 'auch'), b.end - 1);
    const x0 = 192, y0 = 520, c = 150;
    const hi = {};
    const cols = [K.gelb, K.wasser, K.gruen, K.orange];
    const ct = k => tsp + k * .32;
    for (let k = 0; k < 4; k++) {
      const active = t > ct(k) && t < ct(k) + .55;
      for (let r = 0; r < 4; r++) if (active) hi[r * 4 + k] = [cols[k], pop(t, ct(k), .2)];
    }
    if (t > td) for (const i of [0, 5, 10, 15]) hi[i] = [K.gelb, pop(t, td, .25)];
    if (t > td + .5) for (const i of [3, 6, 9, 12]) hi[i] = [K.wasser, pop(t, td + .5, .25)];
    s += quadrat(x0, y0, c, {lp: 1, hi});
    for (let k = 0; k < 4; k++) if (t > ct(k)) s += chalkText('34', x0 + k * c + c / 2, y0 + 4 * c + 64, {size: 52, anchor: 'middle', p: prog(t, ct(k) + .1, .25)});
    if (t > td) s += chalkLine(`M${x0 - 30},${y0 - 30} L${x0 + 4 * c + 30},${y0 + 4 * c + 30}`, prog(t, td, .5), 7);
    if (t > td + .5) s += chalkLine(`M${x0 + 4 * c + 30},${y0 - 30} L${x0 - 30},${y0 + 4 * c + 30}`, prog(t, td + .5, .5), 7);
    if (t > ta) s += chalkText('34', 130, y0 + 4 * c + 64, {size: 52, anchor: 'middle', p: prog(t, ta, .25)}) + chalkText('34', 854, y0 + 4 * c + 64, {size: 52, anchor: 'middle', p: prog(t, ta + .15, .25)}) + chalkCheck(850, 440, prog(t, ta + .3, .3));
    return s;
  },
  mehr(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const te = kw('mehr', 'ecken'), tv = kw('mehr', 'viertel'), tm = Math.min(kw('mehr', 'mitte'), b.end - 1.4);
    const x0 = 90, y0 = 540, c = 150;
    const hi = {};
    const on = (a, d) => t > a && t < a + d;
    if (on(te, tv - te)) for (const i of [0, 3, 12, 15]) hi[i] = [K.gelb, pop(t, te, .25)];
    if (on(tv, tm - tv)) {
      const qs = [[0, 1, 4, 5, K.rot], [2, 3, 6, 7, K.wasser], [8, 9, 12, 13, K.gruen], [10, 11, 14, 15, K.orange]];
      qs.forEach((q, k) => { for (let j = 0; j < 4; j++) hi[q[j]] = [q[4], pop(t, tv + k * .18, .25)]; });
    }
    if (t > tm) for (const i of [5, 6, 9, 10]) hi[i] = [K.gelb, pop(t, tm, .25)];
    s += quadrat(x0, y0, c, {lp: 1, hi});
    const lx = x0 + 4 * c + 26;
    const row = (txt, y, a) => t < a ? '' : chalkText(txt, lx, y, {size: 44, disp: false, p: prog(t, a, .3)}) + chalkText('34', lx, y + 58, {size: 52, p: prog(t, a + .2, .3)}) + chalkCheck(lx + 110, y + 34, prog(t, a + .4, .3), .8);
    s += row(T('ecken'), 640, te + .1);
    s += row(T('viertel'), 840, tv + .1);
    s += row(T('mitte'), 1040, tm + .1);
    return s;
  },
  datum(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const tr = kw('datum', 'reihe'), t15 = Math.min(kw('datum', 'f15'), b.end - 1.4), t14 = Math.min(kw('datum', 'f14'), b.end - .6);
    const x0 = 192, y0 = 500, c = 150;
    const hi = {};
    if (t > tr) for (const i of [12, 13, 14, 15]) hi[i] = [K.gh, t > t15 && (i === 12 || i === 15) ? 0 : pop(t, tr, .3)];
    if (t > t15) hi[13] = [K.gelb, pop(t, t15, .3)];
    if (t > t14) hi[14] = [K.gelb, pop(t, t14, .3)];
    // obere Reihen dimmen
    s += G('', quadrat(x0, y0, c, {lp: 1, hi, np: i => 1}), '');
    if (t > tr) s += chalkArrow(110, y0 + 3.5 * c, 175, y0 + 3.5 * c, prog(t, tr, .3));
    if (t > t15) { const [x, y] = cell(x0, y0, c, 13); s += chalkArrow(x, y + 160, x, y + 92, prog(t, t15, .3)); }
    if (t > t14) { const [x, y] = cell(x0, y0, c, 14); s += chalkArrow(x, y + 160, x, y + 92, prog(t, t14, .3)); }
    return s;
  },
  jahr(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const tz = kw('jahr', 'zusammen'), tg = Math.min(kw('jahr', 'genau'), b.end - 2), tst = Math.min(kw('jahr', 'gestochen'), b.end - 1);
    const q = easeInOut(prog(t, tz, .8));
    // 15 und 14 rücken zusammen
    const yy = 700;
    s += at(lerp(260, 400, q), yy, pop(t, b.start + .05, .35), R(-80, -80, 160, 160, 14, K.gelb, 5));
    s += at(lerp(720, 584, q), yy, pop(t, b.start + .15, .35), R(-80, -80, 160, 160, 14, K.gelb, 5));
    s += chalkText('15', lerp(260, 400, q), yy + 34, {size: 96, anchor: 'middle', color: K.gd, p: pop(t, b.start + .05, .35) > 0 ? 1 : 0});
    s += chalkText('14', lerp(720, 584, q), yy + 34, {size: 96, anchor: 'middle', color: K.gd, p: pop(t, b.start + .15, .35) > 0 ? 1 : 0});
    if (t > tz + .8) s += chalkText(T('jahrzahl'), 492, 960, {size: 120, anchor: 'middle', p: prog(t, tz + .8, .5)});
    if (t > tg) s += chalkUnderline(330, 654, 990, prog(t, tg, .4));
    if (t > tst) s += stern(260, 900, pop(t, tst, .3)) + stern(740, 880, pop(t, tst + .15, .3));
    s += at(800, 1170, .55 * pop(t, tg, .4), kupferplatte(1), 6);
    s += fig(DUERER, t, 230, .5 * pop(t, b.start + .1, .4), {...(t > tst ? POSE.staunen : POSE.zeigen), expr: t > tg ? 'lachen' : 'freundlich'}, 4);
    return s;
  },
  pointe(t, b) {
    let s = titel(T('titel9'), t, b.start, .4);
    const tm = kw('pointe', 'mathe'), tz = Math.min(kw('pointe', 'zahl86'), b.end - 2.4), tw0 = Math.min(kw('pointe', 'wege'), b.end - 1.6);
    const x0 = 120, y0 = 540, c = 110;
    // wechselnde Muster mit Summe 34
    const PAT = [[0, 1, 2, 3], [0, 4, 8, 12], [0, 5, 10, 15], [0, 3, 12, 15], [5, 6, 9, 10], [1, 2, 13, 14], [4, 8, 7, 11], [0, 1, 4, 5], [10, 11, 14, 15], [3, 6, 9, 12], [1, 4, 11, 14], [2, 7, 8, 13]];
    const cols = [K.gelb, K.wasser, K.gruen, K.orange, K.rot];
    const hi = {};
    if (t > tm) { const k = Math.floor((t - tm) / .35) % PAT.length; for (const i of PAT[k]) hi[i] = [cols[k % cols.length], 1]; }
    s += quadrat(x0, y0, c, {lp: prog(t, b.start + .05, .6), hi, np: i => prog(t, b.start + .2 + i * .03, .2)});
    if (t > tm) s += summe(x0 + 4 * c + 24, y0 + 2 * c + 20, prog(t, tm, .3), 56);
    if (t > tz) {
      const n = Math.round(86 * easeOut(prog(t, tz, 1.2)));
      s += chalkText(String(n), 320, 1150, {size: 120, anchor: 'end'});
    }
    if (t > tw0) s += chalkText(T('wege'), 340, 1140, {size: 44, disp: false, p: prog(t, tw0, .5)});
    s += figL(DUERER, t, 790, .46 * pop(t, b.start + .1, .4), {...(t > tz + 1.2 ? POSE.staunen : POSE.denken), expr: t > tz + 1.2 ? 'staunen' : 'denken'}, 5, -46);
    return s;
  },
};

// Soundeffekte
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'jahr'), B.hook.end - 1.4), 'ding', .5); add(Math.min(kw('hook', 'raetsel'), B.hook.end - .8), 'hmm', .45);
  add(B.nuernberg.start, 'chalk', .5); add(Math.min(kw('nuernberg', 'kupfer'), B.nuernberg.end - 2), 'creak', .35); add(Math.min(kw('nuernberg', 'werk'), B.nuernberg.end - 1), 'chalk', .5);
  add(B.engel.start + .05, 'whoosh', .4); add(kw('engel', 'sanduhr') - .1, 'trickle', .4); add(Math.min(kw('engel', 'quadrat'), B.engel.end - 1.2) - .1, 'pop', .5);
  add(B.quadrat.start + .05, 'chalk', .6); add(Math.min(kw('quadrat', 'zeile'), B.quadrat.end - 2.4), 'plop', .45); add(Math.min(kw('quadrat', 'immer'), B.quadrat.end - 1.2), 'ding', .55);
  add(kw('spalten', 'spalte'), 'plop', .45); add(Math.min(kw('spalten', 'diag'), B.spalten.end - 2), 'chalk', .5); add(Math.min(kw('spalten', 'auch'), B.spalten.end - 1) + .3, 'ding', .5);
  add(kw('mehr', 'ecken'), 'pop', .45); add(kw('mehr', 'viertel'), 'pop', .45); add(Math.min(kw('mehr', 'mitte'), B.mehr.end - 1.4), 'sparkle', .5);
  add(kw('datum', 'reihe'), 'whoosh', .35); add(Math.min(kw('datum', 'f15'), B.datum.end - 1.4), 'pop', .5); add(Math.min(kw('datum', 'f14'), B.datum.end - .6), 'pop', .5);
  add(kw('jahr', 'zusammen'), 'zip', .45); add(kw('jahr', 'zusammen') + .8, 'stamp', .5); add(Math.min(kw('jahr', 'gestochen'), B.jahr.end - 1), 'chime', .6);
  add(B.pointe.start + .1, 'chalk', .5); add(Math.min(kw('pointe', 'zahl86'), B.pointe.end - 2.4), 'coin', .45); add(Math.min(kw('pointe', 'zahl86'), B.pointe.end - 2.4) + 1.2, 'gasp', .45);
}
