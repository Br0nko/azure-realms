// Ruhm-Stufe, Relikte und Gebietsmeisterschaft
// Sagen, Sammlung, Meisterschaft, Vermächtnis, Prüfungen, Erfolge und Turm geben Ruhmpunkte.
// Die Ruhm-Stufe ersetzt die vielen kleinen Dauerboni durch eine gemeinsame Leiter mit spürbaren Meilensteinen.
(function (G) {
  // ---------- Ruhmpunkte ----------
  G.FAME = { per: 10, saga: 10, path2: 5, relic: 3, curio: 1, set: 5, mast: 5, legacy: 6, trial: 10, rep3: 2, rep4: 5, tower: 3, towerMax: 30 };
  G.fameSources = () => {
    const A = G.acc, F = G.FAME, AS = A.saga || {}, AP = A.sagaPath || {};
    const sagas = G.SAGAS.filter(S => AS[S.id]).length, paths2 = G.SAGAS.filter(S => AP[S.id] && AP[S.id].a && AP[S.id].b).length;
    const rl = G.SAGAS.reduce((s, S) => s + (AS[S.id] ? G.relicLv(S.id) - 1 : 0), 0);
    const cur = Object.keys(G.curios()).filter(id => G.CURIO[id]).length, sets = G.CURIO_SETS.filter(G.curioDone).length;
    const mast = G.MAST_Z.filter(z => (A.mast || {})[z.id]).length;
    const leg = Object.keys(A.legacy || {}).filter(c => G.LEGACY[c]).length, tri = Object.keys(A.trials || {}).filter(id => G.TRIALS[id]).length;
    const ach = G.achPoints(), achMax = G.achList().reduce((s, a) => s + G.achFame(a), 0);
    const rep = G.REPS.reduce((s, r) => { const k = G.repInfo(r.id).r; return s + (k >= 4 ? F.rep4 : k >= 3 ? F.rep3 : 0); }, 0), tw = Math.min(F.towerMax, Math.floor((A.towerBest || 0) / 10) * F.tower);
    return [
      { id: 'saga', i: '📖', n: 'Heldensagen', p: sagas * F.saga + paths2 * F.path2, max: G.SAGAS.length * (F.saga + F.path2), d: `${F.saga} je Saga, ${F.path2} für den zweiten Weg`, go: 'map|saga' },
      { id: 'relic', i: '🔮', n: 'Relikte', p: rl * F.relic, max: G.SAGAS.length * (G.RELIC_MAX - 1) * F.relic, d: `${F.relic} je Reliktstufe aus dem Epilog`, go: 'map|saga' },
      { id: 'curio', i: '🏺', n: 'Sammlung', p: cur * F.curio + sets * F.set, max: G.CURIO_N * F.curio + G.CURIO_SETS.length * F.set, d: `${F.curio} je Stück, ${F.set} je volle Sammlung`, go: 'fame|curio' },
      { id: 'mast', i: '🗺️', n: 'Gebietsmeisterschaft', p: mast * F.mast, max: G.MAST_Z.length * F.mast, d: `${F.mast} je gemeistertes Gebiet`, go: 'map|zone' },
      { id: 'legacy', i: '🏛️', n: 'Vermächtnis', p: leg * F.legacy, max: Object.keys(G.LEGACY).length * F.legacy, d: `${F.legacy} je Klasse auf Stufe ${G.MAX_LEVEL}`, go: 'fame|prestige' },
      { id: 'trial', i: '🏵️', n: 'Prüfungen', p: tri * F.trial, max: Object.keys(G.TRIALS).length * F.trial, d: `${F.trial} je bestandene Prüfung`, go: 'fame|prestige' },
      { id: 'ach', i: '🏅', n: 'Erfolge', p: ach, max: achMax, d: '1 bis 3 je Erfolg', go: 'fame|ach' },
      { id: 'rep', i: '🤝', n: 'Ruf', p: rep, max: G.REPS.length * F.rep4, d: `${F.rep3} ab Respektvoll, ${F.rep4} bei Ehrfürchtig je Fraktion`, go: 'fame|rep' },
      { id: 'tower', i: '🗼', n: 'Turm', p: tw, max: F.towerMax, d: `${F.tower} je 10 Etagen Rekord`, go: 'map|tower' }
    ];
  };
  G.famePts = () => G.fameSources().reduce((s, x) => s + x.p, 0);
  G.fameMax = () => G.fameSources().reduce((s, x) => s + x.max, 0);
  // Gespeicherte Stufe: schnell für die Werte, aktualisiert alle paar Sekunden
  G.fameLv = () => (G.acc && G.acc.fameLv) || 0;

  // Je Stufe +1 % Erfahrung und Gold; dazu feste Meilensteine
  G.FAME_M = [
    { lv: 2, n: 'Weite Taschen', fx: { bagSlots: 4 } },
    { lv: 4, n: 'Ruf der Klinge', fx: { dmgPct: 3 } },
    { lv: 5, n: 'Erste Wahl', pick: 0 },
    { lv: 6, n: 'Zähigkeit', fx: { hpPct: 3 } },
    { lv: 8, n: 'Glückliches Händchen', fx: { dropPct: 5 } },
    { lv: 10, n: 'Zweiter Reliktplatz', d: 'Zwei Relikte zugleich tragen', relic: 1 },
    { lv: 11, n: 'Zweite Wahl', pick: 1 },
    { lv: 12, n: 'Tiefere Taschen', fx: { bagSlots: 4 } },
    { lv: 14, n: 'Waffenruhm', fx: { dmgPct: 3 } },
    { lv: 16, n: 'Guter Tausch', d: 'Rohstoffe 4 gegen 2 statt 5 gegen 2 tauschen', swap: 4 },
    { lv: 17, n: 'Dritte Wahl', pick: 2 },
    { lv: 18, n: 'Eiserner Wille', fx: { hpPct: 3 } },
    { lv: 20, n: 'Heldenhaft', fx: { allPct: 2 } },
    { lv: 22, n: 'Schatzspürer', fx: { dropPct: 5 } },
    { lv: 25, n: 'Truhenglück', fx: { chestPct: 25 } },
    { lv: 27, n: 'Vierte Wahl', pick: 3 },
    { lv: 28, n: 'Kampferprobt', fx: { dmgPct: 3, hpPct: 3 } },
    { lv: 32, n: 'Dritter Reliktplatz', d: 'Drei Relikte zugleich tragen', relic: 1 },
    { lv: 36, n: 'Legendär', fx: { allPct: 2 } },
    { lv: 40, n: 'Glanz der Helden', fx: { dropPct: 5, dmgPct: 3 } },
    { lv: 45, n: 'Unsterblicher Ruf', fx: { hpPct: 3, dmgPct: 3 } },
    { lv: 50, n: 'Lebende Legende', fx: { allPct: 5 } }
  ];
  // Wahl-Meilensteine: eine von drei Wirkungen (früher Paragon-Meilensteine), gilt für alle Helden
  G.fameChoice = m => { const c = (G.acc.fameCh || {})[m.lv]; return m.pick >= 0 && c >= 0 ? G.MILE[m.pick][c] : null; };
  G.fameChOpen = () => G.FAME_M.filter(m => m.pick >= 0 && G.fameLv() >= m.lv && !G.fameChoice(m)).length;
  G.fameChPick = (lv, i) => {
    const m = G.FAME_M.find(x => x.lv === lv && x.pick >= 0); if (!m || G.fameLv() < lv || !G.MILE[m.pick][i]) return;
    (G.acc.fameCh || (G.acc.fameCh = {}))[lv] = i; G.recalc(); G.dirty();
  };
  G.fameMsDesc = m => {
    if (m.pick >= 0) { const o = G.fameChoice(m); return o ? `${o.n}: ${G.fxDesc(o.fx)}` : `Wähle: ${G.MILE[m.pick].map(o => o.n).join(', ')}`; }
    return m.d || G.fxDesc(m.fx);
  };
  G.fameFx = () => {
    const L = G.fameLv(), fx = {}; if (!L) return fx;
    fx.xpPct = L; fx.goldPct = L;
    G.FAME_M.forEach(m => { const f = m.pick >= 0 ? (G.fameChoice(m) || {}).fx : m.fx; if (L >= m.lv && f) for (const k in f) fx[k] = (fx[k] || 0) + f[k]; });
    return fx;
  };
  G.fameBags = () => G.FAME_M.filter(m => G.fameLv() >= m.lv && m.fx && m.fx.bagSlots).reduce((s, m) => s + m.fx.bagSlots, 0);
  G.fameNext = () => G.FAME_M.find(m => m.lv > G.fameLv()) || null;
  // Alle paar Sekunden: Meisterschaft, Turm-Rekord, Stufe und Meilensteine nachführen
  G.fameCheck = ch => {
    const A = G.acc; if (!A) return;
    if (ch) G.mastQuests(ch);
    G.mastCheck();
    A.towerBest = Math.max(A.towerBest || 0, ...A.chars.map(c => (c.tower && c.tower.best) || 0));
    const lv = Math.floor(G.famePts() / G.FAME.per), was = A.fameLv || 0, first = A.fameLv === undefined;
    const sw = G.FAME_M.filter(m => m.swap && lv >= m.lv).pop(); G.SWAP[0] = sw ? sw.swap : 5;
    if (lv === was) return;
    A.fameLv = lv;
    if (lv > was && !first) {
      const ms = G.FAME_M.filter(m => m.lv > was && m.lv <= lv);
      G.log(`🌟 Ruhm-Stufe <b>${lv}</b>: +${lv} % Erfahrung und Gold für alle Helden.${ms.map(m => ` <b>${m.n}</b>: ${G.fameMsDesc(m)}.`).join('')}`, 'lvl', 'imp');
      if (!G.quiet && G.UI && G.UI.toast) G.UI.toast(`🌟 Ruhm-Stufe ${lv}${ms.length ? `: ${ms[ms.length - 1].n}` : ''}`);
      !G.quiet && G.sfx && G.sfx('ach');
    }
    G.recalc && G.recalc(); G.dirty && G.dirty();
  };

  // ---------- Relikte: der Lohn der Sagen, ohne Werte, nur mit Wirkung ----------
  G.RELIC_MAX = 5; G.RELIC_STEP = 0.25;
  G.relicLv = id => Math.min(G.RELIC_MAX, ((G.acc && G.acc.relicLv) || {})[id] || 1);
  G.relicOwned = rid => { const [id, p] = String(rid).split(':'); return !!(G.SAGA_MAP[id] && G.SAGA_MAP[id].rw[p] && G.sagaGot(id, p)); };
  G.relicOf = rid => { const [id, p] = String(rid).split(':'), S = G.SAGA_MAP[id]; return S && S.rw[p] ? { rid, id, p, S, R: S.rw[p], lv: G.relicLv(id) } : null; };
  G.relicFx = rid => {
    const r = G.relicOf(rid), fx = {}; if (!r) return fx;
    const m = 1 + G.RELIC_STEP * (r.lv - 1);
    // Glatte Werte: ab 5 ganze Zahlen, darunter halbe Schritte
    for (const k in r.R.fx) { const v = r.R.fx[k] * m; fx[k] = v >= 5 ? Math.round(v) : Math.round(v * 2) / 2; }
    return fx;
  };
  G.relicList = () => { const out = []; G.SAGAS.forEach(S => ['a', 'b'].forEach(p => { if (G.sagaGot(S.id, p)) out.push(G.relicOf(S.id + ':' + p)); })); return out; };
  G.relicSlots = () => 1 + G.FAME_M.filter(m => m.relic && G.fameLv() >= m.lv).length;
  G.relicsOn = ch => ((ch && ch.relics) || []).filter(G.relicOwned).slice(0, G.relicSlots());
  G.relicAllFx = ch => { const fx = {}; G.relicsOn(ch).forEach(r => { const f = G.relicFx(r); for (const k in f) fx[k] = (fx[k] || 0) + f[k]; }); return fx; };
  // Anlegen oder ablegen; je Saga nur ein Relikt zugleich
  G.relicToggle = (ch, rid) => {
    if (!G.relicOwned(rid)) return 'Dieses Relikt hast du noch nicht.';
    const on = G.relicsOn(ch), id = rid.split(':')[0];
    if (on.includes(rid)) ch.relics = on.filter(r => r !== rid);
    else {
      let L = on.filter(r => r.split(':')[0] !== id);
      if (L.length >= G.relicSlots()) return G.relicSlots() === 1 ? 'Dein Reliktplatz ist belegt. Lege zuerst das getragene Relikt ab.' : `Alle ${G.relicSlots()} Reliktplätze sind belegt. Lege zuerst eines ab.`;
      L.push(rid); ch.relics = L;
    }
    G.recalc(); G.save(); G.dirty(); return null;
  };
  // Neues Relikt: in einen freien Platz, sonst bleibt es in der Sammlung
  G.relicGain = (ch, rid) => {
    const on = G.relicsOn(ch), id = rid.split(':')[0];
    if (on.includes(rid)) return true;
    const same = on.find(r => r.split(':')[0] === id);
    if (same) return false;
    if (on.length < G.relicSlots()) { ch.relics = on.concat(rid); G.recalc(); return true; }
    return false;
  };

  // ---------- Gebietsmeisterschaft ----------
  G.MAST_Z = G.ZONES.filter(z => !z.hard);
  G.MAST_FX = { gather: 25, chest: 50, gold: 10 };
  G.mastDesc = () => `+${G.MAST_FX.gather} % Sammeln, Truhen ${G.MAST_FX.chest} % öfter, +${G.MAST_FX.gold} % Gold`;
  const baseOf = id => { const z = G.ZONE_MAP[id]; return z ? z.base || z.id : id; };
  G.mastParts = z => {
    const A = G.acc, cs = G.curiosAt(z.id), ck = cs.filter(c => G.curioHas(c.id)).length;
    return [
      { i: '📜', n: 'Alle Quests', s: 'Quests', ok: !!(A.zq || {})[z.id] },
      { i: '⭐', n: z.rare ? `${z.rare} besiegt` : 'Seltener Gegner besiegt', s: 'Seltener', ok: ((A.rares || {})[z.id] || 0) > 0 },
      { i: '🎯', n: 'Ein Kopfgeld auf den Seltenen', s: 'Kopfgeld', ok: ((A.zb || {})[z.id] || 0) > 0 },
      { i: '🏺', n: cs.length ? `Sammelstücke ${ck}/${cs.length}` : 'Sammelstücke', s: 'Stücke', ok: ck >= cs.length }
    ];
  };
  G.mastDone = id => !!((G.acc && G.acc.mast) || {})[baseOf(id)];
  G.mastHere = ch => !!(ch && ch.loc.type === 'zone' && G.mastDone(ch.loc.id));
  G.mastQuests = ch => {
    const A = G.acc; A.zq = A.zq || {};
    G.MAST_Z.forEach(z => { if (!A.zq[z.id] && G.questsDone(ch, z)) A.zq[z.id] = 1; });
  };
  G.mastBounty = id => { const A = G.acc, b = baseOf(id); A.zb = A.zb || {}; A.zb[b] = (A.zb[b] || 0) + 1; };
  G.mastCheck = () => {
    const A = G.acc; A.mast = A.mast || {};
    G.MAST_Z.forEach(z => {
      if (A.mast[z.id] || !G.mastParts(z).every(x => x.ok)) return;
      A.mast[z.id] = Date.now();
      G.log(`🗺️ <b>${G.esc(z.n)}</b> gemeistert! Dort gilt jetzt: ${G.mastDesc()}. +${G.FAME.mast} Ruhm.`, 'lvl', 'imp');
      if (!G.quiet && G.UI && G.UI.toast) G.UI.toast(`🗺️ ${z.n} gemeistert!`);
    });
  };
})(window.G);
