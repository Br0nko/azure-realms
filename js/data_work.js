// Händler und Werkstatt (v100): ersetzen die Berufe.
// Rohstoffe fallen als Beute, Essenz entsteht beim Zerlegen. Verbessern, Vorräte, Bestellungen und Edelsteine
// gibt es für jeden Helden in voller Stärke, bezahlt mit Gold und diesen beiden Materialien.
(function (G) {
  const mod = k => (((G.S && G.S.mod[k]) || 0) / 100);
  G.MATS.raw = { n: 'Rohstoffe', t: 1, cat: 'Rohstoff' };
  G.MATS.ess = { n: 'Essenz', t: 1, cat: 'Essenz' };
  G.mat = id => G.acc.mats[id] || 0;
  // Werkstatt-Gold: der Ahnenbaum (Meisterhände) senkt den Preis, höchstens um die Hälfte
  G.workGold = g => Math.max(1, Math.round(g * (1 - Math.min(0.5, mod('workPct')))));
  // Kosten { gold, raw, ess, core } bezahlbar? Und bezahlen
  G.canPay = c => G.acc.money >= (c.gold || 0) && G.mat('raw') >= (c.raw || 0) && G.mat('ess') >= (c.ess || 0) && G.mat('core') >= (c.core || 0);
  G.pay = c => { G.acc.money -= c.gold || 0; for (const k of ['raw', 'ess', 'core']) if (c[k]) G.acc.mats[k] -= c[k]; };
  G.payErr = c => (G.acc.money < (c.gold || 0) ? 'Nicht genug Gold.' : G.mat('raw') < (c.raw || 0) ? 'Nicht genug Rohstoffe.' : G.mat('ess') < (c.ess || 0) ? 'Nicht genug Essenz.' : G.mat('core') < (c.core || 0) ? 'Nicht genug Glutkerne.' : null);
  // Kosten als Text: „12 Gold · 30 ⛏️ · 8 ✨“
  G.costTxt = c => [c.gold ? G.money(c.gold) : '', c.raw ? `${G.fmt(c.raw)} ⛏️` : '', c.ess ? `${G.fmt(c.ess)} ✨` : '', c.core ? `${c.core} 🔥` : ''].filter(Boolean).join(' · ');

  // ---------- Rohstoffe als Beute ----------
  // Jeder Gegner kann sie fallen lassen; die Menge wächst mit seiner Stufe (Stufenbereich 1–5)
  G.RAW_P = 0.13;
  G.dropRaw = (ch, m, sum) => {
    const p = G.RAW_P * (m.w || 1) * (m.elite ? 1.5 : 1) * (1 + mod('rawPct')) * (G.mastHere && G.mastHere(ch) ? 1 + G.MAST_FX.gather / 100 : 1);
    if (!G.chance(Math.min(1, p))) return;
    const n = G.tier(m.L);
    G.addMat('raw', n);
    if (sum) sum.mats += n; else G.log(`+${n} ⛏️ Rohstoffe`, 'loot', 'min');
  };

  // ---------- Zerlegen: Ausrüstung ab Grün wird zu Essenz ----------
  G.SALV = { 2: [1, 1], 3: [2, 2], 4: [4, 4], 5: [8, 8] };
  G.salvageRange = it => { const r = G.SALV[Math.min(5, it.q)], t = Math.ceil((G.tier(it.ilvl || 1) + 1) / 2); return r ? [r[0] * t, r[1] * t] : null; };
  G.canSalvage = it => !!it && !it.lock && it.q >= 2 && it.k !== 'junk' && it.k !== 'bag';
  G.salvage = (ch, it, quiet) => {
    if (!G.canSalvage(it)) return 0;
    if (ch.inv.includes(it)) G.removeInv(ch, it.id);
    const [a, b] = G.salvageRange(it), n = G.ri(a, b);
    G.addMat('ess', n); G.stat('salv', 1);
    if (!quiet) G.log(`Zerlegt: <span class="q${it.q}">${G.esc(it.n)}</span> → ${n} ✨ Essenz`, 'loot');
    G.dirty(); return n;
  };

  // ---------- Vorräte: Gerichte, Tränke und Fläschchen ----------
  // Gerichte (30 Min., immer nur eines), Tränke (sofort, gemeinsame Abklingzeit) und das Fläschchen (2 Std., zusätzlich).
  // Alles nutzt nur der Spieler. Die Wirkung wächst mit dem Helden, deshalb gibt es keine Stufen und eine Obergrenze je Sorte.
  // p = Preis in Vielfachen der Beute eines Gegners, fill = so viele legt „Auffüllen“ zurück
  G.STOCK = [
    { id: 'dkraft', k: 'food', n: 'Krafteintopf', i: '🍲', p: 4, max: 5, fill: 2, w: 'mehr Schaden' },
    { id: 'dzaeh', k: 'food', n: 'Jägerbraten', i: '🍖', p: 4, max: 5, fill: 2, w: 'mehr aushalten' },
    { id: 'dgluck', k: 'food', n: 'Glückskuchen', i: '🥧', p: 4, max: 5, fill: 2, w: 'mehr Beute und Gold' },
    { id: 'pheal', k: 'pot', n: 'Heiltrank', i: '🧪', p: 2, max: 10, fill: 5 },
    { id: 'pkraft', k: 'pot', n: 'Krafttrank', i: '💪', p: 3, max: 10, fill: 5 },
    { id: 'flask', k: 'flask', n: 'Fläschchen der Titanen', i: '⚗️', p: 12, max: 5, core: 1, lv: 55 }
  ];
  G.STOCK_MAP = {}; G.STOCK.forEach(s => { G.STOCK_MAP[s.id] = s; G.MATS[s.id] = { n: s.n, t: 1, cat: { food: 'Proviant', pot: 'Trank', flask: 'Fläschchen' }[s.k] }; });
  G.FLASK_ST = { ap: 40, sp: 25, sta: 50, armor: 420 };
  // Wirkung eines Gerichts für diesen Helden: st = Werte, fx = Prozente
  G.dishFx = (ch, id) => { const t = G.tier(ch.level); return id === 'dkraft' ? { st: { ap: 53 * t, sp: 31 * t } } : id === 'dzaeh' ? { st: { sta: 14 * t, armor: 80 * t } } : { st: { sta: 4 * t }, fx: { dropPct: 10, goldPct: 10 } }; };
  G.stockList = ch => G.STOCK.filter(s => ch.level >= (s.lv || 1));
  G.stockCost = (ch, s, n = 1) => ({ gold: G.workGold(G.mobMoney(ch.level) * s.p * n), core: (s.core || 0) * n });
  G.stockBuy = (ch, sid, n) => {
    const s = G.STOCK_MAP[sid]; if (!s) return 'Unbekannt.';
    if (G.mat(sid) + n > s.max) return `Mehr als ${s.max} passen nicht in den Beutel.`;
    const c = G.stockCost(ch, s, n), e = G.payErr(c); if (e) return e;
    G.pay(c); G.addMat(sid, n); G.dirty(); return null;
  };
  // „Auffüllen“: Tränke und das zuletzt gewählte Gericht, das Wichtigste zuerst, so weit das Gold reicht
  G.fillList = ch => ['pheal', ch.dish || 'dkraft', 'pkraft'].map(id => [id, Math.max(0, G.STOCK_MAP[id].fill - G.mat(id))]).filter(x => x[1]);
  G.fillCost = ch => G.fillList(ch).reduce((a, [id, n]) => a + n * G.stockCost(ch, G.STOCK_MAP[id]).gold, 0);
  G.fillStock = ch => {
    let n = 0;
    for (const [id, k] of G.fillList(ch)) for (let i = 0; i < k; i++) { if (G.stockBuy(ch, id, 1)) break; n++; }
    return n;
  };
  // Gegner tragen manchmal etwas Brauchbares bei sich: Elite Tränke, Bosse auch Gerichte
  G.supDrop = (ch, m) => {
    if (!(m.elite || m.boss || m.questBoss) || Math.random() > (m.elite && !m.boss ? 0.06 : 0.25)) return;
    const l = m.boss || m.questBoss ? ['pheal', 'pkraft', 'dkraft', 'dzaeh', 'dgluck'] : ['pheal', 'pheal', 'pkraft'], s = G.STOCK_MAP[l[Math.floor(Math.random() * l.length)]];
    if (G.mat(s.id) >= s.max) return;
    G.addMat(s.id, 1); G.log(`${s.i} Erbeutet: ${s.n}`, 'loot');
  };
  // v104: Aus Proviant in fünf Stufen werden Gerichte und Tränke
  G.migrateSup = a => {
    const M = a.mats || {}; let n = 0;
    for (let t = 1; t <= 5; t++) { n += M['prov' + t] || 0; delete M['prov' + t]; }
    if (a.settings) delete a.settings.autoStock; // nachgekauft wird jetzt mit „Auffüllen“
    if (!n) return;
    M.dkraft = Math.min(5, (M.dkraft || 0) + n); M.pheal = Math.min(10, (M.pheal || 0) + n * 3); M.pkraft = Math.min(10, (M.pkraft || 0) + n);
    (a.events || (a.events = [])).push({ t: Date.now(), c: 'sys', who: '', m: `🍲 Dein Proviant ist jetzt aufgeteilt: ${M.dkraft} Krafteintopf, ${M.pheal} Heiltränke und ${M.pkraft} Krafttränke. Du findest sie im Kampffenster unter deinen Fähigkeiten.` });
  };
  // Alte Vorräte (Tränke, Elixiere, Wetzsteine, Zauberöl, Essen) werden zu Proviant derselben Stufe
  G.migrateStock = a => {
    const M = a.mats || {}, W = { hp: 0.5, mp: 0.5, elx: 1.5, stone: 1.2, oil: 1.2, ffeast: 1.2 }, sum = {}; let n = 0;
    for (const k of Object.keys(M)) { const m = /^(hp|mp|elx|stone|oil|ffeast)(\d)$/.exec(k); if (!m) continue; sum[m[2]] = (sum[m[2]] || 0) + (M[k] || 0) * W[m[1]]; delete M[k]; }
    for (const t in sum) { const x = Math.ceil(sum[t] / 5); if (x > 0) { M['prov' + t] = (M['prov' + t] || 0) + x; n += x; } }
    return n;
  };

  // ---------- Bestellung: ein Teil für einen bestimmten Platz ----------
  // Grün geht immer, Blau nach einem Dungeon deiner Stufe, Episch auf Stufe 60 nach einem Raid, mit Glutkernen
  G.ORDER_CATS = ['weapon', 'head', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet', 'neck', 'ring', 'trinket'];
  G.ORDER_Q = [
    { q: 2, n: 'Grün', ilvl: 1, gold: 30, raw: 6, ess: 0 },
    { q: 3, n: 'Blau', ilvl: 3, gold: 120, raw: 10, ess: 4 },
    { q: 4, n: 'Episch', ilvl: 0, gold: 400, raw: 40, ess: 20, core: 4 }
  ];
  // Blau: ein Dungeon, dessen Stufen bis an deine heranreichen, ist geschafft
  G.orderBlueDun = ch => G.DUNGEONS.filter(d => d.lv[1] >= Math.min(ch.level, G.MAX_LEVEL) - 8 && d.lv[0] <= ch.level + 2).sort((a, b) => a.lv[0] - b.lv[0]);
  G.orderOk = (ch, o) => {
    if (o.q === 4) return ch.level < G.MAX_LEVEL ? `Ab Stufe ${G.MAX_LEVEL}.` : G.RAIDS.some(d => (ch.dfirst || {})[d.id]) ? null : 'Nach dem ersten Sieg in einem Raid.';
    if (o.q === 3) { const ds = G.orderBlueDun(ch); return ds.some(d => (ch.dfirst || {})[d.id]) ? null : ds.length ? `Nach dem ersten Sieg in ${ds[0].n}.` : 'Nach dem ersten Sieg in einem Dungeon deiner Stufe.'; }
    return null;
  };
  G.orderIlvl = (ch, o) => (o.q === 4 ? 72 : ch.level + o.ilvl) + (ch.prestige || 0) * 2;
  // Ruf macht Bestellungen für die Plätze der Fraktion günstiger (früher Rüstmeister)
  G.REP_OFF = { 3: 20, 4: 40 };
  G.repOff = cat => { const r = G.REPS.find(x => x.slots.includes(cat)); return r ? { r, off: G.REP_OFF[G.repInfo(r.id).r] || 0 } : null; };
  G.orderCost = (ch, o, cat) => { const rp = cat && G.repOff(cat), L = Math.min(ch.level, G.MAX_LEVEL), t = G.tier(L); return { gold: G.workGold(G.mobMoney(L) * o.gold * (1 - (rp ? rp.off : 0) / 100)), raw: o.raw * (o.q === 4 ? 5 : t), ess: o.ess * (o.q === 4 ? 1 : t), core: o.core || 0 }; };
  G.orderMake = (ch, cat, qi) => {
    const o = G.ORDER_Q[qi]; if (!o || !G.ORDER_CATS.includes(cat)) return 'Unbekannt.';
    const no = G.orderOk(ch, o); if (no) return no;
    if (ch.inv.length >= G.capacity(ch)) return 'Taschen voll.';
    const c = G.orderCost(ch, o, cat), e = G.payErr(c); if (e) return e;
    // Aus mehreren Entwürfen den, der dem Helden am meisten bringt
    let best = null, bs = -Infinity;
    for (let i = 0; i < 8; i++) { const it = G.fitItem(ch, { ilvl: G.orderIlvl(ch, o), q: o.q, cat }); const s = G.canUseType(ch, it) ? G.itemScore(ch, it) : -1e9; if (s > bs) { bs = s; best = it; } }
    if (!best || !G.canUseType(ch, best)) return 'Dafür findet die Werkstatt nichts Passendes.';
    G.pay(c); best.crafted = 1; best.req = Math.min(best.req || 1, ch.level);
    G.takeItem(ch, best); G.stat('crafted', 1);
    G.log(`⚒️ Bestellt: <span class="q${best.q}">${G.esc(best.n)}</span>`, 'loot', 'imp');
    G.recalc(); G.save(); G.dirty(); return null;
  };

  // ---------- Edelsteine schleifen ----------
  G.gemTier = L => (L >= 58 ? 3 : L >= 40 ? 2 : 1);
  G.gemCost = (ch, id) => {
    if (G.isMeta(id)) return { gold: G.workGold(G.mobMoney(60) * 60), raw: 30, ess: 20, core: 1 };
    const t = +id.slice(-1), L = Math.min(ch.level, G.MAX_LEVEL);
    return { gold: G.workGold(G.mobMoney(L) * 15 * t), raw: 5 * G.tier(L), ess: 2 * G.tier(L) };
  };
  // Angebot: die drei besten Arten für die Klasse in der Stufe des Helden, auf 60 dazu die Meister-Edelsteine
  G.gemOffer = ch => {
    if (ch.level < 20) return [];
    const t = G.gemTier(ch.level);
    const l = Object.keys(G.GEM_STATS).map(s => `gem_${s}${t}`).filter(id => G.gemScore(ch, id) > 0).sort((a, b) => G.gemScore(ch, b) - G.gemScore(ch, a)).slice(0, 3);
    return ch.level >= G.MAX_LEVEL ? l.concat(Object.keys(G.META)) : l;
  };
  G.gemCut = (ch, id) => {
    if (!G.gemOffer(ch).includes(id)) return 'Gerade nicht im Angebot.';
    const c = G.gemCost(ch, id), e = G.payErr(c); if (e) return e;
    G.pay(c); G.addMat(id, 1); G.stat('crafted', 1); G.dirty(); return null;
  };

  // ---------- Spielstand aus der Zeit der Berufe umstellen ----------
  // Rohstoffe aller Arten werden zu Rohstoffen, Verzauberstoffe zu Essenz (höhere Stufen zählen mehr)
  G.migrateProfs = a => {
    const M = a.mats || (a.mats = {});
    let raw = 0, ess = 0, gold = 0;
    for (const k of Object.keys(M)) {
      const m = /^(ore|herb|cloth|meat|fish|dust|ess|shard|tough)(\d)$/.exec(k), n = M[k] || 0; if (!m) continue;
      const t = +m[2];
      if (['ore', 'herb', 'cloth', 'meat', 'fish'].includes(m[1])) raw += n * t;
      else if (m[1] === 'dust') ess += n * t;
      else if (m[1] === 'ess') ess += n * 2 * t;
      else if (m[1] === 'shard') ess += n * 4 * t;
      else if (m[1] === 'tough') { M['elx' + t] = (M['elx' + t] || 0) + n; }
      delete M[k];
    }
    // Alte Essen-Sorten zählen als Mahlzeit, Meister-Vorräte bleiben
    for (const k of Object.keys(M)) { const m = /^(fsta|fpow)(\d)$/.exec(k); if (m) { M['ffeast' + m[2]] = (M['ffeast' + m[2]] || 0) + M[k]; delete M[k]; } }
    if (M.elxg) { M.flask = (M.flask || 0) + M.elxg; delete M.elxg; }
    if (M.ffeastg) { M.ffeast5 = (M.ffeast5 || 0) + M.ffeastg * 2; delete M.ffeastg; }
    M.raw = (M.raw || 0) + raw; M.ess = (M.ess || 0) + ess;
    // Gelernte Ränge und gekaufte Rezepte: ein Teil des Goldes zurück
    (a.chars || []).forEach(c => {
      for (const p in c.profR || {}) gold += [0, 5000, 55000, 255000][c.profR[p]] || 0;
      delete c.prof; delete c.profR; delete c.recipes; delete c.pspec; delete c.autoProf;
    });
    delete a.orders;
    a.money = (a.money || 0) + Math.round(gold / 2);
    return { raw, ess, gold: Math.round(gold / 2) };
  };
})(window.G);
