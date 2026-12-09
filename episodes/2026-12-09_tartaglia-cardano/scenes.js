// Folge: Tartaglia gegen Cardano – der Streit um die kubische Gleichung. Eine Funktion pro Beat-ID aus episode.json.
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (italienische Renaissance, 16. Jh.: lange Gewänder mit Gürtel)
const TARTAGLIA = {kleidung: 'gewand', farbe: K.blau, guertel: K.braun, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'voll', bartFarbe: K.haarDunkel};
const NICCOLO = {kleidung: 'gewand', farbe: K.blau, guertel: K.braun, haar: 'kurz', haarFarbe: K.haarDunkel};   // als Junge, ohne Bart
const FIOR = {kleidung: 'gewand', farbe: K.gruen, guertel: K.senf, haar: 'locken', haarFarbe: K.haarBraun};
const CARDANO = {kleidung: 'gewand', farbe: K.rot, guertel: K.senf, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};
const FERRARI = {kleidung: 'gewand', farbe: K.orange, guertel: K.braun, haar: 'locken', haarFarbe: K.haarDunkel};

// Figur gespiegelt (schaut nach links), Füsse bei x
const flip = (x, svg) => G(`translate(${2 * x} 0) scale(-1 1)`, svg);
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// erhobene Schwurhand, Mitte 0,0
const handHoch = (s = 1) => G(`scale(${s})`, [-31, -15, 1, 17].map((x, i) => R(x, [-66, -78, -76, -64][i], 15, 70, 7.5, K.haut, 4.5)).join('') +
  E(-40, 14, 11, 24, K.haut, 4.5, 'transform="rotate(-35 -40 14)"') + R(-36, -14, 72, 66, 26, K.haut) + R(-32, 46, 64, 26, 8, K.creme));
// Vorhängeschloss (Geheimnis), Mitte 0,0
const schloss = (s = 1) => G(`scale(${s})`,
  `<path d="M-26,-6 L-26,-36 Q-26,-64 0,-64 Q26,-64 26,-36 L26,-6" fill="none" stroke="#111111" stroke-width="20" stroke-linecap="round"/><path d="M-26,-6 L-26,-36 Q-26,-64 0,-64 Q26,-64 26,-36 L26,-6" fill="none" stroke="${K.metall}" stroke-width="10" stroke-linecap="round"/>` +
  R(-44, -14, 88, 70, 12, K.gelb) + C(0, 14, 9, '#111111', 0) + R(-4, 16, 8, 22, 3, '#111111', 0));
// Schreibfeder, Spitze unten, Mitte 0,0
const feder = (s = 1) => G(`scale(${s})`, P('M0,-90 Q34,-60 18,10 L4,40 L-4,40 Q-22,-10 0,-90 Z', K.creme, 4.5) + LN('M2,-70 Q6,-10 0,70', 4) + P('M-4,40 L4,40 L0,70 Z', K.gd, 3.5));
// zwei gekreuzte Federn (Duell)
const federDuell = (s = 1) => G(`scale(${s})`, G('rotate(-32)', feder()) + G('rotate(32)', feder()));
// Heft / Notizbuch aufgeschlagen, Mitte 0,0
const heft = (s = 1) => G(`scale(${s})`, P('M0,-70 Q-60,-86 -120,-70 L-120,70 Q-60,54 0,70 Z', K.pergament) + P('M0,-70 Q60,-86 120,-70 L120,70 Q60,54 0,70 Z', K.pergament) +
  LN('M-100,-40 L-24,-40 M-100,-14 L-30,-14 M-100,12 L-24,12 M-100,38 L-50,38 M24,-40 L100,-40 M24,-14 L90,-14 M24,12 L100,12', 3.5));
