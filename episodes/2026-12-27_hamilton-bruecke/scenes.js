// Folge: William Rowan Hamilton und die Quaternionen (Dublin, 16. Oktober 1843). Jahrelang sucht er eine Multiplikation
// für Zahlen-Tripel; seine Söhne fragen Anfang Oktober 1843 jeden Morgen beim Frühstück „Well, Papa, can you multiply triplets?“ –
// „No, I can only add and subtract them.“ Auf dem Spaziergang mit seiner Frau am Royal Canal kommt die Idee (vier Teile);
// er ritzt i² = j² = k² = ijk = −1 mit einem Messer in einen Stein der Brougham (Broom) Bridge. Die Ritzung ist verwittert;
// heute jedes Jahr am 16. Oktober der Hamilton Walk (seit 1990).
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (19. Jh.), keine Porträts.
const HAMILTON = {kleidung: 'anzug', farbe: K.blau, krawatte: K.weiss, hose: K.gd, haar: 'kurz', haarFarbe: K.haarBraun};
const HELEN = {kleidung: 'kleid', farbe: K.gruen, haar: 'dutt', haarFarbe: K.haarDunkel};
const SOHN1 = {kleidung: 'anzug', farbe: K.senf, hose: K.braun, haar: 'locken', haarFarbe: K.haarBraun};
const SOHN2 = {kleidung: 'anzug', farbe: K.rot, hose: K.gd, haar: 'kurz', haarFarbe: K.haarDunkel};
const WANDERER1 = {kleidung: 'anzug', farbe: K.orange, hose: K.blau, haar: 'kurz', haarFarbe: K.haarGrau, brille: true};
const WANDERER2 = {kleidung: 'kleid', farbe: K.blau, haar: 'lang', haarFarbe: K.haarBraun};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));
const figL = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : G(`translate(${2 * x} 0) scale(-1 1)`, fig(spec, t, x, s, pose, seed, dy));

