// Folge: Zenons Paradox – Achilles und die Schildkröte.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (antikes Griechenland)
const ACHILLES = {kleidung: 'gewand', farbe: K.rot, guertel: K.gelb, haar: 'locken', haarFarbe: K.haarBraun};
const ZENON = {kleidung: 'toga', farbe: K.creme, schaerpe: K.orange, haar: 'kurz', haarFarbe: K.haarGrau, bart: 'voll', bartFarbe: K.haarGrau};
const ARISTO = {kleidung: 'toga', farbe: K.creme, schaerpe: K.braun, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'kurz', bartFarbe: K.haarBraun};

const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);

// Schildkröte (schaut nach rechts), Füsse bei 0,0, ca. 230 × 120 bei s = 1
function schildi(s = 1, t = 0, lauf = 0) {
  const st = Math.sin(t * 9) * 6 * lauf;
  let r = P('M-96,-46 L-122,-36 L-94,-32 Z', K.senf, 4);                                   // Schwanz
  r += R(-74, -34 + st * .3, 26, 34 - st * .3, 9, K.senf, 4.5) + R(38, -34 - st * .3, 26, 34 + st * .3, 9, K.senf, 4.5); // Beine
  r += P('M60,-58 Q84,-74 100,-70 L100,-46 Q80,-40 62,-40 Z', K.senf, 4.5);                // Hals
  r += E(112, -70 + st * .2, 30, 24, K.senf);                                               // Kopf
  r += C(120, -78 + st * .2, 6, '#ffffff', 0) + C(122, -78 + st * .2, 3.4, '#111111', 0) + LN(`M118,${(-60 + st * .2).toFixed(1)} Q128,${(-56 + st * .2).toFixed(1)} 136,${(-62 + st * .2).toFixed(1)}`, 3);
  r += P('M-94,-34 Q-90,-128 0,-130 Q90,-128 94,-34 Z', K.gruen);                          // Panzer
  r += R(-102, -42, 204, 18, 9, K.senf, 4.5);                                               // Panzerrand
  r += LN('M-44,-42 L-30,-90 L30,-90 L44,-42 M-30,-90 L-60,-110 M30,-90 L60,-110 M-30,-90 L-8,-124 M30,-90 L8,-124 M-44,-42 L-84,-62 M44,-42 L84,-62', 4);
  return G(`scale(${s})`, r);
}
const turtle = (x, y, s, t = 0, lauf = 0) => G(`translate(${x} ${(y - Math.abs(Math.sin(t * 9)) * 3 * lauf).toFixed(1)}) scale(${s.toFixed(3)})`, schildi(1, t, lauf), RIM);

// Achilles im Lauf: Füsse bei x,y, wippt, Arme schwingen, Speed-Linien dahinter
function laeufer(x, y, s, t, o = {}) {
  const sw = Math.sin(t * 11), hop = Math.abs(Math.sin(t * 11)) * 26 * s;
  const pose = {rS: 14 + 50 * sw, rE: -50, lS: -14 + 50 * sw, lE: 50, expr: o.expr || 'lachen', blink: blinkAt(t, o.seed || 1)};
  let r = '';
  if (o.lines !== false) for (let i = 0; i < 3; i++) {
    const yy = y - (150 + i * 110) * s, xx = x - 150 * s - ((t * 300 + i * 40) % 60);
    r += chalkLine(`M${xx.toFixed(1)},${yy.toFixed(1)} L${(xx - 110 * s).toFixed(1)},${yy.toFixed(1)}`, 1, 6);
  }
  return r + G(`rotate(7 ${x} ${y})`, place(x, y - hop, s, figure(ACHILLES, pose)));
}

// Kreide-Unendlich-Zeichen, Mitte x,y, Breite 2·r
const unendlichZ = (x, y, r, p) => chalkLine(`M${x},${y} C${x + r * .5},${y - r * .7} ${x + r},${y - r * .7} ${x + r},${y} C${x + r},${y + r * .7} ${x + r * .5},${y + r * .7} ${x},${y} C${x - r * .5},${y - r * .7} ${x - r},${y - r * .7} ${x - r},${y} C${x - r},${y + r * .7} ${x - r * .5},${y + r * .7} ${x},${y}`, p, 14);

