// Folge: Hilberts Hotel (Göttinger Vorlesung, Winter 1924/25) – n → n+1, n → 2n, Cantor, Gamow 1947, Notizen 2013.
// Eine Funktion pro Beat-ID aus episode.json. t = globale Zeit (s), b = {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen (Deutschland, 1920er)
const HILBERT = {kleidung: 'anzug', farbe: K.braun, krawatte: K.gruen, haar: 'glatze', haarFarbe: K.haarGrau, bart: 'kurz', bartFarbe: K.haarGrau, brille: true};
const STUDENT = {kleidung: 'anzug', farbe: K.blau, krawatte: K.gelb, haar: 'kurz', haarFarbe: K.haarBraun};
const CANTOR = {kleidung: 'anzug', farbe: K.metall, krawatte: K.rot, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'voll', bartFarbe: K.haarDunkel};
const hil = (t, x, s, pose, seed = 1, dy = 0) => place(x, FLOOR + dy + idle(t, 2, 2), s, figure(HILBERT, {blink: blinkAt(t, seed), ...pose}));

// Gäste = Spielfiguren (Requisit), Füsse bei x,y, ca. 120 px hoch bei s = 1
const GC = [K.blau, K.gruen, K.orange, K.senf, K.braun, K.wasser, K.metall, K.creme];
function pawn(x, y, s, col, o = {}) {
  if (s <= 0) return '';
  let r = P('M-30,0 Q-32,-14 -20,-20 Q-8,-44 -12,-64 L12,-64 Q8,-44 20,-20 Q32,-14 30,0 Z', col) + C(0, -88, 28, col);
  r += C(-9, -91, 4, '#111111', 0) + C(9, -91, 4, '#111111', 0) + LN('M-8,-78 Q0,-72 8,-78', 3.5);
  if (o.koffer) r += R(26, -46, 40, 32, 6, K.braun, 4) + LN('M38,-46 Q46,-58 54,-46', 4);
  const op = o.op === undefined ? '' : ` opacity="${clamp(o.op).toFixed(2)}"`;
  return G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`, r, RIM + op);
}
// Sprung von a nach b (k 0..1)
const hop = (x0, y0, x1, y1, k, h = 60) => { const e = easeInOut(k); return [lerp(x0, x1, e), lerp(y0, y1, e) - Math.sin(Math.PI * e) * h]; };
// Unendlich-Zeichen als Kreidelinie
function inf(cx, cy, w, p, sw = 10) {
  const a = w / 2, h = w * .3;
  const d = `M${cx},${cy} C${cx + a * .4},${cy - h} ${cx + a},${cy - h} ${cx + a},${cy} C${cx + a},${cy + h} ${cx + a * .4},${cy + h} ${cx},${cy} C${cx - a * .4},${cy - h} ${cx - a},${cy - h} ${cx - a},${cy} C${cx - a},${cy + h} ${cx - a * .4},${cy + h} ${cx},${cy}`;
  return chalkLine(d, p, sw);
}
// Hotelflur: N Zimmer ab x RX, Breite RW, Oberkante top, Höhe h; Nummern darunter; "…" am Ende
const TOP = 580, RH = 190, RFL = TOP + RH - 6;
const rc = (i, RX, RW) => RX + (i - .5) * RW;
function flur(RX, RW, N, p, t, t0) {
  const xe = RX + N * RW;
  let d = `M${RX},${TOP} L${xe},${TOP} M${RX},${TOP + RH} L${xe},${TOP + RH}`;
  for (let i = 0; i <= N; i++) d += ` M${RX + i * RW},${TOP} L${RX + i * RW},${TOP + RH}`;
  let s = chalkLine(d, p, 7);
  s += chalkText('…', xe + 10, TOP + RH / 2 + 20, {size: 64, p: prog(t, t0 + .4, .4)});
  for (let i = 1; i <= N; i++) s += chalkText(String(i), rc(i, RX, RW), TOP + RH + 54, {size: 44, disp: false, anchor: 'middle', p: prog(t, t0 + .2 + i * .05, .3)});
  return s;
}
const frage = (x, y, s, rot = 0) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)}) rotate(${rot})`, chalkText('?', 0, 0, {size: 130, anchor: 'middle'}));
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// Hotelgebäude, Boden-Mitte 0,0, lit 0..1 = Anteil beleuchteter (belegter) Fenster
function hotelBau(lit) {
  let r = R(-170, -500, 340, 500, 8, K.rot) + P('M-192,-498 L192,-498 L150,-560 L-150,-560 Z', K.gd);
  let n = 0;
  for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
    const x = -100 + col * 100, y = -450 + row * 92; const on = lit > (n++ + .5) / 12;
    r += R(x - 30, y - 30, 60, 60, 6, on ? K.gelb : K.gd, 4.5) + LN(`M${x},${y - 30} L${x},${y + 30} M${x - 30},${y} L${x + 30},${y}`, 3.5);
  }
  r += R(-38, -100, 76, 100, 6, K.holz) + C(22, -50, 5, K.gelb, 3);
  r += R(-130, -650, 260, 76, 12, K.gd) + LN('M-90,-574 L-80,-560 M90,-574 L80,-560', 5);
  return r;
}
// Blatt (Notizen) und Buch
const blatt = (s, rot = 0) => G(`rotate(${rot}) scale(${s.toFixed(3)})`, R(-40, -52, 80, 104, 4, K.creme, 4) + LN('M-24,-30 L24,-30 M-24,-10 L24,-10 M-24,10 L18,10 M-24,30 L20,30', 3));
const buch = (s, col) => G(`scale(${s.toFixed(3)})`, R(-62, -80, 124, 160, 8, col) + R(-62, -80, 20, 160, 6, K.braun, 4) + R(-28, -50, 72, 34, 4, K.creme, 3.5));

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 68, true, 856);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y - 10 + i * 76, {size: 68, p: t < .05 ? 1 : prog(t, .05 + i * .45, .5)}));
    const tv = kw('hook', 'voll'), tp = kw('hook', 'platz'), tg = Math.min(kw('hook', 'gaeste'), b.end - 1);
    const hx = 690;
    s += G(`translate(${hx} ${FLOOR}) scale(${(.92 * pop(t, .05, .45)).toFixed(3)})`, hotelBau(prog(t, tv - .3, .6)), RIM);
    if (t > .3) s += chalkText(T('schild'), hx, FLOOR - 556, {size: 50, anchor: 'middle', p: prog(t, .3, .4)});
    if (t > tv) s += chalkText(T('besetzt'), 400, 800, {size: 88, anchor: 'end', p: prog(t, tv, .4)});
    if (t > tp) s += frage(400, 1000 + idle(t, 3, 5), pop(t, tp, .4), -10);
    // unendlich viele neue Gäste strömen von links herein
    if (t > tg - .2) for (let i = 0; i < 9; i++) {
      const k = prog(t, tg - .2 + i * .1, .5), x = 90 + (i % 3) * 110 + (Math.floor(i / 3) % 2) * 50 - (1 - k) * 200;
      s += pawn(x, 1250 - Math.floor(i / 3) * 70 + idle(t + i, 6, 3), .75 * k, K.gelb, {op: k * 2});
    }
    return s;
  },
  ort(t, b) {
    let s = chalkText(T('t2'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const th = kw('ort', 'hilbert'), ts = kw('ort', 'studenten'), to = kw('ort', 'hotel2'), tu = Math.min(kw('ort', 'unendlich'), b.end - .9);
    s += chalkText(T('hilbert'), X0, 440, {size: 56, disp: false, p: prog(t, th - .1, .5)});
    s += chalkText(T('vorlesung'), X0, 500, {size: 44, disp: false, p: prog(t, ts - .1, .5)});
    // kleine Zimmerreihe an der Tafel
    if (t > to - .2) {
      const RX = 430, RW = 82, y0 = 600, h = 110;
      let d = `M${RX},${y0} L${RX + 5 * RW},${y0} M${RX},${y0 + h} L${RX + 5 * RW},${y0 + h}`;
      for (let i = 0; i <= 5; i++) d += ` M${RX + i * RW},${y0} L${RX + i * RW},${y0 + h}`;
      s += chalkLine(d, prog(t, to - .2, .8), 6);
      for (let i = 1; i <= 5; i++) s += chalkText(String(i), RX + (i - .5) * RW, y0 + 76, {size: 52, anchor: 'middle', p: prog(t, to + i * .1, .3)});
      s += chalkText('…', RX + 5 * RW + 8, y0 + 70, {size: 64, p: prog(t, to + .7, .3)});
    }
    if (t > tu - .2) s += inf(650, 820, 260, prog(t, tu - .2, .8), 11);
    s += hil(t, 220, .58 * pop(t, b.start + .05, .4), {...(t > to ? POSE.zeigenSeite : POSE.stehen), expr: t > tu ? 'lachen' : 'freundlich'}, 2);
    s += place(830, FLOOR + idle(t + 1, 2, 2), .44 * pop(t, ts - .3, .4), figure(STUDENT, {...(t > tu ? POSE.staunen : POSE.denken), expr: t > tu ? 'staunen' : 'denken', blink: blinkAt(t, 3)}));
    return s;
  },
  voll(t, b) {
    let s = chalkText(T('t3'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const RX = 150, RW = 118, N = 6;
    const tb = kw('voll', 'besetzt'), tn = Math.min(kw('voll', 'neu'), b.end - .8);
    s += flur(RX, RW, N, prog(t, b.start, .6), t, b.start);
    for (let i = 1; i <= N; i++) {
      const jump = t > tb ? Math.max(0, Math.sin(clamp((t - tb - i * .05) / .35) * Math.PI)) * 30 : 0;
      s += pawn(rc(i, RX, RW), RFL - jump, .95 * pop(t, b.start + .15 + i * .08, .3), GC[i - 1]);
    }
    if (t > tn - .3) {
      const k = prog(t, tn - .3, .6);
      s += pawn(lerp(-40, 200, easeOut(k)), 1080 - Math.abs(Math.sin(k * 9)) * 10, 1.1, K.rot, {koffer: true});
      s += chalkText(T('neu'), 200, 1150, {size: 44, disp: false, anchor: 'middle', p: prog(t, tn, .4)});
      s += frage(330, 980 + idle(t, 3, 4), pop(t, tn + .3, .35), 10);
    }
    s += hil(t, 760, .5 * pop(t, b.start + .2, .4), {...(t > tn ? POSE.denken : POSE.stehen), expr: t > tn ? 'denken' : 'freundlich'}, 3);
    return s;
  },
  weiter(t, b) {
    let s = chalkText(T('t4'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const RX = 150, RW = 118, N = 6;
    const tp = kw('weiter', 'problem'), tw_ = kw('weiter', 'weiter'), tf = kw('weiter', 'formel'), tfr = Math.min(kw('weiter', 'frei'), b.end - .9);
    s += flur(RX, RW, N, 1, t, b.start - 2);
    for (let i = 1; i <= N; i++) {
      const k = prog(t, tw_ - .1 + i * .06, .7);
      const [x, y] = hop(rc(i, RX, RW), RFL, rc(i + 1, RX, RW), RFL, k);
      s += pawn(x, y, .95, GC[i - 1], {op: (905 - x) / 40});
    }
    // Formel n → n + 1
    if (t > tf - .2) {
      s += chalkText(T('n'), 330, 490, {size: 88, anchor: 'middle', p: prog(t, tf - .2, .3)});
      s += chalkArrow(380, 465, 500, 465, prog(t, tf, .4), 9);
      s += chalkText(T('n1'), 530, 490, {size: 88, p: prog(t, tf + .3, .5)});
    }
    // Zimmer 1 wird frei, der neue Gast zieht ein
    const x1 = rc(1, RX, RW);
    if (t > tw_ + .6 && t < tfr + .8) s += `<rect x="${RX + 8}" y="${TOP + 8}" width="${RW - 16}" height="${RH - 16}" rx="8" fill="${K.weiss}" opacity="${(.16 * prog(t, tw_ + .6, .3)).toFixed(2)}"/>`;
    const kg = prog(t, tfr, .8);
    const [gx, gy] = hop(200, 1080, x1, RFL, kg, 120);
    s += pawn(gx, gy, lerp(1.1, .95, kg), K.rot, {koffer: kg < 1});
    if (t > tfr - .1) s += chalkText(T('frei'), x1, 548, {size: 44, disp: false, anchor: 'middle', p: prog(t, tfr - .1, .3)});
    if (t > tfr + .8) s += chalkCheck(x1 - 30, 1000, prog(t, tfr + .8, .3));
    s += hil(t, 760, .5, {...(t > tp && t < tf ? POSE.zeigen : t > tfr ? POSE.staunen : POSE.stehen), expr: t > tfr ? 'lachen' : t > tp ? 'zwinkern' : 'freundlich'}, 4);
    return s;
  },
  bus(t, b) {
    let s = chalkText(T('t5'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tv = Math.min(kw('bus', 'viele'), b.end - 1);
    // Schlange neuer Gäste bis zum Horizont
    const n = 13;
    for (let i = n - 1; i >= 0; i--) {
      const f = i / (n - 1), x = lerp(400, 870, Math.pow(f, .7)), y = lerp(1250, 640, Math.pow(f, .7)), sc = lerp(1.15, .28, Math.pow(f, .6));
      s += pawn(x, y + idle(t + i * .7, 7, 3 * sc), sc * pop(t, b.start + .1 + i * .07, .3), K.gelb);
    }
    s += chalkText('…', 860, 600, {size: 64, anchor: 'middle', p: prog(t, b.start + 1, .3)});
    if (t > tv - .2) s += inf(700, 500, 200, prog(t, tv - .2, .7), 10);
    s += hil(t, 190, .52 * pop(t, b.start + .05, .4), {...(t > tv ? POSE.staunen : POSE.stehen), expr: t > tv ? 'staunen' : 'freundlich'}, 5);
    return s;
  },
  doppelt(t, b) {
    let s = chalkText(T('t6'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const RX = 120, RW = 92, N = 8;
    const td = kw('doppelt', 'doppelt'), te = kw('doppelt', 'eins'), tz = kw('doppelt', 'zwei'), tu = Math.min(kw('doppelt', 'ungerade'), b.end - 1.2);
    s += flur(RX, RW, N, prog(t, b.start, .5), t, b.start);
    // Formel n → 2n
    s += chalkText(T('n'), 330, 490, {size: 88, anchor: 'middle', p: prog(t, td - .3, .3)});
    s += chalkArrow(380, 465, 500, 465, prog(t, td - .1, .4), 9);
    s += chalkText(T('n2'), 530, 490, {size: 88, p: prog(t, td + .2, .5)});
    // alte Gäste: Zimmer i → 2i
    for (let i = 1; i <= N; i++) {
      const k = prog(t, td + .2 + i * .08, .8);
      const [x, y] = hop(rc(i, RX, RW), RFL, rc(2 * i, RX, RW), RFL, k, 50 + i * 6);
      s += pawn(x, y, .72 * pop(t, b.start + .1 + i * .05, .3), GC[i - 1], {op: (900 - x) / 40});
    }
    // Sprungbögen unter dem Flur: 1 → 2, 2 → 4
    const arc = (a, c, p) => {
      const xa = rc(a, RX, RW), xc = rc(c, RX, RW), y = TOP + RH + 80;
      return chalkLine(`M${xa},${y} Q${(xa + xc) / 2},${y + 70 + (c - a) * 12} ${xc},${y}`, p, 7) + chalkLine(`M${xc - 22},${y + 18} L${xc},${y} L${xc + 4},${y + 26}`, clamp(p * 3 - 2), 7);
    };
    if (t > te - .2) s += arc(1, 2, prog(t, te - .2, .5));
    if (t > tz - .2) s += arc(2, 4, prog(t, tz - .2, .5));
    // ungerade Zimmer: neue gelbe Gäste
    if (t > tu - .1) {
      [1, 3, 5, 7].forEach((r, j) => s += pawn(rc(r, RX, RW), RFL, .72 * pop(t, tu + j * .12, .3), K.gelb));
      s += chalkText(T('ungerade'), X0, 1060, {size: 56, p: prog(t, tu, .6)});
    }
    s += hil(t, 800, .45 * pop(t, b.start + .2, .4), {...(t > tu ? POSE.staunen : POSE.zeigen), expr: t > tu ? 'lachen' : 'freundlich'}, 6);
    return s;
  },
  trick(t, b) {
    let s = chalkText(T('t7'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const t1 = kw('trick', 'plus1'), t2 = kw('trick', 'plusinf'), tc = Math.min(kw('trick', 'cantor'), b.end - 1);
    // Zeile 1: ∞ + 1 = ∞
    const a1 = Math.max(b.start + .1, t1 - .6);
    s += inf(200, 520, 170, prog(t, a1, .5));
    s += chalkText(T('plus1'), 445, 550, {size: 96, anchor: 'middle', p: prog(t, t1 - .1, .4)});
    s += inf(690, 520, 170, prog(t, t1 + .3, .5));
    // Zeile 2: ∞ + ∞ = ∞
    if (t > t2 - .2) {
      s += inf(185, 720, 150, prog(t, t2 - .2, .4));
      s += chalkText(T('plus'), 320, 750, {size: 96, anchor: 'middle', p: prog(t, t2 + .1, .2)});
      s += inf(455, 720, 150, prog(t, t2 + .2, .4));
      s += chalkText(T('gleich'), 590, 750, {size: 96, anchor: 'middle', p: prog(t, t2 + .5, .2)});
      s += inf(725, 720, 150, prog(t, t2 + .6, .4));
      s += stern(860, 620 + idle(t, 3, 4), pop(t, t2 + 1, .3)) + stern(110, 820 + idle(t + 1, 3, 4), pop(t, t2 + 1.1, .3));
    }
    s += hil(t, 200, .5, {...(t > t2 ? POSE.staunen : POSE.zeigen), expr: t > t1 ? 'lachen' : 'freundlich'}, 7);
    if (t > tc - .3) {
      s += place(790, FLOOR + idle(t + 1, 2, 2), .5 * pop(t, tc - .3, .4), figure(CANTOR, {...POSE.denken, expr: 'zwinkern', blink: false}));
      s += chalkText(T('cantor'), 492, 900, {size: 56, disp: false, anchor: 'middle', p: prog(t, tc - .2, .5)});
      s += chalkText(T('menge'), 492, 960, {size: 44, disp: false, anchor: 'middle', p: prog(t, tc + .2, .5)});
    }
    return s;
  },
  pointe(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const tn = kw('pointe', 'nie'), tg = kw('pointe', 'gamow'), tt = Math.min(kw('pointe', 'notiz'), b.end - 2);
    const LX = 110, YS = [500, 730, 960];
    s += chalkLine(`M${LX},${YS[0] - 40} L${LX},${YS[2] + 90}`, prog(t, b.start + .1, 1.5), 7);
    const entry = (i, t0, icon) => {
      if (t < t0 - .2) return '';
      const y = YS[i];
      let r = G(`translate(${LX} ${y - 20}) scale(${pop(t, t0 - .2, .3).toFixed(3)})`, C(0, 0, 14, K.gelb, 4), RIM);
      r += chalkText(T('j' + (i + 1)), 160, y, {size: 64, p: prog(t, t0 - .2, .5)});
      r += chalkText(T('l' + (i + 1)), 160, y + 60, {size: 40, disp: false, p: prog(t, t0 + .1, .7)});
      return r + icon;
    };
    // 1924/25: Notizen, nie gedruckt
    const ib = .55 * pop(t, b.start + .2, .35);
    s += entry(0, b.start + .2, G(`translate(520 ${YS[0] - 30})`, ib > 0 ? blatt(ib, -6) : '', RIM) + (t > tn ? chalkCross(520, YS[0] - 30, 38, prog(t, tn, .4)) : ''));
    // 1947: Gamows Buch
    const kb = .55 * pop(t, tg - .2, .35);
    s += entry(1, tg, kb > 0 ? G(`translate(420 ${YS[1] - 30}) rotate(${idle(t, 3, 4).toFixed(2)})`, buch(kb, K.rot), RIM) + stern(490, YS[1] - 80, pop(t, tg + .3, .3)) : '');
    // 2013: Notizen erscheinen
    const kn = .55 * pop(t, tt - .2, .35);
    s += entry(2, tt, kn > 0 ? G(`translate(420 ${YS[2] - 30}) rotate(${(-idle(t, 3, 4)).toFixed(2)})`, buch(kn, K.blau), RIM) : '');
    s += hil(t, 800, .4 * pop(t, b.start + .1, .4), {...(t > tt ? POSE.staunen : POSE.stehen), expr: t > tt ? 'lachen' : t > tn ? 'zwinkern' : 'freundlich'}, 8, -60);
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'voll') - .3, 'ding', .5); add(kw('hook', 'platz'), 'hmm', .4);
  add(Math.min(kw('hook', 'gaeste'), B.hook.end - 1) - .2, 'whoosh', .5);
  add(B.ort.start, 'chalk'); add(kw('ort', 'hotel2') - .2, 'chalk', .7); add(Math.min(kw('ort', 'unendlich'), B.ort.end - .9), 'sparkle', .5);
  add(B.voll.start, 'chalk'); add(B.voll.start + .2, 'plop', .5); add(kw('voll', 'besetzt'), 'boing', .4); add(Math.min(kw('voll', 'neu'), B.voll.end - .8) - .3, 'zip', .4);
  add(B.weiter.start, 'chalk'); add(kw('weiter', 'weiter'), 'whoosh', .5); add(kw('weiter', 'formel') - .2, 'chalk', .7); add(Math.min(kw('weiter', 'frei'), B.weiter.end - .9) + .7, 'ding', .6);
  add(B.bus.start, 'chalk'); add(B.bus.start + .1, 'plop', .5); add(Math.min(kw('bus', 'viele'), B.bus.end - 1), 'gasp', .5);
  add(B.doppelt.start, 'chalk'); add(kw('doppelt', 'doppelt') + .2, 'whoosh', .5); add(Math.min(kw('doppelt', 'ungerade'), B.doppelt.end - 1.2), 'sparkle', .5);
  add(B.trick.start, 'chalk'); add(kw('trick', 'plusinf'), 'chalk', .7); add(Math.min(kw('trick', 'cantor'), B.trick.end - 1) - .3, 'pop', .5);
  add(B.pointe.start, 'chalk'); add(kw('pointe', 'nie'), 'buzz', .4); add(kw('pointe', 'gamow') - .2, 'pop', .5); add(Math.min(kw('pointe', 'notiz'), B.pointe.end - 2) - .2, 'stamp', .5);
}
