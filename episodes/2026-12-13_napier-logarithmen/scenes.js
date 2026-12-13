// Folge: John Napier erfindet die Logarithmen (1614) – aus Malrechnen wird Plusrechnen.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (um 1600: dunkles Gelehrtengewand, langer Bart; Briggs im Rock mit weissem Kragen)
const NAPIER = {kleidung: 'gewand', farbe: K.gd, guertel: K.braun, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'gross', bartFarbe: K.haarBraun};
const ASTRONOM = {kleidung: 'gewand', farbe: K.blau, guertel: K.gelb, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};
const BRIGGS = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.weiss, haar: 'kurz', haarFarbe: K.haarGrau, bart: 'kurz', bartFarbe: K.haarGrau};

// Figur gespiegelt (schaut nach links), Füsse bei x
const flip = (x, svg) => G(`translate(${2 * x} 0) scale(-1 1)`, svg);
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);

// Mal-Zeichen, das sich zum Plus dreht: Mitte x,y, Halbgrösse r, p = Zeichnen, turn 0 (×) → 1 (+)
function malPlus(x, y, r, p, turn) {
  // Endpunkte direkt berechnen (chalkL-Filter arbeitet in Bildkoordinaten, daher kein rotate())
  const a = (45 * (1 - easeInOut(turn))) * Math.PI / 180, c = Math.cos(a) * r, d = Math.sin(a) * r;
  const f = v => v.toFixed(1);
  return chalkLine(`M${f(x - c)},${f(y - d)} L${f(x + c)},${f(y + d)}`, clamp(p * 2), 18) + chalkLine(`M${f(x + d)},${f(y - c)} L${f(x - d)},${f(y + c)}`, clamp(p * 2 - 1), 18);
}
// Kreide-Ellipse (Einkreisen)
const ring = (x, y, rx, ry, p) => chalkLine(`M${x - rx},${y} A${rx},${ry} 0 1 1 ${x - rx},${y + .1}`, p, 7);

// Buch zu, Mitte 0,0
const buch = (s = 1) => G(`scale(${s})`, R(-96, -124, 192, 248, 10, K.creme) + R(-104, -132, 184, 248, 10, K.blau) + R(-104, -132, 26, 248, 8, K.braun, 4.5) + R(-74, -100, 140, 70, 6, K.creme, 4) + LN('M-58,-76 L50,-76 M-58,-54 L30,-54', 4));

// Turmhaus (Merchiston), Boden-Mitte 0,0
function turm(s = 1) {
  let r = R(-110, -440, 220, 440, 4, K.creme);
  for (let i = 0; i < 5; i++) r += R(-118 + i * 50, -476, 36, 40, 3, K.creme, 4.5);
  r += R(-30, -120, 60, 120, 28, K.braun) + R(-24, -340, 34, 54, 16, K.haarDunkel, 4) + R(40, -250, 34, 54, 16, K.haarDunkel, 4);
  r += LN('M-110,-300 L-60,-300 M60,-180 L110,-180 M-110,-160 L-70,-160', 3.5);
  return G(`scale(${s})`, r);
}