// Titel, der immer in die Breite passt
function titel(txt, t, a, d = .5) {
  const size = Math.min(64, Math.floor(64 * 850 / tw(txt, 64, true)));
  return chalkText(txt, X0, TITLE_Y, {size, p: prog(t, a, d)});
}
// Text, der in maxW passt
function fitText(txt, x, y, size, maxW, o = {}) {
  const disp = o.disp !== false;
  const sz = Math.min(size, Math.floor(size * maxW / tw(txt, size, disp)));
  return chalkText(txt, x, y, {...o, size: sz});
}
const at = (x, y, s, inner, rot = 0) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`, inner, RIM);
const f1 = v => v.toFixed(1);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
function stern5(r = 22) {
  let d = '';
  for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .45 : r; d += (k ? ' L' : 'M') + f1(rr * Math.cos(a)) + ',' + f1(rr * Math.sin(a)); }
  return P(d + ' Z', K.gelb, 4);
}
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, stern5(20), RIM);

// ---------- Requisiten ----------
// Steinerne Bogenbrücke über den Kanal, Boden-Mitte 0,0 (Breite 760, Höhe ≈ 262).
// carve = 0..1 Ritzung auf dem hellen Stein (rechter Pfeiler), fade = 0..1 verwittert, plaque = Skalierung der Gedenktafel
function bruecke(t, carve = 0, fade = 0, plaque = 0) {
  let s = R(-380, -262, 760, 44, 8, K.gh);
  s += P('M-360,0 L-360,-220 L360,-220 L360,0 L180,0 A180,170 0 0 0 -180,0 Z', K.gh);
  // Fugen
  s += LN('M-360,-150 L-212,-150 M-360,-80 L-196,-80 M212,-150 L360,-150 M196,-80 L360,-80 M-280,-220 L-280,-150 M-240,-150 L-240,-80 M-290,-80 L-290,0 M120,-220 L120,-190 M-120,-220 L-120,-190 M0,-220 L0,-170', 3.5);
  for (const a of [20, 45, 70, 110, 135, 160]) {
    const r = a * Math.PI / 180;
    s += LN(`M${f1(180 * Math.cos(r))},${f1(-170 * Math.sin(r))} L${f1(225 * Math.cos(r))},${f1(-212 * Math.sin(r))}`, 3.5);
  }
  s += LN('M-380,-240 L380,-240', 3.5);
  // heller Stein mit Ritzung
  s += R(205, -205, 130, 90, 6, K.creme, 4.5);
  if (carve > 0) s += G('', chalkText('i²=j²=k²', 270, -168, {size: 28, disp: false, anchor: 'middle', color: K.gd, p: clamp(carve * 2)}) +
    chalkText('=ijk=−1', 270, -132, {size: 28, disp: false, anchor: 'middle', color: K.gd, p: clamp(carve * 2 - 1)}), `opacity="${(1 - fade).toFixed(2)}"`);
  if (plaque > 0) s += G(`translate(270 -160) scale(${plaque.toFixed(3)})`, R(-56, -40, 112, 80, 8, K.senf, 4.5) + LN('M-36,-16 L36,-16 M-36,4 L36,4 M-36,22 L20,22', 4));
  // Wasser
  s += R(-420, -36, 840, 36, 4, K.wasser, 4);
  s += LN(`M${f1(-380 + (t * 30) % 60)},-18 q15,-8 30,0 t30,0 M${f1(-60 + (t * 30) % 60)},-20 q15,-8 30,0 t30,0 M${f1(240 + (t * 30) % 60)},-16 q15,-8 30,0 t30,0`, 3.5);
  return s;
}
// Messer (Klinge nach rechts)
const messer = () => R(-14, -8, 34, 16, 5, K.braun, 4) + P('M20,-8 L78,-5 Q90,0 78,5 L20,8 Z', K.metall, 4);
// Frühstückstisch, Boden-Mitte 0,0 (Breite 460, Höhe 130) mit Tassen und Tellern
function tisch(t, a) {
  let s = R(-200, -110, 22, 110, 5, K.braun) + R(178, -110, 22, 110, 5, K.braun) + R(-230, -136, 460, 30, 8, K.holz);
  const items = [[-130, 'tasse'], [-40, 'teller'], [60, 'teller'], [150, 'tasse']];
  items.forEach(([x, k], i) => {
    const q = pop(t, a + .1 + i * .1, .3);
    if (q <= 0) return;
    if (k === 'tasse') s += G(`translate(${x} -136) scale(${q.toFixed(3)})`, R(-20, -40, 40, 40, 8, K.weiss, 4) + LN('M20,-30 Q36,-26 34,-14 Q32,-6 20,-8', 4.5) + LN(`M-6,-52 q-6,-${f1(8 + Math.sin(t * 4) * 3)} 0,-16 M8,-52 q6,-${f1(8 + Math.cos(t * 4) * 3)} 0,-16`, 3.5));
    else s += G(`translate(${x} -136) scale(${q.toFixed(3)})`, E(0, -6, 40, 10, K.weiss, 4) + E(0, -14, 18, 9, K.senf, 3.5));
  });
  return s;
}
// Sprechblase aus Kreide (Mitte cx,cy), Zipfel nach (tx,ty)
function blase(cx, cy, rx, ry, tx, ty, p) {
  const d = `M${cx - rx},${cy} A${rx},${ry} 0 1 1 ${cx + rx},${cy} A${rx},${ry} 0 0 1 ${cx + 40},${cy + ry - 8} L${tx},${ty} L${cx - 20},${cy + ry - 2} A${rx},${ry} 0 0 1 ${cx - rx},${cy}`;
  return chalkLine(d, p, 8);
}
// Blitz aus Kreide
const blitzLinie = (x, y, p) => chalkLine(`M${x},${y} l-34,70 l40,0 l-38,80`, p, 9);

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .4, .5)}));
    const tf = Math.min(kw('hook', 'formel'), b.end - 1.6), tb = Math.min(kw('hook', 'bruecke'), b.end - .8);
    s += at(492, 1190, .95 * pop(t, .05, .4), bruecke(t, prog(t, tf, 1.2)));
    // Pfeil und Fragezeichen zum geritzten Stein
    if (t > tb) s += chalkArrow(850, 690, 760, 1000, prog(t, tb, .4));
    s += frage(250, 800 + idle(t, 2, 6), pop(t, .35, .3) * .8, -8) + frage(400, 760 + idle(t + 1, 2, 6), pop(t, .5, .3) * .6, 10);
    return s;
  },
  dublin(t, b) {
    let s = titel(T('titel2'), t, b.start, .5);
    const tn = kw('dublin', 'name'), tj = Math.min(kw('dublin', 'jahre'), b.end - 2), tt = Math.min(kw('dublin', 'tripel'), b.end - 1);
    s += chalkText(T('name'), X0, 450, {size: 44, disp: false, p: prog(t, tn - .5, .6)});
    if (t > tt - .2) s += fitText(T('tripel'), X0, 680, 76, 856, {p: prog(t, tt - .2, .8)});
    if (t > tj) {
      s += chalkText(T('jahre'), 520, 960, {size: 56, disp: false, p: prog(t, tj, .5)});
      s += frage(400, 900 + idle(t, 2.4, 6), pop(t, tj + .2, .3) * .55, -12) + frage(470, 820 + idle(t + 2, 2.4, 6), pop(t, tj + .4, .3) * .45, 10);
    }
    s += fig(HAMILTON, t, 230, .55 * pop(t, b.start + .05, .4), {...POSE.denken, expr: 'denken', tilt: idle(t, 1.2, 4)}, 1);
    return s;
  },
  fruehstueck(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const tm = kw('fruehstueck', 'morgen'), ts = kw('fruehstueck', 'soehne'), tp = Math.min(kw('fruehstueck', 'papa'), b.end - 1.5);
    // Sonne (Morgen)
    s += at(830, 470, .8 * pop(t, b.start + .05, .4), C(0, 0, 40, K.gelb) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180 + t * .3; return `<path d="M${f1(54 * Math.cos(r))},${f1(54 * Math.sin(r))} L${f1(74 * Math.cos(r))},${f1(74 * Math.sin(r))}" stroke="${K.orange}" stroke-width="9" stroke-linecap="round"/>`; }).join(''));
    s += fig(SOHN1, t, 170, .44 * pop(t, ts - .2, .4), {...(t > tp ? POSE.zeigen : POSE.stehen), expr: t > tp ? 'lachen' : 'freundlich'}, 2);
    s += figL(SOHN2, t, 810, .42 * pop(t, ts, .4), {...(t > tp + .4 ? POSE.zeigen : POSE.stehen), expr: 'zwinkern'}, 3);
    s += at(490, 1262, .82, tisch(t, Math.min(tm - .2, b.start + .3)));
    if (t > tp) {
      s += blase(492, 720, 400, 120, 250, 960, prog(t, tp, .5));
      const ls = wrap(T('frage'), 48, true, 680);
      ls.forEach((l, i) => s += chalkText(l, 492, 712 + (i - (ls.length - 1) / 2) * 60, {size: 48, anchor: 'middle', p: prog(t, tp + .2 + i * .4, .5)}));
    }
    return s;
  },
  nein(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const tn = kw('nein', 'nein'), ta = Math.min(kw('nein', 'add'), b.end - 1.4), ts = Math.min(kw('nein', 'sub'), b.end - .7);
    const row = (sym, y, a, ok) => t < a ? '' : chalkText(sym, 600, y, {size: 120, anchor: 'middle', p: prog(t, a, .3)}) +
      (ok ? chalkCheck(700, y - 50, prog(t, a + .25, .3), 1.2) : chalkCross(740, y - 40, 36, prog(t, a + .25, .3)));
    s += row(T('mal'), 680, tn - .1, false);
    s += row(T('plus'), 860, ta, true);
    s += row(T('minus'), 1040, ts, true);
    s += fig(HAMILTON, t, 260, .55 * pop(t, b.start + .05, .4), {...(t > tn ? POSE.staunen : POSE.stehen), expr: t > ta ? 'zwinkern' : 'verwirrt', tilt: t > tn ? -6 : 0}, 4);
    return s;
  },
  kanal(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const tf = kw('kanal', 'frau'), tk = kw('kanal', 'kanal');
    // Kanal: Uferweg + Wasser
    s += at(492, 1262, pop(t, b.start + .05, .4), R(-500, -70, 1000, 70, 4, K.wasser, 4) +
      LN(`M${f1(-420 + (t * 40) % 80)},-40 q20,-10 40,0 t40,0 M${f1(-60 + (t * 40) % 80)},-30 q20,-10 40,0 t40,0 M${f1(260 + (t * 40) % 80)},-44 q20,-10 40,0 t40,0`, 4));
    s += at(770, 1192, .42 * pop(t, b.start + .2, .4), bruecke(t));
    if (t > tk) s += chalkText(T('kanal'), X0, 470, {size: 56, disp: false, p: prog(t, tk - .1, .5)}) + chalkUnderline(X0, X0 + tw(T('kanal'), 56, false), 492, prog(t, tk + .3, .4));
    const q = prog(t, b.start, b.end - b.start + 1);
    const step = Math.abs(Math.sin(t * 6)) * -8;
    s += fig(HAMILTON, t, lerp(180, 300, q), .5 * pop(t, b.start + .05, .4), {...POSE.stehen, expr: 'freundlich'}, 5, -70 + step);
    s += fig(HELEN, t, lerp(330, 450, q), .48 * pop(t, tf - .2, .4), {...POSE.stehen, expr: 'freundlich'}, 6, -70 + Math.abs(Math.sin(t * 6 + 1.5)) * -8);
    return s;
  },
  blitz(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const tb = kw('blitz', 'blitz'), td = Math.min(kw('blitz', 'drei'), b.end - 1.8), tv = Math.min(kw('blitz', 'vier'), b.end - 1);
    if (t > tb) s += blitzLinie(160, 720, prog(t, tb, .3)) + blitzLinie(330, 700, prog(t, tb + .1, .3)) + at(250, 860 + idle(t, 3, 4), pop(t, tb, .35), bulb(1));
    if (t > td) s += chalkText(T('drei'), 520, 680, {size: 64, p: prog(t, td, .4)}) + chalkLine(`M505,660 L${f1(535 + tw(T('drei'), 64, true))},646`, prog(t, td + .5, .3), 10);
    if (t > tv) s += chalkText(T('vier'), 520, 840, {size: 64, p: prog(t, tv, .4)}) + chalkCheck(800, 820, prog(t, tv + .3, .3));
    if (t > tv + .15) s += fitText(T('quat'), 500, 1000, 64, 400, {p: prog(t, tv + .15, .45)});
    s += fig(HAMILTON, t, 250, .55 * pop(t, b.start + .05, .4), {...(t > tb ? POSE.staunen : POSE.stehen), expr: t > tb ? 'staunen' : 'freundlich'}, 7);
    return s;
  },
  messer(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const tw0 = kw('messer', 'widerstehen'), tm = Math.min(kw('messer', 'messer'), b.end - 2.4), tst = Math.min(kw('messer', 'stein'), b.end - 1.2);
    const tc = Math.min(Math.max(tm + .2, kw('messer', 'formel')), b.end - 2);
    // Mauer aus Steinquadern (Pfeiler der Brücke), heller Stein in der Mitte
    let wall = '';
    for (let r = 0; r < 5; r++) for (let c = -1; c < 5; c++) {
      const x = c * 200 + (r % 2) * 100 - 40, y = -600 + r * 120;
      wall += R(x, y, 200, 120, 6, K.gh, 4);
    }
    wall = `<clipPath id="wallclip"><rect x="0" y="-600" width="856" height="600"/></clipPath><g clip-path="url(#wallclip)">${wall}</g>` + R(0, -600, 856, 600, 6, 'none', 5);
    s += at(X0, 1262, pop(t, b.start + .05, .4), wall);
    const cp = prog(t, tc, b.end - tc - .3);
    s += R(380, 880, 500, 250, 10, K.creme, 5, RIM);
    if (cp > 0) {
      s += chalkText(T('f1'), 630, 975, {size: 64, anchor: 'middle', color: K.gd, p: clamp(cp * 2)});
      s += chalkText(T('f2'), 630, 1075, {size: 64, anchor: 'middle', color: K.gd, p: clamp(cp * 2 - 1)});
    }
    if (t > tst) s += chalkLine('M372,872 L888,872 L888,1138 L372,1138 Z', prog(t, tst, .5), 8);
    const cutting = t > tc && cp < 1;
    s += fig(HAMILTON, t, 210, .6 * pop(t, b.start + .05, .4), {...POSE.geben, lE: -22 + (cutting ? Math.sin(t * 22) * 10 : 0), lProp: t > tm ? at(0, 0, pop(t, tm, .3), messer()) : '',
      expr: cp >= 1 ? 'lachen' : t > tw0 ? 'zwinkern' : 'freundlich'}, 8);
    if (cp >= 1) s += stern(860, 860, pop(t, b.end - .4, .3));
    return s;
  },
  formel(t, b) {
    let s = '';
    const tf = Math.min(kw('formel', 'f'), b.end - 2.4), tq = Math.min(kw('formel', 'quat'), b.end - 1.4), tg = Math.min(kw('formel', 'geboren'), b.end - .8);
    s += fitText(T('f1'), CX, 640, 120, 856, {anchor: 'middle', p: prog(t, b.start + .05, Math.max(.5, tf - b.start - .2))});
    s += fitText(T('f2'), CX, 800, 120, 856, {anchor: 'middle', p: prog(t, tf, Math.max(.5, tq - tf - .2))});
    s += titel(T('titel8'), t, b.start, .4);
    if (t > tq) s += chalkUnderline(X0, X0 + Math.min(856, tw(T('titel8'), 64, true)), TITLE_Y + 22, prog(t, tq, .4));
    if (t > tg) {
      s += chalkText(T('geboren'), X0, 1080, {size: 88, p: prog(t, tg, .4)});
      s += stern(120, 940, pop(t, tg, .3)) + stern(560, 960, pop(t, tg + .15, .3)) + stern(420, 1180, pop(t, tg + .3, .3)) + stern(900, 520, pop(t, tg + .2, .3));
    }
    s += figL(HAMILTON, t, 760, .5 * pop(t, b.start + .1, .4), {...(t > tg ? POSE.staunen : POSE.zeigen), expr: t > tg ? 'lachen' : 'freundlich'}, 9);
    return s;
  },
  pointe(t, b) {
    let s = titel(T('titel9'), t, b.start, .4);
    const tv = kw('pointe', 'verwittert'), tj = Math.min(kw('pointe', 'jahr'), b.end - 2.6), tw0 = Math.min(kw('pointe', 'wandern'), b.end - 1.6);
    const fade = prog(t, tv, 1), pl = pop(t, tv + 1, .4);
    s += at(390, 1215, .7 * pop(t, b.start + .05, .4), bruecke(t, 1, fade, pl));
    if (t > tv + 1) s += chalkText(T('tafel'), 520, 900, {size: 34, disp: false, p: prog(t, tv + 1.1, .4)}) + chalkArrow(580, 915, 590, 1060, prog(t, tv + 1.2, .4));
    if (t > tj) s += chalkText(T('datum'), X0, 470, {size: 44, disp: false, p: prog(t, tj, .6)});
    if (t > tw0) s += chalkText(T('walk'), X0, 600, {size: 64, p: prog(t, tw0, .5)});
    const q = easeOut(prog(t, tw0 - .3, 1.4));
    s += fig(WANDERER1, t, lerp(960, 740, q), .4 * (t > tw0 - .3 ? 1 : 0), {...POSE.stehen, expr: 'freundlich'}, 10, -47 + Math.abs(Math.sin(t * 6)) * -6 * (1 - q));
    s += figL(WANDERER2, t, lerp(1080, 860, q), .38 * (t > tw0 - .3 ? 1 : 0), {...POSE.stehen, expr: 'lachen'}, 11, -47 + Math.abs(Math.sin(t * 6 + 1)) * -6 * (1 - q));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(Math.min(kw('hook', 'formel'), B.hook.end - 1.6), 'zip', .4); add(Math.min(kw('hook', 'bruecke'), B.hook.end - .8), 'hmm', .45);
  add(B.dublin.start, 'chalk', .5); add(Math.min(kw('dublin', 'jahre'), B.dublin.end - 2), 'hmm', .5); add(Math.min(kw('dublin', 'tripel'), B.dublin.end - 1) - .2, 'chalk', .5);
  add(B.fruehstueck.start + .3, 'plop', .45); add(kw('fruehstueck', 'soehne') - .2, 'pop', .5); add(Math.min(kw('fruehstueck', 'papa'), B.fruehstueck.end - 1.5), 'chalk', .5);
  add(kw('nein', 'nein'), 'buzz', .4); add(Math.min(kw('nein', 'add'), B.nein.end - 1.4) + .25, 'ding', .45); add(Math.min(kw('nein', 'sub'), B.nein.end - .7) + .25, 'ding', .45);
  add(B.kanal.start + .05, 'water', .45); add(kw('kanal', 'frau') - .2, 'pop', .45); add(kw('kanal', 'kanal'), 'chalk', .45);
  add(kw('blitz', 'blitz'), 'sparkle', .55); add(Math.min(kw('blitz', 'drei'), B.blitz.end - 1.8) + .5, 'buzz', .35); add(Math.min(kw('blitz', 'vier'), B.blitz.end - 1) + .3, 'ding', .5);
  add(B.messer.start + .05, 'thud', .4); add(Math.min(kw('messer', 'messer'), B.messer.end - 2.4), 'zip', .45); add(Math.min(Math.max(kw('messer', 'messer') + .2, kw('messer', 'formel')), B.messer.end - 2), 'chalk', .6);
  add(B.formel.start + .05, 'chalk', .6); add(Math.min(kw('formel', 'geboren'), B.formel.end - .8), 'chime', .6);
  add(B.pointe.start + .1, 'pop', .5); add(kw('pointe', 'verwittert') + 1, 'plop', .45); add(Math.min(kw('pointe', 'wandern'), B.pointe.end - 1.6) - .3, 'whoosh', .4);
}
