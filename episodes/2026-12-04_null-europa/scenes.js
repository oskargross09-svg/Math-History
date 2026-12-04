// Folge: Die Null kommt nach Europa – Szenen (eine Funktion pro Beat-ID aus episode.json)
// Jede Szene bekommt die globale Zeit t (s) und ihren Beat b {start,end,text}. Rückgabe: SVG-String.

// Figuren als Karikaturen
const FIBO = FIG.fibonacci;
const BRAHMA = {kleidung: 'toga', farbe: K.creme, schaerpe: K.orange, haar: 'glatze', haarFarbe: K.haarDunkel, bart: 'voll', bartFarbe: K.haarDunkel};
const GELEHRTER = {kleidung: 'gewand', farbe: K.blau, guertel: K.senf, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'voll', bartFarbe: K.haarDunkel};
const BANKIER = {kleidung: 'gewand', farbe: K.rot, guertel: K.senf, haar: 'kurz', haarFarbe: K.haarBraun, kopf: 'zipfel', kopfFarbe: K.blau};
const SCHLAWINER = {kleidung: 'gewand', farbe: K.braun, guertel: K.gruen, haar: 'kurz', haarFarbe: K.haarDunkel, bart: 'kurz', bartFarbe: K.haarDunkel};

// ---------- Die Null mit Gesicht (Kreide-Ring + Sticker-Augen), Mitte 0,0, Ring 140 × 200 ----------
// o: p (Zeichnen), look (-1..1), sus (Augen halb zu), smile, blink, crown
function nullie(x, y, s, t, o = {}) {
  if (s <= 0) return '';
  const p = o.p === undefined ? 1 : o.p, lx = (o.look || 0) * 6;
  // Ring in absoluten Koordinaten (Kreidefilter chalkL arbeitet im Seitenraum)
  const rot = o.rot || 0, a = rot * Math.PI / 180, rx = 70 * s, ry = 100 * s;
  const tx = x + Math.sin(a) * ry, ty = y - Math.cos(a) * ry, bx = x - Math.sin(a) * ry, by = y + Math.cos(a) * ry;
  const ring = chalkLine(`M${tx.toFixed(1)},${ty.toFixed(1)} A${rx.toFixed(1)},${ry.toFixed(1)} ${rot.toFixed(1)} 1 1 ${bx.toFixed(1)},${by.toFixed(1)} A${rx.toFixed(1)},${ry.toFixed(1)} ${rot.toFixed(1)} 1 1 ${tx.toFixed(1)},${ty.toFixed(1)}`, p, 22 * s);
  let r = '';
  if (p > .6) {
    const eye = ex => {
      let e = C(ex, -18, 17, K.weiss, 4);
      if (o.blink) return LN(`M${ex - 12},-18 Q${ex},-12 ${ex + 12},-18`, 4.5);
      e += C(ex + lx, -16, 7, '#111111', 0);
      if (o.sus) e += P(`M${ex - 18},-22 L${ex + 18},-22 L${ex + 18},-36 L${ex - 18},-36 Z`, '#111111', 3);
      return e;
    };
    let f = eye(-22) + eye(22);
    f += o.smile ? LN('M-18,22 Q0,40 18,22', 5) : LN('M-12,28 Q0,22 12,28', 5);
    r += `<g ${RIM}>${f}</g>`;
  }
  if (o.crown) r += G(`translate(0 -112) scale(${(.8 * o.crown).toFixed(3)})`, crown(1), RIM);
  return ring + G(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`, r);
}
// Buch (Kodex), Mitte 0,0, ca. 300 × 220
function codex(s = 1, inner = '') {
  return G(`scale(${s})`, R(-150, -110, 300, 220, 12, K.rot) + R(-136, -100, 272, 200, 8, K.pergament, 4) + LN('M0,-100 L0,100', 5) + inner);
}
const zeilen = 'M-118,-60 L-20,-60 M-118,-30 L-30,-30 M-118,0 L-24,0 M-118,30 L-40,30 M20,-60 L118,-60 M20,-30 L110,-30 M20,0 L118,0 M20,30 L96,30';
const ink = (txt, x, y, size = 40) => `<text x="${x}" y="${y}" ${FD} font-size="${size}" text-anchor="middle" fill="#111111">${esc(txt)}</text>`;
const stern = (x, y, s) => s <= 0 ? '' : G(`translate(${x} ${y}) scale(${s.toFixed(3)})`, P('M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z', K.gelb, 3), RIM);
// leere Schale, Mitte oben bei 0,0
const schale = (s = 1) => G(`scale(${s})`, P('M-110,0 Q-100,90 0,92 Q100,90 110,0 Z', K.holz) + E(0, 0, 110, 22, K.braun, 5) + E(0, 4, 92, 14, '#5a3520', 0));
const schiff = s => G(`scale(${s})`, P('M-40,0 L40,0 L28,20 L-28,20 Z', K.holz, 4) + P('M0,-4 L0,-56 L30,-10 Z', K.weiss, 4) + LN('M0,-4 L0,-56', 4));

const SCENES = {
  hook(t, b) {
    let s = '';
    const lines = wrap(T('hook'), 88, true, 840);
    lines.forEach((l, i) => s += chalkText(l, X0, TITLE_Y + i * 92, {size: 88, p: t < .05 ? 1 : prog(t, .05 + i * .35, .45)}));
    const te = kw('hook', 'europa'), tv = kw('hook', 'verdaechtig');
    const hop = t > te && t < te + .6 ? Math.sin(prog(t, te, .6) * Math.PI) * 60 : 0;
    const y = 960 + idle(t, 2.2, 6) - hop;
    s += `<ellipse cx="${CX}" cy="1190" rx="${(90 - hop * .4).toFixed(1)}" ry="14" fill="#000000" opacity=".35"/>`;
    s += nullie(CX, y, 1.25 * pop(t, 0, .45), t, {p: prog(t, 0, .5), look: t > tv ? Math.sin(t * 5) : 0, sus: t > tv, blink: blinkAt(t, 1), rot: Math.sin(t * 2) * 4});
    if (t > tv) {
      s += G(`translate(760 ${860 + idle(t, 3, 8)}) scale(${pop(t, tv, .4)}) rotate(${10 + Math.sin(t * 4) * 6})`, chalkText('?!', 0, 0, {size: 140, anchor: 'middle'}));
      s += G(`translate(240 ${900 + idle(t, 2.6, 6)}) scale(${pop(t, tv + .15, .4)}) rotate(-12)`, chalkText('?', 0, 0, {size: 110, anchor: 'middle'}));
    }
    return s;
  },
  indien(t, b) {
    let s = chalkText(T('indien'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tb = kw('indien', 'brahma'), tr = kw('indien', 'regeln'), tn = kw('indien', 'rnull');
    s += chalkText(T('brahma'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tb - .1, .5)});
    s += place(220, FLOOR + idle(t, 2, 2), .72 * pop(t, b.start, .45), figure(BRAHMA, {...(t > tr ? POSE.zeigen : POSE.denken), expr: t > tn ? 'lachen' : t > tr ? 'freundlich' : 'denken', blink: blinkAt(t, 1)}));
    s += chalkText(T('regeln'), 450, 620, {size: 44, disp: false, p: prog(t, tr - .2, .5)});
    const rules = ['5 + 0 = 5', '5 − 0 = 5', '5 · 0 = 0'];
    rules.forEach((r, i) => s += chalkText(r, 450, 740 + i * 120, {size: 80, p: prog(t, tr + i * .45, .5)}));
    if (t > tn) {
      s += chalkLine('M742,898 A44,52 0 1 1 742,1002 A44,52 0 1 1 742,898', prog(t, tn, .45), 8);
      s += stern(860, 940, pop(t, tn + .3, .35)) + stern(700, 1050, pop(t, tn + .4, .35));
    }
    // Ein Kreide-Nullie schaut zu
    s += nullie(800, 1170, .45 * pop(t, b.start + .2, .4), t, {look: -1, smile: t > tn, blink: blinkAt(t, 2)});
    return s;
  },
  bagdad(t, b) {
    let s = chalkText(T('bagdad'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tbg = kw('bagdad', 'bagdad'), tz = kw('bagdad', 'ziffern'), ts = kw('bagdad', 'sifr'), tl = kw('bagdad', 'leer');
    // kleine Karte: Bagdad links, Indien rechts
    const bx = 470, by = 600, ix = 830, iy = 700;
    s += `<circle cx="${bx}" cy="${by}" r="${(16 * pop(t, tbg - .1, .3)).toFixed(1)}" fill="${K.weiss}"/>`;
    s += chalkText(T('bagdad'), bx, by + 60, {size: 44, disp: false, anchor: 'middle', p: prog(t, tbg - .1, .4)});
    s += `<circle cx="${ix}" cy="${iy}" r="${(16 * pop(t, b.start + .1, .3)).toFixed(1)}" fill="${K.weiss}"/>`;
    s += chalkText(T('von'), ix, iy + 60, {size: 44, disp: false, anchor: 'middle', p: prog(t, b.start + .2, .4)});
    s += chalkLine(`M${ix - 26},${iy - 16} Q${(bx + ix) / 2},${by - 110} ${bx + 30},${by - 10}`, prog(t, tz - .7, .7), 7);
    // Ziffern wandern von Indien nach Bagdad
    ['1', '2', '3'].forEach((d, i) => {
      const k = easeInOut(prog(t, tz - .6 + i * .15, 1.1)); if (t < tz - .6 + i * .15) return;
      const x = lerp(ix - 30, bx + 40, k), y = lerp(iy - 30, by - 30, k) - Math.sin(k * Math.PI) * 90;
      s += G(`translate(${(x + i * 34).toFixed(1)} ${y.toFixed(1)})`, chalkText(d, 0, 0, {size: 56, anchor: 'middle'}));
    });
    s += chalkText(T('ziffern'), 650, 820, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tz, .5)});
    // „sifr“ = leer
    if (t > ts - .2) s += G(`translate(640 ${975 + idle(t, 2.4, 4)}) scale(${pop(t, ts - .2, .4)})`, chalkText('sifr', 0, 0, {size: 110, anchor: 'middle'}));
    s += chalkText(T('leer'), 640, 1060, {size: 56, disp: false, anchor: 'middle', p: prog(t, tl - .5, .3)});
    if (t > tl - .5) s += G(`translate(640 ${1130}) scale(${pop(t, tl - .5, .35)}) rotate(${Math.sin(t * 3) * 3})`, schale(.75), RIM);
    s += place(210, FLOOR + idle(t, 2, 2), .7 * pop(t, b.start, .45), figure(GELEHRTER, {...(t > ts ? POSE.zeigenSeite : POSE.halten), expr: t > tl ? 'zwinkern' : t > tz ? 'freundlich' : 'denken', blink: blinkAt(t, 3)}));
    return s;
  },
  leonardo(t, b) {
    let s = chalkText(T('leonardo'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tf = kw('leonardo', 'fibonacci'), tz = kw('leonardo', 'lziffern'), ta = kw('leonardo', 'afrika');
    s += chalkText(T('fibo'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tf - .1, .5)});
    s += place(230, FLOOR + idle(t, 2, 2), .74 * pop(t, b.start, .45), figure(FIBO, {...(t > ta ? POSE.zeigen : POSE.stehen), expr: t > ta ? 'staunen' : 'freundlich', blink: blinkAt(t, 4)}));
    const px = 640, py = 590, bx = 600, by = 900;
    s += `<circle cx="${px}" cy="${py}" r="${(16 * pop(t, b.start + .2, .3)).toFixed(1)}" fill="${K.weiss}"/>`;
    s += chalkText(T('pisa'), px + 34, py + 16, {size: 44, disp: false, p: prog(t, b.start + .3, .4)});
    s += chalkLine(`M${px},${py + 24} Q${px + 160},${(py + by) / 2} ${bx + 10},${by - 26}`, prog(t, tz - .4, .8), 7);
    const k = easeInOut(prog(t, tz - .3, 1.4));
    if (t > tz - .3) {
      const sx = lerp(px + 20, bx + 60, k) + Math.sin(k * Math.PI) * 120, sy = lerp(py + 40, by - 40, k);
      s += G(`translate(${sx.toFixed(1)} ${sy.toFixed(1)}) rotate(${Math.sin(t * 4) * 5}) scale(.7)`, schiff(1), RIM);
    }
    if (t > ta - .3) {
      s += `<circle cx="${bx}" cy="${by}" r="${(16 * pop(t, ta - .3, .3)).toFixed(1)}" fill="${K.weiss}"/>`;
      s += chalkText(T('bugia'), bx + 34, by + 16, {size: 44, disp: false, p: prog(t, ta - .2, .4)});
      s += chalkText(T('afrika'), bx - 20, by + 70, {size: 34, disp: false, color: K.gh, p: prog(t, ta, .5)});
    }
    const dig = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
    dig.forEach((d, i) => {
      const kk = pop(t, tz - .1 + i * .06, .3); if (kk <= 0) return;
      const x = 520 + (i % 5) * 80, y = 1100 + Math.floor(i / 5) * 90;
      s += G(`translate(${x} ${y + idle(t + i, 2.5, 4)}) scale(${kk})`, chalkText(d, 0, 0, {size: 72, anchor: 'middle'}));
    });
    return s;
  },
  buch(t, b) {
    let s = chalkText(T('buch'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tli = kw('buch', 'buch'), tn = kw('buch', 'neun'), tze = kw('buch', 'zeichen');
    const open = pop(t, Math.min(tli - .3, b.start + .3), .45);
    if (open > 0) s += G(`translate(300 ${740 + idle(t, 1.6, 5)}) rotate(${-4 + Math.sin(t * 1.4) * 2})`, G(`scale(${open.toFixed(3)} ${Math.min(1, open).toFixed(3)})`, codex(1, LN(zeilen, 3.5) + ink('1 2 3', -68, 74) + ink('… 0', 68, 74))), RIM);
    // neun Ziffern
    s += chalkText(T('neun'), 500, 640, {size: 44, disp: false, p: prog(t, tn - .2, .4)});
    '987654321'.split('').forEach((d, i) => {
      const kk = pop(t, tn - .1 + i * .07, .3); if (kk <= 0) return;
      s += G(`translate(${520 + i * 46} ${740 + idle(t + i, 2.5, 3)}) scale(${kk})`, chalkText(d, 0, 0, {size: 64, anchor: 'middle'}));
    });
    // … und das Zeichen 0
    if (t > tze - .2) {
      s += nullie(700, 960, .85 * pop(t, tze - .2, .45), t, {smile: true, blink: blinkAt(t, 5), rot: Math.sin(t * 2.5) * 5});
      s += stern(590, 880, pop(t, tze, .35)) + stern(820, 900, pop(t, tze + .1, .35)) + stern(800, 1060, pop(t, tze + .2, .35));
      s += chalkText(T('zeichen'), 700, 1150, {size: 44, disp: false, anchor: 'middle', p: prog(t, tze, .5)});
    }
    s += place(200, FLOOR + idle(t, 2, 2), .5 * pop(t, b.start + .1, .4), figure(FIBO, {...(t > tze ? POSE.zeigenSeite : POSE.stehen), expr: t > tze ? 'lachen' : 'freundlich', blink: blinkAt(t, 6)}));
    return s;
  },
  florenz(t, b) {
    let s = chalkText(T('florenz'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tzu = kw('florenz', 'zunft'), tv = kw('florenz', 'verbietet'), tbu = kw('florenz', 'buecher');
    s += chalkText(T('zunft'), X0, TITLE_Y + 70, {size: 44, disp: false, p: prog(t, tzu - .2, .5)});
    s += place(210, FLOOR + idle(t, 2, 2), .72 * pop(t, b.start, .45), figure(BANKIER, {...(t > tv ? POSE.zeigenSeite : POSE.halten), expr: t > tv ? 'verwirrt' : 'denken', blink: blinkAt(t, 7)}));
    // Rechnungsbuch: links neue Ziffern, rechts römische Zahlen
    const k = pop(t, b.start + .2, .45);
    if (k > 0) s += G(`translate(640 ${780 + idle(t, 1.5, 3)}) scale(${(1.1 * k).toFixed(3)})`, codex(1, ink('123', -68, 0, 64) + ink('CXXIII', 68, 0, 46) + LN('M-118,40 L-20,40 M20,40 L118,40', 3.5)), RIM);
    if (t > tv - .1) s += chalkCross(565, 780, 60, prog(t, tv - .1, .35));
    if (t > tv + .1) s += G(`translate(640 ${1010}) rotate(-6) scale(${pop(t, tv + .1, .4)})`, chalkText(T('verboten'), 0, 0, {size: 88, anchor: 'middle'}));
    if (t > tbu - .2) s += chalkCheck(790, 800, prog(t, tbu - .2, .35));
    return s;
  },
  betrug(t, b) {
    let s = chalkText(T('betrug'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .5)});
    const tbt = kw('betrug', 'betrug'), ta = kw('betrug', 'angehaengt'), t10 = kw('betrug', 'aus10'), th = kw('betrug', 'hundert');
    s += place(780, FLOOR + idle(t, 2, 2), .62 * pop(t, b.start, .45), figure(SCHLAWINER, {...(t > ta - .3 && t < ta + .8 ? POSE.geben : POSE.halten), expr: t > th ? 'lachen' : 'zwinkern', blink: blinkAt(t, 8)}));
    s += chalkText('10', 300, 900, {size: 200, anchor: 'middle', p: prog(t, b.start + .2, .6)});
    // die Null schleicht sich hinten an
    const k = easeInOut(prog(t, ta - .5, .7));
    if (t > ta - .5) {
      const x = lerp(700, 478, k), y = lerp(1060, 838, k) - Math.sin(k * Math.PI) * 120;
      s += nullie(x, y, .72, t, {sus: k < 1, look: -1, smile: k >= 1, blink: blinkAt(t, 9), rot: (1 - k) * -30});
    }
    if (t > t10) {
      s += G(`translate(380 ${1100 + idle(t, 3, 6)}) scale(${pop(t, t10, .35)}) rotate(-8)`, chalkText('×10 ?!', 0, 0, {size: 88, anchor: 'middle'}));
    }
    if (t > tbt) s += G(`translate(560 ${560 + idle(t, 2.4, 5)}) scale(${pop(t, tbt, .35)})`, chalkText('!', 0, 0, {size: 120, anchor: 'middle'}));
    return s;
  },
  sieg(t, b) {
    let s = chalkText(T('sieg'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .6)});
    const tg = kw('sieg', 'gerechnet'), tj = kw('sieg', 'jahrhunderte'), tu = kw('sieg', 'ueberall');
    // Zeitstrahl
    const ly = 760, xa = 110, xb = 880;
    s += chalkLine(`M${xa},${ly} L${xb},${ly}`, prog(t, tj - .9, .6), 8);
    ['1300', '1400', '1500', '1600'].forEach((y, i) => {
      const x = 180 + i * 220;
      s += chalkLine(`M${x},${ly - 14} L${x},${ly + 14}`, prog(t, tj - .6 + i * .15, .2), 6);
      s += chalkText(y, x, ly + 62, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tj - .5 + i * .15, .3)});
    });
    const k = easeInOut(prog(t, tj - .2, Math.max(.6, tu - tj)));
    const nx = lerp(150, 790, k);
    if (t > tj - .5) s += nullie(nx, ly - 70, .62 * pop(t, tj - .5, .35), t, {rot: k * 360, smile: t > tu, crown: t > tu ? pop(t, tu, .4) : 0, blink: blinkAt(t, 10)});
    if (t > tu) {
      s += chalkText(T('ueberall'), 880, 520, {size: 88, anchor: 'end', p: prog(t, tu, .4)});
      s += stern(640, 640, pop(t, tu + .1, .3)) + stern(880, 600, pop(t, tu + .2, .3));
    }
    // Bankier rechnet an der Tafel
    s += place(210, FLOOR + idle(t, 2, 2), .6 * pop(t, b.start, .45), figure(BANKIER, {...(t > tg ? POSE.zeigenSeite : POSE.stehen), expr: t > tu ? 'lachen' : 'freundlich', blink: blinkAt(t, 11)}));
    const kt = pop(t, b.start + .15, .4);
    if (kt > 0) s += G(`translate(640 1070) scale(${(1.25 * kt).toFixed(3)})`,
      tafel(1, chalkText('120 + 80 = 200', 0, -14, {size: 30, anchor: 'middle', p: prog(t, tg - .1, .6)}) + chalkText('300 · 10 = 3000', 0, 34, {size: 30, anchor: 'middle', p: prog(t, tg + .5, .6)})), RIM);
    return s;
  },
  funfact(t, b) {
    let s = chalkText(T('fun'), X0, TITLE_Y, {size: 64, p: prog(t, b.start, .4)});
    const ts = kw('funfact', 'fsifr'), tzi = kw('funfact', 'ziffer'), tze = kw('funfact', 'zero');
    if (t > ts - .2) s += G(`translate(${CX} ${560 + idle(t, 2.2, 4)}) scale(${pop(t, ts - .2, .4)})`, chalkText('sifr', 0, 0, {size: 110, anchor: 'middle'}));
    s += chalkArrow(CX - 40, 610, 270, 760, prog(t, tzi - .5, .4));
    s += chalkArrow(CX + 40, 610, 710, 760, prog(t, tze - .5, .4));
    if (t > tzi - .1) s += G(`translate(260 ${850 + idle(t, 2.6, 4)}) scale(${pop(t, tzi - .1, .4)})`, chalkText(T('w1'), 0, 0, {size: 88, anchor: 'middle'}));
    if (T('w1n')) s += chalkText(T('w1n'), 260, 910, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tzi + .2, .4)});
    if (t > tze - .1) s += G(`translate(720 ${850 + idle(t, 2.3, 4)}) scale(${pop(t, tze - .1, .4)})`, chalkText(T('w2'), 0, 0, {size: 88, anchor: 'middle'}));
    if (T('w2n')) s += chalkText(T('w2n'), 720, 910, {size: 34, disp: false, anchor: 'middle', color: K.gh, p: prog(t, tze + .2, .4)});
    s += nullie(CX, 1080, .7 * pop(t, b.start, .4), t, {smile: true, look: Math.sin(t * 1.5), blink: blinkAt(t, 12), crown: 1, rot: Math.sin(t * 2) * 5});
    return s;
  },
};

// Soundeffekte: add(zeitpunkt, name, lautstärke). Namen: siehe pipeline/sfx.py (LIB)
function CUES(add) {
  add(0.0, 'pop', .7); add(0.05, 'chalk'); add(kw('hook', 'europa'), 'boing', .6); add(kw('hook', 'verdaechtig'), 'hmm', .7);
  add(B.indien.start, 'chalk'); add(kw('indien', 'regeln'), 'chalk', .7); add(kw('indien', 'rnull'), 'ding', .7);
  add(B.bagdad.start, 'chalk'); add(kw('bagdad', 'ziffern') - .6, 'whoosh', .5); add(kw('bagdad', 'sifr') - .2, 'pop', .7); add(kw('bagdad', 'leer') - .2, 'plop', .6);
  add(B.leonardo.start, 'chalk'); add(kw('leonardo', 'lziffern') - .3, 'water', .4); add(kw('leonardo', 'afrika') + .1, 'sparkle', .7);
  add(B.buch.start, 'chalk'); add(kw('buch', 'buch') - .3, 'creak', .5); add(kw('buch', 'neun') - .1, 'plop', .5); add(kw('buch', 'zeichen') - .2, 'sparkle', .8);
  add(B.florenz.start, 'chalk'); add(kw('florenz', 'verbietet') - .1, 'buzz', .6); add(kw('florenz', 'verbietet') + .1, 'stamp', .9);
  add(B.betrug.start, 'chalk'); add(kw('betrug', 'angehaengt') - .4, 'zip', .5); add(kw('betrug', 'hundert') - .1, 'coin', .7); add(kw('betrug', 'hundert') + .3, 'gasp', .5);
  add(B.sieg.start, 'chalk'); add(kw('sieg', 'jahrhunderte') - .2, 'whoosh', .5); add(kw('sieg', 'ueberall'), 'chime', .8);
  add(B.funfact.start, 'chalk'); add(kw('funfact', 'ziffer') - .1, 'pop', .6); add(kw('funfact', 'zero') - .1, 'ding', .7);
}
