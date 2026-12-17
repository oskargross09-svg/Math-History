// Folge: Euler erblindet – und rechnet weiter (1738 rechtes Auge, ab 1766 linkes, 1771 Operation, fast die Hälfte der Werke nach 1765).
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (18. Jh.)
const EULER = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, haar: 'kurz', haarFarbe: K.haarGrau};
const FRITZ = {kleidung: 'anzug', farbe: K.blau, hose: K.creme, schaerpe: K.orange, haar: 'kurz', haarFarbe: K.haarGrau};
const DIENER = {kleidung: 'anzug', farbe: K.gruen, hose: K.braun, schuerze: K.creme, haar: 'kurz', haarFarbe: K.haarBraun};

// Zusätzliche Gesichter: Euler sieht rechts nichts mehr (rechtes Auge der Figur = links im Bild)
const AUGE_ZU = LN('M158,161 Q168,166 178,161', 5);
const AUGE_AUF = '<circle cx="232" cy="160" r="8" fill="#111111"/><circle cx="235" cy="157" r="2.6" fill="#ffffff"/>';
EXPR.einauge = {augen: AUGE_ZU + AUGE_AUF, brauen: EXPR.freundlich.brauen, mund: EXPR.freundlich.mund};
EXPR.einaugeDenken = {augen: AUGE_ZU + AUGE_AUF, brauen: EXPR.denken.brauen, mund: EXPR.denken.mund};
EXPR.einaugeVerwirrt = {augen: AUGE_ZU + AUGE_AUF, brauen: EXPR.verwirrt.brauen, mund: EXPR.verwirrt.mund};
EXPR.blinzeln = {augen: LN('M156,161 L180,161', 6) + LN('M220,161 L244,161', 6),
  brauen: LN('M154,144 L182,150', 6) + LN('M218,150 L246,144', 6), mund: EXPR.denken.mund};

// ---------- Requisiten ----------
const blatt = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) rotate(${rot}) scale(${s.toFixed(3)})`, R(-34, -44, 68, 88, 4, K.creme, 4) + LN('M-20,-24 L20,-24 M-20,-8 L20,-8 M-20,8 L14,8 M-20,24 L18,24', 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 150, anchor: 'middle'}));
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// Landkarte (Pergament mit Meer, Land, Fluss), Mitte 0,0, ca. 420 × 300
function karte(s) {
  if (s <= 0) return '';
  let r = R(-210, -150, 420, 300, 8, K.pergament);
  r += P('M-196,-136 L196,-136 L196,136 L-196,136 Z', K.wasser, 4);
  r += P('M-196,-136 L60,-136 Q40,-90 70,-60 Q120,-30 90,10 Q60,40 110,80 Q140,110 120,136 L-196,136 Z', K.gruen, 4);
  r += LN('M-150,-100 Q-90,-60 -110,0 Q-130,50 -60,90 Q-10,110 40,136', 5);
  r += C(-40, -40, 9, K.rot, 3.5) + C(20, 60, 9, K.rot, 3.5);
  r += G('translate(150 -86)', C(0, 0, 28, K.creme, 4) + P('M0,-24 L7,0 L0,24 L-7,0 Z', K.rot, 3));
  return G(`scale(${s.toFixed(3)})`, r);
}
// Sprechblase, Mitte x,y
const blase = (x, y, s, w = 330, h = 120) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`,
  P(`M${-w},${-h + 40} Q${-w},${-h} ${-w + 40},${-h} L${w - 40},${-h} Q${w},${-h} ${w},${-h + 40} L${w},${h - 40} Q${w},${h} ${w - 40},${h} L${-w + 210},${h} L${-w + 120},${h + 80} L${-w + 140},${h} L${-w + 40},${h} Q${-w},${h} ${-w},${h - 40} Z`, '#ffffff', 5, 'fill-opacity=".12" stroke="#F4F4F0"'));
