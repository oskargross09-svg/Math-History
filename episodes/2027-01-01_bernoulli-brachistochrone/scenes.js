// Folge: Das Brachistochrone-Problem – Bernoulli fordert Europa heraus, Newton löst es in einer Nacht.
// Juni 1696: Johann Bernoulli (aus Basel) stellt die Aufgabe in den Acta Eruditorum · Programma vom 1.1.1697 (gregorianisch)
// Newton erhält sie Ende Januar 1697, kommt laut Nichte Catherine Conduitt um 16 Uhr müde von der Münze heim, löst sie bis 4 Uhr morgens
// Lösung anonym veröffentlicht · Bernoulli an Basnage (30.3.1697): „ex ungue Leonem“ · Antwort: Zykloide (zugleich Tautochrone).
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen, keine Porträts (gleiche Specs wie in früheren Folgen).
const JOHANN = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarGrau};
const NEWTON = {kleidung: 'anzug', farbe: K.rot, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarGrau};

const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));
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
function stern5(r = 22, col = K.gelb) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? ' L' : 'M') + f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)); }
  return P(d + ' Z', col, 4);
}
const stern = (x, y, s, r = 20) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, stern5(r), RIM);
const kreis = (x, y, r, p) => chalkLine(`M${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y}`, p, 7);

// ---------- Geometrie: Zykloide von A (Spitze) bis B (tiefster Punkt) ----------
const A = [170, 640], CR = 190;                       // Rollkreis-Radius
const Bp = [A[0] + Math.PI * CR, A[1] + 2 * CR];     // B = (767, 1020)
const cyc = th => [A[0] + CR * (th - Math.sin(th)), A[1] + CR * (1 - Math.cos(th))];
function cycPath(th1 = Math.PI, n = 40) {
  let d = '';
  for (let i = 0; i <= n; i++) { const [x, y] = cyc(th1 * i / n); d += (i ? ' L' : 'M') + f1(x) + ',' + f1(y); }
  return d;
}
const linePath = `M${A[0]},${A[1]} L${f1(Bp[0])},${f1(Bp[1])}`;
// Rennen: auf der Zykloide wächst der Rollwinkel linear mit der Zeit (θ = √(g/R)·t),
// auf der Geraden gleichmässig beschleunigt (s ~ t²). Die Gerade braucht √(π²+4)/π ≈ 1,185-mal so lang.
const SLOW = Math.sqrt(Math.PI * Math.PI + 4) / Math.PI;
function raceBalls(t, t0, dur) {
  const u = clamp((t - t0) / dur);
  const [cx, cy] = cyc(Math.PI * u);
  const ul = clamp((t - t0) / (dur * SLOW));
  const q = ul * ul;
  const lx = lerp(A[0], Bp[0], q), ly = lerp(A[1], Bp[1], q);
  // Kugeln sitzen auf der Bahn (leicht nach oben versetzt)
  return at(lx, ly - 24, 1, ball(K.blau)) + at(cx, cy - 24, 1, ball(K.rot));
}
const ball = (col, r = 22) => C(0, 0, r, col, 5) + C(-r * .35, -r * .35, r * .22, K.weiss, 0);

