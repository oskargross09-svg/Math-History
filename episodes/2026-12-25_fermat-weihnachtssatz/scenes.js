// Folge: Fermats Weihnachtssatz – Brief an Marin Mersenne vom 25. Dezember 1640: Jede Primzahl mit Rest 1 bei Teilung
// durch 4 ist Summe zweier Quadratzahlen (5 = 1 + 4, 13 = 4 + 9, 17 = 1 + 16); Rest 3 (7, 11) nie. Fermat schickte keinen
// Beweis mit. Euler meldete Goldbach 1749 den Beweis (109 Jahre später). Zagiers Ein-Satz-Beweis 1990.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (17. Jh.: Gewand; Mersenne als Minimenbruder in brauner Kutte; Euler 18. Jh.: Rock)
const FERMAT = {kleidung: 'gewand', farbe: K.rot, guertel: K.gd, haar: 'locken', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};
const MERSENNE = {kleidung: 'gewand', farbe: K.braun, guertel: K.creme, haar: 'glatze', haarFarbe: K.haarDunkel};
const EULER = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, haar: 'kurz', haarFarbe: K.haarGrau};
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
// Schneeflocke, Mitte 0,0, Radius r
function flakeD(r) {
  let d = '';
  for (let k = 0; k < 6; k++) {
    const a = k * Math.PI / 3 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    d += `M0,0 L${f1(r * c)},${f1(r * s)} `;
    const bx = .6 * r * c, by = .6 * r * s, l = .3 * r;
    [-1, 1].forEach(sg => { const a2 = a + sg * Math.PI / 3.6; d += `M${f1(bx)},${f1(by)} L${f1(bx + l * Math.cos(a2))},${f1(by + l * Math.sin(a2))} `; });
  }
  return d;
}
function flake(r, col = K.weiss) {
  const d = flakeD(r), w = Math.max(3, r * .1);
  return `<path d="${d}" fill="none" stroke="#111111" stroke-width="${f1(w + 7)}" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round"/>`;
}
// Fallender Schnee im Bereich y0..y1
function snow(t, n, y0, y1, seed = 1, x0 = X0 + 20, x1 = X1 - 20) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const sp = 60 + (i % 5) * 16, h = y1 - y0;
    const y = y0 + ((t * sp + i * 173 + seed * 59) % h);
    const x = x0 + ((i * 211 + seed * 97) % (x1 - x0)) + Math.sin(t * 1.3 + i) * 14;
    const a = Math.min(clamp((y - y0) / 40), clamp((y1 - y) / 40));
    if (a <= 0) continue;
    s += G(`translate(${f1(x)} ${f1(y)}) rotate(${f1(t * 30 + i * 20)})`, flake(9 + (i % 3) * 3), `opacity="${a.toFixed(2)}"`);
  }
  return s;
}
// Stern (5 Zacken), Mitte 0,0
function stern5(r = 22) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? ' L' : 'M') + f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)); }
  return P(d + ' Z', K.gelb, 4);
}
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, stern5(20), RIM);
// Tannenbaum mit Kugeln, Boden-Mitte 0,0 (Höhe ≈ 300); k = Anteil sichtbarer Kugeln
function baum(t = 0, k = 1) {
  let s = R(-18, -46, 36, 46, 4, K.braun);
  s += P('M-130,-40 L130,-40 L40,-130 L100,-130 L20,-200 L70,-200 L0,-290 L-70,-200 L-20,-200 L-100,-130 L-40,-130 Z', K.gruen);
  const balls = [[-70, -62, K.rot], [60, -70, K.gelb], [-10, -100, K.wasser], [-50, -150, K.gelb], [40, -160, K.rot], [-8, -222, K.rot]];
  balls.forEach(([x, y, c], i) => { if (k * balls.length > i) s += C(x, y, 13, c, 4) + E(x - 4, y - 4, 4, 3, K.weiss, 0); });
  return s + G(`translate(0 -292) rotate(${f1(Math.sin(t * 2) * 6)})`, stern5(30));
}
// Geschenk: Schachtel, Boden-Mitte 0,0; lid = Deckel-Anhebung (px)
function geschenk(lid = 0, lrot = 0, la = 1) {
  let s = R(-80, -120, 160, 120, 8, K.rot) + R(-14, -120, 28, 120, 3, K.gelb, 4);
  if (la <= 0) return s;
  s += G(`translate(0 ${-lid}) rotate(${lrot} 0 -130)`,
    E(-26, -164, 30, 16, K.gelb, 4.5, 'transform="rotate(-25 -26 -164)"') + E(26, -164, 30, 16, K.gelb, 4.5, 'transform="rotate(25 26 -164)"') +
    R(-92, -150, 184, 36, 8, K.rot) + R(-14, -150, 28, 36, 3, K.gelb, 4) + C(0, -152, 11, K.gelb, 4), `opacity="${la.toFixed(2)}"`);
  return s;
}
// Briefumschlag mit Siegel, Mitte 0,0
const umschlag = () => R(-90, -58, 180, 116, 6, K.creme) + LN('M-90,-58 L0,10 L90,-58', 4) + C(0, 10, 14, K.rot, 4);
// Briefbogen (Mitte 0,0, 340 × 420), p = Anteil der Schreibzeilen
function bogen(p = 1) {
  let s = R(-170, -210, 340, 420, 8, K.pergament);
  for (let i = 0; i < 4; i++) {
    const q = clamp(p * 4 - i); if (q <= 0) break;
    const y = -160 + i * 36, w = [250, 210, 240, 150][i];
    s += `<path d="M-130,${y} L${f1(-130 + w * q)},${y}" stroke="${K.braun}" stroke-width="7" stroke-linecap="round"/>`;
  }
  return s;
}
// Schreibfeder, Spitze bei 0,0
const feder = (s = 1, r = 0) => G(`scale(${s}) rotate(${r})`, P('M0,0 Q22,-70 86,-150 Q60,-62 10,4 Z', K.weiss, 4) + LN('M4,-2 Q40,-70 80,-140', 3.5));
// Quadrat aus n × n Kästchen (Kantenlänge c), unten links bei 0,0
function quadrat(n, c, col) {
  let s = R(0, -n * c, n * c, n * c, 3, col, 4.5), d = '';
  for (let i = 1; i < n; i++) d += `M${i * c},${-n * c} L${i * c},0 M0,${-i * c} L${n * c},${-i * c} `;
  return s + (d ? LN(d, 3) : '');
}
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));

