// Folge: Newton gegen Leibniz – wer erfand die Infinitesimalrechnung? Eine Funktion pro Beat-ID aus episode.json.
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (Barock, spätes 17. Jh.: Rock mit Halsbinde, Lockenperücke)
const NEWTON_JUNG = {kleidung: 'anzug', farbe: K.rot, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarBraun};
const NEWTON = {kleidung: 'anzug', farbe: K.rot, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarGrau};
const LEIBNIZ = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarDunkel};

// Figur gespiegelt (schaut nach links), Füsse bei x
const flip = (x, svg) => G(`translate(${2 * x} 0) scale(-1 1)`, svg);
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// Schreibfeder, Spitze unten, Mitte 0,0
const feder = (s = 1) => G(`scale(${s})`, P('M0,-90 Q34,-60 18,10 L4,40 L-4,40 Q-22,-10 0,-90 Z', K.creme, 4.5) + LN('M2,-70 Q6,-10 0,70', 4) + P('M-4,40 L4,40 L0,70 Z', K.gd, 3.5));
// Briefumschlag mit Siegel, Mitte 0,0
const brief = (s = 1) => G(`scale(${s})`, R(-80, -52, 160, 104, 8, K.pergament) + LN('M-80,-50 L0,8 L80,-50', 4.5) + C(0, 10, 15, K.rot, 4));
// Vorhängeschloss (Geheimnis), Mitte 0,0
const schloss = (s = 1) => G(`scale(${s})`,
  `<path d="M-26,-6 L-26,-36 Q-26,-64 0,-64 Q26,-64 26,-36 L26,-6" fill="none" stroke="#111111" stroke-width="20" stroke-linecap="round"/><path d="M-26,-6 L-26,-36 Q-26,-64 0,-64 Q26,-64 26,-36 L26,-6" fill="none" stroke="${K.metall}" stroke-width="10" stroke-linecap="round"/>` +
  R(-44, -14, 88, 70, 12, K.gelb) + C(0, 14, 9, '#111111', 0) + R(-4, 16, 8, 22, 3, '#111111', 0));
