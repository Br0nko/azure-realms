// Welt: besondere Quests, Questbelohnungen, Schatztruhen, Fahrender Händler, schwere Gebiete,
// Klassen-Vermächtnis, Paragon-Meilensteine, Waffenfertigkeit, Gegenstandsschutz
(function (G) {
  const mod = k => (((G.S && G.S.mod[k]) || 0) / 100);

  // ---------- Gegenstände schützen ----------
  // Geschützte Teile werden weder verkauft noch entzaubert, auch nicht automatisch
  G.toggleLock = it => { if (!it || it.k === 'junk') return; if (it.lock) delete it.lock; else it.lock = 1; G.save(); G.dirty(); };
  // Passendes, tragbares Teil für eine Klasse
  G.fitItem = (ch, o) => {
    let it;
    for (let i = 0; i < 25; i++) { it = G.genItem(Object.assign({ cls: ch.cls }, o)); if (G.canUseType(ch, it)) break; }
    return it;
  };
  // Vom Spieler gewähltes Teil: anlegen, wenn besser, sonst in die Taschen (nie verkaufen)
  G.takeItem = (ch, it) => {
    const up = G.acc.settings.autoEquip && G.upgradeSlot(ch, it);
    G.statLoot(it);
    if (up) { ch.inv.push(it); G.equipUp(ch, it, up, true, true); return 'angelegt'; }
    ch.inv.push(it); G.dirty(); return 'in den Taschen';
  };

  // ---------- Fenster öffnen sich nach und nach (nur beim ersten Charakter spürbar) ----------
  G.UNLOCK = { map: 3, profs: 5, fame: 10 };
  G.UNLOCK_N = { map: 'Karte', profs: 'Berufe', fame: 'Ruhm' };
  G.tabOpen = t => !G.UNLOCK[t] || (G.acc.top || 0) >= G.UNLOCK[t];
  G.unlockCheck = (ch, quiet) => {
    const A = G.acc, was = A.top || 0; if (ch.level <= was) return;
    A.top = ch.level;
    for (const t in G.UNLOCK) if (was < G.UNLOCK[t] && A.top >= G.UNLOCK[t]) { A.fresh[t] = 1; if (!quiet) { G.log(`🔓 Neues Fenster: ${G.UNLOCK_N[t]}`, 'lvl', 'imp'); G.toast(`🔓 Neues Fenster: ${G.UNLOCK_N[t]}`); } }
    if (was < G.TAL_LVL && A.top >= G.TAL_LVL) A.fresh.hero = 1;
  };

  // ---------- Besondere Quests: Geleit und Verteidigung ----------
  const ESC_N = ['Händlerin Mira', 'Kundschafter Orwin', 'Heilerin Selva', 'Schmied Barto', 'Botin Irka', 'Gelehrter Tamos', 'Karawanenführer Dorn', 'Priester Anselm', 'Kräuterfrau Wenna', 'Kapitänin Lorre', 'Bergmann Hauke', 'Forscherin Ysolde', 'Nomade Rashid', 'Flüchtling Edrik', 'Feldscher Balthas', 'Späherin Runa'];
  G.ESC_HITS = 9; G.ESC_AGGRO = 0.35; G.DEF_SEC = 14;
  G.escName = z => ESC_N[Math.max(0, G.ZONES.findIndex(x => x.id === (z.base || z.id))) % ESC_N.length];
  G.curQuest = ch => { if (ch.loc.type !== 'zone') return null; const z = G.ZONE_MAP[ch.loc.id], st = ch.q[z.id] || { i: 0, p: 0 }; return G.zoneQuests(z)[st.i] || null; };
  // Zustand der laufenden besonderen Quest (beginnt bei jedem Besuch von vorn)
  G.questTick = (ch, dt) => {
    const C = G.C, q = G.curQuest(ch);
    if (!q || (q.type !== 'escort' && q.type !== 'defend')) { C.qx = null; return; }
    const st = ch.q[ch.loc.id] || (ch.q[ch.loc.id] = { i: 0, p: 0 }), key = ch.loc.id + st.i;
    let x = C.qx;
    if (!x || x.key !== key) {
      st.p = 0;
      const z = G.ZONE_MAP[ch.loc.id];
      if (q.type === 'escort') { const hp = Math.round(G.mobDmg(G.clamp(ch.level, z.lv[0], z.lv[1])) * G.ESC_HITS * (z.hard ? G.HARD.dmg : 1) * (1 + 0.4 * Math.min(10, st.f || 0))); x = { key, kind: 'escort', n: G.escName(z), hp, max: hp }; G.log(`🧭 ${x.n} schließt sich dir an. Beschütze deine Begleitung bis ans Ziel.`, 'sys'); }
      else { const t = Math.round(q.n * G.DEF_SEC * (z.hard ? 1.6 : 1) * (1 + 0.25 * Math.min(8, st.f || 0))); x = { key, kind: 'defend', t, max: t }; G.log(`⏳ Angriff auf das Lager! Wehre ${q.n} Angreifer in ${G.dur(t)} ab.`, 'sys'); }
      C.qx = x;
    }
    if (x.kind === 'escort') { if (C.phase !== 'fight') x.hp = Math.min(x.max, x.hp + x.max * 0.06 * dt); }
    else { x.t -= dt; if (x.t <= 0) G.questFail(ch, 'Die Zeit ist abgelaufen.'); }
  };
  G.questFail = (ch, why) => {
    const C = G.C; if (!C || !C.qx) return;
    const st = ch.q[ch.loc.id];
    if (st) { st.p = 0; st.f = (st.f || 0) + 1; } // jeder Fehlversuch macht den nächsten leichter
    G.log(`${C.qx.kind === 'escort' ? '🧭 Geleit' : '⏳ Verteidigung'} gescheitert. ${why || ''} Neuer Versuch.`, 'hurt', 'imp');
    C.qx = null;
  };
  // Treffer auf die Begleitung. true = Angriff abgefangen
  G.escortHit = (ch, m) => {
    const x = G.C.qx; if (!x || x.kind !== 'escort' || Math.random() >= G.ESC_AGGRO) return false;
    const d = Math.round(m.dmg * G.rnd(0.85, 1.15));
    x.hp -= d; G.log(`${G.esc(m.n)} trifft ${x.n}: ${d}`, 'hurt', 'mob');
    if (x.hp <= 0) G.questFail(ch, `${x.n} wurde schwer verletzt.`);
    return true;
  };

  // ---------- Wählbare Belohnung der Endbosse ----------
  G.questChoice = (ch, z, q) => {
    const ilvl = z.lv[1] + 3 + (z.hard ? 5 : 0), armor = G.pick(G.ARMOR_SLOTS);
    const mk = cat => G.fitItem(ch, { ilvl, q: 3, type: G.ARMOR_SLOTS.includes(cat) ? `${cat}:${G.bestArmor(G.CLASSES[ch.cls], Math.min(60, ilvl))}` : undefined, cat: G.ARMOR_SLOTS.includes(cat) ? undefined : cat });
    ch.qrew = ch.qrew || [];
    ch.qrew.push({ z: z.n, b: z.boss, items: [mk(z.cat && z.cat !== armor ? z.cat : 'weapon'), mk(armor), mk(G.pick(['ring', 'neck', 'trinket', 'back']))] });
    G.log(`🎁 <b>${G.esc(z.boss)}</b> ist besiegt. Wähle deine Belohnung.`, 'lvl', 'imp');
    G.toast('🎁 Wähle deine Belohnung!');
  };
  G.takeChoice = (ch, i) => {
    const r = (ch.qrew || [])[0]; if (!r || !r.items[i]) return 'Nicht mehr verfügbar.';
    if (ch.inv.length >= G.capacity(ch)) return 'Schaffe erst Platz in den Taschen.';
    const it = r.items[i]; ch.qrew.shift();
    const w = G.takeItem(ch, it); G.log(`🎁 Belohnung gewählt: <span class="q${it.q}">${G.esc(it.n)}</span> (${w})`, 'loot');
    G.save(); return null;
  };

  // ---------- Dungeons: Lohn für den ersten Abschluss (je Charakter und Leben) ----------
  G.FIRST_XP = 0.25; // Anteil an der Erfahrung einer ganzen Stufe
  G.firstXp = L => Math.round(G.xpNeed(Math.min(G.MAX_LEVEL - 1, L)) * G.FIRST_XP);
  G.runLevel = (ch, d) => (d.raid ? G.MAX_LEVEL : G.clamp(ch.level, d.lv[0], d.lv[1]));
  G.firstClear = (ch, r) => {
    const d = r.d, F = ch.dfirst || (ch.dfirst = {}); if (F[d.id]) return;
    F[d.id] = 1; if (d.raid) return;
    const ilvl = r.L + 5, xp = Math.round(G.firstXp(r.L) * (1 + mod('xpPct')));
    // Zwei Fundstücke dieses Dungeons, die zur Klasse passen, dazu ein freies Teil
    const items = [], pool = d.loot.slice();
    while (pool.length && items.length < 2) {
      const e = pool.splice(G.ri(0, pool.length - 1), 1)[0], it = G.genItem({ ilvl, q: 3, type: e[1], w: e[2], name: e[0], cls: ch.cls });
      if (G.canUseType(ch, it) && G.itemScore(ch, it) > 0) items.push(it);
    }
    const free = ['weapon', G.pick(G.ARMOR_SLOTS), G.pick(['ring', 'neck', 'trinket', 'back'])];
    while (items.length < 3) { const c = free.shift(); items.push(G.fitItem(ch, G.ARMOR_SLOTS.includes(c) ? { ilvl, q: 3, type: `${c}:${G.bestArmor(G.CLASSES[ch.cls], Math.min(60, ilvl))}` } : { ilvl, q: 3, cat: c })); }
    (ch.qrew = ch.qrew || []).push({ z: 'erster Abschluss', b: d.n, items });
    G.log(`🏰 <b>${d.n}</b> zum ersten Mal geschafft: +${G.fmt(xp)} EP und ein blaues Teil deiner Wahl.`, 'lvl', 'imp');
    G.toast(`🏰 ${d.n} geschafft!`);
    G.gainXp(ch, xp);
  };
  // Nächster lohnender Dungeon auf dem Weg nach oben: passend zur Stufe und in diesem Leben noch nicht geschafft
  G.nextDungeon = ch => (ch.level >= G.MAX_LEVEL ? null : G.DUNGEONS.find(d => !(ch.dfirst || {})[d.id] && ch.level >= d.lv[0] + 1 && ch.level <= d.lv[1] + 1) || null);

  // ---------- Der Weg auf Stufe 60: Dungeons, Schlachtzüge, Wiedergeburt ----------
  G.endPath = ch => {
    const F = ch.dfirst || {}, part = (n, i, list, go) => ({ n, i, go, list: list.map(d => ({ d, ok: !!F[d.id] })), ok: list.every(d => F[d.id]) });
    const P = [part('Dungeons', '🏰', G.DUNGEONS.filter(d => d.lv[1] >= G.MAX_LEVEL), 'map|dungeon'), part('Schlachtzüge', '🐉', G.RAIDS, 'map|raid'), { n: 'Wiedergeburt', i: '✦', go: 'fame|prestige', list: [], ok: false }];
    const at = P.findIndex(p => !p.ok), o = P[at].list.find(x => !x.ok);
    return { steps: P, at, next: o ? o.d : null };
  };

  // ---------- Schatztruhen (für alle Helden) ----------
  G.CHESTS = {
    wood: { n: 'Holztruhe', i: '📦', q: 1, w: 50, gold: 16, mats: 6, gem: 0.1, item: 0.6, blue: 0.15, curio: 0.2 },
    silver: { n: 'Silbertruhe', i: '🧰', q: 2, w: 35, gold: 40, mats: 10, gem: 0.5, item: 1, blue: 0.6, curio: 0.45 },
    gold: { n: 'Goldtruhe', i: '👑', q: 3, w: 15, gold: 110, mats: 16, gem: 1, item: 1, blue: 1, curio: 0.9, epic: 0.2 }
  };
  G.CHEST_MAX = 40; G.CHEST_P = 0.008;
  // z: Herkunft (Gebiet oder Dungeon). Ohne Angabe der Ort des Helden
  G.addChest = (t, L, sum, z) => {
    const A = G.acc.chests; if (A.length >= G.CHEST_MAX) return false;
    z = z || G.chestOrigin(G.char(), L);
    A.push({ t, L, z });
    const nm = `<span class="q${G.CHESTS[t].q}">${G.CHESTS[t].n}</span> aus ${G.esc(G.chestPlace(z))}`;
    if (sum) sum.chests = (sum.chests || 0) + 1;
    else { G.log(`${G.CHESTS[t].i} ${G.chestIsDungeon(z) ? 'Im Schatzraum gefunden' : 'Am Wegesrand gefunden'}: ${nm} (in den Taschen öffnen)`, 'loot', 'imp'); G.sfx && t !== 'wood' && G.sfx('epic'); }
    G.dirty(); return true;
  };
  const rollChest = () => G.pickW({ wood: G.CHESTS.wood.w, silver: G.CHESTS.silver.w, gold: G.CHESTS.gold.w });
  // Fundchance nach jedem Kampf unterwegs
  G.findChest = (ch, L) => { if (G.chance(G.CHEST_P * (1 + mod('dropPct')) * (1 + mod('chestPct')) * (G.mastHere(ch) ? 1 + G.MAST_FX.chest / 100 : 1))) G.addChest(rollChest(), L); };
  // Öffnet Truhen einer Art (oder alle). Gibt den Inhalt zurück
  G.openChests = (ch, t, all) => {
    const out = { n: 0, gold: 0, mats: {}, items: [], curios: [], from: {}, full: false };
    for (let i = 0; i < G.acc.chests.length;) {
      const c = G.acc.chests[i], d = G.CHESTS[c.t];
      if (t && (t.startsWith('z:') ? c.z !== t.slice(2) : c.t !== t)) { i++; continue; }
      if (ch.inv.length >= G.capacity(ch)) { out.full = true; break; }
      G.acc.chests.splice(i, 1); out.n++; out.t = c.t;
      if (!c.z) c.z = G.zoneForLevel(ch, c.L);
      out.from[c.z] = (out.from[c.z] || 0) + 1;
      const gold = Math.round(G.mobMoney(c.L) * d.gold * G.rnd(0.8, 1.25) * (1 + mod('goldPct')));
      G.acc.money += gold; out.gold += gold; G.stat('gold', gold);
      const tier = G.tier(c.L), give = (id, n) => { G.addMat(id, n); out.mats[id] = (out.mats[id] || 0) + n; };
      // Erst der Rohstoff des Ortes (reichlich), dann ein zufälliger
      const sp = G.ZONE_SPEC[c.z], amt = () => Math.max(1, Math.round(d.mats / 2 * G.rnd(0.7, 1.3)));
      give((sp || G.pick(['ore', 'herb', 'cloth', 'fish', 'meat'])) + tier, Math.round(amt() * (sp ? 1.5 : 1)));
      give(G.pick(['ore', 'herb', 'cloth', 'fish', 'meat']) + tier, amt());
      if (c.t !== 'wood') give((c.t === 'gold' ? 'shard' : 'ess') + tier, 1);
      if (c.L >= 20 && G.chance(d.gem)) give('gem_' + G.gemFor(ch) + (c.L >= 58 ? 3 : c.L >= 40 ? 2 : 1), 1);
      G.chestCurio(ch, c, out);
      if (G.chance(d.item) || !G.acc.stats.chests) {
        const q = d.epic && c.L >= 40 && G.chance(d.epic) ? 4 : G.chance(d.blue) ? 3 : 2;
        const it = G.chestItem(ch, c, q);
        const m0 = G.acc.money; G.gainItem(ch, it);
        out.items.push({ it, s: G.SLOTS.some(s => ch.eq[s] === it) ? 'angelegt' : ch.inv.includes(it) ? 'in den Taschen' : G.acc.money > m0 ? 'verkauft' : 'entzaubert' });
      }
      if (!all) break;
    }
    if (out.n) { G.stat('chests', out.n); G.recalc(); G.save(); G.dirty(); }
    return out;
  };
  // Passende Edelstein-Art für die Klasse (gewichtet zufällig)
  G.gemFor = ch => { const w = G.weights(ch), pool = {}; for (const s in G.GEM_STATS) if ((w[s] || 0) > 0) pool[s] = w[s] * w[s]; return Object.keys(pool).length ? G.pickW(pool) : 'sta'; };

  // ---------- Fahrender Händler ----------
  // Alle 4 Std. neue Waren, davon 3 Std. vor Ort
  G.TR_EVERY = 4 * 3600e3; G.TR_STAY = 3 * 3600e3; G.TR_LVL = 10;
  // Preis in Vielfachen dessen, was ein Gegner der eigenen Stufe einbringt, auf zwei Stellen gerundet
  const trPrice = (ch, x) => { const v = G.mobMoney(ch.level) * x, p = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1)); return Math.round(v / p) * p; };
  // Zwei Ausrüstungsteile für verschiedene Plätze: aus vielen Entwürfen die, die dem Helden am meisten bringen
  function trGear(ch) {
    const eq = G.SLOTS.map(s => ch.eq[s]).filter(Boolean), avg = eq.length ? eq.reduce((a, x) => a + x.ilvl, 0) / eq.length : 0;
    const ilvl = Math.max(ch.level + 4, ch.level >= G.MAX_LEVEL ? Math.round(avg) : 0), c = [];
    const epic = ch.level >= 40 && G.chance(0.1); // selten: eines der beiden Teile ist episch
    for (let i = 0; i < 24; i++) { const q = epic && i < 10 ? 4 : 3, it = G.fitItem(ch, { ilvl, q }), u = G.upgradeSlot(ch, it); c.push({ it, g: u ? u[1] : 0 }); }
    c.sort((a, b) => b.g - a.g);
    const b = c.find(x => x.it.slot !== c[0].it.slot && (x.it.q < 4 || c[0].it.q < 4));
    return [c[0], b].filter(Boolean).map(x => ({ k: 'item', it: x.it, n: 1, price: trPrice(ch, x.it.q >= 4 ? 320 : 130) }));
  }
  function trGoods(ch) {
    const L = ch.level, tier = G.tier(L), gt = L >= 58 ? 3 : L >= 40 ? 2 : 1, P = x => trPrice(ch, x), has = p => ch.prof[p] !== undefined;
    const off = trGear(ch), w = G.weights(ch), gem = Object.keys(G.GEM_STATS).sort((a, b) => (w[b] || 0) * G.gemSt(`gem_${b}1`)[b] - (w[a] || 0) * G.gemSt(`gem_${a}1`)[a])[0];
    off.push({ k: 'mat', id: 'gem_' + gem + gt, n: 1, price: P(55) });
    const pt = G.clamp(Math.ceil(L / 12), 1, 5);
    off.push({ k: 'mat', id: (G.resType() === 'mana' && G.chance(0.4) ? 'mp' : 'hp') + pt, n: 5, price: P(15) });
    // Rohstoffe für die eigenen Berufe; Erz braucht jeder zum Aufwerten
    off.push({ k: 'mat', id: G.pick(['ore'].concat(has('alch') ? ['herb'] : [], has('tailor') ? ['cloth'] : [])) + tier, n: 12, price: P(24) });
    if (has('ench')) { const s = G.chance(0.5); off.push({ k: 'mat', id: (s ? 'shard' : 'ess') + tier, n: 2, price: P(s ? 70 : 45) }); }
    if (L >= 58 && G.mainProfs(ch).length) off.push({ k: 'mat', id: 'core', n: 2, price: P(110) });
    else if (G.chance(0.5)) off.push({ k: 'chest', id: 'silver', n: 1, L, price: P(50) });
    return off;
  }
  // Gegen Gold andere Waren zeigen lassen; jedes Mal je Besuch doppelt so teuer
  G.traderRollCost = ch => trPrice(ch, 40 * Math.pow(2, (G.acc.trader && G.acc.trader.n) || 0));
  G.traderRoll = ch => {
    if (!G.trader(ch).here) return 'Der Händler ist weitergezogen.';
    const c = G.traderRollCost(ch); if (G.acc.money < c) return 'Nicht genug Gold.';
    G.acc.money -= c; G.acc.trader.n = (G.acc.trader.n || 0) + 1; G.acc.trader.off = trGoods(ch);
    G.save(); G.dirty(); return null;
  };
  G.trader = ch => {
    const now = Date.now(), k = Math.floor(now / G.TR_EVERY), t0 = k * G.TR_EVERY, here = ch.level >= G.TR_LVL && now < t0 + G.TR_STAY;
    if (here && (!G.acc.trader || G.acc.trader.k !== k)) G.acc.trader = { k, off: trGoods(ch), seen: 0 };
    return { here, until: t0 + G.TR_STAY, next: t0 + G.TR_EVERY, off: here ? G.acc.trader.off : [] };
  };
  // Hinweis bei Ankunft (einmal je Besuch)
  G.traderCheck = ch => {
    const t = G.trader(ch); if (!t.here || G.acc.trader.told) return;
    G.acc.trader.told = 1; G.log('🧳 Ein Fahrender Händler schlägt sein Lager auf (Taschen → Händler).', 'sys', 'imp'); G.event && G.event('🧳 Der Fahrende Händler ist eingetroffen.', 'sys'); G.dirty();
  };
  G.traderBuy = (ch, i) => {
    const t = G.trader(ch), o = t.off[i];
    if (!t.here || !o) return 'Der Händler ist weitergezogen.';
    if (o.sold) return 'Schon verkauft.';
    if (G.acc.money < o.price) return 'Nicht genug Gold.';
    if (o.k === 'item' && ch.inv.length >= G.capacity(ch)) return 'Taschen sind voll.';
    if (o.k === 'chest' && G.acc.chests.length >= G.CHEST_MAX) return 'Öffne erst deine anderen Truhen.';
    G.acc.money -= o.price; o.sold = 1;
    if (o.k === 'mat') G.addMat(o.id, o.n); else if (o.k === 'chest') G.acc.chests.push({ t: o.id, L: o.L, z: G.zoneForLevel(ch, o.L) }); else { o.s = G.takeItem(ch, o.it); delete o.it.lock; }
    G.save(); G.dirty(); return null;
  };

  // ---------- Alte Gebiete auf Stufe 60 ----------
  // Eigene Gebiete mit Kennung h_…, je Gebiet fällt eine Art von Ausrüstung besonders oft
  G.HARD = { hp: 1.5, dmg: 1.25, xp: 1.8, money: 1.8, ilvl: 4, focus: 0.5 };
  const CATS = ['ring', 'waist', 'wrist', 'back', 'feet', 'hands', 'neck', 'shoulder', 'trinket', 'legs', 'head', 'off', 'chest', 'weapon'];
  G.CAT_N = { ring: 'Ringe', waist: 'Gürtel', wrist: 'Armschienen', back: 'Umhänge', feet: 'Stiefel', hands: 'Handschuhe', neck: 'Halsketten', shoulder: 'Schultern', trinket: 'Schmuckstücke', legs: 'Beinschützer', head: 'Helme', off: 'Nebenhand', chest: 'Brustteile', weapon: 'Waffen' };
  G.HARD_ZONES = G.ZONES.filter(z => z.lv[1] < 60).map((z, i) => Object.assign({}, z, { id: 'h_' + z.id, base: z.id, hard: 1, n: `${z.n} (schwer)`, lv: [60, 60], f: undefined, cat: CATS[i % CATS.length], lv0: z.lv }));
  G.HARD_ZONES.forEach(z => { G.ZONE_MAP[z.id] = z; });
  G.hardZone = ch => { const z = ch.loc.type === 'zone' && G.ZONE_MAP[ch.loc.id]; return z && z.hard ? z : null; };

  // ---------- Klassen-Vermächtnis ----------
  G.LEGACY = {
    warrior: { n: 'Standfestigkeit' }, paladin: { n: 'Gesegneter Stahl' }, hunter: { n: 'Spürsinn' },
    rogue: { n: 'Flinke Finger' }, priest: { n: 'Innere Ruhe' }, shaman: { n: 'Segen der Ahnen' },
    mage: { n: 'Gelehrsamkeit' }, warlock: { n: 'Dunkles Wissen' }, druid: { n: 'Pfade der Wildnis' }
  };
  // Dauerhafte Boni für alle Helden, nach Quelle
  G.permSources = () => {
    const pt = {}; for (const id in G.acc.ptree) { const p = G.PTREE_MAP[id]; if (p) for (const k in p.fx) pt[k] = (pt[k] || 0) + p.fx[k] * G.acc.ptree[id]; }
    return [['✦', 'Ahnenbaum', pt, 'fame|prestige'], ['🌟', `Ruhm-Stufe ${G.fameLv()}`, G.fameFx(), 'fame|glory'], ['🤝', 'Ruf', G.repFx ? G.repFx() : {}, 'fame|rep'],
      ['🔮', 'Getragene Relikte', G.relicAllFx(G.char()), 'map|saga']];
  };
  // Ziele auf Stufe 60: was es zu tun gibt und was sich gerade am meisten lohnt
  G.endGoals = ch => {
    const P = G.endPath(ch), cnt = s => `${s.list.filter(x => x.ok).length}/${s.list.length}`, AS = G.acc.saga || {}, A = G.sagaSt(ch);
    const sagaOpen = G.SAGAS.filter(S => !AS[S.id]).length, sagaLife = G.SAGAS.filter(S => !A.done[S.id]).length, pathOpen = 12 - Object.values(G.acc.sagaPath || {}).reduce((s, o) => s + Object.keys(o).length, 0);
    const epiOpen = G.SAGAS.filter(G.sagaEpiOpen).length;
    const have = Object.keys(G.curios()).length, setsOpen = G.CURIO_SETS.filter(S => !G.curioDone(S));
    const zMiss = G.CURIO_SETS.filter(S => S.z && !G.curioDone(S)).sort((a, b) => G.curioCount(b) - G.curioCount(a))[0];
    const mastN = G.MAST_Z.filter(z => G.mastDone(z.id)).length;
    const hx = Math.max(0, ...Object.values(ch.hmax || {})), T = G.tower(ch), D = G.delve(ch);
    // Jeder Modus hat seine Rolle (r): wofür er sich lohnt
    const g = [
      { id: 'path', i: '🏰', n: 'Dungeons auf Stufe 60', r: 'Erste Ausrüstung für den Schlachtzug', s: P.steps[0].ok ? '✓ alle geschafft' : `${cnt(P.steps[0])} geschafft`, ok: P.steps[0].ok, go: 'map|dungeon' },
      { id: 'raid', i: '🐉', n: 'Schlachtzüge', r: 'Set-Teile und die beste Ausrüstung', s: P.steps[1].ok ? '✓ beide bezwungen' : `${cnt(P.steps[1])} bezwungen`, ok: P.steps[1].ok, go: 'map|raid' },
      { id: 'saga', i: '📖', n: 'Heldensagen', r: 'Relikte und Ruhm', s: sagaOpen ? `${sagaOpen} noch nie vollendet` : pathOpen > 0 ? `${pathOpen} Relikte noch offen` : epiOpen ? `${epiOpen} Epiloge offen` : '✓ alles erreicht', ok: !sagaOpen && !pathOpen && !epiOpen, go: 'map|saga', x: sagaLife ? `${sagaLife} in diesem Leben offen` : '' },
      { id: 'curio', i: '🏺', n: 'Sammlung', r: 'Ruhm', s: `${have}/${G.CURIO_N} Stücke, ${G.CURIO_SETS.length - setsOpen.length}/${G.CURIO_SETS.length} Sammlungen`, ok: !setsOpen.length, go: 'fame|curio', x: zMiss ? `Am nächsten dran: ${G.chestPlace(zMiss.z)} (${G.curioCount(zMiss)}/${zMiss.items.length})` : '' },
      { id: 'mast', i: '🗺️', n: 'Gebietsmeisterschaft', r: 'Ruhm und Vorteile im Gebiet', s: `${mastN}/${G.MAST_Z.length} Gebiete gemeistert`, ok: mastN >= G.MAST_Z.length, go: 'map|zone' },
      { id: 'hero', i: '🔥', n: 'Heroische Stufen', r: 'Bessere Ausrüstung', s: hx ? `bis +${hx} frei` : 'nach dem ersten Abschluss', ok: false, go: 'map|dungeon' },
      { id: 'delve', i: '⛏️', n: 'Tiefe Stollen', r: 'Rohstoffe und Edelsteine', s: D.best ? `Rekord Tiefe ${D.best}` : 'noch nicht betreten', ok: false, go: 'map|delve' },
      { id: 'tower', i: '🗼', n: 'Turm', r: `Ruhm: +${G.FAME.tower} je 10 Etagen`, s: T.best ? `Rekord Etage ${T.best}` : 'noch nicht betreten', ok: false, go: 'map|tower' },
      { id: 'reb', i: '✦', n: 'Wiedergeburt', r: 'Prestigepunkte für den Ahnenbaum', s: `jetzt +${G.prestigePoints(ch)} ✦`, ok: false, go: 'fame|prestige' }
    ];
    // Empfehlung: zuerst der Weg auf 60, dann Sagen und Epiloge, dann die Sammlung, sonst die Wiedergeburt
    const rec = !P.steps[0].ok ? 'path' : !P.steps[1].ok ? 'raid' : (sagaOpen && sagaLife) || epiOpen ? 'saga' : setsOpen.length && have < G.CURIO_N * 0.5 ? 'curio' : 'reb';
    g.forEach(x => { x.rec = x.id === rec; });
    return { list: g, rec: g.find(x => x.rec) };
  };
  G.legacyCheck = () => {
    let got = false;
    G.acc.chars.forEach(c => {
      if ((c.maxLevel || c.level) < G.MAX_LEVEL || G.acc.legacy[c.cls]) return;
      G.acc.legacy[c.cls] = Date.now(); got = true;
      const l = G.LEGACY[c.cls];
      G.log(`🏛️ Vermächtnis „${l.n}“ (${G.CLASSES[c.cls].n}): +${G.FAME.legacy} Ruhm.`, 'lvl', 'imp'); G.toast(`🏛️ Vermächtnis: ${l.n}`);
    });
    if (got) { G.recalc(); G.dirty(); }
  };

  // ---------- Paragon-Meilensteine: alle 10 Stufen eine von drei Wirkungen ----------
  G.MILE = [
    [{ n: 'Wucht', i: '💥', fx: { critDmg: 10 } }, { n: 'Bollwerk', i: '🧱', fx: { dmgTakenPct: -4 } }, { n: 'Eile', i: '⚡', fx: { hastePct: 3 } }],
    [{ n: 'Riesentöter', i: '👑', fx: { bossPct: 8 } }, { n: 'Lebensquell', i: '🍖', fx: { killHealPct: 4 } }, { n: 'Spürnase', i: '🍀', fx: { dropPct: 10 } }],
    [{ n: 'Meisterschaft', i: '⚔️', fx: { dmgPct: 4 } }, { n: 'Hünenkraft', i: '❤️', fx: { hpPct: 6 } }, { n: 'Reichtum', i: '💰', fx: { goldPct: 12 } }],
    [{ n: 'Vollstrecker', i: '☠️', fx: { execPct: 10 } }, { n: 'Zweiter Atem', i: '🛡️', fx: { lowHpDrPct: 12 } }, { n: 'Wissensdurst', i: '📖', fx: { xpPct: 6 } }]
  ];
  G.mileSet = n => G.MILE[(n / 10 - 1) % G.MILE.length];
  G.mileList = ch => { const out = []; for (let n = 10; n <= ((ch.para && ch.para.lvl) || 0); n += 10) out.push(n); return out; };
  G.mileOpen = ch => G.mileList(ch).filter(n => !((ch.para.ms || {})[n] >= 0)).length;
  G.mileSetPick = (ch, n, i) => { if (!G.mileList(ch).includes(n) || !G.mileSet(n)[i]) return; const p = G.para(ch); p.ms = p.ms || {}; p.ms[n] = i; G.recalc(); G.dirty(); };

  // ---------- Waffenfertigkeit (0–100 je Waffenart) ----------
  G.WSK = { hit: 2, dmg: 4 };
  G.wskWeapon = ch => { const r = G.CLASSES[ch.cls].ranged && G.rangedWeapon(ch), w = r || ch.eq.main; return w && G.WEAP[w.t] ? w.t : null; };
  G.wskFx = ch => { const t = G.wskWeapon(ch), s = (t && (ch.wsk || {})[t]) || 0; return s >= 1 ? { hitAdd: G.WSK.hit * Math.floor(s) / 100, dmgPct: G.WSK.dmg * Math.floor(s) / 100 } : {}; };
  G.wskGain = (ch, kills) => {
    const w = ch.wsk || (ch.wsk = {}), types = new Set([G.wskWeapon(ch), G.offWeapon(ch) && ch.eq.off.t].filter(Boolean));
    types.forEach(t => {
      const a = w[t] || 0; if (a >= 100) return;
      // nähert sich 100: nach rund 1.000 Siegen gemeistert
      const b = Math.min(100, 110 - (110 - a) * Math.exp(-0.25 / 110 * (kills || 1)));
      w[t] = Math.round(b * 1000) / 1000;
      if (Math.floor(b) > Math.floor(a)) { if (Math.floor(b / 25) > Math.floor(a / 25)) G.log(`🗡️ Waffenfertigkeit ${G.WEAP[t].tn}: ${Math.floor(b)}`, 'lvl'); G.recalc(); }
    });
  };
})(window.G);
