// Folge: Descartes und die Fliege an der Decke (Legende) – wie die Koordinaten entstanden.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (17. Jh.: dunkler Rock mit weissem Kragen, langes Haar, Schnurr-/Kinnbart)
const DESCARTES = {kleidung: 'anzug', farbe: K.gd, hose: K.braun, krawatte: K.weiss, haar: 'lang', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};
const DESCARTES_JUNG = {...DESCARTES, bart: null};
const CHRISTINA = {kleidung: 'kleid', farbe: K.rot, haar: 'lang', haarFarbe: K.haarBraun};
// kleine goldene Krone auf dem Kopf (Figur-Koordinaten)
const KRONE = P('M146,84 L140,30 L172,56 L200,18 L228,56 L260,30 L254,84 Q200,72 146,84 Z', K.gelb, 5) + C(200, 64, 7, K.rot, 3);

// Figur gespiegelt (schaut nach links), Füsse bei x
const flip = (x, svg) => G(`translate(${2 * x} 0) scale(-1 1)`, svg);
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);

// Fliege (Draufsicht), schaut nach +x. flap = Flügelschlag in Grad
function fliege(s = 1, flap = 0) {
  return G(`scale(${s})`,
    LN('M-6,-8 L-16,-22 M3,-9 L3,-24 M10,-8 L20,-20 M-6,8 L-16,22 M3,9 L3,24 M10,8 L20,20', 3.5) +
    E(-10, -14, 20, 9, '#ffffff', 3.5, `fill-opacity=".8" transform="rotate(${-28 - flap} -2 -4)"`) +
    E(-10, 14, 20, 9, '#ffffff', 3.5, `fill-opacity=".8" transform="rotate(${28 + flap} -2 4)"`) +
    E(-4, 0, 20, 11, K.gd, 4) + C(17, 0, 10, K.gd, 4) + C(20, -6, 5, K.rot, 2.5) + C(20, 6, 5, K.rot, 2.5));
}
// Fliege an Position (x,y), Richtung ang (Grad), fliegend = Flügel schlagen
const flyAt = (x, y, s, ang, t, fliegend) => G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`, fliege(s, fliegend ? Math.sin(t * 70) * 22 : 0), RIM);

// Bett (Vorderansicht) mit Kopf auf dem Kissen. Boden-Mitte bei 0,0
function bett(spec, o = {}) {
  const hs = .62;
  let s = R(-215, -360, 430, 300, 46, K.holz) + R(-180, -330, 360, 40, 14, K.braun, 4);
  s += E(0, -178, 150, 44, K.weiss);
  s += G(`translate(${-200 * hs} ${-150 - 262 * hs}) scale(${hs})`, G(`rotate(${o.tilt || 0} 200 252)`, head({...spec, expr: o.expr, blink: o.blink, schweiss: o.schweiss})));
  s += P('M-228,-150 Q0,-178 228,-150 L238,-50 Q0,-30 -238,-50 Z', K.blau);
  s += LN('M-140,-128 Q-128,-90 -150,-52') + LN('M118,-132 Q130,-92 112,-50');
  s += R(-245, -60, 490, 34, 10, K.holz) + R(-232, -30, 28, 30, 6, K.braun) + R(204, -30, 28, 30, 6, K.braun);
  return s;
}
// schlafende Zzz, die aufsteigen
function zzz(x, y, t, k = 1) {
  let s = '';
  for (let i = 0; i < 3; i++) {
    const ph = (t * .7 + i / 3) % 1;
    s += chalkText('z', x + ph * 70, y - ph * 130, {size: (34 + ph * 34) * k, anchor: 'middle', ex: `opacity="${(Math.min(1, ph * 4) * (1 - ph)).toFixed(2)}"`});
  }
  return s;
}
// Kreide-Uhr: Mitte x,y, Radius r, Stunde h (Dezimal), p = Zeichnen des Kreises
function uhr(x, y, r, h, p) {
  let s = chalkLine(`M${x - r},${y} A${r},${r} 0 1 1 ${x - r},${y + .1}`, p, 8);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, c = Math.sin(a), d = -Math.cos(a);
    s += chalkLine(`M${(x + c * r * .8).toFixed(1)},${(y + d * r * .8).toFixed(1)} L${(x + c * r * .9).toFixed(1)},${(y + d * r * .9).toFixed(1)}`, clamp(p * 2 - 1), 5);
  }
  if (p > .5) {
    const ah = h / 12 * 2 * Math.PI, am = (h % 1) * 2 * Math.PI;
    s += chalkLine(`M${x},${y} L${(x + Math.sin(ah) * r * .5).toFixed(1)},${(y - Math.cos(ah) * r * .5).toFixed(1)}`, 1, 10);
    s += chalkLine(`M${x},${y} L${(x + Math.sin(am) * r * .74).toFixed(1)},${(y - Math.cos(am) * r * .74).toFixed(1)}`, 1, 7);
  }
  return s;
}
// gestrichelte Kreidelinie
const dashed = (x1, y1, x2, y2, p, n = 8) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = i / n, e = (i + .55) / n, q = clamp(p * n - i);
    if (q > 0) s += chalkLine(`M${lerp(x1, x2, a).toFixed(1)},${lerp(y1, y2, a).toFixed(1)} L${lerp(x1, x2, lerp(a, e, q)).toFixed(1)},${lerp(y1, y2, lerp(a, e, q)).toFixed(1)}`, 1, 6);
  }
  return s;
};
// Buch zu, Mitte 0,0
const buch = (s = 1) => G(`scale(${s})`, R(-96, -124, 192, 248, 10, K.creme) + R(-104, -132, 184, 248, 10, K.gruen) + R(-104, -132, 26, 248, 8, K.braun, 4.5) + R(-74, -100, 140, 70, 6, K.creme, 4) + LN('M-58,-76 L50,-76 M-58,-54 L30,-54', 4));

// Decke von unten gesehen (für frage/idee): Rechteck mit Ursprung unten links
const DX0 = 300, DY0 = 1100, DU = 100, DW = 560, DH = 400; // Fliege bei (3 | 2)
const FLX = DX0 + 3 * DU, FLY = DY0 - 2 * DU;
const deckeRect = p => chalkLine(`M${DX0},${DY0} L${DX0 + DW},${DY0} L${DX0 + DW},${DY0 - DH} L${DX0},${DY0 - DH} Z`, p, 7);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 76, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 84, {size: 76, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tf = kw('hook', 'fliege'), td = kw('hook', 'decke'), tm = Math.min(kw('hook', 'mathe'), b.end - 1.0);
    // Decke: Kreidelinie mit Schraffur
    const dp = prog(t, td - .3, .5);
    s += chalkLine('M380,600 L900,600', dp, 8);
    for (let i = 0; i < 9; i++) s += chalkLine(`M${400 + i * 58},600 L${430 + i * 58},570`, clamp(dp * 9 - i), 5);
    // Fliege: fliegt Schleifen und landet beim Wort „Decke“ an der Decke
    const fa = Math.min(tf - .3, b.start + .1);
    if (t > fa) {
      const land = easeInOut(prog(t, td - .2, .6));
      const fx = 640 + Math.sin(t * 3.1) * 170, fy = 880 + Math.sin(t * 4.7) * 110;
      const x = lerp(fx, 720, land), y = lerp(fy, 640, land);
      const ang = land > .99 ? 0 : Math.atan2(Math.cos(t * 4.7) * 110 * 4.7, Math.cos(t * 3.1) * 170 * 3.1) * 180 / Math.PI;
      s += G(`translate(0 0) scale(1)`, flyAt(x, y, 2.2 * pop(t, fa, .35), ang, t, land < .99));
    }
    // Mathematik: Achsenkreuz und Kurve
    if (t > tm - .3) {
      const p = prog(t, tm - .3, .7);
      s += chalkArrow(500, 1150, 880, 1150, p) + chalkArrow(560, 1200, 560, 780, p);
      s += chalkLine('M590,1130 Q700,1120 860,820', prog(t, tm, .6), 8);
      s += stern(860, 760, pop(t, tm + .4, .35));
    }
    s += place(220, FLOOR + idle(t, 2, 2), .55 * pop(t, .05, .4), figure(DESCARTES, {...(t > tm ? POSE.staunen : t > td ? POSE.zeigen : POSE.stehen), expr: t > tm ? 'staunen' : 'freundlich', blink: blinkAt(t, 1)}));
    return s;
  },
  schule(t, b) {
    let s = chalkText(T('ort2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    s += chalkText(T('wer'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, b.start + .4, .6)});
    const tk = kw('schule', 'krank'), tb = kw('schule', 'bett'), te = Math.min(kw('schule', 'elf'), b.end - 1.0);
    const krank = t > tk - .2;
    s += G(`translate(620 ${FLOOR - 30}) scale(${pop(t, b.start, .4).toFixed(3)})`, bett(DESCARTES_JUNG, {expr: t > te ? 'lachen' : krank ? 'verwirrt' : 'freundlich', blink: t > tb && t < te ? true : blinkAt(t, 2), schweiss: krank && t < te}), RIM);
    // krank: Fieber-Wellen über dem Kopf
    if (krank && t < tb + .2) for (let i = 0; i < 3; i++) s += chalkLine(`M${560 + i * 60},${830 + Math.sin(t * 6 + i) * 6} q15,-16 30,0 t30,0`, prog(t, tk - .2 + i * .1, .3), 6);
    if (t > tb) s += zzz(700, 820, t);
    // Uhr: Zeiger drehen sich von 5 bis 11 Uhr
    const h = lerp(5, 11, easeInOut(prog(t, tb, Math.max(.6, te - tb))));
    s += uhr(200, 760, 105, h, prog(t, Math.min(tb - .4, b.start + .6), .5));
    if (t > te - .2) {
      s += chalkText(T('elf'), 200, 940, {size: 56, disp: false, anchor: 'middle', p: prog(t, te - .2, .4)});
      s += stern(310, 660, pop(t, te, .35)) + stern(90, 650, pop(t, te + .15, .35));
    }
    return s;
  },
  fliege(t, b) {
    let s = chalkText(T('sage'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tw_ = kw('fliege', 'wach'), tbo = kw('fliege', 'beobachtet'), tf = kw('fliege', 'fliege'), td = Math.min(kw('fliege', 'decke'), b.end - .8);
    // Decke
    const dp = prog(t, b.start + .1, .5);
    s += chalkLine(`M${X0},610 L900,610`, dp, 8);
    for (let i = 0; i < 14; i++) s += chalkLine(`M${80 + i * 60},610 L${110 + i * 60},580`, clamp(dp * 14 - i), 5);
    if (t > td - .3) s += chalkText(T('decke'), 900, 680, {size: 44, disp: false, anchor: 'end', p: prog(t, td - .3, .4)});
    // Fliege krabbelt an der Decke entlang (Zickzack)
    const fa = Math.min(tf - .4, tbo);
    let fx = 0, fy = 0;
    if (t > fa) {
      const u = prog(t, fa, b.end - fa + .3);
      fx = lerp(300, 720, u); fy = 640 + Math.abs(Math.sin(u * 9)) * 18;
      const ang = Math.atan2(Math.cos(u * 9) * Math.sign(Math.sin(u * 9)) * 18 * 9, 420) * 180 / Math.PI;
      s += flyAt(fx, fy, 2 * pop(t, fa, .35), ang, t, false);
    }
    // Blicklinie vom Kopf zur Fliege
    if (t > tbo && t > fa + .2) s += dashed(500, 960, fx - 10, fy + 30, prog(t, tbo, .6), 9);
    if (t < tw_) s += zzz(620, 930, t);
    s += G(`translate(${CX} ${FLOOR - 30}) scale(${pop(t, b.start, .4).toFixed(3)})`, bett(DESCARTES, {expr: t > tbo ? 'denken' : 'freundlich', blink: t < tw_ - .1}), RIM);
    return s;
  },
  frage(t, b) {
    let s = chalkText(T('ort4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tg = kw('frage', 'genau'), ts = Math.min(kw('frage', 'sitzt'), b.end - .7);
    s += deckeRect(prog(t, b.start, .6));
    s += chalkText(T('decke'), DX0 + DW, DY0 - DH - 20, {size: 44, disp: false, anchor: 'end', p: prog(t, b.start + .3, .4)});
    // Fliege wandert herum und bleibt bei „genau“ stehen
    const stop = easeInOut(prog(t, tg - .4, .6));
    const wx = 560 + Math.sin(t * 2.3) * 170, wy = 900 + Math.sin(t * 3.1 + 1) * 120;
    const x = lerp(wx, FLX, stop), y = lerp(wy, FLY, stop);
    const ang = Math.atan2(Math.cos(t * 3.1 + 1) * 120 * 3.1, Math.cos(t * 2.3) * 170 * 2.3) * 180 / Math.PI;
    s += flyAt(x, y, 2 * pop(t, b.start + .1, .35), lerp(ang, -90, stop), t, false);
    if (t > ts - .3) {
      [[FLX - 120, FLY - 90, 0], [FLX + 110, FLY - 60, .12], [FLX + 20, FLY + 120, .24]].forEach(([qx, qy, d]) =>
        s += G(`translate(${qx} ${qy + idle(t + d * 9, 3, 5)}) scale(${pop(t, ts - .3 + d, .4).toFixed(3)}) rotate(${(Math.sin(t * 2 + d * 20) * 10).toFixed(1)})`, chalkText('?', 0, 30, {size: 88, anchor: 'middle'})));
    }
    s += place(160, FLOOR + idle(t, 2, 2), .42 * pop(t, b.start + .1, .4), figure(DESCARTES, {...POSE.denken, expr: t > ts ? 'verwirrt' : 'denken', blink: blinkAt(t, 3)}));
    return s;
  },
  idee(t, b) {
    let s = chalkText(T('ort5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const ti = kw('idee', 'idee'), ta = kw('idee', 'abstand'), tw_ = kw('idee', 'waende'), tz = kw('idee', 'zahlen'), tad = Math.min(kw('idee', 'adresse'), b.end - .8);
    s += deckeRect(1);
    // zwei Wände dick nachziehen
    const wp = prog(t, Math.min(ta, tw_ - .4), .6);
    s += chalkLine(`M${DX0},${DY0 - DH} L${DX0},${DY0} L${DX0 + DW},${DY0}`, wp, 16);
    if (t > tw_ - .2) {
      s += G(`translate(${DX0 + 40} ${DY0 - DH + 70}) rotate(0)`, chalkText(T('wand'), 0, 0, {size: 44, disp: false, anchor: 'start', p: prog(t, tw_ - .2, .4)}));
      s += chalkText(T('wand2'), DX0 + DW - 20, DY0 + 54, {size: 44, disp: false, anchor: 'end', p: prog(t, tw_, .4)});
    }
    // Abstände als Pfeile
    if (t > tw_) {
      s += chalkArrow(FLX - 36, FLY, DX0 + 8, FLY, prog(t, tw_, .5));
      s += chalkArrow(FLX, FLY + 36, FLX, DY0 - 8, prog(t, tw_ + .3, .5));
    }
    if (t > tz - .2) {
      s += G(`translate(${(DX0 + FLX) / 2} ${FLY - 24}) scale(${pop(t, tz - .2, .4).toFixed(3)})`, chalkText('3', 0, 0, {size: 72, anchor: 'middle'}));
      s += G(`translate(${FLX + 46} ${(FLY + DY0) / 2 + 26}) scale(${pop(t, tz + .1, .4).toFixed(3)})`, chalkText('2', 0, 0, {size: 72, anchor: 'middle'}));
    }
    if (t > tad - .3) {
      s += chalkText(T('adresse'), DX0 + DW / 2, 620, {size: 56, disp: false, anchor: 'middle', p: prog(t, tad - .3, .5)});
      s += stern(DX0 + DW / 2 + 260, 580, pop(t, tad + .2, .35)) + stern(DX0 + DW / 2 - 250, 600, pop(t, tad + .35, .35));
    }
    s += flyAt(FLX, FLY, 2, -90, t, false);
    // Idee-Glühbirne
    if (t > ti - .2) s += G(`translate(160 ${930 + idle(t, 3, 5)}) scale(${(.7 * pop(t, ti - .2, .4)).toFixed(3)})`, bulb(1), RIM);
    s += place(160, FLOOR + idle(t, 2, 2), .42 * pop(t, b.start, .4), figure(DESCARTES, {...(t > ta ? POSE.zeigenSeite : t > ti ? POSE.staunen : POSE.denken), expr: t > ti ? 'lachen' : 'denken', blink: blinkAt(t, 4)}));
    return s;
  },
  koord(t, b) {
    let s = chalkText(T('ort6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tr = kw('koord', 'rechts'), to = kw('koord', 'oben'), tk = Math.min(kw('koord', 'koord'), b.end - .7);
    const ox = 200, oy = 1100, u = 100, px = ox + 3 * u, py = oy - 2 * u;
    // Gitter und Achsen
    const gp = prog(t, b.start, .6);
    for (let i = 1; i <= 5; i++) s += chalkLine(`M${ox + i * u},${oy} L${ox + i * u},${oy - 4 * u}`, gp, 3, K.gh);
    for (let j = 1; j <= 4; j++) s += chalkLine(`M${ox},${oy - j * u} L${ox + 5 * u},${oy - j * u}`, gp, 3, K.gh);
    s += chalkArrow(ox, oy, ox + 5 * u + 40, oy, gp) + chalkArrow(ox, oy, ox, oy - 4 * u - 40, gp);
    for (let i = 1; i <= 4; i++) s += chalkText(String(i), ox + i * u, oy + 44, {size: 34, disp: false, anchor: 'middle', p: prog(t, b.start + .3, .4)});
    for (let j = 1; j <= 3; j++) s += chalkText(String(j), ox - 22, oy - j * u + 12, {size: 34, disp: false, anchor: 'end', p: prog(t, b.start + .3, .4)});
    // 3 nach rechts
    const ra = Math.min(tr - .5, b.start + .5);
    if (t > ra) {
      s += chalkArrow(ox, oy - 16, px, oy - 16, prog(t, ra, .7), 11);
      s += chalkText(T('rechts'), ox + 1.5 * u, oy + 96, {size: 44, disp: false, anchor: 'middle', p: prog(t, ra + .2, .5)});
    }
    // 2 nach oben
    const oa = Math.min(to - .3, ra + 1);
    if (t > oa) {
      s += chalkArrow(px, oy - 16, px, py + 20, prog(t, oa, .6), 11);
      s += chalkText(T('oben'), px + 30, oy - 60, {size: 44, disp: false, anchor: 'start', p: prog(t, oa + .2, .5)});
    }
    // Punkt + Fliege landet
    const pa = oa + .6;
    if (t > pa) {
      s += G(`translate(${px} ${py}) scale(${pop(t, pa, .35).toFixed(3)})`, C(0, 0, 14, K.gelb, 4), RIM);
      const land = easeInOut(prog(t, pa, .6));
      s += flyAt(lerp(px + 260, px, land), lerp(py - 260, py, land), 1.7, lerp(135, -90, land), t, land < .99);
    }
    if (t > tk - .3) {
      s += chalkText(T('punkt'), px + 64, py + 20, {size: 64, anchor: 'start', p: prog(t, tk - .3, .5)});
      s += stern(px + 320, py - 50, pop(t, tk, .35)) + stern(px + 30, py - 110, pop(t, tk + .15, .35));
    }
    s += flip(840, place(840, FLOOR + idle(t, 2, 2), .4 * pop(t, b.start + .1, .4), figure(DESCARTES, {...(t > tk ? POSE.staunen : POSE.zeigen), expr: t > tk ? 'lachen' : 'freundlich', blink: blinkAt(t, 5)})));
    return s;
  },
  buch(t, b) {
    let s = chalkText(T('ort7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const twk = kw('buch', 'werk'), tk = kw('buch', 'kurven'), tg = Math.min(kw('buch', 'gleich'), b.end - .9);
    const ba = Math.min(twk - .2, b.start + .3);
    s += G(`translate(300 ${760 + idle(t, 2.2, 4)}) scale(${(.95 * pop(t, ba, .4)).toFixed(3)}) rotate(-4)`, buch(1), RIM);
    s += chalkText(T('titel1'), 300, 960, {size: 56, disp: false, anchor: 'middle', p: prog(t, ba + .3, .6)});
    // Kurve → Gleichung
    const ka = Math.min(tk - .3, b.end - 2);
    if (t > ka) {
      const p = prog(t, ka, .6);
      s += chalkArrow(560, 980, 890, 980, p) + chalkArrow(725, 1010, 725, 620, p);
      s += chalkLine('M605,660 Q725,1300 845,660', prog(t, ka + .3, .8), 9);
      s += chalkText(T('kurve'), 890, 650, {size: 44, disp: false, anchor: 'end', p: prog(t, ka + .6, .4)});
    }
    if (t > tg - .3) {
      s += G(`translate(725 ${1110}) scale(${pop(t, tg - .3, .4).toFixed(3)})`, chalkText(T('gleichung'), 0, 0, {size: 80, anchor: 'middle'}));
      s += stern(895, 1060, pop(t, tg + .1, .35)) + stern(560, 1070, pop(t, tg + .25, .35));
    }
    s += place(140, FLOOR + idle(t, 2, 2), .4 * pop(t, b.start + .1, .4), figure(DESCARTES, {...(t > tg ? POSE.zeigen : POSE.stehen), expr: t > tg ? 'lachen' : 'freundlich', blink: blinkAt(t, 6)}));
    return s;
  },
  name(t, b) {
    let s = chalkText(T('ort8'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tka = kw('name', 'kartesisch'), tc = kw('name', 'cartesius'), tl = Math.min(kw('name', 'latein'), b.end - .6);
    // Kette: Descartes → Cartesius → kartesische Koordinaten (Ablauf in Textreihenfolge des Satzes umgestellt: oben beginnt der Name)
    s += chalkText(T('n1'), CX, 640, {size: 80, anchor: 'middle', p: prog(t, b.start + .1, .5)});
    const c1 = Math.min(tka - .6, b.start + .7);
    s += chalkArrow(CX, 680, CX, 760, prog(t, c1, .4));
    if (t > c1 + .2) s += chalkText(T('n2'), CX, 840, {size: 80, anchor: 'middle', p: prog(t, c1 + .2, .5)});
    s += chalkArrow(CX, 880, CX, 960, prog(t, c1 + .6, .4));
    if (t > tka - .3) {
      s += chalkText(T('n3'), CX, 1040, {size: 64, anchor: 'middle', p: prog(t, tka - .3, .6)});
      const w = tw(T('n3'), 64, true);
      s += chalkUnderline(CX - w / 2, CX + w / 2, 1066, prog(t, tka + .3, .4));
    }
    if (t > tc - .2) {
      const w2 = tw(T('n2'), 80, true);
      s += chalkLine(`M${CX - w2 / 2 - 20},${840 - 30} a${w2 / 2 + 20},56 0 1 1 0,0.1`, prog(t, tc - .2, .5), 6);
    }
    if (t > tl - .3) s += chalkText(T('latein'), 880, 790, {size: 44, disp: false, anchor: 'end', p: prog(t, tl - .3, .4)});
    if (t > tka) s += stern(CX + tw(T('n3'), 64, true) / 2 + 50, 985, pop(t, tka, .35));
    s += place(140, FLOOR + idle(t, 2, 2), .38 * pop(t, b.start + .1, .4), figure(DESCARTES, {...(t > tl ? POSE.zeigen : POSE.stehen), expr: t > tl ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 7)}));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    s += chalkText(T('ort9'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, b.start + .3, .5)});
    const tch = kw('pointe', 'christina'), tf = kw('pointe', 'fuenf'), tl = Math.min(kw('pointe', 'lang'), b.end - .9);
    // dunkler Morgen: Sterne + Uhr auf 5
    const ua = Math.min(tf - .6, b.start + 1.2);
    s += uhr(CX, 720, 95, lerp(1, 5, easeInOut(prog(t, ua, Math.max(.6, tf - ua)))), prog(t, ua, .5));
    if (t > tf - .2) {
      s += chalkText(T('uhr5'), CX, 880, {size: 56, disp: false, anchor: 'middle', p: prog(t, tf - .2, .4)});
      [[CX - 220, 620, 0], [CX + 210, 640, .15], [CX + 290, 760, .3]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 3), .8 * pop(t, tf + d, .35)));
    }
    if (t > tl - .2) s += zzz(260, 900, t, 1.1);
    // Christina (rechts, mit Krone) und der müde Descartes (links)
    const ca = Math.min(tch - .3, b.start + .5);
    s += flip(780, place(780, FLOOR - 50 + idle(t + 1, 2, 2), .48 * pop(t, ca, .4), figure(CHRISTINA, {...(t > tf ? POSE.zeigen : POSE.stehen), expr: t > tf ? 'lachen' : 'freundlich', blink: blinkAt(t, 8), above: KRONE})));
    s += place(210, FLOOR - 50 + idle(t, 2, 2), .48 * pop(t, b.start + .1, .4), figure(DESCARTES, {...(t > tl ? POSE.stehen : t > tf ? POSE.staunen : POSE.stehen), expr: t > tl ? 'verwirrt' : t > tf ? 'staunen' : 'freundlich', blink: t > tl ? true : blinkAt(t, 9), tilt: t > tl ? 12 : 0}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'fliege') - .3, .1), 'buzz', .5); add(kw('hook', 'decke'), 'plop', .5);
  add(B.schule.start, 'chalk'); add(kw('schule', 'bett'), 'hmm', .4); add(kw('schule', 'elf') - .2, 'ding', .6);
  add(B.fliege.start, 'chalk'); add(Math.min(kw('fliege', 'fliege') - .4, kw('fliege', 'beobachtet')), 'buzz', .4);
  add(B.frage.start, 'chalk'); add(kw('frage', 'sitzt') - .3, 'boing', .5);
  add(B.idee.start, 'chalk'); add(kw('idee', 'idee') - .2, 'sparkle', .6); add(kw('idee', 'adresse') - .3, 'ding', .5);
  add(B.koord.start, 'chalk'); add(Math.min(kw('koord', 'oben') - .3, B.koord.start + 1.5) + .6, 'plop', .6); add(kw('koord', 'koord'), 'chime', .5);
  add(B.buch.start, 'chalk'); add(Math.min(kw('buch', 'werk') - .2, B.buch.start + .3), 'thud', .7); add(kw('buch', 'gleich') - .3, 'pop', .6);
  add(B.name.start, 'chalk'); add(kw('name', 'kartesisch') - .3, 'chalk'); add(kw('name', 'kartesisch'), 'sparkle', .5);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'fuenf') - .2, 'ding', .7); add(kw('pointe', 'lang'), 'gasp', .5);
}
