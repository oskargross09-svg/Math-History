// Folge: Die Indiana Pi Bill (House Bill 246, 1897) – Edward J. Goodwins „Quadratur des Kreises“ (u. a. Pi = 3,2),
// Ausschuss für Kanäle → Bildungsausschuss, Haus 67:0 (Feb. 1897), C. A. Waldo, Senat: Temperance-Ausschuss empfiehlt Annahme,
// am 12. Feb. 1897 auf unbestimmte Zeit verschoben.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (USA, 1890er)
const GOODWIN = {kleidung: 'anzug', farbe: K.braun, hose: K.gd, krawatte: K.creme, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'voll', bartFarbe: K.haarGrau};
const WALDO = {kleidung: 'anzug', farbe: K.blau, hose: K.gd, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarBraun, bart: 'gross', bartFarbe: K.haarBraun, brille: true};
const ABGEORDNETER = {kleidung: 'anzug', farbe: K.gruen, hose: K.gd, krawatte: K.senf, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};
const SENATOR = {kleidung: 'anzug', farbe: K.gd, hose: K.gd, krawatte: K.rot, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'kurz', bartFarbe: K.haarGrau};
const fig = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : place(x, FLOOR + dy + idle(t + seed, 2, 2), s, figure(spec, {blink: blinkAt(t, seed), ...pose}));
// gespiegelte Figur (schaut nach links)
const figL = (spec, t, x, s, pose, seed = 1, dy = 0) => s <= 0 ? '' : G(`translate(${2 * x} 0) scale(-1 1)`, fig(spec, t, x, s, pose, seed, dy));
// Pose: Hand hoch – „Nein, danke“
const STOPP = {rS: 14, rE: 6, lS: -70, lE: -95, lH: 'offen'};
// Pose: beide Hände hoch (abstimmen)
const HOCH = {rS: 150, rE: 10, lS: -150, lE: -10, rH: 'offen', lH: 'offen'};

// Titel, der immer in die Breite passt
function titel(txt, t, a, d = .5) {
  const size = Math.min(64, Math.floor(64 * 850 / tw(txt, 64, true)));
  return chalkText(txt, X0, TITLE_Y, {size, p: prog(t, a, d)});
}

// ---------- Requisiten ----------
// Gesetzesblatt mit § (Mitte 0,0), ca. 200 × 260
const gesetz = (s = 1, rot = 0, siegel = 0) => G(`scale(${s}) rotate(${rot})`,
  R(-100, -130, 200, 260, 8, K.pergament) +
  `<text x="0" y="-30" text-anchor="middle" ${FD} font-size="110" fill="#111111">§</text>` +
  LN('M-70,20 L70,20 M-70,48 L60,48 M-70,76 L70,76 M-70,104 L20,104', 4) +
  (siegel > 0 ? G(`translate(62 96) scale(${siegel.toFixed(3)})`, C(0, 0, 30, K.rot, 4) + C(0, 0, 18, 'none', 3) + P('M-14,26 L-22,56 L-6,46 L0,58 L4,28 Z', K.rot, 3.5)) : ''));
// Richterhammer (Drehpunkt = Griffende), ang in Grad
const hammer = (s = 1, ang = 0) => G(`scale(${s}) rotate(${ang})`,
  R(-8, -150, 16, 150, 8, K.holz, 4.5) + R(-60, -200, 120, 56, 16, K.braun) + R(-70, -196, 14, 48, 6, K.senf, 4) + R(56, -196, 14, 48, 6, K.senf, 4));
// Wellen eines Kanals (Breite w, Phase ph)
function wellen(x0, x1, y, ph) {
  let d = `M${x0},${y}`;
  for (let x = x0; x <= x1; x += 20) d += ` L${x},${(y + Math.sin(x / 40 + ph) * 12).toFixed(1)}`;
  d += ` L${x1},${y + 90} L${x0},${y + 90} Z`;
  return `<path d="${d}" fill="${K.wasser}" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>`;
}
// Bücherstapel (Boden-Mitte 0,0)
function buecher() {
  const cols = [K.rot, K.blau, K.gruen, K.senf];
  let r = '';
  cols.forEach((c, i) => r += R(-90 + (i % 2) * 12, -(i + 1) * 40, 170, 40, 6, c, 4.5) + LN(`M${-70 + (i % 2) * 12},${-(i + 1) * 40 + 20} L${50 + (i % 2) * 12},${-(i + 1) * 40 + 20}`, 3));
  return r;
}
// Flasche (Boden-Mitte 0,0), ca. 90 × 260
const flasche = () => P('M-40,0 L40,0 Q46,0 46,-8 L46,-140 Q46,-170 18,-186 L18,-236 L-18,-236 L-18,-186 Q-46,-170 -46,-140 L-46,-8 Q-46,0 -40,0 Z', K.gruen) +
  R(-14, -258, 28, 26, 5, K.holz, 4) + R(-38, -120, 76, 64, 6, K.creme, 4) + LN('M-24,-98 L24,-98 M-24,-80 L16,-80', 3);