// Schwarzer Hahn (schaut nach rechts), Füsse bei 0,0
function hahn(s = 1) {
  let r = P('M-40,-78 Q-120,-150 -86,-206 Q-70,-140 -22,-112 Z', K.gd) + P('M-46,-70 Q-140,-100 -138,-160 Q-96,-112 -30,-98 Z', K.gruen, 4.5) + P('M-48,-64 Q-128,-50 -146,-100 Q-96,-74 -36,-86 Z', K.gd);
  r += R(-20, -40, 10, 40, 4, K.orange, 3.5) + R(12, -40, 10, 40, 4, K.orange, 3.5) + LN('M-30,0 L0,0 M2,0 L34,0', 5);
  r += E(0, -76, 64, 46, K.gd);
  r += P('M-34,-84 Q2,-48 34,-78 Q6,-100 -34,-84 Z', K.gd, 4) + LN('M-20,-78 Q0,-66 18,-76', 3);
  r += P('M18,-104 Q28,-140 46,-152 L72,-124 Q56,-92 42,-80 Z', K.gd);
  r += C(52, -132, 26, K.gd);
  r += P('M30,-152 q2,-24 14,-12 q6,-26 18,-6 q12,-20 16,4 Q52,-150 30,-152 Z', K.rot, 4);
  r += P('M74,-138 L100,-128 L74,-118 Z', K.gelb, 4) + E(70, -106, 8, 12, K.rot, 4);
  r += C(60, -136, 6, '#ffffff', 0) + C(61.5, -136, 3, '#111111', 0);
  return G(`scale(${s})`, r);
}
// Russwolke (graue Wölkchen)
const russ = (x, y, t, a) => [[-50, -10, 26], [30, -30, 20], [60, 20, 18], [-20, 30, 16]].map(([dx, dy, r], i) =>
  `<circle cx="${(x + dx + Math.sin(t * 2 + i) * 6).toFixed(1)}" cy="${(y + dy - ((t * 18 + i * 9) % 30)).toFixed(1)}" r="${r}" fill="${K.gh}" opacity="${(.35 * a).toFixed(2)}"/>`).join('');

// Kreide-Uhr mit gefülltem Viertel (Minuten-Sektor q 0..1 → 0..15 min)
function uhr(x, y, r, q, p) {
  let s = chalkLine(`M${x - r},${y} A${r},${r} 0 1 1 ${x - r},${y + .1}`, p, 8);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, c = Math.sin(a), d = -Math.cos(a);
    s += chalkLine(`M${(x + c * r * .8).toFixed(1)},${(y + d * r * .8).toFixed(1)} L${(x + c * r * .9).toFixed(1)},${(y + d * r * .9).toFixed(1)}`, clamp(p * 2 - 1), 5);
  }
  if (p > .5) {
    const am = q * Math.PI / 2;
    if (q > 0.01) s += `<path d="M${x},${y} L${x},${y - r * .78} A${r * .78},${r * .78} 0 0 1 ${(x + Math.sin(am) * r * .78).toFixed(1)},${(y - Math.cos(am) * r * .78).toFixed(1)} Z" fill="${K.gh}" opacity=".35"/>`;
    s += chalkLine(`M${x},${y} L${x},${y - r * .45}`, 1, 10);
    s += chalkLine(`M${x},${y} L${(x + Math.sin(am) * r * .74).toFixed(1)},${(y - Math.cos(am) * r * .74).toFixed(1)}`, 1, 7);
  }
  return s;
}

