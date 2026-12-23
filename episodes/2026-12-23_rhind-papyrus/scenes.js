// Folge: Der Rhind-Papyrus – Schreiber Ahmose, um 1550 v. Chr. (Abschrift eines älteren Textes),
// 1858 von A. H. Rhind in Luxor gekauft; Einleitung „genaues Rechnen … alle Geheimnisse“; über 80 Aufgaben;
// Aufgabe 50: Kreisfläche = (8/9 d)² → π ≈ 3,16; Aufgabe 79: 7 Häuser, 49 Katzen, 343 Mäuse, 2401 Ähren, 16807 Scheffel = 19607.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen
const RHIND = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.creme, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};
const AHMOSE = {kleidung: 'toga', farbe: K.weiss, schaerpe: K.gelb, haar: 'keins'};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));
const figL = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : G(`translate(${2 * x} 0) scale(-1 1)`, fig(spec, t, x, s, pose, seed, dy));

// Titel, der immer in die Breite passt
function titel(txt, t, a, d = .5) {
  const size = Math.min(64, Math.floor(64 * 850 / tw(txt, 64, true)));
  return chalkText(txt, X0, TITLE_Y, {size, p: prog(t, a, d)});
}
// Text, der in maxW passt
function fitText(txt, x, y, size, maxW, o = {}) {
  const disp = o.disp !== false;
  const sz = Math.min(size, Math.floor(size * maxW / tw(txt, size, disp)));
  return chalkText(txt, x, y, {...o, size: sz});
}
const at = (x, y, s, inner, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) rotate(${rot}) scale(${s.toFixed(3)})`, inner, RIM);

// ---------- Requisiten ----------
// Papyrusrolle, aufgerollt auf Breite w (Mitte 0,0), Höhe 240, mit hieratischen Zeichen
function papyrus(w) {
  if (w < 30) w = 30;
  const h = 120;
  let s = R(-w / 2, -h, w, 2 * h, 4, K.pergament);
  for (let x = -w / 2 + 30; x < w / 2 - 20; x += 46) s += LN(`M${x},${-h + 6} L${x + 6},${h - 6}`, 1.5);
  let ink = '';
  [-72, -24, 24, 72].forEach((y, r) => {
    for (let c = 0; ; c++) {
      const x = -w / 2 + 44 + c * 62;
      if (x + 44 > w / 2 - 26) break;
      const g = (r * 7 + c * 3) % 5;
      if (g === 0) ink += `M${x},${y} q11,-16 22,0 q11,16 22,0 `;
      else if (g === 1) ink += `M${x + 6},${y - 18} L${x + 6},${y + 18} M${x + 20},${y - 18} L${x + 20},${y + 18} M${x + 34},${y - 18} L${x + 34},${y + 18} `;
      else if (g === 2) ink += `M${x + 4},${y + 18} L${x + 4},${y - 4} Q${x + 20},${y - 30} ${x + 36},${y - 4} L${x + 36},${y + 18} `;
      else if (g === 3) ink += `M${x},${y + 10} Q${x + 14},${y - 22} ${x + 30},${y - 4} Q${x + 42},${y + 10} ${x + 26},${y + 16} `;
      else ink += `M${x + 4},${y - 14} L${x + 40},${y - 14} M${x + 22},${y - 14} L${x + 18},${y + 18} `;
    }
  });
  if (ink) s += `<path d="${ink}" fill="none" stroke="#3B2A1E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += E(-w / 2, 0, 20, h + 10, K.pergament) + E(w / 2, 0, 20, h + 10, K.pergament);
  return s;
}
// Blatt Papyrus (flach), Mitte 0,0; p = Anteil geschriebener Zeilen
function blatt(w, h, p) {
  let s = R(-w / 2, -h / 2, w, h, 6, K.pergament);
  const rows = 5;
  for (let i = 0; i < rows; i++) {
    const q = clamp(p * rows - i);
    if (q <= 0) break;
    const y = -h / 2 + 34 + i * (h - 60) / (rows - 1), x0 = -w / 2 + 30, x1 = x0 + (w - 70) * q;
    let d = `M${x0},${y}`;
    for (let x = x0; x < x1; x += 22) d += ` q5.5,${i % 2 ? -10 : 10} 11,0 q5.5,${i % 2 ? 10 : -10} 11,0`;
    s += `<path d="${d}" fill="none" stroke="#3B2A1E" stroke-width="4.5" stroke-linecap="round"/>`;
  }
  return s;
}
const muenze = () => C(0, 0, 30, K.gelb) + C(0, 0, 19, 'none', 3.5);
// Säule (Kreide), Fuss bei x,y
const saeule = (x, y, h, p) => chalkLine(`M${x - 34},${y} L${x - 34},${y - h} M${x + 34},${y} L${x + 34},${y - h} M${x - 58},${y - h} Q${x},${y - h - 70} ${x + 58},${y - h} M${x - 50},${y} L${x + 50},${y}`, p, 8);
// Haus (Lehmziegel, Flachdach), Mitte 0,0
const haus = () => R(-50, -42, 100, 86, 4, K.senf) + R(-14, 6, 28, 38, 4, K.holz, 4) + R(18, -24, 20, 18, 3, '#111111', 3.5) + LN('M-50,-30 L50,-30', 3.5);
// Katze (sitzend), Mitte 0,0
const katze = (col = K.orange) => LN('M34,34 Q66,30 58,-4', 12) + `<path d="M34,34 Q66,30 58,-4" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>` +
  P('M-30,44 Q-38,0 -10,-8 L22,-8 Q42,4 36,44 Z', col) + P('M-34,-44 L-30,-70 L-14,-52 Z', col, 4) + P('M10,-52 L22,-70 L24,-42 Z', col, 4) +
  E(-4, -30, 34, 28, col) + C(-16, -32, 4.5, '#111111', 0) + C(8, -32, 4.5, '#111111', 0) + P('M-6,-22 L-1,-22 L-3.5,-18 Z', '#111111', 2) +
  LN('M-14,-18 L-40,-22 M-14,-15 L-40,-12 M8,-18 L34,-22 M8,-15 L34,-12', 2.5);
