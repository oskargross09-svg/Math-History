// Folge: Die Gregorianische Kalenderreform 1582 – zehn Tage verschwinden.
// Julianisch 365,25 Tage · Sonnenjahr ~11 Min. kürzer (1 Tag / 128 J.) · Frühlingsanfang 10 Tage verrutscht (Ostern)
// Lilius + Clavius · Gregor XIII.: Do 4. → Fr 15. Oktober 1582 · ÷400-Regel · ~1 Tag / 3000 J. · Schiers & Grüsch erst 1812.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen, keine Porträts.
const CAESAR = {kleidung: 'toga', farbe: K.creme, schaerpe: K.rot, haar: 'kurz', haarFarbe: K.haarBraun, kopf: 'lorbeer'};
const LILIUS = {kleidung: 'gewand', farbe: K.braun, guertel: K.senf, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};
const CLAVIUS = {kleidung: 'gewand', farbe: K.gd, guertel: K.schwarz, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'voll', bartFarbe: K.haarBraun};
const PAPST = {kleidung: 'gewand', farbe: K.weiss, guertel: K.creme, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'voll', bartFarbe: K.haarGrau};
const BAUER = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, haar: 'kurz', haarFarbe: K.haarGrau, bart: 'kurz', bartFarbe: K.haarGrau};
// rote Kappe mit weissem Pelzrand (Figuren-Koordinaten)
const KAPPE = P('M110,122 Q112,58 200,52 Q288,58 290,122 Q200,100 110,122 Z', K.rot) + P('M104,124 Q200,98 296,124 L298,140 Q200,114 102,140 Z', '#ffffff', 4);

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
const ausruf = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('!', 0, 0, {size: 110, anchor: 'middle'}));
function stern5(r = 22) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? ' L' : 'M') + f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)); }
  return P(d + ' Z', K.gelb, 4);
}
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, stern5(20), RIM);

