// Folge: Ada Lovelace schreibt das erste Computerprogramm – Szenen (eine Funktion pro Beat-ID aus episode.json)
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen: Ada (London, 1830er/40er, Kleid, Dutt), Babbage (Gehrock, Halbglatze), Menabrea (Offizier/Ingenieur, Schnurrbart)
const ADA = {kleidung: 'kleid', farbe: K.blau, haar: 'dutt', haarFarbe: K.haarDunkel};
const BABBAGE = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.creme, haar: 'glatze', haarFarbe: K.haarBraun};
const MENABREA = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};

// ---------- Requisiten ----------
// Schreibfeder, Spitze bei 0,0
const feder = (s = 1, r = 0) => G(`scale(${s}) rotate(${r})`, P('M0,0 Q22,-70 86,-150 Q60,-62 10,4 Z', K.weiss, 4) + LN('M4,-2 Q40,-70 80,-140', 3.5));
// Blatt Papier, Mitte 0,0 (w × h), n Zeilen, p 0..1 schreibt die Zeilen
function blatt(w = 200, h = 260, p = 1, n = 6, top = 40) {
  let s = R(-w / 2, -h / 2, w, h, 6, K.weiss);
  for (let i = 0; i < n; i++) {
    const k = clamp(p * n - i); if (k <= 0) break;
    const y = -h / 2 + top + i * 30, x0 = -w / 2 + 24, len = (w - 48) * (i === n - 1 ? .6 : 1);
    s += `<path d="M${x0},${y} q${len / 8},-8 ${len / 4},0 t${len / 4},0 t${len / 4},0 t${len / 4},0" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - k).toFixed(3)}"/>`;
  }
  return s;
}
const placeBlatt = (x, y, s, rot = 0, inner = blatt()) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`, inner, RIM);
// Tinte auf Papier (dunkle Schrift), Mitte x,y
const ink = (txt, x, y, size = 38, ex = '') => `<text x="${x}" y="${y}" ${FD} font-size="${size}" text-anchor="middle" fill="#111111" ${ex}>${esc(txt)}</text>`;
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3));
// Zahnrad (Mitte 0,0), Radius r, n Zähne, Drehung a (Grad)
function zahnrad(r, n, a, col = K.metall) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, w = Math.PI / n;
    const pts = [[r, a0 - w * .5], [r + r * .22, a0 - w * .3], [r + r * .22, a0 + w * .3], [r, a0 + w * .5], [r, a0 + w * 1.5]];
    pts.forEach(([rr, aa], j) => d += `${i === 0 && j === 0 ? 'M' : 'L'}${(rr * Math.cos(aa)).toFixed(1)},${(rr * Math.sin(aa)).toFixed(1)} `);
  }
  return G(`rotate(${a.toFixed(1)})`, P(d + 'Z', col, 4.5) + C(0, 0, r * .32, K.gd, 4) + C(0, 0, r * .12, K.creme, 3));
}
// Lochkarte (Mitte 0,0) mit Lochmuster (seed)
function lochkarte(seed = 0) {
  let s = R(-56, -34, 112, 68, 6, K.creme, 4);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if (((r * 7 + c * 3 + seed * 5) % 4) !== 0) s += `<circle cx="${-40 + c * 16}" cy="${-16 + r * 16}" r="4.5" fill="#111111"/>`;
  return s;
}
// Musiknote in Kreide (Kopf unten links bei x,y), p = Zeichnen
function note(x, y, s, p) {
  if (p <= 0) return '';
  let r = `<ellipse cx="${x}" cy="${y}" rx="${16 * s}" ry="${11 * s}" fill="${K.weiss}" transform="rotate(-20 ${x} ${y})" opacity="${clamp(p * 2).toFixed(2)}" filter="url(#chalk)"/>`;
  r += chalkLine(`M${x + 14 * s},${y - 4 * s} L${x + 14 * s},${y - 70 * s} Q${x + 30 * s},${y - 52 * s} ${x + 40 * s},${y - 40 * s}`, p, 6);
  return r;
}
// Käfer („Bug“), Mitte 0,0, Beine wackeln mit t
function kaefer(t) {
  const w = Math.sin(t * 18) * 6;
  let s = '';
  [-1, 1].forEach(sd => [-24, 0, 24].forEach((y, i) => s += LN(`M${sd * 30},${y} L${sd * 62},${y - 10 + (i % 2 ? w : -w)} L${sd * 74},${y + 10}`, 6)));
  s += LN(`M-12,-54 Q-26,-90 -44,-${96 + w}`, 5) + LN(`M12,-54 Q26,-90 44,-${96 - w}`, 5);
  s += E(0, 4, 44, 56, K.gruen) + LN('M0,-48 L0,58', 4) + C(-18, -6, 7, K.gd, 3) + C(16, 18, 6, K.gd, 3) + C(-14, 30, 5, K.gd, 3);
  s += E(0, -54, 26, 20, K.gd) + C(-10, -58, 6, K.weiss, 2.5) + C(10, -58, 6, K.weiss, 2.5) + C(-9, -58, 2.5, '#111111', 0) + C(11, -58, 2.5, '#111111', 0);
  return s;
}
// Gedankenblase in Kreide (Ellipse) + Punkte zum Kopf
function blase(cx, cy, rx, ry, p, dots = []) {
  let s = chalkLine(`M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0`, p, 7);
  dots.forEach(([x, y, r], i) => { if (p > .3 + i * .15) s += chalkLine(`M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`, 1, 6); });
  return s;
}
// Ada schreibt (Füsse bei x)
function adaSchreibt(t, x, s, seed, o = {}) {
  return place(x, FLOOR + idle(t, 2, 2), s, figure(ADA, {...POSE.geben, lProp: G(`translate(-6 ${-6 + Math.sin(t * 16) * 6})`, feder(.8, 20)), expr: o.expr || 'denken', blink: blinkAt(t, seed)}));
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .3, .4)}));
    const tp = kw('hook', 'prog'), th = kw('hook', 'hundert'), tc = kw('hook', 'comp');
    // Adas Blatt mit Tabelle
    s += placeBlatt(450, 1090, .62 * pop(t, .1, .4), -4, blatt(220, 280, prog(t, .2, Math.max(1, tp - .2)), 6, 46));
    // Pfeil „+100 Jahre“ zum Computer
    if (t > th - .2) {
      s += chalkArrow(540, 1000, 640, 940, prog(t, th - .2, .5));
      s += chalkText(T('jahre'), 600, 880, {size: 44, disp: false, anchor: 'middle', p: prog(t, th, .5)});
    }
    // Kreide-Computer mit Fragezeichen
    if (t > tc - .4) {
      const k = prog(t, tc - .4, .7);
      s += chalkLine('M660,930 L900,930 L900,1110 L660,1110 Z', k, 8);
      s += chalkLine('M760,1110 L740,1170 L820,1170 L800,1110 M700,1176 L860,1176', clamp(k * 1.4 - .4), 8);
      if (t > tc) s += G(`translate(780 ${1060 + idle(t, 3, 4)}) scale(${pop(t, tc, .4).toFixed(3)})`, chalkText('?', 0, 0, {size: 120, anchor: 'middle'}));
    }
    s += adaSchreibt(t, 210, .56 * pop(t, 0, .4), 1, {expr: t > tc ? 'zwinkern' : 'denken'});
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const t17 = kw('ort', 'siebzehn'), tby = kw('ort', 'byron'), ttr = kw('ort', 'trifft'), tba = kw('ort', 'babbage');
    s += chalkText(T('ada'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, Math.min(t17, b.start + .5) - .1, .6)});
    if (t > tby - .2) {
      s += chalkText(T('vater'), X0, TITLE_Y + 136, {size: 44, disp: false, color: K.gh, p: prog(t, tby - .2, .6)});
      s += G(`translate(760 ${520 + idle(t, 2.4, 4)}) scale(${(.75 * pop(t, tby - .1, .4)).toFixed(3)})`, feder(1, 25), RIM);
    }
    // Babbage kommt von rechts
    const wk = easeOut(prog(t, ttr - .5, .9));
    if (t > ttr - .5) {
      s += place(lerp(1180, 720, wk), FLOOR - Math.abs(Math.sin(t * 9)) * 10 * (wk < 1 ? 1 : 0), .6, figure(BABBAGE, {...(t > tba + .3 ? POSE.zeigen : POSE.stehen), expr: 'freundlich', blink: blinkAt(t, 2)}));
    }
    if (t > tba - .1) {
      s += chalkText(T('erfinder'), 720, 820, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tba - .1, .4)});
      s += chalkText(T('babbage'), 720, 872, {size: 44, disp: false, anchor: 'middle', p: prog(t, tba, .6)});
    }
    s += place(260, FLOOR + idle(t, 2, 2), .58 * pop(t, b.start, .45), figure(ADA, {...(t > ttr ? POSE.zeigenSeite : POSE.stehen), expr: t > tba ? 'lachen' : t > ttr ? 'staunen' : 'freundlich', blink: blinkAt(t, 3)}));
    return s;
  },
  maschine(t, b) {
    let s = chalkText(T('maschine'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .7)});
    const tp = kw('maschine', 'plant'), tk = kw('maschine', 'karten'), tw_ = kw('maschine', 'webstuhl'), tn = kw('maschine', 'nie');
    if (t > tk - .2) s += chalkText(T('karten'), X0, TITLE_Y + 76, {size: 44, disp: false, p: prog(t, tk - .2, .6)});
    if (t > tw_ - .2) s += chalkText(T('webstuhl'), X0, TITLE_Y + 126, {size: 34, disp: false, color: K.gh, p: prog(t, tw_ - .2, .5)});
    // Maschine in Kreide: Rahmen, drei Säulen mit Zahlenrädern
    const pk = prog(t, Math.min(tp, b.start + .4) - .3, 1.6);
    s += chalkLine('M480,720 L900,720 L900,1240 L480,1240 Z', clamp(pk * 1.6), 8);
    [560, 690, 820].forEach((x, i) => {
      s += chalkLine(`M${x},740 L${x},980`, clamp(pk * 2 - .4 - i * .1), 6);
      [770, 815, 860, 905, 950].forEach((y, j) => s += chalkLine(`M${x - 40},${y} a40,11 0 1,0 80,0 a40,11 0 1,0 -80,0`, clamp(pk * 3 - 1 - i * .15 - j * .08), 5));
    });
    // Zahnräder drehen sich
    const g = pop(t, b.start + .5, .4), rot = t * 40;
    if (g > 0) {
      s += G(`translate(600 1120) scale(${g.toFixed(3)})`, zahnrad(70, 12, rot), RIM);
      s += G(`translate(728 1080) scale(${g.toFixed(3)})`, zahnrad(44, 8, -rot * 1.6 + 12, K.gelb), RIM);
      s += G(`translate(820 1150) scale(${g.toFixed(3)})`, zahnrad(52, 10, rot * 1.3, K.metall), RIM);
    }
    // Lochkarten wandern in die Maschine
    if (t > tk - .3) {
      const sh = (t - (tk - .3)) * 70, ap = pop(t, tk - .3, .4);
      for (let i = 0; i < 6; i++) {
        const x = 420 - i * 124 + sh % 124 - 40;
        if (x > 470 || x < 110) continue;
        s += G(`translate(${x.toFixed(1)} ${(640 + (i % 2) * 6).toFixed(1)}) rotate(${i % 2 ? 4 : -4}) scale(${(.9 * ap).toFixed(3)})`, lochkarte(i + Math.floor(sh / 124)), RIM);
      }
    }
    // Nie gebaut
    if (t > tn - .1) {
      s += chalkCross(690, 960, 150, prog(t, tn - .2, .3));
      s += G(`translate(900 ${560 + idle(t, 3, 3)}) scale(${pop(t, tn, .4).toFixed(3)}) rotate(-4)`, chalkText(T('nie'), 0, 0, {size: 64, anchor: 'end'}));
    }
    s += place(200, FLOOR + idle(t, 2, 2), .58 * pop(t, b.start, .4), figure(BABBAGE, {...(t > tn ? POSE.staunen : POSE.zeigen), expr: t > tn ? 'verwirrt' : t > tk ? 'lachen' : 'freundlich', schweiss: t > tn + .2, blink: blinkAt(t, 4)}));
    return s;
  },
  artikel(t, b) {
    let s = chalkText(T('artikel'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tm = kw('artikel', 'menabrea'), tf = kw('artikel', 'fr'), tu = kw('artikel', 'uebersetzt'), te = kw('artikel', 'en');
    s += chalkText(T('menabrea'), X0, TITLE_Y + 76, {size: 44, disp: false, p: prog(t, Math.min(tm, b.start + .5), .7)});
    // Französischer Text
    let fr = blatt(220, 280, 1, 6, 80) + ink('FR', 0, -86, 44);
    s += placeBlatt(230, 760 + idle(t, 1.6, 3), .62 * pop(t, b.start + .2, .4), -4, fr);
    if (t > tf - .2) s += chalkText(T('fr'), 230, 912, {size: 44, disp: false, anchor: 'middle', p: prog(t, tf - .2, .5)});
    // Übersetzung
    if (t > tu - .3) {
      s += chalkArrow(340, 740, 600, 740, prog(t, tu - .3, .5));
      s += chalkText(T('uebersetzt'), 470, 690, {size: 44, disp: false, anchor: 'middle', p: prog(t, tu - .1, .5)});
      let en = blatt(220, 280, prog(t, tu, Math.max(1, te - tu + .6)), 6, 80) + ink('EN', 0, -86, 44);
      s += placeBlatt(720, 760 + idle(t + 1, 1.6, 3), .62 * pop(t, tu - .1, .4), 4, en);
    }
    if (t > te - .2) s += chalkText(T('en'), 720, 912, {size: 44, disp: false, anchor: 'middle', p: prog(t, te - .2, .5)});
    s += place(230, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(MENABREA, {...POSE.stehen, expr: t > tf ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 5)}));
    s += adaSchreibt(t, 720, .52 * pop(t, tu - .4, .4), 6, {expr: t > te ? 'freundlich' : 'denken'});
    return s;
  },
  notizen(t, b) {
    let s = chalkText(T('notizen'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('notizen', 'notizen'), td = kw('notizen', 'dreimal'), ta = kw('notizen', 'artikel');
    // Artikel: ein Blatt
    s += placeBlatt(390, 1060, .58 * pop(t, b.start + .1, .4), -2, blatt(200, 260, 1, 6, 40));
    s += chalkText(T('artikelLbl'), 390, 1210, {size: 44, disp: false, anchor: 'middle', p: prog(t, Math.min(ta, b.start + .6), .5)});
    // Notizen: drei Blätter übereinander
    const lab = ['A B C', 'D E F', 'G'];
    for (let i = 0; i < 3; i++) {
      const ti = i === 0 ? tn - .2 : td - .3 + i * .35;
      if (t < ti) continue;
      s += placeBlatt(650 + (i % 2) * 14, 1060 - i * 150, .58 * pop(t, ti, .4), i % 2 ? 3 : -2, blatt(200, 260, prog(t, ti, .8), 6, 70) + ink(lab[i], 0, -76, 36));
    }
    s += chalkText(T('notizenLbl'), 650, 1210, {size: 44, disp: false, anchor: 'middle', p: prog(t, tn - .1, .5)});
    // × 3
    if (t > td) {
      s += G(`translate(845 ${860 + idle(t, 3, 4)}) scale(${pop(t, td + .3, .45).toFixed(3)}) rotate(-6)`, chalkText(T('mal3'), 0, 0, {size: 88, anchor: 'middle'}));
      [[840, 700], [880, 1000]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.2 * pop(t, td + .5 + i * .1, .3)));
    }
    s += place(160, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start, .4), figure(ADA, {...(t > td ? POSE.zeigen : POSE.stehen), expr: t > td ? 'lachen' : 'freundlich', blink: blinkAt(t, 7)}));
    return s;
  },
  noteg(t, b) {
    let s = chalkText(T('noteg'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tg = kw('noteg', 'g'), ts = kw('noteg', 'schritt'), tb = kw('noteg', 'bern');
    if (t > tb - .2) {
      s += chalkText(T('bern'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, tb - .2, .6)});
      s += chalkText(T('bwerte'), X0, TITLE_Y + 136, {size: 44, disp: false, color: K.gh, p: prog(t, tb + .2, .7)});
    }
    // Tabelle der Operationen (Note G: Schritte 1–7 = × − + ÷ ÷ − −)
    const x0 = 360, x1 = 900, y0 = 600, rh = 74;
    const gk = prog(t, Math.min(tg, b.start + .3) - .1, .8);
    s += chalkLine(`M${x0},${y0} L${x1},${y0} M${x0},${y0 + rh} L${x1},${y0 + rh} M${x0 + 90},${y0} L${x0 + 90},${y0 + rh * 8} M${x0 + 190},${y0} L${x0 + 190},${y0 + rh * 8}`, gk, 6);
    s += chalkText('#', x0 + 45, y0 + 54, {size: 44, disp: false, anchor: 'middle', p: gk});
    s += chalkText('op', x0 + 140, y0 + 54, {size: 44, disp: false, anchor: 'middle', p: gk});
    s += chalkText('V', x0 + 360, y0 + 54, {size: 44, disp: false, anchor: 'middle', p: gk});
    const ops = ['×', '−', '+', '÷', '÷', '−', '−'];
    ops.forEach((o, i) => {
      const ti = ts - .3 + i * .28, y = y0 + rh * (i + 1) + 54;
      if (t < ti) return;
      s += chalkText(String(i + 1), x0 + 45, y, {size: 44, disp: false, anchor: 'middle', p: prog(t, ti, .2)});
      s += chalkText(o, x0 + 140, y, {size: 56, anchor: 'middle', p: prog(t, ti + .05, .2)});
      s += chalkLine(`M${x0 + 220},${y - 16} q30,-14 60,0 t60,0 t60,0 t60,0`, prog(t, ti + .1, .3), 5);
    });
    if (t > ts + 1.6) s += chalkText('…', x0 + 45, y0 + rh * 8 + 40, {size: 56, anchor: 'middle', p: prog(t, ts + 1.6, .3)});
    // Ada zeigt auf die Tabelle
    s += place(180, FLOOR + idle(t, 2, 2), .52 * pop(t, b.start, .4), figure(ADA, {...POSE.zeigen, expr: t > tb ? 'lachen' : 'denken', blink: blinkAt(t, 8)}));
    return s;
  },
  programm(t, b) {
    const tj = kw('programm', 'jahr'), te = kw('programm', 'erstes');
    let s = chalkText(T('programm'), X0, TITLE_Y, {size: 88, p: prog(t, Math.min(tj, b.start + .3) - .1, .5)});
    // Gedrucktes Blatt mit Tabelle und Kürzel
    let inner = blatt(260, 320, 1, 7, 44) + ink('A.A.L.', 40, 138, 34);
    s += placeBlatt(650, 980 + idle(t, 1.6, 3), .95 * pop(t, b.start + .1, .4), 4, inner);
    s += chalkText(T('aal'), 650, 1200, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, b.start + .6, .6)});
    if (t > te - .1) {
      s += G(`translate(${CX} ${620 + idle(t, 2.4, 3)}) scale(${pop(t, te - .1, .45).toFixed(3)}) rotate(-3)`, chalkText(T('erstes'), 0, 0, {size: 64, anchor: 'middle'}));
      s += chalkUnderline(CX - 360, CX + 360, 650, prog(t, te + .4, .4));
      [[150, 720], [880, 760], [460, 820], [880, 1160]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.3 * pop(t, te + i * .1, .3)));
    }
    s += place(220, FLOOR + idle(t, 2, 2), .58 * pop(t, b.start, .4), figure(ADA, {...(t > te ? POSE.staunen : POSE.zeigenSeite), expr: t > te ? 'lachen' : 'freundlich', blink: blinkAt(t, 9)}));
    return s;
  },
  musik(t, b) {
    let s = chalkText(T('musik'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tw_ = kw('musik', 'weiter'), tm = kw('musik', 'musik'), tr = kw('musik', 'rechnen');
    if (t > tm - .2) s += chalkText(T('komponieren'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, tm - .2, .6)});
    if (t > tr - .2) s += chalkText(T('rechnen'), X0, TITLE_Y + 136, {size: 44, disp: false, color: K.gh, p: prog(t, tr - .2, .5)});
    // Gedankenblase mit Zahnrad, aus dem Noten steigen
    const bp = prog(t, Math.min(tw_, b.start + .6) - .3, .6);
    s += blase(650, 880, 230, 220, bp, [[330, 980, 10], [370, 950, 14], [420, 915, 18]]);
    if (bp > .5) s += G(`translate(650 ${1000}) scale(${pop(t, Math.min(tw_, b.start + .6), .4).toFixed(3)})`, zahnrad(58, 10, t * 50), RIM);
    if (t > tm - .1) {
      [[560, 900, 0], [680, 860, .25], [760, 940, .5], [600, 780, .75], [720, 760, 1]].forEach(([x, y, d]) => {
        const k = prog(t, tm - .1 + d, .4); if (k <= 0) return;
        s += note(x, y - 20 * Math.sin(t * 3 + d * 6), 1, k);
      });
    }
    if (t > tr) s += G(`translate(800 1196) scale(${pop(t, tr, .35).toFixed(3)})`, chalkText('1 + 1', 0, 0, {size: 44, disp: false, anchor: 'middle'})) + chalkLine('M758,1182 L842,1182', prog(t, tr + .1, .2), 7);
    s += place(200, FLOOR + idle(t, 2, 2), .56 * pop(t, b.start, .4), figure(ADA, {...(t > tm ? POSE.staunen : POSE.denken), expr: t > tm ? 'lachen' : 'denken', blink: blinkAt(t, 10)}));
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tt = kw('funfact', 'tabelle'), tv = kw('funfact', 'vertauscht'), tb = kw('funfact', 'bug');
    if (t > tv - .2) s += chalkText(T('vertauscht'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, tv - .2, .6)});
    // Zeile 4 der Tabelle: zwei Werte tauschen die Plätze
    const rk = prog(t, Math.min(tt, b.start + .5) - .2, .6);
    s += chalkText('4', 150, 760, {size: 72, anchor: 'middle', p: rk});
    s += chalkText('÷', 470, 760, {size: 88, anchor: 'middle', p: rk});
    const sw = easeInOut(prog(t, tv - .1, .8));
    const box = (x, y, lbl) => chalkLine(`M${x - 70},${y - 70} L${x + 70},${y - 70} L${x + 70},${y + 40} L${x - 70},${y + 40} Z`, rk, 7) + chalkText(lbl, x, y + 12, {size: 72, anchor: 'middle', p: rk});
    const ax = lerp(330, 620, sw), bx = lerp(620, 330, sw), arc = Math.sin(sw * Math.PI) * 120;
    s += box(ax, 740 - arc, 'a') + box(bx, 740 + arc, 'b');
    if (t > tv) s += chalkLine('M330,600 Q475,520 620,600', prog(t, tv, .4), 6) + chalkLine('M620,880 Q475,960 330,880', prog(t, tv + .2, .4), 6);
    // Der Käfer krabbelt herein
    if (t > tb - .3) {
      const k = easeOut(prog(t, tb - .3, .7));
      s += G(`translate(${lerp(1100, 700, k).toFixed(1)} ${1040 + Math.sin(t * 9) * 4}) rotate(${-90 + 70 * k}) scale(${(1.15).toFixed(3)})`, kaefer(t), RIM);
      s += G(`translate(330 ${1110 + idle(t, 2.6, 3)}) scale(${pop(t, tb, .45).toFixed(3)}) rotate(-4)`, chalkText(T('bug'), 0, 0, {size: 88, anchor: 'middle'}));
    }
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'whoosh', .6); add(0.05, 'chalk'); add(.1, 'pop', .6); add(kw('hook', 'hundert') - .2, 'zip', .5); add(kw('hook', 'comp'), 'hmm', .6);
  add(B.ort.start, 'chalk'); add(kw('ort', 'byron') - .1, 'sparkle', .5); add(kw('ort', 'trifft') - .5, 'whoosh', .5); add(kw('ort', 'babbage'), 'ding', .6);
  add(B.maschine.start, 'chalk'); add(B.maschine.start + .5, 'creak', .5); add(kw('maschine', 'karten') - .3, 'plop', .5); add(kw('maschine', 'nie') - .1, 'buzz', .6);
  add(B.artikel.start, 'chalk'); add(kw('artikel', 'uebersetzt') - .3, 'whoosh', .5); add(kw('artikel', 'en') - .1, 'chalk', .6);
  add(B.notizen.start, 'chalk'); add(kw('notizen', 'dreimal') - .1, 'pop', .6); add(kw('notizen', 'dreimal') + .3, 'boing', .5);
  add(B.noteg.start, 'chalk'); add(kw('noteg', 'schritt') - .3, 'chalk', .7); add(kw('noteg', 'bern') - .2, 'ding', .6);
  add(B.programm.start, 'chalk'); add(kw('programm', 'erstes') - .1, 'sparkle', .8);
  add(B.musik.start, 'chalk'); add(kw('musik', 'musik') - .1, 'chime', .6); add(kw('musik', 'rechnen'), 'plop', .5);
  add(B.funfact.start, 'chalk'); add(kw('funfact', 'vertauscht') - .1, 'zip', .5); add(kw('funfact', 'bug') - .3, 'boing', .6);
}
