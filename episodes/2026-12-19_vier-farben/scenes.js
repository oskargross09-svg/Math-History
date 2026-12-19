// Folge: Das Vier-Farben-Problem – Guthrie 1852, Kempe 1879 / Heawood 1890, Appel & Haken 1976 (Computerbeweis), Poststempel „Four Colors Suffice“.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (England 19. Jh., Illinois 1970er)
const GUTHRIE = {kleidung: 'anzug', farbe: K.braun, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarDunkel};
const KEMPE = {kleidung: 'anzug', farbe: K.blau, krawatte: K.senf, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'voll', bartFarbe: K.haarBraun};
const HEAWOOD = {kleidung: 'anzug', farbe: K.gruen, krawatte: K.creme, haar: 'kurz', haarFarbe: K.haarGrau, bart: 'gross', bartFarbe: K.haarGrau};
const APPEL = {kleidung: 'anzug', farbe: K.blau, krawatte: K.gelb, haar: 'kurz', haarFarbe: K.haarDunkel, brille: true};
const HAKEN = {kleidung: 'anzug', farbe: K.metall, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarBraun, brille: true};
const SKEPTIKER = {...FIG.gelehrterNeuzeit, farbe: K.braun, haarFarbe: K.haarGrau};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));

// Landkarte 480 × 400 (lokal): 6 Gebiete, Mitte + Ring aus 5 → braucht genau 4 Farben
const MAPR = [
  'M0,0 L200,0 L190,70 L180,140 L90,150 L0,160 Z',
  'M200,0 L480,0 L480,130 L390,140 L300,150 L240,138 L180,140 L190,70 Z',
  'M180,140 L240,138 L300,150 L310,200 L320,250 L260,262 L200,270 L170,240 L150,210 Z',
  'M0,160 L90,150 L180,140 L150,210 L170,240 L200,270 L160,330 L120,400 L0,400 Z',
  'M300,150 L390,140 L480,130 L480,300 L400,280 L320,250 L310,200 Z',
  'M200,270 L260,262 L320,250 L400,280 L480,300 L480,400 L120,400 L160,330 Z',
];
const MAPC = [K.rot, K.blau, K.gelb, K.gruen, K.rot, K.blau];
const FARBEN = [K.rot, K.blau, K.gruen, K.gelb];
// f(i) → Farbanteil 0..1 von Gebiet i
function karte(f) {
  let s = '';
  MAPR.forEach((d, i) => {
    const k = clamp(f(i));
    s += P(d, K.creme, 6);
    if (k > 0) s += P(d, MAPC[i], 6, `fill-opacity="${k.toFixed(2)}"`);
  });
  return s + R(0, 0, 480, 400, 10, 'none', 9);
}
// Karte platzieren: linke obere Ecke x,y, Skalierung s, Pop um die Mitte
const putMap = (x, y, s, sc, f) => sc <= 0 ? '' : G(`translate(${x + 240 * s} ${y + 200 * s}) scale(${(s * sc).toFixed(3)}) translate(-240 -200)`, karte(f), RIM);
// Farbtopf, Boden-Mitte 0,0
const farbtopf = (col, s = 1) => G(`scale(${s.toFixed(3)})`, R(-38, -70, 76, 70, 12, K.metall) + E(0, -70, 38, 13, col) + P('M-16,-64 Q-14,-36 -7,-36 Q0,-36 0,-64 Z', col, 4) + LN('M-38,-40 L38,-40', 4));
const topf = (x, y, col, sc) => sc <= 0 ? '' : G(`translate(${x} ${y})`, farbtopf(col, sc), RIM);
// Pinsel (in der Hand: Ursprung = Hand)
const pinsel = (col, s = 1) => G(`scale(${s})`, R(-6, -80, 12, 80, 6, K.holz, 4) + R(-9, -6, 18, 18, 4, K.metall, 4) + P('M-10,12 Q-8,44 0,52 Q8,44 10,12 Z', col, 4));
// Spezialfall-Kachel: Mitte + Ring, richtig gefärbt
function kachel(i, s) {
  if (s <= 0) return '';
  const n = 5 + (i % 3), r = 30;
  let g = R(-42, -42, 84, 84, 10, K.creme, 4);
  for (let j = 0; j < n; j++) {
    const a0 = j / n * 2 * Math.PI - Math.PI / 2 + i, a1 = (j + 1) / n * 2 * Math.PI - Math.PI / 2 + i;
    const col = j === n - 1 && n % 2 ? K.gruen : [K.rot, K.blau][j % 2];
    g += P(`M0,0 L${(r * Math.cos(a0)).toFixed(1)},${(r * Math.sin(a0)).toFixed(1)} A${r},${r} 0 0 1 ${(r * Math.cos(a1)).toFixed(1)},${(r * Math.sin(a1)).toFixed(1)} Z`, col, 3.5);
  }
  return G(`scale(${s.toFixed(3)})`, g + C(0, 0, 11, K.gelb, 3.5));
}
// Grossrechner der 1970er, Boden-Mitte 0,0 (300 × 420)
function rechner(t, on) {
  let r = R(-150, -420, 300, 420, 14, K.metall);
  [-70, 70].forEach((x, j) => {
    r += C(x, -320, 52, K.gd) + C(x, -320, 16, K.metall, 4);
    const a = on ? t * 420 * (j ? 1 : -1) : 0;
    r += G(`rotate(${a.toFixed(1)} ${x} -320)`, LN(`M${x},-358 L${x},-336 M${x},-304 L${x},-282 M${x - 38},-320 L${x - 16},-320 M${x + 16},-320 L${x + 38},-320`, 5));
  });
  r += R(-120, -236, 240, 72, 8, K.gd, 4);
  for (let j = 0; j < 6; j++) {
    const lit = on && (Math.floor(t * 7 + j * 3.7) % 3 === 0);
    r += C(-90 + j * 36, -200, 11, lit ? FARBEN[j % 4] : K.metall, 4);
  }
  r += R(-120, -110, 240, 22, 6, K.gd, 4);
  return r;
}
// Papierstapel (Ausdruck), Boden-Mitte 0,0
function stapel(n, t) {
  let r = '';
  for (let i = 0; i < n; i++) r += R(-100 + Math.sin(i * 2.3) * 8, -(i + 1) * 14, 200, 14, 3, i % 2 ? K.weiss : K.creme, 3.5);
  return r;
}
// Briefumschlag (Mitte 0,0, 420 × 260) und Stempel
const brief = () => R(-210, -130, 420, 260, 12, K.creme) + LN('M-210,-130 L0,10 L210,-130', 5) + R(120, -112, 70, 84, 4, K.rot, 4) + R(132, -100, 46, 60, 3, K.creme, 3);
const abdruck = s => s <= 0 ? '' : G(`translate(90 -60) scale(${s.toFixed(3)})`, C(0, 0, 58, 'none', 6) + C(0, 0, 40, 'none', 4) + LN('M-150,-24 Q-130,-36 -110,-24 Q-90,-12 -70,-24 M-150,0 Q-130,-12 -110,0 Q-90,12 -70,0 M-150,24 Q-130,12 -110,24 Q-90,36 -70,24', 5));
const stempelGeraet = () => C(0, -150, 32, K.holz) + R(-18, -130, 36, 92, 14, K.holz) + R(-62, -42, 124, 42, 8, K.rot);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 130, anchor: 'middle'}));
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 68, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 76, {size: 68, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tf = kw('hook', 'farben'), tk = Math.min(kw('hook', 'karte'), b.end - 1.2);
    s += putMap(252, 560, 1, pop(t, .05, .45), i => prog(t, tk + i * .16, .25));
    FARBEN.forEach((c, j) => s += topf(195 + j * 200, 1160 + idle(t + j, 4, 3), c, pop(t, tf - .2 + j * .12, .3)));
    if (t > tk + 1) s += frage(860, 820 + idle(t, 3, 5), pop(t, tk + 1, .35), 12) + frage(130, 760 + idle(t + 1, 3, 5), pop(t, tk + 1.15, .35), -12);
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('t2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tg = kw('ort', 'guthrie'), tk = kw('ort', 'karte2'), tr = Math.min(kw('ort', 'graf'), b.end - .8);
    s += chalkText(T('guthrie'), X0, 440, {size: 56, disp: false, p: prog(t, tg - .1, .5)});
    const dk = Math.min(.35, (b.end - .6 - tk) / 6);
    s += putMap(440, 600, .9, pop(t, b.start + .1, .4), i => prog(t, tk + i * dk, .3));
    if (t > tr - .1) s += chalkText(T('graf'), 656, 1030, {size: 44, disp: false, anchor: 'middle', p: prog(t, tr - .1, .5)});
    const malt = t > tk - .2;
    const brush = G(`translate(0 ${malt ? Math.sin(t * 14) * 6 : 0}) rotate(${malt ? Math.sin(t * 7) * 12 : 0})`, pinsel(MAPC[clamp(Math.floor((t - tk) / dk), 0, 5)], .9));
    s += fig(GUTHRIE, t, 220, .56 * pop(t, b.start, .4), {...(malt ? POSE.geben : POSE.stehen), lProp: malt ? brush : '', expr: t > tr ? 'lachen' : 'freundlich'}, 2);
    return s;
  },
  regel(t, b) {
    let s = chalkText(T('t3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tn = kw('regel', 'nachbarn'), tni = kw('regel', 'nie'), tm = kw('regel', 'merkt'), tv = kw('regel', 'vier'), tj = Math.min(kw('regel', 'jede'), b.end - .9);
    // zwei Nachbarn, beide rot → Kreuz → rechts wird blau → Haken
    const sq = pop(t, b.start + .1, .4), fix = prog(t, tni + 1, .4);
    if (sq > 0) {
      let g = R(-220, -110, 220, 220, 10, K.rot, 6) + R(0, -110, 220, 220, 10, K.rot, 6);
      if (fix > 0) g += R(0, -110, 220, 220, 10, K.blau, 6, `fill-opacity="${fix.toFixed(2)}"`);
      s += G(`translate(330 630) scale(${sq.toFixed(3)})`, g, RIM);
    }
    s += chalkText(T('nachbarn'), 330, 800, {size: 44, disp: false, anchor: 'middle', p: prog(t, tn - .1, .5)});
    if (t > tni && t < tni + 1.1) s += chalkCross(330, 630, 60, prog(t, tni, .35));
    if (t > tni + 1.1) s += chalkCheck(296, 640, prog(t, tni + 1.1, .3), 1.2);
    FARBEN.forEach((c, j) => s += topf(130 + j * 112, 1000, c, .8 * pop(t, tv - .2 + j * .12, .3)));
    if (t > tv + .4) s += chalkText(T('vier'), 590, 990, {size: 96, p: prog(t, tv + .4, .4)});
    if (t > tj - .2) s += chalkText(T('jede'), X0, 1150, {size: 56, p: prog(t, tj - .2, .6)});
    const bk = .7 * pop(t, tm, .35);
    if (bk > 0) s += G(`translate(800 ${850 + idle(t, 5, 5)}) rotate(15) scale(${bk.toFixed(3)})`, bulb(1), RIM);
    s += fig(GUTHRIE, t, 780, .52, {...(t > tj ? POSE.denken : t > tm ? POSE.staunen : POSE.stehen), expr: t > tj ? 'denken' : t > tm ? 'staunen' : 'freundlich'}, 3);
    return s;
  },
  kempe(t, b) {
    let s = chalkText(T('t4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tb = kw('kempe', 'beweis'), te = kw('kempe', 'elf'), th = kw('kempe', 'heawood'), tf = Math.min(kw('kempe', 'fehler'), b.end - .8);
    s += chalkText(T('kempe'), X0, 440, {size: 56, disp: false, p: prog(t, b.start + .2, .5)});
    if (t > tb - .2) {
      s += chalkText(T('beweis'), 420, 600, {size: 64, p: prog(t, tb - .2, .4)});
      if (t < tf - .2) s += chalkCheck(700, 570, prog(t, tb + .2, .3), 1.1);
    }
    if (t > te - .2) {
      s += chalkArrow(420, 730, 760, 730, prog(t, te - .2, .6), 8);
      s += chalkText(T('elf'), 440, 700, {size: 44, disp: false, p: prog(t, te, .5)});
    }
    if (t > tf - .2) {
      s += chalkCross(740, 580, 44, prog(t, tf - .2, .4));
      s += chalkText(T('fehler'), 420, 840, {size: 64, p: prog(t, tf, .4)});
    }
    if (t > th - .3) s += chalkText(T('heawood'), X1, 440, {size: 56, disp: false, anchor: 'end', p: prog(t, th - .2, .5)});
    s += fig(KEMPE, t, 220, .55 * pop(t, b.start + .05, .4), {...(t > tb - .3 && t < tf ? POSE.geben : POSE.stehen), lProp: t > tb - .3 && t < tf ? schriftrolle(.42) : '', expr: t > tf ? 'verwirrt' : t > tb ? 'lachen' : 'freundlich', tilt: t > tf ? -8 : 0}, 4);
    if (t > th - .4) s += fig(HEAWOOD, t, 790, .55 * pop(t, th - .4, .4), {...(t > tf ? POSE.zeigen : POSE.denken), expr: t > tf ? 'zwinkern' : 'denken'}, 5);
    return s;
  },
  offen(t, b) {
    let s = chalkText(T('t5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const th = kw('offen', 'hundert');
    const y = Math.round(lerp(1852, 1975, easeInOut(prog(t, b.start + .2, Math.max(1, b.end - b.start - .4)))));
    s += G(`translate(492 610) scale(${pop(t, b.start + .05, .35).toFixed(3)})`, chalkText(String(y), 0, 40, {size: 120, anchor: 'middle'}));
    s += chalkLine('M120,720 L860,720', prog(t, b.start + .2, Math.max(1, b.end - b.start - .4)), 7);
    s += putMap(110, 800, .72, pop(t, b.start + .2, .4), i => i === 2 ? .35 + .3 * Math.sin(t * 6) : 0);
    s += frage(283, 990 + idle(t, 3, 5), pop(t, th, .35), -8);
    s += fig(SKEPTIKER, t, 730, .5 * pop(t, b.start + .15, .4), {...POSE.denken, expr: 'verwirrt', tilt: idle(t, 2, 6)}, 6);
    return s;
  },
  computer(t, b) {
    let s = chalkText(T('t6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    s += chalkText(T('uni'), X0, 420, {size: 44, disp: false, p: prog(t, b.start + .3, .5)});
    const ta = kw('computer', 'appel'), th = kw('computer', 'haken'), tf = Math.min(kw('computer', 'faelle'), b.end - 1.2);
    // die ganze Karte zerfällt in viele Spezialfälle
    const split = prog(t, tf - .6, .5);
    if (split < 1) s += G(`translate(492 620) scale(${(.5 * pop(t, b.start + .1, .4) * (1 - split)).toFixed(3)}) translate(-240 -200)`, karte(i => 1), RIM);
    for (let i = 0; i < 21; i++) {
      const c = i % 7, r = Math.floor(i / 7);
      s += G(`translate(${152 + c * 110} ${520 + r * 104}) rotate(${idle(t + i, 3, 4).toFixed(1)})`, kachel(i, .9 * pop(t, tf - .4 + i * .04, .3)), RIM);
    }
    if (t > tf) s += chalkText(T('faelle'), CX, 860, {size: 56, disp: false, anchor: 'middle', p: prog(t, tf, .6)});
    s += chalkText(T('appel'), 220, 950, {size: 40, disp: false, anchor: 'middle', p: prog(t, ta - .1, .4)});
    s += chalkText(T('haken'), 770, 950, {size: 40, disp: false, anchor: 'middle', p: prog(t, th - .1, .4)});
    s += fig(APPEL, t, 220, .46 * pop(t, ta - .3, .4), {...(t > tf ? POSE.zeigen : POSE.stehen), expr: t > tf ? 'lachen' : 'freundlich'}, 7);
    s += fig(HAKEN, t, 770, .46 * pop(t, th - .3, .4), {...(t > tf ? POSE.staunen : POSE.stehen), expr: t > tf ? 'staunen' : 'freundlich'}, 8);
    return s;
  },
  rechnen(t, b) {
    let s = chalkText(T('t7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tc = kw('rechnen', 'computer'), ts = kw('rechnen', 'stunden'), te = Math.min(kw('rechnen', 'ergebnis'), b.end - 1.4);
    const on = t > tc - .2 && t < te + .4;
    // Ausdruck aus dem Drucker-Schlitz
    const pl = 20 + 80 * prog(t, tc, te - tc + .4);
    s += G(`translate(215 ${FLOOR}) scale(${(.95 * pop(t, b.start + .05, .4)).toFixed(3)})`, rechner(t, on) + R(-90, -100, 180, pl, 3, K.weiss, 4) + LN(`M-60,${-80 + pl * .3} L50,${-80 + pl * .3} M-60,${-80 + pl * .6} L30,${-80 + pl * .6}`, 3), RIM);
    // Stundenzähler
    const k = prog(t, ts - .5, 1.6);
    if (k > 0) {
      const n = Math.round(1000 * easeOut(k));
      s += chalkText(k >= 1 ? '1000+' : String(n), 720, 560, {size: 96, anchor: 'middle'});
      s += chalkText(T('stunden'), 720, 630, {size: 44, disp: false, anchor: 'middle', p: prog(t, ts, .4)});
    }
    s += putMap(540, 700, .7, pop(t, b.start + .2, .4), i => prog(t, te + i * .1, .2));
    if (t > te + .7) {
      s += chalkCheck(690, 820, prog(t, te + .7, .3), 1.3);
      s += chalkText(T('reichen'), X1, 1080, {size: 56, anchor: 'end', p: prog(t, te + .8, .5)});
      s += stern(560, 690 + idle(t, 3, 4), pop(t, te + 1, .3)) + stern(900, 1000 + idle(t + 1, 3, 4), pop(t, te + 1.1, .3));
    }
    return s;
  },
  streit(t, b) {
    let s = chalkText(T('t8'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tsk = kw('streit', 'skeptisch'), th = Math.min(kw('streit', 'hand'), b.end - 1);
    const n = Math.floor(lerp(3, 36, easeOut(prog(t, b.start + .1, Math.max(1, th - b.start)))));
    s += G(`translate(660 ${FLOOR}) rotate(${(idle(t, 2, 1)).toFixed(2)} 0 0)`, stapel(n, t), RIM);
    if (t > th - .2) s += chalkText(T('hand'), 660, 700, {size: 56, anchor: 'middle', p: prog(t, th - .2, .5)});
    s += frage(150, 900 + idle(t, 3, 5), pop(t, tsk, .35), -10) + frage(420, 860 + idle(t + 1, 3, 5), pop(t, tsk + .2, .35), 10);
    s += fig(SKEPTIKER, t, 280, .55 * pop(t, b.start + .05, .4), {...(t > tsk ? POSE.denken : POSE.stehen), expr: t > tsk ? 'verwirrt' : 'denken', tilt: t > tsk ? 8 : 0}, 9);
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const ts = kw('pointe', 'stempel'), tg = Math.min(kw('pointe', 'genuegen'), b.end - 2);
    const ex = 470, ey = 720;
    s += G(`translate(${ex} ${ey}) scale(${pop(t, b.start + .05, .4).toFixed(3)}) rotate(-3)`, brief() + abdruck(pop(t, ts, .25)), RIM);
    // Stempel kommt runter, druckt, geht wieder hoch
    if (t > ts - .7 && t < ts + 1.2) {
      const down = easeIn(prog(t, ts - .7, .7)), up = easeOut(prog(t, ts + .3, .6));
      const yy = ey - 60 - 260 * (1 - down) - 300 * up;
      s += G(`translate(${ex + 90} ${yy.toFixed(1)})`, stempelGeraet(), RIM + ` opacity="${(1 - up).toFixed(2)}"`);
    }
    if (t > ts + .1) s += stern(ex + 200, ey - 150, pop(t, ts + .1, .3)) + stern(ex - 220, ey + 140, pop(t, ts + .2, .3));
    if (t > tg - .3) {
      s += chalkText(T('stempel'), X0, 990, {size: 56, p: prog(t, tg - .3, .7)});
      s += chalkText(T('ueber'), X0, 1060, {size: 44, disp: false, p: prog(t, tg + .3, .5)});
    }
    s += fig(HAKEN, t, 820, .36 * pop(t, b.start + .2, .4), {...(t > ts ? POSE.staunen : POSE.stehen), expr: t > ts ? 'lachen' : 'freundlich'}, 10, -50);
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  const tk = Math.min(kw('hook', 'karte'), B.hook.end - 1.2);
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'farben') - .2, 'plop', .5); add(tk, 'sparkle', .5);
  add(B.ort.start, 'chalk'); add(kw('ort', 'karte2'), 'trickle', .4);
  add(B.regel.start, 'chalk'); add(kw('regel', 'nie'), 'buzz', .4); add(kw('regel', 'nie') + 1.1, 'ding', .5); add(kw('regel', 'merkt'), 'pop', .5);
  add(B.kempe.start, 'chalk'); add(kw('kempe', 'beweis') + .2, 'ding', .5); add(Math.min(kw('kempe', 'fehler'), B.kempe.end - .8) - .2, 'buzz', .5);
  add(B.offen.start, 'chalk'); add(B.offen.start + .2, 'creak', .4); add(kw('offen', 'hundert'), 'hmm', .4);
  add(B.computer.start, 'chalk'); add(kw('computer', 'appel') - .3, 'pop', .5); add(Math.min(kw('computer', 'faelle'), B.computer.end - 1.2) - .4, 'sparkle', .5);
  add(B.rechnen.start, 'chalk'); add(kw('rechnen', 'computer') - .2, 'zip', .5); add(Math.min(kw('rechnen', 'ergebnis'), B.rechnen.end - 1.4) + .7, 'ding', .6);
  add(B.streit.start, 'chalk'); add(B.streit.start + .3, 'thud', .4); add(kw('streit', 'skeptisch'), 'hmm', .5);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'stempel'), 'stamp', .6); add(Math.min(kw('pointe', 'genuegen'), B.pointe.end - 2) - .3, 'chalk', .7);
}