// Maus, Mitte 0,0 (schaut nach links)
const maus = () => LN('M30,12 Q60,22 64,-6', 4) + E(4, 8, 34, 22, K.gh) + C(-16, -12, 12, K.gh, 4) + C(-38, 6, 3.5, '#111111', 0) + C(-24, 0, 3.5, '#111111', 0) + C(-44, 12, 5, K.zunge, 3);
// Ähre, Mitte 0,0
function aehre() {
  let s = LN('M0,60 L0,-56', 6) + `<path d="M0,60 L0,-56" stroke="${K.senf}" stroke-width="2.5"/>`;
  for (let i = 0; i < 5; i++) { const y = -46 + i * 18; s += E(-11, y, 12, 7, K.senf, 3.5, `transform="rotate(-35 -11 ${y})"`) + E(11, y, 12, 7, K.senf, 3.5, `transform="rotate(35 11 ${y})"`); }
  return s + E(0, -62, 7, 12, K.senf, 3.5);
}
// Sack mit Korn, Mitte 0,0
const sack = () => P('M-40,46 Q-56,0 -24,-28 L-16,-40 L16,-40 L24,-28 Q56,0 40,46 Z', K.holz) + LN('M-22,-30 L22,-30', 5) + P('M-14,-40 L-24,-58 L0,-48 L24,-58 L14,-40 Z', K.holz, 4) +
  E(-20, 50, 6, 4, K.senf, 2.5) + E(-6, 54, 6, 4, K.senf, 2.5) + E(10, 52, 6, 4, K.senf, 2.5);
