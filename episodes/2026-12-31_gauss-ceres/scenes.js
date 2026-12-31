// Folge: Gauss findet die verlorene Ceres wieder.
// Piazzi entdeckt Ceres am 1.1.1801 in Palermo · beobachtet bis 11.2.1801 (~6 Wochen) · dann nahe der Sonne verloren
// Gauss (24) berechnet die Bahn aus drei Beobachtungen · Dezember 1801: Zach und Olbers finden Ceres nahe der Vorhersage · 2006 Zwergplanet.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen, keine Porträts.
const PIAZZI = {kleidung: 'gewand', farbe: K.gd, guertel: K.schwarz, haar: 'glatze', haarFarbe: K.haarGrau};
const GAUSS = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.weiss, haar: 'kurz', haarFarbe: K.haarBraun};
const ZACH = {kleidung: 'anzug', farbe: K.gruen, hose: K.braun, krawatte: K.weiss, haar: 'kurz', haarFarbe: K.haarGrau};
const OLBERS = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.creme, haar: 'kurz', haarFarbe: K.haarDunkel, brille: true};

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
// Kreide-Kreis um einen Punkt
const kreis = (x, y, r, p) => chalkLine(`M${x - r},${y} A${r},${r} 0 1 1 ${x + r},${y} A${r},${r} 0 1 1 ${x - r},${y}`, p, 7);

// Sternenhimmel: kleine Sterne, die nacheinander erscheinen und funkeln
const SKY = [[520, 640], [610, 900], [790, 600], [880, 820], [690, 980], [560, 780], [860, 960], [420, 620], [760, 760]];
function himmel(t, a, list = SKY, s0 = .75) {
  let s = '';
  list.forEach((p, i) => s += stern(p[0], p[1], s0 * pop(t, a + i * .05, .35) * (1 + .08 * Math.sin(t * 3 + i * 1.7)), 14));
  return s;
}

// ---------- Requisiten ----------
// Ceres: kleine graue Kugel mit Kratern, Mitte 0,0
const ceresBall = (r = 18) => C(0, 0, r, K.metall, 4) + C(-r * .35, -r * .2, r * .22, K.gh, 3) + C(r * .3, r * .3, r * .16, K.gh, 3);
// Lichtpunkt mit kleinen Strahlen
function licht(t) {
  let s = '';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; s += `<path d="M${f1(26 * Math.cos(a))},${f1(26 * Math.sin(a))} L${f1(40 * Math.cos(a))},${f1(40 * Math.sin(a))}" stroke="${K.creme}" stroke-width="6" stroke-linecap="round"/>`; }
  return s + C(0, 0, 16, K.creme, 4);
}
// Fernrohr auf Dreibein, Boden-Mitte 0,0; ang = Neigung des Rohrs (Grad, negativ = nach oben rechts)
function fernrohr(ang = -35) {
  const bein = (x2) => P(`M-6,-150 L6,-150 L${x2 + 7},0 L${x2 - 7},0 Z`, K.holz, 4);
  let s = bein(-70) + bein(70) + bein(0);
  const rohr = R(-110, -24, 250, 48, 12, K.senf) + R(140, -32, 26, 64, 6, K.metall) + R(-140, -14, 34, 28, 5, K.gd) + R(-40, -30, 24, 60, 4, K.braun, 4);
  s += G(`translate(0 -160) rotate(${ang})`, rohr) + C(0, -160, 14, K.metall, 4);
  return s;
}
// Sonne, Mitte 0,0
function sonne(rot = 0) {
  let s = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + rot; s += `<path d="M${f1(84 * Math.cos(a))},${f1(84 * Math.sin(a))} L${f1(118 * Math.cos(a))},${f1(118 * Math.sin(a))}" stroke="#111111" stroke-width="20" stroke-linecap="round"/><path d="M${f1(84 * Math.cos(a))},${f1(84 * Math.sin(a))} L${f1(118 * Math.cos(a))},${f1(118 * Math.sin(a))}" stroke="${K.orange}" stroke-width="10" stroke-linecap="round"/>`; }
  return s + C(0, 0, 70, K.gelb);
}
// Pluto: helle Kugel mit Herz, Mitte 0,0
const plutoBall = (r = 60) => C(0, 0, r, K.creme, 5) + P(`M${f1(r * .05)},${f1(r * .55)} Q${f1(-r * .6)},${f1(r * .1)} ${f1(-r * .3)},${f1(-r * .25)} Q${f1(-r * .05)},${f1(-r * .4)} ${f1(r * .05)},${f1(-r * .1)} Q${f1(r * .15)},${f1(-r * .4)} ${f1(r * .4)},${f1(-r * .2)} Q${f1(r * .6)},${f1(r * .15)} ${f1(r * .05)},${f1(r * .55)} Z`, K.weiss, 3.5) + C(-r * .55, -r * .45, r * .12, K.pergament, 3);