// Rad mit Speichen, Mitte 0,0
function rad(r, rot) {
  let s = C(0, 0, r, K.holz, 6) + C(0, 0, r - 16, K.creme, 4);
  for (let i = 0; i < 6; i++) { const a = rot + i * Math.PI / 3; s += `<path d="M0,0 L${f1((r - 16) * Math.cos(a))},${f1((r - 16) * Math.sin(a))}" stroke="#111111" stroke-width="10" stroke-linecap="round"/><path d="M0,0 L${f1((r - 16) * Math.cos(a))},${f1((r - 16) * Math.sin(a))}" stroke="${K.holz}" stroke-width="5" stroke-linecap="round"/>`; }
  return s + C(0, 0, 14, K.metall, 4);
}
// Münzen-Stapel, Boden-Mitte 0,0
function muenzen(n) {
  let s = '';
  for (let i = 0; i < n; i++) s += E(i % 2 ? 4 : -4, -14 - i * 22, 62, 18, K.gelb, 5) + `<path d="M${i % 2 ? -58 : -66},${-14 - i * 22} Q${i % 2 ? 4 : -4},${4 - i * 22} ${i % 2 ? 66 : 58},${-14 - i * 22}" fill="none" stroke="#111111" stroke-width="3"/>`;
  return s;
}
function muenze(s = 1) { return G(`scale(${s})`, C(0, 0, 34, K.gelb, 5) + C(0, 0, 22, K.gelb, 3.5) + LN('M-6,-10 L-6,10 M6,-10 L6,10', 3.5)); }
// Uhr, Mitte 0,0; h = Stunden (0..12), m = Minuten (0..60)
function uhr(r, h, m) {
  let s = C(0, 0, r, K.creme, 6);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += LN(`M${f1((r - 12) * Math.sin(a))},${f1(-(r - 12) * Math.cos(a))} L${f1((r - 24) * Math.sin(a))},${f1(-(r - 24) * Math.cos(a))}`, i % 3 ? 3 : 6); }
  const ah = (h % 12 + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
  s += LN(`M0,0 L${f1(r * .5 * Math.sin(ah))},${f1(-r * .5 * Math.cos(ah))}`, 12) + LN(`M0,0 L${f1(r * .78 * Math.sin(am))},${f1(-r * .78 * Math.cos(am))}`, 7);
  return s + C(0, 0, 10, K.rot, 4);
}
// Mondsichel, Mitte 0,0
const mond = (r = 60) => P(`M${f1(r * .2)},${-r} A${r},${r} 0 1 0 ${f1(r * .2)},${r} A${f1(r * .78)},${f1(r * .78)} 0 1 1 ${f1(r * .2)},${-r} Z`, K.gelb, 5);
// Pfotenabdruck, Mitte 0,0
function pfote(s = 1) {
  let r = P('M-52,30 Q-60,-6 -24,-14 Q0,-20 24,-14 Q60,-6 52,30 Q40,62 0,58 Q-40,62 -52,30 Z', K.creme, 5);
  [[-62, -48, -14], [-24, -78, -5], [24, -78, 5], [62, -48, 14]].forEach(([x, y, a]) => {
    r += P(`M${x - 6},${y - 22} L${x + a * .4},${y - 46} L${x + 6},${y - 22} Z`, K.weiss, 4);
    r += E(x, y, 19, 25, K.creme, 5, `transform="rotate(${a * 1.5} ${x} ${y})"`);
  });
  return G(`scale(${s})`, r);
}
// Blatt Papier mit Lösungs-Skizze, Mitte 0,0
function blatt(t, a) {
  let s = R(-170, -210, 340, 420, 8, K.pergament, 5);
  let d = '';
  for (let i = 0; i <= 20; i++) { const th = Math.PI * i / 20; d += (i ? ' L' : 'M') + f1(-120 + 70 * (th - Math.sin(th))) + ',' + f1(-140 + 70 * (1 - Math.cos(th))); }
  s += LN(d, 5) + C(-120, -140, 8, '#111111', 0) + C(f1(-120 + 70 * Math.PI), 0, 8, '#111111', 0);
  s += LN('M-120,60 L120,60 M-120,100 L90,100 M-120,140 L110,140', 4);
  return s;
}