// Brote, Mitte 0,0
const brote = () => [[-46, 18], [46, 18], [0, -12]].map(([x, y]) => E(x, y, 46, 28, K.senf) + LN(`M${x - 22},${y - 6} Q${x - 14},${y - 14} ${x - 6},${y - 6} M${x},${y - 8} Q${x + 8},${y - 16} ${x + 16},${y - 8}`, 3.5)).join('');
// Feld, Mitte 0,0
const feld = () => P('M-90,40 L-50,-40 L90,-40 L50,40 Z', K.gruen) + LN('M-70,0 L70,0 M-40,40 L0,-40 M10,40 L50,-40', 3.5);
// Pyramide, Mitte 0,0
const pyramide = () => P('M-96,50 L0,-60 L96,50 Z', K.gelb) + LN('M-58,6 L58,6 M-26,-30 L26,-30', 3.5) + LN('M0,-60 L28,50', 3.5);
// Glitzer-Stern
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
function kreisPfad(cx, cy, r, n = 64) {
  let d = '';
  for (let i = 0; i <= n; i++) { const a = Math.PI + 2 * Math.PI * i / n; d += (i ? ' L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }
  return d;
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .5, .55)}));
    const ta = Math.min(kw('hook', 'aufgaben'), b.end - 1.2), tj = Math.min(kw('hook', 'jahre'), b.end - .6);
    // Rolle erscheint und rollt sich beim Stichwort auf
    const w = lerp(40, 760, easeInOut(prog(t, ta - .2, .9)));
    s += at(CX, 860 + idle(t, 2, 4), pop(t, .05, .4), papyrus(w));
    if (t > tj) s += frage(140, 1150, pop(t, tj, .3), -12) + frage(840, 1150, pop(t, tj + .15, .3), 10) + stern(860, 700, pop(t, tj + .1, .3)) + stern(130, 720, pop(t, tj + .25, .3));
    return s;
  },
  rhind(t, b) {
    let s = titel(T('ort'), t, b.start);
    const tr = kw('rhind', 'rhind'), tk = kw('rhind', 'kauft'), tp = Math.min(kw('rhind', 'rolle'), b.end - .8);
    s += chalkText(T('rhindName'), X0, 430, {size: 44, disp: false, p: prog(t, tr - .3, .6)});
    // Tempelsäulen von Luxor (Kreide)
    s += saeule(700, FLOOR, 560, prog(t, b.start + .05, .7)) + saeule(860, FLOOR, 560, prog(t, b.start + .25, .7));
    // Münze fliegt beim Kauf
    if (t > tk && t < tk + 1.1) { const f = easeInOut(prog(t, tk, .8)); s += at(lerp(360, 520, f), lerp(980, 880, f) - Math.sin(f * Math.PI) * 120, pop(t, tk, .25) * (1 - prog(t, tk + .8, .3)), muenze()); }
    // Papyrusrolle
    s += at(530, 1000 + idle(t, 2, 4), .55 * pop(t, tp - .2, .4), papyrus(lerp(60, 260, easeInOut(prog(t, tp + .2, .6)))));
    if (t > tp + .3) s += stern(640, 880, pop(t, tp + .5, .3)) + stern(420, 860, pop(t, tp + .65, .3));
    s += fig(RHIND, t, 220, .62 * pop(t, b.start + .05, .4), {...(t > tk ? POSE.zeigenSeite : POSE.stehen), expr: t > tp ? 'staunen' : 'freundlich'}, 1);
    return s;
  },
  ahmose(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const ta = kw('ahmose', 'ahmose'), to = Math.min(kw('ahmose', 'alt'), b.end - 1.2);
    s += chalkText(T('schreiber'), X0, 430, {size: 44, disp: false, p: prog(t, ta - .3, .5)});
    // Blatt wird beschrieben
    s += at(640, 1100, pop(t, b.start + .05, .4), blatt(400, 230, prog(t, b.start + .3, b.end - b.start - .6)));
    // ältere Vorlage + Pfeil
    if (t > to - .2) {
      s += chalkText(T('vorlage'), 760, 560, {size: 44, disp: false, anchor: 'middle', p: prog(t, to - .2, .4)});
      s += G('', at(760, 700, .52 * pop(t, to - .2, .4), papyrus(240)), 'opacity=".75"');
      s += chalkArrow(700, 790, 640, 950, prog(t, to + .2, .4));
      s += chalkText(T('kopie'), 520, 900, {size: 44, disp: false, anchor: 'middle', p: prog(t, to + .4, .4)});
    }
    s += fig(AHMOSE, t, 220, .6 * pop(t, b.start + .05, .4), {...POSE.zeigenSeite, expr: t > to ? 'zwinkern' : 'denken'}, 2);
    return s;
  },
  versprechen(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const t1 = kw('versprechen', 'v1'), t3 = Math.min(kw('versprechen', 'v3'), b.end - 1), t2 = (t1 + t3) / 2;
    s += fitText(T('v1'), X0, 560, 64, 850, {p: prog(t, t1 - .2, .5)});
    s += fitText(T('v2'), X0, 680, 64, 850, {p: prog(t, t2 - .2, .6)});
    s += fitText(T('v3'), X0, 800, 64, 850, {p: prog(t, t3 - .2, .5)});
    if (t > t3) s += chalkUnderline(X0, X0 + Math.min(600, tw(T('v3'), 64, true)), 822, prog(t, t3 + .2, .4)) + stern(720, 760, pop(t, t3 + .3, .3)) + stern(820, 860, pop(t, t3 + .45, .3)) + stern(640, 900, pop(t, t3 + .6, .3));
    s += at(700, 1090 + idle(t, 2, 4), .6 * pop(t, t2 - .1, .4), bulb(1.4));
    s += fig(AHMOSE, t, 230, .5 * pop(t, b.start + .05, .4), {...(t > t1 ? POSE.zeigen : POSE.stehen), expr: t > t3 ? 'lachen' : 'freundlich'}, 3);
    return s;
  },
  aufgaben(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const tb = kw('aufgaben', 'brot'), tf = kw('aufgaben', 'feld'), tp = Math.min(kw('aufgaben', 'pyr'), b.end - .7);
    s += at(CX, 580 + idle(t, 2, 4), .36 * pop(t, b.start + .05, .4), papyrus(600));
    const col = [[200, tb, brote(), 'brot'], [492, tf, feld(), 'feld'], [784, tp, pyramide(), 'pyr']];
    col.forEach(([x, k, icon, key], i) => {
      s += at(x, 900 + idle(t + i, 2, 3), 1.15 * pop(t, k - .2, .4), icon);
      s += fitText(T(key), x, 1060, 44, 270, {disp: false, anchor: 'middle', p: prog(t, k, .4)});
    });
    if (t > tb) s += chalkText('÷ 10', 200, 790, {size: 44, disp: false, anchor: 'middle', p: prog(t, tb + .2, .4)});
    return s;
  },
  kreis(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const td = kw('kreis', 'd'), tn = kw('kreis', 'n'), tq = kw('kreis', 'q'), tp = kw('kreis', 'pi'), tf = Math.min(kw('kreis', 'fast'), b.end - .8);
    const cx = 290, cy = 720, r = 190;
    s += chalkLine(kreisPfad(cx, cy, r), prog(t, b.start + .05, .7), 9);
    s += chalkLine(`M${cx - r},${cy} L${cx + r},${cy}`, prog(t, td - .1, .4), 7);
    s += chalkText('9', cx, cy - 24, {size: 56, disp: false, anchor: 'middle', p: prog(t, td + .2, .3)});
    s += fitText(T('durchmesser'), cx, 980, 44, 360, {disp: false, anchor: 'middle', p: prog(t, td, .5)});
    // Quadrat mit Seite 8/9 d
    const a = r * 16 / 9 / 2;
    s += chalkLine(`M${cx - a},${cy - a} L${cx + a},${cy - a} L${cx + a},${cy + a} L${cx - a},${cy + a} Z`, prog(t, tq - .1, .7), 7, K.gelb);
    s += chalkText(T('rechen1'), 540, 600, {size: 56, disp: false, p: prog(t, tn - .1, .5)});
    s += chalkText(T('rechen2'), 540, 700, {size: 56, disp: false, p: prog(t, tq, .5)});
    s += fitText(T('pi'), 540, 860, 88, 370, {p: prog(t, tp - .1, .5)});
    if (t > tf) { s += chalkCheck(560, 930, prog(t, tf, .35), 1.2) + chalkText(T('fast'), 660, 990, {size: 64, p: prog(t, tf + .1, .4)}); }
    s += fig(AHMOSE, t, 360, .42 * pop(t, b.start + .2, .4), {...(t > tp ? POSE.staunen : POSE.denken), expr: t > tf ? 'lachen' : t > tp ? 'staunen' : 'denken'}, 4);
    return s;
  },
  katzen(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const keys = ['h', 'k', 'm', 'ae', 's'], icons = [haus(), katze(), maus(), aehre(), sack()];
    const tl = Math.min(kw('katzen', 's'), b.end - .5);
    keys.forEach((k, i) => {
      const tk = i === 4 ? tl : kw('katzen', k), y = 500 + i * 150;
      s += at(150, y + idle(t + i, 3, 3), .95 * pop(t, tk - .6, .35), icons[i]);
      s += chalkText(T('n' + (i + 1)), 250, y + 32, {size: 88, p: prog(t, tk - .6, .35)});
      s += fitText(T('l' + (i + 1)), 545, y + 22, 44, 320, {disp: false, p: prog(t, tk - .3, .4)});
    });
    return s;
  },
  loesung(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const tk = kw('loesung', 'katze'), tm = kw('loesung', 'maus'), tz = Math.min(kw('loesung', 'zus'), b.end - 1.2);
    s += chalkText(T('meist'), X0, 430, {size: 44, disp: false, p: prog(t, b.start + .1, .5)});
    // Katze → Maus → Ähre
    const jump = t > tk ? Math.abs(Math.sin((t - tk) * 6)) * 14 * (1 - prog(t, tk + 1, .5)) : 0;
    s += at(170, 720 - jump, 1.35 * pop(t, b.start + .05, .4), katze());
    s += at(492, 730, 1.35 * pop(t, tk - .2, .4), maus());
    s += at(810, 720, 1.25 * pop(t, tm - .2, .4), aehre());
    s += chalkArrow(255, 720, 400, 720, prog(t, tk, .4));
    s += chalkText(T('frisst'), 330, 640, {size: 34, disp: false, anchor: 'middle', p: prog(t, tk + .2, .4)});
    s += chalkArrow(575, 720, 740, 720, prog(t, tm, .4));
    s += chalkText(T('frisst'), 655, 640, {size: 34, disp: false, anchor: 'middle', p: prog(t, tm + .2, .4)});
    s += fitText(T('summe1'), CX, 940, 44, 840, {disp: false, anchor: 'middle', p: prog(t, tz - .6, .6)});
    if (t > tz) {
      s += chalkText(T('summe2'), CX, 1110, {size: 120, anchor: 'middle', p: prog(t, tz, .5)});
      s += chalkUnderline(CX - 230, CX + 230, 1145, prog(t, tz + .5, .4)) + stern(800, 1010, pop(t, tz + .6, .3)) + stern(170, 1040, pop(t, tz + .75, .3));
    }
    return s;
  },
  pointe(t, b) {
    let s = titel(T('titel9'), t, b.start, .4);
    const tr = kw('pointe', 'reim'), t7 = Math.min(kw('pointe', 'sieben'), b.end - 2.6);
    s += chalkText(T('reimTyp'), X0, 430, {size: 44, disp: false, p: prog(t, tr - .2, .5)});
    s += fitText(T('reim'), X0, 560, 56, 850, {disp: false, p: prog(t, tr, .8)});
    ['r1', 'r2', 'r3', 'r4'].forEach((k, i) => {
      s += chalkText(T(k), i % 2 ? 520 : X0 + 20, 710 + Math.floor(i / 2) * 110, {size: 64, p: prog(t, t7 + i * .35, .4)});
    });
    const tw2 = t7 + 1.6;
    if (t > tw2) {
      s += fitText(T('wie'), X0, 1000, 64, 560, {p: prog(t, tw2, .5)});
      s += chalkCheck(X0 + Math.min(560, tw(T('wie'), 64, true)) + 20, 980, prog(t, tw2 + .5, .3));
    }
    s += at(800, 1110 + idle(t, 2, 4), 1.1 * pop(t, b.start + .05, .4), katze());
    s += at(680, 1150, .7 * pop(t, t7 + 1.05, .35), katze(K.gelb));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'aufgaben'), B.hook.end - 1.2) - .2, 'whoosh', .5);
  add(B.rhind.start, 'chalk'); add(kw('rhind', 'kauft'), 'coin', .6); add(Math.min(kw('rhind', 'rolle'), B.rhind.end - .8) + .5, 'sparkle', .4);
  add(B.ahmose.start + .3, 'chalk', .6); add(Math.min(kw('ahmose', 'alt'), B.ahmose.end - 1.2) - .2, 'pop', .5);
  add(kw('versprechen', 'v1') - .2, 'chalk', .6); add((kw('versprechen', 'v1') + Math.min(kw('versprechen', 'v3'), B.versprechen.end - 1)) / 2 - .1, 'ding', .4); add(Math.min(kw('versprechen', 'v3'), B.versprechen.end - 1) + .3, 'sparkle', .5);
  add(kw('aufgaben', 'brot') - .2, 'pop', .5); add(kw('aufgaben', 'feld') - .2, 'pop', .5); add(Math.min(kw('aufgaben', 'pyr'), B.aufgaben.end - .7) - .2, 'pop', .5);
  add(B.kreis.start + .05, 'chalk', .6); add(kw('kreis', 'q') - .1, 'chalk', .5); add(Math.min(kw('kreis', 'fast'), B.kreis.end - .8), 'ding', .5);
  add(kw('katzen', 'h') - .6, 'plop', .4); add(kw('katzen', 'k') - .6, 'plop', .45); add(Math.min(kw('katzen', 's'), B.katzen.end - .5) - .6, 'plop', .5);
  add(kw('loesung', 'katze'), 'boing', .4); add(Math.min(kw('loesung', 'zus'), B.loesung.end - 1.2), 'chime', .5);
  add(B.pointe.start, 'chalk'); add(Math.min(kw('pointe', 'sieben'), B.pointe.end - 2.6), 'chalk', .5); add(Math.min(kw('pointe', 'sieben'), B.pointe.end - 2.6) + 1.6, 'ding', .5);
}
