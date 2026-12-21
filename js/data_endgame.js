// Endgame: Set-Items, Ruf, Erfolge, Statistik, Hinweise, Icons
(function (G) {
  // ---------- Set-Items ----------
  // Stufe 0: Schwarzfelsspitze & Frostweh, Stufe 1: Flammenherz, Stufe 2: Sturmthron
  G.SET_SRC = { schwarzspitze: 0, frostweh: 0, flammenherz: 1, sturmthron: 2 };
  const SET_NAMES = {
    warrior: ['der Tapferkeit', 'der Macht', 'des Sturmzorns'],
    paladin: ['des Lichtbringers', 'der Rechtschaffenheit', 'des Morgenlichts'],
    hunter: ['des Fährtenlesers', 'des Raubtiers', 'des Drachenjägers'],
    rogue: ['der Schatten', 'des Nachtschleichers', 'der Klingentänzer'],
    priest: ['der Andacht', 'der Prophezeiung', 'der Erhabenheit'],
    shaman: ['der Elemente', 'der Erdenwut', 'der Sturmrufer'],
    mage: ['der Magie', 'des Arkanisten', 'des Sternenwebers'],
    warlock: ['der Finsternis', 'des Teufelsherzens', 'der Verdammnis'],
    druid: ['der Wildnis', 'des Hains', 'des Sturmhains']
  };
  const PIECE = { head: 'Helm', shoulder: 'Schulterstücke', chest: 'Brustschutz', wrist: 'Armschienen', hands: 'Handschuhe', waist: 'Gürtel', legs: 'Beinschützer', feet: 'Stiefel' };
  const PRIM = { warrior: 'strPct', hunter: 'agiPct', rogue: 'agiPct', priest: 'intPct', mage: 'intPct', warlock: 'intPct' };
  const CASTER = { priest: 1, mage: 1, warlock: 1 };
  G.SETS = []; G.SET_MAP = {};
  for (const cls in SET_NAMES) {
    SET_NAMES[cls].forEach((suf, t) => {
      const k = t + 1;
      const two = PRIM[cls] ? { [PRIM[cls]]: 2 * k, hpPct: 2 * k } : { allPct: 1.5 * k, hpPct: 2 * k };
      const four = CASTER[cls] ? { spellCritAdd: k, regenPct: 10 * k } : cls === 'warrior' || cls === 'paladin' ? { critAdd: k, armorPct: 5 * k } : { critAdd: k, hitAdd: 0.5 * k };
      const six = { dmgPct: 3 + 2 * k, dmgTakenPct: -2 * k };
      const s = { id: `${cls}_${t}`, cls, t, n: `Set ${suf} (T${t})`, suf, bonus: [{ n: 2, fx: two }, { n: 4, fx: four }, { n: 6, fx: six }] };
      G.SETS.push(s); G.SET_MAP[s.id] = s;
    });
  }
  // ---------- Instanz-Sets: Ausrüstung aus jedem Dungeon und Schlachtzug ----------
  // Fünf Teile (Rüstung, Umhang, Schmuck). (2) Werte, (3) besonderer Effekt, (5) stärkere Wirkung.
  // Die Boni wirken auf jeder Stufe: Sie gleichen die niedrigere Gegenstandsstufe alter Teile aus.
  const ISET = {
    glutklamm: ['der Glut', ['hands', 'feet', 'waist', 'ring', 'neck'], { critAdd: 1, hpPct: 3 }, { ignitePct: 20 }, { critDmg: 12, ignitePct: 15 }],
    kohle: ['des Grubenvogts', ['head', 'wrist', 'hands', 'trinket', 'back'], { armorPct: 6, hpPct: 3 }, { openShieldPct: 12 }, { armorPct: 10, guardCh: 5 }],
    schattenzahn: ['des Schattenfürsten', ['shoulder', 'chest', 'back', 'ring', 'neck'], { dmgPct: 2, hpPct: 3 }, { killHealPct: 8 }, { leechPct: 3, killHastePct: 8 }],
    klingen: ['des Kerkermeisters', ['legs', 'hands', 'wrist', 'trinket', 'ring'], { critAdd: 1, hpPct: 3 }, { execPct: 15 }, { critAdd: 2, execPct: 10 }],
    dornen: ['des Dornenkrals', ['chest', 'legs', 'feet', 'neck', 'back'], { armorPct: 6, hpPct: 3 }, { thornsPct: 25 }, { thornsPct: 25, dmgTakenPct: -4 }],
    kloster: ['der Asche', ['head', 'shoulder', 'waist', 'ring', 'trinket'], { dmgPct: 2, hpPct: 3 }, { killHastePct: 12 }, { hastePct: 4, rampPct: 1 }],
    uldarin: ['von Uldarin', ['chest', 'wrist', 'feet', 'neck', 'trinket'], { armorPct: 6, hpPct: 4 }, { guardCh: 8 }, { guardCh: 6, hpPct: 5 }],
    tempel: ['der Tiefe', ['head', 'legs', 'hands', 'ring', 'back'], { dmgPct: 3, hpPct: 4 }, { leechPct: 4 }, { leechPct: 3, hpRegPct: 1 }],
    schwarzspitze: ['der Schwarzfelsspitze', ['shoulder', 'waist', 'feet', 'neck', 'ring'], { dmgPct: 3, hpPct: 4 }, { packPct: 15, bossPct: 5 }, { dmgPct: 5, bossPct: 5 }],
    frostweh: ['von Frostweh', ['head', 'chest', 'wrist', 'trinket', 'back'], { critAdd: 2, hpPct: 4 }, { secondWind: 25 }, { cheatPct: 20, magicDrPct: 8 }],
    flammenherz: ['des Flammenherzens', ['hands', 'legs', 'back', 'neck', 'trinket'], { dmgPct: 4, hpPct: 5 }, { splashPct: 25, critHastePct: 8 }, { splashPct: 15, dmgPct: 5 }],
    sturmthron: ['des Sturmdrachen', ['shoulder', 'feet', 'back', 'ring', 'neck'], { dmgPct: 5, hpPct: 5 }, { cheatPct: 30, bossPct: 6 }, { bossPct: 8, critDmg: 15 }]
  };
  G.ISLOT = Object.assign({ neck: 'Halskette', ring: 'Ring', trinket: 'Talisman', back: 'Umhang' }, PIECE);
  G.ISET_MAP = {};
  for (const id in ISET) {
    const [suf, slots, two, three, five] = ISET[id];
    const s = { id: 'i_' + id, inst: id, n: `Rüstzeug ${suf}`, suf, size: slots.length, slots, bonus: [{ n: 2, fx: two }, { n: 3, fx: three }, { n: 5, fx: five }] };
    G.SETS.push(s); G.SET_MAP[s.id] = s; G.ISET_MAP[id] = s;
  }
  // Rüstzeug fällt nur in Dungeons ohne Klassen-Set: je Instanz genau ein Set (alte Teile behalten ihre Boni)
  G.isetDrop = id => (G.SET_SRC[id] === undefined && G.ISET_MAP[id]) || null;
  G.setOn = () => true;  // Zählt angelegte Teile; bei Instanz-Sets zählt jede Art (Halskette, Ring, Talisman) nur einmal
  G.setCounts = ch => {
    const r = {}, seen = {};
    for (const s of G.SLOTS) {
      const it = ch.eq[s]; if (!it || !it.set) continue;
      if (it.set.startsWith('i_')) { const b = s.replace(/\d$/, ''), k = it.set + b, st = G.SET_MAP[it.set]; if (seen[k] || (st && !st.slots.includes(b))) continue; seen[k] = 1; }
      r[it.set] = (r[it.set] || 0) + 1;
    }
    return r;
  };
  // Welche Teile eines Instanz-Sets besitzt der Charakter (angelegt oder in den Taschen)?
  G.isetOwned = (ch, sid) => { const o = {}; G.SLOTS.map(s => ch.eq[s]).concat(ch.inv).forEach(it => { if (it && it.set === sid) o[it.slot.replace(/\d$/, '')] = Math.max(o[it.slot.replace(/\d$/, '')] || 0, it.ilvl); }); return o; };
  G.instKeep = (ch, it) => { const b = it.slot.replace(/\d$/, ''); return !G.SLOTS.map(s => ch.eq[s]).concat(ch.inv).some(x => x && x !== it && x.set === it.set && x.slot.replace(/\d$/, '') === b && x.ilvl >= it.ilvl); };
  G.genInstItem = (ch, d, ilvl, q) => {
    const s = G.ISET_MAP[d.id]; if (!s) return null;
    const own = G.isetOwned(ch, s.id), miss = s.slots.filter(x => !own[x]);
    const slot = miss.length && G.chance(0.7) ? G.pick(miss) : G.pick(s.slots);
    const type = PIECE[slot] ? slot + ':' + G.bestArmor(G.CLASSES[ch.cls], ch.level) : slot;
    const it = G.fitItem(ch, { ilvl, q, type }); if (!it) return null;
    it.n = `${G.ISLOT[slot]} ${s.suf}`; it.set = s.id;
    return it;
  };
  G.instDrop = (ch, d, ilvl, sum) => {
    if (!G.isetDrop(d.id) || !G.chance(d.raid ? 0.25 : 0.2)) return;
    const it = G.genInstItem(ch, d, ilvl, d.raid ? 4 : 3); if (it) G.gainItem(ch, it, sum);
  };
  G.genSetItem = (ch, t, ilvl, q) => {
    const set = G.SET_MAP[`${ch.cls}_${t}`];
    const slot = G.pick(G.ARMOR_SLOTS);
    const type = G.bestArmor(G.CLASSES[ch.cls], 60);
    const it = G.genItem({ ilvl: ilvl + 2, q, type: slot + ':' + type, cls: ch.cls });
    it.n = `${PIECE[slot]} ${set.suf}`;
    it.set = set.id;
    return it;
  };
  G.setTooltip = (ch, it) => {
    const s = G.SET_MAP[it.set]; if (!s) return '';
    const have = G.setCounts(ch)[s.id] || 0;
    if (s.inst) {
      const eqd = new Set(G.SLOTS.filter(x => ch.eq[x] && ch.eq[x].set === s.id).map(x => x.replace(/\d$/, '')));
      const pieces = s.slots.map(x => `<span class="${eqd.has(x) ? 'good' : 'muted'}">${G.ISLOT[x]}</span>`).join(', ');
      const bon = s.bonus.map(b => `<div class="line ${have >= b.n ? 'good' : 'muted'}">(${b.n}) Set: ${G.fxDesc(b.fx)}</div>`).join('');
      return `<hr><div class="line gold">${s.n} (${have}/${s.size})</div><div class="small">${pieces}</div>${bon}<div class="small muted">Aus: ${G.esc(G.DUNGEON_MAP[s.inst].n)} · wirkt auf jeder Stufe</div>`;
    }
    const owned = new Set(G.SLOTS.filter(x => ch.eq[x] && ch.eq[x].set === s.id).map(x => x));
    const pieces = G.ARMOR_SLOTS.map(x => `<span class="${owned.has(x) ? 'good' : 'muted'}">${PIECE[x]}</span>`).join(', ');
    const bon = s.bonus.map(b => `<div class="line ${have >= b.n ? 'good' : 'muted'}">(${b.n}) Set: ${G.fxDesc(b.fx)}</div>`).join('');
    return `<hr><div class="line gold">${s.n} (${have}/8)</div><div class="small">${pieces}</div>${bon}`;
  };

  // ---------- Ruf ----------
  G.REPS = [
    { id: 'wild', n: 'Wächter der Wildnis', i: '🌲', d: 'Questgebiete bis Stufe 30', fx: { xpPct: 5 }, slots: ['back', 'neck', 'ring'] },
    { id: 'dawn', n: 'Orden der Morgenwacht', i: '🌅', d: 'Questgebiete ab Stufe 30', fx: { goldPct: 5 }, slots: ['trinket', 'waist', 'feet'] },
    { id: 'silver', n: 'Silberne Wacht', i: '🛡️', d: 'Alle Dungeons', fx: { dropPct: 5 }, slots: ['weapon', 'hands', 'shoulder'] },
    { id: 'ember', n: 'Zirkel der Glut', i: '🔥', d: 'Schlachtzüge', fx: { dmgPct: 2 }, slots: ['head', 'chest', 'legs'] }
  ];
  G.REP_MAP = {}; G.REPS.forEach(r => (G.REP_MAP[r.id] = r));
  G.REP_RANKS = [[0, 'Neutral'], [3000, 'Freundlich'], [9000, 'Wohlwollend'], [21000, 'Respektvoll'], [42000, 'Ehrfürchtig']];
  G.repRank = v => { let r = 0; G.REP_RANKS.forEach(([t], i) => { if (v >= t) r = i; }); return r; };
  G.repInfo = id => {
    const v = G.acc.rep[id] || 0, r = G.repRank(v);
    const lo = G.REP_RANKS[r][0], hi = r < 4 ? G.REP_RANKS[r + 1][0] : lo;
    return { v, r, n: G.REP_RANKS[r][1], cur: v - lo, need: hi - lo };
  };
  G.gainRep = (id, n) => {
    if (!id || n <= 0) return;
    const before = G.repRank(G.acc.rep[id] || 0);
    G.acc.rep[id] = Math.min(42000, (G.acc.rep[id] || 0) + n);
    const after = G.repRank(G.acc.rep[id]);
    if (after > before) { G.log(`🎖️ ${G.REP_MAP[id].n}: ${G.REP_RANKS[after][1]}!`, 'lvl'); G.toast(`${G.REP_MAP[id].n}: ${G.REP_RANKS[after][1]}`); if (after === 2) G.recalc(); }
  };
  G.repFor = ch => {
    if (ch.loc.type === 'zone') { const z = G.ZONE_MAP[ch.loc.id]; return (z.lv0 || z.lv)[1] <= 30 ? 'wild' : 'dawn'; }
    return ch.loc.type === 'raid' ? 'ember' : 'silver';
  };
  G.repFx = () => {
    const fx = {};
    if (!G.acc || !G.acc.rep) return fx;
    G.REPS.forEach(r => { if (G.repRank(G.acc.rep[r.id] || 0) >= 2) for (const k in r.fx) fx[k] = (fx[k] || 0) + r.fx[k]; });
    return fx;
  };
  G.REP_SHOP = [{ r: 3, q: 3, ilvl: 62, price: 500000, n: 'Rare Ausrüstung' }, { r: 4, q: 4, ilvl: 72, price: 3000000, n: 'Epische Ausrüstung' }];
  G.buyRepItem = (ch, rid, slot, tier) => {
    const s = G.REP_SHOP[tier], info = G.repInfo(rid);
    if (info.r < s.r) return 'Ruf zu niedrig.';
    if (G.acc.money < s.price) return 'Nicht genug Gold.';
    if (ch.inv.length >= G.capacity(ch)) return 'Taschen sind voll.';
    G.acc.money -= s.price;
    const it = G.genItem({ ilvl: s.ilvl, q: s.q, cat: slot, cls: ch.cls });
    it.n += ` (${G.REP_MAP[rid].n})`;
    it.req = Math.min(it.req, 60);
    ch.inv.push(it);
    G.log(`Gekauft: <span class="q${it.q}">${G.esc(it.n)}</span>`, 'loot');
    G.autoEquipInv(ch);
    G.dirty();
    return null;
  };

  // ---------- Statistik ----------
  G.stat = (k, v) => {
    if (!G.acc || !G.acc.stats) return;
    G.acc.stats[k] = (G.acc.stats[k] || 0) + v;
  };
  G.statLoot = it => {
    if (!G.acc || it.k === 'junk' || it.k === 'bag') return;
    const st = G.acc.stats;
    st.loot[it.q] = (st.loot[it.q] || 0) + 1;
    if (!st.best || it.q > st.best.q || (it.q === st.best.q && it.ilvl > st.best.ilvl)) st.best = { n: it.n, q: it.q, ilvl: it.ilvl };
  };

  // ---------- Hinweise (Browser-Benachrichtigungen) ----------
  G.notify = (title, body) => {
    try {
      if (G.quiet || !G.acc || !G.acc.settings.notify || !document.hidden) return;
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      new Notification(title, { body, icon: 'icon.svg', tag: 'azure-' + title });
    } catch (e) { /* ignorieren */ }
  };

  // ---------- Erfolge ----------
  const anyChar = f => G.acc.chars.some(f);
  const A = [];
  const ach = (id, n, d, p, f) => A.push({ id, n, d, p, f });
  [[100, 'Erste Schritte'], [1000, 'Monsterjäger'], [10000, 'Schlächter'], [50000, 'Legende der Klinge']].forEach(([n, t]) => ach('kills' + n, t, `Besiege ${G.fmt(n)} Gegner mit allen Helden.`, 10, () => (G.acc.stats.kills || 0) >= n));
  [10, 20, 30, 40, 50, 60].forEach(L => ach('lvl' + L, `Stufe ${L}`, `Erreiche mit einem Helden Stufe ${L}.`, 10, () => anyChar(c => (c.maxLevel || c.level) >= L)));
  [[1, 'Wiedergeboren'], [5, 'Ewiger Kreislauf'], [10, 'Unsterblich']].forEach(([n, t]) => ach('pres' + n, t, `Erreiche Prestige-Rang ${n}.`, n >= 5 ? 20 : 10, () => anyChar(c => (c.prestige || 0) >= n)));
  [[1e6, '100 Gold'], [1e7, '1.000 Gold'], [1e8, '10.000 Gold']].forEach(([n, t], i) => ach('gold' + i, t, `Verdiene insgesamt ${t}.`, 10, () => (G.acc.stats.gold || 0) >= n));
  ach('prof300', 'Meister des Handwerks', 'Bringe einen Beruf auf 300.', 10, () => anyChar(c => Object.values(c.prof).some(v => v >= 300)));
  ach('epic', 'Lila Glanz', 'Finde einen epischen Gegenstand.', 10, () => (G.acc.stats.loot[4] || 0) > 0);
  ach('legend', 'Legendär!', 'Finde einen legendären Gegenstand.', 25, () => (G.acc.stats.loot[5] || 0) > 0);
  ach('hero5', 'Heroisch +5', 'Schließe einen Dungeon auf Heroisch +5 ab.', 10, () => anyChar(c => Object.values(c.hmax || {}).some(v => v > 5)));
  ach('hero10', 'Heroisch +10', 'Schließe einen Dungeon auf Heroisch +10 ab.', 20, () => anyChar(c => Object.values(c.hmax || {}).some(v => v > 10)));
  ach('exalted', 'Ehrfürchtig', 'Erreiche bei einer Fraktion „Ehrfürchtig“.', 20, () => Object.values(G.acc.rep).some(v => v >= 42000));
  ach('alts', 'Familienbande', 'Bringe drei Helden auf Stufe 60.', 20, () => G.acc.chars.filter(c => (c.maxLevel || c.level) >= 60).length >= 3);
  ach('mount', 'Hoch zu Ross', 'Kaufe ein Reittier.', 10, () => anyChar(c => (c.mount || 0) >= 1));
  ach('mount2', 'Episch unterwegs', 'Kaufe ein episches Reittier.', 20, () => anyChar(c => (c.mount || 0) >= 2));
  ach('set6', 'Komplett ausgestattet', 'Trage 6 Teile eines Sets.', 10, () => anyChar(c => Object.values(G.setCounts(c)).some(v => v >= 6)));
  ach('deaths100', 'Stehaufmännchen', 'Erleide 100 Niederlagen.', 10, () => (G.acc.stats.deaths || 0) >= 100);
  const sagaN = () => Object.keys(G.acc.saga || {}).length, pathN = () => Object.values(G.acc.sagaPath || {}).reduce((s, o) => s + Object.keys(o).length, 0);
  const setsN = () => (G.CURIO_SETS ? G.CURIO_SETS.filter(G.curioDone).length : 0), curN = () => Object.keys(G.acc.curio || {}).length;
  ach('saga1', 'Sagenhaft', 'Vollende eine Heldensaga.', 10, () => sagaN() >= 1);
  ach('saga6', 'Held aller Sagen', 'Vollende alle sechs Heldensagen.', 25, () => sagaN() >= 6);
  ach('sagaboth', 'Zwei Wege', 'Vollende eine Saga auf beiden Wegen.', 15, () => Object.values(G.acc.sagaPath || {}).some(o => o.a && o.b));
  ach('sagaall', 'Alle Wege gegangen', 'Sammle alle zwölf Relikte der Sagen.', 25, () => pathN() >= 12);
  ach('relic5', 'Erwachtes Relikt', 'Bringe ein Relikt im Epilog auf Stufe 5.', 15, () => G.relicLv && G.SAGAS.some(S => G.relicLv(S.id) >= 5));
  ach('mast1', 'Ortskundig', 'Meistere ein Gebiet.', 10, () => Object.keys(G.acc.mast || {}).length >= 1);
  ach('mastall', 'Herr der Lande', 'Meistere alle Gebiete.', 25, () => G.MAST_Z && G.MAST_Z.every(z => (G.acc.mast || {})[z.id]));
  ach('fame20', 'Ruhmreich', 'Erreiche Ruhm-Stufe 20.', 15, () => G.fameLv && G.fameLv() >= 20);
  ach('curio1', 'Sammlerglück', 'Finde dein erstes Sammelstück.', 5, () => curN() >= 1);
  ach('curioset1', 'Erste Sammlung', 'Vervollständige eine Sammlung.', 10, () => setsN() >= 1);
  ach('curioset6', 'Kuriositätenkabinett', 'Vervollständige sechs Sammlungen.', 20, () => setsN() >= 6);
  ach('curiotief', 'Trophäenjäger', 'Vervollständige die Trophäen der Tiefe.', 20, () => !!(G.CURIO_SET_MAP && G.curioDone(G.CURIO_SET_MAP.tief)));
  ach('curioall', 'Meistersammler', 'Finde alle Sammelstücke.', 30, () => G.CURIO_N && curN() >= G.CURIO_N);
  G.ACH_EXTRA = A;
  G.achList = () => {
    if (G._achFull) return G._achFull;
    const L = A.slice();
    G.DUNGEONS.forEach(d => L.push({ id: 'd_' + d.id, n: d.n, d: `Schließe „${d.n}“ ab.`, p: 10, f: () => anyChar(c => (c.clears || {})[d.id] > 0) }));
    G.RAIDS.forEach(d => L.push({ id: 'd_' + d.id, n: d.n, d: `Bezwinge den Schlachtzug „${d.n}“.`, p: 25, f: () => anyChar(c => (c.clears || {})[d.id] > 0) }));
    G.ZONES.forEach(z => L.push({ id: 'r_' + z.id, n: '⭐ ' + z.rare, d: `Besiege den seltenen Gegner ${z.rare} (${z.n}).`, p: 5, f: () => ((G.acc.rares || {})[z.id] || 0) > 0 }));
    L.push({ id: 'rare8', n: 'Großwildjäger', d: 'Besiege 8 verschiedene seltene Gegner.', p: 15, f: () => Object.keys(G.acc.rares || {}).length >= 8 });
    return (G._achFull = L);
  };
  // Anzeige: Gruppen und Fortschritt [aktuell, Ziel, Format?] je Erfolg
  G.ACH_CATS = [
    { id: 'lvl', i: '⬆️', n: 'Stufen & Rang', re: /^(lvl|pres|alts)/ },
    { id: 'fight', i: '⚔️', n: 'Kampf', re: /^(kills|deaths|hero\d)/ },
    { id: 'dung', i: '🏰', n: 'Dungeons & Schlachtzüge', re: /^d_/ },
    { id: 'rare', i: '⭐', n: 'Seltene Gegner', re: /^(r_|rare)/ },
    { id: 'saga', i: '📖', n: 'Sagen, Sammlung & Ruhm', re: /^(saga|curio|relic|mast|fame)/ },
    { id: 'own', i: '💰', n: 'Beute & Besitz', re: /./ }
  ];
  G.achCat = a => G.ACH_CATS.find(c => c.re.test(a.id));
  G.achProg = a => {
    const st = G.acc.stats, cs = G.acc.chars, num = +(/\d+$/.exec(a.id) || [0])[0], top = f => cs.reduce((m, c) => Math.max(m, f(c)), 0);
    const P = (v, max, f) => [Math.min(v, max), max, f];
    const id = a.id.replace(/\d+$/, '');
    if (a.id.startsWith('d_') || a.id.startsWith('r_')) return null;
    if (id === 'kills') return P(st.kills || 0, num);
    if (id === 'deaths') return P(st.deaths || 0, num);
    if (id === 'lvl') return P(top(c => c.maxLevel || c.level), num);
    if (id === 'pres') return P(top(c => c.prestige || 0), num);
    if (id === 'gold') return P(Math.floor((st.gold || 0) / 1e4), [100, 1000, 10000][num], v => G.fmt(v) + 'g');
    if (id === 'prof') return P(top(c => Math.max(0, ...Object.values(c.prof || {}))), num);
    if (id === 'hero') return P(top(c => Math.max(0, ...Object.values(c.hmax || {}).map(v => v - 1))), num);
    if (id === 'set') return P(top(c => Math.max(0, ...Object.values(G.setCounts(c)))), num);
    if (id === 'rare') return P(Object.keys(G.acc.rares || {}).length, num);
    if (id === 'saga') return P(Object.keys(G.acc.saga || {}).length, num);
    if (a.id === 'sagaall') return P(Object.values(G.acc.sagaPath || {}).reduce((s, o) => s + Object.keys(o).length, 0), 12);
    if (id === 'curioset') return P(G.CURIO_SETS.filter(G.curioDone).length, num);
    if (a.id === 'curioall') return P(Object.keys(G.acc.curio || {}).length, G.CURIO_N);
    if (a.id === 'curiotief') { const S = G.CURIO_SET_MAP.tief; return P(G.curioCount(S), S.items.length); }
    if (id === 'alts') return P(cs.filter(c => (c.maxLevel || c.level) >= 60).length, 3);
    if (id === 'exalted') return P(Math.max(0, ...Object.values(G.acc.rep || {})), 42000);
    return null;
  };
  // Erfolge geben direkt Ruhm: 1 bis 3 je Erfolg, je nach Schwierigkeit
  G.achFame = a => Math.max(1, Math.round(a.p / 10));
  G.achPoints = () => G.achList().reduce((s, a) => s + (G.acc.ach[a.id] ? G.achFame(a) : 0), 0);
  G.checkAch = () => {
    if (!G.acc) return;
    let got = false;
    for (const a of G.achList()) {
      if (G.acc.ach[a.id]) continue;
      let ok = false; try { ok = a.f(); } catch (e) { ok = false; }
      if (ok) {
        G.acc.ach[a.id] = Date.now(); got = true;
        G.log(`🏅 Erfolg: <b>${a.n}</b> (+${G.achFame(a)} Ruhm)`, 'lvl');
        G.toast(`🏅 Erfolg: ${a.n}`);
        G.notify('Erfolg errungen', a.n);
        G.sfx('ach');
      }
    }
    if (got) { G.recalc(); G.dirty(); }
  };

  // ---------- Kopfgelder (pro Charakter, 3 Steckbriefe) ----------
  // Ziele: seltene Gegner passender Gebiete (Erscheinen ×4, solange gesucht) und Bosse passender Dungeons/Schlachtzüge
  G.BOUNTY_N = 3; G.BOUNTY_RARE_X = 4;
  G.bountyPool = ch => {
    const L = ch.level, out = [];
    G.ZONES.forEach(z => { if (z.rare && z.lv[1] >= L - 4 && z.lv[0] <= L + 2) out.push({ k: 'rare', id: z.id, n: z.rare, where: z.n, L: Math.min(L, z.lv[1]) + 1 }); });
    // Auf Stufe 60 auch die seltenen Gegner der schweren Gebiete: so lässt sich jedes Gebiet noch meistern
    if (L >= G.MAX_LEVEL) (G.HARD_ZONES || []).forEach(z => { if (z.rare) out.push({ k: 'rare', id: z.id, n: z.rare, where: z.n, L: L + 1 }); });
    G.DUNGEONS.concat(L >= G.MAX_LEVEL ? G.RAIDS : []).forEach(d => {
      if (!d.raid && !(d.lv[1] >= L - 4 && d.lv[0] <= L + 2)) return;
      d.bosses.forEach((b, i) => out.push({ k: 'boss', id: d.id + '|' + i, n: b, where: d.n, raid: !!d.raid, L: d.raid ? 60 : G.clamp(L, d.lv[0], d.lv[1]) }));
    });
    return out;
  };
  G.bountyReward = (ch, b) => {
    const L = ch.level, f = b.k === 'rare' ? 1 : b.raid ? 2 : 1.2;
    return { gold: Math.round(G.mobMoney(L) * 35 * f), xp: Math.round(G.mobXp(L, L) * 14 * f), rep: Math.round(300 * f) };
  };
  G.bountyFill = ch => {
    ch.bounty = ch.bounty || { list: [], done: 0 };
    const B = ch.bounty;
    // veraltete Steckbriefe (Ziel weit unter oder, nach einer Wiedergeburt, weit über deiner Stufe) verfallen
    B.list = B.list.filter(b => b && (b.k !== 'rare' || G.ZONE_MAP[b.id]) && !(b.L < ch.level - 8 && !b.raid) && !(b.L > ch.level + 8) && !(b.raid && ch.level < G.MAX_LEVEL));
    if (B.list.length >= G.BOUNTY_N) return;
    const pool = G.bountyPool(ch).filter(p => p.id !== B.skip && !B.list.some(b => b.id === p.id));
    while (B.list.length < G.BOUNTY_N && pool.length) {
      // Abwechslung: möglichst ein seltener Gegner und ein Boss
      const wantRare = !B.list.some(b => b.k === 'rare') && pool.some(p => p.k === 'rare');
      const cand = wantRare ? pool.filter(p => p.k === 'rare') : pool;
      const p = cand[Math.floor(Math.random() * cand.length)];
      pool.splice(pool.indexOf(p), 1);
      B.list.push(Object.assign({}, p, { t: Date.now() }));
    }
  };
  G.bountyWanted = (ch, k, id) => !!(ch.bounty && ch.bounty.list.some(b => b.k === k && b.id === id));
  G.bountyHit = (ch, k, id, sum) => {
    const quiet = !!sum;
    if (!ch.bounty) return false;
    const i = ch.bounty.list.findIndex(b => b.k === k && b.id === id); if (i < 0) return false;
    const b = ch.bounty.list[i], r = G.bountyReward(ch, b);
    ch.bounty.list.splice(i, 1); ch.bounty.done = (ch.bounty.done || 0) + 1;
    if (k === 'rare' && G.mastBounty) G.mastBounty(id);
    G.acc.money += r.gold; G.stat && G.stat('gold', r.gold);
    G.gainXp(ch, r.xp, quiet);
    G.gainRep(G.repFor(ch), r.rep);
    let item = null;
    if (ch.bounty.done % 3 === 0) { item = G.genItem({ ilvl: ch.level + 3, q: ch.level >= G.MAX_LEVEL && G.chance(0.15) ? 4 : 3, cls: ch.cls }); G.gainItem(ch, item, sum || undefined); }
    if (!quiet) {
      G.log(`🎯 Kopfgeld erfüllt: <b>${G.esc(b.n)}</b>. Lohn: ${G.money(r.gold)}, ${G.fmt(r.xp)} EP, +${r.rep} Ruf${item ? ', dazu ein Gegenstand' : ''}.`, 'lvl', 'imp');
      G.toast(`🎯 Kopfgeld erfüllt: ${b.n}`); G.sfx && G.sfx('ach');
    }
    ch.bounty.skip = b.id; G.bountyFill(ch); delete ch.bounty.skip; G.dirty();
    return { b, r, item };
  };
  G.bountySwapCost = ch => Math.round(G.mobMoney(ch.level) * 6);
  G.bountySwap = (ch, id) => {
    const c = G.bountySwapCost(ch); if (G.acc.money < c) return 'Nicht genug Gold.';
    const B = ch.bounty; const i = B ? B.list.findIndex(b => b.id === id) : -1; if (i < 0) return 'Nicht gefunden.';
    const old = B.list.splice(i, 1)[0];
    G.acc.money -= c; B.skip = old.id; G.bountyFill(ch); delete B.skip;
    if (B.list.length < G.BOUNTY_N) B.list.push(old); // nichts anderes verfügbar
    G.dirty(); return null;
  };

  // ---------- Berufsaufträge (accountweit, 3 Plätze) ----------
  // Gefragt sind Waren, die der aktive Charakter herstellen kann (Tränke, Elixiere, Essen …), sonst Rohstoffe seiner Stufe.
  G.ORDER_N = 3; G.ORDER_WAIT = 2 * 3600 * 1000;
  G.orderTier = ch => G.clamp(Math.ceil(ch.level / 12), 1, 5);
  G.orderPool = ch => {
    const t = G.orderTier(ch), out = [];
    (G.RECIPES || []).forEach(r => {
      if (!r.mat || !G.MATS[r.mat] || r.spec || ch.prof[r.p] === undefined || !G.knows(ch, r.id)) return;
      if ((G.MATS[r.mat].t || 1) < t - 1) return; // keine Anfängerware
      out.push({ mat: r.mat, craft: 1, p: r.p, n: Math.max(2, Math.round((r.qty || 1) * G.ri(2, 4))) });
    });
    // Rohstoffe aus Sammelberufen und Beute
    const raw = ['cloth', 'meat'].concat(ch.prof.mining !== undefined ? ['ore'] : [], ch.prof.herb !== undefined ? ['herb'] : [], ch.prof.fish !== undefined ? ['fish'] : []);
    raw.forEach(pre => [t, t - 1].forEach(tt => { if (G.MATS[pre + tt]) out.push({ mat: pre + tt, craft: 0, n: G.ri(8, 16) }); }));
    return out;
  };
  G.orderReward = (ch, o) => {
    const t = G.MATS[o.mat] ? G.MATS[o.mat].t || 1 : 1, L = Math.max(ch.level, t * 12 - 6);
    return { gold: Math.round(G.mobMoney(L) * o.n * (o.craft ? 7 : 2.2)), rep: o.craft ? 200 : 100 };
  };
  G.ordersFill = ch => {
    const O = G.acc.orders || (G.acc.orders = { list: [], done: 0, next: [] });
    const now = Date.now();
    O.next = (O.next || []).filter(x => x > now);
    const pool = G.orderPool(ch).filter(p => !O.list.some(o => o.mat === p.mat));
    while (O.list.length + O.next.length < G.ORDER_N && pool.length) {
      // gemischte Tafel: bevorzugt hergestellte Waren
      const crafted = pool.filter(p => p.craft), from = crafted.length && (O.list.filter(o => o.craft).length < 2) ? crafted : pool;
      const p = from[Math.floor(Math.random() * from.length)];
      pool.splice(pool.indexOf(p), 1);
      O.list.push(Object.assign({}, p, { t: now }));
    }
  };
  G.orderDeliver = (ch, mat) => {
    const O = G.acc.orders; if (!O) return 'Kein Auftrag.';
    const i = O.list.findIndex(o => o.mat === mat); if (i < 0) return 'Kein Auftrag.';
    const o = O.list[i];
    if ((G.acc.mats[o.mat] || 0) < o.n) return 'Nicht genug Waren.';
    const r = G.orderReward(ch, o);
    G.acc.mats[o.mat] -= o.n; G.acc.money += r.gold; G.stat && G.stat('gold', r.gold);
    G.gainRep(G.repFor(ch), r.rep);
    if (o.craft && o.p && ch.prof[o.p] !== undefined && G.chance(0.5)) G.skillUp(ch, o.p, ch.prof[o.p]); // Übung macht den Meister
    O.list.splice(i, 1); O.done = (O.done || 0) + 1; O.next = (O.next || []).concat(Date.now() + G.ORDER_WAIT);
    G.log(`📦 Auftrag erfüllt: ${o.n}× ${G.MATS[o.mat].n}. Lohn: ${G.money(r.gold)}, +${r.rep} Ruf.`, 'loot', 'imp');
    G.dirty(); return null;
  };
  G.orderDrop = mat => { const O = G.acc.orders; if (!O) return; O.list = O.list.filter(o => o.mat !== mat); O.next = (O.next || []).concat(Date.now() + G.ORDER_WAIT / 4); G.dirty(); };

  // ---------- Automatisierungs-Regeln (pro Charakter) ----------
  // ch.auto = { d60: Dungeon-ID oder '', setRaid, bagSell, heroUp, done: {} }
  G.autoCfg = ch => ch.auto || (ch.auto = { d60: '', setRaid: false, bagSell: false, heroUp: false, chest: false, order: false, rew: false, dFirst: false, done: {} });
  G.autoRules = ch => {
    const a = ch.auto; if (!a || !G.C) return;
    a.done = a.done || {};
    const note = t => { G.log(`🤖 Regel: ${t}`, 'sys', 'imp'); G.toast(`🤖 ${t}`); };
    // 1) Auf Stufe 60 einmalig in den gewählten Dungeon wechseln
    if (a.d60 && ch.level >= G.MAX_LEVEL && !a.done.d60 && G.DUNGEON_MAP[a.d60]) {
      a.done.d60 = 1;
      if (ch.loc.id !== a.d60) { G.travel('dungeon', a.d60); note(`Stufe ${G.MAX_LEVEL} erreicht. Neues Ziel: ${G.DUNGEON_MAP[a.d60].n}.`); }
    }
    // 2) Klassen-Set vollständig → nächster Schlachtzug (je einmal)
    if (a.setRaid && ch.level >= G.MAX_LEVEL) {
      const sc = G.setCounts(ch);
      const steps = [[0, 'flammenherz'], [1, 'sturmthron']];
      for (const [t, rid] of steps) {
        const k = 'set' + t;
        if (!a.done[k] && (sc[`${ch.cls}_${t}`] || 0) >= 6 && G.DUNGEON_MAP[rid]) {
          a.done[k] = 1;
          if (ch.loc.id !== rid) { G.travel('dungeon', rid); note(`Set Stufe ${t} vollständig. Neues Ziel: ${G.DUNGEON_MAP[rid].n}.`); }
          break;
        }
      }
    }
    // 3) Taschen voll → grüne und schlechtere Ausrüstung verkaufen (keine Upgrades, Sets, Erbstücke)
    if (a.bagSell && ch.inv.length >= G.capacity(ch)) {
      const ids = ch.inv.filter(it => it.k !== 'bag' && (it.k === 'junk' || it.q <= 2) && !it.lock && !it.set && !it.heir && !G.inGearSet(ch, it.id) && !(it.k !== 'junk' && G.upgradeSlot(ch, it))).map(it => it.id);
      if (ids.length) { const r = G.sellMany(ch, ids); G.log(`🤖 Regel: Taschen voll, ${r.n} Gegenstände verkauft (${G.money(r.total)}).`, 'sys'); }
    }
    const C = G.C, calm = C.phase !== 'fight';
    // 4) Truhen öffnen, sobald kein Kampf läuft und Platz in den Taschen ist
    if (a.chest && calm && G.acc.chests.length && ch.inv.length < G.capacity(ch)) {
      const r = G.openChests(ch, '', true);
      if (r.n) G.log(`🤖 Regel: ${r.n} ${r.n === 1 ? 'Truhe' : 'Truhen'} geöffnet, +${G.money(r.gold)}${r.items.length ? `, ${r.items.map(x => `<span class="q${x.it.q}">${G.esc(x.it.n)}</span> (${x.s})`).join(', ')}` : ''}.`, 'loot', 'imp');
    }
    // 5) Abgabebereite Aufträge abliefern
    if (a.order && G.acc.orders) for (const o of G.acc.orders.list.slice()) if ((G.acc.mats[o.mat] || 0) >= o.n) G.orderDeliver(ch, o.mat);
    // 6) Questbelohnung: nach einer Minute Bedenkzeit das beste Teil nehmen
    const qr = (ch.qrew || [])[0];
    if (a.rew && qr) {
      qr.at = qr.at || Date.now();
      if (Date.now() - qr.at > 60000 && ch.inv.length < G.capacity(ch)) {
        const gain = it => { const u = G.upgradeSlot(ch, it); return u ? 1000 + u[1] : G.itemScore(ch, it); };
        let b = 0; qr.items.forEach((it, k) => { if (gain(it) > gain(qr.items[b])) b = k; });
        if (!G.takeChoice(ch, b)) G.log('🤖 Regel: Belohnung automatisch gewählt.', 'sys');
      }
    }
    // 7) Beim Leveln jeden neuen Dungeon einmal abschließen, danach zurück ins beste Gebiet
    if (a.dFirst && ch.level < G.MAX_LEVEL && calm && !C.qx) {
      const skip = a.dSkip || (a.dSkip = {});
      if (ch.loc.type === 'zone') {
        const nd = G.nextDungeon(ch), q = G.curQuest(ch);
        if (nd && !skip[nd.id] && !(q && q.type === 'boss' && C.callBoss)) { a.dz = nd.id; a.dzT = Date.now(); G.travel('dungeon', nd.id); note(`Neuer Dungeon: ${nd.n}. Danach geht es zurück ins Gebiet.`); }
      } else if (ch.loc.type === 'dungeon' && a.dz === ch.loc.id) {
        const done = (ch.dfirst || {})[a.dz], slow = Date.now() - (a.dzT || 0) > 45 * 60000;
        if (done || slow) {
          if (!done) skip[a.dz] = 1;
          delete a.dz; const bz = G.bestZone(ch); G.travel('zone', bz.id);
          note(done ? `Dungeon geschafft. Zurück nach ${bz.n}.` : `Der Dungeon dauert zu lange. Zurück nach ${bz.n}, später erneut versuchen.`);
        }
      }
    }
  };
  // Regel „Neue Dungeons“ für diesen Dungeon abbrechen
  G.dzStop = ch => {
    const a = ch.auto; if (!a || !a.dz) return null;
    (a.dSkip || (a.dSkip = {}))[a.dz] = 1; delete a.dz;
    const bz = G.bestZone(ch); G.travel('zone', bz.id); G.log(`🤖 Regel abgebrochen, zurück nach ${bz.n}.`, 'sys'); return bz.n;
  };
  // Gebiet, in dem ein Rohstoff für diesen Charakter am besten zu finden ist
  G.matZone = (ch, id) => {
    const zs = G.matZones(id).filter(x => x.z.lv[0] <= ch.level + 2);
    return zs.length ? zs[0].z : null;
  };
  // Angelegte Ausrüstung je eine Stufe aufwerten, das Günstigste zuerst
  G.upAllList = ch => G.SLOTS.map(s => ch.eq[s]).filter((it, i, a) => it && a.indexOf(it) === i && G.canUpgrade(it, ch)).map(it => ({ it, c: G.upgradeCost(ch, it) })).sort((a, b) => a.c.gold - b.c.gold);
  G.upgradeAll = ch => {
    let n = 0, gold = 0, err = '';
    for (const { it } of G.upAllList(ch)) {
      const c = G.upgradeCost(ch, it), e = G.upgradeItem(ch, it);
      if (e) { err = err || e; continue; }
      n++; gold += c.gold;
    }
    if (n) { G.recalc(); G.save(); G.dirty(); }
    return { n, gold, err };
  };
  // Offene Kleinigkeiten, die ein Tipp erledigen kann
  G.chores = ch => {
    const l = [], O = G.acc.orders, money = G.acc.money;
    if (G.acc.chests.length && ch.inv.length < G.capacity(ch)) l.push(['chest', `${G.acc.chests.length} ${G.acc.chests.length === 1 ? 'Truhe' : 'Truhen'}`]);
    const ord = O ? O.list.filter(o => (G.acc.mats[o.mat] || 0) >= o.n).length : 0; if (ord) l.push(['order', `${ord} ${ord === 1 ? 'Auftrag' : 'Aufträge'}`]);
    const ups = Object.keys(G.bagUpgrades(ch)).length; if (ups) l.push(['up', `${ups} ${ups === 1 ? 'Verbesserung' : 'Verbesserungen'}`]);
    const tc = G.trainTotal(ch); if (tc > 0 && money >= tc) l.push(['train', 'neue Ränge']);
    const pr = Object.keys(ch.prof).filter(p => { const nx = G.profNext(ch, p); return nx && nx.okSkill && nx.okLvl && nx.okGold; }); if (pr.length) l.push(['prof', 'Berufsrang']);
    const junk = ch.inv.filter(x => x.k === 'junk' || x.q === 0).length; if (junk) l.push(['junk', `${junk} Plunder`]);
    return l;
  };
  G.doChores = ch => {
    const out = [];
    for (const [k] of G.chores(ch)) {
      if (k === 'chest') { const r = G.openChests(ch, '', true); if (r.n) out.push(`${r.n} ${r.n === 1 ? 'Truhe' : 'Truhen'} geöffnet`); }
      if (k === 'order') { let n = 0; for (const o of G.acc.orders.list.slice()) if ((G.acc.mats[o.mat] || 0) >= o.n && !G.orderDeliver(ch, o.mat)) n++; if (n) out.push(`${n} ${n === 1 ? 'Auftrag' : 'Aufträge'} abgeliefert`); }
      if (k === 'up') { const n = G.equipAllUpgrades(ch); if (n) out.push(`${n} ${n === 1 ? 'Teil' : 'Teile'} angelegt`); }
      if (k === 'train') { const r = G.trainAll(ch); if (r.n) out.push(`${r.n} ${r.n === 1 ? 'Rang' : 'Ränge'} gelernt`); }
      if (k === 'prof') { let n = 0; for (const p in ch.prof) if (!G.profTrain(ch, p)) n++; if (n) out.push(`${n} Berufsrang${n > 1 ? 'e' : ''} gelernt`); }
      if (k === 'junk') { const t = G.sellJunk(ch); if (t) out.push(`Plunder für ${G.moneyTxt(t)} verkauft`); }
    }
    G.recalc(); G.save(); G.dirty();
    return out;
  };

  // ---------- Berufs-Spezialisierungen (ab Fertigkeit 225) ----------
  G.PSPEC_REQ = 225;
  G.PSPEC_COST = 500000; // Wechsel: 50 Gold (erste Wahl gratis)
  G.PSPEC = {
    smith: { weap: { n: 'Waffenschmied', d: 'Geschmiedete Waffen sind blau und 2 Stufen höher. Rezept: Meisterklinge (episch).' },
      armor: { n: 'Rüstungsschmied', d: 'Geschmiedete Rüstung ist blau und 2 Stufen höher, Aufwerten 25 % günstiger. Rezept: Meisterharnisch (episch).' } },
    alch: { elix: { n: 'Elixiermeister', d: 'Elixiere wirken 50 % stärker und 60 Min. lang. Rezept: Fläschchen der Titanen.' },
      pot: { n: 'Trankmeister', d: 'Tränke wirken 50 % stärker, jede Herstellung ergibt einen Trank mehr.' } },
    tailor: { bags: { n: 'Taschenmacher', d: 'Genähte Taschen haben 2 Plätze mehr. Rezept: Bodenlose Tasche (20 Plätze).' },
      thread: { n: 'Zauberweber', d: 'Zauberfaden 50 % stärker, genähte Rüstung ist blau und 2 Stufen höher. Rezept: Robe des Zauberwebers (episch).' } },
    ench: { weap: { n: 'Waffenverzauberer', d: 'Waffenverzauberungen (auch Feuerstoß und Lebensentzug) wirken 50 % stärker.' },
      armor: { n: 'Rüstungsverzauberer', d: 'Alle Verzauberungen außer Waffen wirken 50 % stärker.' } }
  };
  G.pspec = (ch, p) => (ch.pspec || {})[p] || null;
  // ---------- Berufsbonus: jeder Beruf stärkt den Charakter, der ihn hat. Wächst mit der Fertigkeit, voll bei 300 ----------
  G.PROF_PERK = {
    mining: { n: 'Zähigkeit', fx: { hpPct: 8 }, gem: 1 },
    herb: { n: 'Lebensblüte', fx: { killHealPct: 3 } },
    smith: { n: 'Waffenkunde', fx: { dmgPct: 2, armorPct: 10 } },
    alch: { n: 'Kenner der Tränke', fx: { consPct: 40 } },
    ench: { n: 'Zauberkundig', fx: { enchPct: 40 } },
    tailor: { n: 'Feine Fäden', fx: { allPct: 5 } },
    jewel: { n: 'Geschliffenes Auge', fx: { gemPct: 40 } },
    cook: { n: 'Feinschmecker', fx: { foodPct: 40 } },
    fish: { n: 'Geduld des Anglers', fx: { goldPct: 8 } }
  };
  G.perkShare = (ch, p) => Math.min(1, (ch.prof[p] || 0) / 300);
  // Wirkung je Beruf bei der aktuellen Fertigkeit (eine Nachkommastelle)
  G.perkFx = (ch, p, full) => { const P = G.PROF_PERK[p], f = full ? 1 : G.perkShare(ch, p), o = {}; if (!P) return o; for (const k in P.fx) o[k] = Math.round(P.fx[k] * f * 10) / 10; return o; };
  G.profFx = ch => { const o = {}; for (const p in ch.prof || {}) { const fx = G.perkFx(ch, p); for (const k in fx) o[k] = (o[k] || 0) + fx[k]; } return o; };
  G.setPspec = (ch, p, k) => {
    if (!G.PSPEC[p] || !G.PSPEC[p][k]) return 'Unbekannt.';
    if ((ch.prof[p] || 0) < G.PSPEC_REQ) return `Erst ab Fertigkeit ${G.PSPEC_REQ}.`;
    const cur = G.pspec(ch, p); if (cur === k) return null;
    if (cur) { if (G.acc.money < G.PSPEC_COST) return 'Nicht genug Gold.'; G.acc.money -= G.PSPEC_COST; }
    ch.pspec = ch.pspec || {}; ch.pspec[p] = k;
    G.RECIPES.filter(r => r.spec && r.spec[0] === p && r.spec[1] === k).forEach(r => { ch.recipes[r.id] = 1; });
    G.dirty(); return null;
  };
  G.MATS.flask = { n: 'Fläschchen der Titanen', t: 5, cat: 'Elixier' };
  [
    { id: 'sm_mweap', p: 'smith', t: 5, req: 275, n: 'Meisterklinge', mats: { ore5: 20, shard5: 2 }, make: { cat: 'weapon', q: 4, ilvl: 66 }, spec: ['smith', 'weap'] },
    { id: 'sm_mplate', p: 'smith', t: 5, req: 275, n: 'Meisterharnisch', mats: { ore5: 18, shard5: 2 }, make: { cat: 'chest', q: 4, ilvl: 66, armor: 1 }, spec: ['smith', 'armor'] },
    { id: 'al_flask', p: 'alch', t: 5, req: 275, n: 'Fläschchen der Titanen', mats: { herb5: 10, ess5: 1 }, mat: 'flask', qty: 1, spec: ['alch', 'elix'] },
    { id: 'ta_mbag', p: 'tailor', t: 5, req: 275, n: 'Bodenlose Tasche (20 Plätze)', mats: { cloth5: 30, dust5: 4 }, bag: 20, spec: ['tailor', 'bags'] },
    { id: 'ta_mrobe', p: 'tailor', t: 5, req: 275, n: 'Robe des Zauberwebers', mats: { cloth5: 24, ess5: 2 }, make: { cat: 'chest', t: 'cloth', q: 4, ilvl: 66 }, spec: ['tailor', 'thread'] }
  ].forEach(r => { G.RECIPES.push(r); G.RECIPE_MAP[r.id] = r; });

  // ---------- Meisterrezepte (Fertigkeit 300, für alle) – brauchen Glutkerne aus Schlachtzügen & Dungeons auf Stufe 60 ----------
  G.MATS.core = { n: 'Glutkern', t: 5, cat: 'Selten' };
  G.MATS.elxg = { n: 'Großes Elixier der Titanen', t: 5, cat: 'Elixier' };
  G.MATS.ffeastg = { n: 'Festmahl der Titanen', t: 5, cat: 'Essen' };
  [
    { id: 'sm_e_weap', p: 'smith', t: 5, req: 300, n: 'Glutgeschmiedete Klinge', mats: { ore5: 24, shard5: 2, core: 4 }, make: { cat: 'weapon', q: 4, ilvl: 72 } },
    { id: 'sm_e_legs', p: 'smith', t: 5, req: 300, n: 'Glutgeschmiedete Beinschützer', mats: { ore5: 20, shard5: 1, core: 3 }, make: { cat: 'legs', q: 4, ilvl: 72, armor: 1 } },
    { id: 'sm_e_hands', p: 'smith', t: 5, req: 300, n: 'Glutgeschmiedete Handschuhe', mats: { ore5: 14, shard5: 1, core: 2 }, make: { cat: 'hands', q: 4, ilvl: 70, armor: 1 } },
    { id: 'ta_e_back', p: 'tailor', t: 5, req: 300, n: 'Umhang der Glutweber', mats: { cloth5: 24, ess5: 2, core: 3 }, make: { cat: 'back', q: 4, ilvl: 72, plain: 1 } },
    { id: 'ta_e_head', p: 'tailor', t: 5, req: 300, n: 'Kapuze der Glutweber', mats: { cloth5: 20, ess5: 2, core: 3 }, make: { cat: 'head', t: 'cloth', q: 4, ilvl: 72 } },
    { id: 'al_e_elx', p: 'alch', t: 5, req: 300, n: 'Großes Elixier der Titanen', mats: { herb5: 6, core: 1 }, mat: 'elxg', qty: 3 },
    { id: 'en_e_weap', p: 'ench', t: 5, req: 300, n: 'Waffe – Glutmacht', slot: 'main', mats: { dust5: 10, ess5: 3, shard5: 1, core: 1 }, st: 'power', v: 8 },
    { id: 'en_e_chest', p: 'ench', t: 5, req: 300, n: 'Brust – Glutsegen', slot: 'chest', mats: { dust5: 8, ess5: 2, core: 1 }, st: 'stats', v: 8 },
    { id: 'co_e_feast', p: 'cook', t: 5, req: 300, n: 'Festmahl der Titanen', mats: { fish5: 3, meat5: 3, core: 1 }, mat: 'ffeastg', qty: 4 }
  ].forEach(r => { G.RECIPES.push(r); G.RECIPE_MAP[r.id] = r; });

  // ---------- Turm der Prüfungen (ab Stufe 60, endlos) ----------
  G.TOWER_N = ['Steinwächter', 'Glutgolem', 'Schattenläufer', 'Frostriese', 'Knochenfürst', 'Sturmrufer', 'Dornenbestie', 'Leerenwandler', 'Aschedrache', 'Herr des Turms'];
  G.TOWER = { hp: 2.5, hpG: 1.08, dmg: 0.5, dmgG: 1.05, enrage: 60 };
  G.tower = ch => ch.tower || (ch.tower = { f: 1, best: 0 });
  // Start bei der Hälfte des Rekords, der Ahnenbaum legt Etagen obendrauf
  G.towerStart = ch => { const b = G.tower(ch).best; return 1 + Math.min(b, Math.floor(b / 2) + Math.round((G.S && G.S.mod.towerStart) || 0)); };
  G.towerFloor = f => ({
    n: G.TOWER_N[(f - 1) % 10] + (f > 10 ? ' ' + ['', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(9, Math.floor((f - 1) / 10))] : ''),
    hp: G.TOWER.hp * Math.pow(G.TOWER.hpG, f - 1), dmg: G.TOWER.dmg * Math.pow(G.TOWER.dmgG, f - 1)
  });
  G.towerMech = f => ({ enrage: G.TOWER.enrage, aoe: f % 5 === 0 ? 0.14 : 0, phase: f % 10 === 0 });
  G.towerEnter = ch => {
    if (ch.level < G.MAX_LEVEL) return G.toast(`Der Turm öffnet sich ab Stufe ${G.MAX_LEVEL}.`);
    G.delveLeave(ch);
    const t = G.tower(ch); t.f = G.towerStart(ch);
    ch.loc = { type: 'tower', id: 'tower' };
    const C = G.C; C.run = null; C.mob = null; C.cast = null; C.pack = []; C.phase = 'travel'; C.t = 1.5;
    G.log(`🗼 Du betrittst den Turm der Prüfungen (Etage ${t.f}).`, 'sys');
    G.save(); G.dirty();
  };
  // Belohnung für neue Rekord-Etagen
  G.towerReward = (ch, f, sum) => {
    const money = Math.round(G.mobMoney(60) * (4 + f * 0.6));
    G.acc.money += money; G.stat('gold', money);
    G.gainXp(ch, G.mobXp(60, 60) * (8 + f), !!sum);
    G.acc.towerBest = Math.max(G.acc.towerBest || 0, f);
    if (!sum) G.log(`🗼 Neuer Rekord: Etage ${f}! +${G.money(money)}${f % 10 === 0 && f <= 100 ? ` und +${G.FAME.tower} Ruhm` : ''}`, 'lvl', 'imp');
  };
  G.towerWin = ch => {
    const t = G.tower(ch), f = t.f;
    if (f > t.best) { t.best = f; G.towerReward(ch, f); }
    t.f = f + 1;
  };
  G.towerFail = ch => { const t = G.tower(ch); t.f = G.towerStart(ch); G.log(`🗼 Gescheitert, du beginnst wieder bei Etage ${t.f}. Rekord: ${t.best}.`, 'sys'); };
  // ---------- Edelsteine & Juwelierskunst ----------
  const ROM = ['I', 'II', 'III'], ROM5 = ['I', 'II', 'III', 'IV', 'V'];
  G.GEM_STATS = { str: 'Blutrubin', agi: 'Tigerauge', sta: 'Erdsmaragd', int: 'Sternsaphir', spi: 'Mondperle', ap: 'Feuerjaspis', sp: 'Arkankristall', haste: 'Sturmtopas' };
  const GEM_V = [4, 7, 10], GEM_M = { ap: 2, sp: 1.2, haste: 0.1 };
  // Prozentwerte (Tempo) behalten eine Nachkommastelle
  G.gemSt = id => { const m = /^gem_([a-z]+)(\d)$/.exec(id); if (!m) return {}; const v = GEM_V[+m[2] - 1] * (GEM_M[m[1]] || 1); return { [m[1]]: G.PCT_ST[m[1]] ? Math.round(v * 10) / 10 : Math.round(v) }; };
  for (const s in G.GEM_STATS) for (let t = 1; t <= 3; t++) G.MATS[`gem_${s}${t}`] = { n: `${G.GEM_STATS[s]} ${ROM[t - 1]}`, t, cat: 'Edelstein' };
  G.PROFS.jewel = { n: 'Juwelierskunst', i: '💎', d: 'Schleift aus Erz Edelsteine für die Sockel blauer und epischer Gegenstände. Was ein Juwelier fasst, wirkt 20 % stärker, auch bei deinen anderen Helden.' };
  for (let t = 1; t <= 3; t++) for (const s in G.GEM_STATS) {
    const r = { id: `jc_${s}${t}`, p: 'jewel', t, n: `${G.GEM_STATS[s]} ${ROM[t - 1]} (+${G.dec(G.gemSt(`gem_${s}${t}`)[s], G.gemSt(`gem_${s}${t}`)[s] % 1 ? 1 : 0)} ${G.STAT_N[s]})`, req: [1, 75, 150][t - 1], mats: { ['ore' + t]: 2 + t }, mat: `gem_${s}${t}`, qty: 1 };
    G.RECIPES.push(r); G.RECIPE_MAP[r.id] = r;
  }
  // Schmuck je Erzstufe: Ring und Halskette (Fertigkeit in jedem Band, Gegenstandsstufe folgt der Charakterstufe)
  for (let t = 1; t <= 5; t++) [
    { id: 'jc_ring' + t, p: 'jewel', t, req: (t - 1) * 60 + 10, n: `Gefasster Ring ${ROM5[t - 1]}`, mats: { ['ore' + t]: 6 }, make: { cat: 'ring', plain: 1 } },
    { id: 'jc_neck' + t, p: 'jewel', t, req: (t - 1) * 60 + 35, n: `Gefasste Halskette ${ROM5[t - 1]}`, mats: { ['ore' + t]: 8 }, make: { cat: 'neck', plain: 1 } }
  ].forEach(r => { G.RECIPES.push(r); G.RECIPE_MAP[r.id] = r; });
  // Meister-Edelsteine: nur im Kopf-Sockel, wirken ab 2 weiteren gesockelten Edelsteinen (v99: leichter und stärker)
  G.META_NEED = 2;
  G.META = {
    gem_mcrit: { n: 'Glühender Sturmdiamant', fx: { critDmg: 25 } },
    gem_mhp: { n: 'Unverwüstlicher Erddiamant', fx: { hpPct: 8 } },
    gem_mleech: { n: 'Blutdurstiger Schattendiamant', fx: { leechPct: 3 } }
  };
  for (const id in G.META) {
    G.MATS[id] = { n: G.META[id].n, t: 3, cat: 'Edelstein' };
    const r = { id: 'jc_' + id, p: 'jewel', t: 3, n: `${G.META[id].n} (${G.fxDesc(G.META[id].fx)})`, req: 225, mats: { ore5: 6, core: 1 }, mat: id, qty: 1 };
    G.RECIPES.push(r); G.RECIPE_MAP[r.id] = r;
  }
  G.isMeta = id => !!G.META[id];
  // Status des Meta-Edelsteins: { id, active, n (Anzahl anderer Edelsteine) }
  G.metaState = ch => {
    let meta = null, n = 0;
    for (const s of G.SLOTS) { const it = ch.eq[s]; if (!it || !it.sock) continue; it.sock.forEach(g => { if (!g) return; if (G.isMeta(g.id)) { if (s === 'head') meta = g.id; } else n++; }); }
    return meta ? { id: meta, active: n >= G.META_NEED, n } : null;
  };
  G.dropMeta = () => { const id = G.pick(Object.keys(G.META)); G.addMat(id, 1); G.log(`💠 Meister-Edelstein: <span class="q4">${G.META[id].n}</span>`, 'loot', 'imp'); };
  const gemScore = (ch, id) => { const st = G.gemSt(id), w = G.weights(ch); let v = 0; for (const k in st) v += st[k] * (w[k] || 0); return v; };
  // Bester Edelstein-Typ für die Klasse (gewichtet zufällig) – für Beute
  G.dropGem = (ch, L) => {
    const t = L >= 58 ? 3 : L >= 40 ? 2 : 1, pool = {};
    for (const s in G.GEM_STATS) { const v = gemScore(ch, `gem_${s}${t}`); if (v > 0) pool[s] = v * v; }
    const s = Object.keys(pool).length ? G.pickW(pool) : 'sta';
    const id = `gem_${s}${t}`;
    G.addMat(id, 1);
    G.log(`💎 Edelstein: <span class="q3">${G.MATS[id].n}</span>`, 'loot');
  };
  G.socket = (ch, it, idx, gemId) => {
    if (!it.sock || idx >= it.sock.length) return 'Kein Sockel.';
    if (!(G.acc.mats[gemId] > 0)) return 'Edelstein nicht vorhanden.';
    if (G.isMeta(gemId) && it.slot !== 'head') return 'Meister-Edelsteine passen nur in Kopfteile.';    G.acc.mats[gemId]--;
    it.sock[idx] = G.gemSet(ch, gemId);
    G.recalc(); G.dirty(); return null;
  };
  // Von Juwelierhand gefasst: +20 % Wirkung
  G.GEM_CUT = 1.2;
  G.gemSet = (ch, gemId) => {
    const st = G.gemSt(gemId), cr = !G.isMeta(gemId) && G.crafter(ch, 'jewel');
    if (!cr) return { id: gemId, st };
    for (const k in st) st[k] = G.PCT_ST[k] ? Math.round(st[k] * G.GEM_CUT * 10) / 10 : Math.round(st[k] * G.GEM_CUT);
    return { id: gemId, st, cut: 1 };
  };
  // Leere Sockel der angelegten Ausrüstung mit dem besten vorhandenen Edelstein füllen
  G.autoGem = ch => {
    if (!G.acc.settings.autoGem) return;
    const owned = Object.keys(G.acc.mats).filter(k => k.startsWith('gem_') && G.acc.mats[k] > 0);
    if (!owned.length) return;
    let n = 0;
    for (const s of G.SLOTS) {
      const it = ch.eq[s]; if (!it || !it.sock) continue;
      it.sock.forEach((g, i) => {
        if (g) return;
        const best = owned.filter(k => G.acc.mats[k] > 0).sort((a, b) => gemScore(ch, b) - gemScore(ch, a))[0];
        if (best && gemScore(ch, best) > 0) { G.acc.mats[best]--; it.sock[i] = G.gemSet(ch, best); n++; }
      });
    }
    if (n) { G.log(`💎 ${n} ${n === 1 ? 'Edelstein' : 'Edelsteine'} automatisch eingesetzt.`, 'sys'); G.recalc(); G.dirty(); }
  };

  // ---------- Aufwertung: für alle mit Gold, Schmiede selbst mit Erz und besserer Wirkung ----------
  // Bis +10; auf Höchststufe als Meisteraufwertung bis +15 nur mit (viel) Gold
  G.UPGRADE_MAX = 10; G.UPGRADE_MASTER = 15;
  G.UP_PCT = 3; G.UP_PCT_SMITH = 4;
  G.upMax = ch => (ch && ch.level >= G.MAX_LEVEL ? G.UPGRADE_MASTER : G.UPGRADE_MAX);
  G.canUpgrade = (it, ch = G.char()) => it && it.k !== 'junk' && it.k !== 'bag' && !it.heir && (it.up || 0) < G.upMax(ch);
  // self: Schmied macht es selbst (+4 % statt +3 % je Stufe). Mit Erz kostet es ihn wenig Gold, ohne Erz etwas mehr
  // Wer die Arbeit macht: der Held selbst oder ein anderer deiner Helden mit dem Beruf (der mit der höchsten Fertigkeit)
  G.crafter = (ch, p, min = 0) => {
    if (ch.prof[p] !== undefined && ch.prof[p] >= min) return ch;
    return G.acc.chars.filter(c => c !== ch && c.prof && c.prof[p] !== undefined && c.prof[p] >= min).sort((a, b) => b.prof[p] - a.prof[p])[0] || null;
  };
  G.byName = (ch, cr) => (cr && cr !== ch ? ` (von ${G.esc(cr.name)})` : '');
  G.upgradeCost = (ch, it) => {
    const next = (it.up || 0) + 1, base = it.base ? it.base.ilvl : it.ilvl, master = next > G.UPGRADE_MAX;
    const cr = G.crafter(ch, 'smith'), self = !!cr, g0 = base * base * 2 * next * next * (master ? 3 : 1), spec = cr && G.pspec(cr, 'smith') === 'armor' ? 0.75 : 1;
    const pct = self ? G.UP_PCT_SMITH : G.UP_PCT;
    if (!self) return { next, gold: Math.round(g0 * 1.6), master, mats: {}, self, pct };
    const ore = { ['ore' + G.tier(base)]: next };
    if (master) return { next, gold: Math.round(g0 * 0.75 * spec), master, mats: {}, self, pct, cr };
    if (G.hasMats(ore)) return { next, gold: Math.round(g0 * 0.5 * spec), master, mats: ore, self, pct, cr };
    return { next, gold: Math.round(g0 * 1.2 * spec), master, mats: {}, self, pct, cr, noOre: ore };
  };
  G.MASTERWORK = 0.1;
  G.upgradeItem = (ch, it) => {
    if (!G.canUpgrade(it, ch)) return 'Nicht aufwertbar.';
    const c = G.upgradeCost(ch, it);
    if (G.acc.money < c.gold) return 'Nicht genug Gold.';
    if (!G.hasMats(c.mats)) return 'Nicht genug Erz.';
    G.acc.money -= c.gold;
    for (const k in c.mats) G.acc.mats[k] -= c.mats[k];
    if (!it.base) it.base = { st: Object.assign({}, it.st), armor: it.armor, min: it.min, max: it.max, ilvl: it.ilvl, n: it.n };
    // Wirkung je Stufe merken: Schmiede-Stufen zählen mehr (ältere Teile: 3 % je Stufe)
    if (it.upB == null) it.upB = 0.03 * (it.up || 0);
    // Meisterwerk: von Schmiedehand mit etwas Glück doppelte Wirkung dieser Stufe
    const mw = c.self && G.chance(G.MASTERWORK);
    it.upB = Math.round((it.upB + c.pct / 100 * (mw ? 2 : 1)) * 1000) / 1000;
    if (mw) { it.mw = (it.mw || 0) + 1; G.log(`🌟 Meisterwerk! ${G.esc(it.base ? it.base.n : it.n)} +${c.next} gewinnt doppelt (+${c.pct * 2} %).`, 'lvl', 'imp'); }
    G.lastMw = mw;
    const b = it.base, f = 1 + it.upB;
    it.up = c.next;
    it.st = {}; for (const k in b.st) it.st[k] = Math.max(b.st[k] + 1, Math.round(b.st[k] * f));
    if (b.armor) it.armor = Math.round(b.armor * f);
    if (b.min) { it.min = Math.round(b.min * f); it.max = Math.max(it.min + 1, Math.round(b.max * f)); }
    it.ilvl = b.ilvl + c.next;
    it.n = `${b.n} +${c.next}`;
    if (c.cr) G.skillUp(c.cr, 'smith', (G.tier(b.ilvl) - 1) * 60);
    G.recalc(); G.dirty(); return null;
  };

  // ---------- Sockel bohren: nur Schmiede, einmal je Teil (Armschienen, Handschuhe, Gürtel) ----------
  G.DRILL_SLOTS = ['wrist', 'hands', 'waist']; G.DRILL_REQ = 100;
  G.drillOk = it => it && G.DRILL_SLOTS.includes(it.slot) && !it.drill && it.q >= 2 && (it.sock || []).length < 3;
  G.drillCost = it => { const t = G.tier(it.base ? it.base.ilvl : it.ilvl); return { gold: 4000 * t * t, mats: { ['ore' + t]: 4 } }; };
  G.drill = (ch, it) => {
    const cr = G.crafter(ch, 'smith', G.DRILL_REQ);
    if (!cr) return `Braucht einen Schmied mit Fertigkeit ${G.DRILL_REQ}.`;
    if (!G.drillOk(it)) return 'Hier lässt sich kein Sockel bohren.';
    const c = G.drillCost(it);
    if (G.acc.money < c.gold) return 'Nicht genug Gold.';
    if (!G.hasMats(c.mats)) return 'Nicht genug Erz.';
    G.acc.money -= c.gold; for (const k in c.mats) G.acc.mats[k] -= c.mats[k];
    it.sock = (it.sock || []).concat([null]); it.drill = 1;
    G.skillUp(cr, 'smith', G.DRILL_REQ);
    G.recalc(); G.dirty(); return null;
  };

  // ---------- Rüstungsbesatz: für alle beim Händler (70 %), Schneider nähen ihn selbst aus Stoff ----------
  G.KIT_SLOTS = ['chest', 'legs', 'shoulder', 'feet'];
  G.kitOk = it => it && G.KIT_SLOTS.includes(it.slot) && it.k === 'armor';
  G.kitTier = it => G.tier(it.base ? it.base.ilvl : it.ilvl);
  G.kitSt = (t, x = 1) => ({ armor: Math.max(1, Math.round(15 * t * x)), sta: Math.max(1, Math.round(2 * t * x)) });
  G.kitBuyCost = t => 2000 * t * t;
  G.kitMats = t => ({ ['cloth' + t]: 4 });
  G.kitReq = t => (t - 1) * 60;
  G.kitBuy = (ch, it) => {
    if (!G.kitOk(it)) return 'Passt nicht.';
    const t = G.kitTier(it), cost = G.kitBuyCost(t);
    if (G.acc.money < cost) return 'Nicht genug Gold.';
    G.acc.money -= cost;
    it.kit = { n: `Rüstungsbesatz ${ROM5[t - 1]} (gekauft)`, st: G.kitSt(t, 0.7), buy: 1 };
    G.recalc(); G.dirty(); return null;
  };
  G.kitSelf = (ch, it) => {
    const t = G.kitTier(it), cr = G.crafter(ch, 'tailor', G.kitReq(t));
    if (!cr) return `Braucht einen Schneider mit Fertigkeit ${G.kitReq(t)}.`;
    if (!G.kitOk(it)) return 'Passt nicht.';
    if (!G.hasMats(G.kitMats(t))) return 'Nicht genug Stoff.';
    for (const k in G.kitMats(t)) G.acc.mats[k] -= G.kitMats(t)[k];
    it.kit = { n: `Rüstungsbesatz ${ROM5[t - 1]}`, st: G.kitSt(t, 1) };
    G.skillUp(cr, 'tailor', G.kitReq(t));
    G.recalc(); G.dirty(); return null;
  };

  // ---------- Erbstücke (accountweit) ----------
  G.HEIRLOOMS = [
    { id: 'shoulder', n: 'Schulterstücke der Ahnen', cat: 'shoulder', cost: 8 },
    { id: 'chest', n: 'Brustschutz der Ahnen', cat: 'chest', cost: 8 },
    { id: 'weapon', n: 'Waffe der Ahnen', cat: 'weapon', cost: 10 },
    { id: 'trinket', n: 'Talisman der Ahnen', cat: 'trinket', cost: 6 }
  ];
  G.HEIR_XP = 10;
  const STARTER_WT = { warrior: 'sword1h', paladin: 'mace2h', hunter: 'axe2h', rogue: 'dagger', priest: 'staff', shaman: 'mace1h', mage: 'staff', warlock: 'staff', druid: 'staff' };
  G.genHeirloom = (ch, h, keep) => {
    const cls = G.CLASSES[ch.cls], w = G.weights(ch);
    const top = ['str', 'agi', 'int', 'spi'].sort((a, b) => (w[b] || 0) - (w[a] || 0))[0];
    const o = { ilvl: ch.level + 3, q: 3, cls: ch.cls, w: { [top]: 2, sta: 1 } };
    if (h.cat === 'weapon') o.type = STARTER_WT[ch.cls];
    else if (h.cat === 'trinket') o.cat = 'trinket';
    else o.type = h.cat + ':' + G.bestArmor(cls, ch.level);
    const it = G.genItem(o);
    it.n = h.n; it.heir = h.id; it.fx = { xpPct: G.HEIR_XP + 5 * (G.acc.ptree.heir2 || 0) }; it.req = 1; it.sell = 1;
    if (keep) { it.id = keep.id; it.sock = keep.sock || it.sock; if (keep.ench) it.ench = keep.ench; if (keep.kit) it.kit = keep.kit; if (keep.lock) it.lock = 1; }
    return it;
  };
  // Erbstücke wachsen mit der Stufe
  G.refreshHeirlooms = ch => {
    for (const s of G.SLOTS) { const it = ch.eq[s]; if (it && it.heir) { const h = G.HEIRLOOMS.find(x => x.id === it.heir); ch.eq[s] = G.genHeirloom(ch, h, it); } }
    ch.inv.forEach((it, i) => { if (it.heir) { const h = G.HEIRLOOMS.find(x => x.id === it.heir); ch.inv[i] = G.genHeirloom(ch, h, it); } });
  };
  G.hasHeirloom = (ch, id) => G.SLOTS.some(s => ch.eq[s] && ch.eq[s].heir === id) || ch.inv.some(x => x.heir === id) || G.acc.bank.some(x => x.heir === id);
  // Alle freigeschalteten Erbstücke, die der Charakter noch nicht hat, ausgeben und anlegen
  G.giveHeirlooms = ch => {
    let n = 0;
    for (const h of G.HEIRLOOMS) {
      if (!G.acc.heir[h.id] || G.hasHeirloom(ch, h.id)) continue;
      const it = G.genHeirloom(ch, h);
      const slot = G.canEquip(ch, it) ? G.slotsFor(ch, it)[0] : null;
      if (slot && !(ch.eq[slot] && ch.eq[slot].heir)) { ch.inv.push(it); G.equip(ch, it, slot, true); }
      else ch.inv.push(it);
      n++;
    }
    return n;
  };
  G.buyHeirloom = id => {
    const h = G.HEIRLOOMS.find(x => x.id === id);
    if (G.acc.heir[id]) return 'Bereits freigeschaltet.';
    if (G.acc.pp < h.cost) return 'Nicht genug Prestigepunkte.';
    G.acc.pp -= h.cost; G.acc.heir[id] = 1;
    const ch = G.char(); if (ch) G.giveHeirlooms(ch);
    G.dirty(); return null;
  };

  // ---------- Ausrüstungs-Sets (gespeicherte Ausrüstung) ----------
  G.inGearSet = (ch, id) => (ch.gsets || []).some(s => s && Object.values(s.ids).includes(id));
  G.saveGearSet = (ch, i) => {
    const ids = {};
    for (const s of G.SLOTS) if (ch.eq[s]) ids[s] = ch.eq[s].id;
    ch.gsets = ch.gsets || [null, null, null, null]; ch.gsets[i] = { n: `Ausrüstung ${i + 1}`, ids };
    G.dirty();
  };
  G.loadGearSet = (ch, i) => {
    const set = ch.gsets[i]; if (!set) return 'Leerer Platz.';
    let missing = 0;
    const order = G.SLOTS.slice().sort((a, b) => (a === 'main' ? -1 : b === 'main' ? 1 : 0));
    for (const s of order) {
      const id = set.ids[s]; if (!id) continue;
      if (ch.eq[s] && ch.eq[s].id === id) continue;
      let it = ch.inv.find(x => x.id === id);
      if (!it) { const bi = G.acc.bank.findIndex(x => x.id === id); if (bi >= 0) { it = G.acc.bank.splice(bi, 1)[0]; ch.inv.push(it); } }
      if (!it) { const other = G.SLOTS.find(x => ch.eq[x] && ch.eq[x].id === id); if (other) { it = ch.eq[other]; ch.eq[other] = null; ch.inv.push(it); } }
      if (!it || !G.canEquip(ch, it)) { missing++; continue; }
      G.equip(ch, it, s, true);
    }
    G.recalc(); G.dirty();
    return missing ? `${missing} ${missing === 1 ? 'Teil' : 'Teile'} nicht gefunden, vielleicht verkauft.` : null;
  };

  // ---------- Klänge (im Browser erzeugt) ----------
  let AC = null;
  G.audioInit = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; } };
  // Töne: [Höhe in Hz, Beginn, Dauer, Lautstärke, Wellenform, Höhe am Ende]
  const SFX = {
    lvl: [[392, 0, 0.3, 0.7, 'triangle'], [523, 0.1, 0.3, 0.8, 'triangle'], [659, 0.2, 0.3, 0.9, 'triangle'], [784, 0.32, 0.9, 1, 'triangle'], [1047, 0.32, 1.1, 0.8], [1319, 0.46, 1, 0.45]],
    lvl10: [[262, 0, 0.35, 0.8, 'triangle'], [392, 0.12, 0.35, 0.8, 'triangle'], [523, 0.24, 0.35, 0.9, 'triangle'], [659, 0.36, 0.35, 0.9, 'triangle'], [523, 0.52, 1.5, 0.8, 'triangle'], [784, 0.52, 1.5, 0.9, 'triangle'], [1047, 0.52, 1.7, 0.9], [1568, 0.7, 1.4, 0.4]],
    epic: [[880, 0], [1175, 0.08], [1568, 0.16, 0.7]],
    blue: [[784, 0, 0.2, 0.6], [1175, 0.09, 0.4, 0.6]],
    loot: [[988, 0, 0.16, 0.35]],
    ach: [[659, 0], [988, 0.12]],
    boss: [[196, 0, 0.5, 0.9, 'triangle'], [294, 0.12, 0.4, 0.8, 'triangle'], [392, 0.24, 0.4, 0.9, 'triangle'], [587, 0.38, 0.9, 0.8, 'triangle']],
    crit: [[240, 0, 0.12, 0.6, 'triangle', 90]],
    win: [[330, 0, 0.09, 0.28, 'triangle'], [440, 0.06, 0.12, 0.28, 'triangle']],
    guard: [[1400, 0, 0.25, 0.45, 'triangle', 900], [700, 0.02, 0.3, 0.5, 'triangle', 420]],
    death: [[392, 0, 0.35, 1, 'triangle'], [311, 0.15, 0.35, 1, 'triangle'], [233, 0.3, 0.7, 1, 'triangle']]
  };
  // Häufige Klänge höchstens so oft (Sekunden), damit es nicht rattert
  const SFX_GAP = { crit: 0.7, win: 0.5, loot: 0.4, blue: 0.4, boss: 1 }, sfxAt = {};
  G.sfx = kind => {
    if (G.quiet || !G.acc || !G.acc.settings.sound || document.hidden) return;
    if (!AC) G.audioInit();
    if (!AC) return;
    const vol = G.acc.settings.volume / 100 * 0.15; if (!(vol > 0)) return;
    const t0 = AC.currentTime, gap = SFX_GAP[kind];
    if (gap) { if (sfxAt[kind] !== undefined && t0 - sfxAt[kind] < gap) return; sfxAt[kind] = t0; }
    (SFX[kind] || []).forEach(([f, d, len = 0.35, v = 1, type = 'sine', f2]) => {
      const o = AC.createOscillator(), g = AC.createGain(), a = t0 + d;
      o.type = type; o.frequency.setValueAtTime(f, a); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + len);
      g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(vol * v, a + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, a + len);
      o.connect(g).connect(AC.destination); o.start(a); o.stop(a + len + 0.05);
    });
  };

  // ---------- Icons ----------
  const SLOT_I = { head: '🪖', neck: '📿', shoulder: '🦺', back: '🧣', chest: '👕', wrist: '🔗', hands: '🧤', waist: '🎗️', legs: '👖', feet: '👢', ring: '💍', trinket: '🔮' };
  const WEAP_I = { sword1h: '🗡️', axe1h: '🪓', mace1h: '🔨', dagger: '🔪', sword2h: '⚔️', axe2h: '🪓', mace2h: '🔨', polearm: '🔱', staff: '🦯', bow: '🏹', gun: '🎯', wand: '🪄', shield: '🛡️', held: '📕' };
  G.itemIcon = it => {
    if (!it) return '▫️';
    if (it.k === 'junk') return '🦴';
    if (it.k === 'bag') return '👜';
    if (it.k === 'weapon') return WEAP_I[it.t] || '🗡️';
    return SLOT_I[it.slot] || '❔';
  };
})(window.G);