// Bahn für "rechnen" und "fund": Ellipse um die Sonne
const OB = {cx: 440, cy: 820, rx: 280, ry: 190};
const onOrbit = deg => [OB.cx + OB.rx * Math.cos(deg * Math.PI / 180), OB.cy + OB.ry * Math.sin(deg * Math.PI / 180)];
const orbitPath = `M${OB.cx - OB.rx},${OB.cy} A${OB.rx},${OB.ry} 0 1 1 ${OB.cx + OB.rx},${OB.cy} A${OB.rx},${OB.ry} 0 1 1 ${OB.cx - OB.rx},${OB.cy}`;

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tn = Math.min(kw('hook', 'niemand'), b.end - 1.2);
    s += himmel(t, .05, [[150, 620], [300, 720], [520, 640], [790, 600], [880, 820], [640, 880], [230, 900], [420, 800]]);
    // Lichtpunkt blinkt – und verschwindet beim Stichwort
    const fade = 1 - prog(t, tn, .6);
    if (fade > 0) s += `<g opacity="${fade.toFixed(3)}">` + at(700, 730, pop(t, .25, .4) * (1 + .12 * Math.sin(t * 6)), licht(t)) + '</g>';
    if (t > tn + .4) s += kreis(700, 730, 60, prog(t, tn + .4, .4)) + frage(700, 770, pop(t, tn + .7, .35) * .8, 8);
    s += at(CX - 120, FLOOR, 1.05 * pop(t, .1, .45), fernrohr(-30 + 6 * Math.sin(t * 1.3)));
    return s;
  },
  neujahr(t, b) {
    let s = titel(T('ort'), t, b.start, .6);
    const tl = Math.min(kw('neujahr', 'lichtpunkt'), b.end - 1.4);
    s += himmel(t, b.start + .05);
    s += fig(PIAZZI, t, 190, .55 * pop(t, b.start + .1, .4), {...(t > tl ? POSE.zeigen : POSE.stehen), expr: t > tl ? 'staunen' : 'freundlich'}, 1);
    s += chalkText(T('piazzi'), 190, 920, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, b.start + .6, .5)});
    s += at(450, FLOOR, .8 * pop(t, b.start + .25, .4), fernrohr(-38));
    if (t > tl) {
      s += at(700, 720, pop(t, tl, .4) * (1 + .1 * Math.sin(t * 6)), licht(t));
      s += kreis(700, 720, 62, prog(t, tl + .3, .5));
      s += chalkText(T('neu'), 790, 670, {size: 44, disp: false, p: prog(t, tl + .6, .4)});
    }
    return s;
  },
  ceres(t, b) {
    let s = '';
    const tc = kw('ceres', 'ceres'), tw6 = Math.min(kw('ceres', 'wochen'), b.end - 1.6);
    s += himmel(t, b.start + .05, [[520, 600], [900, 830], [700, 1000], [420, 760], [820, 960]]);
    s += fig(PIAZZI, t, 170, .5 * pop(t, b.start + .05, .4), {...POSE.geben, expr: t > tc ? 'lachen' : 'denken', lProp: schriftrolle(.5)}, 2);
    if (t > tc - .1) s += chalkText(T('titel3'), X0, TITLE_Y, {size: 88, p: prog(t, tc - .1, .5)}) + chalkUnderline(X0, X0 + 250, TITLE_Y + 24, prog(t, tc + .4, .3));
    // Ceres wandert langsam über den Himmel – Kreidepunkte markieren die Spur
    const P0 = [380, 940], P1 = [840, 650];
    const q = easeInOut(prog(t, tw6 - .3, 1.6));
    const N = 7;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1); if (u > q + .001) break;
      s += C(f1(lerp(P0[0], P1[0], u)), f1(lerp(P0[1], P1[1], u) - Math.sin(u * Math.PI) * 60), 6, K.weiss, 0);
    }
    const cx = lerp(P0[0], P1[0], q), cy = lerp(P0[1], P1[1], q) - Math.sin(q * Math.PI) * 60;
    s += at(cx, cy, pop(t, b.start + .2, .4) * 1.4, ceresBall());
    if (t > tw6) {
      s += chalkText(T('wochen'), 640, 1110, {size: 64, anchor: 'middle', p: prog(t, tw6, .5)});
      s += fitText(T('daten'), 640, 1170, 34, 520, {disp: false, anchor: 'middle', color: K.gh, p: prog(t, tw6 + .4, .5)});
    }
    return s;
  },
  weg(t, b) {
    let s = titel(T('titel4'), t, b.start, .5);
    const ts = kw('weg', 'sonne'), tg = Math.min(kw('weg', 'weg'), b.end - .7);
    // Sonne kommt von rechts, Ceres rutscht in ihren Glanz
    const qs = easeOut(prog(t, b.start, Math.max(.6, ts - b.start)));
    const sx = lerp(1040, 770, qs);
    s += at(sx, 760, (.6 + .35 * qs) * pop(t, b.start + .05, .4), sonne(t * .4));
    if (t > ts) s += chalkText(T('sonne'), sx, 940, {size: 44, disp: false, anchor: 'middle', p: prog(t, ts, .4)});
    const qc = easeInOut(prog(t, b.start + .2, Math.max(.8, tg - b.start - .3)));
    const fade = 1 - prog(t, tg - .4, .4);
    if (fade > 0) s += `<g opacity="${fade.toFixed(3)}">` + at(lerp(420, 690, qc), 760, 1.4 * pop(t, b.start + .1, .4), ceresBall()) + '</g>';
    s += fig(PIAZZI, t, 180, .5 * pop(t, b.start + .1, .4), {...(t > tg ? POSE.staunen : POSE.stehen), expr: t > tg ? 'staunen' : 'verwirrt'}, 3);
    if (t > tg) s += at(600, 1130, pop(t, tg, .4), chalkText(T('weg'), 0, 40, {size: 120, anchor: 'middle'}), -5);
    return s;
  },
  suche(t, b) {
    let s = titel(T('titel5'), t, b.start, .5);
    const tw2 = Math.min(kw('suche', 'wo'), b.end - 1.4);
    s += himmel(t, b.start + .1, [[560, 620], [880, 640], [700, 900], [460, 820], [820, 1000]]);
    // Fernrohr schwenkt suchend hin und her
    const swing = -40 + 18 * Math.sin((t - b.start) * 2.4);
    s += at(460, FLOOR, .8 * pop(t, b.start + .1, .4), fernrohr(swing));
    s += fig(ZACH, t, 210, .52 * pop(t, b.start + .05, .4), {...(t > tw2 ? POSE.staunen : POSE.denken), expr: t > tw2 ? 'verwirrt' : 'denken', tilt: t > tw2 ? Math.sin(t * 6) * 6 : 0}, 4);
    if (t > tw2) {
      s += at(700, 760, pop(t, tw2, .4), chalkText(T('wo'), 0, 40, {size: 120, anchor: 'middle'}), 4);
      s += frage(560, 700, pop(t, tw2 + .25, .3) * .6, -14) + frage(860, 860, pop(t, tw2 + .4, .3) * .6, 12) + frage(620, 960, pop(t, tw2 + .55, .3) * .55, -6);
    }
    return s;
  },
  gauss(t, b) {
    let s = '';
    const tj = Math.min(kw('gauss', 'jahre'), b.end - 2), tg = Math.min(kw('gauss', 'gauss'), b.end - 1.2);
    s += fig(GAUSS, t, CX, .7 * pop(t, b.start + .05, .45), {...(t > tg ? POSE.zeigen : POSE.denken), expr: t > tg ? 'lachen' : 'denken'}, 5);
    s += himmel(t, b.start + .1, [[140, 620], [880, 600], [180, 900], [860, 940]], .6);
    if (t > tj) s += chalkText(T('alter'), CX, 680, {size: 64, anchor: 'middle', p: prog(t, tj, .5)}) + chalkUnderline(CX - 190, CX + 190, 704, prog(t, tj + .5, .3));
    if (t > tg) {
      s += titel(T('titel6'), t, tg, .7);
      s += at(CX + 210, 820, .8 * pop(t, tg + .3, .4), bulb());
    }
    return s;
  },
  rechnen(t, b) {
    let s = titel(T('titel7'), t, b.start, .5);
    const td = kw('rechnen', 'drei'), tb = Math.min(kw('rechnen', 'bahn'), b.end - 2.4), tj = Math.min(kw('rechnen', 'jetzt'), b.end - 1);
    s += at(OB.cx, OB.cy, .4 * pop(t, b.start + .05, .4), sonne(t * .3));
    // drei Beobachtungen
    [148, 166, 184].forEach((deg, i) => {
      const [x, y] = onOrbit(deg);
      s += at(x, y, pop(t, td + i * .2, .3), C(0, 0, 13, K.weiss, 4));
      s += chalkText(String(i + 1), x - 34, y + 12, {size: 44, disp: false, anchor: 'end', p: prog(t, td + i * .2 + .1, .2)});
    });
    if (t > td + .5) s += chalkText(T('beob'), OB.cx, 1110, {size: 44, disp: false, anchor: 'middle', p: prog(t, td + .5, .5)});
    if (t > tb) {
      s += chalkLine(orbitPath, prog(t, tb, 1.3), 6);
      s += fitText(T('bahn'), OB.cx, 600, 44, 300, {disp: false, anchor: 'middle', p: prog(t, tb + .3, .4)});
    }
    if (t > tj) {
      const [x, y] = onOrbit(-50);
      s += chalkCross(x, y, 22, prog(t, tj, .4));
      s += chalkText(T('jetzt'), x + 30, y - 40, {size: 44, disp: false, p: prog(t, tj + .3, .4)});
    }
    s += figL(GAUSS, t, 820, .48 * pop(t, b.start + .1, .4), {...(t > tj ? POSE.zeigen : POSE.denken), expr: t > tj ? 'zwinkern' : 'denken'}, 6);
    return s;
  },
  fund(t, b) {
    let s = titel(T('titel8'), t, b.start, .5);
    const td = Math.min(kw('fund', 'da'), b.end - 2.4), tg = Math.min(kw('fund', 'genau'), b.end - 1.4);
    const X = [640, 690];
    s += himmel(t, b.start + .1, [[500, 610], [880, 640], [520, 780], [840, 820]], .6);
    s += chalkCross(X[0], X[1], 20, prog(t, b.start + .2, .4));
    s += chalkText(T('vorher'), X[0] - 50, X[1] + 12, {size: 34, disp: false, anchor: 'end', color: K.gh, p: prog(t, b.start + .5, .4)});
    s += at(330, FLOOR, .7 * pop(t, b.start + .1, .4), fernrohr(-34));
    s += fig(ZACH, t, 150, .5 * pop(t, b.start + .05, .4), {...(t > td ? POSE.staunen : POSE.stehen), expr: t > td ? 'staunen' : 'denken'}, 7);
    s += figL(OLBERS, t, 810, .5 * pop(t, b.start + .2, .4), {...(t > tg ? POSE.zeigen : POSE.stehen), expr: t > tg ? 'lachen' : 'freundlich'}, 8);
    s += chalkText(T('zach'), 150, 960, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, b.start + .5, .4)});
    s += chalkText(T('olbers'), 810, 960, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, b.start + .6, .4)});
    if (t > td) {
      s += at(X[0] + 40, X[1] - 30, 1.3 * pop(t, td, .4), ceresBall());
      s += kreis(X[0] + 24, X[1] - 18, 66, prog(t, td + .2, .5));
      s += fitText(T('gefunden'), 560, 900, 88, 420, {anchor: 'middle', p: prog(t, td + .4, .5)});
    }
    if (t > tg) {
      s += chalkCheck(X[0] + 110, X[1] + 30, prog(t, tg, .4), .8);
      s += stern(460, 560, pop(t, tg + .3, .3)) + stern(880, 740, pop(t, tg + .45, .3));
    }
    return s;
  },
  funfact(t, b) {
    let s = titel(T('titel9'), t, b.start, .5);
    const tp = kw('funfact', 'planet'), tz = Math.min(kw('funfact', 'zwerg'), b.end - 2.2), tpl = Math.min(kw('funfact', 'pluto'), b.end - 1.2);
    s += at(270, 960, pop(t, b.start + .05, .45) * 4, ceresBall(), Math.sin(t) * 4);
    s += chalkText(T('ceresL'), 270, 1130, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .3, .4)});
    if (t > tp - .3) s += chalkText(T('p1'), X0, 620, {size: 64, p: prog(t, tp - .3, .5)});
    if (t > tz) {
      s += chalkLine(`M${X0},600 L${X0 + 360},600`, prog(t, tz, .3), 8);
      s += fitText(T('p2'), X0, 720, 64, 820, {p: prog(t, tz + .2, .6)}) + chalkUnderline(X0, X0 + 600, 744, prog(t, tz + .8, .3));
    }
    if (t > tpl) {
      s += at(700, 960, pop(t, tpl, .4) * 1.2, plutoBall(), -Math.sin(t) * 4);
      s += chalkText(T('plutoL'), 700, 1130, {size: 44, disp: false, anchor: 'middle', p: prog(t, tpl + .2, .4)});
    }
    return s;
  },
};

