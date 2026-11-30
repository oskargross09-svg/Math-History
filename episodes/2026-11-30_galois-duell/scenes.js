// Folge: Évariste Galois – die Nacht vor dem Duell – Szenen (eine Funktion pro Beat-ID aus episode.json)
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen: Galois (Paris 1832, jung, blauer Rock), Poisson (Akademie, älter), Liouville (1846)
const GALOIS = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.rot, haar: 'locken', haarFarbe: K.haarDunkel};
const POISSON = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.creme, haar: 'glatze', haarFarbe: K.haarGrau};

// ---------- Requisiten ----------
// Schreibfeder, Spitze bei 0,0
const feder = (s = 1, r = 0) => G(`scale(${s}) rotate(${r})`, P('M0,0 Q22,-70 86,-150 Q60,-62 10,4 Z', K.weiss, 4) + LN('M4,-2 Q40,-70 80,-140', 3.5));
// Kerze, Fuss bei 0,0. h = Restlänge (0..1), f = Flamme (0..1), t für Flackern
function kerze(t, h = 1, f = 1) {
  const H = 40 + 110 * h;
  let s = E(0, 0, 54, 14, K.metall) + R(-22, -H, 44, H, 6, K.creme) + LN(`M0,${-H} L0,${-H - 14}`, 4);
  if (f > 0) {
    const fl = 1 + Math.sin(t * 17) * .08 + Math.sin(t * 29) * .05;
    s += G(`translate(0 ${-H - 14}) scale(${(f * fl).toFixed(3)} ${(f * (2 - fl)).toFixed(3)})`, P('M0,-52 Q22,-18 14,0 Q0,12 -14,0 Q-22,-18 0,-52 Z', K.orange, 4) + P('M0,-30 Q9,-10 6,0 Q0,6 -6,0 Q-9,-10 0,-30 Z', K.gelb, 3));
  }
  return s;
}
// Rauchkringel über (x, y), k 0..1
const rauch = (x, y, k) => k <= 0 || k >= 1 ? '' : `<path d="M${x},${y} q-18,-30 0,-60 t0,-60" fill="none" stroke="${K.gh}" stroke-width="7" stroke-linecap="round" opacity="${(1 - k).toFixed(2)}" transform="translate(0 ${(-k * 60).toFixed(1)})"/>`;
// Pistole (Steinschloss), Griff bei 0,0, Lauf nach rechts
function pistole(s = 1) {
  return G(`scale(${s})`, R(0, -64, 170, 26, 8, K.metall) + P('M-10,-70 L40,-70 L52,-40 L24,30 Q14,46 -8,40 Q-24,34 -14,14 Z', K.holz) + P('M30,-38 Q36,-14 22,-10', 'none', 5) + C(34, -78, 9, K.metall, 4));
}
// Blatt Papier, Mitte 0,0 (w × h), n Zeilen, p 0..1 schreibt die Zeilen
function blatt(w = 200, h = 260, p = 1, n = 6) {
  let s = R(-w / 2, -h / 2, w, h, 6, K.weiss);
  for (let i = 0; i < n; i++) {
    const k = clamp(p * n - i); if (k <= 0) break;
    const y = -h / 2 + 40 + i * ((h - 70) / Math.max(1, n - 1)), x0 = -w / 2 + 24, len = (w - 48) * (i === n - 1 ? .6 : 1);
    s += `<path d="M${x0},${y} q${len / 8},-8 ${len / 4},0 t${len / 4},0 t${len / 4},0 t${len / 4},0" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - k).toFixed(3)}"/>`;
  }
  return s;
}
const placeBlatt = (x, y, s, rot = 0, inner = blatt()) => s <= 0 ? '' : G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`, inner, RIM);
// Mondsichel, Mitte 0,0
const mond = (s = 1) => G(`scale(${s})`, P('M10,-60 A60,60 0 1 0 10,60 A46,46 0 1 1 10,-60 Z', K.gelb));
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3));
// Tisch: Platte oben links (x, y), Breite w, Beine bis FLOOR
const tisch = (x, y, w) => `<g ${RIM}>` + R(x + 20, y + 10, 18, FLOOR - y - 10, 6, K.holz) + R(x + w - 38, y + 10, 18, FLOOR - y - 10, 6, K.holz) + R(x, y, w, 26, 8, K.holz) + '</g>';
// Uhr, Mitte 0,0; a = Zeigerwinkel (Grad)
const uhr = (a, s = 1) => G(`scale(${s})`, C(0, 0, 70, K.creme, 6) + C(0, 0, 58, K.weiss, 3) + LN(`M0,0 L${(34 * Math.sin(a * Math.PI / 1080)).toFixed(1)},${(-34 * Math.cos(a * Math.PI / 1080)).toFixed(1)}`, 8) + LN(`M0,0 L${(50 * Math.sin(a * Math.PI / 180)).toFixed(1)},${(-50 * Math.cos(a * Math.PI / 180)).toFixed(1)}`, 5) + C(0, 0, 7, '#111111', 0) + [0, 90, 180, 270].map(d => LN(`M${48 * Math.sin(d * Math.PI / 180)},${-48 * Math.cos(d * Math.PI / 180)} L${56 * Math.sin(d * Math.PI / 180)},${-56 * Math.cos(d * Math.PI / 180)}`, 4)).join(''));
// Zeitschrift (geschlossen), Mitte 0,0
function journal(s = 1) {
  let r = R(-110, -150, 220, 300, 10, K.pergament) + R(-120, -160, 220, 300, 12, K.gruen);
  r += R(-96, -110, 172, 60, 6, K.creme, 4) + `<text x="-10" y="-68" ${FD} font-size="30" text-anchor="middle" fill="#111111">${esc(T('journal'))}</text>`;
  r += `<text x="-10" y="20" ${FD} font-size="26" text-anchor="middle" fill="#111111">Galois</text>`;
  r += `<text x="-10" y="90" ${FD} font-size="40" text-anchor="middle" fill="#111111">1846</text>` + LN('M-120,-160 L-120,140', 6);
  return G(`scale(${s})`, r);
}
// Galois schreibt am Tisch (Füsse bei x)
function galoisSchreibt(t, x, s, seed, o = {}) {
  const writing = o.writing !== false;
  return place(x, FLOOR + idle(t, 2, 2), s, figure(GALOIS, {...(writing ? POSE.geben : POSE.stehen), lProp: writing ? G(`translate(-6 ${-6 + Math.sin(t * 16) * 6})`, feder(.8, 20)) : '', expr: o.expr || 'denken', blink: blinkAt(t, seed), schweiss: o.schweiss}));
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .3, .4)}));
    const tn = kw('hook', 'nacht'), td = kw('hook', 'duell');
    // Nacht: Mond und Sterne
    if (t > tn - .2) {
      s += G(`translate(150 ${780 + idle(t, 1.4, 5)}) scale(${pop(t, tn - .2, .45)})`, mond(.8), RIM);
      [[260, 720], [80, 880], [300, 830]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 3), pop(t, tn + i * .12, .3)));
    }
    // Tisch, Kerze, Blatt
    s += tisch(400, 1110, 420);
    s += G(`translate(740 1110)`, kerze(t, 1 - prog(t, 0, 8) * .3, pop(t, .15, .4)), RIM);
    s += placeBlatt(560, 1088, .55 * pop(t, .1, .35), -80, blatt(200, 260, prog(t, .4, 3)));
    s += galoisSchreibt(t, 270, .64 * pop(t, 0, .4), 1, {expr: t > td ? 'staunen' : 'denken'});
    // Duell: zwei Pistolen kreuzen sich
    if (t > td - .25) {
      const k = easeOut(prog(t, td - .25, .45));
      s += G(`translate(${lerp(-200, 420, k)} 800) rotate(-4)`, pistole(1), RIM);
      s += G(`translate(${lerp(1300, 880, k)} 800) scale(-1 1) rotate(-4)`, pistole(1), RIM);
      if (k >= 1) s += G(`translate(650 ${700 + idle(t, 3, 5)}) scale(${pop(t, td + .25, .4)})`, chalkText('?!', 0, 0, {size: 88, anchor: 'middle'}));
    }
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('ort'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .7)});
    const tg = kw('ort', 'galois'), tz = kw('ort', 'zwanzig2'), tge = kw('ort', 'genie');
    s += chalkText(T('name'), X0, TITLE_Y + 76, {size: 56, disp: false, p: prog(t, tg - .2, .7)});
    s += chalkText(T('alter'), X0, TITLE_Y + 140, {size: 44, disp: false, color: K.gh, p: prog(t, tz - .1, .5)});
    // Paris: Türme von Notre-Dame in Kreide
    const pk = prog(t, b.start, 1.8);
    s += chalkLine('M560,1250 L560,930 L660,930 L660,1250', clamp(pk * 1.6), 8);
    s += chalkLine('M780,1250 L780,930 L880,930 L880,1250', clamp(pk * 1.6 - .2), 8);
    s += chalkLine('M660,1030 L780,1030 M660,1250 L660,1100 Q720,1040 780,1100 L780,1250', clamp(pk * 1.6 - .4), 7);
    s += chalkLine('M585,1000 L585,960 Q597,945 609,960 L609,1000 M611,1000 L611,960 Q623,945 635,960 L635,1000 M805,1000 L805,960 Q817,945 829,960 L829,1000 M831,1000 L831,960 Q843,945 855,960 L855,1000', clamp(pk * 1.6 - .6), 5);
    s += chalkLine('M720,960 m-34,0 a34,34 0 1,0 68,0 a34,34 0 1,0 -68,0', clamp(pk * 1.6 - .5), 6);
    // Galois
    s += place(260, FLOOR + idle(t, 2, 2), .7 * pop(t, b.start, .45), figure(GALOIS, {...(t > tge - .2 ? POSE.zeigen : POSE.stehen), expr: t > tge - .2 ? 'lachen' : 'freundlich', blink: blinkAt(t, 2)}));
    // Genie: Glühbirne + Symbole
    if (t > tge - .2) {
      s += G(`translate(460 ${770 + idle(t, 3, 5)}) scale(${.9 * pop(t, tge - .2, .4)})`, bulb(1), RIM);
      s += G(`translate(720 ${700 + idle(t, 2.4, 5)}) scale(${pop(t, tge, .4)}) rotate(-5)`, chalkText(T('genie'), 0, 0, {size: 88, anchor: 'middle'}));
    }
    return s;
  },
  akademie(t, b) {
    let s = chalkText(T('akademie'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .7)});
    const tk = kw('akademie', 'keiner'), tv = kw('akademie', 'verloren'), tu = kw('akademie', 'unklar'), tp = Math.min(kw('akademie', 'poisson'), tu - .1);
    // Manuskript 1 fliegt davon
    const fl = easeIn(prog(t, tv - .3, .9));
    if (fl < 1) s += placeBlatt(lerp(470, 120, fl), lerp(700, 470, fl), .8 * pop(t, b.start + .1, .4) * (1 - fl * .6), -6 + fl * 220, blatt(200, 260, 1));
    if (t > tv) {
      s += G(`translate(300 ${600 + idle(t, 3, 5)}) scale(${pop(t, tv, .4)}) rotate(-8)`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
      s += chalkText(T('verloren'), 340, 760, {size: 44, disp: false, p: prog(t, tv, .4)});
    }
    // Manuskript 2 bei Poisson – abgelehnt
    if (t > tp - .3) {
      s += placeBlatt(480, 1010 + idle(t, 1.7, 3), .9 * pop(t, tp - .3, .4), 4, blatt(200, 260, 1));
      if (t > tu + .1) {
        const xk = pop(t, tu + .1, .35), xd = 'M-70,-70 L70,70 M70,-70 L-70,70';
        s += G(`translate(480 1010) scale(${xk.toFixed(3)})`, `<path d="${xd}" stroke="#111111" stroke-width="30" stroke-linecap="round" fill="none"/><path d="${xd}" stroke="${K.rot}" stroke-width="18" stroke-linecap="round" fill="none"/>`);
        s += G(`translate(480 1210) scale(${pop(t, tu + .3, .4)}) rotate(-4)`, chalkText(T('unklar'), 0, 0, {size: 56, anchor: 'middle'}));
      }
    }
    s += chalkText(T('poisson'), 770, 860, {size: 44, disp: false, anchor: 'middle', p: prog(t, tp - .1, .4)});
    s += place(770, FLOOR + idle(t + 1, 2, 2), .6 * pop(t, tp - .4, .4), figure(POISSON, {...(t > tu - .3 ? POSE.denken : POSE.stehen), expr: t > tu - .3 ? 'verwirrt' : 'denken', blink: blinkAt(t, 3)}));
    s += place(200, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(GALOIS, {...(t > tv ? POSE.staunen : POSE.stehen), expr: t > tk ? 'verwirrt' : 'freundlich', blink: blinkAt(t, 4), tilt: t > tu ? -8 : 0}));
    return s;
  },
  duell(t, b) {
    let s = chalkText(T('duell'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tm = kw('duell', 'morgen'), td = kw('duell', 'duellieren'), tw_ = kw('duell', 'warum'), tn = kw('duell', 'niemand');
    // Morgensonne geht auf
    const su = easeOut(prog(t, tm - .3, 1));
    if (su > 0) {
      s += G(`translate(820 ${lerp(760, 640, su)})`, C(0, 0, 56, K.gelb) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4 + t * .5; return `<path d="M${(74 * Math.cos(a)).toFixed(1)},${(74 * Math.sin(a)).toFixed(1)} L${(98 * Math.cos(a)).toFixed(1)},${(98 * Math.sin(a)).toFixed(1)}" stroke="${K.orange}" stroke-width="9" stroke-linecap="round"/>`; }).join(''), RIM + ` opacity="${su.toFixed(2)}"`);
    }
    // Pistolen
    if (t > td - .3) {
      const k = easeOut(prog(t, td - .3, .5));
      s += G(`translate(${lerp(-300, 390, k)} 860) rotate(-4)`, pistole(1), RIM);
      s += G(`translate(${lerp(1400, 900, k)} 860) scale(-1 1) rotate(-4)`, pistole(1), RIM);
    }
    // Warum? – Grund unbekannt
    if (t > tw_ - .1) s += G(`translate(620 ${1110 + idle(t, 3, 6)}) scale(${pop(t, tw_ - .1, .4)}) rotate(${Math.sin(t * 4) * 6})`, chalkText('?', 0, 0, {size: 120, anchor: 'middle'}));
    if (t > tn - .2) s += G(`translate(780 ${1060 + idle(t + 1, 3, 6)}) scale(${pop(t, tn - .2, .4)}) rotate(${10 + Math.sin(t * 4 + 1) * 6})`, chalkText('?', 0, 0, {size: 100, anchor: 'middle'}));
    s += chalkText(T('warum'), X0, TITLE_Y + 76, {size: 44, disp: false, color: K.gh, p: prog(t, tw_, .7)});
    s += place(240, FLOOR + idle(t, 2, 2), .64 * pop(t, b.start, .4), figure(GALOIS, {...(t > tw_ ? POSE.denken : POSE.stehen), expr: t > td ? 'verwirrt' : 'freundlich', schweiss: t > td, blink: blinkAt(t, 5)}));
    return s;
  },
  nacht(t, b) {
    let s = chalkText(T('nacht'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tg = kw('nacht', 'ganze'), tf = kw('nacht', 'freund'), tc = kw('nacht', 'chevalier');
    s += chalkText(T('chevalier'), X0, TITLE_Y + 76, {size: 44, disp: false, p: prog(t, Math.min(tc, tf + .3) - .2, .6)});
    // Mond wandert über den Himmel
    const mk = prog(t, b.start, b.end - b.start);
    s += G(`translate(${lerp(560, 840, mk)} ${620 - Math.sin(mk * Math.PI) * 40})`, mond(.7 * pop(t, b.start + .1, .4)), RIM);
    [[640, 560], [760, 700], [880, 580]].forEach(([x, y], i) => s += stern(x, y, pop(t, tg + i * .15, .3)));
    // Tisch, Kerze brennt herunter, Blätter stapeln sich
    s += tisch(390, 1110, 450);
    s += G(`translate(780 1110)`, kerze(t, 1 - easeInOut(prog(t, b.start, b.end - b.start)) * .7, pop(t, b.start, .4)), RIM);
    const n = Math.floor(8 * prog(t, tg - .2, b.end - tg));
    let st = '';
    for (let i = 0; i < n; i++) st += R(-70 + Math.sin(i * 2.1) * 6, -12 - i * 9, 140, 9, 2, i % 2 ? K.weiss : K.creme, 3);
    if (n) s += G('translate(640 1110)', st, RIM);
    s += placeBlatt(540, 1090, .5, -80, blatt(200, 260, prog(t, b.start + .2, 2.5)));
    // Brief an Chevalier
    if (t > tf - .2) {
      const inner = blatt(240, 300, 1, 5) + `<text x="0" y="-104" ${FT} font-size="30" text-anchor="middle" fill="#111111">${esc(T('lieber'))}</text>`;
      s += placeBlatt(640, 840 + idle(t, 1.6, 4), .75 * pop(t, tf - .2, .4), 6, inner);
    }
    s += galoisSchreibt(t, 260, .64 * pop(t, b.start, .4), 6, {expr: 'denken'});
    return s;
  },
  inhalt(t, b) {
    let s = chalkText(T('inhalt'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const ti = kw('inhalt', 'ideen'), tg = kw('inhalt', 'gleichung'), tw_ = kw('inhalt', 'wurzeln'), tn = kw('inhalt', 'nicht');
    s += chalkText('ax² + bx + c = 0', X0, 470, {size: 72, p: prog(t, tg - .3, .5)});
    if (t > tw_ - .1) {
      s += chalkText(T('g2'), X0, 540, {size: 44, disp: false, p: prog(t, tw_ - .1, .6)});
      s += chalkCheck(780, 430, prog(t, tw_ + .3, .3));
    }
    const t5 = tg + .3, tn5 = Math.min(tn, tw_ + .4);
    s += chalkText('x⁵ − x − 1 = 0', X0, 660, {size: 72, p: prog(t, t5, .5)});
    if (t > tn5 - .1) {
      s += chalkText(T('g5'), X0, 730, {size: 44, disp: false, p: prog(t, tn5 - .1, .5)});
      s += chalkCross(810, 630, 30, prog(t, tn5, .35));
    }
    // grosses Wurzelzeichen wird gezeichnet
    s += chalkLine('M560,1010 L600,990 L650,1130 L720,860 L880,860', prog(t, tw_ - .2, .7), 12);
    if (t > tw_ + .3) s += chalkText('?', 800, 1030, {size: 120, anchor: 'middle', p: prog(t, tw_ + .3, .3)});
    s += place(260, FLOOR + idle(t, 2, 2), .62 * pop(t, b.start, .4), figure(GALOIS, {...(t > tg ? POSE.zeigen : POSE.stehen), expr: t > tn ? 'lachen' : 'freundlich', blink: blinkAt(t, 7)}));
    if (t > ti - .1) s += G(`translate(260 ${850 + idle(t, 3, 5)}) scale(${.75 * pop(t, ti - .1, .4)})`, bulb(1), RIM);
    return s;
  },
  zeit(t, b) {
    let s = chalkText(T('zeit'), X0, TITLE_Y, {size: 64, p: prog(t, kw('zeit', 'kritzelt') - .2, .7)});
    const tm = kw('zeit', 'manuskript'), tk = kw('zeit', 'kritzelt'), tz = kw('zeit', 'zeit');
    s += chalkText(T('franz'), X0, TITLE_Y + 64, {size: 34, disp: false, color: K.gh, p: prog(t, tk + .3, .6)});
    // Manuskriptseite mit Randnotiz
    let pg = blatt(320, 420, 1, 8) + LN('M100,-200 L100,200', 3);
    const nk = prog(t, tk - .1, Math.max(.6, tz - tk + .3));
    for (let i = 0; i < 6; i++) {
      const k = clamp(nk * 6 - i); if (k <= 0) break;
      pg += `<path d="M110,${-150 + i * 34} q6,-8 12,0 t12,0 t12,0 t12,0" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - k).toFixed(3)}"/>`;
    }
    s += placeBlatt(560, 820 + idle(t, 1.5, 3), pop(t, Math.min(tm, b.start + .3) - .2, .45), -3, pg);
    if (t > tk - .1 && t < tz + .4) s += G(`translate(${660 + Math.sin(t * 14) * 8} ${700 + nk * 180})`, feder(1, 6), RIM);
    // Uhr läuft davon
    if (t > tz - .3) {
      s += G(`translate(780 ${1130 + idle(t, 3, 4)}) scale(${pop(t, tz - .3, .4)}) rotate(${Math.sin(t * 20) * 4})`, uhr((t - tz) * 900, 1), RIM);
      s += chalkLine('M680,1060 l-30,-20 M690,1110 l-40,0 M680,1160 l-30,20', prog(t, tz, .3), 7);
    }
    s += place(220, FLOOR + idle(t, 2, 2), .56 * pop(t, b.start, .4), figure(GALOIS, {...(t > tz ? POSE.staunen : POSE.stehen), expr: t > tz ? 'staunen' : 'denken', schweiss: t > tz, blink: blinkAt(t, 8)}));
    return s;
  },
  legende(t, b) {
    let s = chalkText(T('legende'), X0, TITLE_Y, {size: 88, p: prog(t, b.start, .5)});
    const ta = kw('legende', 'alles'), tf = kw('legende', 'falsch'), ts = kw('legende', 'schon');
    // „alles in 1 Nacht“ – durchgestrichen
    s += G(`translate(${CX} 560)`, chalkText(T('einenacht'), 0, 0, {size: 64, anchor: 'middle', p: prog(t, ta - .3, .7)}));
    if (t > ta) s += G(`translate(${CX + tw(T('einenacht'), 64, true) / 2 + 90} ${500 + idle(t, 2, 4)}) scale(${pop(t, ta, .4)})`, mond(.45), RIM);
    if (t > tf - .2) {
      const w = tw(T('einenacht'), 64, true);
      s += chalkLine(`M${CX - w / 2 - 10},545 L${CX + w / 2 + 10},530`, prog(t, tf - .2, .3), 11);
      s += G(`translate(${CX} ${700 + idle(t, 3, 4)}) scale(${pop(t, tf, .4)}) rotate(-5)`, chalkText(T('falsch'), 0, 0, {size: 88, anchor: 'middle'}));
    }
    // Stapel alter Manuskripte
    const n = Math.floor(12 * easeOut(prog(t, ts - .4, 1.2)));
    let st = '';
    for (let i = 0; i < n; i++) st += R(-120 + Math.sin(i * 2.3) * 8, -14 - i * 16, 240, 15, 3, i % 2 ? K.weiss : K.pergament, 3.5);
    if (n) s += G('translate(640 1140)', st, RIM);
    s += chalkText(T('jahre'), 640, 1210, {size: 44, disp: false, anchor: 'middle', p: prog(t, ts - .3, .4)});
    s += place(210, FLOOR + idle(t, 2, 2), .56 * pop(t, b.start, .4), figure(GALOIS, {...(t > ts ? POSE.zeigenSeite : POSE.stehen), expr: t > tf ? 'zwinkern' : 'freundlich', blink: blinkAt(t, 9)}));
    return s;
  },
  tod(t, b) {
    let s = chalkText(T('tod'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tv = kw('tod', 'verwundet'), ts = kw('tod', 'stirbt');
    // Schuss: Pistole mit Rauchwolke
    s += G(`translate(170 ${760 + idle(t, 1.6, 3)}) rotate(-6)`, pistole(1.1 * pop(t, b.start + .1, .4)), RIM);
    if (t > tv - .2) {
      const k = prog(t, tv - .2, 1.4);
      s += `<g opacity="${(1 - k * .7).toFixed(2)}">` + cloud([[400, 690, 26 + 14 * k], [440, 670, 20 + 12 * k], [440, 710, 22 + 10 * k], [480, 690, 18 + 10 * k]], K.gh, 8) + '</g>';
      s += chalkText(T('verwundet'), 300, 870, {size: 56, disp: false, anchor: 'middle', p: prog(t, tv, .5)});
    }
    // Kerze erlischt
    const fo = 1 - prog(t, ts - .1, .4);
    s += G('translate(680 1180) scale(1.4)', kerze(t, .25, pop(t, b.start, .4) * fo), RIM);
    if (t > ts) s += rauch(680, 1040, prog(t, ts + .1, 1.6)) + rauch(694, 1060, prog(t, ts + .5, 1.6));
    s += chalkText(T('stirbt'), X0, TITLE_Y + 80, {size: 56, disp: false, p: prog(t, ts, .6)});
    s += chalkText(T('zwanzig'), X0, TITLE_Y + 146, {size: 44, disp: false, color: K.gh, p: prog(t, ts + .1, .4)});
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tv = Math.min(kw('funfact', 'vierzehn'), b.start + 1.5), tl = kw('funfact', 'liouville'), tt = kw('funfact', 'theorie');
    s += chalkText(T('druck'), X0, TITLE_Y + 80, {size: 56, disp: false, p: prog(t, tl - .2, .7)});
    // Zeitstrahl 1832 → 1846
    s += chalkArrow(110, 560, 900, 560, prog(t, tv - .2, .8));
    s += chalkText('1832', 170, 640, {size: 44, disp: false, anchor: 'middle', p: prog(t, tv - .2, .3)});
    if (t > tv + .4) s += chalkText('1846', 800, 640, {size: 44, disp: false, anchor: 'middle', p: prog(t, tv + .4, .3)});
    if (t > tv + .2) s += G(`translate(490 ${520 + idle(t, 3, 3)}) scale(${pop(t, tv + .2, .4)})`, chalkText('+14', 0, 0, {size: 56, anchor: 'middle'}));
    // Zeitschrift erscheint
    if (t > tl - .2) s += G(`translate(${CX} ${870 + idle(t, 1.7, 4)}) scale(${.75 * pop(t, tl - .2, .45)}) rotate(-4)`, journal(1), RIM);
    // Galois-Theorie
    if (t > tt - .1) {
      s += G(`translate(${CX} ${1150 + idle(t, 2.4, 4)}) scale(${pop(t, tt - .1, .45)}) rotate(-3)`, chalkText(T('theorie'), 0, 0, {size: 88, anchor: 'middle'}));
      [[150, 1000], [830, 990], [780, 780], [200, 760]].forEach(([x, y], i) => s += stern(x, y + idle(t + i, 2, 4), 1.4 * pop(t, tt + i * .1, .3)));
    }
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'whoosh', .6); add(0.05, 'chalk'); add(.1, 'pop', .6); add(kw('hook', 'nacht') - .2, 'sparkle', .5); add(kw('hook', 'duell') - .25, 'whoosh', .7); add(kw('hook', 'duell') + .2, 'thud', .6);
  add(B.ort.start, 'chalk'); add(kw('ort', 'galois') - .2, 'pop', .6); add(kw('ort', 'genie') - .2, 'ding', .7);
  add(B.akademie.start, 'chalk'); add(kw('akademie', 'verloren') - .3, 'whoosh', .6); add(Math.min(kw('akademie', 'poisson'), kw('akademie', 'unklar') - .1) - .3, 'pop', .6); add(kw('akademie', 'unklar') + .1, 'buzz', .6);
  add(B.duell.start, 'chalk'); add(kw('duell', 'duellieren') - .3, 'whoosh', .7); add(kw('duell', 'warum') - .1, 'hmm', .5);
  add(B.nacht.start, 'chalk'); add(kw('nacht', 'ganze') - .1, 'sparkle', .4); add(kw('nacht', 'freund') - .2, 'zip', .5);
  add(B.inhalt.start, 'chalk'); add(kw('inhalt', 'ideen') - .1, 'ding', .6); add(kw('inhalt', 'nicht'), 'buzz', .5);
  add(B.zeit.start, 'chalk'); add(kw('zeit', 'kritzelt') - .1, 'chalk', .7); add(kw('zeit', 'zeit') - .3, 'boing', .5);
  add(B.legende.start, 'chalk'); add(kw('legende', 'falsch'), 'stamp', .7); add(kw('legende', 'schon') - .4, 'plop', .6);
  add(B.tod.start, 'chalk'); add(kw('tod', 'verwundet') - .2, 'thud', .6);
  add(Math.min(kw('funfact', 'vierzehn'), B.funfact.start + 1.5) - .2, 'whoosh', .5); add(kw('funfact', 'liouville') - .2, 'pop', .6); add(kw('funfact', 'theorie') - .1, 'sparkle', .7);
}
