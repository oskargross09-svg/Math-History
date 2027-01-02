// Folge: Blaise Pascal baut eine Rechenmaschine für seinen Vater (Pascaline).
// Familie ab Dez. 1639/1640 in Rouen, Étienne Pascal königlicher Steuerbeamter (Obernormandie) · Blaise beginnt Ende 1642 mit 19
// Zehnerübertrag über Räder · Währung: 1 Livre = 20 Sols, 1 Sol = 12 Deniers · über/rund 50 Modelle, endgültiges Modell 1645
// Königliches Privileg 22. Mai 1649 · nur wenige verkauft · Programmiersprache Pascal: Niklaus Wirth, ETH Zürich, 1968–1970.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen, keine Porträts.
const ETIENNE = {kleidung: 'anzug', farbe: K.gd, hose: K.braun, krawatte: K.weiss, haar: 'locken', haarFarbe: K.haarGrau, bart: 'kurz', bartFarbe: K.haarGrau};
const BLAISE = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.weiss, haar: 'locken', haarFarbe: K.haarBraun};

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
// schwarze Ziffer auf hellem Requisit (Zifferblatt, Sichtfenster, Papier)
const num = (v, x, y, size, rot = 0) => `<text x="${f1(x)}" y="${f1(y)}" font-family="Patrick Hand" font-size="${size}" text-anchor="middle" dominant-baseline="central" fill="#111111"${rot ? ` transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"` : ''}>${esc(v)}</text>`;

// ---------- Requisiten ----------
// Münzen-Stapel, Boden-Mitte 0,0
function muenzen(n) {
  let s = '';
  for (let i = 0; i < n; i++) s += E(i % 2 ? 4 : -4, -14 - i * 22, 62, 18, K.gelb, 5) + `<path d="M${i % 2 ? -58 : -66},${-14 - i * 22} Q${i % 2 ? 4 : -4},${4 - i * 22} ${i % 2 ? 66 : 58},${-14 - i * 22}" fill="none" stroke="#111111" stroke-width="3"/>`;
  return s;
}
// Münze mit Buchstabe, Mitte 0,0
const muenze = (r, col, txt) => C(0, 0, r, col, 5) + C(0, 0, r * .72, col, 3.5) + num(txt, 0, 2, Math.round(r * .9));
// Papierstapel, Boden-Mitte 0,0
function stapel(n) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const rot = ((i * 37) % 11) - 5;
    s += G(`translate(${(i % 3 - 1) * 6} ${-14 - i * 24}) rotate(${rot})`, R(-110, -12, 220, 26, 4, i % 2 ? K.pergament : K.creme, 4) + LN('M-80,1 L40,1', 3));
  }
  return s;
}
// Schreibfeder, Spitze bei 0,0
const feder = () => P('M0,0 Q18,-70 80,-150 Q96,-100 46,-40 Q24,-12 0,0 Z', K.weiss, 4) + LN('M4,-6 L66,-118', 3.5);
// Königskrone (Kreide), Mitte unten bei x, y
const kroneLine = (x, y, p) => chalkLine(`M${x - 100},${y} L${x - 118},${y - 110} L${x - 56},${y - 50} L${x},${y - 130} L${x + 56},${y - 50} L${x + 118},${y - 110} L${x + 100},${y} Z`, p, 8);
// kleines Zahnrad-Zifferblatt für die Maschine, Mitte 0,0
function knopf(r, rot) {
  let s = C(0, 0, r, K.metall, 5);
  for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5; s += C(f1((r - 11) * Math.cos(a)), f1((r - 11) * Math.sin(a)), 4.5, K.gd, 2.5); }
  return s + C(0, 0, 8, K.gelb, 3);
}
// Pascaline: Messingkasten mit Sichtfenstern (vals) und Drehrädern, Mitte 0,0
function maschine(vals, rot = 0) {
  const n = vals.length, w = 92 * n + 36, h = 230;
  let s = R(-w / 2, -h / 2, w, h, 16, K.senf, 6) + LN(`M${-w / 2 + 14},${-h / 2 + 88} L${w / 2 - 14},${-h / 2 + 88}`, 4);
  vals.forEach((v, i) => {
    const x = -w / 2 + 18 + 92 * i + 46;
    s += R(x - 30, -h / 2 + 18, 60, 56, 6, K.creme, 4) + num(v, x, -h / 2 + 47, 44);
    s += G(`translate(${x} 38)`, knopf(36, rot * (1 + i * .35)));
  });
  return s;
}
// grosses Ziffernrad: v = aktueller Wert (kontinuierlich), Ziffer v steht oben
function zifferRad(r, v) {
  let inner = '';
  for (let k = 0; k < 10; k++) {
    const a = k * 36 * Math.PI / 180;
    inner += num(k, (r - 44) * Math.sin(a), -(r - 44) * Math.cos(a), 40, k * 36);
  }
  return C(0, 0, r, K.holz, 6) + C(0, 0, r - 20, K.creme, 4) + G(`rotate(${f1(-v * 36)})`, inner) + C(0, 0, 18, K.metall, 4);
}
// Rolle / Urkunde mit Siegel
const siegel = () => C(0, 0, 34, K.rot, 5) + C(0, 0, 22, K.rot, 3) + LN('M-12,6 L-14,-10 L-6,-2 L0,-14 L6,-2 L14,-10 L12,6 Z', 3);

