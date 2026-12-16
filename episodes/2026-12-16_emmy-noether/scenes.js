// Folge: Emmy Noether – Vorlesungen unter Hilberts Namen und der Noether-Satz (1918).
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (Deutschland, 1900–1920)
const EMMY = FIG.noether;
const HILBERT = {kleidung: 'anzug', farbe: K.braun, krawatte: K.gruen, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'kurz', bartFarbe: K.haarGrau, brille: true};
const PROF = {kleidung: 'anzug', farbe: K.blau, krawatte: K.rot, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'gross', bartFarbe: K.haarGrau};
const EINSTEIN = {kleidung: 'anzug', farbe: K.metall, krawatte: K.blau, haar: 'locken', haarFarbe: K.haarDunkel};

const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 150, anchor: 'middle'}));
// Kreide-Rahmen (Blatt/Schild) mit Strichfortschritt
const rahmen = (x, y, w, h, p) => chalkLine(`M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`, p, 6);
// kleines Strichmännchen für die Menge (Kreide), hervorgehoben = gelber Kopf
function koepfchen(x, y, s, hl) {
  if (s <= 0) return '';
  const r = 18 * s, hy = y - 34 * s;
  let o = hl ? C(x, hy.toFixed(1), (r * 1.15).toFixed(1), K.gelb, 4) : '';
  o += chalkLine(`M${x - r},${hy} A${r},${r} 0 1 0 ${x + r},${hy} A${r},${r} 0 1 0 ${x - r},${hy}`, 1, 6);
  o += chalkLine(`M${x - 26 * s},${y + 8 * s} Q${x},${y - 22 * s} ${x + 26 * s},${y + 8 * s}`, 1, 6);
  return o;
}
// Brief (Umschlag), Mitte x,y
const brief = (s = 1) => G(`scale(${s})`, R(-60, -40, 120, 80, 6, K.pergament) + LN('M-60,-40 L0,8 L60,-40', 4));
// Münze
const muenze = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, C(0, 0, 30, K.gelb, 5) + LN('M-10,-12 Q0,-20 10,-12 M0,-16 L0,16', 4), RIM);
// Blitz (Energie)
const blitz = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M10,-70 L-34,8 L-4,8 L-16,70 L34,-12 L4,-12 Z', K.gelb, 5), RIM);
// Wellen (Badeanstalt)
const wellen = (x1, x2, y, p) => { let d = `M${x1},${y}`; for (let x = x1; x < x2; x += 60) d += ` q15,-16 30,0 q15,16 30,0`; return chalkLine(d, p, 6); };
// Badeente
const ente = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M-44,0 Q-50,-34 -10,-30 Q-14,-70 18,-70 Q44,-70 42,-44 L62,-38 L42,-28 Q50,-6 40,6 Q0,20 -44,0 Z', K.gelb, 5) + C(22, -52, 4.5, '#111111', 0), RIM);
// Kalenderblatt mit Überschrift (Kreide) und Inhalt
function kalender(x, y, s, kopf, inhalt, p) {
  if (s <= 0) return '';
  let r = R(-120, -110, 240, 220, 10, '#ffffff', 5, 'fill-opacity=".1" stroke="#F4F4F0"');
  r += R(-120, -110, 240, 56, 10, K.rot, 5) + C(-60, -110, 9, K.metall, 4) + C(60, -110, 9, K.metall, 4);
  return G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, r, RIM) +
    chalkText(kopf, x, y - 70 * s, {size: 40, disp: false, anchor: 'middle', p: s >= 1 ? p : 0}) +
    chalkText(inhalt, x, y + 40 * s, {size: 46, anchor: 'middle', p: s >= .95 ? p : 0});
}
// Drehende Scheibe mit Speichen (Symmetrie), Mitte x,y
function rad(x, y, r, ang, p) {
  let s = chalkLine(`M${x - r},${y} A${r},${r} 0 1 0 ${x + r},${y} A${r},${r} 0 1 0 ${x - r},${y}`, p, 8);
  if (p >= 1) for (let i = 0; i < 6; i++) {
    const a = ang + i * Math.PI / 3;
    s += chalkLine(`M${x},${y} L${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`, 1, 6);
  }
  if (p >= 1) s += C(x, y, 12, K.gelb, 4);
  return s;
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 80, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 88, {size: 80, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tv = kw('hook', 'vorl'), tf = Math.min(kw('hook', 'fremd'), b.end - .7);
    // Tafel mit Namensschild
    s += G(`translate(650 880)`, tafel(1.3 * pop(t, .1, .4)), RIM);
    if (t > .3) s += chalkText(T('schild'), 650, 895, {size: 52, anchor: 'middle', p: prog(t, Math.min(.4, tv - .3), .6)});
    if (t > tf - .1) {
      s += chalkCross(650, 880, 100, prog(t, tf - .1, .4));
      s += frage(830, 760 + idle(t, 3, 5), pop(t, tf + .1, .4), 10);
    }
    s += place(230, FLOOR + idle(t, 2, 2), .56 * pop(t, .05, .4), figure(EMMY, {...(t > tv ? POSE.zeigenSeite : POSE.stehen), expr: t > tf ? 'verwirrt' : 'freundlich', blink: blinkAt(t, 1)}));
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tt = kw('ort', 'tausend'), tfr = kw('ort', 'frauen'), te = Math.min(kw('ort', 'emmy'), b.end - .8);
    // Menge: 6 Reihen × 7 Köpfchen
    const hl = [[1, 4], [4, 1]];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
      const isW = hl.some(h => h[0] === r && h[1] === c);
      const x = 400 + c * 74, y = 560 + r * 92;
      const sc = pop(t, b.start + .05 + (r * 7 + c) * .02, .3) * (isW && t > tfr ? 1 + .25 * pop(t, tfr, .3) : 1);
      s += koepfchen(x, y + 30, sc, isW && t > tfr);
    }
    s += chalkText(T('zahl'), X0, 470, {size: 52, disp: false, p: prog(t, tt - .2, .5)});
    if (t > tfr) s += chalkText(T('frauen'), X0, 540, {size: 52, disp: false, p: prog(t, tfr, .5)});
    // Emmy tritt vor
    if (t > te - .3) {
      s += place(230, FLOOR + idle(t, 2, 2), .48 * pop(t, te - .3, .4), figure(EMMY, {...POSE.zeigen, expr: 'lachen', blink: blinkAt(t, 2)}));
      s += chalkText(T('emmy'), 230, 920, {size: 56, anchor: 'middle', p: prog(t, te, .4)});
      s += chalkArrow(300, 980, 430, 945, prog(t, te + .2, .4), 6);
    }
    return s;
  },
  ruf(t, b) {
    let s = chalkText(T('t3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('ruf', 'hilbert'), tg = kw('ruf', 'goett'), ten = kw('ruf', 'energie'), tei = Math.min(kw('ruf', 'einstein'), b.end - .8);
    s += chalkText(T('einl'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, Math.max(b.start + .3, th - .2), .6)});
    s += place(220, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start + .05, .4), figure(HILBERT, {...(t > tg ? POSE.zeigenSeite : POSE.stehen), expr: 'freundlich', blink: blinkAt(t, 3)}));
    s += chalkText(T('hilbert'), 220, 920, {size: 44, disp: false, anchor: 'middle', p: prog(t, th, .4)});
    // Emmy kommt von rechts
    const walk = prog(t, tg - .4, .9), hop = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 9)) * 10 : 0;
    s += place(lerp(960, 720, easeInOut(walk)), FLOOR - hop, .48 * pop(t, b.start + .2, .4), figure(EMMY, {...(t > ten ? POSE.denken : POSE.stehen), expr: t > ten ? 'denken' : 'freundlich', blink: blinkAt(t, 4)}));
    // Energie-Rätsel
    if (t > ten - .2) {
      s += chalkText(T('energie'), 560, 620, {size: 72, anchor: 'middle', p: prog(t, ten - .2, .5)});
      s += blitz(560, 750 + idle(t, 3, 4), .8 * pop(t, ten, .35));
    }
    if (t > tei - .2) {
      s += chalkText(T('rel'), 560, 890, {size: 44, disp: false, anchor: 'middle', p: prog(t, tei - .2, .5)});
      s += chalkUnderline(560 - tw(T('rel'), 44, false) / 2, 560 + tw(T('rel'), 44, false) / 2, 910, prog(t, tei + .3, .3));
    }
    return s;
  },
  nein(t, b) {
    let s = chalkText(T('t4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tp = kw('nein', 'prof'), td = kw('nein', 'dozentin'), th = kw('nein', 'hilbert4'), tb = Math.min(kw('nein', 'bad'), b.end - .9);
    const vorher = t < th - .2;
    if (vorher) {
      s += place(300, FLOOR + idle(t, 2, 2), .54 * pop(t, b.start + .05, .4), figure(PROF, {...POSE.halten, expr: t > td ? 'verwirrt' : 'denken', tilt: t > td ? -6 : 0, blink: blinkAt(t, 5)}));
      s += chalkText(T('prof'), 300, 920, {size: 44, disp: false, anchor: 'middle', p: prog(t, tp - .1, .4)});
      s += chalkText('?', 700, 820, {size: 110, anchor: 'middle', p: prog(t, b.start + .3, .4)});
      if (t > td) s += chalkCross(700, 860, 110, prog(t, td, .5));
    } else {
      s += place(230, FLOOR + idle(t, 2, 2), .54 * pop(t, th - .2, .4), figure(HILBERT, {...(t > tb ? POSE.staunen : POSE.zeigenSeite), expr: t > tb ? 'lachen' : 'freundlich', blink: blinkAt(t, 6)}));
      // Sprechblase mit Zitat
      const bp = pop(t, th, .4);
      s += G(`translate(560 600) scale(${bp.toFixed(3)})`, P('M-330,-90 Q-330,-130 -290,-130 L290,-130 Q330,-130 330,-90 L330,60 Q330,100 290,100 L-120,100 L-200,170 L-180,100 L-290,100 Q-330,100 -330,60 Z', '#ffffff', 5, 'fill-opacity=".12" stroke="#F4F4F0"'));
      const zl = wrap(T('zitat'), 56, true, 600);
      zl.forEach((l, i) => s += chalkText(l, 560, 570 + i * 66 - (zl.length - 1) * 20, {size: 56, anchor: 'middle', p: prog(t, th + .2 + i * .4, .6)}));
      s += chalkText(T('sage'), X0, 820, {size: 34, disp: false, color: K.gh, p: prog(t, th + .6, .5)});
      if (t > tb - .2) {
        s += wellen(520, 900, 1180, prog(t, tb - .2, .6));
        s += wellen(550, 880, 1235, prog(t, tb, .6));
        s += ente(700, 1160 + Math.sin(t * 4) * 6, pop(t, tb, .4));
      }
    }
    return s;
  },
  name(t, b) {
    let s = chalkText(T('t5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('name', 'hilberts'), tu = Math.min(kw('name', 'unter'), b.end - 1);
    s += rahmen(X0 + 10, 420, 830, 420, prog(t, b.start + .05, .6));
    s += chalkText(T('sem'), 480, 510, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .3, .6)});
    s += G(`translate(480 650) scale(${pop(t, th - .1, .4).toFixed(3)})`, chalkText(T('prof2'), 0, 0, {size: 88, anchor: 'middle'}));
    if (t > th + .3) s += chalkUnderline(480 - tw(T('prof2'), 88, true) / 2, 480 + tw(T('prof2'), 88, true) / 2, 675, prog(t, th + .3, .4));
    s += chalkText(T('mit'), 480, 780, {size: 34, disp: false, anchor: 'middle', p: prog(t, tu - .1, .7)});
    if (t > tu + .5) s += chalkArrow(560, 990, 600, 810, prog(t, tu + .5, .4), 6);
    s += place(480, FLOOR + idle(t, 2, 2), .46 * pop(t, b.start + .2, .4), figure(EMMY, {...(t > tu ? POSE.zeigen : POSE.stehen), expr: t > tu ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 7)}));
    return s;
  },
  satz(t, b) {
    let s = chalkText(T('t6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tbw = kw('satz', 'beweist'), ts = kw('satz', 'sym'), te = Math.min(kw('satz', 'erh'), b.end - .8);
    // Symmetrie: drehendes Rad
    s += rad(330, 720, 140, t * 1.5, prog(t, ts - .4, .6));
    s += chalkText(T('sym'), 330, 960, {size: 56, anchor: 'middle', p: prog(t, ts - .2, .5)});
    s += chalkArrow(500, 730, 610, 730, prog(t, ts + .4, .4), 8);
    // Erhaltung: gefüllter Krug mit Haken
    if (t > te - .4) {
      s += G(`translate(760 800) scale(${pop(t, te - .4, .4).toFixed(3)})`, R(-80, -120, 160, 200, 20, '#ffffff', 5, 'fill-opacity=".15"') + R(-74, -60, 148, 134, 16, K.gelb, 0, 'fill-opacity=".85"'), RIM);
      s += chalkText(T('erh'), 760, 960, {size: 56, anchor: 'middle', p: prog(t, te - .2, .5)});
      s += chalkCheck(860, 640, prog(t, te + .2, .4));
    }
    s += place(190, FLOOR + idle(t, 2, 2), .44 * pop(t, b.start + .05, .4), figure(EMMY, {...(t > tbw ? POSE.zeigen : POSE.denken), expr: t > te ? 'lachen' : 'denken', blink: blinkAt(t, 8)}));
    return s;
  },
  energie(t, b) {
    let s = chalkText(T('t7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('energie', 'heute'), tm = kw('energie', 'morgen'), te = Math.min(kw('energie', 'energie7'), b.end - 1.2);
    s += kalender(260, 620, pop(t, Math.max(b.start + .1, th - .3), .4), T('heute'), T('gesetz'), prog(t, th, .5));
    s += kalender(720, 620, pop(t, tm - .3, .4), T('morgen'), T('gesetz'), prog(t, tm, .5));
    s += chalkText('=', 490, 650, {size: 110, anchor: 'middle', p: prog(t, tm + .3, .4)});
    if (t > te - .3) {
      s += blitz(490, 960 + idle(t, 3, 4), 1.1 * pop(t, te - .3, .4));
      s += chalkText(T('ebleibt'), 490, 1140, {size: 56, anchor: 'middle', p: prog(t, te - .1, .5)});
      [[300, 920, 0], [690, 980, .15]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, te + .2 + d, .35)));
    }
    return s;
  },
  einstein(t, b) {
    let s = chalkText(T('t8'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tsc = kw('einstein', 'schreibt'), tg = kw('einstein', 'garde'), tl = Math.min(kw('einstein', 'lernen'), b.end - .7);
    // Zitat
    const zl = wrap(T('zitat2'), 52, true, 840);
    zl.forEach((l, i) => s += chalkText(l, X0, 450 + i * 64, {size: 52, p: prog(t, tg - .4 + i * .5, .6)}));
    s += chalkText(T('sinn'), X0, 450 + zl.length * 64, {size: 34, disp: false, color: K.gh, p: prog(t, tg + .4, .4)});
    s += place(220, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .05, .4), figure(EINSTEIN, {...POSE.geben, lProp: brief(.5), expr: t > tg ? 'lachen' : 'freundlich', blink: blinkAt(t, 9)}));
    // fliegender Brief
    if (t > tsc && t < tsc + 1.2) {
      const k = easeInOut(prog(t, tsc, 1.1));
      s += G(`translate(${lerp(330, 640, k).toFixed(1)} ${(lerp(1030, 980, k) - Math.sin(k * Math.PI) * 120).toFixed(1)}) rotate(${(k * 20).toFixed(1)})`, brief(.7), RIM);
    }
    s += place(770, FLOOR + idle(t + 1, 2, 2), .46 * pop(t, b.start + .3, .4), figure(EMMY, {...(t > tl ? POSE.staunen : POSE.stehen), expr: t > tl ? 'lachen' : 'freundlich', blink: blinkAt(t, 10)}));
    if (t > tl) [[640, 930, 0], [900, 880, .15]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, tl + d, .35)));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tj = kw('pointe', 'j1919'), te = kw('pointe', 'eigen'), tg = Math.min(kw('pointe', 'gehalt'), b.end - 1.6);
    s += chalkText(T('j1919'), X0, 450, {size: 56, p: prog(t, tj - .2, .6)});
    if (t > te) s += chalkCheck(X0 + tw(T('j1919'), 56, true) + 20, 440, prog(t, te, .4));
    if (t > tg - .3) {
      s += chalkText(T('gehalt'), X0, 560, {size: 56, p: prog(t, tg - .3, .6)});
      [[600, 0], [690, .2], [780, .4]].forEach(([x, d]) => {
        const k = prog(t, tg + d, .5);
        s += muenze(x, lerp(640, 1190, easeOut(k)), pop(t, tg + d, .3));
      });
    }
    s += place(260, FLOOR - 75 + idle(t, 2, 2), .44 * pop(t, b.start + .1, .4), figure(EMMY, {...(t > tg ? POSE.staunen : t > te ? POSE.zeigen : POSE.stehen), expr: t > tg ? 'staunen' : t > te ? 'lachen' : 'freundlich', blink: blinkAt(t, 11)}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'fremd'), B.hook.end - .7) - .1, 'buzz', .4); add(Math.min(kw('hook', 'fremd'), B.hook.end - .7) + .1, 'hmm', .5);
  add(B.ort.start, 'chalk'); add(B.ort.start + .1, 'pop', .4); add(kw('ort', 'frauen'), 'ding', .5); add(Math.min(kw('ort', 'emmy'), B.ort.end - .8) - .3, 'boing', .5);
  add(B.ruf.start, 'chalk'); add(kw('ruf', 'goett') - .4, 'whoosh', .5); add(kw('ruf', 'energie'), 'zip', .5);
  add(B.nein.start, 'chalk'); add(kw('nein', 'dozentin'), 'buzz', .5); add(kw('nein', 'hilbert4'), 'pop', .6); add(Math.min(kw('nein', 'bad'), B.nein.end - .9), 'splash', .5);
  add(B.name.start, 'chalk'); add(kw('name', 'hilberts') - .1, 'stamp', .6); add(Math.min(kw('name', 'unter'), B.name.end - 1), 'chalk', .6);
  add(B.satz.start, 'chalk'); add(kw('satz', 'sym') - .4, 'whoosh', .4); add(Math.min(kw('satz', 'erh'), B.satz.end - .8) + .2, 'ding', .6);
  add(B.energie.start, 'chalk'); add(kw('energie', 'morgen') - .3, 'pop', .5); add(Math.min(kw('energie', 'energie7'), B.energie.end - 1.2) - .3, 'sparkle', .6);
  add(B.einstein.start, 'chalk'); add(kw('einstein', 'schreibt'), 'whoosh', .5); add(Math.min(kw('einstein', 'lernen'), B.einstein.end - .7), 'gasp', .4);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'eigen'), 'ding', .5); add(Math.min(kw('pointe', 'gehalt'), B.pointe.end - 1.6), 'coin', .6); add(Math.min(kw('pointe', 'gehalt'), B.pointe.end - 1.6) + .4, 'coin', .5);
}