// Buch zu, Mitte 0,0 – Titel separat als Kreide
const buch = (s = 1) => G(`scale(${s})`, R(-96, -124, 192, 248, 10, K.creme) + R(-104, -132, 184, 248, 10, K.gruen) + R(-104, -132, 26, 248, 8, K.braun, 4.5) + R(-74, -100, 140, 70, 6, K.creme, 4) + LN('M-58,-76 L50,-76 M-58,-54 L30,-54', 4));
// Kreide-Integralzeichen (langes S), Mitte x,y, Höhe h
const integral = (x, y, h, p, w = 10) => chalkLine(`M${x + h * .2},${y - h * .44} Q${x + h * .16},${y - h * .54} ${x + h * .08},${y - h * .5} Q${x + h * .02},${y - h * .46} ${x},${y - h * .3} L${x},${y + h * .3} Q${x - h * .02},${y + h * .46} ${x - h * .08},${y + h * .5} Q${x - h * .16},${y + h * .54} ${x - h * .2},${y + h * .44}`, p, w);
// Kreide-Punkt (Newtons Fluxions-Punkt)
const kpunkt = (x, y, r, p) => p <= 0 ? '' : `<circle cx="${x}" cy="${y}" r="${(r * clamp(p * 2)).toFixed(1)}" fill="${K.weiss}" filter="url(#chalkL)"/>`;
// Kreide-Gebäude mit Säulen und Giebel (Universität / Royal Society)
function saeulenhaus(x, base, w, h, p) {
  let s = chalkLine(`M${x},${base} L${x + w},${base}`, prog(p, 0, .2), 8);
  s += chalkLine(`M${x - 14},${base - h} L${x + w / 2},${base - h - w * .28} L${x + w + 14},${base - h} Z`, prog(p, .55, .45), 8);
  const n = 4;
  for (let i = 0; i < n; i++) { const cx = x + w * (i + .5) / n; s += chalkLine(`M${cx},${base} L${cx},${base - h}`, prog(p, .15 + i * .08, .3), 8); }
  return s;
}
// kleine Kreide-Männchen (Ausschuss)
const maennchen = (x, y, p) => chalkLine(`M${x + 24},${y - 50} A24,24 0 1 1 ${x + 23.9},${y - 50.5}`, p, 7) + chalkLine(`M${x - 30},${y + 40} Q${x},${y - 30} ${x + 30},${y + 40}`, clamp(p * 1.5 - .5), 7);
// Ärger-Zacken
const zacken = (x, y, p) => chalkLine(`M${x - 40},${y} l10,-22 l10,16 l10,-22`, p, 7) + chalkLine(`M${x + 10},${y - 8} l10,-22 l10,16 l10,-22`, clamp(p * 1.3 - .3), 7);
// Pseudo-Zufall
const rnd = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 76, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 84, {size: 76, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tn = kw('hook', 'newton'), tl = kw('hook', 'leibniz'), te = kw('hook', 'erfunden');
    // Die Erfindung: ∫ dx mit Fragezeichen
    if (t > te - .8) {
      const yy = 780 + idle(t, 2.4, 6);
      s += integral(CX - 90, yy, 230, prog(t, te - .8, .45), 11);
      s += G(`translate(${CX + 10} ${yy + 36}) scale(${pop(t, te - .5, .4).toFixed(3)})`, chalkText('dx', 0, 0, {size: 110, anchor: 'start'}));
      s += G(`translate(${CX + 200} ${700 + idle(t, 3, 6)}) scale(${pop(t, te - .2, .4).toFixed(3)}) rotate(${(Math.sin(t * 2) * 8).toFixed(1)})`, chalkText('?', 0, 0, {size: 120, anchor: 'middle'}));
    }
    s += place(200, FLOOR + idle(t, 2, 2), .5 * pop(t, Math.min(tn - .2, .1), .4), figure(NEWTON, {...(t > te ? POSE.zeigen : POSE.stehen), expr: t > te ? 'denken' : 'freundlich', blink: blinkAt(t, 1)}));
    s += flip(790, place(790, FLOOR + idle(t + 1, 2, 2), .5 * pop(t, Math.min(tl - .2, .3), .4), figure(LEIBNIZ, {...(t > te ? POSE.zeigen : POSE.stehen), expr: t > te ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 2)})));
    return s;
  },
  newton(t, b) {
    let s = chalkText(T('ort1'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    s += chalkText(T('name_n'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, b.start + .4, .6)});
    const tp = kw('newton', 'pest'), tu = kw('newton', 'uni'), tz = kw('newton', 'zuhause'), tf = kw('newton', 'flux'), tn = kw('newton', 'nichts');
    // Uni Cambridge – wird wegen der Pest geschlossen
    s += saeulenhaus(580, 800, 280, 150, prog(t, b.start + .1, 1.0));
    s += chalkText(T('uni'), 720, 850, {size: 44, disp: false, anchor: 'middle', p: prog(t, tu - .2, .5)});
    if (t > tp - .1) {
      s += G(`translate(720 ${530 + idle(t, 3, 4)}) scale(${pop(t, tp - .1, .4).toFixed(3)}) rotate(-5)`, chalkText(T('pest'), 0, 0, {size: 64, anchor: 'middle'}));
      s += chalkCross(720, 720, 60, prog(t, tu, .5));
    }
    // Fluxionen: x mit Punkt
    if (t > tf - .3) {
      const k = prog(t, tf - .3, .5);
      s += chalkText('x', 630, 1040, {size: 110, anchor: 'middle', p: k}) + kpunkt(632, 960, 11, prog(t, tf, .3));
      s += chalkText('y', 790, 1040, {size: 110, anchor: 'middle', p: prog(t, tf - .1, .5)}) + kpunkt(794, 960, 11, prog(t, tf + .15, .3));
      s += chalkText(T('flux'), 710, 1110, {size: 44, disp: false, anchor: 'middle', p: prog(t, tf + .2, .5)});
      s += stern(540, 960, pop(t, tf + .3, .35));
    }
    // veröffentlicht: nichts
    if (t > tn - .4) {
      s += chalkText(T('nichts'), 710, 1190, {size: 44, disp: false, anchor: 'middle', p: prog(t, tn - .4, .5)});
      s += G(`translate(860 ${1080 + idle(t, 2.6, 4)}) scale(${pop(t, tn, .4).toFixed(3)}) rotate(12)`, schloss(.6), RIM);
    }
    const home = t > tz - .2;
    s += place(220, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(NEWTON_JUNG, {...(t > tn ? POSE.halten : t > tf ? POSE.zeigenSeite : home ? POSE.denken : POSE.staunen), expr: t > tn ? 'zwinkern' : t > tf ? 'lachen' : home ? 'denken' : 'staunen', blink: blinkAt(t, 3)}));
    return s;
  },
  leibniz(t, b) {
    let s = chalkText(T('ort2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tp = kw('leibniz', 'paris'), td = kw('leibniz', 'dieselbe'), tx = kw('leibniz', 'dx'), ts = kw('leibniz', 'langS');
    s += chalkText(T('name_l'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, Math.min(tp, b.start + .3), .6)});
    // Idee: dieselbe Rechnung
    if (t > td - .2) s += G(`translate(230 ${830 + idle(t, 3, 6)}) scale(${(pop(t, td - .2, .4) * (1 - prog(t, tx - .1, .3))).toFixed(3)})`, bulb(.9), RIM);
    // dx
    if (t > tx - .3) {
      const a = tx - .3;
      s += G(`translate(560 ${820 + idle(t, 2.4, 5)}) scale(${pop(t, a, .45).toFixed(3)})`, chalkText(T('dx'), 0, 0, {size: 130, anchor: 'middle'}));
    }
    // das lange S
    if (t > ts - .4) {
      s += integral(790, 760 + idle(t, 2.6, 4), 300, prog(t, ts - .4, .6), 12);
      s += chalkText(T('snote'), 680, 1000, {size: 44, disp: false, anchor: 'middle', p: prog(t, ts - .1, .4)});
      s += stern(880, 610, pop(t, ts + .3, .35)) + stern(470, 680, pop(t, ts + .45, .35));
    }
    s += place(230, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(LEIBNIZ, {...(t > tx ? POSE.zeigen : t > td ? POSE.staunen : POSE.denken), expr: t > ts ? 'lachen' : t > td ? 'staunen' : 'denken', blink: blinkAt(t, 4)}));
    return s;
  },
  brief(t, b) {
    let s = chalkText(T('ort3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tb = kw('brief', 'brief'), tg = kw('brief', 'geheim'), ts = kw('brief', 'salat');
    s += chalkText(T('brief_n'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tb - .2, .6)});
    // Brief fliegt von Newton nach rechts
    const fl = easeInOut(prog(t, tb, 1.0));
    if (t > tb - .2) s += G(`translate(${lerp(300, 640, fl).toFixed(1)} ${(640 - Math.sin(fl * Math.PI) * 50 + idle(t, 2.5, 4)).toFixed(1)}) scale(${pop(t, tb - .2, .4).toFixed(3)}) rotate(${lerp(-10, 6, fl).toFixed(1)})`, brief(1), RIM);
    if (t > tg - .1) s += G(`translate(780 ${600 + idle(t, 2.8, 4)}) scale(${pop(t, tg - .1, .4).toFixed(3)}) rotate(10)`, schloss(.7), RIM);
    // Buchstabensalat: Zeichen fliegen durcheinander und ordnen sich
    if (t > ts - .3) {
      const txt = T('anagramm'), size = 46, chars = [...txt];
      const W = tw(txt, size, false); let x = CX - W / 2;
      chars.forEach((ch, i) => {
        const cw = tw(ch, size, false);
        const a = ts - .5 + i * .012, k = easeOut(prog(t, ts + .1 + i * .008, .6));
        const sx = 120 + rnd(i) * 720, sy = 760 + rnd(i + 50) * 160, rot = (rnd(i + 99) - .5) * 70;
        const px = lerp(sx, x + cw / 2, k), py = lerp(sy, 860, k), r = lerp(rot, 0, k);
        if (t > a) s += G(`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${pop(t, a, .3).toFixed(3)})`, chalkText(ch, 0, 0, {size, disp: false, anchor: 'middle'}));
        x += cw;
      });
      s += chalkText(T('ana_note'), CX, 920, {size: 34, disp: false, anchor: 'middle', p: prog(t, ts + .5, .5)});
    }
    s += place(190, FLOOR + idle(t, 2, 2), .48 * pop(t, b.start, .4), figure(NEWTON, {...(t > tb && t < tb + .6 ? POSE.geben : t > ts ? POSE.zeigen : POSE.stehen), expr: t > tg ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 5)}));
    s += flip(800, place(800, FLOOR + idle(t + 1, 2, 2), .48 * pop(t, tb + .4, .4), figure(LEIBNIZ, {...(t > ts + .6 ? POSE.denken : POSE.stehen), expr: t > ts + .6 ? 'verwirrt' : 'freundlich', blink: blinkAt(t, 6)})));
    return s;
  },
  druck(t, b) {
    let s = chalkText(T('ort4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tv = kw('druck', 'veroeff'), te = kw('druck', 'erster');
    const ta = Math.min(tv - .2, b.start + .3);
    s += G(`translate(600 ${800 + idle(t, 2.2, 4)}) scale(${(1.1 * pop(t, ta, .4)).toFixed(3)}) rotate(-3)`, buch(1), RIM);
    s += chalkText(T('acta'), 600, 1010, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta + .3, .5)});
    s += chalkText(T('nova'), 600, 1060, {size: 34, disp: false, anchor: 'middle', p: prog(t, ta + .6, .5)});
    if (t > te - .2) {
      const fs = tw(T('erster'), 120, true) < 110 ? 120 : 80, r = Math.max(70, tw(T('erster'), fs, true) / 2 + 22), cy = 700 - fs * .36;
      s += G(`translate(815 ${700 + idle(t, 3, 5)}) scale(${pop(t, te - .2, .4).toFixed(3)}) rotate(8)`, chalkText(T('erster'), 0, 0, {size: fs, anchor: 'middle'}));
      s += chalkLine(`M${815 - r},${cy} A${r},${r} 0 1 1 ${815 - r},${cy + .1}`, prog(t, te + .1, .5), 8);
      s += stern(890, 600, pop(t, te + .3, .35)) + stern(740, 610, pop(t, te + .45, .35));
    }
    s += place(210, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(LEIBNIZ, {...(t > te ? POSE.staunen : POSE.zeigenSeite), expr: t > te ? 'lachen' : 'freundlich', blink: blinkAt(t, 7)}));
    return s;
  },
  vorwurf(t, b) {
    let s = chalkText(T('ort5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const te = kw('vorwurf', 'england'), ta = kw('vorwurf', 'abgeschr'), tb = kw('vorwurf', 'beschwert'), tr = kw('vorwurf', 'rs');
    // „Abgeschrieben!“ aus England
    if (t > te - .1) {
      s += G(`translate(520 ${630 + idle(t, 3, 4)}) scale(${pop(t, Math.min(te, ta - .3), .4).toFixed(3)}) rotate(-6)`, chalkText(T('abgeschr'), 0, 0, {size: 72, anchor: 'middle'}));
      s += chalkLine('M200,570 l-30,-20 M190,615 l-40,0 M200,660 l-30,20', prog(t, ta, .3), 7);
    }
    // Royal Society
    const tr0 = Math.min(tb, tr) - .3;
    if (t > tr0) {
      s += saeulenhaus(120, 1090, 280, 170, prog(t, tr0, .9));
      s += chalkText(T('rs'), 260, 1150, {size: 44, disp: false, anchor: 'middle', p: prog(t, tr - .2, .5)});
      const fl = easeInOut(prog(t, tb, 1.0));
      s += G(`translate(${lerp(640, 300, fl).toFixed(1)} ${(880 - Math.sin(fl * Math.PI) * 70).toFixed(1)}) scale(${(.75 * pop(t, tb - .1, .35) * (1 - .4 * fl)).toFixed(3)})`, brief(1), RIM);
    }
    const shock = t > ta && t < tb;
    if (shock) s += zacken(780, 920 + idle(t, 6, 3), prog(t, ta, .3));
    s += flip(780, place(780 + (shock ? Math.sin(t * 30) * 4 : 0), FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(LEIBNIZ, {...(t > tb ? POSE.zeigenSeite : t > ta ? POSE.staunen : POSE.stehen), expr: t > tb ? 'denken' : t > ta ? 'verwirrt' : 'freundlich', schweiss: shock, blink: blinkAt(t, 8)})));
    return s;
  },
  praesident(t, b) {
    let s = chalkText(T('ort6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tp = kw('praesident', 'praes'), ti = kw('praesident', 'isaac'), ta = kw('praesident', 'ausschuss'), tb = kw('praesident', 'bericht'), ts = kw('praesident', 'selbst');
    // „Präsident“ mit Pfeil auf Newton
    s += chalkText(T('praes'), 260, 600, {size: 56, disp: false, anchor: 'middle', p: prog(t, Math.min(tp, b.start + .3) - .1, .5)});
    s += chalkArrow(260, 630, 260, 860, prog(t, ti - .1, .4));
    // Ausschuss
    if (t > ta - .3) {
      [640, 740, 840].forEach((x, i) => s += maennchen(x, 690, prog(t, ta - .3 + i * .15, .45)));
      s += chalkText(T('ausschuss'), 740, 800, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta + .1, .5)});
    }
    // Bericht – Newton schreibt selbst
    if (t > tb - .3) {
      s += G(`translate(660 ${980 + idle(t, 2.2, 4)}) scale(${(.9 * pop(t, tb - .3, .4)).toFixed(3)})`, schriftrolle(1), RIM);
      s += chalkText(T('bericht'), 660, 1110, {size: 44, disp: false, anchor: 'middle', p: prog(t, tb, .5)});
      const wx = 740 + Math.sin(t * 9) * 22, wy = 930 + Math.abs(Math.cos(t * 9)) * 14;
      s += G(`translate(${wx.toFixed(1)} ${wy.toFixed(1)}) rotate(20) scale(${(.7 * pop(t, tb, .35)).toFixed(3)})`, feder(1), RIM);
    }
    if (t > ts - .1) s += chalkArrow(560, 990, 420, 1050, prog(t, ts - .1, .4)) + stern(840, 1080, pop(t, ts + .2, .35)) + stern(560, 900, pop(t, ts + .35, .35));
    s += place(260, FLOOR + idle(t, 2, 2), .55 * pop(t, Math.min(ti - .2, b.start + .3), .4), figure(NEWTON, {...(t > ts ? POSE.zeigenSeite : t > ta ? POSE.denken : POSE.stehen), expr: t > ts ? 'zwinkern' : t > ta ? 'denken' : 'freundlich', blink: blinkAt(t, 9)}));
    return s;
  },
  urteil(t, b) {
    let s = chalkText(T('ort7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tz = kw('urteil', 'zuerst'), tb = kw('urteil', 'befragt');
    // Stempel: Newton = Erster!
    if (t > tz - .3) {
      const k = pop(t, tz - .3, .35);
      const w = tw(T('urteil'), 72, true);
      s += G(`translate(${CX} ${690}) scale(${k.toFixed(3)}) rotate(-4)`, chalkText(T('urteil'), 0, 0, {size: 72, anchor: 'middle'}));
      s += chalkLine(`M${CX - w / 2 - 30},${620} L${CX + w / 2 + 30},${620} L${CX + w / 2 + 30},${720} L${CX - w / 2 - 30},${720} Z`, prog(t, tz - .1, .5), 8);
    }
    // Leibniz befragt? – Nein
    if (t > tb - .4) {
      s += chalkText(T('gefragt'), 620, 850, {size: 44, disp: false, anchor: 'middle', p: prog(t, tb - .4, .4)});
      s += chalkCross(745, 835, 24, prog(t, tb, .4));
      s += G(`translate(800 ${950 + idle(t, 3, 5)}) scale(${pop(t, tb + .2, .4).toFixed(3)}) rotate(${(Math.sin(t * 2) * 8).toFixed(1)})`, chalkText('?', 0, 0, {size: 88, anchor: 'middle'}));
    }
    s += place(210, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start, .4), figure(NEWTON, {...(t > tz ? POSE.zeigen : POSE.stehen), expr: t > tz ? 'lachen' : 'freundlich', blink: blinkAt(t, 10)}));
    s += flip(800, place(800, FLOOR + idle(t + 1, 2, 2), .5 * pop(t, b.start + .15, .4), figure(LEIBNIZ, {...(t > tb ? POSE.staunen : t > tz ? POSE.denken : POSE.stehen), expr: t > tz ? 'verwirrt' : 'freundlich', schweiss: t > tb, blink: blinkAt(t, 11)})));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tb = kw('pointe', 'beide'), tz = kw('pointe', 'zeichen2');
    if (t > tb - .2) {
      s += chalkText(T('beide'), CX, 620, {size: 56, disp: false, anchor: 'middle', p: prog(t, tb - .2, .5)});
      s += chalkCheck(170, 860, prog(t, tb + .1, .3), .8) + chalkCheck(760, 860, prog(t, tb + .25, .3), .8);
    }
    // Leibniz' Zeichen
    if (t > tz - .4) {
      s += integral(CX - 130, 790, 190, prog(t, tz - .4, .4), 10);
      s += G(`translate(${CX - 80} ${830}) scale(${pop(t, tz - .3, .45).toFixed(3)})`, chalkText('f(x) dx', 0, 0, {size: 80, anchor: 'start'}));
      s += G(`translate(${CX} ${990}) scale(${pop(t, tz, .45).toFixed(3)})`, chalkText('dy', 0, 0, {size: 72, anchor: 'middle'}) + chalkText('dx', 0, 90, {size: 72, anchor: 'middle'}));
      s += chalkLine(`M${CX - 55},${1012} L${CX + 55},${1012}`, prog(t, tz + .1, .3), 7);
      s += stern(CX - 240, 720, pop(t, tz + .3, .35)) + stern(CX + 200, 960, pop(t, tz + .45, .35));
    }
    s += place(200, FLOOR - 50 + idle(t, 2, 2), .46 * pop(t, b.start, .4), figure(NEWTON, {...(t > tz ? POSE.denken : POSE.stehen), expr: t > tz ? 'verwirrt' : 'freundlich', blink: blinkAt(t, 12)}));
    s += flip(790, place(790, FLOOR - 50 + idle(t + 1, 2, 2), .46 * pop(t, b.start + .15, .4), figure(LEIBNIZ, {...(t > tz ? POSE.zeigen : POSE.stehen), expr: t > tz ? 'lachen' : 'freundlich', blink: blinkAt(t, 13)})));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'leibniz') - .2, 'pop', .5); add(kw('hook', 'erfunden') - .5, 'sparkle', .6);
  add(B.newton.start, 'chalk'); add(kw('newton', 'pest') - .1, 'buzz', .5); add(kw('newton', 'flux') - .3, 'chalk', .7); add(kw('newton', 'nichts'), 'zip', .5);
  add(B.leibniz.start, 'chalk'); add(kw('leibniz', 'dieselbe') - .2, 'ding', .6); add(kw('leibniz', 'langS') - .4, 'sparkle', .6);
  add(B.brief.start, 'chalk'); add(kw('brief', 'brief'), 'whoosh', .6); add(kw('brief', 'salat') - .3, 'boing', .5);
  add(B.druck.start, 'chalk'); add(Math.min(kw('druck', 'veroeff') - .2, B.druck.start + .3), 'thud', .7); add(kw('druck', 'erster') - .2, 'ding', .7);
  add(B.vorwurf.start, 'chalk'); add(kw('vorwurf', 'abgeschr'), 'gasp', .6); add(kw('vorwurf', 'beschwert'), 'whoosh', .6);
  add(B.praesident.start, 'chalk'); add(kw('praesident', 'isaac') - .2, 'pop', .6); add(kw('praesident', 'bericht'), 'chalk', .6); add(kw('praesident', 'selbst'), 'hmm', .6);
  add(B.urteil.start, 'chalk'); add(kw('urteil', 'zuerst') - .3, 'stamp', .7); add(kw('urteil', 'befragt'), 'buzz', .5);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'beide'), 'chime', .6); add(kw('pointe', 'zeichen2') - .4, 'sparkle', .7);
}