// schwebende Ziffern (Hook)
const ZIFF = [[120, 700, '7'], [250, 640, '3'], [500, 660, '9'], [840, 640, '+'], [160, 860, '4'], [560, 800, '1'], [880, 800, '8'], [110, 1020, '2'], [520, 960, '6'], [900, 1010, '5'], [380, 620, '='], [700, 700, '0']];

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tz = Math.min(kw('hook', 'zahlen'), b.end - 1.4), te = Math.min(kw('hook', 'ertrinkt'), b.end - .8);
    const drown = t > te;
    // Papierstapel wächst
    const n = 3 + Math.floor(9 * prog(t, tz, Math.max(.6, te + .4 - tz)));
    s += at(720, FLOOR, pop(t, .1, .35), stapel(n));
    s += fig(ETIENNE, t, 330, .6 * pop(t, .05, .4), {...(drown ? POSE.staunen : POSE.denken), expr: drown ? 'staunen' : 'denken', schweiss: drown, tilt: drown ? Math.sin(t * 6) * 4 : 0}, 1);
    // Ziffern schwirren herum
    ZIFF.forEach(([x, y, z], i) => {
      const ta = tz + i * .08 - (i >= 8 ? 0 : 0) + (i >= 8 ? Math.max(0, te - tz) : 0);
      if (t < ta) return;
      const dx = Math.sin(t * 2.2 + i) * 14, dy = Math.cos(t * 1.8 + i * 1.3) * 12 - (drown ? 20 * Math.sin(t * 3 + i) : 0);
      s += G(`translate(${f1(x + dx)} ${f1(y + dy)}) scale(${pop(t, ta, .3).toFixed(3)})`, chalkText(z, 0, 0, {size: 64, anchor: 'middle'}));
    });
    return s;
  },
  rouen(t, b) {
    let s = titel(T('titel2'), t, b.start, .5);
    const tn = kw('rouen', 'etienne'), tk = Math.min(kw('rouen', 'koenig'), b.end - .9), ts = Math.min(kw('rouen', 'steuern'), b.end - .8);
    s += fig(ETIENNE, t, 240, .55 * pop(t, b.start + .05, .4), {...(t > ts ? POSE.zeigenSeite : POSE.stehen), expr: t > ts ? 'zwinkern' : 'freundlich'}, 2);
    s += fitText(T('etienne'), 240, 900, 44, 340, {disp: false, anchor: 'middle', p: prog(t, Math.min(tn, b.start + .6), .5)});
    if (t > tk) {
      s += kroneLine(680, 760, prog(t, tk, .5));
      s += fitText(T('koenig'), 680, 830, 44, 380, {disp: false, anchor: 'middle', p: prog(t, tk + .2, .4)});
    }
    if (t > ts) {
      s += at(680, 1150, pop(t, ts, .4), muenzen(Math.min(6, 2 + Math.floor((t - ts) * 6))));
      s += fitText(T('steuern'), 680, 1225, 56, 380, {anchor: 'middle', p: prog(t, ts, .4)});
    }
    return s;
  },
  rechnen(t, b) {
    let s = titel(T('titel3'), t, b.start, .5);
    const tE = Math.min(kw('rechnen', 'endlos'), b.end - 1.6), th = Math.min(kw('rechnen', 'hand'), b.end - .8);
    s += fig(ETIENNE, t, 200, .5 * pop(t, b.start + .05, .4), {...POSE.denken, expr: t > th ? 'verwirrt' : 'denken', schweiss: t > th}, 3);
    // Blatt mit Zahlenkolonnen; ab „endlos“ scrollt es immer weiter
    const px = 470, py = 600, pw = 400, ph = 560;
    s += at(px + pw / 2, py + ph / 2, pop(t, b.start + .1, .35), R(-pw / 2, -ph / 2, pw, ph, 8, K.pergament, 5));
    if (t > b.start + .3) {
      const scroll = t > tE ? (t - tE) * 120 : 0, rowH = 56;
      let rows = '';
      const shown = Math.floor((t - b.start - .3) * 5) + 1;
      for (let i = 0; i < 40; i++) {
        if (i >= shown + Math.floor(scroll / rowH) + 1) break;
        const y = py + 50 + i * rowH - scroll;
        if (y < py + 30 || y > py + ph - 30) continue;
        const a = (i * 7919) % 900 + 100, c = (i * 104729) % 90 + 10;
        rows += num(`${a} + ${c}`, px + 150, y, 40) + num(`${a + c}`, px + 320, y, 40);
        if (i % 4 === 3) rows += LN(`M${px + 250},${f1(y + 26)} L${px + 370},${f1(y + 26)}`, 3);
      }
      s += rows;
    }
    // Feder schreibt
    const fy = py + ph - 70 + Math.sin(t * 9) * 6, fx = px + 280 + Math.sin(t * 5) * 50;
    if (t > th) s += at(fx, fy, pop(t, th, .3), feder(), -10);
    else s += at(fx, fy, pop(t, b.start + .4, .3) * .9, feder(), -10);
    return s;
  },
  idee(t, b) {
    let s = titel(T('titel4'), t, b.start, .5);
    const tb = kw('idee', 'blaise'), ti = Math.min(kw('idee', 'idee'), b.end - 1.6), tm = Math.min(kw('idee', 'maschine'), b.end - .9);
    s += fig(BLAISE, t, 230, .55 * pop(t, b.start + .05, .4), {...(t > tm ? POSE.zeigen : t > ti ? POSE.denken : POSE.stehen), expr: t > tm ? 'lachen' : t > ti ? 'staunen' : 'freundlich'}, 4);
    s += fitText(T('blaise'), 230, 900, 44, 320, {disp: false, anchor: 'middle', p: prog(t, Math.min(tb, b.start + .6), .5)});
    s += figL(ETIENNE, t, 790, .5 * pop(t, b.start + .2, .4), {...POSE.stehen, expr: t > tm ? 'staunen' : 'verwirrt', schweiss: t < tm}, 5);
    if (t > ti) s += at(400, 700, pop(t, ti, .4) * .75, bulb());
    if (t > tm) s += at(640, 730, pop(t, tm, .4) * .45, maschine([0, 0, 7], t * 2), Math.sin(t * 3) * 3);
    return s;
  },
  raeder(t, b) {
    let s = titel(T('titel5'), t, b.start, .5);
    const tr = kw('raeder', 'raeder'), tn = Math.min(kw('raeder', 'neun'), b.end - 1.6), ts = Math.min(kw('raeder', 'schubst'), b.end - 1);
    // Einer dreht 7 → 10 bis „Neun“, dann springt die Zehner-Stelle 0 → 1
    const vE = 7 + 3 * easeInOut(prog(t, b.start + .4, Math.max(.8, tn + .3 - b.start - .4)));
    const tc = b.start + .4 + Math.max(.8, tn + .3 - b.start - .4);
    const vZ = t > tc ? backOut(prog(t, tc, .45)) : 0;
    const X = [222, 492, 762], vals = [0, vZ, vE], Y = 950, r = 125;
    X.forEach((x, i) => {
      const sc = pop(t, b.start + .05 + i * .12, .35);
      s += at(x, Y, sc, zifferRad(r, vals[i]));
      // Sichtfenster mit Zeiger
      s += at(x, 730, sc, R(-44, -40, 88, 80, 8, K.creme, 5) + num(Math.floor(vals[i] + .02) % 10, 0, 2, 64));
      s += at(x, Y - r - 18, sc, P('M-16,-18 L16,-18 L0,8 Z', K.rot, 4));
    });
    if (t > tc) s += stern(X[1] + 70, 690, pop(t, tc, .3), 16);
    if (t > ts) {
      s += chalkLine(`M${X[2] - 20},1110 Q${(X[1] + X[2]) / 2},1170 ${X[1] + 20},1110`, prog(t, ts, .4), 8) + chalkArrow(X[1] + 60, 1130, X[1] + 18, 1106, prog(t, ts + .3, .2));
      s += chalkText(T('plus'), (X[1] + X[2]) / 2, 1230, {size: 64, anchor: 'middle', p: prog(t, ts + .2, .4)});
    }
    return s;
  },
  geld(t, b) {
    let s = titel(T('titel6'), t, b.start, .5);
    const tg = kw('geld', 'geld'), tl = Math.min(kw('geld', 'livre'), b.end - 2.2), to = Math.min(kw('geld', 'sol'), b.end - 1.2);
    s += at(150, 700, pop(t, Math.min(tg, b.start + .3), .35), muenze(58, K.gelb, 'L'), Math.sin(t * 2) * 5);
    if (t > tl) {
      s += at(150, 860, pop(t, tl, .35), muenze(44, K.silber, 'S'), Math.sin(t * 2 + 1) * 5);
      s += fitText(T('livre'), 250, 720, 56, 640, {disp: false, p: prog(t, tl, .6)});
    }
    if (t > to) {
      s += at(150, 990, pop(t, to, .35), muenze(34, K.holz, 'D'), Math.sin(t * 2 + 2) * 5);
      s += fitText(T('sol'), 250, 880, 56, 640, {disp: false, p: prog(t, to, .6)});
    }
    // Blaise kratzt sich am Kopf
    s += fig(BLAISE, t, 640, .42 * pop(t, b.start + .1, .4), {...POSE.denken, expr: t > to ? 'verwirrt' : 'denken', tilt: t > to ? 8 : 0}, 6);
    if (t > to + .3) s += frage(810, 1040, pop(t, to + .3, .3) * .6, 10) + frage(470, 1020, pop(t, to + .5, .3) * .5, -8);
    return s;
  },
  modelle(t, b) {
    let s = titel(T('titel7'), t, b.start, .5);
    const tm = kw('modelle', 'modelle'), tp = Math.min(kw('modelle', 'pascaline'), b.end - 1.5), tf = Math.min(kw('modelle', 'fertig'), b.end - .7);
    // viele Versuchs-Modelle poppen in schneller Folge auf …
    const fade = 1 - prog(t, tp - .2, .3);
    if (fade > 0) {
      let g = '';
      for (let i = 0; i < 50; i++) {
        const ta = b.start + .05 + i * Math.max(.02, (tp - .4 - b.start) / 50);
        if (t < ta) break;
        const x = X0 + 45 + (i % 10) * 86, y = 640 + Math.floor(i / 10) * 100;
        const sc = pop(t, ta, .25) * .14;
        g += at(x, y, sc, maschine([i % 10, (i * 3) % 10, (i * 7) % 10]), ((i * 13) % 9) - 4);
      }
      s += `<g opacity="${fade.toFixed(3)}">${g}</g>`;
      if (t > tm) s += fitText(T('anzahl'), CX, 1170, 64, 700, {anchor: 'middle', p: prog(t, tm, .5)});
    }
    // … dann die fertige Pascaline
    if (t > tp - .1) {
      s += at(CX, 880, pop(t, tp - .1, .45) * .95, maschine([1, 6, 4, 5], t * .8));
      s += chalkText(T('name'), CX, 1120, {size: 88, anchor: 'middle', p: prog(t, tp, .5)});
    }
    if (t > tf) s += chalkCheck(CX + 250, 1060, prog(t, tf, .35)) + stern(CX - 300, 700, pop(t, tf, .3), 18) + stern(CX + 310, 690, pop(t, tf + .12, .3), 14);
    return s;
  },
  koenig(t, b) {
    let s = titel(T('titel8'), t, b.start, .5);
    const tr = Math.min(kw('koenig', 'recht'), b.end - 2.6), tv = Math.min(kw('koenig', 'verkauft'), b.end - 1.6), tw2 = Math.min(kw('koenig', 'wenige'), b.end - .6);
    s += at(320, 800, pop(t, b.start + .05, .4) * 1.5, schriftrolle(1), Math.sin(t * 1.5) * 2);
    s += kroneLine(320, 660, prog(t, b.start + .3, .5));
    s += fitText(T('privileg'), 320, 960, 44, 500, {disp: false, anchor: 'middle', p: prog(t, b.start + .5, .5)});
    if (t > tr) s += at(430, 860, pop(t, tr, .3) * (1 + .4 * (1 - prog(t, tr, .25))), siegel());
    s += figL(BLAISE, t, 760, .5 * pop(t, b.start + .15, .4), {...(t > tw2 ? POSE.stehen : t > tr ? POSE.staunen : POSE.stehen), expr: t > tw2 ? 'verwirrt' : t > tr ? 'lachen' : 'freundlich'}, 7);
    if (t > tv) {
      s += at(250, 1080, pop(t, tv, .3) * .45, maschine([0, 0, 1]), -4) + at(410, 1080, pop(t, tv + .15, .3) * .45, maschine([0, 0, 2]), 4);
      s += fitText(T('wenige'), 330, 1225, 44, 480, {disp: false, anchor: 'middle', p: prog(t, tw2, .5)});
    }
    return s;
  },
  funfact(t, b) {
    let s = titel(T('titel9'), t, b.start, .5);
    const tsp = Math.min(kw('funfact', 'sprache'), b.end - 2.5), te = Math.min(kw('funfact', 'eth'), b.end - 1);
    s += at(360, 840, pop(t, b.start + .05, .4) * 2, tafel(1, ''));
    const hi = LANG === 'de' ? 'Hallo' : 'Hello';
    const code = ['program ' + hi + ';', 'begin', "  writeln('" + hi + "');", 'end.'];
    if (t > tsp - .3) code.forEach((l, i) => s += chalkText(l, 150, 748 + i * 48, {size: 36, disp: false, p: prog(t, tsp - .3 + i * .35, .4)}));
    if (t > tsp) s += fitText(T('sprache'), 360, 1200, 56, 520, {disp: false, anchor: 'middle', p: prog(t, tsp + .2, .5)});
    s += figL(BLAISE, t, 790, .5 * pop(t, b.start + .15, .4), {...(t > tsp ? POSE.zeigenSeite : POSE.stehen), expr: t > te ? 'zwinkern' : 'lachen'}, 8);
    if (t > te) s += fitText(T('eth'), 790, 880, 56, 250, {anchor: 'middle', p: prog(t, te, .5)}) + chalkUnderline(680, 900, 900, prog(t, te + .4, .3));
    return s;
  },
};

