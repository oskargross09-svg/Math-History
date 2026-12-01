// Folge: Sophie Germain schreibt als „Monsieur Le Blanc“ an Gauss – Szenen (eine Funktion pro Beat-ID aus episode.json)
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen: Sophie (Paris um 1800, Kleid, Dutt), Gauss (Braunschweig, jung), französischer Offizier
const SOPHIE = {kleidung: 'kleid', farbe: K.gruen, haar: 'dutt', haarFarbe: K.haarBraun};
const GAUSS = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, haar: 'kurz', haarFarbe: K.haarBraun};
const OFFIZIER = {kleidung: 'anzug', farbe: K.blau, hose: K.weiss, schaerpe: K.rot, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};

// ---------- Requisiten ----------
// Schreibfeder, Spitze bei 0,0
const feder = (s = 1, r = 0) => G(`scale(${s}) rotate(${r})`, P('M0,0 Q22,-70 86,-150 Q60,-62 10,4 Z', K.weiss, 4) + LN('M4,-2 Q40,-70 80,-140', 3.5));
// Kerze, Fuss bei 0,0. h = Restlänge (0..1), f = Flamme (0..1)
function kerze(t, h = 1, f = 1) {
  const H = 40 + 110 * h;
  let s = E(0, 0, 54, 14, K.metall) + R(-22, -H, 44, H, 6, K.creme) + LN(`M0,${-H} L0,${-H - 14}`, 4);
  if (f > 0) {
    const fl = 1 + Math.sin(t * 17) * .08 + Math.sin(t * 29) * .05;
    s += G(`translate(0 ${-H - 14}) scale(${(f * fl).toFixed(3)} ${(f * (2 - fl)).toFixed(3)})`, P('M0,-52 Q22,-18 14,0 Q0,12 -14,0 Q-22,-18 0,-52 Z', K.orange, 4) + P('M0,-30 Q9,-10 6,0 Q0,6 -6,0 Q-9,-10 0,-30 Z', K.gelb, 3));
  }
  return s;
}
const rauch = (x, y, k) => k <= 0 || k >= 1 ? '' : `<path d="M${x},${y} q-18,-30 0,-60 t0,-60" fill="none" stroke="${K.gh}" stroke-width="7" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}" transform="translate(0 ${(-k * 60).toFixed(1)})"/>`;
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
// Unterschrift auf dem Papier (dunkle Tinte), Mitte x,y
const sigText = (txt, x, y, size = 38, ex = '') => `<text x="${x}" y="${y}" ${FD} font-size="${size}" text-anchor="middle" fill="#111111" ${ex}>${esc(txt)}</text>`;
// Briefumschlag, Mitte 0,0 (260 × 170), label = Aufschrift
function umschlag(label = '') {
  let s = R(-130, -85, 260, 170, 10, K.creme) + LN('M-130,-85 L0,10 L130,-85', 4.5) + LN('M-130,85 L-40,0 M130,85 L40,0', 3.5);
  s += C(0, 10, 18, K.rot, 4);
  if (label) s += `<text x="0" y="66" ${FT} font-size="26" text-anchor="middle" fill="#111111">${esc(label)}</text>`;
  return s;
}
// Buch (offen), Mitte 0,0
const buch = (s = 1) => G(`scale(${s})`, P('M0,-40 Q-50,-60 -100,-46 L-100,46 Q-50,32 0,52 Q50,32 100,46 L100,-46 Q50,-60 0,-40 Z', K.weiss, 5) + LN('M0,-40 L0,52', 4) + LN('M-84,-26 Q-50,-36 -16,-24 M-84,-6 Q-50,-16 -16,-4 M-84,14 Q-50,4 -16,16 M16,-24 Q50,-36 84,-26 M16,-4 Q50,-16 84,-6 M16,16 Q50,4 84,14', 3));
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3));
// Tisch: Platte oben links (x, y), Breite w, Beine bis FLOOR
const tisch = (x, y, w) => `<g ${RIM}>` + R(x + 20, y + 10, 18, FLOOR - y - 10, 6, K.holz) + R(x + w - 38, y + 10, 18, FLOOR - y - 10, 6, K.holz) + R(x, y, w, 26, 8, K.holz) + '</g>';
// Tintenfass, Fuss bei 0,0; eis 0..1 = gefroren
function tintenfass(eis = 0) {
  let s = P('M-44,0 L-44,-56 Q-44,-70 -30,-70 L30,-70 Q44,-70 44,-56 L44,0 Z', K.blau) + R(-20, -86, 40, 18, 5, K.gd, 4);
  if (eis > 0) {
    s += G(`translate(0 -86) scale(${eis.toFixed(3)})`, P('M-30,0 L30,0 L22,10 L14,36 L6,10 L-2,26 L-10,10 L-18,30 L-26,10 Z', K.wasser, 4));
    s += G(`translate(0 -40) scale(${eis.toFixed(3)})`, LN('M-14,-14 L14,14 M14,-14 L-14,14 M0,-20 L0,20 M-20,0 L20,0', 5));
  }
  return s;
}
// Schneeflocke in Kreide (Mitte x,y)
const flocke = (x, y, r, p) => chalkLine(`M${x - r},${y} L${x + r},${y} M${x - r / 2},${y - r * .87} L${x + r / 2},${y + r * .87} M${x + r / 2},${y - r * .87} L${x - r / 2},${y + r * .87}`, p, 6);
// Trikolore-Fahne, Fuss der Stange bei 0,0 (Stange rechts, Fahne weht nach links)
function fahne(t) {
  const w = Math.sin(t * 5) * 8;
  let s = R(-8, -440, 16, 440, 6, K.holz) + C(0, -446, 12, K.gelb, 4);
  const d = (x0, x1) => `M${x0},-420 Q${(x0 + x1) / 2},${-430 + w} ${x1},-420 L${x1},-300 Q${(x0 + x1) / 2},${-310 + w} ${x0},-300 Z`;
  s += P(d(-60, -8), K.blau, 0) + P(d(-120, -60), K.weiss, 0) + P(d(-180, -120), K.rot, 0);
  s += P(`M-180,-420 Q-94,${-430 + w} -8,-420 L-8,-300 Q-94,${-310 + w} -180,-300 Z`, 'none', 5);
  return s;
}
// Zweispitz (Napoleon-Hut), Mitte unten 0,0
const zweispitz = (s = 1) => G(`scale(${s})`, P('M-120,0 Q-60,-26 0,-96 Q60,-26 120,0 Q0,-24 -120,0 Z', K.gd, 5) + C(46, -40, 14, K.blau, 3.5) + C(46, -40, 9, K.weiss, 0) + C(46, -40, 4.5, K.rot, 0));
// Säbel in Kreide (Griff bei x,y, Richtung Winkel a), p = Zeichnen
const saebel = (x, y, a, k) => k <= 0 ? '' : G(`translate(${x} ${y}) rotate(${a.toFixed(1)}) scale(${k.toFixed(3)})`, P('M-9,-10 L9,-10 Q22,-120 6,-230 Q-10,-130 -9,-10 Z', K.silber) + R(-7, -4, 14, 50, 6, K.braun, 4) + R(-34, -16, 68, 16, 7, K.gelb, 4), RIM);
// Gedankenblase in Kreide (Ellipse) + Punkte zum Kopf
function blase(cx, cy, rx, ry, p, dots = []) {
  let s = chalkLine(`M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0`, p, 7);
  dots.forEach(([x, y, r], i) => { if (p > .3 + i * .15) s += chalkLine(`M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0`, 1, 6); });
  return s;
}
// Sophie schreibt (Füsse bei x)
function sophieSchreibt(t, x, s, seed, o = {}) {
  return place(x, FLOOR + idle(t, 2, 2), s, figure(SOPHIE, {...POSE.geben, lProp: G(`translate(-6 ${-6 + Math.sin(t * 16) * 6})`, feder(.8, 20)), expr: o.expr || 'denken', blink: blinkAt(t, seed), schweiss: o.schweiss}));
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .3, .4)}));
    const tu = kw('hook', 'unterschrieb'), tg = kw('hook', 'gauss'), tm = kw('hook', 'maenner');
    // Brief mit Unterschrift
    let inner = blatt(280, 340, prog(t, .3, 2), 6, 50);
    if (t > tm - .1) inner += G(`translate(10 130) scale(${pop(t, tm - .1, .4).toFixed(3)}) rotate(-6)`, sigText(T('sig'), 0, 0, 38));
    s += placeBlatt(560, 1050, .9 * pop(t, .1, .4), -3, inner);
    if (t > tm + .2) s += chalkUnderline(460, 660, 1200, prog(t, tm + .2, .4));
    // Umschlag an Gauss
    if (t > tg - .2) {
      s += G(`translate(800 ${760 + idle(t, 2.2, 5)}) scale(${(.6 * pop(t, tg - .2, .4)).toFixed(3)}) rotate(8)`, umschlag(''), RIM);
      s += chalkText('Gauss', 800, 860, {size: 44, disp: false, anchor: 'middle', p: prog(t, tg, .4)});
    }
    s += sophieSchreibt(t, 230, .6 * pop(t, 0, .4), 1, {expr: t > tm ? 'zwinkern' : 'denken'});
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .7)});
    const tl = kw('ort', 'liest'), ta = kw('ort', 'archimedes'), tm = kw('ort', 'mathe');
    s += chalkText(T('name'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, b.start + .3, .7)});
    s += chalkText(T('alter'), X0, TITLE_Y + 136, {size: 44, disp: false, color: K.gh, p: prog(t, b.start + .6, .5)});
    // Gedankenblase mit Archimedes
    if (t > ta - .3) {
      const bp = prog(t, ta - .3, .6);
      s += blase(670, 880, 200, 200, bp, [[400, 1000, 10], [440, 960, 14], [490, 920, 18]]);
      if (t > ta) {
        s += chalkLine('M560,1030 a110,22 0 1,0 220,0 a110,22 0 1,0 -220,0', prog(t, ta + .2, .6), 6);
        s += place(670, 1040, .38 * pop(t, ta, .4), figure(FIG.archimedes, {...POSE.denken, expr: 'denken', blink: blinkAt(t, 3)}));
      }
    }
    // Ziel: Mathematikerin
    if (t > tm - .2) {
      s += chalkText(T('ziel'), X0, 580, {size: 44, disp: false, p: prog(t, tm - .2, .7)});
      s += G(`translate(240 ${820 + idle(t, 3, 5)}) scale(${(.7 * pop(t, tm - .2, .4)).toFixed(3)})`, bulb(1), RIM);
    }
    s += place(240, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .45), figure(SOPHIE, {...POSE.geben, lProp: G('translate(0 10) rotate(10)', buch(.75 * pop(t, tl - .3, .4))), expr: t > tm ? 'lachen' : t > ta ? 'staunen' : 'freundlich', blink: blinkAt(t, 2)}));
    return s;
  },
  eltern(t, b) {
    let s = '';
    const tf = kw('eltern', 'feuer'), ttr = kw('eltern', 'trotzdem'), tt = kw('eltern', 'angeblich');
    // Licht geht aus → Nacht
    const fo = 1 - prog(t, tf - .1, .4);
    const dk = prog(t, tf, .5) * .35;
    s += tisch(380, 1110, 450);
    s += G('translate(760 1110)', kerze(t, .7, pop(t, b.start, .4) * fo), RIM);
    if (t > tf) s += rauch(760, 990, prog(t, tf + .1, 1.4)) + rauch(774, 1010, prog(t, tf + .5, 1.4));
    if (dk > 0) s = `<rect x="0" y="0" width="1080" height="1920" fill="#000000" opacity="${dk.toFixed(2)}"/>` + s;
    s += chalkText(T('eltern'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    // Weiter lernen: Blatt wird beschrieben
    s += placeBlatt(560, 1088, .5, -80, blatt(200, 260, prog(t, ttr - .2, 2.5)));
    // Gefrorene Tinte (Anekdote)
    const tq = Math.max(tt, ttr + .3);
    s += G('translate(660 1110)', tintenfass(pop(t, tq - .2, .4) > 0 ? clamp(pop(t, tq - .2, .4)) : 0), RIM);
    if (t > tq - .2) {
      [[600, 860, 22], [720, 800, 18], [800, 900, 16]].forEach(([x, y, r], i) => s += flocke(x, y + idle(t + i, 2, 4), r, prog(t, tq + i * .12, .3)));
      s += chalkText(T('tinte'), X0, TITLE_Y + 76, {size: 44, disp: false, p: prog(t, tq - .2, .5)});
      s += chalkText(T('angeblich'), X0, TITLE_Y + 126, {size: 34, disp: false, color: K.gh, p: prog(t, tq + .1, .5)});
    }
    if (t > ttr - .1) s += G(`translate(640 ${620 + idle(t, 3, 4)}) scale(${pop(t, ttr - .1, .4).toFixed(3)}) rotate(-6)`, chalkText(T('trotzdem'), 0, 0, {size: 88, anchor: 'middle'}));
    s += sophieSchreibt(t, 250, .62 * pop(t, b.start, .4), 4, {expr: t > ttr ? 'freundlich' : t > tf ? 'verwirrt' : 'denken'});
    return s;
  },
  schule(t, b) {
    let s = chalkText(T('schule'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('schule', 'hochschule'), tfr = kw('schule', 'frauen');
    s += chalkText(T('poly'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, Math.min(th, b.start + .6) - .1, .7)});
    // Gebäude in Kreide
    const pk = prog(t, b.start, 1.6);
    s += chalkLine('M500,830 L710,720 L920,830 Z', clamp(pk * 1.5), 8);
    s += chalkLine('M520,830 L520,870 L900,870 L900,830', clamp(pk * 1.5 - .2), 7);
    [560, 640, 780, 860].forEach((x, i) => s += chalkLine(`M${x - 18},880 L${x - 18},1210 M${x + 18},880 L${x + 18},1210`, clamp(pk * 1.6 - .3 - i * .1), 6));
    s += chalkLine('M490,1210 L930,1210 M470,1240 L940,1240', clamp(pk * 1.5 - .5), 7);
    s += chalkLine('M680,1210 L680,1080 Q710,1040 740,1080 L740,1210', clamp(pk * 1.5 - .6), 6);
    // Frauen: nicht zugelassen
    if (t > tfr - .2) {
      s += chalkCross(710, 1140, 50, prog(t, tfr - .2, .4));
      s += chalkText(T('frauen'), X0, TITLE_Y + 140, {size: 44, disp: false, p: prog(t, tfr - .3, .4)});
    }
    const wx = lerp(130, 250, easeOut(prog(t, b.start, 1.2)));
    s += place(wx, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(SOPHIE, {...(t > tfr ? POSE.staunen : POSE.zeigen), expr: t > tfr ? 'verwirrt' : 'freundlich', tilt: t > tfr ? -8 : 0, blink: blinkAt(t, 5)}));
    return s;
  },
  leblanc(t, b) {
    let s = chalkText(T('trick'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tn = kw('leblanc', 'arbeiten'), ts = kw('leblanc', 'studenten'), tl = kw('leblanc', 'leblanc');
    s += chalkText(T('student'), X0, TITLE_Y + 76, {size: 44, disp: false, p: prog(t, Math.min(tn, ts) - .2, .6)});
    // Blatt: eigener Name durchgestrichen, Le Blanc darunter
    let inner = blatt(280, 340, 1, 5, 40);
    inner += sigText('S. Germain', 20, 110, 34);
    const xk = prog(t, ts - .1, .35);
    if (xk > 0) inner += `<path d="M-80,98 L${(-80 + 200 * xk).toFixed(1)},${(98 - 10 * xk).toFixed(1)}" stroke="${K.rot}" stroke-width="7" stroke-linecap="round"/>`;
    if (t > tl - .1) inner += G(`translate(20 154) scale(${pop(t, tl - .1, .4).toFixed(3)}) rotate(-5)`, sigText(T('sig'), 0, 0, 40));
    s += placeBlatt(660, 1020 + idle(t, 1.6, 3), .9 * pop(t, b.start + .1, .4), 4, inner);
    if (t > tl) {
      s += G(`translate(${CX} ${600 + idle(t, 2.4, 3)}) scale(${pop(t, tl, .45).toFixed(3)}) rotate(-3)`, chalkText(T('leblanc'), 0, 0, {size: 88, anchor: 'middle'}));
      s += chalkUnderline(CX - 340, CX + 340, 630, prog(t, tl + .4, .4));
    }
    s += place(220, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(SOPHIE, {...(t > tl ? POSE.zeigenSeite : POSE.stehen), expr: t > tl ? 'zwinkern' : 'denken', blink: blinkAt(t, 6)}));
    return s;
  },
  gauss(t, b) {
    let s = chalkText(T('gauss'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tw_ = kw('gauss', 'schreibt'), tg = kw('gauss', 'grossen'), tb = kw('gauss', 'beeindruckt');
    // Weg Paris → Braunschweig in Kreide
    s += chalkLine('M300,980 Q480,640 680,900', prog(t, tw_ - .3, .8), 5);
    // Umschlag fliegt
    const fk = easeInOut(prog(t, tw_ - .2, Math.max(.8, tg - tw_ + .3)));
    const ex = lerp(300, 650, fk), ey = fk < 1 ? (1 - fk) * (1 - fk) * 980 + 2 * (1 - fk) * fk * 640 + fk * fk * 900 : 900;
    s += G(`translate(${ex.toFixed(1)} ${(fk >= 1 ? ey + idle(t, 2, 4) : ey).toFixed(1)}) scale(${(.75 * pop(t, tw_ - .3, .35)).toFixed(3)}) rotate(${(-10 + fk * 16).toFixed(1)})`, umschlag(T('absender')), RIM);
    if (t > tb - .1) {
      s += G(`translate(470 ${650 + idle(t, 3, 4)}) scale(${pop(t, tb - .1, .4).toFixed(3)}) rotate(-5)`, chalkText(T('beeindruckt'), 0, 0, {size: 64, anchor: 'middle'}));
      [[600, 560], [880, 640], [840, 780]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.3 * pop(t, tb + i * .1, .3)));
    }
    s += sophieSchreibt(t, 190, .52 * pop(t, b.start, .4), 7, {expr: 'freundlich'});
    s += place(790, FLOOR + idle(t + 1, 2, 2), .6 * pop(t, b.start + .2, .4), figure(GAUSS, {...(t > tb ? POSE.staunen : POSE.stehen), expr: t > tb ? 'lachen' : t > tg ? 'staunen' : 'freundlich', blink: blinkAt(t, 8)}));
    return s;
  },
  krieg(t, b) {
    let s = chalkText(T('krieg'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const ttr = kw('krieg', 'truppen'), ta = kw('krieg', 'archimedes2'), tso = kw('krieg', 'getoetet');
    s += chalkText(T('truppen'), X0, TITLE_Y + 76, {size: 44, disp: false, p: prog(t, ttr - .1, .6)});
    // Trikolore + Zweispitz
    if (t > ttr - .3) {
      const k = easeOut(prog(t, ttr - .3, .5));
      s += G(`translate(905 ${lerp(1700, FLOOR, k).toFixed(1)})`, fahne(t), RIM);
      s += G(`translate(770 ${(1238 - 260 * (1 - easeOut(prog(t, ttr, .5)))).toFixed(1)}) scale(${(.95 * pop(t, ttr, .4)).toFixed(3)})`, zweispitz(1), RIM);
    }
    // Gedanke: Archimedes und der Soldat
    if (t > ta - .3) {
      const bp = prog(t, ta - .3, .6);
      s += blase(510, 880, 165, 190, bp, [[300, 880, 10], [330, 850, 13], [370, 820, 16]]);
      if (t > ta) {
        s += chalkLine('M420,990 a90,18 0 1,0 180,0 a90,18 0 1,0 -180,0', prog(t, ta + .2, .5), 6);
        s += place(510, 1000, .34 * pop(t, ta, .4), figure(FIG.archimedes, {...(t > tso ? POSE.staunen : POSE.denken), expr: t > tso ? 'staunen' : 'denken', blink: blinkAt(t, 9)}));
      }
      if (t > tso - .2) s += saebel(710, 1020, -5 - 15 * easeOut(prog(t, tso, .4)), .8 * pop(t, tso - .2, .35));
      s += chalkText(T('archi'), 510, 1110, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, ta + .2, .5)});
    }
    s += place(170, FLOOR + idle(t, 2, 2), .56 * pop(t, b.start, .4), figure(SOPHIE, {...(t > tso ? POSE.staunen : POSE.denken), expr: t > ttr ? 'staunen' : 'denken', schweiss: t > tso, blink: blinkAt(t, 10)}));
    return s;
  },
  offizier(t, b) {
    let s = chalkText(T('besuch'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tge = kw('offizier', 'general'), to = kw('offizier', 'offizier'), tst = kw('offizier', 'staunt'), tn = kw('offizier', 'nie');
    const tq = Math.max(tst + .2, (tst + tn) / 2 - .2);
    // Offizier marschiert herein
    const wk = easeOut(prog(t, Math.min(tge, to - .3), .9));
    s += place(lerp(-120, 250, wk), FLOOR + Math.abs(Math.sin(t * 9)) * -10 * (wk < 1 ? 1 : 0), .6, figure(OFFIZIER, {...(t > tq - .2 ? POSE.zeigenSeite : POSE.stehen), expr: 'freundlich', blink: blinkAt(t, 11)}));
    // Sprechblase: „Sophie Germain?“
    if (t > tq - .2) {
      s += chalkLine('M80,540 L560,540 Q590,540 590,570 L590,630 Q590,660 560,660 L300,660 L250,720 L260,660 L80,660 Q50,660 50,630 L50,570 Q50,540 80,540 Z', prog(t, tq - .2, .5), 6);
      s += chalkText(T('frage'), 320, 622, {size: 56, disp: false, anchor: 'middle', p: prog(t, tq, .5)});
    }
    // Gauss staunt
    if (t > tn - .1) {
      s += G(`translate(900 ${800 + idle(t, 3, 4)}) scale(${pop(t, tn - .1, .4).toFixed(3)}) rotate(-4)`, chalkText(T('nie'), 0, 0, {size: 56, anchor: 'end'}));
      s += G(`translate(840 ${900 + idle(t, 4, 5)}) scale(${pop(t, tn + .2, .4).toFixed(3)})`, chalkText('??', 0, 0, {size: 72, anchor: 'middle'}));
    }
    s += place(700, FLOOR + idle(t + 1, 2, 2), .6 * pop(t, b.start, .4), figure(GAUSS, {...(t > tn ? POSE.staunen : t > tst ? POSE.denken : POSE.stehen), expr: t > tst - .2 ? 'verwirrt' : 'freundlich', tilt: t > tst ? 8 : 0, blink: blinkAt(t, 12)}));
    return s;
  },
  brief(t, b) {
    let s = chalkText(T('brief'), X0, TITLE_Y, {size: 64, p: prog(t, kw('brief', 'antwortet') - .3, .6)});
    const tv = kw('brief', 'verraet'), ta = kw('brief', 'antwortet'), tm = kw('brief', 'mut'), tg = kw('brief', 'genie');
    s += chalkText(T('gleich'), X0, TITLE_Y + 80, {size: 56, disp: false, p: prog(t, Math.min(tv, b.start + .2), .8)});
    // Antwortbrief von Gauss
    if (t > ta - .2) {
      let inner = blatt(260, 320, prog(t, ta, 1.6), 7, 40) + sigText('C. F. Gauss', 20, 135, 30);
      s += placeBlatt(640, 950 + idle(t, 1.6, 3), .8 * pop(t, ta - .2, .4), 3, inner);
    }
    if (t > tm - .1) s += G(`translate(640 ${680 + idle(t, 2.6, 3)}) scale(${pop(t, tm - .1, .4).toFixed(3)}) rotate(-4)`, chalkText(T('mut'), 0, 0, {size: 64, anchor: 'middle'}));
    if (t > tg - .1) s += G(`translate(640 ${1215 + idle(t, 2.2, 3)}) scale(${pop(t, tg - .1, .4).toFixed(3)}) rotate(-2)`, chalkText(T('genie'), 0, 0, {size: 56, anchor: 'middle'}));
    if (t > tg) [[440, 600], [860, 620], [880, 1040], [420, 1060]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.3 * pop(t, tg + i * .1, .3)));
    s += place(200, FLOOR + idle(t, 2, 2), .58 * pop(t, b.start, .4), figure(SOPHIE, {...(t > tm ? POSE.staunen : POSE.stehen), expr: t > tm ? 'lachen' : t > ta ? 'staunen' : 'zwinkern', blink: blinkAt(t, 13)}));
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tp = kw('funfact', 'prim'), tz = kw('funfact', 'zwei'), ts = kw('funfact', 'sgp');
    s += chalkText(T('regel'), X0, TITLE_Y + 86, {size: 56, disp: false, p: prog(t, Math.min(tp, b.start + .5) - .1, .8)});
    // Beispiele: p → 2p+1
    const ex = [['2', '5', 1], ['3', '7', 1], ['5', '11', 1], ['7', '15', 0], ['11', '23', 1]];
    ex.forEach(([a, c, ok], i) => {
      const ti = tz - .2 + i * .35, y = 620 + i * 100;
      if (t < ti) return;
      s += chalkText(a, 300, y, {size: 72, anchor: 'end', p: prog(t, ti, .25)});
      s += chalkArrow(330, y - 24, 450, y - 24, prog(t, ti + .1, .25));
      s += chalkText(c, 480, y, {size: 72, p: prog(t, ti + .2, .25)});
      if (ok) s += chalkCheck(640, y - 40, prog(t, ti + .3, .25));
      else s += chalkCross(660, y - 24, 24, prog(t, ti + .3, .25));
    });
    if (t > ts - .2) {
      s += G(`translate(${CX} ${1160 + idle(t, 2.4, 3)}) scale(${pop(t, ts - .2, .45).toFixed(3)}) rotate(-3)`, chalkText(T('sgp'), 0, 0, {size: 64, anchor: 'middle'}));
      [[780, 700], [840, 900], [150, 1080], [800, 1080]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.4 * pop(t, ts + i * .1, .3)));
    }
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'whoosh', .6); add(0.05, 'chalk'); add(.1, 'pop', .6); add(kw('hook', 'gauss') - .2, 'zip', .5); add(kw('hook', 'maenner') - .1, 'stamp', .6);
  add(B.ort.start, 'chalk'); add(kw('ort', 'archimedes') - .3, 'sparkle', .5); add(kw('ort', 'mathe') - .2, 'ding', .7);
  add(B.eltern.start, 'chalk'); add(kw('eltern', 'feuer') - .1, 'whoosh', .4); add(kw('eltern', 'trotzdem') - .1, 'boing', .5); add(Math.max(kw('eltern', 'angeblich'), kw('eltern', 'trotzdem') + .3) - .2, 'chime', .5);
  add(B.schule.start, 'chalk'); add(kw('schule', 'frauen') - .2, 'buzz', .6);
  add(B.leblanc.start, 'chalk'); add(kw('leblanc', 'studenten') - .1, 'chalk', .6); add(kw('leblanc', 'leblanc'), 'pop', .7);
  add(B.gauss.start, 'chalk'); add(kw('gauss', 'schreibt') - .2, 'whoosh', .6); add(kw('gauss', 'beeindruckt') - .1, 'sparkle', .7);
  add(B.krieg.start, 'chalk'); add(kw('krieg', 'truppen') - .3, 'thud', .6); add(kw('krieg', 'getoetet') - .1, 'gasp', .5);
  add(B.offizier.start, 'chalk'); add(kw('offizier', 'staunt'), 'hmm', .5); add(kw('offizier', 'nie') - .1, 'boing', .5);
  add(B.brief.start, 'chalk'); add(kw('brief', 'antwortet') - .2, 'zip', .5); add(kw('brief', 'genie') - .1, 'sparkle', .7);
  add(B.funfact.start, 'chalk'); add(kw('funfact', 'zwei') - .2, 'pop', .5); add(kw('funfact', 'sgp') - .2, 'ding', .7);
}