// Buch zu (Ars Magna), Mitte 0,0 – Titel separat als Kreide
const buch = (s = 1) => G(`scale(${s})`, R(-96, -124, 192, 248, 10, K.creme) + R(-104, -132, 184, 248, 10, K.rot) + R(-104, -132, 26, 248, 8, K.braun, 4.5) + R(-80, -106, 152, 66, 6, K.rot, 4));
// Kreide-Mondsichel
const mond = (x, y, r, p) => chalkLine(`M${x + r * .2},${y - r} A${r},${r} 0 1 0 ${x + r * .2},${y + r} A${r * .78},${r * .78} 0 1 1 ${x + r * .2},${y - r}`, p, 8);
// Kreide-Uhr
const uhr = (x, y, r, p, t) => chalkLine(`M${x},${y - r} A${r},${r} 0 1 1 ${x - .1},${y - r}`, p, 8) +
  (p >= 1 ? chalkLine(`M${x},${y} L${(x + Math.sin(t * 5) * r * .7).toFixed(1)},${(y - Math.cos(t * 5) * r * .7).toFixed(1)}`, 1, 7) + chalkLine(`M${x},${y} L${x + r * .45},${y}`, 1, 7) : '');
// Ärger-Zacken über einem Kopf
const zacken = (x, y, p) => chalkLine(`M${x - 40},${y} l10,-22 l10,16 l10,-22`, p, 7) + chalkLine(`M${x + 10},${y - 8} l10,-22 l10,16 l10,-22`, clamp(p * 1.3 - .3), 7);
// Turm (Kreide) für Brescia
const turm = (x, base, w, h, p) => chalkLine(`M${x},${base} L${x},${base - h} L${x + w * .2},${base - h} L${x + w * .2},${base - h + 18} L${x + w * .4},${base - h + 18} L${x + w * .4},${base - h} L${x + w * .6},${base - h} L${x + w * .6},${base - h + 18} L${x + w * .8},${base - h + 18} L${x + w * .8},${base - h} L${x + w},${base - h} L${x + w},${base}`, p, 7);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const ts = kw('hook', 'schwur'), tg = kw('hook', 'geheim'), td = kw('hook', 'duell'), tf = kw('hook', 'formel');
    const y0 = TITLE_Y + (lines.length - 1) * 92 + 160;
    // Schwur (Hand hoch), Geheimnis (Schloss), Duell (Federn)
    s += G(`translate(220 ${y0 + idle(t, 2.2, 5)}) scale(${pop(t, Math.min(ts, .3), .4).toFixed(3)}) rotate(${(Math.sin(t * 3) * 5).toFixed(1)})`, handHoch(1), RIM);
    s += G(`translate(${CX} ${y0 + idle(t, 2.5, 5)}) scale(${pop(t, tg - .1, .4).toFixed(3)})`, schloss(1.1), RIM);
    s += G(`translate(760 ${y0 + idle(t, 2.8, 5)}) scale(${pop(t, td - .1, .4).toFixed(3)})`, federDuell(.95), RIM);
    // Die Formel
    if (t > tf - .7) {
      s += chalkText(T('formel'), CX, y0 + 190, {size: 96, anchor: 'middle', p: prog(t, tf - .7, .55)});
      const w = tw(T('formel'), 96, true);
      s += chalkUnderline(CX - w / 2, CX + w / 2, y0 + 222, prog(t, tf - .1, .4));
      s += G(`translate(${CX + w / 2 + 60} ${y0 + 160 + idle(t, 3, 5)}) scale(${pop(t, tf, .4)}) rotate(${Math.sin(t * 2) * 8})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
    }
    // Die beiden Streithähne
    s += place(180, FLOOR + idle(t, 2, 2), .44 * pop(t, .1, .4), figure(TARTAGLIA, {...(t > tf ? POSE.zeigen : POSE.stehen), expr: t > td ? 'verwirrt' : 'freundlich', blink: blinkAt(t, 1)}));
    s += flip(800, place(800, FLOOR + idle(t + 1, 2, 2), .44 * pop(t, .25, .4), figure(CARDANO, {...(t > tf ? POSE.zeigen : POSE.stehen), expr: t > td ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 2)})));
    return s;
  },
  tartaglia(t, b) {
    let s = chalkText(T('ort1'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    s += chalkText(T('name_n'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, b.start + .5, .6)});
    const tsb = kw('tartaglia', 'saebel'), tn = kw('tartaglia', 'tname'), tst = kw('tartaglia', 'stotter');
    // Brescia: Türme
    [[560, 70, 230], [650, 90, 320], [760, 70, 250], [840, 60, 190]].forEach((q, i) => s += turm(q[0], 1250, q[1], q[2], prog(t, b.start + .1 + i * .15, .5)));
    // Säbelhieb: Kreide-Schwung + Stern (keine Wunde zeigen)
    if (t > tsb - .15) {
      s += chalkLine('M180,820 Q330,760 420,900', prog(t, tsb - .15, .25), 10) + chalkLine('M200,850 Q320,800 390,900', prog(t, tsb - .05, .25), 6);
      s += stern(330, 960, pop(t, tsb + .1, .3) * (1 - prog(t, tsb + .9, .3)));
    }
    // Name und Bedeutung
    if (t > tn - .2) {
      s += chalkText(T('tname'), 610, 660, {size: 88, anchor: 'middle', p: prog(t, tn - .2, .6)});
      s += chalkUnderline(450, 770, 690, prog(t, tn + .4, .4));
    }
    s += chalkText(T('stotter'), 610, 770, {size: 56, disp: false, anchor: 'middle', p: prog(t, tst - .15, .5)});
    const hit = t > tsb && t < tsb + .8;
    s += place(300 + (hit ? Math.sin(t * 40) * 6 : 0), FLOOR + idle(t, 2, 2), .42 * pop(t, b.start, .4), figure(NICCOLO, {...(t > tst ? POSE.denken : hit ? POSE.staunen : POSE.stehen), expr: t > tst ? 'denken' : t > tsb ? 'verwirrt' : 'freundlich', tilt: hit ? -8 : 0, blink: blinkAt(t, 3)}));
    return s;
  },
  duell(t, b) {
    let s = chalkText(T('duell_t'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tf = kw('duell', 'fior'), td = kw('duell', 'duell2'), tg = kw('duell', 'geheim2'), tx = kw('duell', 'x3');
    s += chalkText(T('name_f'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tf - .1, .6)});
    // gekreuzte Federn
    if (t > td - .2) s += G(`translate(${CX} ${880 + idle(t, 2.4, 6)}) scale(${pop(t, td - .2, .4).toFixed(3)}) rotate(${Math.sin(t * 3) * 4})`, federDuell(1.15), RIM);
    // Geheimformel mit Schloss
    if (t > tg - .3) {
      s += chalkText(T('formel'), CX, 650, {size: 88, anchor: 'middle', p: prog(t, tg - .3, .6)});
      s += G(`translate(${CX + 335} ${640 + idle(t, 2.6, 5)}) scale(${pop(t, tg + .1, .4).toFixed(3)}) rotate(10)`, schloss(.85), RIM);
      s += chalkText(T('geheim'), CX + 335, 760, {size: 44, disp: false, anchor: 'middle', p: prog(t, tg + .3, .4)});
    }
    if (t > tx - .1) {
      const w = tw('x³', 88, true), x0 = CX - tw(T('formel'), 88, true) / 2;
      s += chalkLine(`M${x0 - 14},650 A${w / 2 + 26},60 0 1 1 ${x0 - 13},652`, prog(t, tx - .1, .5), 7);
    }
    s += place(190, FLOOR + idle(t, 2, 2), .48 * pop(t, b.start, .4), figure(TARTAGLIA, {...(t > td ? POSE.zeigenSeite : POSE.stehen), expr: t > tg ? 'staunen' : 'freundlich', blink: blinkAt(t, 4)}));
    s += flip(790, place(790, FLOOR + idle(t + 1, 2, 2), .48 * pop(t, tf - .2, .4), figure(FIOR, {...(t > tg ? POSE.halten : POSE.zeigenSeite), expr: t > tg ? 'zwinkern' : 'lachen', blink: blinkAt(t, 5)})));
    return s;
  },
  nacht(t, b) {
    let s = chalkText(T('ort_n'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('nacht', 'nacht'), tsf = kw('nacht', 'selbst'), td = kw('nacht', 'dreissig'), th = kw('nacht', 'stunden');
    s += mond(820, 470, 50, prog(t, Math.min(tn - .2, b.start + .2), .5));
    s += stern(700, 440, pop(t, tn, .3) * .7) + stern(890, 600, pop(t, tn + .15, .3) * .6);
    // Idee!
    if (t > tsf - .2) s += G(`translate(240 ${870 + idle(t, 3, 6)}) scale(${pop(t, tsf - .2, .4).toFixed(3)})`, bulb(.9), RIM);
    // 30 Aufgaben abhaken
    s += chalkText(T('aufg'), 670, 620, {size: 56, disp: false, anchor: 'middle', p: prog(t, td - .3, .5)});
    for (let i = 0; i < 30; i++) {
      const cx = 470 + (i % 6) * 70, cy = 680 + Math.floor(i / 6) * 70;
      const a = td + i * Math.max(.04, (th - td) / 32);
      if (t > a) s += chalkCheck(cx, cy + 10, prog(t, a, .2), .55);
    }
    // Uhr: unter zwei Stunden
    if (t > th - .5) {
      s += uhr(520, 1110, 52, prog(t, th - .5, .4), t);
      s += chalkText(T('zeit'), 592, 1130, {size: 56, p: prog(t, th - .35, .45)});
      s += stern(880, 1050, pop(t, th + .4, .35));
    }
    s += place(240, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(TARTAGLIA, {...(t > th ? POSE.staunen : t > tsf ? POSE.zeigen : POSE.denken), expr: t > th ? 'lachen' : t > tsf ? 'staunen' : 'denken', blink: blinkAt(t, 6)}));
    return s;
  },
  cardano(t, b) {
    let s = chalkText(T('ort2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tc = kw('cardano', 'cname'), tsw = kw('cardano', 'schwoert'), tv = kw('cardano', 'verraet'), tg = kw('cardano', 'gedicht');
    s += chalkText(T('name_c'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tc - .1, .6)});
    // „Ich schwöre!“
    if (t > tsw - .1) s += G(`translate(640 ${650 + idle(t, 2.5, 4)}) scale(${pop(t, tsw - .1, .4).toFixed(3)}) rotate(-4)`, chalkText(T('schwur'), 0, 0, {size: 64, anchor: 'middle'}));
    // Gedicht auf der Schriftrolle
    const tg0 = Math.min(tg - .3, tv + .2);
    if (t > tg0) {
      s += G(`translate(${CX} ${860 + idle(t, 2.2, 5)}) scale(${(1.15 * pop(t, tg0, .45)).toFixed(3)}) rotate(-3)`, schriftrolle(1), RIM);
      s += chalkText(T('vers'), CX, 1010, {size: 34, disp: false, anchor: 'middle', p: prog(t, tg0 + .3, .6)});
      s += stern(CX - 150, 780, pop(t, tg + .3, .35)) + stern(CX + 140, 940, pop(t, tg + .45, .35));
    }
    s += place(200, FLOOR + idle(t, 2, 2), .48 * pop(t, b.start, .4), figure(TARTAGLIA, {...(t > tv ? POSE.zeigenSeite : POSE.denken), lProp: '', expr: t > tv ? 'denken' : 'verwirrt', blink: blinkAt(t, 7)}));
    s += flip(790, place(790, FLOOR + idle(t + 1, 2, 2), .48 * pop(t, tc - .3, .4), figure(CARDANO, {...(t > tsw && t < tv ? POSE.zeigen : t > tg ? POSE.staunen : POSE.stehen), expr: t > tg ? 'lachen' : 'freundlich', blink: blinkAt(t, 8)})));
    return s;
  },
  bologna(t, b) {
    let s = chalkText(T('ort3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('bologna', 'heft'), tf = kw('bologna', 'ferro'), td = kw('bologna', 'drin');
    // Heft von del Ferro
    if (t > th - .2) s += G(`translate(640 ${900 + idle(t, 2.4, 4)}) scale(${(1.25 * pop(t, th - .2, .4)).toFixed(3)})`, heft(1), RIM);
    s += chalkText(T('name_d'), 640, 1060, {size: 44, disp: false, anchor: 'middle', p: prog(t, tf - .2, .5)});
    s += chalkText(T('ferro_note'), 640, 1110, {size: 34, disp: false, anchor: 'middle', p: prog(t, tf + .2, .5)});
    // Die Formel steht schon drin
    if (t > td - .3) {
      s += chalkText(T('formel'), 640, 720, {size: 72, anchor: 'middle', p: prog(t, td - .3, .5)});
      s += chalkArrow(640, 790, 640, 760, prog(t, td, .3), 7);
      s += chalkCheck(850, 690, prog(t, td + .3, .3), .8);
      s += stern(440, 640, pop(t, td + .4, .35)) + stern(880, 820, pop(t, td + .55, .35));
    }
    s += place(200, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start, .4), figure(CARDANO, {...(t > td ? POSE.staunen : t > th ? POSE.zeigenSeite : POSE.stehen), expr: t > td ? 'staunen' : 'freundlich', blink: blinkAt(t, 9)}));
    return s;
  },
  buch(t, b) {
    let s = chalkText(T('ort4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tdr = kw('buch', 'druckt'), ta = kw('buch', 'ars'), tb = kw('buch', 'beide'), tt = kw('buch', 'tobt');
    // Ars Magna
    if (t > tdr - .2) {
      const k = pop(t, tdr - .2, .4);
      s += G(`translate(610 ${790 + idle(t, 2.2, 4)}) scale(${(1.2 * k).toFixed(3)})`, buch(1), RIM);
      s += chalkText(T('ars'), 605, 718 + idle(t, 2.2, 4), {size: 34, anchor: 'middle', p: prog(t, ta - .1, .4)});
    }
    // beide Namen
    if (t > tb - .2) {
      [[T('credit1'), 1020], [T('credit2'), 1090]].forEach((q, i) => {
        s += chalkText(q[0], 520, q[1], {size: 44, disp: false, p: prog(t, tb - .2 + i * .25, .4)});
        s += chalkCheck(760, q[1] - 34, prog(t, tb + .2 + i * .25, .3), .6);
      });
    }
    // Tartaglia tobt
    const angry = t > tt - .1;
    if (angry) s += zacken(190, 980 + idle(t, 6, 3), prog(t, tt - .1, .3)) + G(`translate(320 ${920 + idle(t, 5, 4)}) scale(${pop(t, tt, .3)})`, chalkText('!!', 0, 0, {size: 88, anchor: 'middle'}));
    s += place(190 + (angry ? Math.sin(t * 30) * 5 : 0), FLOOR + idle(t, 2, 2), .48 * pop(t, b.start, .4), figure(TARTAGLIA, {...(angry ? POSE.staunen : POSE.stehen), expr: angry ? 'verwirrt' : 'staunen', schweiss: angry, blink: blinkAt(t, 10)}));
    return s;
  },
  ferrari(t, b) {
    let s = chalkText(T('ort5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const td = kw('ferrari', 'fduell'), tf = kw('ferrari', 'fname'), tn = kw('ferrari', 'nacht2'), tr = kw('ferrari', 'reist');
    s += chalkText(T('name_fe'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tf - .1, .6)});
    if (t > td - .2) s += G(`translate(${CX} ${860 + idle(t, 2.4, 6)}) scale(${pop(t, td - .2, .4).toFixed(3)})`, federDuell(1.05), RIM);
    // Nacht: Mond
    if (t > tn - .3) s += mond(800, 640, 46, prog(t, tn - .3, .5)) + stern(680, 600, pop(t, tn, .3) * .6);
    // Tartaglia geht – rennt nach links aus dem Bild
    const k = easeIn(prog(t, Math.min(tr, tn) - .1, 1.0)), tx = lerp(220, -260, k);
    if (k > 0 && k < 1) s += chalkLine(`M${tx + 120},1120 L${tx + 260},1120 M${tx + 130},1170 L${tx + 300},1170 M${tx + 120},1220 L${tx + 240},1220`, 1, 6);
    s += flip(tx, place(tx, FLOOR + idle(t, 2, 2), .48 * pop(t, b.start, .4), figure(TARTAGLIA, {...(k > 0 ? POSE.staunen : POSE.zeigenSeite), expr: k > 0 ? 'verwirrt' : 'denken', schweiss: k > 0, blink: blinkAt(t, 11)})));
    s += flip(780, place(780, FLOOR + idle(t + 1, 2, 2), .48 * pop(t, tf - .3, .4), figure(FERRARI, {...(k > .3 ? POSE.staunen : POSE.zeigenSeite), expr: k > .3 ? 'lachen' : 'freundlich', blink: blinkAt(t, 12)})));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tc = kw('pointe', 'cform'), tp = kw('pointe', 'pech');
    s += chalkText(T('formel'), CX, 560, {size: 72, anchor: 'middle', p: prog(t, b.start + .1, .5)});
    s += chalkArrow(CX, 590, CX, 660, prog(t, tc - .3, .3), 8);
    if (t > tc - .2) {
      s += G(`translate(${CX} ${750}) scale(${pop(t, tc - .2, .4).toFixed(3)}) rotate(-3)`, chalkText(T('cform'), 0, 0, {size: 80, anchor: 'middle'}));
      const w = tw(T('cform'), 80, true);
      s += chalkUnderline(CX - w / 2, CX + w / 2, 790, prog(t, tc + .3, .4));
      s += stern(CX - w / 2 - 20, 690, pop(t, tc + .3, .35)) + stern(CX + w / 2 + 10, 820, pop(t, tc + .45, .35));
    }
    s += place(220, FLOOR - 50 + idle(t, 2, 2), .46 * pop(t, b.start, .4), figure(TARTAGLIA, {...(t > tp ? POSE.denken : POSE.stehen), expr: t > tp ? 'verwirrt' : 'staunen', schweiss: t > tp, blink: blinkAt(t, 13)}));
    s += flip(780, place(780, FLOOR - 50 + idle(t + 1, 2, 2), .46 * pop(t, b.start + .15, .4), figure(CARDANO, {...(t > tc ? POSE.zeigen : POSE.stehen), expr: t > tp ? 'zwinkern' : 'lachen', blink: blinkAt(t, 14)})));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'geheim'), 'zip', .5); add(kw('hook', 'duell'), 'whoosh', .5); add(kw('hook', 'formel') - .2, 'chalk', .7);
  add(B.tartaglia.start, 'chalk'); add(kw('tartaglia', 'saebel') - .15, 'whoosh', .7); add(kw('tartaglia', 'tname') - .2, 'chalk', .7);
  add(B.duell.start, 'chalk'); add(kw('duell', 'duell2') - .2, 'stamp', .6); add(kw('duell', 'geheim2') + .1, 'zip', .5);
  add(B.nacht.start, 'chalk'); add(kw('nacht', 'selbst') - .2, 'sparkle', .7); add(kw('nacht', 'dreissig'), 'chalk', .6); add(kw('nacht', 'stunden'), 'ding', .7);
  add(B.cardano.start, 'chalk'); add(kw('cardano', 'schwoert') - .1, 'pop', .6); add(kw('cardano', 'gedicht') - .3, 'chime', .6);
  add(B.bologna.start, 'chalk'); add(kw('bologna', 'heft') - .2, 'pop', .6); add(kw('bologna', 'drin') - .2, 'gasp', .6);
  add(B.buch.start, 'chalk'); add(kw('buch', 'druckt') - .2, 'thud', .7); add(kw('buch', 'beide'), 'chalk', .6); add(kw('buch', 'tobt'), 'buzz', .5);
  add(B.ferrari.start, 'chalk'); add(kw('ferrari', 'fduell') - .2, 'stamp', .6); add(Math.min(kw('ferrari', 'reist'), kw('ferrari', 'nacht2')), 'whoosh', .7);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'cform') - .2, 'sparkle', .7); add(kw('pointe', 'pech'), 'boing', .6);
}