// Schale (Tautochrone) für den Fun Fact: tiefster Punkt bei (CX, TB), φ ∈ [-π, π]
const TR = 128, TB = 1110;
const bowl = ph => [CX + TR * (ph + Math.sin(ph)), TB - TR * (1 - Math.cos(ph))];
function bowlPath() { let d = ''; for (let i = 0; i <= 60; i++) { const [x, y] = bowl(-Math.PI + 2 * Math.PI * i / 60); d += (i ? ' L' : 'M') + f1(x) + ',' + f1(y); } return d; }

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tu = Math.min(kw('hook', 'umweg'), b.end - 2.6), tk = Math.min(kw('hook', 'kurz'), b.end - 2.2);
    s += chalkLine(linePath, prog(t, .15, .5), 7);
    s += chalkLine(cycPath(), prog(t, tu, .7), 7);
    s += at(A[0], A[1], pop(t, .1, .3), C(0, 0, 12, K.weiss, 4)) + at(Bp[0], Bp[1], pop(t, .2, .3), C(0, 0, 12, K.weiss, 4));
    const t0 = tk + .2, dur = 1.5;
    if (t > .3) s += raceBalls(t, t0, dur);
    if (t > t0 + dur) s += chalkCheck(Bp[0] + 40, Bp[1] - 90, prog(t, t0 + dur, .35));
    return s;
  },
  aufgabe(t, b) {
    let s = titel(T('titel2'), t, b.start, .5);
    const tb = kw('aufgabe', 'basel'), ta = Math.min(kw('aufgabe', 'aufgabe'), b.end - .8), te = Math.min(kw('aufgabe', 'europa'), b.end - 1.2);
    s += fig(JOHANN, t, 220, .55 * pop(t, b.start + .05, .4), {...(t > te ? POSE.zeigen : POSE.stehen), expr: t > te ? 'zwinkern' : 'freundlich'}, 1);
    s += fitText(T('johann'), 220, 880, 44, 320, {disp: false, anchor: 'middle', p: prog(t, b.start + .3, .5)});
    if (t > tb) s += chalkText(T('basel'), 220, 830, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tb, .4)});
    // Aufgabenblatt (Acta Eruditorum) erscheint; Pfeile in alle Richtungen = ganz Europa
    s += at(660, 860, .9 * pop(t, b.start + .2, .4), schriftrolle(1.15), Math.sin(t * 1.5) * 2);
    s += chalkText(T('acta'), 660, 1030, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, b.start + .6, .5)});
    if (t > te - .4) {
      [[560, 640], [700, 600], [850, 680]].forEach((p, i) => s += chalkArrow(660, 760, p[0], p[1], prog(t, te - .4 + i * .15, .35)));
      s += fitText(T('europa'), 660, 1110, 56, 400, {anchor: 'middle', p: prog(t, te, .5)});
    }
    if (t > ta) s += stern(780, 820, pop(t, ta, .3), 18);
    return s;
  },
  kugel(t, b) {
    let s = titel(T('titel3'), t, b.start, .5);
    const tkg = kw('kugel', 'kugel'), ts = Math.min(kw('kugel', 'schnell'), b.end - 1.3);
    s += chalkText(T('a'), A[0] - 30, A[1] - 26, {size: 64, anchor: 'end', p: prog(t, b.start + .1, .3)});
    s += chalkText(T('b'), Bp[0] + 36, Bp[1] + 20, {size: 64, p: prog(t, b.start + .25, .3)});
    s += at(A[0], A[1], pop(t, b.start + .05, .3), C(0, 0, 12, K.weiss, 4)) + at(Bp[0], Bp[1], pop(t, b.start + .2, .3), C(0, 0, 12, K.weiss, 4));
    // drei mögliche Bahnen
    const tp = tkg + .3;
    s += chalkLine(linePath, prog(t, tp, .4), 6);
    s += chalkLine(`M${A[0]},${A[1]} L${A[0]},${f1(Bp[1])} L${f1(Bp[0])},${f1(Bp[1])}`, prog(t, tp + .3, .5), 6);
    s += chalkLine(cycPath(), prog(t, tp + .6, .5), 6);
    // Kugel wackelt auf A
    s += at(A[0] + 2 * Math.sin(t * 9), A[1] - 26, pop(t, tkg, .35), ball(K.rot));
    if (t > ts) {
      s += frage(500, 790, pop(t, ts, .3) * .5, -8) + frage(110, 900, pop(t, ts + .15, .3) * .5, 6) + frage(370, 975, pop(t, ts + .3, .3) * .5, -4);
      s += fitText(T('frage'), CX, 1160, 56, 820, {disp: false, anchor: 'middle', p: prog(t, ts, .6)});
    }
    return s;
  },
  neujahr(t, b) {
    let s = '';
    const tn = kw('neujahr', 'neujahr'), te = Math.min(kw('neujahr', 'england'), b.end - .9);
    s += titel(T('titel4'), t, b.start, .5);
    if (t > tn) s += stern(560, 270, pop(t, tn, .3), 20) + stern(640, 330, pop(t, tn + .15, .3), 14) + stern(720, 260, pop(t, tn + .3, .3), 18);
    s += fig(JOHANN, t, 200, .55 * pop(t, b.start + .05, .4), {...POSE.geben, expr: t > te ? 'lachen' : 'freundlich', lProp: t < tn + .2 ? schriftrolle(.42) : ''}, 2);
    // Flugblatt fliegt nach England
    const arc = `M330,900 Q560,560 780,760`;
    if (t > tn + .2) {
      s += chalkLine(arc, prog(t, tn + .2, .9), 6);
      const q = easeInOut(prog(t, tn + .2, Math.max(.6, te - tn - .2)));
      const x = (1 - q) * (1 - q) * 330 + 2 * (1 - q) * q * 560 + q * q * 780, y = (1 - q) * (1 - q) * 900 + 2 * (1 - q) * q * 560 + q * q * 760;
      s += at(x, y - 10, .55, schriftrolle(1), Math.sin(t * 8) * 10);
    }
    if (t > te) {
      s += chalkText(T('england'), 780, 900, {size: 64, anchor: 'middle', p: prog(t, te, .5)});
      s += chalkUnderline(650, 910, 922, prog(t, te + .5, .3));
    }
    return s;
  },
  newton(t, b) {
    let s = titel(T('titel5'), t, b.start, .5);
    const tnw = kw('newton', 'newton'), tm = Math.min(kw('newton', 'muede'), b.end - 1.6), tz = Math.min(kw('newton', 'muenze'), b.end - 1);
    const tired = t > tm;
    s += fig(NEWTON, t, 300, .6 * pop(t, b.start + .05, .4), {...(tired ? POSE.stehen : POSE.geben), expr: tired ? 'verwirrt' : 'staunen', tilt: tired ? 10 + Math.sin(t * 2) * 3 : 0, schweiss: tired, lProp: tired ? '' : schriftrolle(.42)}, 3);
    s += chalkText(T('newton'), 300, 860, {size: 44, disp: false, anchor: 'middle', p: prog(t, tnw, .5)});
    if (t > tz - .2) {
      s += at(720, 1140, pop(t, tz - .2, .4), muenzen(5));
      s += at(640, 950, pop(t, tz, .3) * .9, muenze(), -12) + at(810, 900, pop(t, tz + .15, .3) * .8, muenze(), 14);
      s += fitText(T('muenze'), 720, 1220, 44, 380, {disp: false, anchor: 'middle', p: prog(t, tz + .1, .5)});
    }
    if (tired) s += chalkText('z', 420, 780, {size: 56, p: prog(t, tm + .1, .2)}) + chalkText('z', 460, 730, {size: 44, p: prog(t, tm + .3, .2)});
    return s;
  },
  nacht(t, b) {
    let s = titel(T('titel6'), t, b.start, .5);
    const tl = Math.min(kw('nacht', 'loesung'), b.end - 2), tv = Math.min(kw('nacht', 'vier'), b.end - 1.3);
    s += at(820, 640, pop(t, b.start + .1, .4) * .8, mond(), -10);
    // Uhr: von 16 Uhr einmal ganz herum bis 4 Uhr morgens
    const q = easeInOut(prog(t, b.start + .3, Math.max(1, tv - b.start - .3)));
    const hours = 4 + 12 * q;
    s += at(680, 900, pop(t, b.start + .05, .4), uhr(130, hours, (hours % 1) * 60));
    s += chalkText(t > tv ? T('morgens') : T('abends'), 680, 1100, {size: 44, disp: false, anchor: 'middle', p: t > tv ? prog(t, tv, .4) : prog(t, b.start + .4, .4)});
    s += fig(NEWTON, t, 220, .55 * pop(t, b.start + .1, .4), {...(t > tl ? POSE.zeigen : POSE.denken), expr: t > tl ? 'lachen' : 'denken'}, 4);
    if (t > tl) s += at(380, 700, pop(t, tl, .4) * .7, bulb());
    if (t > tv) s += chalkCheck(820, 1050, prog(t, tv + .2, .35));
    return s;
  },
  zykloide(t, b) {
    let s = '';
    const tz = kw('zykloide', 'zykl'), tr = Math.min(kw('zykloide', 'rad'), b.end - 1);
    if (t > tz - .2) s += chalkText(T('titel7'), X0, TITLE_Y, {size: 88, p: prog(t, tz - .2, .5)}) + chalkUnderline(X0, X0 + 360, TITLE_Y + 24, prog(t, tz + .3, .3));
    // Rad rollt unter einer Kreide-Decke; ein Punkt am Rand zeichnet die Zykloide (= Form der schnellsten Bahn)
    const r = 100, top = 620, x0 = 150;
    s += chalkLine(`M${X0},${top} L${X1},${top}`, prog(t, b.start, .4), 8);
    const ph = 2 * Math.PI * easeInOut(prog(t, b.start + .2, Math.max(1.5, tr + .8 - b.start - .2)));
    let d = '';
    const n = Math.max(1, Math.ceil(ph / (2 * Math.PI) * 60));
    for (let i = 0; i <= n; i++) { const a = ph * i / n; d += (i ? ' L' : 'M') + f1(x0 + r * a - r * Math.sin(a)) + ',' + f1(top + r - r * Math.cos(a)); }
    if (ph > 0.01) s += chalkLine(d, 1, 8);
    const cx = x0 + r * ph, cy = top + r;
    s += at(cx, cy, pop(t, b.start + .05, .35), rad(r, -ph - Math.PI / 2));
    s += at(cx - r * Math.sin(ph), cy - r * Math.cos(ph), pop(t, b.start + .1, .3), C(0, 0, 15, K.rot, 4));
    if (t > tr) s += fitText(T('rad'), cx, cy + r + 60, 44, 300, {disp: false, anchor: 'middle', p: prog(t, tr, .4)});
    s += fig(NEWTON, t, 230, .42 * pop(t, b.start + .1, .4), {...(t > tz ? POSE.zeigen : POSE.stehen), expr: t > tz ? 'lachen' : 'freundlich'}, 5);
    return s;
  },
  loewe(t, b) {
    let s = titel(T('titel8'), t, b.start, .5);
    const tn = Math.min(kw('loewe', 'namen'), b.end - 3), tl = Math.min(kw('loewe', 'loewe'), b.end - 1.5), tk = Math.min(kw('loewe', 'klaue'), b.end - .9);
    s += at(270, 820, .85 * pop(t, b.start + .05, .4), blatt(t, b.start), -4);
    if (t > tn) s += chalkText(T('autor'), 270, 1060, {size: 56, disp: false, anchor: 'middle', p: prog(t, tn, .5)});
    s += figL(JOHANN, t, 760, .55 * pop(t, b.start + .15, .4), {...(t > tl ? POSE.zeigen : POSE.denken), expr: t > tl ? 'zwinkern' : 'denken'}, 6);
    if (t > tl) {
      s += at(560, 640, pop(t, tl, .4) * .9, pfote(), -14);
      s += fitText(T('loewe'), 370, 1150, 56, 500, {disp: false, anchor: 'middle', p: prog(t, tl, .6)});
    }
    if (t > tk) s += chalkText(T('latein'), 370, 1215, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tk, .5)});
    return s;
  },
  funfact(t, b) {
    let s = titel(T('titel9'), t, b.start, .5);
    const tg = Math.min(kw('funfact', 'gleich'), b.end - 2), te = Math.min(kw('funfact', 'egal'), b.end - 1.2);
    s += chalkLine(bowlPath(), prog(t, b.start + .05, .6), 8);
    // drei Kugeln an verschiedenen Startpunkten – harmonische Schwingung, alle kommen zugleich unten an
    const t0 = b.start + .7, T0 = Math.max(1.2, tg - t0);
    const u = clamp((t - t0) / T0);
    const starts = [[-2.7, K.rot], [-1.5, K.gelb], [2.2, K.blau]];
    starts.forEach(([p0, col], i) => {
      const ph = 2 * Math.asin(Math.sin(p0 / 2) * Math.cos(Math.PI / 2 * u));
      const [x, y] = bowl(ph);
      s += at(x, y - 24, pop(t, b.start + .3 + i * .12, .3), ball(col));
      if (t > te) { const [sx, sy] = bowl(p0); s += chalkCross(sx, sy - 24, 12, prog(t, te + i * .12, .3)); }
    });
    if (u >= 1) {
      s += stern(CX - 70, TB - 80, pop(t, t0 + T0, .3), 18) + stern(CX + 70, TB - 90, pop(t, t0 + T0 + .1, .3), 16);
      s += fitText(T('gleich'), CX, 700, 88, 700, {anchor: 'middle', p: prog(t, t0 + T0, .5)});
    }
    return s;
  },
};