// Soundeffekte
function CUES(add) {
  const hn = Math.min(kw('hook', 'niemand'), B.hook.end - 1.2);
  add(0.0, 'pop', .6); add(0.05, 'chalk'); add(.25, 'sparkle', .4); add(hn, 'zip', .45); add(hn + .7, 'hmm', .45);
  add(B.neujahr.start + .05, 'chalk', .5); add(Math.min(kw('neujahr', 'lichtpunkt'), B.neujahr.end - 1.4), 'sparkle', .55); add(Math.min(kw('neujahr', 'lichtpunkt'), B.neujahr.end - 1.4) + .6, 'gasp', .35);
  add(kw('ceres', 'ceres') - .1, 'chalk', .55); add(Math.min(kw('ceres', 'wochen'), B.ceres.end - 1.6) - .3, 'whoosh', .35); add(Math.min(kw('ceres', 'wochen'), B.ceres.end - 1.6), 'chalk', .45);
  add(B.weg.start + .05, 'whoosh', .4); add(Math.min(kw('weg', 'weg'), B.weg.end - .7) - .4, 'zip', .45); add(Math.min(kw('weg', 'weg'), B.weg.end - .7), 'thud', .5);
  add(B.suche.start + .1, 'creak', .4); add(Math.min(kw('suche', 'wo'), B.suche.end - 1.4), 'hmm', .5); add(Math.min(kw('suche', 'wo'), B.suche.end - 1.4) + .3, 'boing', .35);
  add(B.gauss.start + .05, 'pop', .5); add(Math.min(kw('gauss', 'jahre'), B.gauss.end - 2), 'chalk', .5); add(Math.min(kw('gauss', 'gauss'), B.gauss.end - 1.2) + .3, 'ding', .55);
  add(kw('rechnen', 'drei'), 'plop', .45); add(Math.min(kw('rechnen', 'bahn'), B.rechnen.end - 2.4), 'chalk', .55); add(Math.min(kw('rechnen', 'jetzt'), B.rechnen.end - 1), 'stamp', .45);
  add(B.fund.start + .1, 'pop', .45); add(Math.min(kw('fund', 'da'), B.fund.end - 2.4), 'sparkle', .6); add(Math.min(kw('fund', 'genau'), B.fund.end - 1.4), 'ding', .5);
  add(B.funfact.start + .05, 'pop', .45); add(Math.min(kw('funfact', 'zwerg'), B.funfact.end - 2.2), 'chalk', .5); add(Math.min(kw('funfact', 'pluto'), B.funfact.end - 1.2), 'boing', .45);
}