// grosses Auge (Kreide-Umriss, Iris blau), Trübung k 0..1, Mitte x,y
function auge(x, y, s, k) {
  if (s <= 0) return '';
  let r = P('M-170,0 Q0,-120 170,0 Q0,120 -170,0 Z', '#ffffff', 5) + C(0, 0, 58, K.blau, 5) + C(0, 0, 26, '#111111', 0) + C(14, -16, 9, '#ffffff', 0);
  if (k > 0) r += `<ellipse cx="0" cy="0" rx="150" ry="74" fill="${K.gh}" opacity="${(k * .85).toFixed(3)}"/>`;
  return G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, r, RIM);
}
// Buch (roter Einband), Mitte 0,0
const buch = (s) => G(`scale(${s.toFixed(3)})`, R(-80, -60, 160, 120, 8, K.rot) + R(-80, -60, 22, 120, 6, K.braun, 4) + R(-30, -30, 90, 40, 4, K.creme, 3.5));
// Schere
const schere = (s, open) => G(`scale(${s.toFixed(3)})`,
  G(`rotate(${-open})`, R(-6, -90, 16, 90, 6, K.metall, 4) + C(-26, 22, 20, K.rot, 5)) +
  G(`rotate(${open})`, R(-10, -90, 16, 90, 6, K.metall, 4) + C(26, 22, 20, K.rot, 5)) + C(0, 0, 6, K.gelb, 3));