// ---------- Requisiten ----------
// Abreisskalender-Blatt, Mitte 0,0 (240 × 280): Kopf mit Monat/Wochentag, grosse Zahl
function blatt(kopf, num, col = K.rot) {
  return R(-120, -140, 240, 280, 14, K.creme) + R(-120, -140, 240, 72, 14, col) + R(-120, -90, 240, 22, 0, col, 0) + LN('M-120,-68 L120,-68', 5) +
    C(-62, -140, 11, K.metall, 4) + C(62, -140, 11, K.metall, 4) +
    chalkText(kopf, 0, -90, {size: 34, disp: false, anchor: 'middle'}) +
    chalkText(String(num), 0, 74, {size: 130, anchor: 'middle', color: K.gd});
}
// Sonne, Mitte 0,0
function sonne(rot = 0) {
  let s = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + rot; s += `<path d="M${f1(84 * Math.cos(a))},${f1(84 * Math.sin(a))} L${f1(118 * Math.cos(a))},${f1(118 * Math.sin(a))}" stroke="#111111" stroke-width="20" stroke-linecap="round"/><path d="M${f1(84 * Math.cos(a))},${f1(84 * Math.sin(a))} L${f1(118 * Math.cos(a))},${f1(118 * Math.sin(a))}" stroke="${K.orange}" stroke-width="10" stroke-linecap="round"/>`; }
  return s + C(0, 0, 70, K.gelb) + '<circle cx="-24" cy="-10" r="8" fill="#111111"/><circle cx="24" cy="-10" r="8" fill="#111111"/>' + LN('M-24,22 Q0,40 24,22', 5);
}
// Frühlingsblume, Boden 0,0
function blume() {
  let s = LN('M0,0 Q-6,-50 0,-100', 9) + `<path d="M0,0 Q-6,-50 0,-100" fill="none" stroke="${K.gruen}" stroke-width="4"/>` + P('M0,-40 Q-34,-62 -44,-40 Q-20,-30 0,-40 Z', K.gruen, 4);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; s += C(f1(28 * Math.cos(a)), f1(-120 + 28 * Math.sin(a)), 20, K.gelb, 4.5); }
  return s + C(0, -120, 18, K.orange, 4.5);
}
// Osterei, Mitte 0,0
const ei = () => E(0, 0, 46, 60, K.wasser) + LN('M-44,-6 L-28,-18 L-12,-6 L4,-18 L20,-6 L36,-18 L44,-10', 4.5) + C(-14, 24, 8, K.gelb, 3.5) + C(16, 28, 8, K.rot, 3.5);
// Haus und Kirche, Boden-Mitte 0,0
const haus = (col = K.creme) => R(-62, -92, 124, 92, 6, col) + P('M-80,-86 L0,-150 L80,-86 Z', K.braun) + R(-38, -70, 30, 30, 4, K.wasser, 4) + R(8, -52, 32, 52, 4, K.holz, 4);
const kirche = () => R(-46, -100, 92, 100, 6, K.creme) + R(-24, -220, 48, 130, 4, K.weiss) + P('M-30,-218 L0,-300 L30,-218 Z', K.gd) + C(0, -180, 13, K.gelb, 4) + R(-14, -48, 28, 48, 10, K.holz, 4);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tz = Math.min(kw('hook', 'zehn'), b.end - 1.8), tw2 = Math.min(kw('hook', 'weg'), b.end - .8);
    // Abreisskalender: ab "zehn Tage" fliegen die Blätter 5–14 davon
    const dauer = 1.5, n = t > tz ? Math.min(10, Math.floor(10 * prog(t, tz, dauer)) ) : 0;
    const num = 5 + n;
    s += at(CX, 930, 1.45 * pop(t, .05, .45), blatt(T('okt'), num));
    for (let i = 0; i < 10; i++) {
      const ta = tz + i * dauer / 10;
      if (t < ta) continue;
      const q = easeOut(prog(t, ta, .7));
      if (q >= 1) continue;
      const side = i % 2 ? 1 : -1;
      s += `<g opacity="${(1 - q).toFixed(3)}">` + at(CX + side * q * 520, 930 - q * 380 + q * q * 120, 1.45 * (1 - q * .5), blatt(T('okt'), 5 + i), side * q * 60) + '</g>';
    }
    if (t > tw2) s += frage(190, 1200 + idle(t, 2, 6), pop(t, tw2, .3) * .8, -12) + frage(800, 1180 + idle(t + 1, 2, 6), pop(t, tw2 + .15, .3) * .8, 12);
    return s;
  },
  julian(t, b) {
    let s = titel(T('titel2'), t, b.start, .5);
    const tj = Math.min(kw('julian', 'jahr'), b.end - 2.6), ts = Math.min(kw('julian', 'schalt'), b.end - 1.2);
    s += fig(CAESAR, t, 210, .55 * pop(t, b.start + .05, .4), {...(t > tj ? POSE.zeigen : POSE.stehen), expr: t > ts ? 'lachen' : 'freundlich'}, 1);
    if (t > tj) s += fitText(T('jahr'), 640, 640, 88, 520, {anchor: 'middle', p: prog(t, tj, .6)}) + chalkUnderline(420, 860, 668, prog(t, tj + .5, .3));
    if (t > ts - .2) {
      s += fitText(T('schalt'), 640, 780, 44, 520, {disp: false, anchor: 'middle', p: prog(t, ts - .2, .5)});
      s += at(640, 1030, .85 * pop(t, ts, .4), blatt(T('feb'), 29, K.blau), -4);
      if (t > ts + .4) s += stern(800, 920, pop(t, ts + .4, .3)) + stern(480, 1150, pop(t, ts + .55, .3));
    }
    return s;
  },
  fehler(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const tso = kw('fehler', 'sonne'), tm = Math.min(kw('fehler', 'minuten'), b.end - 3), tj = Math.min(kw('fehler', 'j128'), b.end - 1.4);
    s += at(790, 560, .9 * pop(t, b.start + .05, .4), sonne(t * .3));
    s += fitText(T('kal'), X0, 660, 52, 600, {disp: false, p: prog(t, b.start + .15, .6)});
    if (t > tso) s += fitText(T('sonne'), X0, 740, 52, 600, {disp: false, p: prog(t, tso, .6)});
    if (t > tm) s += fitText(T('minuten'), X0, 840, 64, 600, {p: prog(t, tm, .5)}) + chalkUnderline(X0, X0 + 560, 864, prog(t, tm + .5, .3));
    if (t > tj) s += fitText(T('j128'), X0, 1060, 88, 620, {p: prog(t, tj, .6)});
    s += figL(CAESAR, t, 810, .42 * pop(t, b.start + .2, .4), {...(t > tj ? POSE.staunen : POSE.denken), expr: t > tj ? 'staunen' : t > tm ? 'verwirrt' : 'denken'}, 2);
    return s;
  },
  drift(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const tf = kw('drift', 'fruehling'), tv = Math.min(kw('drift', 'verrutscht'), b.end - 2.6), to = Math.min(kw('drift', 'ostern'), b.end - 1.4);
    // Zeitstrahl 11.–21. März
    const xd = d => 190 + (d - 11) * 62;
    s += chalkLine(`M${xd(10)},1000 L${xd(22)},1000`, prog(t, b.start + .05, .5), 9);
    for (let d = 11; d <= 21; d++) s += chalkLine(`M${xd(d)},984 L${xd(d)},1016`, prog(t, b.start + .2 + (d - 11) * .04, .2), 6);
    s += chalkText(T('m21'), xd(21), 1070, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .5, .4)});
    if (t > tv + .9) s += chalkText(T('m11'), xd(11), 1070, {size: 44, disp: false, anchor: 'middle', p: prog(t, tv + .9, .4)});
    // Blume rutscht vom 21. auf den 11.
    const q = easeInOut(prog(t, tv, 1.1));
    const bx = lerp(xd(21), xd(11), q);
    s += at(bx, 990, .9 * pop(t, tf - .2, .4), blume(), Math.sin(q * Math.PI) * -14);
    if (t > tf) s += fitText(T('fruehling'), clamp(bx, 250, 700), 780, 56, 420, {anchor: 'middle', p: prog(t, tf, .5)});
    if (t > tv + .2 && q < 1) s += chalkArrow(xd(21) - 10, 900, bx + 50, 900, 1, 7);
    if (t > to) {
      s += at(CX, 1180, pop(t, to, .35), ei(), Math.sin(t * 7) * 8);
      s += frage(CX + 100, 1220, pop(t, to + .2, .3) * .6, 10) + chalkText(T('ostern'), CX - 70, 1205, {size: 44, disp: false, anchor: 'end', p: prog(t, to + .1, .4)});
    }
    return s;
  },
  team(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const tl = kw('team', 'lilius'), tc = Math.min(kw('team', 'clavius'), b.end - 2.2), tr = Math.min(kw('team', 'rechnete'), b.end - 1.2);
    s += fig(LILIUS, t, 230, .55 * pop(t, tl - .25, .4), {...POSE.geben, expr: 'freundlich', lProp: schriftrolle(.5)}, 3);
    if (t > tl) {
      s += fitText(T('lilius'), 230, 830, 44, 320, {disp: false, anchor: 'middle', p: prog(t, tl, .5)});
      s += chalkText(T('arzt'), 230, 880, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tl + .4, .3)});
      s += at(230, 690, .7 * pop(t, tl + .4, .35), bulb());
    }
    s += figL(CLAVIUS, t, 760, .55 * pop(t, tc - .25, .4), {...(t > tr ? POSE.zeigen : POSE.geben), expr: t > tr ? 'lachen' : 'denken', lProp: t > tr ? '' : zirkel(.6)}, 4);
    if (t > tc) {
      s += fitText(T('clavius'), 760, 830, 44, 320, {disp: false, anchor: 'middle', p: prog(t, tc, .5)});
      s += chalkText(T('mathe'), 760, 880, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tc + .4, .3)});
    }
    if (t > tr) s += fitText(T('formel'), 620, 560, 72, 480, {anchor: 'middle', p: prog(t, tr, .6)}) + chalkUnderline(420, 820, 586, prog(t, tr + .5, .3));
    return s;
  },
  sprung(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const tp = kw('sprung', 'papst'), tv = Math.min(kw('sprung', 'vier'), b.end - 2.6), tf = Math.min(kw('sprung', 'fuenfzehn'), b.end - 1.4);
    s += fig(PAPST, t, 175, .5 * pop(t, Math.max(b.start + .05, tp - .2), .4), {...(t > tv ? POSE.zeigenSeite : POSE.geben), expr: t > tf ? 'zwinkern' : 'freundlich', above: KAPPE, lProp: t > tv ? '' : schriftrolle(.45)}, 5);
    s += chalkText(T('papst'), 175, 950, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, b.start + .4, .4)});
    s += at(470, 820, .85 * pop(t, tv - .1, .4), blatt(T('do'), 4));
    if (t > tf - .3) s += chalkArrow(590, 820, 660, 820, prog(t, tf - .3, .3), 8);
    s += at(790, 820, .85 * pop(t, tf, .4), blatt(T('fr'), 15));
    // die 10 fehlenden Tage, werden durchgestrichen
    if (t > tv + .3) {
      for (let d = 5; d <= 14; d++) {
        const x = 330 + (d - 5) * 62, ta = tv + .3 + (d - 5) * .06;
        s += chalkText(String(d), x, 1060, {size: 42, anchor: 'middle', p: prog(t, ta, .2)});
        if (t > tf + .2) s += chalkLine(`M${x - 24},1032 L${x + 24},1056`, prog(t, tf + .2 + (d - 5) * .07, .15), 7);
      }
    }
    if (t > tf + .35) s += fitText(T('weg'), 620, 1180, 64, 480, {anchor: 'middle', p: prog(t, tf + .35, .3)});
    return s;
  },
  regel(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const tt = Math.min(kw('regel', 'teilbar'), b.end - 3), t2 = Math.min(kw('regel', 'j2000'), b.end - 1.8), t1 = Math.min(kw('regel', 'j1900'), b.end - .9);
    s += fitText(T('regel1'), X0, 600, 64, 600, {p: prog(t, b.start + .1, .5)});
    if (t > tt - .8) s += fitText(T('regel2'), X0, 690, 52, 820, {disp: false, p: prog(t, tt - .8, .8)});
    if (t > tt + .1) s += chalkUnderline(X0, X0 + 640, 716, prog(t, tt + .1, .3));
    if (t > t2) s += chalkText(T('j2000'), 220, 900, {size: 110, anchor: 'middle', p: prog(t, t2, .4)}) + chalkCheck(370, 880, prog(t, t2 + .3, .3), 1.3);
    if (t > t1) s += chalkText(T('j1900'), 220, 1100, {size: 110, anchor: 'middle', p: prog(t, t1, .4)}) + chalkCross(420, 1062, 34, prog(t, t1 + .3, .3));
    s += figL(CLAVIUS, t, 790, .5 * pop(t, b.start + .05, .4), {...(t > t2 ? POSE.zeigen : POSE.stehen), expr: t > t1 ? 'zwinkern' : 'freundlich'}, 6);
    return s;
  },
  genau(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const tg = Math.min(kw('genau', 'tag'), b.end - 2.4), tt = Math.min(kw('genau', 'tausend'), b.end - 1.4);
    s += fig(CLAVIUS, t, 220, .5 * pop(t, b.start + .05, .4), {...(t > tt ? POSE.staunen : POSE.zeigen), expr: t > tt ? 'lachen' : 'freundlich'}, 7);
    s += figL(PAPST, t, 780, .5 * pop(t, b.start + .2, .4), {...POSE.stehen, expr: t > tt + .3 ? 'lachen' : 'freundlich', above: KAPPE}, 8);
    if (t > tg) s += chalkText(T('genau1'), CX, 640, {size: 120, anchor: 'middle', p: prog(t, tg, .5)});
    if (t > tt - .3) s += fitText(T('genau2'), CX, 760, 64, 640, {anchor: 'middle', p: prog(t, tt - .3, .6)}) + chalkUnderline(CX - 280, CX + 280, 786, prog(t, tt + .3, .3));
    if (t > tt + .5) s += stern(140, 560, pop(t, tt + .5, .3)) + stern(850, 600, pop(t, tt + .65, .3)) + stern(CX, 880, pop(t, tt + .8, .3));
    return s;
  },
  schiers(t, b) {
    let s = titel(T('titel9'), t, b.start, .4);
    const ts = kw('schiers', 'schiers'), tj = Math.min(kw('schiers', 'j1812'), b.end - 3), tl = Math.min(kw('schiers', 'letzte'), b.end - 1.4);
    // Berge (Prättigau) als Kreidelinie
    s += chalkLine('M360,1000 L470,830 L540,900 L640,740 L730,880 L800,800 L900,960', prog(t, b.start + .05, .9), 9);
    s += chalkLine('M610,790 L640,740 L672,792', prog(t, b.start + .7, .3), 7);
    s += at(560, 1150, pop(t, b.start + .3, .35), haus(K.creme));
    s += at(700, 1150, pop(t, b.start + .45, .35), haus(K.senf));
    s += at(850, 1150, pop(t, b.start + .6, .35), kirche(), 0);
    if (t > ts) s += fitText(T('dorf'), 650, 560, 64, 520, {anchor: 'middle', p: prog(t, ts, .6)});
    // Bündner hält stur am alten Blatt fest, bis 1812
    const shake = t < tj ? Math.sin(t * 10) * 8 : 0;
    s += fig(BAUER, t, 220, .5 * pop(t, b.start + .1, .4), {...POSE.geben, tilt: shake, expr: t > tl ? 'lachen' : t > tj ? 'zwinkern' : 'verwirrt', lProp: G('scale(.32)', blatt(T('okt'), t > tj + .3 ? 15 : 4))}, 9, -46);
    if (t > tj) s += at(650, 680, pop(t, tj, .4), chalkText(T('j1812'), 0, 40, {size: 120, anchor: 'middle'}), -4);
    if (t > tl) s += stern(380, 640, pop(t, tl, .3)) + stern(900, 650, pop(t, tl + .15, .3));
    return s;
  },
};

