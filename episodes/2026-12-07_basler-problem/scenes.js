// Folge: Das Basler Problem – Euler und die Bernoullis. Eine Funktion pro Beat-ID aus episode.json.
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (17./18. Jh.)
const EULER = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, haar: 'kurz', haarFarbe: K.haarGrau};
const JAKOB = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarGrau};
const JOHANN = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, krawatte: K.creme, haar: 'locken', haarFarbe: K.haarGrau};
const MENGOLI = {kleidung: 'gewand', farbe: K.rot, guertel: K.creme, haar: 'kurz', haarFarbe: K.haarDunkel};

const ink = (txt, x, y, size = 40) => `<text x="${x}" y="${y}" ${FD} font-size="${size}" text-anchor="middle" fill="#111111">${esc(txt)}</text>`;
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// Pfad in absolute Koordinaten umrechnen (Kreide-Filter braucht absolute Koordinaten)
const tf = (d, x, y, s) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, a, b) => `${(x + a * s).toFixed(1)},${(y + b * s).toFixed(1)}`);
// Pi als Kreidezeichnung (Mitte x,y)
function piSym(x, y, s, p) {
  return chalkLine(tf('M-62,-48 Q-10,-62 64,-52', x, y, s), prog(p, 0, .4), 11) +
    chalkLine(tf('M-26,-54 Q-28,4 -44,52', x, y, s), prog(p, .35, .3), 11) +
    chalkLine(tf('M26,-54 Q20,12 30,46 Q38,58 50,46', x, y, s), prog(p, .6, .4), 11);
}
// Teilsumme 1 + 1/4 + … + 1/n²
function S(n) { let s = 0; for (let k = 1; k <= n; k++) s += 1 / (k * k); return s; }
const fmt = (v, d) => (Math.floor(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d).replace('.', T('sep'));
// Schnecke, Boden-Mitte 0,0, schaut nach rechts
function schnecke(t) {
  return LN('M96,-40 L104,-78 M84,-40 L82,-80', 4) + C(104, -80, 6, '#111111', 0) + C(82, -82, 6, '#111111', 0) +
    P('M-80,0 Q-84,-22 -50,-24 L70,-24 Q76,-50 96,-50 Q116,-48 112,-20 Q108,0 80,0 Z', K.creme) +
    '<circle cx="100" cy="-34" r="4" fill="#111111"/>' + LN('M96,-18 Q102,-14 108,-20', 3.5) +
    C(-6, -66, 54, K.gelb) + LN('M-6,-66 m0,0 a10,10 0 1 1 10,10 a20,20 0 1 1 -20,-20 a32,32 0 1 1 34,34', 4.5);
}
// Notiz/Zettel (Pergament), Mitte 0,0
const zettel = (w, h, inner = '') => R(-w / 2, -h / 2, w, h, 8, K.pergament) + inner;
// Akademie-Gebäude mit Turm in Kreide, Boden-Mitte x,y
function akademie(x, y, p) {
  return chalkLine(`M${x - 170},${y} L${x - 170},${y - 170} L${x + 170},${y - 170} L${x + 170},${y}`, prog(p, 0, .3), 8) +
    chalkLine(`M${x - 60},${y - 170} L${x - 60},${y - 260} L${x + 60},${y - 260} L${x + 60},${y - 170}`, prog(p, .25, .2), 8) +
    chalkLine(`M${x - 50},${y - 260} Q${x - 50},${y - 330} ${x},${y - 340} Q${x + 50},${y - 330} ${x + 50},${y - 260}`, prog(p, .4, .2), 8) +
    chalkLine(`M${x},${y - 340} L${x},${y - 390}`, prog(p, .55, .1), 7) +
    chalkLine(`M${x - 130},${y - 40} L${x - 130},${y - 120} M${x - 70},${y - 40} L${x - 70},${y - 120} M${x + 70},${y - 40} L${x + 70},${y - 120} M${x + 130},${y - 40} L${x + 130},${y - 120}`, prog(p, .65, .2), 6) +
    chalkLine(`M${x - 30},${y} L${x - 30},${y - 80} Q${x},${y - 110} ${x + 30},${y - 80} L${x + 30},${y}`, prog(p, .8, .2), 7);
}
const QCOL = [K.gelb, K.blau, K.rot, K.gruen, K.orange, K.senf, K.wasser, K.creme];

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .35, .45)}));
    const te = kw('hook', 'eins'), tv = kw('hook', 'viertel'), tn = kw('hook', 'neuntel'), ti = kw('hook', 'immer');
    const y0 = TITLE_Y + (lines.length - 1) * 92 + 150;
    s += chalkText(T('reihe'), X0, y0, {size: 64, p: prog(t, te - .2, Math.max(.8, ti - te))});
    // Quadrate mit Fläche 1, 1/4, 1/9, … nebeneinander auf dem Boden
    let x = 100; const base = 1210;
    for (let k = 1; k <= 8; k++) {
      const side = 220 / k;
      const a = k === 1 ? Math.min(te - .1, .2) : k === 2 ? tv - .1 : k === 3 ? tn - .1 : tn + .25 + (k - 4) * .18;
      const sc = pop(t, a, .35);
      if (sc > 0) s += G(`translate(${(x + side / 2).toFixed(1)} ${base}) scale(${sc.toFixed(3)})`, R(-side / 2, -side, side, side, 4, QCOL[k - 1], 4.5), RIM);
      x += side + 14;
    }
    if (t > ti - .1) s += G(`translate(760 ${1010 + idle(t, 2.6, 8)}) scale(${pop(t, ti - .1, .45)}) rotate(${Math.sin(t * 2) * 6})`, chalkText('?', 0, 0, {size: 160, anchor: 'middle'}));
    return s;
  },
  mengoli(t, b) {
    let s = chalkText(T('mengoli'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tn = kw('mengoli', 'name'), tf2 = kw('mengoli', 'frage'), tk = kw('mengoli', 'keiner');
    s += chalkText(T('name_m'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tn - .1, .5)});
    // Tafel mit der Reihe
    const tk0 = pop(t, b.start + .15, .45);
    if (tk0 > 0) {
      const inner = chalkText('1 + 1/4 + 1/9', 0, -12, {size: 32, anchor: 'middle', p: prog(t, b.start + .4, .6)}) +
        chalkText('+ …  = ?', 0, 34, {size: 32, anchor: 'middle', p: prog(t, tf2 - .3, .5)});
      s += G(`translate(660 ${880 + idle(t, 1.4, 3)}) scale(${(1.8 * tk0).toFixed(3)})`, tafel(1, inner), RIM);
    }
    s += place(220, FLOOR + idle(t, 2, 2), .7 * pop(t, b.start, .45), figure(MENGOLI, {...(t > tk ? POSE.staunen : t > tf2 ? POSE.zeigenSeite : POSE.stehen), expr: t > tk ? 'verwirrt' : t > tf2 ? 'denken' : 'freundlich', blink: blinkAt(t, 1)}));
    if (t > tk) {
      [[120, 820, -14], [330, 790, 12], [640, 640, -6]].forEach((q, i) => {
        const k = pop(t, tk + i * .15, .35); if (k <= 0) return;
        s += G(`translate(${q[0]} ${q[1] + idle(t + i, 2.8, 6)}) scale(${k.toFixed(3)}) rotate(${q[2]})`, chalkText('?', 0, 0, {size: 96, anchor: 'middle'}));
      });
      s += chalkText(T('keiner'), 660, 1230, {size: 56, disp: false, anchor: 'middle', p: prog(t, tk, .5)});
    }
    return s;
  },
  bernoulli(t, b) {
    let s = chalkText(T('basel'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tb = kw('bernoulli', 'basel'), ts = kw('bernoulli', 'scheitert'), tj = kw('bernoulli', 'jahr2'), th = kw('bernoulli', 'hilfe');
    s += chalkText(T('name_j'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tb + .2, .5)});
    // Rechenversuch, dann durchgestrichen
    s += chalkText('1 + 1/4 + 1/9 + …', 690, 650, {size: 56, anchor: 'middle', p: prog(t, b.start + .1, .8)});
    s += chalkText(`= 1${T('sep')}6… ?`, 690, 730, {size: 56, anchor: 'middle', p: prog(t, b.start + .9, .5)});
    if (t > ts) s += chalkCross(690, 680, 80, prog(t, ts, .4));
    // Aushang „Bitte um Hilfe“
    const kh = pop(t, Math.min(th - .2, tj + .2), .45);
    if (kh > 0) {
      const inner = ink(T('hilfe'), 0, -20, 44) + LN('M-130,30 L130,30 M-130,62 L90,62', 4);
      s += G(`translate(690 ${960 + idle(t, 1.8, 4)}) rotate(${-4 + Math.sin(t * 2) * 2}) scale(${kh.toFixed(3)})`, zettel(340, 200, inner) + C(0, -92, 10, K.rot, 3.5), RIM);
      s += stern(500, 880, pop(t, th, .35)) + stern(880, 1040, pop(t, th + .15, .35));
    }
    s += place(240, FLOOR + idle(t, 2, 2), .7 * pop(t, b.start, .45), figure(JAKOB, {...(t > th - .2 ? POSE.zeigenSeite : t > ts ? POSE.denken : POSE.stehen), expr: t > th - .2 ? 'freundlich' : t > ts ? 'verwirrt' : 'denken', schweiss: t > ts && t < th - .2, blink: blinkAt(t, 2)}));
    return s;
  },
  langsam(t, b) {
    let s = chalkText(T('langsam'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tl = kw('langsam', 'langsam'), tt = kw('langsam', 'tausend'), tw2 = kw('langsam', 'wert');
    const k = prog(t, b.start + .3, Math.max(.8, tt - b.start - .1));
    const n = Math.max(1, Math.round(Math.pow(1000, k)));
    const sum = S(n);
    s += chalkText(`${T('brueche')}: ${n}`, X0, 620, {size: 56, disp: false, p: prog(t, b.start, .4)});
    s += chalkText(fmt(sum, 4), CX, 800, {size: 120, anchor: 'middle', p: prog(t, b.start + .1, .4)});
    if (t > tw2 - .2) {
      const w = tw(fmt(sum, 4), 120, true), x0 = CX - w / 2, w4 = tw(fmt(sum, 4).slice(0, 4), 120, true);
      s += chalkUnderline(x0 - 6, x0 + w4 + 6, 830, prog(t, tw2 - .2, .4));
    }
    // Zahlenstrahl 1 … 2 mit Markierung
    const xa = 140, xb = 840, yl = 990;
    s += chalkLine(`M${xa},${yl} L${xb},${yl}`, prog(t, b.start + .2, .5), 8);
    s += chalkLine(`M${xa},${yl - 20} L${xa},${yl + 20} M${xb},${yl - 20} L${xb},${yl + 20}`, prog(t, b.start + .5, .3), 8);
    s += chalkText('1', xa, yl + 70, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .5, .3)});
    s += chalkText('2', xb, yl + 70, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .5, .3)});
    const mx = xa + (sum - 1) * (xb - xa);
    s += G(`translate(${mx.toFixed(1)} ${yl - 24}) scale(${pop(t, b.start + .3, .35)})`, P('M-18,-28 L18,-28 L0,4 Z', K.gelb, 4), RIM);
    // Schnecke kriecht
    const sx = 160 + prog(t, b.start, b.end - b.start) * 300 + Math.sin(t * 3) * 3;
    s += G(`translate(${sx.toFixed(1)} 1250) scale(${(.9 * pop(t, Math.min(tl - .2, b.start + .4), .4)).toFixed(3)})`, schnecke(t), RIM);
    return s;
  },
  euler(t, b) {
    let s = chalkText(T('euler_t'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tb = kw('euler', 'basler'), tj = kw('euler', 'johann'), te = kw('euler', 'euler');
    // Platzhalter-Fragezeichen, bis Euler auftaucht
    if (t < te) s += G(`translate(700 ${1100 + idle(t, 2.6, 8)}) scale(${pop(t, b.start + .1, .45)})`, chalkText('?', 0, 0, {size: 200, anchor: 'middle'}));
    const kj = pop(t, tj - .2, .45);
    if (kj > 0) {
      s += place(240, FLOOR + idle(t, 2, 2), .62 * kj, figure(JOHANN, {...(t > te ? POSE.zeigenSeite : POSE.stehen), expr: t > te ? 'lachen' : 'freundlich', blink: blinkAt(t, 3)}));
      s += chalkText(T('name_jo'), 240, 870, {size: 44, disp: false, anchor: 'middle', p: prog(t, tj, .5)});
      s += chalkArrow(390, 1060, 560, 1060, prog(t, tj + .3, .4));
      s += chalkText(T('lehrer'), 475, 1030, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tj + .5, .4)});
    }
    if (t > te - .1) {
      s += place(700, FLOOR + idle(t, 2.3, 2), .62 * pop(t, te - .1, .45), figure(EULER, {...POSE.staunen, expr: 'lachen', blink: blinkAt(t, 4)}));
      s += chalkText(T('name_e'), 700, 870, {size: 44, disp: false, anchor: 'middle', p: prog(t, te, .5)});
      s += stern(560, 760, pop(t, te + .1, .35)) + stern(860, 800, pop(t, te + .25, .35));
    }
    s += chalkText('Basel', 700, 640, {size: 56, disp: false, anchor: 'middle', p: prog(t, tb - .1, .4)});
    s += chalkUnderline(620, 780, 660, prog(t, tb + .2, .3));
    return s;
  },
  stellen(t, b) {
    let s = chalkText(T('stellen'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tt = kw('stellen', 'trick'), ts = kw('stellen', 'sechs'), tz = kw('stellen', 'zahl');
    const w = T('wert'), full = tw(w, 120, true), x0 = 600 - full / 2;
    // Ziffer für Ziffer
    const a = ts - .1, d = Math.max(1.0, b.end - .8 - a);
    const nShown = Math.floor(prog(t, a, d) * w.length + (t > a ? 1 : 0));
    if (nShown > 0) s += chalkText(w.slice(0, Math.min(w.length, nShown)), x0, 800, {size: 120});
    // Stellen 1–6 nummerieren
    for (let i = 2; i < w.length; i++) {
      if (nShown <= i) continue;
      const cx = x0 + tw(w.slice(0, i), 120, true) + tw(w[i], 120, true) / 2;
      s += chalkText(String(i - 1), cx, 880, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, a + (i - 1) / w.length * d, .2)});
    }
    if (t > a + d) s += chalkUnderline(x0 - 10, x0 + full + 10, 900, prog(t, a + d, .3));
    if (t > tt - .2) s += G(`translate(210 ${800 + idle(t, 3, 6)}) scale(${(.9 * pop(t, tt - .2, .4)).toFixed(3)})`, bulb(1), RIM);
    s += place(210, FLOOR + idle(t, 2, 2), .62 * pop(t, b.start, .4), figure(EULER, {...(t > ts ? POSE.zeigenSeite : POSE.denken), expr: t > tt ? 'freundlich' : 'denken', blink: blinkAt(t, 5)}));
    return s;
  },
  pi(t, b) {
    let s = chalkText(T('knaller'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tk = kw('pi', 'knaller'), tp = kw('pi', 'pi'), tq = kw('pi', 'quadrat'), td = kw('pi', 'durch'), tc = kw('pi', 'kreis');
    s += chalkText(T('reihe') + ' =', 600, 620, {size: 56, anchor: 'middle', p: prog(t, b.start + .1, .7)});
    if (t > tp - .2) s += piSym(570, 790, 1.25, prog(t, tp - .2, .5));
    s += chalkText('2', 680, 740, {size: 72, anchor: 'middle', p: prog(t, tq - .2, .3)});
    s += chalkLine('M460,860 L740,860', prog(t, td - .4, .3), 10);
    s += chalkText('6', 600, 990, {size: 120, anchor: 'middle', p: prog(t, td - .2, .3)});
    if (t > td + .2) s += stern(760, 720, pop(t, td + .2, .35)) + stern(440, 960, pop(t, td + .35, .35)) + stern(780, 960, pop(t, td + .5, .35));
    // Kreis – und durchgestrichen
    if (t > tc - .6) {
      s += chalkLine('M880,1130 A62,62 0 1 0 879.9,1130', prog(t, tc - .6, .5), 9);
      s += chalkCross(818, 1130, 72, prog(t, tc, .4));
      s += chalkText(T('ohne'), 700, 1245, {size: 44, disp: false, anchor: 'middle', p: prog(t, tc + .1, .4)});
    }
    s += place(200, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(EULER, {...(t > tp ? POSE.staunen : POSE.zeigen), expr: t > tc ? 'zwinkern' : t > tp ? 'lachen' : 'staunen', blink: blinkAt(t, 6)}));
    return s;
  },
  ruhm(t, b) {
    let s = chalkText(T('datum'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const to = kw('ruhm', 'ort'), ta = kw('ruhm', 'alter'), tb = kw('ruhm', 'beruehmt');
    s += chalkText(T('ort'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, to - .1, .5)});
    s += akademie(660, 1160, prog(t, b.start + .1, 1.8));
    s += chalkText(T('alter'), 260, 820, {size: 56, disp: false, anchor: 'middle', p: prog(t, ta - .2, .4)});
    const famous = t > tb - .1;
    if (famous) {
      s += G(`translate(660 ${700 + idle(t, 2.4, 5)}) scale(${pop(t, tb - .1, .45)}) rotate(-4)`, chalkText(T('beruehmt'), 0, 0, {size: 88, anchor: 'middle'}));
      s += stern(470, 640, pop(t, tb, .35)) + stern(860, 760, pop(t, tb + .1, .35)) + stern(420, 900, pop(t, tb + .2, .35)) + stern(880, 1000, pop(t, tb + .3, .35));
    }
    s += place(260, FLOOR + idle(t, 2, 2), .66 * pop(t, b.start, .45), figure(famous ? {...EULER, kopf: 'lorbeer'} : EULER, {...(famous ? POSE.staunen : t > to ? POSE.zeigenSeite : POSE.stehen), expr: famous ? 'lachen' : 'freundlich', blink: blinkAt(t, 7)}));
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tj = kw('pointe', 'johann2'), tw3 = kw('pointe', 'wunsch'), tb = kw('pointe', 'bruder'), te = kw('pointe', 'erfuellt');
    // Brief
    const kb = pop(t, Math.min(tj, b.start + .3), .45);
    if (kb > 0) {
      const lines = wrap(T('brief'), 40, true, 380);
      let inner = '';
      lines.forEach((l, i) => inner += ink(l, 0, -40 + i * 52 - (lines.length - 2) * 26, 40));
      s += G(`translate(630 ${720 + idle(t, 1.6, 4)}) rotate(${-3 + Math.sin(t * 1.5) * 1.5}) scale(${kb.toFixed(3)})`, zettel(440, 240, inner), RIM);
    }
    // Flamme = brennender Wunsch
    if (t > tw3 - .2) {
      const f = pop(t, tw3 - .2, .4), fl = 1 + Math.sin(t * 14) * .06;
      s += G(`translate(830 ${600}) scale(${(f * .9).toFixed(3)} ${(f * .9 * fl).toFixed(3)})`, P('M0,40 Q-34,36 -30,0 Q-26,-30 0,-62 Q26,-30 30,0 Q34,36 0,40 Z', K.orange) + P('M0,30 Q-16,26 -14,6 Q-10,-14 0,-30 Q10,-14 14,6 Q16,26 0,30 Z', K.gelb, 3.5), RIM);
    }
    // Bilderrahmen mit Jakob
    const kf = pop(t, tb - .2, .45);
    if (kf > 0) {
      s += G(`translate(600 ${1030}) scale(${kf.toFixed(3)})`, R(-90, -110, 180, 210, 8, K.holz) + R(-74, -94, 148, 178, 4, K.tafelgruen, 4) + place(0, 82, .29, figure(JAKOB, {...POSE.stehen, expr: 'lachen', blink: false})).replace(RIM, ''), RIM);
    }
    if (t > te - .1) {
      s += chalkCheck(740, 1040, prog(t, te - .1, .35), 1.3);
      s += stern(430, 960, pop(t, te + .1, .35)) + stern(840, 900, pop(t, te + .2, .35));
    }
    s += place(230, FLOOR - 50 + idle(t, 2, 2), .6 * pop(t, b.start, .4), figure(JOHANN, {...(t > te ? POSE.staunen : POSE.zeigenSeite), expr: t > te ? 'lachen' : 'freundlich', blink: blinkAt(t, 8)}));
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'viertel') - .1, 'plop', .5); add(kw('hook', 'neuntel') - .1, 'plop', .5); add(kw('hook', 'immer') - .1, 'hmm', .6);
  add(B.mengoli.start, 'chalk'); add(B.mengoli.start + .15, 'pop', .5); add(kw('mengoli', 'keiner'), 'boing', .5);
  add(B.bernoulli.start, 'chalk'); add(kw('bernoulli', 'scheitert'), 'buzz', .5); add(kw('bernoulli', 'hilfe') - .2, 'stamp', .7);
  add(B.langsam.start, 'chalk'); add(B.langsam.start + .3, 'trickle', .4); add(kw('langsam', 'wert') - .2, 'ding', .6);
  add(B.euler.start, 'chalk'); add(kw('euler', 'johann') - .2, 'pop', .6); add(kw('euler', 'euler') - .1, 'sparkle', .8);
  add(B.stellen.start, 'chalk'); add(kw('stellen', 'trick') - .2, 'ding', .7); add(kw('stellen', 'sechs'), 'chalk', .7);
  add(B.pi.start, 'chalk'); add(kw('pi', 'pi') - .2, 'chalk', .7); add(kw('pi', 'durch') + .2, 'chime', .8); add(kw('pi', 'kreis'), 'zip', .5);
  add(B.ruhm.start, 'chalk'); add(kw('ruhm', 'beruehmt') - .1, 'sparkle', .8); add(kw('ruhm', 'beruehmt') + .1, 'gasp', .4);
  add(B.pointe.start, 'chalk'); add(B.pointe.start + .3, 'whoosh', .4); add(kw('pointe', 'wunsch') - .2, 'pop', .5); add(kw('pointe', 'erfuellt') - .1, 'chime', .7);
}