// Soundeffekte
function CUES(add) {
  const tz = Math.min(kw('hook', 'zahlen'), B.hook.end - 1.4), te = Math.min(kw('hook', 'ertrinkt'), B.hook.end - .8);
  add(0.0, 'pop', .6); add(0.05, 'chalk'); add(tz, 'sparkle', .4); add(te, 'gasp', .45);
  add(B.rouen.start + .05, 'pop', .45); add(Math.min(kw('rouen', 'koenig'), B.rouen.end - .9), 'chalk', .45); add(Math.min(kw('rouen', 'steuern'), B.rouen.end - .8), 'coin', .55);
  add(B.rechnen.start + .1, 'plop', .4); add(B.rechnen.start + .4, 'chalk', .35); add(Math.min(kw('rechnen', 'hand'), B.rechnen.end - .8), 'hmm', .45);
  add(B.idee.start + .05, 'pop', .45); add(Math.min(kw('idee', 'idee'), B.idee.end - 1.6), 'ding', .5); add(Math.min(kw('idee', 'maschine'), B.idee.end - .9), 'creak', .35);
  const tn = Math.min(kw('raeder', 'neun'), B.raeder.end - 1.6), tc = B.raeder.start + .4 + Math.max(.8, tn + .3 - B.raeder.start - .4);
  add(B.raeder.start + .05, 'pop', .45); add(B.raeder.start + .4, 'zip', .3); add(tc, 'thud', .5); add(Math.min(kw('raeder', 'schubst'), B.raeder.end - 1), 'chalk', .4);
  add(B.geld.start + .3, 'coin', .45); add(Math.min(kw('geld', 'livre'), B.geld.end - 2.2), 'coin', .4); add(Math.min(kw('geld', 'sol'), B.geld.end - 1.2) + .3, 'hmm', .45);
  add(B.modelle.start + .05, 'plop', .35); add(Math.min(kw('modelle', 'pascaline'), B.modelle.end - 1.5) - .1, 'whoosh', .45); add(Math.min(kw('modelle', 'fertig'), B.modelle.end - .7), 'sparkle', .5);
  add(B.koenig.start + .05, 'creak', .3); add(Math.min(kw('koenig', 'recht'), B.koenig.end - 2.6), 'stamp', .55); add(Math.min(kw('koenig', 'wenige'), B.koenig.end - .6), 'boing', .4);
  add(B.funfact.start + .05, 'pop', .45); add(Math.min(kw('funfact', 'sprache'), B.funfact.end - 2.5) - .3, 'chalk', .5); add(Math.min(kw('funfact', 'eth'), B.funfact.end - 1), 'ding', .45);
}
