// Folge: Grigori Perelman lehnt eine Million Dollar ab – Poincaré-Vermutung (1904), Clay-Millennium-Probleme (2000),
// Perelmans Preprints auf arXiv (ab 11. November 2002), Fields-Medaille 2006 abgelehnt, Millennium-Preis (März 2010) im Juli 2010 abgelehnt.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (Frankreich um 1904, Russland/USA um 2000)
const PERELMAN = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, haar: 'lang', haarFarbe: K.haarDunkel, bart: 'voll', bartFarbe: K.haarDunkel};
const POINCARE = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'voll', bartFarbe: K.haarBraun, brille: true};
const HAMILTON = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, haar: 'kurz', haarFarbe: K.haarGrau};
const EXPERTE1 = {kleidung: 'anzug', farbe: K.rot, hose: K.gd, krawatte: K.senf, haar: 'glatze', haarFarbe: K.haarGrau, brille: true};
const EXPERTE2 = {kleidung: 'kleid', farbe: K.blau, haar: 'dutt', haarFarbe: K.haarBraun, brille: true};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));
// gespiegelte Figur (schaut nach links)
const figL = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : G(`translate(${2 * x} 0) scale(-1 1)`, fig(spec, t, x, s, pose, seed, dy));
// Pose: Hand hoch – „Nein, danke“
const STOPP = {rS: 14, rE: 6, lS: -70, lE: -95, lH: 'offen'};

// Titel, der immer in die Breite passt
function titel(txt, t, a, d = .5) {
  const size = Math.min(64, Math.floor(64 * 850 / tw(txt, 64, true)));
  return chalkText(txt, X0, TITLE_Y, {size, p: prog(t, a, d)});
}

// ---------- Requisiten ----------
// Geldsack (Boden-Mitte 0,0), ca. 220 × 250
const geldsack = (s = 1) => G(`scale(${s})`,
  P('M-40,-200 Q-70,-236 -50,-250 Q0,-232 50,-250 Q70,-236 40,-200 Z', K.senf) +
  P('M-40,-200 Q-120,-150 -112,-60 Q-104,0 0,0 Q104,0 112,-60 Q120,-150 40,-200 Z', K.senf) +
  R(-50, -212, 100, 22, 10, K.braun, 4.5) +
  C(0, -92, 50, K.creme, 4.5) + `<text x="0" y="-62" text-anchor="middle" ${FD} font-size="86" fill="#111111">$</text>`);
// Geldschein (Mitte 0,0)
const schein = (s = 1, rot = 0) => G(`scale(${s}) rotate(${rot})`, R(-60, -30, 120, 60, 6, K.gruen, 4) + C(0, 0, 16, K.creme, 3.5) + R(-52, -22, 104, 44, 4, 'none', 3));
// Münze
const muenze = (s = 1) => G(`scale(${s})`, C(0, 0, 26, K.gelb, 4) + C(0, 0, 17, 'none', 3));
// Kugel mit Schattierung (Mitte 0,0, Radius r)
const kugelForm = (r) => C(0, 0, r, K.wasser, 6) + `<path d="M${-r},0 A${r},${r * .3} 0 0 0 ${r},0" fill="none" stroke="#111111" stroke-width="3.5" stroke-dasharray="10 9"/>` +
  E(-r * .38, -r * .42, r * .22, r * .13, '#ffffff', 0, 'fill-opacity=".6" transform="rotate(-30)"');
// Donut (Mitte 0,0), Aussen rx × ry
const donutForm = (rx, ry) => E(0, 0, rx, ry, K.senf, 6) + E(0, -8, rx * .86, ry * .78, K.rot, 0, 'fill-opacity=".85"') +
  E(0, -4, rx * .3, ry * .24, '#111111', 5) + LN(`M${-rx * .5},${-ry * .4} l12,-4 M${rx * .45},${-ry * .5} l10,6 M${-rx * .2},${-ry * .62} l-10,5 M${rx * .6},${-ry * .05} l8,8`, 5);