// Soundeffekte
function CUES(add) {
  const tu = Math.min(kw('hook', 'umweg'), B.hook.end - 2.6), tk = Math.min(kw('hook', 'kurz'), B.hook.end - 2.2);
  add(0.0, 'pop', .6); add(0.05, 'chalk'); add(tu, 'chalk', .5); add(tk + .2, 'whoosh', .45); add(tk + 1.7, 'ding', .5);
  add(B.aufgabe.start + .05, 'pop', .5); add(B.aufgabe.start + .25, 'creak', .3); add(Math.min(kw('aufgabe', 'europa'), B.aufgabe.end - 1.2) - .4, 'whoosh', .4);
  add(B.kugel.start + .05, 'chalk', .5); add(kw('kugel', 'kugel'), 'plop', .45); add(Math.min(kw('kugel', 'schnell'), B.kugel.end - 1.3), 'hmm', .5);
  add(kw('neujahr', 'neujahr'), 'sparkle', .5); add(kw('neujahr', 'neujahr') + .2, 'whoosh', .45); add(Math.min(kw('neujahr', 'england'), B.neujahr.end - .9), 'stamp', .4);
  add(B.newton.start + .05, 'pop', .45); add(Math.min(kw('newton', 'muede'), B.newton.end - 1.6), 'hmm', .4); add(Math.min(kw('newton', 'muenze'), B.newton.end - 1) - .2, 'coin', .55);
  add(B.nacht.start + .3, 'creak', .3); add(Math.min(kw('nacht', 'loesung'), B.nacht.end - 2), 'ding', .5); add(Math.min(kw('nacht', 'vier'), B.nacht.end - 1.3), 'chime', .35);
  add(B.zykloide.start + .2, 'zip', .35); add(kw('zykloide', 'zykl') - .2, 'chalk', .55); add(Math.min(kw('zykloide', 'rad'), B.zykloide.end - 1), 'pop', .4);
  add(B.loewe.start + .05, 'plop', .4); add(Math.min(kw('loewe', 'loewe'), B.loewe.end - 1.5), 'stamp', .5); add(Math.min(kw('loewe', 'klaue'), B.loewe.end - .9), 'chalk', .4);
  const t0 = B.funfact.start + .7, tg = Math.min(kw('funfact', 'gleich'), B.funfact.end - 2);
  add(B.funfact.start + .05, 'chalk', .5); add(t0, 'whoosh', .4); add(t0 + Math.max(1.2, tg - t0), 'boing', .5);
}
