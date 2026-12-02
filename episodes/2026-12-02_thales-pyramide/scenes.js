// Folge: Thales misst die Höhe der Cheops-Pyramide – Szenen (eine Funktion pro Beat-ID aus episode.json)
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figur als Karikatur: Thales (Ionien, 6. Jh. v. Chr.)
const THALES = {kleidung: 'toga', farbe: K.creme, schaerpe: K.blau, haar: 'kurz', haarFarbe: K.haarGrau, bart: 'gross', bartFarbe: K.haarGrau};

// ---------- Requisiten ----------
function sonne(s = 1, rot = 0) {
  let r = '';
  for (let i = 0; i < 10; i++) { const a = Math.PI * 2 * i / 10 + rot; r += `<path d="M${(66 * Math.cos(a)).toFixed(1)},${(66 * Math.sin(a)).toFixed(1)} L${(94 * Math.cos(a)).toFixed(1)},${(94 * Math.sin(a)).toFixed(1)}" stroke="${K.orange}" stroke-width="10" stroke-linecap="round"/>`; }
  return G(`scale(${s.toFixed(3)})`, r + C(0, 0, 52, K.gelb));
}
const placeSonne = (x, y, s, t) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)})`, sonne(s, t * .4), RIM);
// Stock, Fuss bei 0,0, Höhe h
const stab = h => R(-8, -h, 16, h, 6, K.holz, 4);
const placeStab = (x, y, h, s = 1) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`, stab(h), RIM);
// Stock in der Hand (Mitte bei der Hand)
const handStab = (s = 1) => G(`scale(${s.toFixed(3)})`, R(-9, -170, 18, 330, 7, K.holz, 4));
// Pyramide, Basis-Mitte bei 0,0 (Breite w, Höhe h). cut = abgeschnittener Anteil oben (0 = ganz)
function pyramide(w, h, cut = 0) {
  const rx = w * .14, yt = -h * (1 - cut);
  let s = '';
  if (cut > 0) {
    s += P(`M${-w / 2},0 L${-w / 2 * cut},${yt} L${rx * cut},${yt} L${rx},0 Z`, K.senf);
    s += P(`M${rx},0 L${rx * cut},${yt} L${w / 2 * cut},${yt} L${w / 2},0 Z`, K.holz);
  } else {
    s += P(`M${-w / 2},0 L0,${-h} L${rx},0 Z`, K.senf) + P(`M${rx},0 L0,${-h} L${w / 2},0 Z`, K.holz);
  }
  for (let f = .18; f < 1 - cut - .05; f += .18) {
    const y = -h * f;
    s += LN(`M${(-w / 2 * (1 - f)).toFixed(1)},${y.toFixed(1)} L${(w / 2 * (1 - f)).toFixed(1)},${y.toFixed(1)}`, 3);
  }
  return s;
}
// Spitze (gleiches Koordinatensystem wie pyramide)
function pyrSpitze(w, h, cut) {
  const rx = w * .14, yt = -h * (1 - cut);
  return P(`M${-w / 2 * cut},${yt} L0,${-h} L${rx * cut},${yt} Z`, K.senf) + P(`M${rx * cut},${yt} L0,${-h} L${w / 2 * cut},${yt} Z`, K.holz);
}
const placePyr = (x, y, s, inner) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`, inner, RIM);
// Schatten auf dem Boden (x1 → x2, Bodenlinie y), k = 0..1 wächst
function schatten(x1, x2, y, k = 1) {
  if (k <= 0) return '';
  const xe = x1 + (x2 - x1) * clamp(k);
  return `<path d="M${x1.toFixed(1)},${y} L${xe.toFixed(1)},${y} L${(xe + (x2 > x1 ? -10 : 10)).toFixed(1)},${y + 22} L${x1.toFixed(1)},${y + 22} Z" fill="${K.gd}" stroke="${K.gh}" stroke-width="3" stroke-linejoin="round"/>`;
}
const boden = (y, p, x1 = X0, x2 = X1) => chalkLine(`M${x1},${y} L${x2},${y}`, p, 6);
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3));
// Massband (Rolle + Band entlang eines Pfads)
function massband(x1, y1, x2, y2, k) {
  if (k <= 0) return '';
  const xe = lerp(x1, x2, clamp(k)), ye = lerp(y1, y2, clamp(k));
  return `<g ${RIM}>` + `<path d="M${x1},${y1} L${xe.toFixed(1)},${ye.toFixed(1)}" stroke="#111111" stroke-width="20" stroke-linecap="round"/>` +
    `<path d="M${x1},${y1} L${xe.toFixed(1)},${ye.toFixed(1)}" stroke="${K.gelb}" stroke-width="13" stroke-linecap="round"/>` + C(x1, y1, 30, K.rot, 5) + C(x1, y1, 9, K.gd, 4) + '</g>';
}
// Winkelbogen (Kreide) am Punkt (x,y), von Winkel a1 bis a2 (Grad, Bildschirm-Koordinaten)
function bogen(x, y, r, a1, a2, p) {
  const q = a => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)];
  const [sx, sy] = q(a1), [ex, ey] = q(a2);
  return chalkLine(`M${sx.toFixed(1)},${sy.toFixed(1)} A${r},${r} 0 0 ${a2 > a1 ? 1 : 0} ${ex.toFixed(1)},${ey.toFixed(1)}`, p, 6);
}
const strich = (x1, y1, x2, y2, p, w = 6) => chalkLine(`M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}`, p, w);
const due = (t0, b, d = .9) => Math.min(t0, b.end - d);   // spätestens d s vor Beat-Ende
const dpfeil = (x1, y1, x2, y2, p) => chalkArrow(x1, y1, x2, y2, p, 6) + chalkArrow(x2, y2, x1, y1, p, 6);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .3, .4)}));
    const tm = kw('hook', 'misst'), tp = kw('hook', 'pyr'), tk = kw('hook', 'klettern');
    // Pyramide
    s += placePyr(650, FLOOR, pop(t, .1, .45), pyramide(440, 340));
    // Fragezeichen über der Spitze, Höhenpfeil
    if (t > tp - .1) s += G(`translate(650 ${880 + idle(t, 3, 5)}) scale(${pop(t, tp - .1, .4).toFixed(3)})`, chalkText('?', 0, 0, {size: 120, anchor: 'middle'}));
    s += dpfeil(895, 930, 895, 1250, prog(t, Math.min(tm, tp) - .1, .5));
    // Kletterweg – durchgestrichen
    if (t > tk - .3) {
      s += chalkLine('M470,1250 L510,1200 L540,1160 L575,1110 L610,1060', prog(t, tk - .3, .5), 6);
      s += chalkCross(560, 1150, 44, prog(t, tk + .3, .4));
    }
    s += place(200, FLOOR + idle(t, 2, 2), .58 * pop(t, 0, .4), figure(THALES, {...POSE.geben, lProp: handStab(.8), expr: t > tk + .3 ? 'verwirrt' : 'denken', tilt: t > tk + .3 ? -6 : 0, blink: blinkAt(t, 1)}));
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .7)});
    const tg = kw('ort', 'grieche'), th = kw('ort', 'thales'), tp = due(kw('ort', 'pyramide'), b, 1.1);
    s += chalkText(T('name'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, Math.min(tg, th) - .2, .7)});
    s += chalkText(T('leben'), X0, TITLE_Y + 130, {size: 34, disp: false, color: K.gh, p: prog(t, th, .6)});
    s += placeSonne(820, 660 + idle(t, 1.4, 4), .7 * pop(t, b.start + .1, .4), t);
    s += boden(FLOOR - 2, prog(t, b.start, .6));
    // Pyramide erscheint
    if (t > tp - .3) {
      s += placePyr(660, FLOOR, pop(t, tp - .3, .5), pyramide(400, 320));
      s += chalkText(T('pyr'), 660, 880, {size: 44, disp: false, anchor: 'middle', p: prog(t, tp + .1, .5)});
    }
    // Thales wandert herein
    const wk = easeOut(prog(t, b.start, 1.4));
    s += place(lerp(-80, 230, wk), FLOOR - Math.abs(Math.sin(t * 9)) * 10 * (wk < 1 ? 1 : 0), .6, figure(THALES, {...(t > tp ? POSE.staunen : POSE.stehen), expr: t > tp ? 'staunen' : 'freundlich', blink: blinkAt(t, 2)}));
    return s;
  },
  problem(t, b) {
    let s = chalkText(T('wie'), X0, TITLE_Y, {size: 88, p: prog(t, b.start, .5)});
    const tr = kw('problem', 'riese'), tm = kw('problem', 'messband'), tsp = due(kw('problem', 'spitze0'), b);
    // Riesige Pyramide wächst
    const g = lerp(.75, 1, easeOut(prog(t, tr - .3, .6)));
    s += placePyr(580, FLOOR, g * pop(t, b.start, .45), pyramide(620, 560));
    // Massband die Flanke hoch – reicht nicht
    const k = prog(t, tm - .2, Math.max(.8, tsp - tm));
    s += massband(320, 1225, 490, 960, k * .5);
    if (t > tm) s += chalkText(T('messband'), 150, 930, {size: 34, disp: false, anchor: 'middle', p: prog(t, tm, .4)});
    if (t > tsp - .2) {
      s += chalkLine(`M490,960 L580,${FLOOR - 560 * g}`, prog(t, tsp - .2, .4), 5);
      s += chalkText('?', 650, 760, {size: 88, anchor: 'middle', p: prog(t, tsp, .3)});
      s += chalkCross(530, 870, 34, prog(t, tsp + .2, .4));
    }
    s += place(150, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start, .4), figure(THALES, {...(t > tsp ? POSE.staunen : POSE.halten), expr: t > tsp ? 'verwirrt' : 'denken', schweiss: t > tsp, blink: blinkAt(t, 3)}));
    return s;
  },
  stock(t, b) {
    let s = chalkText(T('trick'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tsa = kw('stock', 'sage'), ts = kw('stock', 'stock'), tw = kw('stock', 'wartet');
    s += chalkText(T('sage'), X0, TITLE_Y + 60, {size: 34, disp: false, color: K.gh, p: prog(t, Math.min(tsa, b.start + .2), .6)});
    s += placeSonne(160, 680, .75 * pop(t, b.start + .1, .4), t);
    s += boden(FLOOR - 30, prog(t, b.start, .6));
    // Stock fällt in den Sand
    const fk = easeIn(prog(t, ts - .3, .4));
    const sy = lerp(640, FLOOR - 30, fk);
    if (t > ts - .3) s += placeStab(620, sy, 260);
    if (fk >= 1) {
      s += schatten(620, 820, FLOOR - 30, prog(t, ts + .2, .5));
      s += chalkText(T('stock'), 590, 990, {size: 44, disp: false, anchor: 'end', p: prog(t, ts + .2, .4)});
      [[560, 1240], [680, 1236]].forEach(([x, y], i) => s += chalkLine(`M${x},${y} l${i ? 20 : -20},-14`, prog(t, ts, .2), 5));
    }
    // Warten: Punkte
    if (t > tw - .1) [0, 1, 2].forEach(i => s += C(330 + i * 36, 780 + idle(t + i, 3, 4), 9 * pop(t, tw - .1 + i * .25, .3), K.weiss, 0));
    s += place(260, FLOOR + idle(t, 2, 2), .58 * pop(t, b.start, .4), figure(THALES, {...(t > tw ? POSE.denken : t > ts ? POSE.zeigenSeite : POSE.stehen), expr: t > tw ? 'denken' : 'freundlich', blink: blinkAt(t, 4)}));
    return s;
  },
  schatten(t, b) {
    const tso = kw('schatten', 'sonne'), tsc = kw('schatten', 'schatten'), tg = kw('schatten', 'genau');
    const GY = 1150, SX = 400, H = 230;
    // Sonnenhöhe: 24° → 45° (beim Stichwort „genau“)
    const e = lerp(24, 45, easeInOut(prog(t, tso - .2, Math.max(.8, tg - tso + .2))));
    const er = e * Math.PI / 180, L = H / Math.tan(er);
    let s = chalkText(T('gleich'), X0, TITLE_Y, {size: 64, p: prog(t, tg - .2, .6)});
    s += boden(GY, prog(t, b.start, .5));
    s += schatten(SX, SX + L, GY, prog(t, b.start + .1, .4));
    s += placeStab(SX, GY, H, pop(t, b.start, .35));
    // Sonnenstrahl durch die Stockspitze
    const d = 300, sx = SX - d * Math.cos(er), sy = GY - H - d * Math.sin(er);
    s += `<path d="M${sx.toFixed(1)},${sy.toFixed(1)} L${(SX + L).toFixed(1)},${GY}" stroke="${K.gh}" stroke-width="4" stroke-dasharray="14 12" fill="none" opacity="${prog(t, b.start + .2, .4).toFixed(2)}"/>`;
    s += placeSonne(sx, sy, .62 * pop(t, b.start, .4), t);
    s += chalkText(T('stock'), SX - 24, GY - 90, {size: 44, disp: false, anchor: 'end', p: prog(t, b.start + .3, .4)});
    s += chalkText(T('schatten'), SX + L / 2, GY + 80, {size: 44, disp: false, anchor: 'middle', p: prog(t, tsc - .1, .4)});
    // Gleich lang!
    if (t > tg - .1) {
      const p = prog(t, tg - .1, .5);
      s += dpfeil(SX + 40, GY - H, SX + 40, GY - 14, p);
      s += dpfeil(SX + 8, GY + 40, SX + L, GY + 40, p);
      s += bogen(SX + L, GY, 80, 180, 180 + e, prog(t, tg + .3, .4));
      s += chalkText(T('grad'), SX + L - 120, GY - 30, {size: 44, disp: false, anchor: 'end', p: prog(t, tg + .4, .4)});
      s += chalkCheck(760, 760, prog(t, tg + .5, .4), 1.3);
    }
    return s;
  },
  pyramide(t, b) {
    const tmo = kw('pyramide', 'moment'), ta = kw('pyramide', 'alles'), tp = due(kw('pyramide', 'pyr2'), b, 1.1);
    const GY = 1180;
    let s = chalkText(T('alles'), X0, TITLE_Y, {size: 64, p: prog(t, Math.min(ta, b.start + .3) - .2, .6)});
    s += boden(GY, 1);
    s += placeSonne(150, 640, .55 * (1 + .12 * Math.sin(prog(t, tmo, .5) * Math.PI)), t);
    // kleiner Stock links
    s += schatten(160, 260, GY, 1) + placeStab(160, GY, 100);
    s += chalkArrow(66, 994, 258, 1176, prog(t, b.start, .5), 6);
    s += chalkCheck(190, 1210, prog(t, tmo, .4), .7);
    // Pyramide und ihr Schatten
    const PX = 560, PH = 300;
    s += schatten(PX, PX + PH, GY, prog(t, tp - .1, .6));
    s += placePyr(PX, GY, pop(t, b.start, .45), pyramide(420, PH));
    if (t > tp - .3) {
      s += chalkArrow(PX - 210, GY - PH - 210, PX + PH - 2, GY - 2, prog(t, tp - .3, .7), 6);
      s += bogen(PX + PH, GY, 70, 180, 225, prog(t, tp + .4, .4));
      [[800, 900], [860, 1040]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.2 * pop(t, tp + .3 + i * .15, .3)));
    }
    if (t > ta - .1) s += G(`translate(470 ${720 + idle(t, 2.4, 3)}) scale(${pop(t, ta - .1, .4).toFixed(3)})`, chalkText('!', 0, 0, {size: 120, anchor: 'middle'}));
    return s;
  },
  messen(t, b) {
    const tm = kw('messen', 'misst2'), tmi = kw('messen', 'mitte'), tg = kw('messen', 'gleich'), tf = due(kw('messen', 'fertig'), b, .7);
    const GY = 1150, PX = 400, PH = 360, PW = 480;
    let s = chalkText(T('messen'), X0, TITLE_Y, {size: 64, p: prog(t, tg - .4, .6)});
    s += chalkText(T('ab'), X0, TITLE_Y + 64, {size: 44, disp: false, p: prog(t, tmi - .2, .6)});
    s += boden(GY, 1);
    s += schatten(PX, PX + PH, GY, 1);
    s += placePyr(PX, GY, pop(t, b.start, .4), pyramide(PW, PH));
    // Messung ab dem Mittelpunkt
    s += C(PX, GY, 10 * pop(t, tmi - .1, .3), K.weiss, 0);
    if (t > tm - .2) {
      const p = prog(t, tm - .2, .6);
      s += dpfeil(PX + PW / 2, GY + 34, PX + PH, GY + 34, p);
      s += chalkText(T('schatten'), PX + PW / 2 + (PH - PW / 2) / 2, GY + 90, {size: 34, disp: false, anchor: 'middle', p});
    }
    if (t > tmi - .1) {
      const p = prog(t, tmi - .1, .6);
      s += dpfeil(PX, GY + 34, PX + PW / 2, GY + 34, p);
      s += chalkText(T('halb'), PX + PW / 4, GY + 90, {size: 34, disp: false, anchor: 'middle', p});
    }
    // Höhe kippt auf den Boden: gleich lang!
    if (t > tg - .5) {
      const a = 90 * easeInOut(prog(t, tg, .8));         // 0 = senkrecht, 90 = liegt am Boden
      const ar = a * Math.PI / 180, ex = PX + PH * Math.sin(ar), ey = GY - PH * Math.cos(ar);
      s += strich(PX, GY, ex, ey, prog(t, tg - .5, .4), 8);
      if (a > 2) s += `<path d="M${PX},${GY - PH} A${PH},${PH} 0 0 1 ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="${K.gh}" stroke-width="4" stroke-dasharray="12 10"/>`;
      s += chalkText(T('hoehe'), PX + PH * .71 + 24, GY - PH * .71 - 20, {size: 44, disp: false, p: prog(t, tg - .5, .4)});
    }
    if (t > tf - .1) {
      s += chalkCheck(640, 660, prog(t, tf - .1, .4), 1.4);
      [[600, 760], [880, 980], [800, 640]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.3 * pop(t, tf + i * .1, .3)));
    }
    return s;
  },
  plutarch(t, b) {
    const tpl = kw('plutarch', 'plutarch'), tu = kw('plutarch', 'uhrzeit'), td = due(kw('plutarch', 'dreiecke'), b, 1.3);
    let s = chalkText(T('plutarch'), X0, TITLE_Y, {size: 64, p: prog(t, Math.min(tpl, b.start + .2), .6)});
    s += chalkText(T('formel'), CX, TITLE_Y + 120, {size: 88, anchor: 'middle', p: prog(t, Math.min(td, b.start + .6), .7)});
    // Sonnenwinkel wandert: 50° → 34° → 42° (Dreiecke bleiben ähnlich)
    const k = prog(t, tu - .3, 1.6);
    const e = k < .6 ? lerp(50, 34, easeInOut(k / .6)) : lerp(34, 42, easeInOut((k - .6) / .4));
    const tn = Math.tan(e * Math.PI / 180), GY = 1150;
    const tri = (x, h, p) => { const L = h / tn; return strich(x, GY, x, GY - h, p, 8) + strich(x, GY, x + L, GY, clamp(p * 2 - .4), 8) + strich(x, GY - h, x + L, GY, clamp(p * 2 - 1), 6); };
    const L1 = 330 / tn, L2 = 120 / tn;
    const pd = prog(t, b.start, .8);
    s += schatten(130, 130 + L1, GY, pd) + placePyr(130, GY, 1, G('scale(-1 1)', pyramide(100, 330)));
    s += tri(130, 330, pd);
    s += schatten(720, 720 + L2, GY, pd) + placeStab(720, GY, 120);
    s += tri(720, 120, pd);
    // Beschriftungen
    s += chalkText('H', 178, GY - 110, {size: 56, disp: false, p: pd});
    s += chalkText('S', 130 + L1 / 2, GY + 60, {size: 56, disp: false, anchor: 'middle', p: pd});
    s += chalkText('h', 690, GY - 40, {size: 56, disp: false, anchor: 'end', p: pd});
    s += chalkText('s', 720 + L2 / 2, GY + 60, {size: 56, disp: false, anchor: 'middle', p: pd});
    s += placeSonne(820, 700, .5 * pop(t, b.start + .2, .4), t);
    if (t > tu - .1) s += G(`translate(560 ${710 + idle(t, 2.4, 3)}) scale(${pop(t, tu - .1, .4).toFixed(3)}) rotate(-4)`, chalkText(T('jederzeit'), 0, 0, {size: 64, anchor: 'middle'}));
    if (t > td - .1) s += chalkText(T('dreiecke'), CX, 560, {size: 44, disp: false, anchor: 'middle', p: prog(t, td - .1, .5)});
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const td = kw('funfact', 'damals'), tsp = kw('funfact', 'spitze'), th = due(kw('funfact', 'heute'), b, 1.2);
    const GY = 1180, PX = 500, PW = 520, PH = 440, CUT = .1;
    s += boden(GY, prog(t, b.start, .4), 150, 850);
    // Pyramide; Spitze fliegt beim Stichwort weg
    const fk = easeIn(prog(t, tsp, .9));
    s += placePyr(PX, GY, pop(t, b.start, .45), pyramide(PW, PH, t > tsp ? CUT : 0));
    if (t > tsp && fk < 1) s += G(`translate(${(PX + 260 * fk).toFixed(1)} ${(GY - 420 * fk).toFixed(1)}) rotate(${(40 * fk).toFixed(1)} 0 ${-PH}) `, pyrSpitze(PW, PH, CUT), RIM + ` opacity="${(1 - fk).toFixed(2)}"`);
    if (t > tsp + .4) s += `<path d="M${PX - PW / 2 * CUT},${GY - PH * (1 - CUT)} L${PX},${GY - PH} L${PX + PW / 2 * CUT},${GY - PH * (1 - CUT)}" fill="none" stroke="${K.gh}" stroke-width="5" stroke-dasharray="12 10" opacity="${prog(t, tsp + .4, .4).toFixed(2)}"/>`;
    // damals: volle Höhe (links)
    if (t > td - .2) {
      const p = prog(t, td - .2, .5);
      s += dpfeil(200, GY - PH, 200, GY - 8, p) + strich(200, GY - PH, PX - 10, GY - PH, p, 3);
      s += chalkText(T('damals'), X0, GY - PH - 50, {size: 44, disp: false, p: prog(t, td, .5)});
    }
    // heute: ohne Spitze (rechts)
    if (t > th - .5) {
      const p = prog(t, th - .5, .5), yt = GY - PH * (1 - CUT);
      s += dpfeil(800, yt, 800, GY - 8, p) + strich(PX + 30, yt, 800, yt, p, 3);
      s += chalkText(T('heute'), 920, yt - 46, {size: 44, disp: false, anchor: 'end', p: prog(t, th - .3, .5)});
    }
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'whoosh', .6); add(0.05, 'chalk'); add(.1, 'pop', .6); add(kw('hook', 'pyr') - .1, 'hmm', .5); add(kw('hook', 'klettern') + .3, 'buzz', .5);
  add(B.ort.start, 'chalk'); add(kw('ort', 'pyramide') - .3, 'thud', .7);
  add(B.problem.start, 'chalk'); add(kw('problem', 'messband') - .2, 'zip', .6); add(kw('problem', 'spitze0') + .2, 'boing', .5);
  add(B.stock.start, 'chalk'); add(kw('stock', 'stock') + .1, 'thud', .6); add(kw('stock', 'wartet'), 'plop', .4);
  add(B.schatten.start, 'chalk'); add(kw('schatten', 'sonne') - .2, 'whoosh', .4); add(kw('schatten', 'genau') + .5, 'ding', .7);
  add(B.pyramide.start, 'chalk'); add(kw('pyramide', 'pyr2') - .3, 'whoosh', .5); add(kw('pyramide', 'pyr2') + .3, 'sparkle', .6);
  add(B.messen.start, 'chalk'); add(kw('messen', 'gleich'), 'creak', .5); add(kw('messen', 'fertig') - .1, 'ding', .8);
  add(B.plutarch.start, 'chalk'); add(kw('plutarch', 'uhrzeit') - .1, 'pop', .6); add(kw('plutarch', 'dreiecke') - .1, 'chalk', .7);
  add(B.funfact.start, 'chalk'); add(kw('funfact', 'spitze'), 'whoosh', .6); add(kw('funfact', 'heute') - .4, 'pop', .5);
}