// Soundeffekte
function CUES(add) {
  const hz = Math.min(kw('hook', 'zehn'), B.hook.end - 1.8);
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(hz, 'zip', .5); add(hz + .7, 'whoosh', .4); add(Math.min(kw('hook', 'weg'), B.hook.end - .8), 'hmm', .45);
  add(B.julian.start + .05, 'chalk', .5); add(Math.min(kw('julian', 'jahr'), B.julian.end - 2.6), 'chalk', .55); add(Math.min(kw('julian', 'schalt'), B.julian.end - 1.2), 'pop', .55);
  add(B.fehler.start + .05, 'sparkle', .35); add(Math.min(kw('fehler', 'minuten'), B.fehler.end - 3), 'chalk', .5); add(Math.min(kw('fehler', 'j128'), B.fehler.end - 1.4), 'buzz', .4);
  add(B.drift.start + .05, 'chalk', .45); add(Math.min(kw('drift', 'verrutscht'), B.drift.end - 2.6), 'whoosh', .45); add(Math.min(kw('drift', 'ostern'), B.drift.end - 1.4), 'boing', .45);
  add(kw('team', 'lilius') - .25, 'pop', .5); add(kw('team', 'lilius') + .4, 'ding', .45); add(Math.min(kw('team', 'rechnete'), B.team.end - 1.2), 'chalk', .55);
  add(Math.min(kw('sprung', 'vier'), B.sprung.end - 2.6) - .1, 'pop', .5); add(Math.min(kw('sprung', 'fuenfzehn'), B.sprung.end - 1.4), 'stamp', .55); add(Math.min(kw('sprung', 'fuenfzehn'), B.sprung.end - 1.4) + .7, 'gasp', .4);
  add(B.regel.start + .1, 'chalk', .5); add(Math.min(kw('regel', 'j2000'), B.regel.end - 1.8) + .3, 'ding', .5); add(Math.min(kw('regel', 'j1900'), B.regel.end - .9) + .3, 'buzz', .4);
  add(Math.min(kw('genau', 'tag'), B.genau.end - 2.4), 'chalk', .5); add(Math.min(kw('genau', 'tausend'), B.genau.end - 1.4) + .5, 'sparkle', .5);
  add(B.schiers.start + .3, 'plop', .4); add(Math.min(kw('schiers', 'j1812'), B.schiers.end - 3), 'thud', .45); add(Math.min(kw('schiers', 'letzte'), B.schiers.end - 1.4), 'chime', .45);
}