// Rennbahn für „schritt“ / „immer“: Position nach f Teilschritten (halbiert sich jedes Mal, Grenze LIM)
const TR = 1180, LIM = 790, P0 = 150;
const posAt = f => LIM - (LIM - P0) / Math.pow(2, f);
function bahn(t, k, pBahn, seed) {
  let s = chalkLine(`M${X0 + 20},${TR + 14} L${X1 - 10},${TR + 14}`, pBahn, 6);
  const n = Math.min(12, Math.floor(k) + 2);
  for (let i = 0; i < n; i++) {
    const x = posAt(i), h = i < 4 ? 26 : 16;
    s += chalkLine(`M${x.toFixed(1)},${TR + 14 - h} L${x.toFixed(1)},${TR + 14 + h}`, clamp(pBahn * 2 - 1), 6);
  }
  // Bögen über den bereits gelaufenen Teilstrecken
  for (let i = 0; i < Math.min(5, Math.floor(k + .001)); i++) {
    const a = posAt(i), e = posAt(i + 1), m = (a + e) / 2, hh = Math.max(16, (e - a) * .28);
    s += chalkLine(`M${a.toFixed(1)},${TR - 280} Q${m.toFixed(1)},${(TR - 280 - hh).toFixed(1)} ${e.toFixed(1)},${TR - 280}`, 1, 5);
  }
  const lauf = (k % 1) > .02 && (k % 1) < .98 ? 1 : 0;
  const xa = posAt(k), xs = posAt(k + 1);
  s += turtle(xs + 62, TR, .5, t, lauf);
  s += lauf ? laeufer(xa - 46, TR, .36, t, {seed}) : place(xa - 46, TR + idle(t, 2, 2), .36, figure(ACHILLES, {...POSE.stehen, expr: 'freundlich', blink: blinkAt(t, seed)}));
  return s;
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 76, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 84, {size: 76, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const ts = kw('hook', 'schild'), tn = Math.min(kw('hook', 'nie'), b.end - .8);
    s += chalkLine(`M${X0 + 20},${FLOOR - 4} L${X1 - 10},${FLOOR - 4}`, prog(t, .05, .5), 6);
    s += turtle(700, FLOOR, 1.05 * pop(t, Math.min(ts - .3, .4), .4), t, 1);
    s += laeufer(250, FLOOR, .5 * pop(t, .05, .4), t, {expr: t > tn ? 'verwirrt' : 'lachen', seed: 1});
    if (t > tn - .1) {
      s += G(`translate(560 ${(870 + idle(t, 3, 5)).toFixed(1)}) scale(${pop(t, tn - .1, .4).toFixed(3)})`, chalkText('?', 0, 0, {size: 160, anchor: 'middle'}));
      s += G(`translate(820 ${(820 + idle(t + 1, 3, 5)).toFixed(1)}) scale(${(.7 * pop(t, tn + .1, .4)).toFixed(3)}) rotate(12)`, chalkText('?', 0, 0, {size: 160, anchor: 'middle'}));
    }
    return s;
  },
  zenon(t, b) {
    let s = chalkText(T('ort2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tg = kw('zenon', 'genau'), tj = kw('zenon', 'jh'), tz = Math.min(kw('zenon', 'zenon'), b.end - .8);
    s += chalkText(T('wer'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, Math.min(tj, b.start + .5), .7)});
    // „Nie!“ gleich zu Beginn (Genau das)
    const na = Math.max(b.start + .2, tg - .1);
    s += G(`translate(680 ${(880 + idle(t, 2.4, 5)).toFixed(1)}) scale(${pop(t, na, .4).toFixed(3)}) rotate(-6)`, chalkText(T('nie'), 0, 0, {size: 120, anchor: 'middle'}));
    s += chalkUnderline(560, 810, 920, prog(t, na + .4, .4));
    if (t > tz) [[460, 760, 0], [890, 740, .15], [860, 1000, .3]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, tz + d, .35)));
    s += place(260, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .1, .4), figure(ZENON, {...(t > tz ? POSE.zeigen : POSE.geben), lProp: t > tz ? '' : schriftrolle(.4), expr: t > tz ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 2)}));
    return s;
  },
  rennen(t, b) {
    let s = chalkText(T('ort3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const ta = kw('rennen', 'achilles'), th = kw('rennen', 'held'), tr = kw('rennen', 'rschild'), tv = Math.min(kw('rennen', 'vorsprung'), b.end - .8);
    s += chalkLine(`M${X0 + 20},${FLOOR - 4} L${X1 - 10},${FLOOR - 4}`, prog(t, b.start, .5), 6);
    // Startlinie
    s += chalkLine(`M120,${FLOOR - 60} L120,${FLOOR + 10}`, prog(t, b.start + .2, .3), 6);
    s += place(200, FLOOR + idle(t, 2, 2), .46 * pop(t, b.start + .05, .4), figure(ACHILLES, {...(t > th ? POSE.staunen : POSE.stehen), expr: t > th ? 'lachen' : 'freundlich', blink: blinkAt(t, 3)}));
    s += chalkText(T('achilles'), 200, 920, {size: 56, disp: false, anchor: 'middle', p: prog(t, Math.min(ta, b.start + .3), .5)});
    if (t > th) [[90, 1000, 0], [320, 990, .15]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, th + d, .35)));
    const sa = Math.min(tr - .3, b.start + 1.2);
    s += turtle(700, FLOOR, pop(t, sa, .4), t, 0);
    s += chalkText(T('schildkroete'), 700, 1080, {size: 56, disp: false, anchor: 'middle', p: prog(t, sa + .2, .5)});
    if (t > tv - .3) {
      const pv = prog(t, tv - .3, .6);
      s += chalkLine(`M120,800 L120,840 L120,820 L${lerp(120, 600, pv).toFixed(1)},820`, pv, 7);
      if (pv >= 1) s += chalkLine('M600,800 L600,840', 1, 7);
      s += chalkText(T('vorsprung'), 360, 780, {size: 56, disp: false, anchor: 'middle', p: prog(t, tv, .4)});
    }
    return s;
  },
  schritt(t, b) {
    let s = chalkText(T('ort4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tst = kw('schritt', 'start'), tw2 = Math.min(kw('schritt', 'weiter'), b.end - .8);
    const ma = Math.max(b.start + .4, tst - .4);
    const k = easeInOut(prog(t, ma, Math.max(1, tw2 - ma)));
    s += bahn(t, k, prog(t, b.start, .5), 4);
    // Startpunkt der Schildkröte markieren
    const x1 = posAt(1);
    s += chalkArrow(x1, 760, x1, 880, prog(t, Math.min(tst - .2, b.start + .6), .4), 7);
    s += chalkText(T('start'), x1, 730, {size: 56, disp: false, anchor: 'middle', p: prog(t, Math.min(tst - .2, b.start + .6), .4)});
    if (t > tw2 - .2) {
      const x2 = posAt(2);
      s += chalkArrow(x1 + 10, TR + 70, x2 + 10, TR + 70, prog(t, tw2 - .2, .4), 7);
    }
    return s;
  },
  immer(t, b) {
    let s = chalkText(T('ort5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const td = kw('immer', 'dort'), tsw = kw('immer', 'sowei'), tu = Math.min(kw('immer', 'unendlich'), b.end - .9);
    const a1 = Math.max(b.start + .2, td - .3);
    let k = 1 + easeInOut(prog(t, a1, Math.max(.8, Math.min(1.3, tsw - a1 - .2))));
    const a2 = Math.max(a1 + 1, tsw - .3);
    k += prog(t, a2, Math.max(1, tu - a2 + .6)) * 7;
    s += bahn(t, k, 1, 5);
    if (t > tu - .2) {
      s += unendlichZ(CX, 640, 120, prog(t, tu - .2, .6));
      s += chalkText(T('oft'), CX, 800, {size: 64, anchor: 'middle', p: prog(t, tu, .5)});
    }
    return s;
  },
  nie(t, b) {
    let s = chalkText(T('ort6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('nie', 'nnie'), tsg = kw('nie', 'sagt'), tu = Math.min(kw('nie', 'ueber'), b.end - 1.2);
    s += chalkText(T('nie2'), X0, TITLE_Y + 100, {size: 64, p: prog(t, Math.min(tn - .4, b.start + .3), .7)});
    // beim „überholt“ durchstreichen
    if (t > tu + .3) s += chalkLine(`M${X0 - 10},${TITLE_Y + 80} L${X0 + tw(T('nie2'), 64, true) + 10},${TITLE_Y + 70}`, prog(t, tu + .3, .4), 10);
    s += chalkLine(`M380,${FLOOR - 4} L${X1 - 10},${FLOOR - 4}`, prog(t, b.start, .5), 6);
    // Schildkröte trottet, Achilles flitzt vorbei
    const xs = 560 + prog(t, b.start, b.end - b.start) * 60;
    s += turtle(xs, FLOOR, .8 * pop(t, b.start + .2, .4), t, 1);
    if (t > tu - .3) {
      const xa = lerp(330, 840, easeInOut(prog(t, tu - .3, 1)));
      s += laeufer(xa, FLOOR, .42, t, {seed: 6});
      if (t > tu + .5) s += chalkText('?!', 640, 860, {size: 120, anchor: 'middle', p: prog(t, tu + .5, .3)});
    }
    const ver = t > tu + .4;
    s += place(200, FLOOR + idle(t, 2, 2), .48 * pop(t, b.start + .1, .4), figure(ZENON, {...(ver ? POSE.staunen : t > tsg ? POSE.zeigen : POSE.denken), expr: ver ? 'verwirrt' : t > tsg ? 'lachen' : 'denken', blink: blinkAt(t, 7)}));
    return s;
  },
  loesung(t, b) {
    let s = chalkText(T('ort7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tu = kw('loesung', 'unend'), tt = kw('loesung', 'teil'), te = Math.min(kw('loesung', 'endlich'), b.end - .9);
    const ua = Math.min(tu - .2, b.start + .8);
    s += chalkText(T('teile'), X0, 520, {size: 56, disp: false, p: prog(t, ua, .6)});
    // Balken der Länge 1, wird mit 1/2, 1/4, 1/8 … gefüllt
    const bx = 110, bw = 760, by = 660, bh = 110;
    s += chalkLine(`M${bx},${by} L${bx + bw},${by} L${bx + bw},${by + bh} L${bx},${by + bh} Z`, prog(t, b.start + .2, .6), 7);
    const fa = Math.min(tt - .2, ua + .6), nseg = 9 * prog(t, fa, Math.max(1.2, te - fa));
    const cols = [K.gelb, K.orange, K.gelb, K.orange, K.gelb, K.orange, K.gelb, K.orange, K.gelb];
    let x = bx, w = bw / 2;
    for (let i = 0; i < 9; i++) {
      const q = clamp(nseg - i);
      if (q > 0) s += `<rect x="${(x + 4).toFixed(1)}" y="${by + 6}" width="${Math.max(0, w * q - 8).toFixed(1)}" height="${bh - 12}" rx="6" fill="${cols[i]}" opacity=".85"/>`;
      if (q > 0 && i < 3) s += chalkText(['1/2', '1/4', '1/8'][i], x + w / 2, by + bh + 60, {size: 44, disp: false, anchor: 'middle', p: clamp(q * 2)});
      x += w; w /= 2;
    }
    if (t > te - .3) {
      s += chalkText(T('reihe'), CX, 980, {size: 72, anchor: 'middle', p: prog(t, te - .3, .6)});
      s += chalkText(T('endlich'), CX, 1080, {size: 56, disp: false, anchor: 'middle', p: prog(t, te, .5)});
      s += chalkCheck(CX + tw(T('reihe'), 72, true) / 2 + 30, 940, prog(t, te + .3, .4), .8);
      s += stern(bx + bw + 20, by - 20, pop(t, te + .1, .35));
    }
    return s;
  },
  rechnung(t, b) {
    let s = chalkText(T('ort8'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('rechnung', 'hundert'), tz = kw('rechnung', 'zehn'), tsu = kw('rechnung', 'summe'), tg = kw('rechnung', 'gut'), tha = Math.min(kw('rechnung', 'hat'), b.end - .9);
    s += chalkText(T('v'), X0, 430, {size: 56, disp: false, p: prog(t, Math.min(th - .3, b.start + .3), .6)});
    s += chalkText(T('f'), X0, 500, {size: 56, disp: false, p: prog(t, tz - .3, .6)});
    s += chalkText(T('summe'), CX, 680, {size: 72, anchor: 'middle', p: prog(t, tsu - .2, Math.max(.8, tg - tsu))});
    if (t > tg - .2) {
      s += G(`translate(${CX} 820) scale(${pop(t, tg - .2, .4).toFixed(3)})`, chalkText(T('erg'), 0, 0, {size: 88, anchor: 'middle'}));
    }
    // Achilles holt auf
    s += chalkLine(`M${X0 + 20},${FLOOR - 4} L${X1 - 10},${FLOOR - 4}`, prog(t, b.start, .5), 6);
    const ach = lerp(180, 520, easeInOut(prog(t, tsu, Math.max(1, tha - tsu))));
    const ts = lerp(620, 654, prog(t, tsu, Math.max(1, tha - tsu)));
    s += turtle(ts, FLOOR, .8 * pop(t, b.start + .2, .4), t, t < tha ? 1 : 0);
    const caught = t > tha;
    s += caught ? place(ach, FLOOR + idle(t, 2, 2), .42, figure(ACHILLES, {...POSE.staunen, expr: 'lachen', blink: blinkAt(t, 8)}))
      : laeufer(ach, FLOOR, .42 * pop(t, b.start + .1, .4), t, {seed: 8, lines: t > tsu});
    if (caught) {
      s += chalkCheck(780, 930, prog(t, tha, .4));
      [[400, 960, 0], [820, 1040, .15], [600, 980, .3]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, tha + d, .35)));
    }
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const ta = kw('pointe', 'aristo'), tf = kw('pointe', 'fehlt'), tt = kw('pointe', 'tausend'), td = Math.min(kw('pointe', 'dazu'), b.end - 1.4);
    // Zeitleiste Zenon – Aristoteles – Simplicius (nicht massstäblich)
    const LY = 520, XS = [170, 430, 790];
    s += chalkArrow(X0 + 20, LY, X1 - 10, LY, prog(t, b.start + .1, .6), 6);
    [['z', 'zj'], ['a', 'aj'], ['s', 'sj']].forEach(([n, j], i) => {
      const a = i === 0 ? b.start + .4 : i === 1 ? Math.min(ta - .2, b.start + .8) : tt - .3;
      s += G(`translate(${XS[i]} ${LY}) scale(${pop(t, a, .35).toFixed(3)})`, C(0, 0, 14, i === 2 ? K.gelb : K.weiss, 4), RIM);
      s += chalkText(T(n), XS[i], LY + 70, {size: 44, disp: false, anchor: 'middle', p: prog(t, a, .4)});
      s += chalkText(T(j), XS[i], LY + 115, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, a + .1, .4)});
    });
    if (t > tt - .3) {
      s += chalkLine(`M${XS[0]},${LY - 40} Q${(XS[0] + XS[2]) / 2},${LY - 90} ${XS[2]},${LY - 40}`, prog(t, tt - .3, .6), 6);
      s += chalkText(T('tausend'), (XS[0] + XS[2]) / 2, LY - 100, {size: 44, disp: false, anchor: 'middle', p: prog(t, tt, .5)});
    }
    // Aristoteles mit Schriftrolle: keine Schildkröte
    const am = t > tf;
    if (am && t < td) {
      s += G(`translate(560 1010) scale(${pop(t, tf, .35).toFixed(3)})`, `<g opacity=".45">${schildi(.6)}</g>`);
      s += chalkCross(560, 970, 70, prog(t, tf + .2, .4));
    }
    if (t > td) {
      s += turtle(700, FLOOR - 75, 1.1 * pop(t, td, .45), t, 1);
      [[540, 960, 0], [880, 940, .15], [500, 1130, .3]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, td + d, .35)));
    }
    s += place(240, FLOOR - 75 + idle(t, 2, 2), .46 * pop(t, Math.min(ta - .2, b.start + .3), .4), figure(ARISTO, {...(t > td ? POSE.staunen : POSE.geben), lProp: t > td ? '' : schriftrolle(.4), expr: t > td ? 'staunen' : am ? 'verwirrt' : 'freundlich', blink: blinkAt(t, 9)}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'nie'), B.hook.end - .8) - .1, 'boing', .6);
  add(B.zenon.start, 'chalk'); add(Math.max(B.zenon.start + .2, kw('zenon', 'genau') - .1), 'stamp', .6); add(Math.min(kw('zenon', 'zenon'), B.zenon.end - .8), 'sparkle', .5);
  add(B.rennen.start, 'chalk'); add(kw('rennen', 'held'), 'ding', .5); add(Math.min(kw('rennen', 'vorsprung'), B.rennen.end - .8) - .3, 'chalk', .7);
  add(B.schritt.start, 'chalk'); add(Math.max(B.schritt.start + .4, kw('schritt', 'start') - .4), 'whoosh', .5); add(Math.min(kw('schritt', 'weiter'), B.schritt.end - .8) - .2, 'pop', .6);
  add(Math.max(B.immer.start + .2, kw('immer', 'dort') - .3), 'whoosh', .5); add(Math.max(kw('immer', 'sowei') - .3, B.immer.start + 1.2), 'zip', .5); add(Math.min(kw('immer', 'unendlich'), B.immer.end - .9) - .2, 'chime', .6);
  add(B.nie.start, 'chalk'); add(Math.min(kw('nie', 'ueber'), B.nie.end - 1.2) - .3, 'whoosh', .7); add(Math.min(kw('nie', 'ueber'), B.nie.end - 1.2) + .5, 'gasp', .5);
  add(B.loesung.start, 'chalk'); add(Math.min(kw('loesung', 'teil') - .2, B.loesung.start + 1.4), 'trickle', .4); add(Math.min(kw('loesung', 'endlich'), B.loesung.end - .9), 'ding', .7);
  add(B.rechnung.start, 'chalk'); add(kw('rechnung', 'summe') - .2, 'chalk', .7); add(kw('rechnung', 'gut') - .2, 'coin', .5); add(Math.min(kw('rechnung', 'hat'), B.rechnung.end - .9), 'sparkle', .6);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'fehlt'), 'buzz', .5); add(Math.min(kw('pointe', 'dazu'), B.pointe.end - 1.4), 'boing', .6);
}