// Glas Wasser (Boden-Mitte 0,0)
const wasserglas = () => P('M-34,-110 L34,-110 L26,0 L-26,0 Z', K.weiss, 4.5) + P('M-31,-80 L31,-80 L26,-4 L-26,-4 Z', K.wasser, 0);
// Kreis als Polygon-Pfad (für chalkLine, beginnt links)
function kreisPfad(cx, cy, r, n = 64) {
  let d = '';
  for (let i = 0; i <= n; i++) { const a = Math.PI + 2 * Math.PI * i / n; d += (i ? ' L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1); }
  return d;
}
// Glitzer-Stern
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
// Kreide-Stempel (Rahmen + Text), Mitte x,y
function stempel(txt, x, y, s, rot = -8) {
  if (s <= 0) return '';
  const w = tw(txt, 88, true) + 60;
  return G(`translate(${x} ${y}) rotate(${rot}) scale(${s.toFixed(3)})`,
    `<rect x="${-w / 2}" y="-74" width="${w}" height="104" rx="10" fill="#111111" fill-opacity=".85" stroke="${K.weiss}" stroke-width="9"/>` +
    chalkText(txt, 0, 0, {size: 88, anchor: 'middle'}));
}

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 72, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 80, {size: 72, p: t < .05 ? 1 : prog(t, .05 + i * .5, .55)}));
    const tg = Math.min(kw('hook', 'gesetz'), b.end - .8);
    // grosses Pi, zittert beim Hammerschlag
    const hit = t > tg + .25;
    const sh = hit ? Math.sin(t * 40) * 8 * Math.max(0, 1 - (t - tg - .25) / .6) : 0;
    s += G(`translate(${300 + sh} 900) scale(${pop(t, .05, .4).toFixed(3)})`, chalkText('π', 0, 0, {size: 300, anchor: 'middle'}));
    // Gesetzesblatt + Hammer
    s += G(`translate(690 ${960 + idle(t, 3, 4)})`, gesetz(.95 * pop(t, tg - .3, .4), 6), RIM);
    const ang = t < tg ? -40 : t < tg + .25 ? lerp(-40, 20, easeIn((t - tg) / .25)) : 20 - 12 * prog(t, tg + .25, .5);
    if (t > tg - .3) s += G(`translate(860 1150)`, hammer(.9 * pop(t, tg - .3, .4), ang - 60), RIM);
    if (hit) s += frage(150, 700, pop(t, tg + .3, .3), -12) + frage(470, 640, pop(t, tg + .45, .3), 10);
    return s;
  },
  arzt(t, b) {
    let s = titel(T('titel2'), t, b.start);
    const ta = kw('arzt', 'arzt'), tk = kw('arzt', 'kreis'), tq = Math.min(kw('arzt', 'quad'), b.end - 1);
    s += chalkText(T('goodwin'), X0, 430, {size: 44, disp: false, p: prog(t, ta - .1, .5)});
    // Kreis → Quadrat (gleiche Fläche)
    const kx = 510, qx = 810, y = 760, r = 100, a = 177;
    s += chalkLine(kreisPfad(kx, y, r), prog(t, tk - .2, .7), 9);
    s += chalkText(T('kreis'), kx, 930, {size: 44, disp: false, anchor: 'middle', p: prog(t, tk, .4)});
    if (t > tq - .3) {
      s += chalkArrow(kx + r + 14, y, qx - a / 2 - 14, y, prog(t, tq - .3, .4));
      s += chalkLine(`M${qx - a / 2},${y - a / 2} L${qx + a / 2},${y - a / 2} L${qx + a / 2},${y + a / 2} L${qx - a / 2},${y + a / 2} Z`, prog(t, tq, .6), 9);
      s += chalkText(T('quadrat'), qx, 930, {size: 44, disp: false, anchor: 'middle', p: prog(t, tq + .2, .4)});
      s += stern(qx + 90, y - 110, pop(t, tq + .6, .3));
    }
    s += fig(GOODWIN, t, 220, .5 * pop(t, b.start + .05, .4), {...(t > tk - .2 ? POSE.zeigen : POSE.stehen), expr: t > tq ? 'lachen' : 'freundlich'}, 1);
    return s;
  },
  rechnung(t, b) {
    let s = titel(T('titel3'), t, b.start, .4);
    const tf = kw('rechnung', 'falsch'), tr = Math.min(kw('rechnung', 'richtig'), b.end - 1.4);
    // kleine Skizze: Kreis mit Durchmesser
    s += chalkLine(kreisPfad(790, 520, 70), prog(t, b.start + .05, .6), 7) + chalkLine('M720,520 L860,520', prog(t, b.start + .5, .3), 6);
    s += chalkText(T('falsch'), CX, 700, {size: 120, anchor: 'middle', p: prog(t, tf - .4, .5)});
    if (t > tr) {
      s += chalkCross(CX, 660, 90, prog(t, tr, .4));
      s += chalkText(T('richtig'), CX, 900, {size: 96, anchor: 'middle', p: prog(t, tr + .2, .7)});
      s += chalkCheck(CX + tw(T('richtig'), 96, true) / 2 - 30, 980, prog(t, tr + .9, .3));
    }
    s += fig(GOODWIN, t, 170, .44 * pop(t, b.start + .05, .4), {...(t > tr ? POSE.denken : POSE.zeigen), expr: t > tr ? 'verwirrt' : t > tf ? 'lachen' : 'freundlich'}, 2);
    return s;
  },
  geschenk(t, b) {
    let s = titel(T('titel4'), t, b.start, .4);
    const tg = Math.min(kw('geschenk', 'gratis'), b.end - 1.8), tz = Math.min(kw('geschenk', 'gesetz2'), b.end - .6);
    s += chalkText(T('bill'), X0, 430, {size: 44, disp: false, p: prog(t, b.start + .2, .5)});
    // Blatt mit Schleife fliegt zum Rednerpult
    const fly = easeInOut(prog(t, b.start + .3, .8));
    s += G(`translate(${lerp(400, 680, fly)} ${lerp(1000, 900, fly) + idle(t, 3, 4)})`, gesetz(.95 * pop(t, b.start + .05, .4), lerp(-10, 6, fly), pop(t, tz, .35)), RIM);
    if (t > tg) {
      s += chalkText(T('gratis'), 680, 640, {size: 88, anchor: 'middle', p: prog(t, tg, .4)});
      s += stern(860, 560, pop(t, tg + .2, .3)) + stern(500, 600, pop(t, tg + .3, .3));
    }
    s += fig(GOODWIN, t, 220, .5 * pop(t, b.start + .05, .4), {...(fly < 1 ? POSE.geben : POSE.staunen), expr: t > tg ? 'zwinkern' : 'lachen'}, 3);
    return s;
  },
  ausschuss(t, b) {
    let s = titel(T('titel5'), t, b.start, .4);
    const tk = kw('ausschuss', 'kanal'), tb = kw('ausschuss', 'bildung'), ta = Math.min(kw('ausschuss', 'annehmen'), b.end - .8);
    // 1) Kanal
    s += chalkText(T('kanal'), X0, 450, {size: 44, disp: false, p: prog(t, tk - .4, .5)});
    const wv = pop(t, tk - .4, .4);
    if (wv > 0) s += G(`translate(0 ${(1 - Math.min(1, wv)) * 40})`, wellen(X0, X1, 600, t * 3), RIM);
    // Blatt schwimmt, dann fliegt es zum Bildungsausschuss
    const mv = easeInOut(prog(t, tb - .3, .9));
    const fx = lerp(lerp(200, 380, prog(t, tk, 3)), 640, mv), fy = lerp(560 + Math.sin(t * 3) * 10, 980, mv);
    s += G(`translate(${fx} ${fy})`, gesetz(lerp(.5, .7, mv) * pop(t, b.start + .05, .4), lerp(Math.sin(t * 2.5) * 10, 4, mv), pop(t, ta, .35)), RIM);
    // 2) Bildungsausschuss
    if (t > tb - .3) {
      s += chalkText(T('bildung'), X0, 820, {size: 44, disp: false, p: prog(t, tb - .3, .5)});
      s += G(`translate(260 ${FLOOR}) scale(${pop(t, tb - .2, .4).toFixed(3)})`, buecher(), RIM);
    }
    if (t > ta) {
      s += chalkText(T('annehmen'), 640, 1200, {size: 64, anchor: 'middle', p: prog(t, ta, .4)});
      s += chalkCheck(800, 940, prog(t, ta + .1, .35), 1.3);
    }
    return s;
  },
  abstimmung(t, b) {
    let s = titel(T('titel6'), t, b.start, .4);
    const ts = kw('abstimmung', 'stimmt'), tz = Math.min(kw('abstimmung', 'zahl'), b.end - .8);
    s += chalkText(T('haus'), X0, 430, {size: 44, disp: false, p: prog(t, b.start + .2, .5)});
    s += chalkText(T('ja'), 300, 600, {size: 64, anchor: 'middle', p: prog(t, b.start + .2, .4)});
    s += chalkText(T('nein'), 690, 600, {size: 64, anchor: 'middle', p: prog(t, b.start + .3, .4)});
    s += chalkLine(`M${CX},540 L${CX},880`, prog(t, b.start + .2, .4), 7);
    const n = Math.round(67 * easeInOut(prog(t, ts, Math.max(.6, tz - ts))));
    s += chalkText(String(n), 300, 820, {size: 150, anchor: 'middle', p: prog(t, ts - .2, .3)});
    s += chalkText('0', 690, 820, {size: 150, anchor: 'middle', p: prog(t, ts - .1, .3)});
    if (t > tz) { s += chalkUnderline(200, 400, 850, prog(t, tz, .3)); s += stern(420, 680, pop(t, tz + .1, .3)) + stern(170, 700, pop(t, tz + .2, .3)); }
    const up = t > ts;
    s += fig(ABGEORDNETER, t, 170, .38 * pop(t, b.start + .05, .4), {...(up ? HOCH : POSE.stehen), expr: up ? 'lachen' : 'freundlich'}, 4);
    s += figL(SENATOR, t, 820, .38 * pop(t, b.start + .15, .4), {...(up ? HOCH : POSE.stehen), expr: up ? 'lachen' : 'freundlich'}, 5);
    return s;
  },
  waldo(t, b) {
    let s = titel(T('titel7'), t, b.start, .4);
    const tw_ = kw('waldo', 'waldo'), tk = kw('waldo', 'kennen'), td = Math.min(kw('waldo', 'danke'), b.end - 1.8);
    s += chalkText(T('prof'), X0, 430, {size: 44, disp: false, p: prog(t, tw_, .5)});
    if (t > tk - .2) s += chalkText(T('kennen'), CX, 620, {size: 56, disp: false, anchor: 'middle', p: prog(t, tk - .2, .5)});
    if (t > td) {
      s += chalkText(T('danke'), CX, 800, {size: 88, anchor: 'middle', p: prog(t, td, .4)});
    }
    s += fig(WALDO, t, 230, .5 * pop(t, b.start + .05, .4), {...(t > td ? STOPP : POSE.stehen), expr: t > td ? 'zwinkern' : t > tk ? 'verwirrt' : 'freundlich'}, 6);
    s += figL(ABGEORDNETER, t, 800, .44 * pop(t, tk - .4, .4), {...POSE.zeigenSeite, expr: t > td ? 'staunen' : 'lachen'}, 7);
    return s;
  },
  senat(t, b) {
    let s = titel(T('titel8'), t, b.start, .4);
    const tf = kw('senat', 'fehler'), tl = kw('senat', 'lachen'), tv = Math.min(kw('senat', 'verschoben'), b.end - 1.2);
    // Tafel mit dem Fehler
    let inner = '';
    inner += chalkText('π = 3,2'.replace(',', LANG === 'en' ? '.' : ','), 0, 18, {size: 54, anchor: 'middle', p: prog(t, b.start + .1, .5)});
    s += G(`translate(560 ${720}) scale(${(1.5 * pop(t, b.start + .05, .4)).toFixed(3)})`, tafel(1, inner), RIM);
    if (t > tf) s += chalkCross(620, 712, 48, prog(t, tf, .4));
    if (t > tl) {
      s += G(`translate(660 ${1000 + idle(t, 9, 6)}) rotate(-6)`, chalkText(T('haha'), 0, 0, {size: 56, disp: false, anchor: 'middle', p: prog(t, tl, .3)}));
      s += G(`translate(360 ${520 + idle(t + 1, 9, 6)}) rotate(5)`, chalkText(T('haha'), 0, 0, {size: 44, disp: false, anchor: 'middle', p: prog(t, tl + .4, .3)}));
    }
    s += stempel(T('vertagt'), CX + 20, 700, pop(t, tv, .3) * 1.0);
    s += fig(WALDO, t, 180, .46 * pop(t, b.start + .05, .4), {...(t < tv ? POSE.zeigen : POSE.stehen), expr: t > tv ? 'lachen' : 'denken'}, 8);
    s += figL(SENATOR, t, 830, .42 * pop(t, tl - .3, .4), {...(t > tl ? POSE.staunen : POSE.stehen), expr: t > tl ? 'lachen' : 'freundlich', tilt: t > tl ? idle(t, 12, 5) : 0}, 9);
    return s;
  },
  pointe(t, b) {
    let s = titel(T('fun'), t, b.start, .4);
    const ta = kw('pointe', 'alk'), tu = Math.min(kw('pointe', 'urteil'), b.end - 2);
    s += chalkText(T('alk'), CX, 470, {size: 56, disp: false, anchor: 'middle', p: prog(t, ta - .6, .6)});
    // Flasche – durchgestrichen; Wasserglas statt Wein
    s += G(`translate(250 ${1150 + idle(t, 3, 3)}) scale(${(1.1 * pop(t, b.start + .05, .4)).toFixed(3)})`, flasche(), RIM);
    if (t > ta - .2) s += chalkCross(250, 1010, 100, prog(t, ta - .2, .4));
    s += G(`translate(420 1150) scale(${pop(t, ta + .2, .35).toFixed(3)})`, wasserglas(), RIM);
    // Gesetzesblatt bekommt ein Häkchen
    s += G(`translate(690 ${960 + idle(t, 3, 4)})`, gesetz(.85 * pop(t, b.start + .2, .4), 6, pop(t, tu + .3, .35)), RIM);
    if (t > tu) {
      s += chalkText(T('urteil'), CX, 620, {size: 64, anchor: 'middle', p: prog(t, tu, .6)});
      s += chalkCheck(820, 760, prog(t, tu + .5, .35), 1.3);
      s += stern(560, 760, pop(t, tu + .7, .3));
    }
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  const tg = Math.min(kw('hook', 'gesetz'), B.hook.end - .8);
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(tg + .25, 'thud', .7);
  add(B.arzt.start, 'chalk'); add(kw('arzt', 'kreis') - .2, 'chalk', .6); add(Math.min(kw('arzt', 'quad'), B.arzt.end - 1) + .6, 'sparkle', .4);
  add(kw('rechnung', 'falsch') - .4, 'chalk', .7); add(Math.min(kw('rechnung', 'richtig'), B.rechnung.end - 1.4), 'buzz', .4); add(Math.min(kw('rechnung', 'richtig'), B.rechnung.end - 1.4) + .9, 'ding', .5);
  add(B.geschenk.start + .3, 'whoosh', .4); add(Math.min(kw('geschenk', 'gratis'), B.geschenk.end - 1.8), 'sparkle', .5); add(Math.min(kw('geschenk', 'gesetz2'), B.geschenk.end - .6), 'pop', .5);
  add(kw('ausschuss', 'kanal') - .4, 'water', .5); add(kw('ausschuss', 'bildung') - .3, 'whoosh', .4); add(Math.min(kw('ausschuss', 'annehmen'), B.ausschuss.end - .8), 'stamp', .5);
  add(B.abstimmung.start, 'chalk'); add(kw('abstimmung', 'stimmt'), 'trickle', .3); add(Math.min(kw('abstimmung', 'zahl'), B.abstimmung.end - .8), 'chime', .5);
  add(B.waldo.start, 'pop', .5); add(kw('waldo', 'kennen') - .2, 'hmm', .4); add(Math.min(kw('waldo', 'danke'), B.waldo.end - 1.8), 'boing', .5);
  add(kw('senat', 'fehler'), 'chalk', .6); add(kw('senat', 'lachen'), 'gasp', .3); add(Math.min(kw('senat', 'verschoben'), B.senat.end - 1.2), 'stamp', .8);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'alk') - .2, 'plop', .5); add(Math.min(kw('pointe', 'urteil'), B.pointe.end - 2) + .5, 'ding', .5);
}
