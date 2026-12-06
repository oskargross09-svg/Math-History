// Folge: Archimedes – „Störe meine Kreise nicht!“ (Legende, um 212 v. Chr.) – Szenen (eine Funktion pro Beat-ID aus episode.json)
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren (Karikaturen): Archimedes alt (graues Haar), römischer Soldat, Feldherr Marcellus, Cicero
const ARCH = {...FIG.archimedes, haarFarbe: K.haarGrau, bartFarbe: K.haarGrau};
const SOLDAT = {kleidung: 'toga', farbe: K.rot, schaerpe: K.braun, haar: 'kurz', haarFarbe: K.haarDunkel};
const MARC = {kleidung: 'toga', farbe: K.rot, schaerpe: K.gelb, haar: 'kurz', haarFarbe: K.haarGrau};
const CICERO = {kleidung: 'toga', farbe: K.creme, schaerpe: K.blau, haar: 'kurz', haarFarbe: K.haarBraun};

// Römerhelm mit Federbusch (Kopf-Koordinaten, über figure(..., {above}))
function helm(gross = false, tilt = 0) {
  const h = gross ? 120 : 84;
  return G(`rotate(${tilt} 200 252)`,
    P(`M150,56 Q200,${56 - h} 250,56 Q200,34 150,56 Z`, K.rot) + LN(`M178,48 L172,${56 - h * .55} M200,42 L200,${56 - h * .8} M222,48 L228,${56 - h * .55}`, 3.5) +
    P('M98,150 Q98,50 200,44 Q302,50 302,150 Q200,112 98,150 Z', K.metall) + LN('M110,128 Q200,96 290,128', 4) +
    P('M100,144 Q86,180 100,214 L126,206 Q116,178 124,150 Z', K.metall, 4) + P('M300,144 Q314,180 300,214 L274,206 Q284,178 276,150 Z', K.metall, 4));
}
// Stock zum Zeichnen im Sand (hängt aus der Hand, rot = Neigung)
const stock = (rot = -30) => G(`rotate(${rot.toFixed(1)})`, R(-7, -10, 14, 350, 7, K.holz, 4));
// Figur spiegeln (schaut dann nach links)
const flip = (x, inner) => G(`translate(${2 * x} 0) scale(-1 1)`, inner);
// Archimedes zeichnet: Stock in der Hand, Spitze ~ x ± 338·s
function archZeichnet(t, x, s, o = {}) {
  const rot = -30 + Math.sin(t * 4.2) * 5;
  const f = place(x, FLOOR + (o.dy || 0), s, figure(ARCH, {...POSE.zeigenSeite, lE: -10 + Math.sin(t * 4.2) * 4, expr: o.expr || 'denken', blink: blinkAt(t, o.seed || 1), tilt: 8 + Math.sin(t * 1.3) * 2, lProp: stock(rot)}), o.ex || '');
  return o.flip ? flip(x, f) : f;
}
// Sandfläche + Kreise (perspektivische Ellipsen)
const ellK = (cx, cy, rx, ry, p, w = 7) => chalkLine(`M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy}`, p, w);
function sandKreise(cx, w, t, t0, k = 1, wisch = 0) {
  if (k <= 0) return '';
  let s = `<g ${RIM}>` + E(cx, FLOOR - 18, w / 2 * k, 40 * k, K.senf, 5) + '</g>';
  const q = w / 360;
  let c = ellK(cx - 40 * q, FLOOR - 20, 92 * q, 22, prog(t, t0, .7)) + ellK(cx + 70 * q, FLOOR - 14, 60 * q, 15, prog(t, t0 + .5, .6)) +
    chalkLine(`M${cx - 132 * q},${FLOOR - 20} L${cx + 52 * q},${FLOOR - 20}`, prog(t, t0 + .9, .4), 6) +
    chalkLine(`M${cx - 132 * q},${FLOOR - 20} L${cx - 40 * q},${FLOOR - 42} L${cx + 52 * q},${FLOOR - 20}`, prog(t, t0 + 1.2, .5), 6);
  if (wisch > 0) c = `<g opacity="${(1 - wisch * .85).toFixed(2)}">${c}</g>` +
    chalkLine(`M${cx - 150 * q},${FLOOR - 30} q30,-18 60,0 t60,0 t60,0 t60,0 t60,0`, wisch, 12);
  return s + c;
}
// Stadtmauer mit Zinnen (Kreide); x2 - x1 Vielfaches von 60
function mauer(x1, x2, top, p, gate = true) {
  let d = `M${x1},${FLOOR} L${x1},${top}`;
  for (let x = x1; x < x2; x += 60) d += ` L${x + 30},${top} L${x + 30},${top + 30} L${x + 60},${top + 30} L${x + 60},${top}`;
  d += ` L${x2},${FLOOR}`;
  let s = chalkLine(d, p, 9);
  let br = '';
  for (let y = top + 110; y < FLOOR - 30; y += 90) br += `M${x1 + 20},${y} L${x2 - 20},${y} `;
  s += chalkLine(br, clamp(p * 1.4 - .4), 5);
  if (gate) { const gx = (x1 + x2) / 2; s += chalkLine(`M${gx - 55},${FLOOR} L${gx - 55},${FLOOR - 130} A55,55 0 0 1 ${gx + 55},${FLOOR - 130} L${gx + 55},${FLOOR}`, clamp(p * 1.4 - .4), 8); }
  return s;
}
// Wellen (Kreide)
function wellen(x1, x2, y, t, p, amp = 10, w = 7) {
  let d = '';
  for (let x = x1; x <= x2; x += 12) d += (x === x1 ? 'M' : 'L') + x + ',' + (y + amp * Math.sin(x / 50 + t * 2.4)).toFixed(1) + ' ';
  return chalkLine(d, p, w);
}
// Römische Galeere (Ursprung = Wasserlinie Mitte, Bug rechts bei 190,-40)
function galeere(s = 1) {
  return G(`scale(${s})`,
    R(-7, -200, 14, 190, 6, K.holz, 4) +
    P('M-84,-190 L84,-190 Q96,-120 80,-60 L-80,-60 Q-96,-120 -84,-190 Z', K.creme) + P('M-90,-150 L90,-150 L92,-122 L-92,-122 Z', K.rot, 4) +
    LN('M-110,6 L-140,52 M-70,10 L-92,56 M-30,12 L-44,58 M10,12 L4,58 M50,10 L52,56 M90,6 L100,52', 6) +
    P('M-196,-46 Q-188,-30 -160,-24 L150,-24 Q180,-30 196,-56 Q206,-20 176,10 Q0,30 -164,10 Q-198,-10 -196,-46 Z', K.holz) +
    LN('M-160,-6 Q0,12 170,-6', 4) + C(150, -10, 8, K.metall, 3.5));
}
// Kran-Klaue
const klaue = () => C(0, -6, 12, K.metall, 4) + P('M-6,0 Q-46,10 -40,48 Q-36,66 -14,64 L-14,52 Q-28,50 -28,40 Q-30,18 -2,12 Z', K.metall, 4) + P('M6,0 Q46,10 40,48 Q36,66 14,64 L14,52 Q28,50 28,40 Q30,18 2,12 Z', K.metall, 4);
// Fallende Steine
const stein = (x, y, r, w = 56, h = 34) => G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)})`, R(-w / 2, -h / 2, w, h, 6, K.gh, 4));
// Staubwolke
const staub = (x, y, k) => k <= 0 || k >= 1 ? '' : `<g opacity="${(1 - k).toFixed(2)}">` + cloud([[x - 40 - 30 * k, y, 22 + 16 * k], [x, y - 14, 28 + 18 * k], [x + 40 + 30 * k, y, 22 + 16 * k]], K.gh, 8) + '</g>';
// Grabsäule mit Zylinder und einbeschriebener Kugel (Säule unten bei y, Mitte cx)
function grabsaeule(cx, y, s = 1) {
  return G(`translate(${cx} ${y}) scale(${s})`,
    R(-80, -64, 160, 64, 6, K.creme) + R(-54, -320, 108, 260, 4, K.creme) + LN('M-30,-300 L-30,-80 M0,-300 L0,-80 M30,-300 L30,-80', 3.5) + R(-70, -336, 140, 22, 6, K.creme) +
    E(0, -336, 70, 16, K.metall, 4) + C(0, -406, 68, K.gelb) + LN('M-36,-430 Q-24,-452 -2,-456', 5) +
    `<path d="M-70,-476 L-70,-336 A70,16 0 0 0 70,-336 L70,-476" fill="${K.wasser}" fill-opacity=".35" ${ST} stroke-width="5"/>` + E(0, -476, 70, 16, K.wasser, 5, 'fill-opacity=".35"'));
}
// Dornbusch
function busch(x, y, s, t = 0) {
  return G(`translate(${x} ${y}) scale(${s})`, cloud([[-70, 0, 40], [-24, -26, 50], [34, -20, 46], [76, 4, 36], [0, 6, 44]], K.gruen) +
    LN('M-80,-20 l-14,-10 M-40,-60 l-6,-16 M20,-58 l8,-16 M70,-26 l14,-10 M-10,-40 l0,-14 M50,-40 l10,-12', 4));
}

const SCENES = {
  hook(t, b) {
    let s = '';
    wrap(T('hook'), 84, true, 856).forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 88, {size: 84, p: t < .05 ? 1 : prog(t, .05 + i * .35, .45)}));
    const tw0 = kw('hook', 'worte');
    s += sandKreise(660, 420, t, -.6, pop(t, -.3, .4));
    s += archZeichnet(t, 230, .95 * pop(t, -.4, .45), {expr: t > tw0 ? 'staunen' : 'denken', seed: 1});
    if (t > tw0 - .1) s += chalkText('?', 840, 860, {size: 150, p: prog(t, tw0 - .1, .3), ex: `transform="rotate(${10 + Math.sin(t * 3) * 4} 840 860)"`});
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .7)});
    const tr = kw('ort', 'roemer');
    s += mauer(64, 424, 860, prog(t, b.start, .9));
    s += wellen(470, 920, 1218, t, prog(t, b.start + .2, .6)) + wellen(470, 920, 1252, t + 1, prog(t, b.start + .35, .6), 8);
    [[610, .55, 0], [820, .5, .25]].forEach(([x, sc, d]) => {
      const k = pop(t, tr - .1 + d, .45);
      if (k > 0) s += G(`translate(${x} ${1205 + idle(t + d * 4, 2.2, 6)}) rotate(${Math.sin(t * 1.8 + d * 5) * 3})`, galeere(sc * k), RIM);
    });
    s += chalkText(T('roemer'), 715, 860, {size: 56, disp: false, anchor: 'middle', p: prog(t, tr + .2, .5)});
    s += chalkArrow(560, 960, 460, 1010, prog(t, tr + .6, .35), 7) + chalkArrow(700, 940, 600, 960, prog(t, tr + .8, .35), 7);
    return s;
  },
  kralle(t, b) {
    let s = chalkText(T('kralle'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .8)});
    const tp = kw('kralle', 'packen'), th = kw('kralle', 'heben');
    s += mauer(64, 304, 880, prog(t, b.start - .3, .5), false);
    s += wellen(330, 920, 1218, t, prog(t, b.start, .5)) + wellen(330, 920, 1252, t + 1, prog(t, b.start + .1, .5), 8);
    const sc = .8, tipX = 720, tipY = 640, restY = 1205 - 40 * sc - 50;
    const down = easeInOut(prog(t, b.start + .1, Math.max(.4, tp - b.start - .1)));
    const lift = easeInOut(prog(t, th - .1, 1.1));
    const clawY = t < tp ? lerp(760, restY, down) : lerp(restY, 830, lift);
    const rot = -26 * lift + (lift > .99 ? Math.sin(t * 3) * 3 : 0);
    // Schiff: hängt nach dem Packen am Bug an der Klaue
    s += G(`translate(${tipX} ${clawY + 50}) rotate(${rot.toFixed(1)}) scale(${sc}) translate(-190 40)`, galeere(1), RIM);
    if (lift > 0) for (let i = 0; i < 6; i++) { const ph = ((t - th) * 1.3 + i / 6) % 1; s += drop(560 + i * 34 - 100 * lift, clawY + 120 + ph * ph * 240 + i * 6, .9); }
    // Kran: Balken von der Mauer, Kette, Klaue
    s += `<g ${RIM}><path d="M300,880 L${tipX},${tipY}" stroke="#111111" stroke-width="34" stroke-linecap="round"/><path d="M300,880 L${tipX},${tipY}" stroke="${K.holz}" stroke-width="22" stroke-linecap="round"/>` +
      `<path d="M${tipX},${tipY} L${tipX},${clawY}" stroke="#111111" stroke-width="11"/><path d="M${tipX},${tipY} L${tipX},${clawY}" stroke="${K.metall}" stroke-width="5" stroke-dasharray="10 6"/>` +
      C(tipX, tipY, 16, K.metall) + G(`translate(${tipX} ${clawY})`, klaue()) + '</g>';
    s += place(140, FLOOR + idle(t, 2, 2), .72 * pop(t, b.start - .2), figure(ARCH, {...(t > th ? POSE.staunen : POSE.zeigen), expr: t > th ? 'lachen' : 'freundlich', blink: blinkAt(t, 2)}));
    return s;
  },
  fall(t, b) {
    const tf = kw('fall', 'faellt'), tb = kw('fall', 'befiehlt');
    let s = chalkText(T('fall'), X0, TITLE_Y, {size: 64, p: prog(t, tf - .2, .5)});
    // Mauer bricht
    s += mauer(64, 364, 860, t < tf ? prog(t, b.start - .2, .5) : 1, true);
    if (t > tf) {
      s += chalkLine('M210,860 L240,930 L196,1000 L236,1080 L206,1140', prog(t, tf, .3), 8);
      const g = prog(t, tf, 1.2);
      [[110, 870, 1, 0], [230, 875, -1, .1], [320, 870, 1, .2], [170, 870, -1, .3]].forEach(([x, y, d, del]) => {
        const k = prog(t, tf + del, 1.0);
        if (k > 0) s += `<g ${RIM}>` + stein(x + d * 70 * k, y + 380 * k * k, d * 200 * k) + '</g>';
      });
      s += staub(214, 1230, g);
    }
    // Marcellus befiehlt
    const zeig = t > tb;
    s += place(680, FLOOR + idle(t, 2, 2), .95 * pop(t, b.start - .1), figure(MARC, {...(zeig ? POSE.zeigen : POSE.stehen), expr: zeig ? 'staunen' : 'freundlich', blink: blinkAt(t, 3), above: helm(true)}));
    s += chalkText(T('marcellus'), 680, 650, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .2, .4)});
    if (zeig) s += G(`translate(${CX} 470) scale(${pop(t, tb + .1, .4)})`, chalkText(T('befehl'), 0, 0, {size: 64, anchor: 'middle'}));
    return s;
  },
  sand(t, b) {
    let s = chalkText(T('sand'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tk = kw('sand', 'kreise');
    s += sandKreise(650, 420, t, b.start + .1, pop(t, b.start - .2, .4));
    s += archZeichnet(t, 230, .95, {expr: 'denken', seed: 4});
    s += chalkText('Hm …', 400, 690, {size: 44, disp: false, anchor: 'middle', p: prog(t, tk, .4)});
    if (t > tk) s += G(`translate(470 ${760 + idle(t, 4, 5)}) scale(${(.7 * pop(t, tk + .1, .4)).toFixed(3)}) rotate(14)`, bulb(1), RIM);
    return s;
  },
  soldat(t, b) {
    const tm = kw('soldat', 'mit'), tb = kw('soldat', 'beweis');
    let s = sandKreise(410, 300, t, -9, 1);
    const sx = lerp(-160, 180, easeOut(prog(t, b.start - .2, .6)));
    const zeig = t > tm - .1;
    s += place(sx, FLOOR + (t < b.start + .4 ? -Math.abs(Math.sin(t * 14)) * 14 : 0), .9, figure(SOLDAT, {...(zeig ? POSE.zeigenSeite : POSE.stehen), expr: 'verwirrt', blink: blinkAt(t, 5), above: helm()}));
    s += archZeichnet(t, 740, .9, {flip: true, expr: 'denken', seed: 6});
    if (zeig) s += G(`translate(${X0} 600) scale(${pop(t, tm, .35)}) rotate(-4)`, chalkText(T('mit'), 0, 0, {size: 64}));
    s += chalkText(T('beweis'), 720, 690, {size: 44, disp: false, anchor: 'middle', p: prog(t, tb - .2, .6)});
    return s;
  },
  sage(t, b) {
    let s = chalkText(T('sage'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const ts = kw('sage', 'stoere');
    s += sandKreise(420, 300, t, -9, 1);
    s += place(180, FLOOR + idle(t, 2, 2), .9, figure(SOLDAT, {...POSE.stehen, expr: t > ts + .3 ? 'staunen' : 'verwirrt', blink: blinkAt(t, 7), above: helm()}));
    const shake = t > ts && t < ts + .6 ? Math.sin(t * 50) * 5 : 0;
    s += flip(720, place(720 + shake, FLOOR, .9, figure(ARCH, {...(t > ts - .2 ? POSE.staunen : POSE.denken), expr: t > ts - .2 ? 'staunen' : 'denken', blink: blinkAt(t, 8), tilt: Math.sin(t * 6) * 3})));
    s += chalkBlock(T('latein'), X0, 440, {size: 56, maxW: 856, p: prog(t, b.start + .3, .7)});
    s += chalkText(T('zitat'), X0, 540, {size: 44, disp: false, p: prog(t, ts, .6)});
    if (t > ts) s += chalkLine('M620,700 l-30,-30 M820,700 l30,-30 M720,672 l0,-40', prog(t, ts, .25), 7);
    return s;
  },
  tod(t, b) {
    const tk = kw('tod', 'kennt'), tt = kw('tod', 'toetet'), tm = kw('tod', 'marc');
    const weg = prog(t, tt, .8);
    let s = sandKreise(420, 300, t, -9, 1, prog(t, tt, .5));
    s += place(180, FLOOR + idle(t, 2, 2), .9, figure(SOLDAT, {...POSE.stehen, expr: t > tm ? 'staunen' : 'verwirrt', blink: blinkAt(t, 9), above: helm()}));
    if (t > tk - .1) {
      s += chalkText('?', 330, 760, {size: 120, p: prog(t, tk - .1, .3), ex: 'transform="rotate(10 330 760)"'});
      s += chalkText(T('wer'), 180, 690, {size: 44, disp: false, anchor: 'middle', p: prog(t, tk + .1, .5)});
    }
    // Archimedes verschwindet still (verblasst), der Stock fällt
    if (weg < 1) s += `<g opacity="${(1 - weg).toFixed(2)}">` + archZeichnet(t < tt ? t : tt, 740, .9, {flip: true, dy: 30 * weg, expr: t < tt ? 'denken' : 'staunen', seed: 10}) + '</g>';
    if (weg > 0) s += G(`translate(430 ${FLOOR - 16}) rotate(${lerp(30, 86, easeIn(prog(t, tt, .5))).toFixed(1)})`, R(-7, -260, 14, 260, 7, K.holz, 4), RIM);
    // Marcellus kommt – entsetzt
    if (t > tm - .2) {
      s += place(750, FLOOR, .95 * pop(t, tm - .2, .4), figure(MARC, {...POSE.staunen, expr: 'staunen', schweiss: true, tilt: Math.sin(t * 9) * 3, above: helm(true, Math.sin(t * 9) * 3)}));
      s += chalkText(T('marcellus'), 750, 650, {size: 44, disp: false, anchor: 'middle', p: prog(t, tm, .4)});
    }
    return s;
  },
  legende(t, b) {
    let s = chalkText(T('legende'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tq = kw('legende', 'quelle'), tb = kw('legende', 'bitte');
    s += chalkText('?', 860, 780, {size: 140, p: prog(t, b.start + .1, .3), ex: `transform="rotate(${12 + Math.sin(t * 3) * 4} 860 780)"`});
    const k = pop(t, tq - .2, .45), un = easeOut(prog(t, tq, .7));
    if (k > 0) s += G(`translate(${CX} ${880 + idle(t, 1.8, 6)}) scale(${(2.3 * k).toFixed(3)}) rotate(-3)`, G(`scale(${(.35 + .65 * un).toFixed(3)} 1)`, schriftrolle(1)), RIM);
    s += chalkText(T('vm'), CX, 1100, {size: 44, disp: false, anchor: 'middle', p: prog(t, tq + .3, .6)});
    s += chalkBlock(T('latein2'), X0, 440, {size: 44, disp: false, maxW: 740, p: prog(t, tq + .5, .9)});
    s += chalkBlock(T('zitat2'), X0, 530, {size: 56, maxW: 856, p: prog(t, tb - .1, .9)});
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tc = kw('funfact', 'cicero'), td = kw('funfact', 'dornen'), tk = kw('funfact', 'kugel');
    const GY = 1212;
    s += chalkLine(`M${X0},${GY + 4} L${X1},${GY + 4}`, prog(t, b.start, .5), 6);
    s += G('', grabsaeule(690, GY, pop(t, b.start + .1, .45)), RIM);
    // Dornen überwuchern die Säule
    [[600, GY - 44, .8, 0], [785, GY - 44, .75, .15], [690, GY - 90, .75, .3], [640, GY - 165, .55, .45], [745, GY - 215, .5, .6]].forEach(([x, y, sc, d]) => {
      const kk = pop(t, td - .1 + d, .4); if (kk > 0) s += G('', busch(x, y, sc * kk), RIM);
    });
    s += place(240, GY + idle(t, 2, 2), .85 * pop(t, tc - .3, .4), figure(CICERO, {...(t > tk ? POSE.zeigen : POSE.stehen), expr: t > td ? 'staunen' : 'freundlich', blink: blinkAt(t, 11)}));
    s += chalkText(T('cicero'), 240, 690, {size: 44, disp: false, anchor: 'middle', p: prog(t, tc, .5)});
    if (t > tk - .4) {
      s += chalkText(T('kugel'), 520, 650, {size: 44, disp: false, anchor: 'middle', p: prog(t, tk - .4, .3)});
      s += chalkArrow(540, 670, 640, 780, prog(t, tk - .2, .25), 6);
      s += chalkText(T('zylinder'), 830, 650, {size: 44, disp: false, anchor: 'middle', p: prog(t, tk, .3)});
      s += chalkArrow(820, 670, 770, 740, prog(t, tk + .2, .25), 6);
    }
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'whoosh', .6); add(0.1, 'chalk'); add(0.3, 'chalk', .6); add(kw('hook', 'worte') - .1, 'pop', .7);
  add(B.ort.start, 'chalk'); add(kw('ort', 'roemer') - .1, 'water', .6); add(kw('ort', 'roemer'), 'pop', .7);
  add(B.kralle.start, 'creak', .8); add(kw('kralle', 'packen'), 'thud', .7); add(kw('kralle', 'heben'), 'creak', .9); add(kw('kralle', 'heben') + .4, 'trickle', .9);
  add(kw('fall', 'faellt'), 'thud', 1); add(kw('fall', 'faellt') + .1, 'chalk', .6); add(kw('fall', 'befiehlt') + .1, 'stamp', .8);
  add(B.sand.start, 'chalk'); add(kw('sand', 'kreise'), 'chalk', .9); add(kw('sand', 'kreise') + .6, 'hmm', .5);
  add(B.soldat.start - .2, 'whoosh', .7); add(kw('soldat', 'mit'), 'stamp', .7); add(kw('soldat', 'beweis') - .2, 'chalk', .6);
  add(B.sage.start, 'chalk'); add(kw('sage', 'stoere'), 'gasp', .7); add(kw('sage', 'stoere') + .1, 'chalk', .7);
  add(kw('tod', 'kennt'), 'hmm', .6); add(kw('tod', 'toetet') + .3, 'thud', .6); add(kw('tod', 'marc') - .2, 'gasp', .8);
  add(B.legende.start, 'chalk'); add(kw('legende', 'quelle') - .2, 'zip', .7); add(kw('legende', 'bitte') - .1, 'chalk', .8);
  add(B.funfact.start, 'chalk'); add(kw('funfact', 'dornen'), 'pop', .6); add(kw('funfact', 'kugel'), 'sparkle', .8);
}
