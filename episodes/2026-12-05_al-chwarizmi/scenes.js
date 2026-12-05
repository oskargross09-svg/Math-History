// Folge: Al-Chwarizmi – woher Algebra und Algorithmus kommen. Eine Funktion pro Beat-ID aus episode.json.
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen
const CHWA = {kleidung: 'gewand', farbe: K.orange, guertel: K.braun, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'voll', bartFarbe: K.haarDunkel};
const MOENCH = {kleidung: 'gewand', farbe: K.braun, guertel: K.creme, haar: 'glatze', haarFarbe: K.haarBraun};
const BADER = {kleidung: 'gewand', farbe: K.rot, guertel: K.senf, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};

// Buch (Kodex), Mitte 0,0, ca. 300 × 220
function codex(s = 1, inner = '', col = K.gruen) {
  return G(`scale(${s})`, R(-150, -110, 300, 220, 12, col) + R(-136, -100, 272, 200, 8, K.pergament, 4) + LN('M0,-100 L0,100', 5) + inner);
}
const zeilen = 'M-118,-60 L-20,-60 M-118,-30 L-30,-30 M-118,0 L-24,0 M-118,30 L-40,30 M20,-60 L118,-60 M20,-30 L110,-30 M20,0 L118,0 M20,30 L96,30';
const ink = (txt, x, y, size = 40) => `<text x="${x}" y="${y}" ${FD} font-size="${size}" text-anchor="middle" fill="#111111">${esc(txt)}</text>`;
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// halber Knochen (rechte Hälfte), Bruchkante bei x=0
const halbKnochen = () => P('M0,-16 L70,-16 Q80,-44 100,-34 Q118,-22 104,0 Q118,22 100,34 Q80,44 70,16 L0,16 L8,6 L-2,-4 Z', K.creme, 5);
function knochen(x, y, gap, rot = 0) {
  return G(`translate(${x} ${y}) rotate(${rot})`, G(`translate(${gap} 0)`, halbKnochen()) + G(`translate(${-gap} 0) scale(-1 1)`, halbKnochen()), RIM);
}
// Haus der Weisheit: Kuppelbau in Kreide, Boden-Mitte 0,0
function haus(x, y, p) {
  return chalkLine(`M${x - 170},${y} L${x - 170},${y - 200} L${x + 170},${y - 200} L${x + 170},${y}`, prog(p, 0, .35), 8) +
    chalkLine(`M${x - 110},${y - 200} Q${x - 110},${y - 330} ${x},${y - 340} Q${x + 110},${y - 330} ${x + 110},${y - 200}`, prog(p, .3, .3), 8) +
    chalkLine(`M${x},${y - 340} L${x},${y - 380}`, prog(p, .55, .1), 7) +
    chalkLine(`M${x - 50},${y} L${x - 50},${y - 90} Q${x},${y - 150} ${x + 50},${y - 90} L${x + 50},${y}`, prog(p, .6, .25), 7) +
    chalkLine(`M${x - 140},${y - 120} Q${x - 115},${y - 160} ${x - 90},${y - 120} M${x + 90},${y - 120} Q${x + 115},${y - 160} ${x + 140},${y - 120}`, prog(p, .8, .2), 6);
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const ta = kw('hook', 'algebra'), tg = kw('hook', 'algorithmus'), tm = kw('hook', 'mann');
    const y0 = 560 + (lines.length - 1) * 92 + 140;
    if (t > ta - .1) s += G(`translate(250 ${y0 + idle(t, 2.2, 5)}) scale(${pop(t, ta - .1, .4)}) rotate(-6)`, chalkText(T('w1'), 0, 0, {size: 64, anchor: 'middle'}));
    if (t > tg - .1) s += G(`translate(720 ${y0 + idle(t, 2.5, 5)}) scale(${pop(t, tg - .1, .4)}) rotate(5)`, chalkText(T('w2'), 0, 0, {size: 64, anchor: 'middle'}));
    s += chalkArrow(270, y0 + 40, 420, y0 + 170, prog(t, tm - .6, .4));
    s += chalkArrow(700, y0 + 40, 570, y0 + 170, prog(t, tm - .5, .4));
    const k = pop(t, tm - .2, .45);
    if (k > 0) {
      s += place(CX, FLOOR + idle(t, 2, 2), .55 * k, figure(CHWA, {...POSE.staunen, expr: 'lachen', blink: blinkAt(t, 1)}));
      s += stern(330, 1100, pop(t, tm, .35)) + stern(660, 1060, pop(t, tm + .1, .35));
    } else {
      s += G(`translate(${CX} ${1110 + idle(t, 3, 8)}) scale(${pop(t, 0, .45)})`, chalkText('?', 0, 0, {size: 160, anchor: 'middle'}));
    }
    return s;
  },
  bagdad(t, b) {
    let s = chalkText(T('bagdad'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('bagdad', 'name'), th = kw('bagdad', 'haus');
    s += chalkText(T('name'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tn - .1, .5)});
    s += haus(650, 1150, prog(t, b.start + .1, 1.6) * 1);
    s += place(210, FLOOR + idle(t, 2, 2), .7 * pop(t, b.start, .45), figure(CHWA, {...(t > th ? POSE.zeigenSeite : POSE.halten), expr: t > th ? 'lachen' : 'freundlich', blink: blinkAt(t, 2)}));
    if (t > th - .2) {
      s += G(`translate(650 ${1240}) scale(${pop(t, th - .2, .4)})`, chalkText(T('haus'), 0, 0, {size: 44, disp: false, anchor: 'middle'}));
      // Schriftrollen fliegen ins Haus
      [0, 1, 2].forEach(i => {
        const k = easeInOut(prog(t, th + i * .3, .9)); if (t < th + i * .3) return;
        const x = lerp(900 - i * 40, 650, k), y = lerp(620 + i * 40, 1020, k) - Math.sin(k * Math.PI) * 80;
        s += G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(1 - k) * 30}) scale(${(.45 - k * .2).toFixed(3)})`, schriftrolle(1), RIM);
      });
      s += stern(470, 760, pop(t, th + .2, .35)) + stern(840, 800, pop(t, th + .35, .35));
    }
    return s;
  },
  buch(t, b) {
    let s = chalkText(T('buch'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tb = kw('buch', 'buch'), tu = kw('buch', 'unbek'), tj = kw('buch', 'jabr'), te = kw('buch', 'ergaenzen');
    const open = pop(t, Math.min(tb - .2, b.start + .3), .45);
    if (open > 0) s += G(`translate(620 ${760 + idle(t, 1.6, 5)}) rotate(${-3 + Math.sin(t * 1.4) * 2})`, G(`scale(${open.toFixed(3)})`, codex(1, LN(zeilen, 3.5) + (t > tu ? ink('?', -68, 80, 70) + ink('?', 68, 80, 70) : ''))), RIM);
    if (t > tu) s += G(`translate(850 ${600 + idle(t, 2.8, 6)}) scale(${pop(t, tu, .35)}) rotate(12)`, chalkText('?', 0, 0, {size: 120, anchor: 'middle'}));
    if (t > tj - .2) s += G(`translate(620 ${1010 + idle(t, 2.2, 4)}) scale(${pop(t, tj - .2, .4)})`, chalkText(T('jabr'), 0, 0, {size: 110, anchor: 'middle'}));
    s += chalkText(T('ergaenzen'), 620, 1120, {size: 56, disp: false, anchor: 'middle', p: prog(t, te - .3, .45)});
    if (t > te) s += chalkUnderline(450, 790, 1140, prog(t, te, .4));
    s += place(200, FLOOR + idle(t, 2, 2), .62 * pop(t, b.start, .4), figure(CHWA, {...(t > tj ? POSE.zeigenSeite : POSE.denken), expr: t > te ? 'zwinkern' : t > tj ? 'freundlich' : 'denken', blink: blinkAt(t, 3)}));
    return s;
  },
  worte(t, b) {
    let s = chalkText(T('worte'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tf = kw('worte', 'formeln'), tw2 = kw('worte', 'worten'), tq = kw('worte', 'quadrat'), tz = kw('worte', 'wurzeln'), tg = kw('worte', 'gleich');
    // durchgestrichene Formelzeichen
    if (t > tf - .2) {
      s += chalkText('x²  +  =', 700, 540, {size: 56, anchor: 'middle', p: prog(t, tf - .2, .3)});
      s += chalkCross(700, 520, 46, prog(t, tf + .3, .3));
    }
    if (t > tw2 - .1) s += G(`translate(${X0 + 40} 560) scale(${pop(t, tw2 - .1, .35)})`, schriftrolle(.4), RIM);
    s += place(190, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(CHWA, {...(t > tq ? POSE.zeigenSeite : POSE.halten), expr: t > tg ? 'lachen' : 'freundlich', blink: blinkAt(t, 4)}));
    s += chalkText(T('z1'), 380, 680, {size: 56, disp: false, p: prog(t, tq - .2, .5)});
    if (t > tq) s += `<rect x="${720}" y="${630}" width="${(64 * pop(t, tq, .35)).toFixed(1)}" height="${(64 * pop(t, tq, .35)).toFixed(1)}" fill="${K.gelb}" stroke="#111111" stroke-width="5" ${RIM}/>`;
    s += chalkText(T('z2'), 380, 800, {size: 56, disp: false, p: prog(t, tz - .2, .5)});
    for (let i = 0; i < 10; i++) {
      const k = pop(t, tz + .2 + i * .06, .25); if (k <= 0) continue;
      s += `<rect x="${380 + i * 30}" y="${832}" width="16" height="${(52 * k).toFixed(1)}" fill="${K.blau}" stroke="#111111" stroke-width="3.5" ${RIM}/>`;
    }
    s += chalkText(T('z3'), 380, 970, {size: 56, disp: false, p: prog(t, tg - .2, .5)});
    s += chalkText(T('heute'), 380, 1090, {size: 34, disp: false, color: K.gh, p: prog(t, tg + .3, .5)});
    return s;
  },
  loesung(t, b) {
    let s = chalkText(T('loesung'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const ts = kw('loesung', 'schritt'), tr = kw('loesung', 'rezept'), td = kw('loesung', 'drei');
    const steps = ['10 : 2 = 5', '5 · 5 = 25', '25 + 39 = 64', '√64 = 8', '8 − 5 = 3'];
    const span = Math.max(.4, (td - .3 - ts) / steps.length);
    steps.forEach((st, i) => {
      const a = ts - .1 + i * span;
      s += chalkText(st, 420, 560 + i * 92, {size: 56, p: prog(t, a, .45)});
      if (t > a + .45 && i < 4) s += chalkCheck(800, 530 + i * 92, prog(t, a + .45, .2), .6);
    });
    if (t > td - .2) {
      s += G(`translate(640 ${1110 + idle(t, 2.4, 5)}) scale(${pop(t, td - .2, .45)}) rotate(-4)`, chalkText(T('wurzel'), 0, 0, {size: 88, anchor: 'middle'}));
      s += stern(410, 1180, pop(t, td, .35)) + stern(880, 1170, pop(t, td + .1, .35)) + stern(880, 1010, pop(t, td + .2, .35));
    }
    s += place(200, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(CHWA, {...(t > td ? POSE.staunen : t > tr ? POSE.zeigen : POSE.denken), expr: t > td ? 'lachen' : 'denken', blink: blinkAt(t, 5)}));
    return s;
  },
  ziffern(t, b) {
    let s = chalkText(T('ziffern'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tz = kw('ziffern', 'zweit'), ti = kw('ziffern', 'indisch'), tn = kw('ziffern', 'null');
    const k = pop(t, Math.min(tz - .2, b.start + .2), .45);
    if (k > 0) s += G(`translate(640 ${700 + idle(t, 1.5, 4)}) scale(${(.9 * k).toFixed(3)})`, codex(1, LN(zeilen, 3.5) + ink('1 2 3', -68, 74) + ink('4 5 6', 68, 74), K.blau), RIM);
    s += chalkText(T('indisch'), 640, 900, {size: 44, disp: false, anchor: 'middle', p: prog(t, ti - .2, .4)});
    '123456789'.split('').forEach((d, i) => {
      const kk = pop(t, ti + i * .08, .3); if (kk <= 0) return;
      const x = 420 + (i % 5) * 100, y = 1010 + Math.floor(i / 5) * 100;
      s += G(`translate(${x} ${y + idle(t + i, 2.5, 4)}) scale(${kk})`, chalkText(d, 0, 0, {size: 72, anchor: 'middle'}));
    });
    if (t > tn - .2) {
      s += G(`translate(850 ${1110 + idle(t, 2, 5)}) scale(${pop(t, tn - .2, .45)}) rotate(${Math.sin(t * 2.5) * 6})`, chalkText('0', 0, 0, {size: 110, anchor: 'middle'}));
      s += stern(900, 990, pop(t, tn, .35)) + stern(780, 1180, pop(t, tn + .1, .35));
      s += chalkText(T('null'), 850, 1230, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tn + .1, .4)});
    }
    s += place(200, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(CHWA, {...(t > ti ? POSE.zeigenSeite : POSE.stehen), expr: t > tn ? 'lachen' : 'freundlich', blink: blinkAt(t, 6)}));
    return s;
  },
  latein(t, b) {
    let s = chalkText(T('latein'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tj = kw('latein', 'jh'), te = kw('latein', 'europa'), tu = kw('latein', 'uebersetzt');
    // links das arabische Buch, rechts das lateinische
    const k1 = pop(t, b.start + .15, .45);
    if (k1 > 0) s += G(`translate(240 ${700 + idle(t, 1.5, 4)}) scale(${(.6 * k1).toFixed(3)})`, codex(1, LN(zeilen, 3.5), K.gruen), RIM);
    s += chalkText(T('ar'), 240, 830, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .3, .4)});
    s += chalkArrow(370, 700, 590, 700, prog(t, te - .3, .5));
    // ein Buch fliegt über den Pfeil
    if (t > te - .2 && t < tu + .3) {
      const k = easeInOut(prog(t, te - .2, Math.max(.6, tu - te + .2)));
      s += G(`translate(${lerp(240, 720, k).toFixed(1)} ${(620 - Math.sin(k * Math.PI) * 110).toFixed(1)}) rotate(${k * 360}) scale(.32)`, codex(1, LN(zeilen, 3.5), K.gruen), RIM);
    }
    const k2 = pop(t, tu, .45);
    if (k2 > 0) {
      s += G(`translate(720 ${700 + idle(t, 1.7, 4)}) scale(${(.6 * k2).toFixed(3)})`, codex(1, LN(zeilen, 3.5), K.rot), RIM);
      s += chalkText(T('la'), 720, 830, {size: 44, disp: false, anchor: 'middle', p: prog(t, tu, .4)});
      s += stern(620, 600, pop(t, tu + .2, .35)) + stern(850, 620, pop(t, tu + .3, .35));
    }
    s += place(700, FLOOR + idle(t, 2, 2), .55 * pop(t, tj - .2, .45), figure(MOENCH, {...(t > tu ? POSE.staunen : POSE.halten), expr: t > tu ? 'staunen' : 'freundlich', blink: blinkAt(t, 7)}));
    s += place(250, FLOOR + idle(t, 2.2, 2), .55 * pop(t, b.start, .45), figure(CHWA, {...(t > te ? POSE.zeigenSeite : POSE.stehen), expr: 'freundlich', blink: blinkAt(t, 8)}));
    return s;
  },
  woerter(t, b) {
    let s = chalkText(T('woerter'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tj = kw('woerter', 'wjabr'), ta = kw('woerter', 'algebra2'), tn = kw('woerter', 'namen'), tr = kw('woerter', 'algoritmi'), tg = kw('woerter', 'algorithmus2');
    // linke Spalte: al-jabr → Algebra
    s += chalkText(T('jabr'), 260, 620, {size: 64, anchor: 'middle', p: prog(t, tj - .2, .45)});
    s += chalkArrow(260, 660, 260, 780, prog(t, ta - .5, .35));
    if (t > ta - .1) s += G(`translate(260 ${870 + idle(t, 2.2, 4)}) scale(${pop(t, ta - .1, .4)})`, chalkText(T('w1'), 0, 0, {size: 88, anchor: 'middle'}));
    // rechte Spalte: Algoritmi → Algorithmus
    if (t > tn - .1) s += G(`translate(700 ${600 + idle(t, 2.6, 4)}) scale(${pop(t, tn - .1, .4)})`, place(0, 0, .3, figure(CHWA, {...POSE.stehen, expr: 'zwinkern', blink: blinkAt(t, 10)})).replace(RIM, '') , RIM);
    s += chalkText('Algoritmi', 700, 700, {size: 64, anchor: 'middle', p: prog(t, tr - .2, .45)});
    s += chalkText(T('lat'), 700, 750, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tr + .2, .4)});
    s += chalkArrow(700, 780, 700, 860, prog(t, tg - .5, .35));
    if (t > tg - .1) s += G(`translate(700 ${950 + idle(t, 2.4, 4)}) scale(${pop(t, tg - .1, .4)})`, chalkText(T('w2'), 0, 0, {size: 64, anchor: 'middle'}));
    if (t > tg + .2) s += stern(560, 1030, pop(t, tg + .2, .35)) + stern(860, 1040, pop(t, tg + .3, .35)) + stern(400, 1000, pop(t, tg + .4, .35));
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const ta = kw('funfact', 'algebrista'), te = kw('funfact', 'einrenker'), tf = kw('funfact', 'fuegen');
    if (t > ta - .2) s += G(`translate(620 ${560 + idle(t, 2.2, 4)}) scale(${pop(t, ta - .2, .4)})`, chalkText(T('algebrista'), 0, 0, {size: 88, anchor: 'middle'}));
    s += chalkText(T('einrenker'), 620, 650, {size: 56, disp: false, anchor: 'middle', p: prog(t, te - .2, .5)});
    // gebrochener Knochen wird wieder zusammengefügt
    const gap = t < tf - .2 ? 40 + Math.sin(t * 6) * 4 : lerp(40, 0, easeInOut(prog(t, tf - .2, .5)));
    s += G(`translate(620 ${860 + idle(t, 2, 4)}) scale(${pop(t, b.start + .1, .45)})`, knochen(0, 0, gap, -8));
    if (t > tf + .3) {
      s += G(`translate(620 ${760}) scale(${pop(t, tf + .3, .35)})`, chalkText(T('klick'), 0, 0, {size: 56, disp: false, anchor: 'middle'}));
      s += stern(470, 800, pop(t, tf + .35, .35)) + stern(780, 920, pop(t, tf + .45, .35));
    }
    s += chalkText(T('fuegen'), 620, 1030, {size: 44, disp: false, anchor: 'middle', p: prog(t, tf - .4, .5)});
    s += place(220, FLOOR - 50 + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(BADER, {...(t > tf ? POSE.staunen : POSE.zeigenSeite), expr: t > tf ? 'lachen' : 'zwinkern', blink: blinkAt(t, 9)}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'algebra') - .1, 'pop', .6); add(kw('hook', 'algorithmus') - .1, 'pop', .6); add(kw('hook', 'mann') - .2, 'sparkle', .8);
  add(B.bagdad.start, 'chalk'); add(kw('bagdad', 'haus'), 'whoosh', .5); add(kw('bagdad', 'haus') + .4, 'chime', .6);
  add(B.buch.start, 'chalk'); add(kw('buch', 'buch') - .2, 'creak', .5); add(kw('buch', 'unbek'), 'hmm', .6); add(kw('buch', 'jabr') - .2, 'pop', .7);
  add(B.worte.start, 'chalk'); add(kw('worte', 'formeln') + .3, 'buzz', .5); add(kw('worte', 'wurzeln') + .2, 'plop', .5);
  add(B.loesung.start, 'chalk'); add(kw('loesung', 'schritt'), 'chalk', .7); add(kw('loesung', 'drei') - .2, 'ding', .8);
  add(B.ziffern.start, 'chalk'); add(kw('ziffern', 'indisch'), 'plop', .5); add(kw('ziffern', 'null') - .2, 'sparkle', .8);
  add(B.latein.start, 'chalk'); add(kw('latein', 'europa') - .2, 'whoosh', .6); add(kw('latein', 'uebersetzt'), 'stamp', .7);
  add(B.woerter.start, 'chalk'); add(kw('woerter', 'algebra2') - .1, 'ding', .7); add(kw('woerter', 'algorithmus2') - .1, 'chime', .8);
  add(B.funfact.start, 'chalk'); add(kw('funfact', 'algebrista') - .2, 'pop', .6); add(kw('funfact', 'fuegen') + .3, 'thud', .7); add(kw('funfact', 'fuegen') + .35, 'boing', .5);
}
