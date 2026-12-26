// Folge: Das Ziegenproblem (Monty-Hall-Problem). Drei Türen, ein Auto, zwei Ziegen; du wählst Tür 1, der Moderator
// (weiss, wo das Auto ist) öffnet Tür 3 mit Ziege und bietet den Wechsel an. Marilyn vos Savant, „Ask Marilyn“, Parade,
// 9. September 1990: Wechseln gewinnt mit 2/3. Rund 10 000 Briefe, fast 1000 von Promovierten, meist „falsch, 50:50“.
// Paul Erdős glaubte es erst nach einer Computer-Simulation (Vázsonyi).
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (20. Jh.). Kandidat und Moderator sind erfunden, keine echten Personen.
const KANDIDAT = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, haar: 'locken', haarFarbe: K.haarBraun};
const MODERATOR = {kleidung: 'anzug', farbe: K.rot, krawatte: K.gelb, hose: K.gd, haar: 'kurz', haarFarbe: K.haarDunkel};
const MARILYN = {kleidung: 'kleid', farbe: K.blau, haar: 'lang', haarFarbe: K.haarBraun};
const ERDOS = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, haar: 'glatze', haarFarbe: K.haarGrau, brille: true};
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
const at = (x, y, s, inner, rot = 0) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`, inner, RIM);
const f1 = v => v.toFixed(1);

// ---------- Requisiten ----------
// Ziege (schaut nach rechts), Füsse bei 0,0 – Breite ≈ 180, Höhe ≈ 206
const ziege = () =>
  R(-48, -54, 14, 54, 6, K.gh, 4) + R(-24, -54, 14, 54, 6, K.gh, 4) + R(16, -54, 14, 54, 6, K.gh, 4) + R(38, -54, 14, 54, 6, K.gh, 4) +
  E(-64, -98, 10, 15, K.weiss, 4) + E(0, -82, 66, 38, K.weiss) +
  P('M40,-106 Q46,-148 70,-160 L94,-130 Q82,-104 58,-90 Z', K.weiss) +
  P('M70,-174 Q56,-206 26,-206 Q50,-194 58,-168 Z', K.gh, 4) +
  E(82, -150, 26, 30, K.weiss) + E(56, -160, 18, 8, K.gh, 4) + C(88, -156, 5, '#111111', 0) +
  P('M86,-122 L96,-94 L76,-114 Z', K.gh, 3.5) + C(104, -140, 3, '#111111', 0);
// Auto (fährt nach rechts), Räder bei 0,0 – Breite ≈ 246, Höhe ≈ 146
const auto = () =>
  P('M-120,-30 L-120,-70 Q-118,-86 -96,-90 L-60,-92 L-30,-136 Q-22,-146 -8,-146 L52,-146 Q66,-146 74,-136 L100,-92 L112,-90 Q124,-86 124,-70 L124,-30 Z', K.rot) +
  P('M-44,-94 L-20,-130 L18,-130 L18,-94 Z', K.wasser, 4) + P('M30,-94 L30,-130 L60,-130 L84,-94 Z', K.wasser, 4) +
  C(-70, -28, 26, '#111111', 5) + C(-70, -28, 10, K.metall, 3.5) + C(74, -28, 26, '#111111', 5) + C(74, -28, 10, K.metall, 3.5) +
  R(108, -74, 14, 12, 3, K.gelb, 3) + R(-122, -74, 10, 12, 3, K.weiss, 3);
// Tür mit Nummer, Boden-Mitte 0,0 (200 × 312). o = 0 zu … 1 offen; inner = Inhalt (Boden-Mitte 0,0)
function tuer(nr, o = 0, inner = '') {
  let s = R(-100, -312, 200, 312, 6, K.braun) + R(-88, -300, 176, 300, 4, '#111111', 4);
  if (o > 0) s += inner;
  if (o < 1) {
    const sx = 1 - .84 * easeInOut(o);
    const leaf = R(-88, -300, 176, 300, 4, K.holz, 4.5) + R(-64, -276, 128, 96, 4, K.holz, 3.5) + R(-64, -150, 128, 124, 4, K.holz, 3.5) +
      C(62, -150, 9, K.gelb, 3.5) + C(0, -222, 40, K.gd, 4) + chalkText(String(nr), 0, -200, {size: 64, anchor: 'middle'});
    s += G(`translate(-88 0) scale(${sx.toFixed(3)} 1) translate(88 0)`, leaf);
  }
  return s;
}
const zInner = (t, k = 0) => G(`translate(0 ${f1(-8 - Math.abs(Math.sin(t * 5 + k)) * 6)}) scale(.82)`, ziege());
const aInner = () => G('translate(0 -10) scale(.66)', auto());
// Briefumschlag, Mitte 0,0
const umschlag = () => R(-90, -58, 180, 116, 6, K.creme) + LN('M-90,-58 L0,10 L90,-58', 4) + C(0, 10, 14, K.rot, 4);
// Zeitschrift (Mitte 0,0, 300 × 380) mit Spaltenzeilen, p = Anteil der Zeilen
function zeitschrift(p = 1) {
  let s = R(-150, -190, 300, 380, 8, K.creme) + R(-150, -190, 300, 74, 8, K.rot) + R(-124, -96, 96, 110, 4, K.wasser, 3.5);
  const rows = [[-10, -80, 130], [-10, -48, 130], [-10, -16, 110], [-124, 40, 250], [-124, 72, 250], [-124, 104, 220], [-124, 136, 240], [-124, 168, 160]];
  rows.forEach(([x, y, w], i) => { const q = clamp(p * rows.length - i); if (q > 0) s += `<path d="M${x},${y} L${f1(x + w * q)},${y}" stroke="${K.gh}" stroke-width="8" stroke-linecap="round"/>`; });
  return s;
}
// Computer-Bildschirm, Boden-Mitte 0,0 (340 × 290); w, b = Balkenhöhe 0..1 für „wechseln“ / „bleiben“
function monitor(w = 0, b = 0) {
  let s = R(-80, -14, 160, 14, 5, K.metall, 4) + R(-22, -52, 44, 40, 4, K.metall, 4) + R(-170, -290, 340, 240, 16, K.gd) + R(-150, -270, 300, 200, 6, K.tafelgruen, 4);
  const base = -112, H = 130;
  if (w > 0) s += R(-112, f1(base - H * w), 80, f1(H * w), 4, K.gruen, 4);
  if (b > 0) s += R(32, f1(base - H * b), 80, f1(H * b), 4, K.rot, 4);
  return s + LN('M-130,-110 L130,-110', 4);
}
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
// Stern (5 Zacken), Mitte 0,0
function stern5(r = 22) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? ' L' : 'M') + f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)); }
  return P(d + ' Z', K.gelb, 4);
}
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, stern5(20), RIM);

// Türen-Reihe 1–3 bei xs, Boden by, Skalierung sc; o = [offen1, offen2, offen3], inner = [..], a = Startzeit fürs Erscheinen
function reihe(t, xs, by, sc, o, inner, a, wob = [0, 0, 0]) {
  return xs.map((x, i) => at(x, by, sc * pop(t, a + i * .12, .35), tuer(i + 1, o[i], inner[i]), wob[i])).join('');
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tz = kw('hook', 'raetsel'), td = Math.min(kw('hook', 'dr'), b.end - .9);
    const o3 = prog(t, tz, .5);
    s += reihe(t, [250, 492, 734], 1120, .7, [0, 0, o3], ['', '', zInner(t)], .05, [0, 0, 0]);
    s += frage(250, 830 + idle(t, 2, 6), pop(t, .3, .3) * .7, -8) + frage(492, 830 + idle(t + 1, 2, 6), pop(t, .42, .3) * .7, 8);
    if (t > td) {
      s += fitText(T('dr'), CX, 1240, 88, 600, {anchor: 'middle', p: prog(t, td, .4)});
      s += chalkCross(860, 1206, 36, prog(t, td + .3, .3));
    }
    return s;
  },
  spiel(t, b) {
    let s = titel(T('titel2'), t, b.start, .4);
    const tt = Math.min(kw('spiel', 'tueren'), b.end - 2.4), ta = Math.min(kw('spiel', 'auto'), b.end - 1.6), tz = Math.min(kw('spiel', 'ziegen'), b.end - .8);
    s += reihe(t, [230, 492, 754], 1240, .85, [0, 0, 0], ['', '', ''], Math.max(b.start + .1, tt - .2));
    // oben: was hinter den Türen steckt
    s += at(300, 760 + idle(t, 2, 3), .85 * pop(t, ta - .1, .4), auto());
    s += chalkText(T('auto1'), 300, 860, {size: 56, disp: false, anchor: 'middle', p: prog(t, ta, .4)});
    s += at(630, 760, .62 * pop(t, tz - .1, .4), G(`translate(0 ${f1(-Math.abs(Math.sin(t * 5)) * 8)})`, ziege()));
    s += at(800, 760, .62 * pop(t, tz + .1, .4), G(`translate(0 ${f1(-Math.abs(Math.sin(t * 5 + 1.4)) * 8)})`, ziege()));
    s += chalkText(T('ziege2'), 715, 860, {size: 56, disp: false, anchor: 'middle', p: prog(t, tz + .1, .4)});
    return s;
  },
  wahl(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const te = kw('wahl', 'eins'), tm = kw('wahl', 'mod'), tw0 = kw('wahl', 'weiss'), td = Math.min(kw('wahl', 'drei'), b.end - 1.2), tz = Math.min(kw('wahl', 'z'), b.end - .6);
    s += reihe(t, [310, 492, 674], 920, .75, [0, 0, prog(t, td, .5)], ['', '', zInner(t)], b.start + .05);
    s += chalkArrow(310, 470, 310, 560, prog(t, te - .1, .4));
    if (t > te) s += chalkUnderline(235, 385, 950, prog(t, te + .1, .35));
    // Gedankenblase des Moderators: er weiss, wo das Auto steht
    if (t > tw0) s += at(800, 610 + idle(t, 2, 4), pop(t, tw0, .35), C(0, 0, 72, K.weiss, 5) + G('translate(0 40) scale(.46)', auto())) +
      at(760, 700, pop(t, tw0 + .1, .3), C(0, 0, 14, K.weiss, 4)) + at(740, 740, pop(t, tw0 + .15, .3), C(0, 0, 8, K.weiss, 4));
    if (t > tz) s += stern(560, 690, pop(t, tz, .3)) + stern(750, 860, pop(t, tz + .15, .3));
    s += fig(KANDIDAT, t, 165, .48 * pop(t, b.start + .05, .4), {...(t > tz ? POSE.staunen : t > te && t < tm ? POSE.zeigen : POSE.stehen), expr: t > tz ? 'staunen' : 'freundlich'}, 1);
    s += figL(MODERATOR, t, 820, .48 * pop(t, tm - .2, .4), {...(t > td - .2 ? POSE.zeigen : POSE.stehen), expr: t > tw0 ? 'zwinkern' : 'freundlich'}, 2);
    return s;
  },
  frage(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const tz = Math.min(kw('frage', 'zwei'), b.end - 1.2), tw0 = Math.min(kw('frage', 'wechseln'), b.end - .6);
    const wob2 = t > tz ? Math.sin(t * 12) * 4 * (1 - prog(t, tz + .6, .3)) : 0;
    s += reihe(t, [310, 492, 674], 920, .75, [0, 0, 1], ['', '', zInner(t)], b.start - 1, [0, wob2, 0]);
    s += chalkUnderline(235, 385, 950, 1);
    s += chalkText(T('bleiben'), 310, 1010, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .1, .4)});
    if (t > tz) s += chalkText(T('wechseln'), 492, 1010, {size: 44, disp: false, anchor: 'middle', p: prog(t, tz, .4)});
    if (t > tw0 - .3) s += chalkLine('M310,640 Q401,520 492,630', prog(t, tw0 - .3, .5), 8) + chalkArrow(470, 600, 494, 636, prog(t, tw0 + .15, .2), 8);
    s += frage(165, 920 + idle(t, 2, 5), pop(t, b.start + .1, .35) * .8, -10);
    s += fig(KANDIDAT, t, 165, .48, {...POSE.denken, expr: 'denken'}, 3);
    s += figL(MODERATOR, t, 820, .48, {...(t > tz ? POSE.zeigen : POSE.stehen), expr: 'zwinkern'}, 4);
    return s;
  },
  marilyn(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const tm = kw('marilyn', 'marilyn'), tk = kw('marilyn', 'kolumne'), ta = kw('marilyn', 'antwort'), t23 = Math.min(kw('marilyn', 'zweidrei'), b.end - 1.2);
    s += chalkText(T('marilyn'), X0, 450, {size: 44, disp: false, p: prog(t, tm - .1, .5)});
    s += fitText(T('kolumne'), X0, 496, 34, 856, {disp: false, color: K.gh, p: prog(t, tk - .1, .6)});
    s += at(640, 880 + idle(t, 2, 3), .68 * pop(t, tk - .2, .4), zeitschrift(prog(t, tk, 1.2)), 4);
    if (t > ta - .1) s += chalkText(T('antwort'), 640, 680, {size: 88, anchor: 'middle', p: prog(t, ta - .1, .4)});
    if (t > t23) {
      s += fitText(T('zweidrei'), 640, 1190, 120, 520, {anchor: 'middle', p: prog(t, t23, .4)});
      s += chalkCheck(860, 1040, prog(t, t23 + .5, .3));
    }
    s += fig(MARILYN, t, 200, .55 * pop(t, b.start + .05, .4), {...(t > ta - .1 ? POSE.zeigen : POSE.stehen), expr: t > t23 ? 'lachen' : 'freundlich'}, 5);
    return s;
  },
  briefe(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const tb = kw('briefe', 'brief'), tp = kw('briefe', 'phd'), tf = Math.min(kw('briefe', 'falsch'), b.end - 1.6), t5 = Math.min(kw('briefe', 'fifty'), b.end - .8);
    // Briefe regnen und türmen sich rechts auf
    for (let i = 0; i < 20; i++) {
      const a = tb - .2 + i * .22;
      if (t < a) break;
      const col = i % 4, row = Math.floor(i / 4);
      const px = 560 + col * 100 + (row % 2) * 40, py = 1220 - row * 62, rot = ((i * 37) % 21) - 10;
      const q = easeOut(prog(t, a, .45));
      s += at(lerp(px + 60, px, q), lerp(560, py, q), .62, umschlag(), rot * q + (1 - q) * 30);
    }
    s += chalkText(T('phd'), X0, 460, {size: 44, disp: false, p: prog(t, tp - .2, .6)});
    if (t > tf) s += chalkText(T('falsch'), X0, 640, {size: 120, p: prog(t, tf, .35)}) + chalkUnderline(X0, X0 + Math.min(440, tw(T('falsch'), 120, true)), 668, prog(t, tf + .3, .3));
    if (t > t5) s += chalkText(T('fifty'), X0, 820, {size: 88, p: prog(t, t5, .4)});
    s += fig(MARILYN, t, 210, .5 * pop(t, b.start + .05, .4), {...(t > tf ? POSE.halten : POSE.staunen), expr: t > tf ? 'zwinkern' : 'staunen'}, 6);
    return s;
  },
  warum(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const tr = kw('warum', 'recht'), te = kw('warum', 'erste'), td = kw('warum', 'drittel'), ts = Math.min(kw('warum', 'sonst'), b.end - 2), ta = Math.min(kw('warum', 'andere'), b.end - .8);
    const o3 = prog(t, ts, .5), o2 = prog(t, ta, .5);
    s += reihe(t, [230, 430, 630], 960, .75, [0, o2, o3], ['', aInner(), zInner(t)], b.start + .05);
    if (t > tr) s += chalkCheck(560, 450, prog(t, tr, .35));
    s += chalkText(T('erste'), 230, 1010, {size: 34, disp: false, anchor: 'middle', p: prog(t, te - .1, .4)});
        s += chalkText(T('eins'), 230, 1120, {size: 88, anchor: 'middle', p: prog(t, td - .1, .4)});
    // Klammer über Tür 2 + 3 mit „2/3“ – wandert nach dem Öffnen von Tür 3 zu Tür 2
    const bp = prog(t, td + .4, .5), fade = 1 - prog(t, ts + .3, .3);
    if (bp > 0 && fade > 0) s += G('', chalkLine('M355,716 Q355,690 380,690 L505,690 Q530,690 530,666 Q530,690 555,690 L680,690 Q705,690 705,716', bp, 7), `opacity="${fade.toFixed(2)}"`);
    if (t > td + .5) {
      const q = easeInOut(prog(t, ts + .3, .7));
      s += chalkText(T('zwei'), lerp(530, 430, q), lerp(640, 1120, q), {size: 88, anchor: 'middle', p: prog(t, td + .5, .4)});
    }
    if (t > ta + .4) s += chalkCheck(545, 1090, prog(t, ta + .4, .3)) + stern(360, 660, pop(t, ta + .4, .3)) + stern(500, 700, pop(t, ta + .55, .3));
    s += figL(MARILYN, t, 820, .5 * pop(t, b.start + .05, .4), {...(t > ts ? POSE.zeigen : POSE.stehen), expr: t > ta ? 'lachen' : 'freundlich'}, 7);
    return s;
  },
  pointe(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const te = kw('pointe', 'erdos'), tg = kw('pointe', 'glaubte'), tsim = Math.min(kw('pointe', 'sim'), b.end - 2);
    s += chalkText(T('erdos'), X0, 460, {size: 56, disp: false, p: prog(t, te - .1, .5)});
    const g = easeOut(prog(t, tsim, 1.4));
    s += at(380, 1190, 1.15 * pop(t, b.start + .1, .4), monitor(g * 2 / 3, g / 3));
    if (t > tsim) {
      s += chalkText(T('w'), 380 - 82, 1102, {size: 34, disp: false, anchor: 'middle', p: prog(t, tsim + .2, .4)});
      s += chalkText(T('b'), 380 + 83, 1102, {size: 34, disp: false, anchor: 'middle', p: prog(t, tsim + .2, .4)});
      s += chalkText(T('zwei'), 380 - 82, 1061 - 149.5 * g * 2 / 3 - 16, {size: 44, disp: false, anchor: 'middle', p: prog(t, tsim + 1, .4)});
      s += chalkText(T('eins'), 380 + 83, 1061 - 149.5 * g / 3 - 16, {size: 44, disp: false, anchor: 'middle', p: prog(t, tsim + 1, .4)});
      s += fitText(T('sim'), 380, 820, 44, 480, {disp: false, anchor: 'middle', p: prog(t, tsim - .1, .5)});
    }
    if (t > tg && t < tsim + .2) s += frage(820, 900 + idle(t, 2, 5), pop(t, tg, .3) * .8, 10);
    if (t > tsim + .2) s += at(820, 880 + idle(t, 2, 4), pop(t, tsim + .2, .35), bulb(1)) + stern(660, 880, pop(t, tsim + 1.1, .3));
    s += figL(ERDOS, t, 810, .55 * pop(t, te - .2, .4), {...(t > tsim + .2 ? POSE.staunen : POSE.denken), expr: t > tsim + .2 ? 'staunen' : t > tg ? 'verwirrt' : 'freundlich'}, 8);
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'raetsel'), 'creak', .5); add(Math.min(kw('hook', 'dr'), B.hook.end - .9) + .3, 'buzz', .35);
  add(B.spiel.start, 'chalk', .5); add(Math.min(kw('spiel', 'auto'), B.spiel.end - 1.6), 'pop', .5); add(Math.min(kw('spiel', 'ziegen'), B.spiel.end - .8), 'boing', .45);
  add(kw('wahl', 'eins') - .1, 'chalk', .5); add(kw('wahl', 'weiss'), 'plop', .45); add(Math.min(kw('wahl', 'drei'), B.wahl.end - 1.2), 'creak', .55); add(Math.min(kw('wahl', 'z'), B.wahl.end - .6), 'gasp', .45);
  add(B.frage.start + .1, 'hmm', .5); add(Math.min(kw('frage', 'wechseln'), B.frage.end - .6) - .3, 'chalk', .5);
  add(kw('marilyn', 'kolumne') - .2, 'whoosh', .45); add(kw('marilyn', 'antwort') - .1, 'chalk', .55); add(Math.min(kw('marilyn', 'zweidrei'), B.marilyn.end - 1.2) + .5, 'ding', .5);
  add(kw('briefe', 'brief') - .2, 'whoosh', .5); add(kw('briefe', 'brief') + 1.2, 'thud', .35); add(Math.min(kw('briefe', 'falsch'), B.briefe.end - 1.6), 'stamp', .55);
  add(B.warum.start + .05, 'chalk', .5); add(Math.min(kw('warum', 'sonst'), B.warum.end - 2), 'creak', .5); add(Math.min(kw('warum', 'andere'), B.warum.end - .8) + .4, 'chime', .55);
  add(B.pointe.start + .1, 'pop', .5); add(Math.min(kw('pointe', 'sim'), B.pointe.end - 2), 'zip', .4); add(Math.min(kw('pointe', 'sim'), B.pointe.end - 2) + .3, 'sparkle', .5);
}