// Tabelle Zahl / Partner (Zweierpotenzen) – das Prinzip
const TX0 = 272, TDX = 100, TY1 = 770, TY2 = 900;
const ZAHLEN = [2, 4, 8, 16, 32, 64, 128];
const colX = i => TX0 + i * TDX;
function tabelle(t, pg, pTop, pBot) {
  let s = chalkLine(`M215,${(TY1 + TY2) / 2 - 18} L910,${(TY1 + TY2) / 2 - 18}`, pg, 6) + chalkLine(`M218,${TY1 - 70} L218,${TY2 + 30}`, pg, 6);
  s += chalkText(T('zahl'), X0, TY1, {size: 44, disp: false, p: pg});
  s += chalkText(T('partner'), X0, TY2, {size: 44, disp: false, p: pg});
  ZAHLEN.forEach((z, i) => {
    s += chalkText(String(z), colX(i), TY1, {size: 56, anchor: 'middle', p: clamp(pTop * 7 - i)});
    s += chalkText(String(i + 1), colX(i), TY2, {size: 56, anchor: 'middle', p: clamp(pBot * 7 - i)});
  });
  return s;
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 76, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 84, {size: 76, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tm = kw('hook', 'mal'), tp = Math.min(kw('hook', 'plus'), b.end - .8);
    // grosses ×, das sich beim Wort „Plusrechnen“ zum + dreht
    s += (malPlus(640, 900 + idle(t, 2, 4), 130, prog(t, Math.min(.1, tm), .5), prog(t, tp - .2, .6)));
    if (t > tp) {
      [[470, 740, 0], [820, 760, .12], [830, 1060, .24], [470, 1070, .36]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, tp + d, .35)));
    }
    s += place(210, FLOOR + idle(t, 2, 2), .5 * pop(t, .05, .4), figure(NAPIER, {...(t > tp ? POSE.zeigen : POSE.denken), expr: t > tp ? 'lachen' : 'denken', blink: blinkAt(t, 1)}));
    return s;
  },
  astro(t, b) {
    let s = chalkText(T('ort2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const ta = kw('astro', 'astro'), tr = kw('astro', 'riesig'), te = kw('astro', 'ewig'), tf = Math.min(kw('astro', 'fehler'), b.end - .8);
    // Sternenhimmel
    [[560, 500], [700, 560], [850, 480], [640, 450], [900, 590], [480, 600]].forEach(([x, y], i) => s += stern(x, y, (.7 + .2 * Math.sin(t * 3 + i)) * pop(t, Math.min(ta, b.start + .3) + i * .08, .35)));
    // Riesen-Multiplikation
    const ma = Math.min(tr - .4, b.start + 1);
    s += chalkText(T('zahl1'), 880, 770, {size: 64, anchor: 'end', p: prog(t, ma, .6)});
    s += chalkText(T('zahl2'), 880, 850, {size: 64, anchor: 'end', p: prog(t, ma + .5, .6)});
    s += chalkLine('M520,880 L890,880', prog(t, ma + 1, .3), 8);
    // Kritzel-Zeilen: endloses Rechnen
    for (let i = 0; i < 4; i++) {
      const y = 930 + i * 50, x1 = 880 - i * 40, x0 = 560 - i * 40;
      let d = `M${x1},${y}`; for (let k = 1; k <= 10; k++) d += ` L${lerp(x1, x0, k / 10).toFixed(0)},${y + (k % 2 ? -14 : 10)}`;
      s += chalkLine(d, prog(t, ma + 1.2 + i * .5, .6), 6);
    }
    if (t > te - .2) s += chalkText(T('ewig'), 880, 1160, {size: 44, disp: false, anchor: 'end', p: prog(t, te - .2, .5)});
    if (t > tf - .2) {
      s += chalkCross(700, 1000, 70, prog(t, tf - .2, .4));
      s += G(`translate(470 1240) scale(${pop(t, tf, .4).toFixed(3)}) rotate(-6)`, chalkText(T('fehler'), 0, 0, {size: 72, anchor: 'middle'}));
    }
    const fehler = t > tf;
    s += place(190, FLOOR + idle(t, 2, 2), .45 * pop(t, b.start + .1, .4), figure(ASTRONOM, {...(fehler ? POSE.staunen : POSE.denken), expr: fehler ? 'verwirrt' : t > te ? 'denken' : 'freundlich', blink: blinkAt(t, 2), schweiss: t > te}));
    return s;
  },
  napier(t, b) {
    let s = chalkText(T('ort3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('napier', 'napier'), tz = kw('napier', 'zwanzig'), tt = Math.min(kw('napier', 'trick'), b.end - .7);
    s += chalkText(T('wer'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, Math.min(tn - .3, b.start + .4), .6)});
    s += G(`translate(770 ${FLOOR}) scale(${pop(t, b.start, .4).toFixed(3)})`, turm(1), RIM);
    // Jahre zählen 1 → 20
    const ca = Math.min(tn, b.start + .8), n = Math.max(1, Math.round(lerp(1, 20, easeInOut(prog(t, ca, Math.max(.6, tz - ca + .3))))));
    if (t > ca) {
      s += G(`translate(500 760) scale(${pop(t, ca, .35).toFixed(3)})`, chalkText(String(n), 0, 0, {size: 120, anchor: 'middle'}));
      s += chalkText(T('jahre'), 500, 830, {size: 44, disp: false, anchor: 'middle', p: prog(t, ca + .2, .4)});
      if (t > tz) s += chalkUnderline(430, 570, 852, prog(t, tz, .4));
    }
    if (t > tt - .2) {
      s += G(`translate(250 ${880 + idle(t, 3, 5)}) scale(${(.65 * pop(t, tt - .2, .4)).toFixed(3)})`, bulb(1), RIM);
      s += chalkText(T('trick'), 330, 990, {size: 56, disp: false, p: prog(t, tt - .2, .3)});
    }
    s += place(230, FLOOR + idle(t, 2, 2), .45 * pop(t, b.start + .1, .4), figure(NAPIER, {...(t > tt ? POSE.staunen : POSE.denken), expr: t > tt ? 'lachen' : 'denken', blink: blinkAt(t, 3)}));
    return s;
  },
  idee(t, b) {
    let s = chalkText(T('ort4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tz = kw('idee', 'zahl'), tp = kw('idee', 'partner'), tl = Math.min(kw('idee', 'log'), b.end - .8);
    const za = Math.min(tz - .3, b.start + .4), pa = Math.min(tp - .2, za + 1);
    s += tabelle(t, prog(t, b.start, .5), prog(t, za, .9), prog(t, pa, .9));
    // Pfeile Zahl → Partner
    if (t > pa) ZAHLEN.forEach((z, i) => s += chalkArrow(colX(i), TY1 + 18, colX(i), TY2 - 56, clamp(prog(t, pa, .9) * 7 - i), 5));
    if (t > tl - .3) {
      s += chalkLine(`M${colX(0) - 30},${TY2 + 30} Q${colX(0) - 30},${TY2 + 60} ${colX(3) - 20},${TY2 + 60} L${colX(3)},${TY2 + 84} L${colX(3) + 20},${TY2 + 60} Q${colX(6) + 30},${TY2 + 60} ${colX(6) + 30},${TY2 + 30}`, prog(t, tl - .3, .5), 7);
      s += chalkText(T('log'), colX(3), TY2 + 160, {size: 64, anchor: 'middle', p: prog(t, tl - .1, .5)});
      s += stern(colX(3) + tw(T('log'), 64, true) / 2 + 40, TY2 + 110, pop(t, tl + .2, .35));
    }
    s += place(150, FLOOR + idle(t, 2, 2), .36 * pop(t, b.start + .1, .4), figure(NAPIER, {...(t > tl ? POSE.zeigen : POSE.stehen), expr: t > tl ? 'lachen' : 'freundlich', blink: blinkAt(t, 4)}));
    return s;
  },
  rechnung(t, b) {
    let s = chalkText(T('ort5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tv = kw('rechnung', 'vier'), tz = kw('rechnung', 'zz'), tp = kw('rechnung', 'zweiplus'), ts = kw('rechnung', 'sieben'), th = Math.min(kw('rechnung', 'hundert'), b.end - 1);
    s += tabelle(t, 1, 1, 1);
    const va = Math.min(tv - .2, b.start + .3);
    s += ring(colX(1), TY1 - 18, 40, 44, prog(t, va, .4));
    s += ring(colX(4), TY1 - 18, 44, 44, prog(t, Math.max(tz - .2, va + .4), .4));
    if (t > tp - .3) {
      s += ring(colX(1), TY2 - 18, 40, 46, prog(t, tp - .3, .4)) + ring(colX(4), TY2 - 18, 40, 46, prog(t, tp, .4));
      s += chalkText(T('summe'), CX, 1060, {size: 88, anchor: 'middle', p: prog(t, tp, Math.max(.5, ts - tp))});
    }
    if (t > ts) s += ring(colX(6), TY2 - 18, 40, 46, prog(t, ts, .4));
    if (t > th - .5) {
      s += chalkArrow(colX(6), TY2 - 62, colX(6), TY1 + 18, prog(t, th - .5, .4), 7);
      s += ring(colX(6), TY1 - 18, 50, 44, prog(t, th - .2, .4));
    }
    if (t > th) {
      s += G(`translate(${CX} 1200) scale(${pop(t, th, .4).toFixed(3)})`, chalkText(T('ergebnis'), 0, 0, {size: 80, anchor: 'middle'}));
      s += chalkCheck(CX + tw(T('ergebnis'), 80, true) / 2 + 30, 1170, prog(t, th + .3, .4));
    }
    return s;
  },
  buch(t, b) {
    let s = chalkText(T('ort6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tb = kw('buch', 'buch'), tt = kw('buch', 'tabellen'), tm = kw('buch', 'bmal'), tp = Math.min(kw('buch', 'bplus'), b.end - .8);
    const ba = Math.min(tb - .3, b.start + .3);
    s += G(`translate(260 ${790 + idle(t, 2.2, 4)}) scale(${pop(t, ba, .4).toFixed(3)}) rotate(-5)`, buch(1), RIM);
    s += chalkText(T('tafeln'), 260, 1000, {size: 44, disp: false, anchor: 'middle', p: prog(t, ba + .3, .6)});
    // Tafel-Seite mit Zahlenkolonnen
    const ta = Math.min(tt - .3, ba + .8);
    if (t > ta) {
      let pg = R(-150, -190, 300, 380, 8, K.pergament) + LN('M-10,-170 L-10,170', 3);
      for (let i = 0; i < 9; i++) {
        const q = clamp(prog(t, ta + .2, 1.2) * 9 - i);
        if (q > 0) pg += LN(`M-130,${-150 + i * 38} L${(-130 + 100 * q).toFixed(0)},${-150 + i * 38} M10,${-150 + i * 38} L${(10 + 120 * q).toFixed(0)},${-150 + i * 38}`, 6);
      }
      s += G(`translate(700 ${800 + idle(t + 1, 2, 3)}) scale(${pop(t, ta, .4).toFixed(3)}) rotate(4)`, pg, RIM);
    }
    // × wird zu +
    if (t > tm - .3) {
      s += malPlus(CX, 1140, 70, prog(t, tm - .3, .4), prog(t, tp - .2, .6));
      if (t > tp) s += stern(CX - 120, 1100, pop(t, tp, .35)) + stern(CX + 120, 1170, pop(t, tp + .15, .35));
    }
    return s;
  },
  briggs(t, b) {
    let s = chalkText(T('ort7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tpr = kw('briggs', 'prof'), tb = kw('briggs', 'begeistert'), tr = kw('briggs', 'reist'), te = Math.min(kw('briggs', 'edin'), b.end - .7);
    s += chalkText(T('prof'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, Math.min(tpr - .3, b.start + .4), .6)});
    // Reiseweg London → Edinburgh (Norden oben)
    const L = [720, 1150], Ed = [600, 680], Cc = [860, 920];
    const bez = u => [(1 - u) * (1 - u) * L[0] + 2 * u * (1 - u) * Cc[0] + u * u * Ed[0], (1 - u) * (1 - u) * L[1] + 2 * u * (1 - u) * Cc[1] + u * u * Ed[1]];
    const ma = Math.min(tr - .5, b.start + .6);
    s += G(`translate(${L[0]} ${L[1]}) scale(${pop(t, b.start + .2, .35).toFixed(3)})`, C(0, 0, 16, K.rot, 4), RIM);
    s += chalkText(T('london'), L[0], L[1] + 70, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .3, .4)});
    s += G(`translate(${Ed[0]} ${Ed[1]}) scale(${pop(t, ma, .35).toFixed(3)})`, C(0, 0, 16, K.rot, 4), RIM);
    const u = easeInOut(prog(t, tr, Math.max(.8, te - tr + .2)));
    for (let i = 0; i < 12; i++) {
      const a = i / 12, e = (i + .55) / 12, q = clamp((u * 12) - i);
      if (q > 0) { const p1 = bez(a), p2 = bez(lerp(a, e, q)); s += chalkLine(`M${p1[0].toFixed(1)},${p1[1].toFixed(1)} L${p2[0].toFixed(1)},${p2[1].toFixed(1)}`, 1, 6); }
    }
    if (t > tr) { const pt = bez(u); s += G(`translate(${pt[0].toFixed(1)} ${pt[1].toFixed(1)}) scale(${pop(t, tr, .3).toFixed(3)})`, C(0, 0, 13, K.gelb, 4), RIM); }
    s += chalkText(T('jahr'), 900, 930, {size: 56, disp: false, anchor: 'end', p: prog(t, tr, .4)});
    if (t > te - .3) {
      s += chalkText(T('edin'), Ed[0], Ed[1] - 40, {size: 44, disp: false, anchor: 'middle', p: prog(t, te - .3, .4)});
      s += stern(Ed[0] + 140, Ed[1] - 60, pop(t, te, .35));
    }
    // Briggs mit Napiers Buch
    const bg = t > tb - .1;
    if (bg) [[110, 950, 0], [300, 930, .15]].forEach(([x, y, d]) => s += chalkText('!', x, y + idle(t + d * 9, 4, 4), {size: 88, anchor: 'middle', p: prog(t, tb - .1 + d, .2)}));
    s += place(200, FLOOR + idle(t, 2, 2), .45 * pop(t, b.start + .1, .4), figure(BRIGGS, {...(bg && t < tr ? POSE.staunen : POSE.geben), lProp: bg && t < tr ? '' : buch(.32), expr: bg ? 'lachen' : 'freundlich', blink: blinkAt(t, 5)}));
    return s;
  },
  stille(t, b) {
    let s = chalkText(T('ort8'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tst = kw('stille', 'starrten'), tv = kw('stille', 'viertel'), tsm = kw('stille', 'stumm'), tb = Math.min(kw('stille', 'bewunderung'), b.end - .8);
    const ua = Math.min(tst - .3, b.start + .5);
    s += uhr(CX, 720, 100, easeInOut(prog(t, ua + .3, Math.max(.8, tv - ua + .3))), prog(t, ua, .5));
    if (t > tv - .2) s += chalkText(T('minuten'), CX, 880, {size: 44, disp: false, anchor: 'middle', p: prog(t, tv - .2, .5)});
    // stumme Sprechblasen „…“
    if (t > tsm - .2) [[370, 960, 0], [614, 960, .2]].forEach(([x, y, d]) => {
      const k = pop(t, tsm - .2 + d, .35);
      s += G(`translate(${x} ${y + idle(t + d * 9, 3, 3)}) scale(${k.toFixed(3)})`, E(0, 0, 54, 34, K.weiss, 4) + P(`M${d ? 14 : -14},28 L${d ? 30 : -30},52 L${d ? -4 : 4},32 Z`, K.weiss, 4) + C(-20, 0, 6, '#111111', 0) + C(0, 0, 6, '#111111', 0) + C(20, 0, 6, '#111111', 0), RIM);
    });
    if (t > tb - .1) [[200, 900, 0], [790, 900, .12], [290, 1020, .24], [700, 1020, .36]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, tb - .1 + d, .35)));
    const bw = t > tb;
    s += place(230, FLOOR + idle(t, 2, 2), .45 * pop(t, b.start + .1, .4), figure(NAPIER, {...(bw ? POSE.staunen : POSE.stehen), expr: bw ? 'lachen' : 'staunen', blink: t > tst ? false : blinkAt(t, 6)}));
    s += flip(760, place(760, FLOOR + idle(t + 1, 2, 2), .45 * pop(t, b.start + .2, .4), figure(BRIGGS, {...(bw ? POSE.staunen : POSE.stehen), expr: bw ? 'lachen' : 'staunen', blink: t > tst ? false : blinkAt(t, 7)})));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tz = kw('pointe', 'zauberer'), ts = kw('pointe', 'sage'), td = kw('pointe', 'dieb'), th = Math.min(kw('pointe', 'hahn'), b.end - 1.2);
    s += chalkText(T('sage'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, ts - .2, .5)});
    // „Zauberer?“ mit Funkeln
    const za = Math.min(tz - .3, b.start + .5);
    s += G(`translate(560 ${(700 + idle(t, 2, 4)).toFixed(1)}) scale(${pop(t, za, .4).toFixed(3)}) rotate(-4)`, chalkText(T('zauberer'), 0, 0, {size: 88, anchor: 'middle'}));
    if (t > za) [[330, 620, 0], [800, 640, .2], [760, 760, .4]].forEach(([x, y, d]) => s += stern(x, y, (.6 + .3 * Math.sin(t * 5 + d * 10)) * pop(t, za + d, .35)));
    // Hahn mit Russ
    const ha = Math.min(th - .3, td);
    if (t > ha) {
      s += russ(720, 960, t, prog(t, ha, .5));
      s += G(`translate(700 ${FLOOR - 50}) scale(${(1.35 * pop(t, ha, .45)).toFixed(3)}) rotate(${(Math.sin(t * 4) * 3).toFixed(1)})`, hahn(1), RIM);
    }
    if (t > th) s += chalkText('?!', 880, 900, {size: 88, anchor: 'end', p: prog(t, th, .3)});
    s += place(230, FLOOR - 50 + idle(t, 2, 2), .45 * pop(t, b.start + .1, .4), figure(NAPIER, {...(t > td ? POSE.zeigenSeite : POSE.stehen), expr: t > th ? 'zwinkern' : t > tz ? 'lachen' : 'freundlich', blink: blinkAt(t, 8)}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'plus'), B.hook.end - .8) - .2, 'whoosh', .6); add(Math.min(kw('hook', 'plus'), B.hook.end - .8), 'sparkle', .5);
  add(B.astro.start, 'chalk'); add(Math.min(kw('astro', 'riesig') - .4, B.astro.start + 1), 'chalk', .7); add(kw('astro', 'fehler') - .2, 'buzz', .6);
  add(B.napier.start, 'pop', .6); add(kw('napier', 'zwanzig'), 'ding', .5); add(kw('napier', 'trick') - .2, 'sparkle', .6);
  add(B.idee.start, 'chalk'); add(kw('idee', 'partner') - .2, 'chalk', .7); add(kw('idee', 'log'), 'chime', .5);
  add(B.rechnung.start, 'chalk'); add(kw('rechnung', 'zweiplus'), 'chalk', .7); add(Math.min(kw('rechnung', 'hundert'), B.rechnung.end - 1), 'ding', .7);
  add(B.buch.start, 'chalk'); add(Math.min(kw('buch', 'buch') - .3, B.buch.start + .3), 'thud', .7); add(Math.min(kw('buch', 'bplus'), B.buch.end - .8) - .2, 'whoosh', .6);
  add(B.briggs.start, 'chalk'); add(kw('briggs', 'begeistert') - .1, 'gasp', .5); add(kw('briggs', 'reist'), 'zip', .5);
  add(B.stille.start, 'chalk'); add(kw('stille', 'stumm') - .2, 'hmm', .4); add(Math.min(kw('stille', 'bewunderung'), B.stille.end - .8), 'sparkle', .6);
  add(B.pointe.start, 'chalk'); add(Math.min(kw('pointe', 'zauberer') - .3, B.pointe.start + .5), 'sparkle', .5); add(Math.min(kw('pointe', 'hahn') - .3, kw('pointe', 'dieb')), 'boing', .6);
}