// Gummiband (Ellipse), schwarz umrandet
const band = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="#111111" stroke-width="18"/>` +
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="none" stroke="${K.orange}" stroke-width="9"/>`;
// Lupe (Ursprung = Griffende in der Hand)
const lupe = (s = 1) => G(`scale(${s})`, `<path d="M0,0 L34,-46" stroke="#111111" stroke-width="22" stroke-linecap="round"/><path d="M0,0 L34,-46" stroke="${K.holz}" stroke-width="12" stroke-linecap="round"/>` + C(58, -80, 38, K.metall, 6) + `<circle cx="58" cy="-80" r="28" fill="${K.wasser}" fill-opacity=".55" stroke="#111111" stroke-width="4"/>`);
// Schreibtisch, Boden-Mitte 0,0 (360 × 200)
const tisch = () => R(-160, -180, 22, 180, 6, K.holz) + R(138, -180, 22, 180, 6, K.holz) + R(-180, -200, 360, 26, 8, K.holz);
// Papierstapel, Boden-Mitte 0,0
function stapel(n) {
  let r = '';
  for (let i = 0; i < n; i++) r += R(-80 + Math.sin(i * 2.3) * 7, -(i + 1) * 13, 160, 13, 3, i % 2 ? K.weiss : K.creme, 3.5);
  return r;
}
// Blatt Papier (Mitte 0,0)
const blatt = (s = 1, rot = 0) => G(`scale(${s}) rotate(${rot})`, R(-34, -44, 68, 88, 4, K.creme, 4) + LN('M-22,-26 L22,-26 M-22,-10 L18,-10 M-22,6 L22,6 M-22,22 L10,22', 3));
// Röhrenmonitor (Fuss-Mitte 0,0), Bildschirm-Mitte bei (0,-150)
const monitor = (on) => P('M-40,0 L40,0 L26,-40 L-26,-40 Z', K.metall, 4.5) + R(-150, -260, 300, 220, 18, K.creme) +
  R(-124, -238, 248, 170, 10, on ? K.tafelgruen : K.gd, 4.5) + C(118, -56, 7, on ? K.gruen : K.gd, 3);