// Zeile „a = b + c“ mit Quadraten rechts; tA = Zeitpunkt
function zeile(t, txt, y, tA, na, nb, colA, colB) {
  const c = 30;
  let s = chalkText(txt, X0, y, {size: 88, p: prog(t, tA - .1, .5)});
  s += at(600, y + 6, pop(t, tA + .3, .35), quadrat(na, c, colA));
  s += at(600 + na * c + 26, y + 6, pop(t, tA + .5, .35), quadrat(nb, c, colB));
  s += chalkCheck(836, y - 30, prog(t, tA + .8, .3));
  return s;
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tg = kw('hook', 'geschenk'), tm = Math.min(kw('hook', 'mathe'), b.end - 1);
    s += snow(t, 7, 560, 1180, 1);
    // Geschenk wackelt, dann springt der Deckel auf: a² + b² steigt heraus
    const lid = 150 * easeOut(prog(t, tm, .4));
    s += at(650, 1240, 1.3 * pop(t, .05, .4), geschenk(lid + Math.abs(Math.sin(t * 6)) * 6 * (1 - prog(t, tm, .2)), -20 * prog(t, tm, .4), 1 - prog(t, tm + .3, .3)), Math.sin(t * 5) * 3 * (1 - prog(t, tm, .2)));
    if (t > tm) {
      const y = lerp(1060, 820, easeOut(prog(t, tm + .1, .6)));
      s += chalkText('a² + b²', 650, y, {size: 96, anchor: 'middle', p: prog(t, tm + .1, .4)});
      s += stern(470, 760, pop(t, tm + .4, .3)) + stern(860, 820, pop(t, tm + .55, .3));
    }
    if (t > tg) s += frage(830, 1010, pop(t, tg, .3), 10);
    s += fig(FERMAT, t, 220, .58 * pop(t, .1, .4), {...(t > tm ? POSE.staunen : POSE.stehen), expr: t > tm ? 'staunen' : 'denken'}, 1);
    return s;
  },
  brief(t, b) {
    let s = titel(T('ort'), t, b.start);
    const tf = kw('brief', 'fermat2'), tb = kw('brief', 'brief'), tm = kw('brief', 'mersenne'), tp = Math.min(kw('brief', 'paris'), b.end - .8);
    s += snow(t, 8, 420, 1200, 2);
    s += at(CX, FLOOR, .8 * pop(t, b.start + .05, .4), baum(t, prog(t, b.start + .2, 1.2)));
    s += chalkText(T('fermat'), X0, 440, {size: 44, disp: false, p: prog(t, tf - .1, .5)});
    s += chalkText(T('datum'), X0, 486, {size: 34, disp: false, color: K.gh, p: prog(t, tf + .3, .5)});
    s += chalkText(T('mersenne'), X1, 580, {size: 44, disp: false, anchor: 'end', p: prog(t, tm - .1, .5)});
    s += chalkText(T('paris'), X1, 626, {size: 34, disp: false, anchor: 'end', p: prog(t, tp, .4)});
    // Fermat schreibt mit der Feder, dann fliegt der Brief zu Mersenne
    if (t < tb + .2) s += at(330 + Math.sin(t * 14) * 8, 880, pop(t, b.start + .1, .3), feder(.8, 10));
    if (t > tb - .1) {
      const q = easeInOut(prog(t, tb + .2, Math.max(.6, tm - tb)));
      const x = lerp(330, 680, q), y = lerp(900, 900, q) - Math.sin(q * Math.PI) * 140;
      s += at(x, y, .8 * pop(t, tb - .1, .35), umschlag(), q * 360 * 0 + Math.sin(t * 6) * 6);
    }
    s += fig(FERMAT, t, 190, .55 * pop(t, b.start + .05, .4), {...(t > tb && t < tm + .5 ? POSE.zeigenSeite : POSE.stehen), expr: 'freundlich'}, 2);
    s += figL(MERSENNE, t, 800, .55 * pop(t, tm - .2, .4), {...(t > tm + .5 ? POSE.staunen : POSE.stehen), expr: t > tm + .5 ? 'staunen' : 'freundlich'}, 3);
    return s;
  },
  regel(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const tr = kw('regel', 'regel'), tv = kw('regel', 'vier'), tre = kw('regel', 'rest'), tsu = kw('regel', 'summe'), tq = Math.min(kw('regel', 'quad'), b.end - 1);
    s += fitText(T('teil'), X0, 470, 56, 856, {disp: false, p: prog(t, tv - .3, .7)});
    if (t > tre) s += chalkUnderline(X0 + Math.min(856, tw(T('teil'), 56, false)) - 110, X0 + Math.min(856, tw(T('teil'), 56, false)), 490, prog(t, tre, .4));
    s += chalkText(T('formel'), X0, 690, {size: 120, p: prog(t, tsu - .2, .7)});
    s += fitText(T('quad'), X0, 770, 44, 600, {disp: false, p: prog(t, tq - .1, .6)});
    // zwei Quadrate a² und b²
    s += at(110, 1180, pop(t, tq, .35), quadrat(2, 50, K.blau));
    s += at(260, 1180, pop(t, tq + .2, .35), quadrat(3, 50, K.gelb));
    s += chalkText('a²', 160, 1240, {size: 44, disp: false, anchor: 'middle', p: prog(t, tq + .2, .3)});
    s += chalkText('b²', 335, 1240, {size: 44, disp: false, anchor: 'middle', p: prog(t, tq + .4, .3)});
    s += at(560, 900 + idle(t, 2, 4), .9 * pop(t, tr - .1, .35), umschlag());
    s += figL(FERMAT, t, 780, .52 * pop(t, b.start + .05, .4), {...(t > tsu ? POSE.zeigen : POSE.stehen), expr: t > tq ? 'lachen' : 'freundlich'}, 4);
    return s;
  },
  beispiel(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const t5 = kw('beispiel', 'f5'), t13 = kw('beispiel', 'f13'), t17 = Math.min(kw('beispiel', 'f17'), b.end - 1.2);
    s += zeile(t, T('z5'), 560, t5, 1, 2, K.gelb, K.blau);
    s += zeile(t, T('z13'), 780, t13, 2, 3, K.blau, K.rot);
    s += zeile(t, T('z17'), 1000, t17, 1, 4, K.gelb, K.gruen);
    s += fig(FERMAT, t, 800, .38 * pop(t, b.start + .05, .4), {...(t > t17 + .8 ? POSE.staunen : POSE.stehen), expr: t > t17 + .8 ? 'lachen' : 'freundlich'}, 5);
    return s;
  },
  rest3(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const t7 = kw('rest3', 'sieben'), t11 = kw('rest3', 'elf'), tn = Math.min(kw('rest3', 'nie'), b.end - .8);
    s += chalkText(T('z7'), X0, 580, {size: 88, p: prog(t, t7 - .2, .5)});
    s += chalkText(T('z11'), X0, 790, {size: 88, p: prog(t, t11 - .2, .5)});
    // vergeblich probierte Quadrate wackeln
    if (t > t7) s += at(680 + Math.sin(t * 9) * 6, 560, pop(t, t7 + .1, .3), quadrat(2, 30, K.blau)) + at(760 + Math.sin(t * 9 + 1) * 6, 560, pop(t, t7 + .2, .3), quadrat(1, 30, K.gelb));
    if (t > t7 + .5) s += chalkCross(730, 530, 60, prog(t, t7 + .5, .3));
    if (t > t11 + .4) s += chalkCross(730, 750, 60, prog(t, t11 + .4, .3));
    if (t > tn - .1) s += chalkText(T('nie'), X0, 1030, {size: 120, p: prog(t, tn - .1, .4)}) + chalkUnderline(X0, X0 + Math.min(420, tw(T('nie'), 120, true)), 1060, prog(t, tn + .3, .3));
    s += figL(FERMAT, t, 780, .45 * pop(t, b.start + .05, .4), {...(t > tn ? POSE.zeigen : POSE.denken), expr: t > tn ? 'lachen' : 'denken'}, 6);
    return s;
  },
  beweis(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const tb = kw('beweis', 'beweis'), ts = kw('beweis', 'schickt'), to = Math.min(kw('beweis', 'oft'), b.end - .9);
    s += chalkText(T('bew'), X0, 500, {size: 64, p: prog(t, tb - .1, .4)});
    if (t > tb + .2) s += chalkLine('M64,550 L620,550 L620,700 L64,700 Z', prog(t, tb + .2, .5), 6, K.gh);
    if (t > ts) s += chalkText(T('leer'), 342, 645, {size: 56, disp: false, anchor: 'middle', p: prog(t, ts, .4)});
    if (t > ts + .3) s += frage(730, 640, pop(t, ts + .3, .3), -10);
    s += at(330, 1050, .72 * pop(t, b.start + .05, .4), bogen(prog(t, b.start + .1, .8)), -4);
    s += at(450, 1180 + idle(t, 2, 3), .7 * pop(t, b.start + .2, .4), umschlag(), 6);
    s += fig(FERMAT, t, 790, .5 * pop(t, b.start + .1, .4), {...(t > to ? POSE.zeigen : POSE.stehen), expr: t > to ? 'zwinkern' : 'freundlich'}, 7);
    return s;
  },
  euler(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const th = kw('euler', 'hundert'), te = kw('euler', 'euler'), tg = kw('euler', 'goldbach'), tw0 = Math.min(kw('euler', 'bewiesen'), b.end - .9);
    // Zeitstrahl 1640 → 1749
    s += chalkText(T('j1'), X0, 470, {size: 56, disp: false, p: prog(t, b.start + .1, .3)});
    s += chalkArrow(80, 510, 900, 510, prog(t, th - .5, .9));
    s += chalkText(T('j2'), X1, 470, {size: 56, disp: false, anchor: 'end', p: prog(t, th + .3, .3)});
    s += chalkText(T('jahre'), CX, 580, {size: 44, disp: false, anchor: 'middle', p: prog(t, th + .3, .5)});
    s += chalkText(T('euler'), X0, 700, {size: 44, disp: false, p: prog(t, te - .1, .5)});
    // Brief an Goldbach fliegt nach rechts
    if (t > tg - .3) {
      const q = easeOut(prog(t, tg - .3, .7));
      s += at(lerp(380, 690, q), 980 - Math.sin(q * Math.PI) * 80, .9 * pop(t, tg - .3, .3), umschlag(), Math.sin(t * 5) * 5);
      s += fitText(T('goldbach'), 690, 1120, 34, 420, {disp: false, anchor: 'middle', p: prog(t, tg, .5)});
    }
    if (t > tw0) s += chalkCheck(640, 800, prog(t, tw0, .35), 1.5) + stern(860, 760, pop(t, tw0 + .2, .3)) + stern(560, 700, pop(t, tw0 + .35, .3));
    s += fig(EULER, t, 210, .55 * pop(t, te - .2, .4), {...(t > tw0 ? POSE.staunen : t > tg - .3 ? POSE.zeigenSeite : POSE.stehen), expr: t > tw0 ? 'lachen' : 'freundlich'}, 8);
    return s;
  },
  pointe(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const ts = kw('pointe', 'satz'), tz = kw('pointe', 'zagier'), te = Math.min(kw('pointe', 'einsatz'), b.end - 1.6);
    s += snow(t, 8, 400, 1200, 5);
    s += fitText(T('satz'), X0, 500, 88, 856, {p: prog(t, ts - .2, .7)});
    if (t > ts + .4) s += chalkUnderline(X0, X0 + Math.min(856, tw(T('satz'), 88, true)), 524, prog(t, ts + .4, .4));
    s += at(740, 1200, pop(t, ts - .1, .4), baum(t, prog(t, ts, 1)));
    s += chalkText(T('zagier'), X0, 680, {size: 56, disp: false, p: prog(t, tz - .1, .5)});
    s += fitText(T('einsatz'), X0, 750, 44, 540, {disp: false, p: prog(t, te - .2, .6)});
    if (t > te) s += chalkUnderline(X0, X0 + Math.min(540, tw(T('einsatz'), 44, false)), 770, prog(t, te + .2, .4)) + stern(620, 700, pop(t, te + .3, .3)) + stern(560, 640, pop(t, te + .45, .3));
    s += at(300, 1200, pop(t, b.start + .15, .4), geschenk(Math.abs(Math.sin(t * 4)) * 6));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'mathe'), B.hook.end - 1), 'sparkle', .6);
  add(B.brief.start, 'chalk'); add(kw('brief', 'brief') + .1, 'whoosh', .55); add(kw('brief', 'mersenne') - .2, 'pop', .5);
  add(kw('regel', 'vier') - .3, 'chalk', .6); add(kw('regel', 'summe') - .2, 'chalk', .6); add(Math.min(kw('regel', 'quad'), B.regel.end - 1), 'plop', .5);
  add(kw('beispiel', 'f5') + .8, 'ding', .4); add(kw('beispiel', 'f13') + .8, 'ding', .45); add(Math.min(kw('beispiel', 'f17'), B.beispiel.end - 1.2) + .8, 'chime', .5);
  add(kw('rest3', 'sieben') + .5, 'buzz', .35); add(kw('rest3', 'elf') + .4, 'buzz', .35); add(Math.min(kw('rest3', 'nie'), B.rest3.end - .8), 'stamp', .5);
  add(B.beweis.start + .05, 'chalk', .5); add(kw('beweis', 'schickt') + .3, 'hmm', .5); add(Math.min(kw('beweis', 'oft'), B.beweis.end - .9), 'boing', .4);
  add(kw('euler', 'hundert') - .5, 'chalk', .5); add(kw('euler', 'goldbach') - .3, 'whoosh', .5); add(Math.min(kw('euler', 'bewiesen'), B.euler.end - .9), 'ding', .55);
  add(kw('pointe', 'satz') - .1, 'sparkle', .5); add(Math.min(kw('pointe', 'einsatz'), B.pointe.end - 1.6), 'chime', .5);
}
