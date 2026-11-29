// Folge: Fermats Randnotiz – „Der Rand ist zu schmal“ – Szenen (eine Funktion pro Beat-ID aus episode.json)
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen: Fermat (Toulouse, 17. Jh., rote Ratsrobe), Sohn Samuel, ein Gelehrter, Andrew Wiles (20. Jh.)
const FERMAT = {kleidung: 'gewand', farbe: K.rot, guertel: K.gd, haar: 'locken', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};
const SAMUEL = {kleidung: 'gewand', farbe: K.blau, guertel: K.braun, haar: 'kurz', haarFarbe: K.haarDunkel};
const WILES = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, haar: 'kurz', haarFarbe: K.haarBraun};

// ---------- Requisiten ----------
// Offenes Buch, Mitte 0,0 (x -280..280, y -180..180). o: {note (0..1 Randnotiz), over (0..1 Gekritzel über den Rand hinaus), glow (0..1 Rand markiert), squeeze (0..1)}
function buch(o = {}) {
  let s = P('M-286,-170 L-6,-150 L6,-150 L286,-170 L286,186 L6,200 L-6,200 L-286,186 Z', K.braun);   // Einband
  s += P('M-270,-160 Q-140,-178 -4,-148 L-4,184 Q-140,160 -270,176 Z', K.pergament, 4);              // linke Seite
  s += P('M4,-148 Q140,-178 270,-160 L270,176 Q140,160 4,184 Z', K.pergament, 4);                    // rechte Seite
  for (let i = 0; i < 9; i++) {                                                                        // Textzeilen
    const y = -118 + i * 32;
    s += LN(`M-240,${y} L-36,${y + 4}`, 4);
    s += LN(`M34,${y + 4} L${i === 3 ? 120 : 176},${y}`, 4);
  }
  s += `<text x="-138" y="-124" ${FD} font-size="24" text-anchor="middle" fill="#111111">ΑΡΙΘΜΗΤΙΚΑ</text>`;
  // Rand rechts: x 192..262
  const sq = o.squeeze || 0;
  if (o.glow) s += R(190 + sq * 20, -140, 74 - sq * 40, 300, 8, K.gelb, 3.5, `fill-opacity="${(.45 * o.glow).toFixed(2)}"`);
  const n = o.note || 0;
  for (let i = 0; i < 8; i++) {
    const k = clamp(n * 8 - i); if (k <= 0) break;
    const y = -112 + i * 28, x0 = 198 + sq * 20, x1 = x0 + (52 - sq * 34) * k;
    s += `<path d="M${x0},${y} q6,-8 12,0 t12,0 t12,0 t12,0" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - k).toFixed(3)}"/>`;
    void x1;
  }
  const ov = o.over || 0;   // Gekritzel quillt über den Seitenrand hinaus
  for (let i = 0; i < 4; i++) {
    const k = clamp(ov * 4 - i); if (k <= 0) break;
    const y = 110 + i * 22;
    s += `<path d="M200,${y} q8,-9 16,0 t16,0 t16,0 t16,0 t16,0 t16,0" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - k).toFixed(3)}"/>`;
  }
  return s;
}
const placeBuch = (x, y, s, o = {}, rot = 0) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(3)})`, buch(o), RIM);
// Geschlossenes Buch (gedruckte Ausgabe 1670), Mitte 0,0
function buchZu(s = 1) {
  let r = R(-110, -150, 220, 300, 10, K.pergament) + R(-120, -160, 220, 300, 12, K.braun);
  r += R(-92, -100, 164, 60, 6, K.creme, 4) + `<text x="-10" y="-60" ${FD} font-size="26" text-anchor="middle" fill="#111111">ARITHMETICA</text>`;
  r += `<text x="-10" y="70" ${FD} font-size="40" text-anchor="middle" fill="#111111">1670</text>` + LN('M-120,-160 L-120,140', 6);
  return G(`scale(${s})`, r);
}
// Schreibfeder, Spitze bei 0,0
const feder = (s = 1, r = 0) => G(`scale(${s}) rotate(${r})`, P('M0,0 Q22,-70 86,-150 Q60,-62 10,4 Z', K.weiss, 4) + LN('M4,-2 Q40,-70 80,-140', 3.5));
// Lupe, Griff bei 0,0
const lupe = (s = 1) => G(`scale(${s})`, R(-8, -10, 16, 70, 6, K.braun, 4, 'transform="rotate(-40)"') + C(-48, -58, 40, K.wasser, 6) + LN('M-66,-76 Q-58,-86 -46,-86', 4));
// Zerknülltes Blatt
const knaeuel = (s = 1, r = 0) => G(`scale(${s}) rotate(${r})`, P('M-26,-8 Q-24,-28 -4,-26 Q14,-34 24,-16 Q34,2 22,18 Q6,30 -12,22 Q-30,14 -26,-8 Z', K.weiss, 4) + LN('M-12,-10 L4,2 L-6,12 M8,-18 L14,-2', 3));
// Quadrat aus n×n Kästchen, unten links bei (x, y), Kantenlänge c; p = 0..1 füllt die Kästchen
function grid(x, y, n, c, col, p) {
  let s = ''; const N = n * n;
  for (let i = 0; i < N; i++) {
    const k = clamp(p * N - i); if (k <= 0) break;
    const cx = x + (i % n) * c, cy = y - (Math.floor(i / n) + 1) * c;
    s += G(`translate(${cx + c / 2} ${cy + c / 2}) scale(${backOut(k).toFixed(3)})`, R(-c / 2, -c / 2, c, c, 4, col, 4));
  }
  return s ? G('', s, RIM) : '';
}
// Gleichung aⁿ + bⁿ = cⁿ mit hochgestelltem Exponenten (Kreide). Rückgabe {s, eq: [x1,x2] des Gleichheitszeichens}
function powEq(n, x, y, size, p, ne = false) {
  const sup = size * .58, gap = size * .32;
  const parts = [['a', 0, 0], [String(n), 1, gap], ['+', 0, gap], ['b', 0, 0], [String(n), 1, gap], ['=', 0, gap], ['c', 0, 0], [String(n), 1, 0]];
  const W = parts.map(([txt, up, g]) => tw(txt, up ? sup : size, true) + g + (up ? 4 : 0));
  const total = W.reduce((a, b) => a + b, 0);
  let s = '', cx = x, acc = 0, eq = [0, 0];
  parts.forEach(([txt, up, g], i) => {
    const w = W[i] - g, pp = clamp((p * total - acc) / Math.max(1, W[i]));
    if (txt === '=') eq = [cx, cx + w];
    s += chalkText(txt, cx + (up ? 4 : 0), up ? y - size * .42 : y, {size: up ? sup : size, p: pp});
    cx += W[i]; acc += W[i];
  });
  if (ne && p >= 1) s += chalkLine(`M${eq[0] + w2(eq) * .7},${y - size * .62} L${eq[0] + w2(eq) * .3},${y + size * .08}`, 1, 7);
  return {s, eq, w: total};
}
const w2 = eq => eq[1] - eq[0];

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .3, .4)}));
    const tr = kw('hook', 'rand'), tj = kw('hook', 'jahre');
    const by = 900;
    s += placeBuch(CX, by + idle(t, 1.6, 4), 1.1 * pop(t, .1, .45), {note: prog(t, .5, 1.2), glow: prog(t, tr - .1, .3)}, -3);
    // Feder kritzelt im Rand
    if (t < tj + .4) s += G(`translate(${CX + 250 + Math.sin(t * 14) * 10} ${by - 90 + prog(t, .5, 1.5) * 170})`, feder(1.1 * pop(t, .3, .3), 6), RIM);
    if (t > tr) s += chalkArrow(860, 640, 800, 760, prog(t, tr, .35));
    if (t > tj - .15) s += G(`translate(${CX} ${1190 + idle(t, 2.4, 5)}) scale(${pop(t, tj - .15, .45)}) rotate(-3)`, chalkText(T('jahre'), 0, 0, {size: 88, anchor: 'middle'}));
    [[110, 1120, -12], [880, 1060, 10]].forEach(([x, y, r], i) => {
      const a = tj + .3 + i * .15; if (t < a) return;
      s += G(`translate(${x} ${y + idle(t + i, 3, 8)}) scale(${pop(t, a, .35)}) rotate(${r + Math.sin(t * 4 + i) * 6})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
    });
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .7)});
    const tf = kw('ort', 'fermat'), tj = kw('ort', 'jurist'), th = kw('ort', 'freizeit');
    s += chalkText(T('name'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, tf - .1, .7)});
    s += chalkText(T('hobby'), X0, TITLE_Y + 146, {size: 44, disp: false, color: K.gh, p: prog(t, Math.min(th - .3, tj + .5), .6)});
    s += place(260, FLOOR + idle(t, 2, 2), .7 * pop(t, b.start, .45), figure(FERMAT, {...(t > th - .2 ? POSE.denken : t > tj - .2 ? POSE.zeigenSeite : POSE.stehen), expr: t > th - .2 ? 'lachen' : 'freundlich', blink: blinkAt(t, 1)}));
    // Jurist: Akte mit Paragraph
    if (t > tj - .3) {
      s += chalkText(T('jurist'), 690, 640, {size: 56, disp: false, anchor: 'middle', p: prog(t, tj - .2, .4)});
      s += G(`translate(690 ${760 + idle(t, 1.7, 4)}) scale(${pop(t, tj - .3, .4)}) rotate(-5)`, schriftrolle(1.2) + `<text x="0" y="30" ${FD} font-size="80" text-anchor="middle" fill="#111111">§</text>`, RIM);
    }
    // Hobby: Mathe-Symbole schweben
    const sym = [['π', 560, 1000], ['+', 820, 960], ['√', 640, 1140], ['x²', 820, 1130], ['=', 520, 1180]];
    sym.forEach(([c, x, y], i) => {
      const a = th - .3 + i * .12; if (t < a) return;
      s += G(`translate(${x} ${y + idle(t + i, 2.6, 8)}) scale(${pop(t, a, .35)}) rotate(${Math.sin(t * 2 + i) * 10})`, chalkText(c, 0, 0, {size: 88, anchor: 'middle'}));
    });
    return s;
  },
  buch(t, b) {
    let s = chalkText(T('buch'), X0, TITLE_Y, {size: 88, p: prog(t, b.start, .6)});
    const ta = kw('buch', 'arith'), tu = kw('buch', 'uralt'), td = kw('buch', 'dioph');
    s += chalkText(T('dioph'), X0, TITLE_Y + 80, {size: 44, disp: false, p: prog(t, Math.min(td, tu + .3) - .2, .7)});
    // Buch fliegt herein
    const k = easeOut(prog(t, Math.min(ta, b.start + .4) - .3, .7));
    s += placeBuch(lerp(1200, 640, k), 820 + idle(t, 1.5, 4), .62, {}, lerp(30, 4, k));
    // Staubwolke bei „uralt“
    if (t > tu) {
      const d = prog(t, tu, 1.2);
      [[-140, -40], [150, -70], [-60, -120], [80, -130], [190, 30], [-190, 20]].forEach(([dx, dy], i) => {
        s += `<circle cx="${(640 + dx * (1 + d * .6)).toFixed(1)}" cy="${(820 + dy * (1 + d * .6) - d * 30).toFixed(1)}" r="${(10 + 16 * d).toFixed(1)}" fill="${K.gh}" fill-opacity="${(.6 * (1 - d)).toFixed(2)}"/>`;
      });
      s += G(`translate(700 ${1060 + idle(t, 2.4, 5)}) scale(${pop(t, tu, .4)}) rotate(-4)`, chalkText(T('uralt'), 0, 0, {size: 64, anchor: 'middle'}));
    }
    s += place(220, FLOOR + idle(t, 2, 2), .62 * pop(t, b.start, .4), figure(FERMAT, {...(t > ta - .2 ? POSE.zeigen : POSE.stehen), expr: t > tu ? 'staunen' : 'freundlich', blink: blinkAt(t, 2)}));
    return s;
  },
  quadrat(t, b) {
    let s = chalkText(T('quadrat'), X0, TITLE_Y, {size: 56, p: prog(t, b.start, .9)});
    const t3 = kw('quadrat', 'q3'), t4 = kw('quadrat', 'q4'), t5 = kw('quadrat', 'q5');
    const c = 40, Y = 1200;
    s += grid(80, Y, 3, c, K.gelb, prog(t, t3 - .2, .7));
    if (t > t3) s += chalkText('3²', 140, Y - 3 * c - 30, {size: 56, anchor: 'middle', p: prog(t, t3, .3)});
    if (t > t4 - .3) s += chalkText('+', 248, Y - 50, {size: 88, anchor: 'middle', p: prog(t, t4 - .3, .25)});
    s += grid(290, Y, 4, c, K.blau, prog(t, t4 - .3, .5));
    if (t > t4) s += chalkText('4²', 370, Y - 4 * c - 30, {size: 56, anchor: 'middle', p: prog(t, t4, .3)});
    if (t > t5 - .3) s += chalkText('=', 506, Y - 60, {size: 88, anchor: 'middle', p: prog(t, t5 - .3, .25)});
    s += grid(560, Y, 5, c, K.gruen, prog(t, t5 - .35, .5));
    if (t > t5) s += chalkText('5²', 660, Y - 5 * c - 30, {size: 56, anchor: 'middle', p: prog(t, t5, .3)});
    // Zahlen
    const te = Math.min(t5 + .5, b.end - .9);
    s += chalkText(T('q9'), X0, 560, {size: 88, p: prog(t, te - .3, .6)});
    if (t > te + .3) s += chalkCheck(560, 530, prog(t, te + .3, .3));
    // Gekritzelter Hinweis „Diophant II.8“ bei „Aufgabe“
    const ta = kw('quadrat', 'aufgabe');
    s += G(`translate(780 ${620 + idle(t, 2, 5)}) scale(${.5 * pop(t, ta, .4)}) rotate(8)`, buch({note: 0}), RIM);
    return s;
  },
  notiz(t, b) {
    let s = chalkText(T('notiz'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tk = kw('notiz', 'kritzelt'), tc = kw('notiz', 'kubik'), th = kw('notiz', 'hoeher'), tn = Math.min(kw('notiz', 'nie'), th + .6);
    const e2 = powEq(2, X0, 480, 72, prog(t, b.start + .2, .7));
    s += e2.s; if (t > b.start + .9) s += chalkCheck(X0 + e2.w + 30, 450, prog(t, b.start + .9, .3));
    const e3 = powEq(3, X0, 600, 72, prog(t, tc - .3, .7));
    s += e3.s; if (t > tn - .2) s += chalkCross((e3.eq[0] + e3.eq[1]) / 2, 576, 30, prog(t, tn - .2, .35));
    const e4 = powEq(4, X0, 720, 72, prog(t, th - .3, .7));
    s += e4.s; if (t > tn) s += chalkCross((e4.eq[0] + e4.eq[1]) / 2, 696, 30, prog(t, tn, .35));
    if (t > th + .2) s += chalkText('…', X0 + 30, 790, {size: 72, p: prog(t, th + .2, .3)});
    if (t > tn) s += G(`translate(680 ${980 + idle(t, 3, 6)}) scale(${pop(t, tn, .45)}) rotate(${-6 + Math.sin(t * 6) * 3})`, chalkText(T('nie'), 0, 0, {size: 120, anchor: 'middle'}));
    // Fermat mit Feder
    const writing = t > tk - .2 && t < tn;
    s += place(240, FLOOR + idle(t, 2, 2), .62 * pop(t, b.start, .4), figure(FERMAT, {...(writing ? POSE.geben : t > tn ? POSE.zeigen : POSE.stehen), lProp: writing ? G(`translate(-6 ${-6 + Math.sin(t * 16) * 6})`, feder(.8, 20)) : '', expr: t > tn ? 'lachen' : writing ? 'denken' : 'freundlich', blink: blinkAt(t, 3)}));
    return s;
  },
  rand(t, b) {
    let s = chalkText(T('rand'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .8)});
    const tw_ = kw('rand', 'wunder'), tb = kw('rand', 'beweis'), ts = kw('rand', 'schmal');
    s += chalkText(T('zitat1'), X0, 420, {size: 44, disp: false, color: K.gh, p: prog(t, tw_ - .3, .6)});
    s += chalkText(T('zitat2'), X0, 474, {size: 44, disp: false, color: K.gh, p: prog(t, tb - .2, .6)});
    const sq = easeInOut(prog(t, ts - .2, .6));
    const bx = 560, by = 820;
    s += placeBuch(bx + (t > ts ? Math.sin(t * 40) * 3 * (1 - prog(t, ts + .6, .4)) : 0), by, 1.15 * pop(t, b.start, .45), {note: prog(t, b.start + .2, Math.max(.6, tb - b.start)), over: prog(t, tb, 1.2), glow: prog(t, tb + .2, .3), squeeze: sq}, -2);
    // Pfeile drücken den Rand zusammen
    if (t > ts - .2) {
      const rx = bx + 230 * 1.15;
      s += chalkArrow(rx - 150, 1080, rx - 50, 1080, prog(t, ts - .2, .3)) + chalkArrow(rx + 96, 1080, rx + 30, 1080, prog(t, ts - .1, .3));
      s += chalkText(T('schmal'), bx, 1200, {size: 64, anchor: 'middle', p: prog(t, ts, .5)});
    }
    s += place(150, FLOOR + idle(t, 2, 2), .45 * pop(t, b.start + .2, .4), figure(FERMAT, {...(t > ts ? POSE.staunen : POSE.zeigen), expr: t > ts ? 'zwinkern' : 'lachen', blink: blinkAt(t, 4)}));
    return s;
  },
  sohn(t, b) {
    let s = chalkText(T('sohn'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tsm = kw('sohn', 'samuel'), tj = Math.min(kw('sohn', 'jahr'), tsm + .7), tn = kw('sohn', 'notizen');
    s += chalkText(T('samuel'), 260, 760, {size: 44, disp: false, anchor: 'middle', p: prog(t, tsm - .1, .5)});
    s += place(260, FLOOR + idle(t, 2, 2), .66 * pop(t, Math.min(tsm, b.start + .4) - .3, .4), figure(SAMUEL, {...(t > tj - .2 ? POSE.zeigenSeite : POSE.stehen), expr: t > tj ? 'lachen' : 'freundlich', blink: blinkAt(t, 5)}));
    // gedruckte Ausgabe
    if (t > tj - .2) s += G(`translate(680 ${880 + idle(t, 1.7, 4)}) scale(${pop(t, tj - .2, .45)}) rotate(4)`, buchZu(1), RIM);
    // Notizen-Zettel fliegen ins Buch
    [[560, 600], [820, 640], [900, 1040]].forEach(([x, y], i) => {
      const a = tj + i * .12; const k = easeIn(prog(t, a, .6)); if (t < a || k >= 1) return;
      s += G(`translate(${lerp(x, 680, k)} ${lerp(y, 880, k)}) rotate(${(1 - k) * 40 * (i - 1)}) scale(${.5 * (1 - k * .5)})`, R(-50, -36, 100, 72, 4, K.pergament, 4) + LN('M-34,-14 q10,-8 20,0 t20,0 t20,0 M-34,10 q10,-8 20,0 t20,0', 3), RIM);
    });
    s += chalkText(T('ausgabe'), 680, 1100, {size: 44, disp: false, anchor: 'middle', p: prog(t, tj + .1, .4)});
    return s;
  },
  jagd(t, b) {
    let s = chalkText(T('jagd'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tg = kw('jagd', 'gen'), tsu = kw('jagd', 'suchen'), tk = kw('jagd', 'keiner');
    // Zeitstrahl
    s += chalkArrow(90, 520, 900, 520, prog(t, tg, .9));
    [['1700', 260], ['1800', 480], ['1900', 700]].forEach(([y, x], i) => {
      const a = tg + .2 + i * .2; if (t < a) return;
      s += chalkLine(`M${x},500 L${x},540`, prog(t, a, .2), 7) + chalkText(y, x, 600, {size: 44, disp: false, anchor: 'middle', p: prog(t, a, .3)});
      if (t > tk + i * .15) s += chalkCross(x, 520, 26, prog(t, tk + i * .15, .3));
    });
    if (t > tk) s += chalkText(T('keiner'), CX, 720, {size: 64, anchor: 'middle', p: prog(t, tk, .5)});
    // Gelehrter sucht mit Lupe, Papierknäuel stapeln sich
    const k = easeInOut(prog(t, tsu - .3, Math.max(.8, tk - tsu)));
    const gx = lerp(230, 640, k);
    s += place(gx, FLOOR - (k > 0 && k < 1 ? Math.abs(Math.sin(t * 10)) * 8 : idle(t, 2, 2)), .58 * pop(t, b.start, .4),
      figure(FIG.gelehrterNeuzeit, {...(t > tk ? POSE.denken : POSE.geben), lProp: t > tk ? '' : G('translate(-10 0)', lupe(.8)), expr: t > tk ? 'verwirrt' : 'denken', tilt: t > tk ? -8 : 0, blink: blinkAt(t, 6)}));
    [[120, 1222, 0], [180, 1232, 30], [850, 1228, -20], [800, 1236, 60], [880, 1180, 10], [150, 1180, -40]].forEach(([x, y, r], i) => {
      const a = tsu + i * .25; if (t < a) return;
      const f = easeIn(prog(t, a, .4));
      s += G(`translate(${x} ${lerp(760, y, f)})`, knaeuel(.9, r + f * 120), RIM);
    });
    return s;
  },
  wiles(t, b) {
    let s = chalkText(T('wiles'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tw2 = kw('wiles', 'wiles'), tn = kw('wiles', 'neu');
    const e = powEq('n', X0, 470, 72, prog(t, tw2 - .2, .6), true);
    s += e.s;
    if (t > tw2 + .4) {
      s += chalkCheck(X0 + e.w + 30, 440, prog(t, tw2 + .4, .3));
      s += G(`translate(300 ${575 + idle(t, 3, 4)}) scale(${pop(t, tw2 + .4, .4)}) rotate(-4)`, chalkText(T('bewiesen'), 0, 0, {size: 56, anchor: 'middle'}));
    }
    // Elliptische Kurve y² = x³ − x (Werkzeug des Beweises) wird gezeichnet
    const pc = prog(t, tn - .3, 1.2);
    s += chalkArrow(520, 820, 900, 820, clamp(pc * 2), 6) + chalkArrow(600, 1000, 600, 620, clamp(pc * 2), 6);
    s += chalkLine('M560,820 C560,760 590,744 620,760 C640,772 650,800 650,820 C650,840 640,868 620,880 C590,896 560,880 560,820', clamp(pc * 2 - .4), 8);
    s += chalkLine('M880,650 C780,700 720,770 715,820 C720,870 780,940 880,990', clamp(pc * 2 - .6), 8);
    s += chalkText('y² = x³ − x', 720, 1080, {size: 44, disp: false, anchor: 'middle', p: prog(t, tn, .5)});
    s += chalkText(T('neu'), 720, 1140, {size: 44, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tn + .3, .5)});
    s += place(250, FLOOR + idle(t, 2, 2), .66 * pop(t, b.start, .4), figure(WILES, {...(t > tn - .3 ? POSE.zeigenSeite : t > tw2 ? POSE.staunen : POSE.stehen), expr: t > tw2 ? 'lachen' : 'freundlich', blink: blinkAt(t, 7)}));
    if (t > tw2 + .2) s += G(`translate(250 ${780 + idle(t, 3, 5)}) scale(${.8 * pop(t, tw2 + .2, .4)})`, bulb(1), RIM);
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const th = Math.min(kw('funfact', 'hundert'), b.start + 1.2), tr = kw('funfact', 'welt');
    // Papierstapel wächst
    const n = Math.floor(30 * easeOut(prog(t, th - .6, 1.4)));
    let st = '';
    for (let i = 0; i < n; i++) st += R(-130 + Math.sin(i * 2.3) * 8, -14 - i * 15, 260, 14, 3, i % 2 ? K.weiss : K.creme, 3.5);
    if (n) s += G(`translate(660 1200)`, st, RIM);
    s += chalkText(T('seiten'), 660, 1200 - n * 15 - 40, {size: 56, disp: false, anchor: 'middle', p: prog(t, th, .5)});
    // winziger Rand daneben
    s += placeBuch(240, 820 + idle(t, 1.6, 3), .5 * pop(t, b.start + .2, .4), {note: 1, glow: prog(t, tr - .2, .3)}, -4);
    s += chalkText(T('randklein'), 240, 970, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, b.start + .5, .5)});
    if (t > tr) s += chalkCross(240 + 113, 812, 34, prog(t, tr, .35));
    if (t > tr + .4) s += G(`translate(240 ${1100 + idle(t, 2.4, 5)}) scale(${pop(t, tr + .4, .4)}) rotate(-6)`, chalkText('?!', 0, 0, {size: 88, anchor: 'middle'}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'whoosh', .6); add(0.05, 'chalk'); add(.1, 'pop', .6); add(kw('hook', 'rand') - .1, 'ding', .5); add(kw('hook', 'jahre') - .15, 'stamp', .8); add(kw('hook', 'jahre') + .3, 'hmm', .5);
  add(B.ort.start, 'chalk'); add(kw('ort', 'jurist') - .3, 'pop', .6); add(kw('ort', 'freizeit') - .3, 'sparkle', .7);
  add(B.buch.start, 'chalk'); add(Math.min(kw('buch', 'arith'), B.buch.start + .4) - .3, 'whoosh', .6); add(kw('buch', 'uralt'), 'plop', .6);
  add(B.quadrat.start, 'chalk'); add(kw('quadrat', 'q3') - .2, 'pop', .6); add(kw('quadrat', 'q4') - .2, 'pop', .6); add(kw('quadrat', 'q5') - .2, 'pop', .7); add(Math.min(kw('quadrat', 'q5') + .9, B.quadrat.end - .8) + .3, 'ding', .7);
  add(B.notiz.start, 'chalk'); add(kw('notiz', 'kritzelt') - .2, 'chalk', .7); add(Math.min(kw('notiz', 'nie'), kw('notiz', 'hoeher') + .6) - .2, 'buzz', .5); add(Math.min(kw('notiz', 'nie'), kw('notiz', 'hoeher') + .6), 'stamp', .7);
  add(B.rand.start, 'chalk'); add(kw('rand', 'wunder'), 'sparkle', .6); add(kw('rand', 'schmal') - .2, 'creak', .6); add(kw('rand', 'schmal') + .3, 'boing', .5);
  add(B.sohn.start, 'chalk'); add(Math.min(kw('sohn', 'jahr'), kw('sohn', 'samuel') + .7) - .2, 'thud', .7); add(Math.min(kw('sohn', 'jahr'), kw('sohn', 'samuel') + .7), 'whoosh', .5);
  add(B.jagd.start, 'chalk'); add(kw('jagd', 'suchen'), 'hmm', .5); add(kw('jagd', 'keiner'), 'buzz', .6);
  add(B.wiles.start, 'chalk'); add(kw('wiles', 'wiles') + .4, 'ding', .8); add(kw('wiles', 'wiles') + .2, 'sparkle', .6); add(kw('wiles', 'neu') - .3, 'chalk');
  add(Math.min(kw('funfact', 'hundert'), B.funfact.start + 1.2) - .6, 'zip', .5); add(kw('funfact', 'welt'), 'boing', .6);
}
