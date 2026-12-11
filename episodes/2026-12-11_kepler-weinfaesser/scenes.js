// Folge: Kepler und die Weinfässer (Nova Stereometria, 1615). Eine Funktion pro Beat-ID aus episode.json.
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (frühes 17. Jh.: dunkler Rock mit weissem Kragen, Spitzbart)
const KEPLER = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.creme, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};
const SUSANNA = {kleidung: 'kleid', farbe: K.rot, haar: 'dutt', haarFarbe: K.haarBraun};
const HAENDLER = {kleidung: 'anzug', farbe: K.gruen, hose: K.braun, schuerze: K.creme, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'voll', bartFarbe: K.haarGrau};

// Figur gespiegelt (schaut nach links), Füsse bei x
const flip = (x, svg) => G(`translate(${2 * x} 0) scale(-1 1)`, svg);
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);

// Liegendes Fass, Mitte 0,0: halbe Länge w, halbe Höhe an den Enden h0, in der Mitte (Bauch) h1
const halbH = (x, w, h0, h1) => { const u = (x + w) / (2 * w); return h0 + 4 * u * (1 - u) * (h1 - h0); };
function fass(w, h0, h1) {
  const c = 2 * h1 - h0;
  let s = P(`M${-w},${-h0} Q0,${-c} ${w},${-h0} L${w},${h0} Q0,${c} ${-w},${h0} Z`, K.holz);
  [-.5, .5].forEach(k => s += LN(`M${-w},${h0 * k} Q0,${c * k} ${w},${h0 * k}`, 3));
  s += LN(`M${-w},0 L${w},0`, 3);
  [-.8, -.32, .32, .8].forEach(f => {
    const x = w * f, hh = halbH(x, w, h0, h1) - 2;
    s += `<path d="M${x},${-hh} L${x},${hh}" stroke="#111111" stroke-width="15" stroke-linecap="round"/><path d="M${x},${-hh + 3} L${x},${hh - 3}" stroke="${K.metall}" stroke-width="7" stroke-linecap="round"/>`;
  });
  s += E(-w, 0, Math.max(8, w * .07), h0, K.braun, 4.5);
  s += E(0, -h1 + 2, 11, 5, '#111111', 0);
  return s;
}
// Messstab: von aussen schräg durchs Spundloch (0,-h1) bis in die untere Ecke gegenüber (-w,h0). k = 0..1 Einstecken
function stab(w, h0, h1, k = 1) {
  const dx = w, dy = -(h0 + h1), d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  const tipS = .15 * d, tip = lerp(-tipS, d, easeInOut(k)); // Abstand der Spitze vom Spundloch Richtung Ecke
  const tx = -ux * tip, ty = -h1 - uy * tip, L = 1.2 * d;
  const ax = tx + ux * L, ay = ty + uy * L;
  return `<path d="M${tx.toFixed(1)},${ty.toFixed(1)} L${ax.toFixed(1)},${ay.toFixed(1)}" stroke="#111111" stroke-width="17" stroke-linecap="round"/>` +
    `<path d="M${tx.toFixed(1)},${ty.toFixed(1)} L${ax.toFixed(1)},${ay.toFixed(1)}" stroke="${K.gelb}" stroke-width="8" stroke-linecap="round"/>` +
    C(ax.toFixed(1), ay.toFixed(1), 9, K.braun, 4);
}
// Buch zu, Mitte 0,0
const buch = (s = 1) => G(`scale(${s})`, R(-96, -124, 192, 248, 10, K.creme) + R(-104, -132, 184, 248, 10, K.rot) + R(-104, -132, 26, 248, 8, K.braun, 4.5) + R(-74, -100, 140, 70, 6, K.creme, 4) + LN('M-58,-76 L50,-76 M-58,-54 L30,-54', 4));
// Münze
const muenze = (s = 1) => G(`scale(${s})`, C(0, 0, 26, K.gelb, 5) + C(0, 0, 15, K.gelb, 3.5));
// Weinglas (Stiel unten bei 0,40) – als Requisit in der Hand
const glas = (s = 1) => G(`scale(${s})`, P('M-22,-46 L22,-46 Q26,-8 0,0 Q-26,-8 -22,-46 Z', '#ffffff') + P('M-20,-30 L20,-30 Q22,-8 0,0 Q-22,-8 -20,-30 Z', K.rot, 3.5) + LN('M0,0 L0,30', 6) + E(0, 32, 16, 5, '#ffffff', 4));
// Kreide-Herz, Mitte x,y
const herz = (x, y, s, p) => chalkLine(`M${x},${y + 40 * s} C${x - 80 * s},${y - 20 * s} ${x - 40 * s},${y - 80 * s} ${x},${y - 40 * s} C${x + 40 * s},${y - 80 * s} ${x + 80 * s},${y - 20 * s} ${x},${y + 40 * s}`, p, 9);
// Kreide-Ungleich (≠) und Ungefähr (≈)
const ungleich = (x, y, s, p) => chalkLine(`M${x - 40 * s},${y - 16 * s} L${x + 40 * s},${y - 16 * s}`, clamp(p * 3), 10) + chalkLine(`M${x - 40 * s},${y + 16 * s} L${x + 40 * s},${y + 16 * s}`, clamp(p * 3 - 1), 10) + chalkLine(`M${x + 22 * s},${y - 50 * s} L${x - 22 * s},${y + 50 * s}`, clamp(p * 3 - 2), 10);
const ungefaehr = (x, y, s, p) => [-12, 14].map((o, i) => chalkLine(`M${x - 30 * s},${y + o * s} q${15 * s},${-14 * s} ${30 * s},0 t${30 * s},0`, clamp(p * 2 - i), 8)).join('');
const plus = (x, y, p) => chalkLine(`M${x - 16},${y} L${x + 16},${y}`, clamp(p * 2), 8) + chalkLine(`M${x},${y - 16} L${x},${y + 16}`, clamp(p * 2 - 1), 8);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 76, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 84, {size: 76, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tk = kw('hook', 'kepler'), tb = kw('hook', 'buch'), tf = kw('hook', 'faesser');
    if (t > tb - .3) s += G(`translate(640 ${700 + idle(t, 2.4, 5)}) scale(${(.6 * pop(t, tb - .3, .4)).toFixed(3)}) rotate(-8)`, buch(1), RIM);
    if (t > tf - .3) {
      s += G(`translate(640 ${990 + idle(t, 2, 3)}) scale(${pop(t, tf - .3, .45).toFixed(3)}) rotate(${(Math.sin(t * 3) * 2).toFixed(1)})`, fass(180, 95, 130), RIM);
      s += G(`translate(860 ${720 + idle(t, 3, 6)}) scale(${pop(t, tf + .1, .4).toFixed(3)}) rotate(${(Math.sin(t * 2) * 8).toFixed(1)})`, chalkText('?', 0, 0, {size: 120, anchor: 'middle'}));
    }
    s += place(200, FLOOR + idle(t, 2, 2), .55 * pop(t, Math.min(tk - .2, .1), .4), figure(KEPLER, {...(t > tf ? POSE.staunen : t > tb ? POSE.zeigen : POSE.stehen), expr: t > tf ? 'staunen' : 'freundlich', blink: blinkAt(t, 1)}));
    return s;
  },
  hochzeit(t, b) {
    let s = chalkText(T('ort2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    s += chalkText(T('paar'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, b.start + .4, .6)});
    const th = kw('hochzeit', 'heiratet'), tw_ = Math.min(kw('hochzeit', 'wein'), b.end - 1.4), tf = Math.min(kw('hochzeit', 'fass'), b.end - 1.0);
    if (t > th - .3) {
      const k = pop(t, th - .2, .4), yy = 700 + idle(t, 3, 6);
      s += G(`translate(${CX} ${yy}) scale(${k.toFixed(3)}) translate(${-CX} ${-yy})`, herz(CX, yy, 1.2, prog(t, th - .3, .5)));
      s += stern(CX - 120, 630, pop(t, th, .35)) + stern(CX + 130, 660, pop(t, th + .15, .35));
    }
    // Fässer stapeln sich in der Mitte
    [[430, 1196, tw_ - .2], [560, 1196, tf - .1], [495, 1088, tf + .3]].forEach(([x, y, a]) => {
      if (t > a) s += G(`translate(${x} ${y}) scale(${pop(t, a, .4).toFixed(3)})`, fass(66, 40, 54), RIM);
    });
    s += place(200, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(KEPLER, {...(t > tf ? POSE.zeigenSeite : t > th ? POSE.staunen : POSE.stehen), expr: t > th ? 'lachen' : 'freundlich', blink: blinkAt(t, 2)}));
    s += flip(790, place(790, FLOOR + idle(t + 1, 2, 2), .52 * pop(t, b.start + .2, .4), figure(SUSANNA, {...(t > th ? POSE.staunen : POSE.stehen), expr: t > tf ? 'zwinkern' : t > th ? 'lachen' : 'freundlich', blink: blinkAt(t, 3)})));
    return s;
  },
  rute(t, b) {
    let s = chalkText(T('ort3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const ts = kw('rute', 'stab'), tq = kw('rute', 'schraeg'), te = kw('rute', 'ecke'), tl = kw('rute', 'laenge'), tp = Math.min(kw('rute', 'preis'), b.end - .9);
    const W = 230, H0 = 120, H1 = 160, FX = 610, FY = 860;
    // Stab: erscheint beim Wort, wird beim „schräg“ eingesteckt
    const k = prog(t, tq - .1, Math.max(.8, te - tq));
    let inner = fass(W, H0, H1);
    if (t > ts - .3) inner += G(`scale(${pop(t, ts - .3, .35).toFixed(3)})`, stab(W, H0, H1, k));
    s += G(`translate(${FX} ${FY}) scale(${pop(t, b.start, .4).toFixed(3)})`, inner, RIM);
    // Kreide: Ecke markieren, Länge messen
    if (t > te - .1) s += chalkLine(`M${FX - W + 34},${FY + H0 - 4} A26,26 0 1 1 ${FX - W + 34},${FY + H0 - 3.9}`, prog(t, te - .1, .4), 7);
    if (t > tl - .3) {
      const d = Math.hypot(W, H0 + H1), nx = (H0 + H1) / d, ny = W / d, o = 46;
      s += chalkLine(`M${FX + nx * o},${FY - H1 + ny * o} L${FX - W + nx * o},${FY + H0 + ny * o}`, prog(t, tl - .3, .5), 7);
      s += chalkText(T('laenge'), FX - W / 2 + nx * o + 36, FY + (H0 - H1) / 2 + ny * o + 40, {size: 44, disp: false, anchor: 'start', p: prog(t, tl, .4)});
    }
    if (t > tp - .3) {
      s += chalkText(T('preis'), FX, 1140, {size: 56, disp: false, anchor: 'middle', p: prog(t, tp - .3, .5)});
      [[820, 1210, 0], [880, 1180, .12], [860, 1236, .24]].forEach(([x, y, d]) => s += G(`translate(${x} ${y + idle(t + d * 9, 3, 3)}) scale(${pop(t, tp + d, .35).toFixed(3)})`, muenze(1), RIM));
    }
    s += place(170, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .1, .4), figure(HAENDLER, {...(t > tp ? POSE.staunen : t > ts ? POSE.zeigenSeite : POSE.stehen), expr: t > tp ? 'lachen' : t > ts ? 'denken' : 'freundlich', blink: blinkAt(t, 4)}));
    return s;
  },
  zweifel(t, b) {
    let s = chalkText(T('ort4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const td = kw('zweifel', 'dick'), tsl = kw('zweifel', 'schlank'), tg = kw('zweifel', 'gleich'), tv = kw('zweifel', 'versch');
    // dickes Fass (links) und schlankes Fass (rechts), beide mit gleich langem Stab (Diagonale je 277)
    const da = Math.min(td - .3, b.start + .4), sa = Math.min(tsl - .3, b.start + .8);
    if (t > da) {
      s += G(`translate(290 ${800 + idle(t, 2, 2)}) scale(${(.75 * pop(t, da, .4)).toFixed(3)})`, fass(120, 110, 140) + stab(120, 110, 140, prog(t, tg - .4, .5)), RIM);
      s += chalkText(T('dick'), 290, 960, {size: 44, disp: false, anchor: 'middle', p: prog(t, da + .2, .4)});
    }
    if (t > sa) {
      s += G(`translate(690 ${830 + idle(t + 1, 2, 2)}) scale(${(.75 * pop(t, sa, .4)).toFixed(3)})`, fass(239, 60, 80) + stab(239, 60, 80, prog(t, tg - .3, .5)), RIM);
      s += chalkText(T('schlank'), 690, 960, {size: 44, disp: false, anchor: 'middle', p: prog(t, sa + .2, .4)});
    }
    if (t > tg - .2) {
      s += chalkText(T('gleich'), 600, 1060, {size: 44, disp: false, anchor: 'middle', p: prog(t, tg - .2, .5)});
      s += chalkCheck(600 + tw(T('gleich'), 44, false) / 2 + 20, 1056, prog(t, tg + .3, .3), .7);
    }
    if (t > tv - .3) {
      const yy = 640 + idle(t, 3, 4), k = pop(t, tv - .3, .4);
      s += G(`translate(487 ${yy}) scale(${k.toFixed(3)}) translate(-487 ${-yy})`, ungleich(487, yy, 1.1, prog(t, tv - .3, .5)));
      s += stern(400, 600, pop(t, tv + .2, .35)) + stern(580, 690, pop(t, tv + .35, .35));
    }
    s += place(130, FLOOR + idle(t, 2, 2), .42 * pop(t, b.start + .1, .4), figure(KEPLER, {...(t > tv ? POSE.staunen : t > td ? POSE.denken : POSE.stehen), expr: t > tv ? 'staunen' : t > td ? 'verwirrt' : 'denken', blink: blinkAt(t, 5)}));
    return s;
  },
  scheiben(t, b) {
    let s = chalkText(T('ort5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tr = kw('scheiben', 'rechnet'), tsch = kw('scheiben', 'scheiben'), tz = Math.min(kw('scheiben', 'zaehlt'), b.end - 1.6), tzu = Math.min(kw('scheiben', 'zusammen'), b.end - .9);
    const W = 220, H0 = 120, H1 = 165, FX = 610, FY = 830, n = 7, sw = 2 * W / n;
    const ex = prog(t, tsch - .5, .6) * (1 - prog(t, tzu, .5)), gap = 24;
    if (t < tsch - .5) {
      s += G(`translate(${FX} ${FY}) scale(${pop(t, b.start, .4).toFixed(3)})`, fass(W, H0, H1), RIM);
    } else {
      let inner = '';
      for (let i = 0; i < n; i++) {
        const xc = -W + (i + .5) * sw, hh = halbH(xc, W, H0, H1), off = (i - (n - 1) / 2) * gap * ex;
        inner += R((xc - sw / 2 + off).toFixed(1), (-hh).toFixed(1), sw.toFixed(1), (2 * hh).toFixed(1), 4, K.holz, 5);
        inner += E((xc - sw / 2 + off + 4).toFixed(1), 0, 7, (hh * .96).toFixed(1), K.braun, 3.5);
      }
      s += G(`translate(${FX} ${FY})`, inner, RIM);
      // Kreide-Umriss des Fasses bleibt stehen
      const c = 2 * H1 - H0;
      s += chalkLine(`M${FX - W},${FY - H0} Q${FX},${FY - c} ${FX + W},${FY - H0} M${FX - W},${FY + H0} Q${FX},${FY + c} ${FX + W},${FY + H0}`, prog(t, tsch - .5, .6) * (1 - prog(t, tzu + .4, .4)), 6);
      // Pluszeichen zwischen den Scheiben
      if (t > tz - .2 && ex > .3) for (let i = 1; i < n; i++) s += plus(FX - W + i * sw + (i - n / 2) * gap * ex, FY - H1 - 70, prog(t, tz - .2 + i * .07, .25));
    }
    if (t > tzu - .1) {
      s += chalkText(T('summe'), FX, 1110, {size: 56, disp: false, anchor: 'middle', p: prog(t, tzu - .1, .5)});
      s += stern(FX + 260, 650, pop(t, tzu + .3, .35)) + stern(FX - 230, 640, pop(t, tzu + .45, .35));
    }
    // Idee-Glühbirne beim Nachrechnen
    if (t > tr - .2 && t < tsch + .4) s += G(`translate(170 ${880 + idle(t, 3, 5)}) scale(${(.75 * pop(t, tr - .2, .4) * (1 - prog(t, tsch, .4))).toFixed(3)})`, bulb(1), RIM);
    s += place(170, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start, .4), figure(KEPLER, {...(t > tz ? POSE.zeigenSeite : t > tr ? POSE.denken : POSE.stehen), expr: t > tzu ? 'lachen' : t > tr ? 'denken' : 'freundlich', blink: blinkAt(t, 6)}));
    return s;
  },
  buch(t, b) {
    let s = chalkText(T('ort6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const te = kw('buch', 'erscheint'), tt = kw('buch', 'titel'), tl = Math.min(kw('buch', 'linz'), b.end - 1.1);
    const ta = Math.min(te - .2, b.start + .3);
    s += G(`translate(600 ${760 + idle(t, 2.2, 4)}) scale(${pop(t, ta, .4).toFixed(3)}) rotate(-3)`, buch(1), RIM);
    s += G(`translate(600 ${700 + idle(t, 2.2, 4)}) scale(${(.38 * pop(t, ta + .2, .4)).toFixed(3)})`, fass(150, 80, 110), RIM);
    s += chalkText(T('titel1'), 600, 960, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta + .3, .5)});
    s += chalkText(T('titel2'), 600, 1010, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta + .6, .5)});
    s += chalkText(T('ueber'), 600, 1062, {size: 34, disp: false, anchor: 'middle', p: prog(t, tt - .3, .6)});
    if (t > tl - .4) {
      s += chalkText(T('erstes'), 600, 1140, {size: 44, disp: false, anchor: 'middle', p: prog(t, tl - .4, .6)});
      const r = 62, cy = 640 - 120 * .36;
      s += G(`translate(815 ${640 + idle(t, 3, 5)}) scale(${pop(t, tl - .2, .4).toFixed(3)}) rotate(8)`, chalkText('1.', 0, 0, {size: 120, anchor: 'middle'}));
      s += chalkLine(`M${815 - r},${cy} A${r},${r} 0 1 1 ${815 - r},${cy + .1}`, prog(t, tl, .5), 8);
      s += stern(895, 560, pop(t, tl + .3, .35)) + stern(735, 570, pop(t, tl + .45, .35));
    }
    s += place(190, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start, .4), figure(KEPLER, {...(t > tl ? POSE.staunen : POSE.zeigenSeite), expr: t > tl ? 'lachen' : 'freundlich', blink: blinkAt(t, 7)}));
    return s;
  },
  ergebnis(t, b) {
    let s = chalkText(T('ort7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tf = kw('ergebnis', 'form'), tp = Math.min(kw('ergebnis', 'passt'), b.end - .9);
    // Diagramm: Wein im Fass (bei gleichem Stab) über der Fass-Form – Maximum = österreichische Fässer
    const ox = 300, oy = 960;
    s += chalkArrow(ox, oy, ox, 610, prog(t, b.start + .1, .5)) + chalkArrow(ox, oy, 780, oy, prog(t, b.start + .3, .5));
    s += chalkText(T('achseW'), ox + 24, 630, {size: 44, disp: false, anchor: 'start', p: prog(t, b.start + .5, .4)});
    s += chalkText(T('achseF'), 540, oy + 56, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .6, .4)});
    s += chalkLine('M330,930 Q540,390 750,930', prog(t, b.start + .7, .8), 8);
    // Punkt wandert die Kurve hinauf bis zum Gipfel
    const u = .5 * easeInOut(prog(t, b.start + 1.2, Math.max(.6, tf - b.start - 1.2)));
    if (t > b.start + 1.2) {
      const x = (1 - u) * (1 - u) * 330 + 2 * u * (1 - u) * 540 + u * u * 750, y = (1 - u) * (1 - u) * 930 + 2 * u * (1 - u) * 390 + u * u * 930;
      s += C(x.toFixed(1), y.toFixed(1), 12, K.gelb, 4);
    }
    if (t > tf - .2) {
      s += G(`translate(540 ${600 + idle(t, 3, 4)}) scale(${(.4 * pop(t, tf - .2, .4)).toFixed(3)})`, fass(150, 80, 110), RIM);
      s += stern(640, 580, pop(t, tf + .1, .35));
    }
    if (t > tp - .3) {
      s += chalkText(T('passt'), 540, 860, {size: 56, disp: false, anchor: 'middle', p: prog(t, tp - .3, .5)});
      s += chalkCheck(500, 760, prog(t, tp, .3), .9);
    }
    s += place(140, FLOOR + idle(t, 2, 2), .44 * pop(t, b.start, .4), figure(KEPLER, {...(t > tp ? POSE.zeigen : POSE.denken), expr: t > tp ? 'zwinkern' : 'denken', blink: blinkAt(t, 8)}));
    s += flip(850, place(850, FLOOR + idle(t + 1, 2, 2), .44 * pop(t, b.start + .2, .4), figure(HAENDLER, {...(t > tp ? POSE.staunen : POSE.stehen), expr: t > tp ? 'lachen' : 'freundlich', blink: blinkAt(t, 9)})));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tr = kw('pointe', 'regel'), ts = kw('pointe', 'schule'), tp = Math.min(kw('pointe', 'prost'), b.end - .5);
    // Fassregel
    const fa = Math.min(tr - .3, b.start + .5);
    s += chalkText('V', 150, 680, {size: 96, anchor: 'start', p: prog(t, fa, .3)});
    s += ungefaehr(250, 650, 1, prog(t, fa + .2, .3));
    s += chalkText(T('formel'), 310, 680, {size: 72, anchor: 'start', p: prog(t, fa + .35, .8)});
    s += chalkText(T('regel'), CX, 770, {size: 56, disp: false, anchor: 'middle', p: prog(t, tr, .5)});
    s += chalkUnderline(CX - tw(T('regel'), 56, false) / 2, CX + tw(T('regel'), 56, false) / 2, 795, prog(t, tr + .4, .4));
    if (t > ts - .3) s += G(`translate(${CX} ${905 + idle(t, 2.4, 4)}) scale(${(.55 * pop(t, ts - .3, .4)).toFixed(3)}) rotate(4)`, buch(1), RIM);
    // Prost: beide gehen aufeinander zu
    const m = easeInOut(prog(t, tp - .5, .5));
    const geben = {...POSE.geben, lProp: G('translate(0 -34)', glas(1.1))};
    if (t > tp - .1) s += stern(CX, 1050, pop(t, tp, .35)) + stern(CX - 60, 1110, pop(t, tp + .15, .3)) + stern(CX + 60, 1100, pop(t, tp + .25, .3));
    s += place(lerp(190, 280, m), FLOOR - 50 + idle(t, 2, 2), .46 * pop(t, b.start, .4), figure(KEPLER, {...(t > tp - .5 ? geben : POSE.stehen), expr: t > tp ? 'lachen' : 'freundlich', blink: blinkAt(t, 10)}));
    const xs = lerp(800, 710, m);
    s += flip(xs, place(xs, FLOOR - 50 + idle(t + 1, 2, 2), .46 * pop(t, b.start + .15, .4), figure(SUSANNA, {...(t > tp - .5 ? geben : POSE.stehen), expr: t > tp ? 'lachen' : 'freundlich', blink: blinkAt(t, 11)})));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'buch') - .3, 'pop', .5); add(kw('hook', 'faesser') - .3, 'thud', .6);
  add(B.hochzeit.start, 'chalk'); add(kw('hochzeit', 'heiratet') - .2, 'chime', .6); add(kw('hochzeit', 'fass') - .1, 'plop', .6);
  add(B.rute.start, 'chalk'); add(kw('rute', 'schraeg'), 'creak', .5); add(kw('rute', 'preis'), 'coin', .7);
  add(B.zweifel.start, 'chalk'); add(kw('zweifel', 'gleich') - .3, 'ding', .5); add(kw('zweifel', 'versch') - .3, 'buzz', .5);
  add(B.scheiben.start, 'chalk'); add(kw('scheiben', 'scheiben') - .5, 'zip', .6); add(kw('scheiben', 'zusammen'), 'sparkle', .6);
  add(B.buch.start, 'chalk'); add(Math.min(kw('buch', 'erscheint') - .2, B.buch.start + .3), 'thud', .7); add(kw('buch', 'linz') - .2, 'stamp', .6);
  add(B.ergebnis.start, 'chalk'); add(kw('ergebnis', 'form') - .2, 'ding', .6); add(kw('ergebnis', 'passt'), 'sparkle', .5);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'schule') - .3, 'pop', .5); add(kw('pointe', 'prost'), 'chime', .7);
}