// zerknülltes Papier
const knaeuel = (r = 26) => C(0, 0, r, K.creme, 4) + LN(`M${-r * .6},${-r * .2} L${-r * .1},${r * .3} L${r * .5},${-r * .3} M${-r * .3},${r * .6} L${r * .2},${r * .1}`, 3);
// Medaille (Mitte 0,0)
const medaille = (s = 1) => G(`scale(${s})`, P('M-40,-150 L-14,-50 L14,-50 L40,-150 Z', K.blau, 4) + P('M-40,-150 L-20,-150 L4,-56 L-14,-50 Z', K.rot, 4) + C(0, 0, 60, K.gelb) + C(0, 0, 42, 'none', 4) + P('M0,-22 L7,-7 L22,-6 L10,4 L14,20 L0,11 L-14,20 L-10,4 L-22,-6 L-7,-7 Z', K.senf, 3.5));
// Glitzer-Stern
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 130, anchor: 'middle'}));

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .5, .55)}));
    const tn = kw('hook', 'nein'), tm = Math.min(kw('hook', 'million'), b.end - 1);
    // Geldsack hüpft herein, Scheine fliegen
    const gs = pop(t, Math.min(tn, tm) - .3, .4);
    s += G(`translate(660 ${1180 + idle(t, 3, 4)})`, geldsack(.95 * gs), RIM);
    for (let i = 0; i < 4; i++) {
      const p = prog(t, tm + i * .15, 1.2);
      if (p > 0 && p < 1) s += G(`translate(${660 + (i - 1.5) * 150 * p} ${1020 - 90 * Math.sin(p * Math.PI) + 120 * p * p})`, schein(.7, (i - 1.5) * 25 * p), RIM);
    }
    const no = t > tm + .4;
    if (no) {
      s += chalkCross(660, 1060, 110, prog(t, tm + .4, .4));
      s += G(`translate(660 760) scale(${pop(t, tm + .5, .35).toFixed(3)})`, chalkText(T('nein'), 0, 0, {size: 120, anchor: 'middle'}));
    }
    s += fig(PERELMAN, t, 230, .5 * pop(t, .05, .4), {...(no ? STOPP : POSE.stehen), expr: no ? 'zwinkern' : 'freundlich'}, 1);
    return s;
  },
  raetsel(t, b) {
    let s = titel(T('titel2'), t, b.start);
    const tp = kw('raetsel', 'poincare'), tq = kw('raetsel', 'frage'), tf = Math.min(kw('raetsel', 'formen'), b.end - .7);
    s += chalkText(T('poincare'), X0, 430, {size: 44, disp: false, p: prog(t, tp - .1, .5)});
    // Tafel mit Formen, live gezeichnet
    let inner = '';
    const pd = prog(t, tq - .3, 1.4);
    const wl = (inner_) => `<g fill="none" stroke="${K.weiss}" stroke-width="5" stroke-linecap="round">${inner_}</g>`;
    const k1 = pop(t, tq - .3, .35), k2 = pop(t, tq + .2, .35);
    if (k1 > 0) inner += G(`translate(-58 0) scale(${k1.toFixed(3)})`, wl('<circle cx="0" cy="0" r="36"/><path d="M-36,0 Q0,14 36,0" stroke-width="3.5"/>'));
    if (k2 > 0) inner += G(`translate(56 2) scale(${k2.toFixed(3)})`, wl('<ellipse cx="0" cy="0" rx="46" ry="28"/><path d="M-16,-1 Q0,-10 16,-1" stroke-width="3.5"/><path d="M-19,-4 Q0,11 19,-4" stroke-width="3.5"/>'));
    s += G(`translate(650 790) scale(${(1.7 * pop(t, b.start + .05, .4)).toFixed(3)})`, tafel(1, inner), RIM);
    if (t > tf - .1) {
      s += chalkText(T('formen'), 650, 1160, {size: 56, anchor: 'middle', p: prog(t, tf, .5)});
    }
    s += fig(POINCARE, t, 220, .5 * pop(t, b.start + .1, .4), {...(t > tq - .3 ? POSE.zeigen : POSE.stehen), expr: t > tf ? 'denken' : 'freundlich'}, 2);
    return s;
  },
  gummi(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const tk = kw('gummi', 'kugel'), tp = Math.min(kw('gummi', 'punkt'), b.end - 2.2), td = Math.min(kw('gummi', 'donut'), b.end - .9);
    const kx = 280, ky = 800, dx = 700, dy = 820;
    s += G(`translate(${kx} ${ky}) scale(${pop(t, b.start + .05, .4).toFixed(3)})`, kugelForm(150), RIM);
    // Gummiband schrumpft zum Punkt
    const f = 1 - easeInOut(prog(t, tk + .2, Math.max(.6, tp - tk - .1)));
    if (t > tk - .1) {
      if (f > .04) s += band(kx + 10 * (1 - f), ky - 20 * (1 - f), 138 * f, 46 * f);
      else s += C(kx + 10, ky - 20, 13, K.orange, 5);
    }
    s += chalkText(T('kugel'), kx, 1020, {size: 56, disp: false, anchor: 'middle', p: prog(t, tk - .1, .4)});
    if (t > tp) { s += chalkText(T('punkt'), kx, 1100, {size: 56, anchor: 'middle', p: prog(t, tp, .4)}); s += chalkCheck(kx + tw(T('punkt'), 56, true) / 2 + 24, 1060, prog(t, tp + .3, .3)); }
    // Donut: Band steckt im Loch fest und zappelt
    s += G(`translate(${dx} ${dy}) scale(${pop(t, td - .5, .4).toFixed(3)})`, donutForm(180, 110), RIM);
    if (t > td - .2) {
      const w = t > td ? Math.sin(t * 22) * 6 * Math.max(0, 1 - (t - td) / 1.6) : 0;
      s += band(dx + 118, dy - 2, 34 + w, 82 - w);
      s += chalkText(T('donut'), dx, 1020, {size: 56, disp: false, anchor: 'middle', p: prog(t, td - .2, .4)});
    }
    if (t > td + .1) { s += chalkCross(dx + 160, 1060, 28, prog(t, td + .1, .3)); s += chalkText(T('haengt'), dx, 1100, {size: 44, disp: false, anchor: 'middle', p: prog(t, td + .1, .35)}); }
    return s;
  },
  frage(t, b) {
    let s = titel(T('titel4'), t, b.start);
    const tr = kw('frage', 'raum'), th = kw('frage', 'hundert'), tn = Math.min(kw('frage', 'niemand'), b.end - .9);
    s += chalkText(T('vermutung'), CX, 470, {size: 56, disp: false, anchor: 'middle', p: prog(t, tr - .1, .7)});
    // kleine Kugel mit Fragezeichen
    s += G(`translate(240 ${760 + idle(t, 2.5, 6)}) scale(${pop(t, b.start + .05, .4).toFixed(3)})`, kugelForm(90), RIM);
    s += frage(240, 800 + idle(t, 2.5, 6), .7 * pop(t, tr + .4, .35));
    // Jahreszähler 1904 → 2000
    const yr = Math.round(lerp(1904, 2000, easeInOut(prog(t, th - .4, Math.max(1.2, tn - th + .2)))));
    s += G(`translate(660 760) scale(${pop(t, b.start + .1, .35).toFixed(3)})`, chalkText(String(yr), 0, 0, {size: 110, anchor: 'middle'}));
    // zerknüllte Versuche sammeln sich
    const n = Math.floor(lerp(0, 10, prog(t, th - .5, b.end - th)));
    for (let i = 0; i < n; i++) s += G(`translate(${430 + (i % 5) * 70 + (i > 4 ? 35 : 0)} ${FLOOR - 28 - (i > 4 ? 46 : 0)})`, knaeuel(26), RIM);
    if (t > tn - .1) {
      s += chalkText(T('niemand'), 660, 920, {size: 64, anchor: 'middle', p: prog(t, tn - .1, .5)});
    }
    return s;
  },
  million(t, b) {
    let s = titel(T('titel5'), t, b.start);
    const tc = kw('million', 'clay'), tm = Math.min(kw('million', 'mio'), b.end - 1.2);
    s += chalkText(T('sieben'), X0, 430, {size: 44, disp: false, p: prog(t, b.start + .2, .6)});
    // sieben Schriftrollen, eine davon: Poincaré
    for (let i = 0; i < 7; i++) {
      const x = 130 + i * 112, hi = i === 3 && t > tm;
      s += G(`translate(${x} ${590 + (hi ? -14 + idle(t, 4, 4) : 0)}) scale(${(.42 * pop(t, b.start + .1 + i * .1, .3)).toFixed(3)})`, schriftrolle(1), RIM);
    }
    if (t > tm) s += chalkLine(`M${130 + 3 * 112 + 62},576 A62,52 0 1 0 ${130 + 3 * 112 + 62},577`, prog(t, tm, .5), 7);
    // Geldsack + Münzen
    s += G(`translate(${CX} ${1150 + idle(t, 3, 3)})`, geldsack(1.05 * pop(t, tm - .2, .4)), RIM);
    for (let i = 0; i < 6; i++) {
      const p = prog(t, tm + .1 + i * .12, .9);
      if (p > 0 && p < 1) s += G(`translate(${CX + (i - 2.5) * 70 * p} ${880 - 200 * Math.sin(p * Math.PI)})`, muenze(.9), RIM);
    }
    if (t > tm + .3) s += chalkText(T('preis'), CX, 1230, {size: 44, disp: false, anchor: 'middle', p: prog(t, tm + .3, .5)});
    if (t > tc - .2) s += stern(820, 780, pop(t, tc - .2, .3)) + stern(170, 820, pop(t, tc, .3));
    return s;
  },
  internet(t, b) {
    let s = titel(T('titel6'), t, b.start);
    const tg = kw('internet', 'perelman'), ti = Math.min(kw('internet', 'internet'), b.end - 1.2);
    s += chalkText(T('perelman'), X0, 430, {size: 44, disp: false, p: prog(t, tg - .1, .5)});
    const on = t > ti - .3;
    s += G(`translate(660 ${FLOOR}) scale(${pop(t, b.start + .05, .4).toFixed(3)})`, tisch() + G('translate(0 -200)', monitor(on)), RIM);
    if (on) s += chalkText('arXiv', 660, FLOOR - 200 - 135, {size: 56, anchor: 'middle', p: prog(t, ti - .2, .5)});
    // drei Arbeiten fliegen in den Bildschirm
    for (let i = 0; i < 3; i++) {
      const p = prog(t, ti - .4 + i * .35, .6);
      if (p > 0 && p < 1) s += G(`translate(${lerp(320, 660, easeInOut(p))} ${lerp(980, FLOOR - 350, easeInOut(p)) - 120 * Math.sin(p * Math.PI)})`, blatt(lerp(1, .3, p), 360 * p), RIM);
    }
    if (t > ti + .3) {
      s += chalkText(T('online'), 660, 640, {size: 56, disp: false, anchor: 'middle', p: prog(t, ti + .3, .4)});
      s += stern(470, 760, pop(t, ti + .4, .3)) + stern(860, 740, pop(t, ti + .5, .3));
    }
    s += fig(PERELMAN, t, 230, .5 * pop(t, b.start + .1, .4), {...(on ? POSE.geben : POSE.denken), lProp: !on ? '' : (t < ti - .3 + .1 ? blatt(.8) : ''), expr: t > ti + .3 ? 'lachen' : 'denken'}, 3);
    return s;
  },
  pruefung(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const te = kw('pruefung', 'experten'), ts = Math.min(kw('pruefung', 'stimmt'), b.end - 1);
    s += chalkText(T('jahre'), X0, 430, {size: 44, disp: false, p: prog(t, b.start + .2, .5)});
    const n = Math.floor(lerp(4, 18, prog(t, b.start + .05, .8)));
    s += G(`translate(${CX} ${FLOOR})`, tisch() + G('translate(0 -200)', stapel(n)), RIM);
    const ok = t > ts;
    s += fig(EXPERTE1, t, 180, .46 * pop(t, te - .2, .4), {...(ok ? POSE.staunen : POSE.geben), lProp: ok ? '' : lupe(.8), expr: ok ? 'lachen' : 'denken', tilt: ok ? 0 : idle(t, 3, 4)}, 4);
    s += figL(EXPERTE2, t, 810, .46 * pop(t, te, .4), {...(ok ? POSE.staunen : POSE.geben), lProp: ok ? '' : lupe(.8), expr: ok ? 'lachen' : 'denken', tilt: ok ? 0 : idle(t + 1, 3, 4)}, 5);
    if (ok) {
      s += chalkCheck(CX + 110, 700, prog(t, ts, .35), 1.6);
      s += chalkText(T('stimmt'), CX, 590, {size: 88, anchor: 'middle', p: prog(t, ts + .2, .5)});
      s += stern(200, 760, pop(t, ts + .3, .3)) + stern(800, 740, pop(t, ts + .4, .3));
    }
    return s;
  },
  fields(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const tf = kw('fields', 'fields'), ta = Math.min(kw('fields', 'ab'), b.end - 1);
    const back = easeInOut(prog(t, ta + .1, .7));
    const mx = lerp(660, 760, back), ms = .95 * pop(t, tf - .3, .4) * (1 - .3 * back);
    s += G(`translate(${mx} ${760 + idle(t, 3, 4)}) rotate(${12 * back}) scale(${ms.toFixed(3)})`, medaille(1), RIM);
    s += chalkText(T('fields'), 660, 900, {size: 56, disp: false, anchor: 'middle', p: prog(t, tf - .1, .5)});
    if (t > ta) {
      s += chalkCross(mx, 760, 70, prog(t, ta + .3, .4));
      s += chalkText(T('ab'), 250, 920, {size: 56, disp: false, anchor: 'middle', p: prog(t, ta, .5)});
    }
    s += fig(PERELMAN, t, 250, .5 * pop(t, b.start + .05, .4), {...(t > ta ? STOPP : POSE.stehen), expr: t > ta ? 'zwinkern' : t > tf ? 'staunen' : 'freundlich'}, 6);
    return s;
  },
  nein(t, b) {
    let s = titel(T('titel9'), t, b.start, .4);
    const tm = kw('nein', 'mio2'), tw2 = kw('nein', 'nein2'), tu = kw('nein', 'unfair'), th = Math.min(kw('nein', 'hamilton'), b.end - 2);
    // Geldsack: kommt, wird abgelehnt, verschwindet
    const out = prog(t, th - .5, .4);
    const gsS = .8 * pop(t, tm - .2, .4) * (1 - out);
    if (gsS > 0) s += G(`translate(${CX} ${1150 + idle(t, 3, 3)})`, geldsack(gsS), RIM);
    if (t > tw2 && out < 1) {
      s += G(`translate(${CX} 520) scale(${pop(t, tw2, .35).toFixed(3)})`, chalkText(T('nein'), 0, 0, {size: 120, anchor: 'middle'}));
      s += chalkCross(CX, 1040, 100 * (1 - out), prog(t, tw2 + .1, .35));
    }
    if (t > tu - .1) s += chalkText(T('unfair'), 170, 880, {size: 56, disp: false, anchor: 'middle', p: prog(t, tu - .1, .5)});
    // Waage: Perelman = Hamilton
    if (t > th - .2) {
      const sc = pop(t, th - .2, .4);
      const ang = 10 * Math.sin((t - th) * 5) * Math.max(0, 1 - (t - th) / 2);
      s += G(`translate(${CX} ${FLOOR}) scale(${sc.toFixed(3)}) translate(${-CX} ${-FLOOR})`, balance(CX, FLOOR, 940, 140, ang, G('translate(0 -10)', stapel(4)), G('translate(0 -10)', stapel(4))));
      s += chalkText(T('hamilton'), X1, 880, {size: 44, disp: false, anchor: 'end', p: prog(t, th, .5)});
      s += chalkText(T('beitrag'), CX, 640, {size: 56, disp: false, anchor: 'middle', p: prog(t, th + .9, .6)});
      s += chalkText('=', CX, 800, {size: 88, anchor: 'middle', p: prog(t, th + 1.2, .3)});
    }
    s += fig(HAMILTON, t, 830, .42 * pop(t, th - .3, .4), {...POSE.stehen, expr: t > th + .9 ? 'staunen' : 'freundlich'}, 7);
    s += fig(PERELMAN, t, 160, .44 * pop(t, b.start + .05, .4), {...(t > th ? POSE.zeigenSeite : t > tw2 ? STOPP : POSE.stehen), expr: t > tu ? 'denken' : 'freundlich'}, 8);
    return s;
  },
  pointe(t, b) {
    let s = titel(T('fun'), t, b.start, .4);
    const te = kw('pointe', 'erste'), tw_ = Math.min(kw('pointe', 'will'), b.end - 1.8);
    s += chalkText(T('erste'), CX, 470, {size: 56, disp: false, anchor: 'middle', p: prog(t, te - .1, .7)});
    // Geldsack mit Medaille „1“
    s += G(`translate(640 ${1150 + idle(t, 3, 3)})`, geldsack(.95 * pop(t, b.start + .05, .4)), RIM);
    if (t > te) {
      s += G(`translate(560 ${720 + idle(t, 4, 4)}) scale(${(.55 * pop(t, te, .35)).toFixed(3)})`, medaille(1), RIM);
      s += stern(760, 700, pop(t, te + .2, .3)) + stern(460, 860, pop(t, te + .3, .3));
    }
    if (t > tw_) s += chalkText(T('will'), CX, 600, {size: 56, disp: false, anchor: 'middle', p: prog(t, tw_, .6)});
    // Perelman geht lieber davon
    const walk = prog(t, tw_ + .2, 1.2);
    const px = lerp(260, 90, easeInOut(walk));
    const step = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * 10 : 0;
    s += fig(PERELMAN, t, px, .42 * pop(t, b.start + .1, .4), {...(t > tw_ ? STOPP : POSE.stehen), expr: t > tw_ ? 'zwinkern' : 'freundlich'}, 9, -60 - step);
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  const tm = Math.min(kw('hook', 'million'), B.hook.end - 1);
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(tm - .2, 'coin', .6); add(tm + .4, 'buzz', .4);
  add(B.raetsel.start, 'chalk'); add(kw('raetsel', 'frage') - .3, 'chalk', .7); add(Math.min(kw('raetsel', 'formen'), B.raetsel.end - .7) - .1, 'hmm', .5);
  add(B.gummi.start, 'pop', .5); add(kw('gummi', 'kugel') + .2, 'zip', .4); add(Math.min(kw('gummi', 'punkt'), B.gummi.end - 2.2), 'ding', .5); add(Math.min(kw('gummi', 'donut'), B.gummi.end - .9), 'boing', .5);
  add(B.frage.start, 'chalk'); add(kw('frage', 'hundert') - .4, 'trickle', .3); add(Math.min(kw('frage', 'niemand'), B.frage.end - .9) + .3, 'buzz', .4);
  add(B.million.start, 'chalk'); add(Math.min(kw('million', 'mio'), B.million.end - 1.2) - .2, 'coin', .7); add(Math.min(kw('million', 'mio'), B.million.end - 1.2) + .3, 'sparkle', .4);
  add(B.internet.start, 'chalk'); add(Math.min(kw('internet', 'internet'), B.internet.end - 1.2) - .4, 'whoosh', .5); add(Math.min(kw('internet', 'internet'), B.internet.end - 1.2) + .7, 'chime', .4);
  add(B.pruefung.start, 'chalk'); add(kw('pruefung', 'experten') - .2, 'pop', .5); add(Math.min(kw('pruefung', 'stimmt'), B.pruefung.end - 1), 'stamp', .6);
  add(B.fields.start, 'chalk'); add(kw('fields', 'fields') - .3, 'sparkle', .5); add(Math.min(kw('fields', 'ab'), B.fields.end - 1) + .3, 'chalk', .6);
  add(kw('nein', 'mio2') - .2, 'coin', .6); add(kw('nein', 'nein2'), 'thud', .5); add(Math.min(kw('nein', 'hamilton'), B.nein.end - 2) - .2, 'creak', .4);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'erste'), 'ding', .5); add(Math.min(kw('pointe', 'will'), B.pointe.end - 1.8) + .2, 'whoosh', .4);
}