// Heissluftballon (Montgolfière), Ballonmitte 0,0
function ballon(s) {
  let r = P('M0,-150 Q130,-150 130,-30 Q130,50 50,110 L-50,110 Q-130,50 -130,-30 Q-130,-150 0,-150 Z', K.blau);
  r += LN('M-120,-60 Q0,-30 120,-60', 5) + LN('M-110,30 Q0,60 110,30', 5);
  r += C(0, -90, 18, K.gelb, 4) + C(-70, -10, 12, K.gelb, 4) + C(70, -10, 12, K.gelb, 4) + C(0, 0, 12, K.gelb, 4);
  r += R(-50, 104, 100, 16, 6, K.rot, 4);
  r += LN('M-44,120 L-30,170 M44,120 L30,170', 4) + R(-36, 166, 72, 40, 6, K.holz);
  return G(`scale(${s.toFixed(3)})`, r);
}
// Euler-Platzierung (Kurzform)
const eu = (x, y, s, pose) => place(x, y, s, figure(EULER, pose));

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 80, true, 850);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 88, {size: 80, p: t < .05 ? 1 : prog(t, .05 + i * .5, .55)}));
    const tb = kw('hook', 'blind'), th = Math.min(kw('hook', 'hunderte'), b.end - .9);
    // Papierstapel wächst
    const n = t < th ? 0 : Math.min(14, Math.floor(prog(t, th, .9) * 14) + 1);
    for (let i = 0; i < n; i++) s += blatt(700 + ((i * 37) % 23 - 11), 1200 - i * 26, 1.2 * pop(t, th + i * .06, .25), (i * 53) % 17 - 8);
    if (t > th + .3) s += frage(840, 760 + idle(t, 3, 5), pop(t, th + .3, .4), 12);
    s += eu(270, FLOOR + idle(t, 2, 2), .58 * pop(t, .05, .4), {...(t > th ? POSE.staunen : POSE.stehen), expr: t > th ? 'staunen' : t > tb ? 'blinzeln' : 'freundlich', blink: t < tb && blinkAt(t, 1)});
    return s;
  },
  auge(t, b) {
    let s = chalkText(T('t2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const te = kw('auge', 'euler'), tba = kw('auge', 'basel'), tr = Math.min(kw('auge', 'rechts'), b.end - .8);
    s += chalkText(T('euler'), X0, 450, {size: 56, disp: false, p: prog(t, te - .1, .5)});
    s += chalkText(T('basel'), X0, 510, {size: 44, disp: false, p: prog(t, tba - .1, .4)});
    const x = 330, sc = .62;
    s += eu(x, FLOOR + idle(t, 2, 2), sc * pop(t, b.start + .05, .4), {...(t > tr ? POSE.denken : POSE.stehen), expr: t > tr ? 'einaugeVerwirrt' : 'freundlich', blink: t < tr && blinkAt(t, 2)});
    if (t > tr - .2) {
      const ex = x - 32 * sc, ey = FLOOR - 400 * sc;
      s += chalkText(T('rechts'), 600, 800, {size: 56, disp: false, anchor: 'middle', p: prog(t, tr - .2, .5)});
      s += chalkArrow(560, 830, ex + 14, ey - 22, prog(t, tr + .1, .4), 7);
      s += frage(780, 700 + idle(t, 3, 4), pop(t, tr + .4, .35), -8);
    }
    return s;
  },
  karten(t, b) {
    let s = chalkText(T('t3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tk = kw('karten', 'karten'), tsb = Math.min(kw('karten', 'selbst'), b.end - .8);
    const ka = Math.max(b.start + .1, tk - .3);
    s += G(`translate(620 760) rotate(${(-4 + idle(t, 1.2, 1.5)).toFixed(2)})`, karte(.95 * pop(t, ka, .4)), RIM);
    // Kreide-Gradnetz über der Karte
    for (let i = 0; i < 4; i++) s += chalkLine(`M${460 + i * 100},610 L${460 + i * 100},910`, prog(t, ka + .3 + i * .1, .35), 4);
    for (let i = 0; i < 3; i++) s += chalkLine(`M430,${680 + i * 80} L810,${680 + i * 80}`, prog(t, ka + .5 + i * .1, .35), 4);
    s += chalkText(T('karte'), 620, 990, {size: 44, disp: false, anchor: 'middle', p: prog(t, ka + .2, .4)});
    s += chalkText(T('selbst'), X0, 450, {size: 44, disp: false, p: prog(t, tsb - .1, .5)});
    s += eu(210, FLOOR + idle(t, 2, 2), .56 * pop(t, b.start + .05, .4), {...(t > tsb ? POSE.zeigenSeite : POSE.denken), expr: t > tsb ? 'einauge' : 'einaugeDenken', schweiss: t > tk && t < tsb, blink: false});
    return s;
  },
  zyklop(t, b) {
    let s = chalkText(T('t4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tf = kw('zyklop', 'fritz'), tz = Math.min(kw('zyklop', 'zyklop'), b.end - .8);
    s += chalkText(T('fritz'), X0, 430, {size: 44, disp: false, p: prog(t, tf - .1, .5)});
    s += place(240, FLOOR + idle(t, 2, 2), .56 * pop(t, b.start + .05, .4), figure(FRITZ, {...(t > tz ? POSE.zeigenSeite : POSE.stehen), expr: t > tz ? 'lachen' : 'freundlich', blink: blinkAt(t, 3)}));
    s += eu(770, FLOOR + idle(t + 1, 2, 2), .5 * pop(t, b.start + .2, .4), {...(t > tz + .2 ? POSE.staunen : POSE.stehen), expr: t > tz + .2 ? 'einaugeVerwirrt' : 'einauge', blink: false});
    if (t > tz - .3) {
      s += blase(560, 640, pop(t, tz - .3, .35), 300, 110);
      s += G(`translate(560 680) scale(${pop(t, tz - .1, .35).toFixed(3)})`, chalkText(T('zyklop'), 0, 0, {size: 110, anchor: 'middle'}));
    }
    return s;
  },
  links(t, b) {
    let s = chalkText(T('t5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tl = kw('links', 'links'), to = kw('links', 'op'), tt = Math.min(kw('links', 'tage'), b.end - .8);
    // Trübung: wächst, verschwindet nach der Operation kurz, kehrt zurück
    let k = prog(t, tl - .2, 1.2);
    if (t > to) k = Math.max(1 - prog(t, to, .4), prog(t, tt, .6));
    s += auge(320, 680, .95 * pop(t, b.start + .05, .4), k);
    s += chalkText(T('j1766'), 320, 860, {size: 56, disp: false, anchor: 'middle', p: prog(t, tl - .2, .5)});
    if (t > to - .2) {
      s += chalkText(T('op'), X0, 1000, {size: 56, disp: false, p: prog(t, to - .2, .5)});
      if (t > to + .2 && t < tt) [[180, 600, 0], [470, 610, .15]].forEach(([x, y, d]) => s += stern(x, y + idle(t + d * 9, 3, 4), pop(t, to + .2 + d, .3)));
    }
    if (t > tt - .1) s += chalkText(T('tage'), X0, 1070, {size: 44, disp: false, p: prog(t, tt - .1, .6)});
    s += eu(770, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .2, .4), {...(t > to && t < tt ? POSE.staunen : POSE.denken), expr: t > tt ? 'blinzeln' : t > to ? 'lachen' : 'einaugeDenken', blink: false});
    return s;
  },
  kreide(t, b) {
    let s = chalkText(T('t6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tr = kw('kreide', 'riesig'), th = Math.min(kw('kreide', 'hier'), b.end - .7);
    const big = T('riesig'), sz = Math.min(190, 190 * 820 / tw(big, 190, true));
    s += chalkText(big, CX, 700, {size: sz, anchor: 'middle', p: prog(t, tr - .3, .9)});
    s += chalkText(T('notiz'), CX, 860, {size: 44, disp: false, anchor: 'middle', p: prog(t, tr + .3, .6)});
    if (t > th) s += chalkUnderline(CX - tw(big, sz, true) / 2, CX + tw(big, sz, true) / 2, 740, prog(t, th, .4));
    const lean = t > tr && t < th ? 6 : 0;
    s += eu(300, FLOOR + idle(t, 2, 2), .54 * pop(t, b.start + .05, .4), {...(t > th ? POSE.zeigen : POSE.denken), expr: t > th ? 'lachen' : 'blinzeln', tilt: lean, blink: false});
    return s;
  },
  diktat(t, b) {
    let s = chalkText(T('t7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tk = kw('diktat', 'kopf'), tso = kw('diktat', 'soehne'), ta = kw('diktat', 'algebra'), tsc = Math.min(kw('diktat', 'schneider'), b.end - .8);
    s += chalkText(T('soehne'), X0, 440, {size: 56, disp: false, p: prog(t, tso - .1, .5)});
    // Euler diktiert: Sprechwellen vor dem Mund
    const ex = 210, sc = .54;
    if (t > tk - .2) for (let i = 0; i < 3; i++) {
      const ph = (t * 1.6 + i / 3) % 1;
      s += chalkLine(`M${ex + 80 + ph * 70},${FLOOR - 330 * sc - 30} q16,30 0,60`, 1, 6).replace('stroke-width', `opacity="${(1 - ph).toFixed(2)}" stroke-width`);
    }
    s += eu(ex, FLOOR + idle(t, 2, 2), sc * pop(t, b.start + .05, .4), {...(t > tk ? POSE.zeigen : POSE.denken), expr: t > tk ? 'freundlich' : 'blinzeln', blink: blinkAt(t, 5)});
    if (t > ta - .2) {
      s += G(`translate(470 590) rotate(${idle(t, 2, 3).toFixed(2)})`, buch(pop(t, ta - .2, .35)), RIM);
      s += chalkText(T('algebra'), 470, 710, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta, .4)});
      s += chalkArrow(560, 640, 690, 760, prog(t, ta + .3, .4), 6);
    }
    s += place(760, FLOOR + idle(t + 1, 2, 2), .48 * pop(t, b.start + .3, .4), figure(DIENER, {...POSE.halten, expr: t > tsc ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 6)}));
    s += G(`translate(760 1160)`, schriftrolle(.42 * pop(t, b.start + .4, .35)), RIM);
    s += chalkText(T('diener'), 760, 960, {size: 44, disp: false, anchor: 'middle', p: prog(t, ta + .2, .4)});
    if (t > tsc - .2) {
      s += G(`translate(870 760) rotate(25)`, schere(1.15 * pop(t, tsc - .2, .35), 12 + Math.sin(t * 10) * 10), RIM);
      s += chalkText(T('schneider'), X1, 520, {size: 44, disp: false, anchor: 'end', p: prog(t, tsc, .5)});
    }
    return s;
  },
  menge(t, b) {
    let s = chalkText(T('t8'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('menge', 'haelfte'), tj = Math.min(kw('menge', 'j1776'), b.end - 1.6);
    // Kreis: linke Hälfte vor 1765, rechte Hälfte (gelb) danach
    const cx = 270, cy = 700, r = 150;
    s += chalkLine(`M${cx},${cy - r} A${r},${r} 0 1 0 ${cx},${cy + r} A${r},${r} 0 1 0 ${cx},${cy - r}`, prog(t, b.start + .05, .6), 8);
    if (t > th - .3) {
      const k = pop(t, th - .3, .4);
      s += G(`translate(${cx + 8} ${cy}) scale(${k.toFixed(3)})`, P(`M0,${-r + 8} A${r - 8},${r - 8} 0 0 1 0,${r - 8} Z`, K.gelb, 5), RIM);
      s += chalkLine(`M${cx},${cy - r} L${cx},${cy + r}`, prog(t, th - .3, .3), 6);
      s += chalkText(T('vor'), cx - 75, cy + 10, {size: 34, disp: false, anchor: 'middle', p: prog(t, th, .4)});
      s += chalkText(T('nach'), cx + 80, cy + 10, {size: 34, disp: false, anchor: 'middle', color: K.schwarz, p: prog(t, th, .4)});
      s += chalkText(T('haelfte'), cx, cy + r + 80, {size: 56, disp: false, anchor: 'middle', p: prog(t, th + .1, .5)});
    }
    // 56 Arbeiten (8 × 7 Blätter)
    if (t > tj - .3) {
      for (let i = 0; i < 56; i++) {
        const c = i % 8, rr = Math.floor(i / 8);
        s += blatt(560 + c * 46, 600 + rr * 58, .55 * pop(t, tj - .3 + i * .025, .25), ((i * 37) % 11) - 5);
      }
      s += chalkText(T('j1776'), 721, 1060, {size: 56, anchor: 'middle', p: prog(t, tj, .6)});
    }
    s += eu(240, FLOOR + idle(t, 2, 2), .42 * pop(t, b.start + .2, .4), {...(t > tj ? POSE.staunen : POSE.stehen), expr: t > tj ? 'lachen' : 'freundlich', blink: blinkAt(t, 7)});
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tb = kw('pointe', 'ballon'), tc = Math.min(kw('pointe', 'cond'), b.end - 2.5);
    s += chalkText(T('datum'), X0, 440, {size: 56, disp: false, p: prog(t, b.start + .2, .6)});
    if (t > tb - .3) {
      const rise = prog(t, tb, 6) * 60;
      s += G(`translate(${(360 + idle(t, 1, 10)).toFixed(1)} ${(700 - rise).toFixed(1)})`, ballon(.8 * pop(t, tb - .3, .45)), RIM);
    }
    if (t > tc - .2) {
      const zl = wrap(T('zitat'), 52, true, 600);
      zl.forEach((l, i) => s += chalkText(l, X0, 960 + i * 64, {size: 52, p: prog(t, tc + i * .6, .7)}));
      s += chalkText(T('cond'), X0, 960 + zl.length * 64, {size: 34, disp: false, color: K.gh, p: prog(t, tc + .5, .5)});
    }
    s += eu(800, FLOOR - 75 + idle(t, 2, 2), .42 * pop(t, b.start + .1, .4), {...(t > tb && t < tc ? POSE.zeigen : POSE.stehen), expr: t > tb && t < tc ? 'lachen' : 'freundlich', blink: blinkAt(t, 8)});
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  const th = Math.min(kw('hook', 'hunderte'), B.hook.end - .9);
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(th, 'plop', .5); add(th + .4, 'plop', .4); add(th + .6, 'hmm', .5);
  const tr = Math.min(kw('auge', 'rechts'), B.auge.end - .8);
  add(B.auge.start, 'chalk'); add(B.auge.start + .1, 'pop', .4); add(tr, 'buzz', .4);
  add(B.karten.start, 'chalk'); add(Math.max(B.karten.start + .1, kw('karten', 'karten') - .3), 'whoosh', .5); add(Math.min(kw('karten', 'selbst'), B.karten.end - .8), 'hmm', .4);
  const tz = Math.min(kw('zyklop', 'zyklop'), B.zyklop.end - .8);
  add(B.zyklop.start, 'chalk'); add(tz - .3, 'pop', .6); add(tz + .2, 'gasp', .4);
  const to = kw('links', 'op'), tt = Math.min(kw('links', 'tage'), B.links.end - .8);
  add(B.links.start, 'chalk'); add(B.links.start + .1, 'pop', .4); add(to + .2, 'sparkle', .5); add(tt, 'buzz', .4);
  add(B.kreide.start, 'chalk'); add(kw('kreide', 'riesig') - .3, 'chalk', .9); add(Math.min(kw('kreide', 'hier'), B.kreide.end - .7), 'ding', .5);
  add(B.diktat.start, 'chalk'); add(kw('diktat', 'algebra') - .2, 'pop', .5); add(Math.min(kw('diktat', 'schneider'), B.diktat.end - .8) - .2, 'zip', .5);
  const tj = Math.min(kw('menge', 'j1776'), B.menge.end - 1.6);
  add(B.menge.start, 'chalk'); add(kw('menge', 'haelfte') - .3, 'ding', .5); add(tj - .3, 'sparkle', .5); add(tj + .3, 'plop', .4);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'ballon') - .3, 'whoosh', .5); add(Math.min(kw('pointe', 'cond'), B.pointe.end - 2.5), 'chalk', .6);
}
