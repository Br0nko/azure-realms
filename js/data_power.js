// Legendäre Kräfte: besondere Gegenstände, die die Spielweise ändern. Jede gehört zu einem festen Boss
(function (G) {
  // cls: Klasse (null = alle) · slot: Platz · src: [Dungeon, Boss] · d: Wirkung · worth: gemessener Nutzen [Angriff, Verteidigung]
  // fx: feste Werte · on: Kampfereignisse (X = Werkzeuge aus combat.js, x = Angaben zum Ereignis, w = Merkzettel dieser Kraft im Kampf)
  const P = G.POWERS = [
    // ---------- Klassen, erste Kraft (Burg Schattenzahn, um Stufe 20) ----------
    { id: 'war1', cls: 'warrior', n: 'Gurt des letzten Zorns', slot: 'waist', src: ['schattenzahn', 2], i: '🩸', d: 'Je weniger Gesundheit du hast, desto schneller schlägst du zu: bis zu doppelt so schnell.', lore: 'Der Fürst trug ihn, bis er vergaß, wofür er kämpfte.', worth: [0.1, 0.05],
      on: { tick: X => { const v = 20 * Math.min(5, Math.round((1 - X.hp()) * 6)); if (v > 0) X.buff('leg_war1', `🩸 Letzter Zorn +${v}\u00a0%`, 2, { hastePct: v }); } } },
    { id: 'pal1', cls: 'paladin', n: 'Handschuhe der Morgenröte', slot: 'hands', src: ['schattenzahn', 0], i: '🌅', d: 'Jede dritte Fähigkeit ruft einen Lichtstrahl: Er trifft den Gegner hart und heilt dich um 4 % deiner Gesundheit.', lore: 'Wer sie anlegt, sieht für einen Augenblick den ersten Morgen.', worth: [0.1, 0.05],
      on: { cast: (X, x, w) => { w.n = (w.n || 0) + 1; if (w.n >= 3) { w.n = 0; X.hit('🌅 Lichtstrahl', X.pow(0.8)); X.heal(0.04, 'Lichtstrahl'); } } } },
    { id: 'hun1', cls: 'hunter', n: 'Schultern des Rudelführers', slot: 'shoulder', src: ['schattenzahn', 0], i: '🐺', d: 'Ein Geisterwolf kämpft an deiner Seite.', lore: 'Graufang fiel. Sein Rudel sucht einen neuen Anführer.', worth: [0.1, 0],
      on: { tick: (X, x, w) => { w.t = (w.t === undefined ? 1 : w.t) - x.dt; if (w.t <= 0) { w.t = 2; X.hit('🐺 Geisterwolf', X.pow(0.2) * (0.8 + Math.random() * 0.4), 'auto'); } } } },
    { id: 'rog1', cls: 'rogue', n: 'Maske des Fürsten', slot: 'head', src: ['schattenzahn', 2], i: '🎭', d: 'Jeder neue Gegner und jeder Gegenstoß füllt sofort alle Combopunkte.', lore: 'Hinter ihr hat niemand je ein Gesicht gesehen.', worth: [0.1, 0.02],
      on: { foe: X => X.combo(), counter: X => X.combo() } },
    { id: 'pri1', cls: 'priest', n: 'Kapuze der Dornenseele', slot: 'head', src: ['schattenzahn', 1], i: '🥀', d: 'Alle 10 Sek. umgibt dich ein Schild über 8 % deiner Gesundheit. Was deine Schilde abfangen, trifft den Gegner.', lore: 'Der Alchemist fürchtete nur eines: sein eigenes Spiegelbild.', worth: [0.05, 0.1],
      on: { tick: (X, x, w) => { if (!(w.at > X.now())) { w.at = X.now() + 10; X.shield('leg_pri1', '🥀 Dornenseele', 10, 0.08); } }, absorb: (X, x) => X.hit('🥀 Dornenseele', Math.min(x.v * 1.5, X.pow(1.5)), 'side') } },
    { id: 'sha1', cls: 'shaman', n: 'Fäuste des Gewitters', slot: 'hands', src: ['schattenzahn', 1], i: '⛈️', d: 'Jeder fünfte Treffer ruft einen Blitz auf alle Gegner herab.', lore: 'Es riecht nach Regen, wenn du sie ballst.', worth: [0.13, 0],
      on: { hit: (X, x, w) => { w.n = (w.n || 0) + 1; if (w.n >= 5) { w.n = 0; X.hitAll('⛈️ Gewitterblitz', X.pow(0.45)); } } } },
    { id: 'mag1', cls: 'mage', n: 'Mantel der Zwillingsflamme', slot: 'back', src: ['schattenzahn', 1], i: '☄️', d: 'Deine Zauber springen mit einem Drittel ihrer Kraft auf jeden weiteren Gegner über. Steht er allein, trifft ihn ein Funke mit 12 %.', lore: 'Zwei Flammen, ein Docht.', worth: [0.11, 0],
      on: { hit: (X, x) => { if (!x.ab) return; if (X.n() > 1) X.others('☄️ Zwillingsflamme', x.v / 3); else X.hit('☄️ Zwillingsflamme', x.v * 0.12, 'side'); } } },
    { id: 'wlk1', cls: 'warlock', n: 'Robe der wandernden Qual', slot: 'chest', src: ['schattenzahn', 2], i: '🕸️', d: 'Stirbt ein Gegner, springen deine Flüche auf den nächsten über. Dein Schaden über Zeit ist um 20 % höher.', lore: 'Nichts vergeht. Es zieht nur weiter.', worth: [0.06, 0.05], fx: { dotSpread: 100, dotPct: 20 } },
    { id: 'dru1', cls: 'druid', n: 'Stiefel der Wurzelwacht', slot: 'feet', src: ['schattenzahn', 0], i: '🌿', d: 'Alle 10 Sek. lässt dein nächster kritischer Treffer Ranken aus dem Boden brechen: Sie treffen hart und halten den Gegner 2 Sek. fest.', lore: 'Wo du stehst, wächst etwas.', worth: [0.07, 0.08],
      on: { crit: (X, x, w) => { if (!(w.at > X.now())) { w.at = X.now() + 10; X.hit('🌿 Ranken', X.pow(1.3)); X.stun('leg_dru1', '🌿 Ranken', 2); } } } },
    // ---------- Klassen, zweite Kraft (Nekropole Frostweh, Stufe 56–60) ----------
    { id: 'war2', cls: 'warrior', n: 'Helm des Schlachtrauschs', slot: 'head', src: ['frostweh', 0], i: '🐂', d: 'Kritische Treffer geben 8 Wut und verkürzen alle Abklingzeiten um 1 Sek.', lore: 'Innen eingeritzt: „Noch einmal.“', worth: [0.08, 0.02],
      on: { crit: X => { X.res(8); X.cdr(1); } } },
    { id: 'pal2', cls: 'paladin', n: 'Brustplatte des Eides', slot: 'chest', src: ['frostweh', 2], i: '⚜️', d: 'Nach jeder Schutzfähigkeit machst du 10 Sek. lang 30 % mehr Schaden.', lore: 'Wer schützt, darf auch richten.', worth: [0.09, 0],
      on: { guard: X => X.buff('leg_pal2', '⚜️ Eid', 10, { dmgPct: 30 }) } },
    { id: 'hun2', cls: 'hunter', n: 'Köcher der vier Winde', slot: 'back', src: ['frostweh', 1], i: '🌬️', d: 'Jeder vierte Schuss trifft um 70 % härter und fliegt durch alle Gegner.', lore: 'Drei Winde kennt jeder. Der vierte kennt dich.', worth: [0.13, 0],
      on: { pre: (X, x, w) => { if (!x.shot) return; w.n = (w.n || 0) + 1; if (w.n >= 4) { w.n = 0; w.go = 1; x.mul *= 1.7; } }, hit: (X, x, w) => { if (w.go && x.shot) { w.go = 0; X.others('🌬️ Vierter Wind', x.v); } } } },
    { id: 'rog2', cls: 'rogue', n: 'Handschuhe des Doppelgängers', slot: 'hands', src: ['frostweh', 0], i: '👥', d: 'Finisher mit mindestens vier Combopunkten schlagen ein zweites Mal mit halber Kraft zu.', lore: 'Zwei Hände, vier Schatten.', worth: [0.08, 0],
      on: { cast: (X, x) => { if (x.cp >= 4 && x.v > 0) X.hit('👥 Doppelgänger', x.v * 0.5); } } },
    { id: 'pri2', cls: 'priest', n: 'Schleier des Nachhalls', slot: 'back', src: ['frostweh', 1], i: '🌒', d: 'Alle 12 Sek. wiederholt dein Schatten deinen nächsten Schadenszauber mit drei Vierteln seiner Kraft.', lore: 'Morwen sprach jedes Gebet zweimal.', worth: [0.13, 0],
      on: { cast: (X, x, w) => { if (x.v > 0 && !(w.at > X.now())) { w.at = X.now() + 12; X.hit('🌒 Nachhall', x.v * 0.75); } } } },
    { id: 'sha2', cls: 'shaman', n: 'Gürtel der Ahnenquelle', slot: 'waist', src: ['frostweh', 2], i: '🗿', d: 'Fällst du unter 40 % Gesundheit, heilt dich ein Totem um 30 % und du kämpfst 10 Sek. lang um 40 % schneller. Alle 30 Sek.', lore: 'Die Ahnen schulden dir noch etwas.', worth: [0.03, 0.15],
      on: { tick: (X, x, w) => { if (X.hp() < 0.4 && !(w.at > X.now())) { w.at = X.now() + 30; X.heal(0.3, 'Ahnenquelle'); X.buff('leg_sha2', '🗿 Ahnenquelle', 10, { hastePct: 40 }); } } } },
    { id: 'mag2', cls: 'mage', n: 'Krone des Zeitwirkers', slot: 'head', src: ['frostweh', 1], i: '⏳', d: 'Alle 20 Sek. zauberst du 5 Sek. lang 50 % schneller und gewinnst 10 % Mana zurück.', lore: 'Sie tickt. Man gewöhnt sich daran.', worth: [0.1, 0],
      on: { tick: (X, x, w) => { w.t = (w.t || 0) + x.dt; if (w.t >= 20) { w.t = 0; X.res(X.maxRes() * 0.1); X.buff('leg_mag2', '⏳ Zeitriss', 5, { hastePct: 50 }); } } } },
    { id: 'wlk2', cls: 'warlock', n: 'Schultern des Seelenfängers', slot: 'shoulder', src: ['frostweh', 0], i: '👻', d: 'Jeder besiegte Gegner gibt dir eine Seele (höchstens 5): +3 % Schaden je Seele, bis du fällst oder 5 Min. nichts besiegst.', lore: 'Sie flüstern. Meist sind es Beschwerden.', worth: [0.13, 0],
      on: { kill: (X, x, w) => { w.n = Math.min(5, (w.n || 0) + 1); X.buff('leg_wlk2', `👻 Seelen ×${w.n}`, 300, { dmgPct: 3 * w.n }); }, tick: (X, x, w) => { if (w.n && !X.has('leg_wlk2')) w.n = 0; }, lost: (X, x, w) => { w.n = 0; X.off('leg_wlk2'); } } },
    { id: 'dru2', cls: 'druid', n: 'Fell des Unbeugsamen', slot: 'chest', src: ['frostweh', 2], i: '🐻', d: 'Ein tödlicher Treffer lässt dich mit 40 % Gesundheit stehen, danach machst du 10 Sek. lang 30 % mehr Schaden. Alle 2 Min.', lore: 'Der Winter hat es versucht. Der Winter ist gegangen.', worth: [0.02, 0.3],
      on: { lethal: (X, x, w) => { if (w.at > X.now()) return; w.at = X.now() + 120; x.saved = 0.4; X.buff('leg_dru2', '🐻 Unbeugsam', 10, { dmgPct: 30 }); } } },
    // ---------- Für alle ----------
    { id: 'all1', cls: null, n: 'Ring der stillen Brandung', slot: 'ring', src: ['dornen', 2], i: '🌊', d: 'Wehrst du eine Welle ab, bist du sofort vollständig geheilt.', lore: 'An ihm bricht sich jedes Meer.', worth: [0, 0.25],
      on: { parry: X => X.heal(1, 'Stille Brandung') } },
    { id: 'all2', cls: null, n: 'Amulett des ersten Schlags', slot: 'neck', src: ['uldarin', 2], i: '🗡️', d: 'Deine erste Fähigkeit gegen jeden Gegner trifft zweieinhalbmal so hart.', lore: 'Orrun hielt nichts von langen Reden.', worth: [0.07, 0],
      on: { pre: (X, x) => { if (x.ab && !x.foe.leg1) { x.foe.leg1 = 1; x.mul *= 2.5; X.say('Erster Schlag!'); } } } },
    { id: 'all3', cls: null, n: 'Umhang des Eroberers', slot: 'back', src: ['tempel', 2], i: '🚩', d: 'Jeder Sieg macht dich 30 Sek. lang um 8 % schneller, bis zu dreimal.', lore: 'Er weht auch ohne Wind.', worth: [0.1, 0],
      on: { kill: (X, x, w) => { w.n = X.has('leg_all3') ? Math.min(3, (w.n || 0) + 1) : 1; X.buff('leg_all3', `🚩 Siegeszug ×${w.n}`, 30, { hastePct: 8 * w.n }); } } },
    { id: 'all4', cls: null, n: 'Auge des Sturmdrachen', slot: 'trinket', src: ['sturmthron', 4], i: '🐉', d: 'Dein Gegenstoß trifft noch einmal um die Hälfte härter und macht den nächsten Trank sofort bereit.', lore: 'Es blinzelt nie zuerst.', worth: [0.13, 0.02],
      stagX: 1.5, on: { counter: X => X.potion() } }
  ];
  const MAP = G.POWER_MAP = {}; P.forEach(p => { MAP[p.id] = p; });
  G.LEG_MAX = 2;   // so viele Kräfte wirken zugleich
  G.LEG_LVL = 10;  // ab dieser Stufe schmiedet die Werkstatt gefundene Legendäre
  G.LEG_P = { first: [1, 0], dungeon: [0.35, 0.2], late: [0.25, 0.15], raid: [0.2, 0.15] };

  const book = G.legBook = () => { const a = G.acc; return a.leg || (a.leg = { got: {}, miss: {}, find: [], best: {} }); };
  G.legSrc = p => { const d = G.DUNGEON_MAP[p.src[0]]; return { d, boss: d.bosses[p.src[1]] }; };
  G.legFor = cls => P.filter(p => !p.cls || p.cls === cls);
  // Chance beim nächsten Sieg über den Boss; jeder Sieg ohne Fund erhöht sie. Auch Gefundenes fällt wieder, dann mit neuen Nebenwerten
  G.legChance = p => { const [a, b] = G.LEG_P[p.src[0] === 'schattenzahn' ? (book().got[p.id] ? 'late' : 'first') : G.legSrc(p).d.raid ? 'raid' : p.src[0] === 'frostweh' ? 'late' : 'dungeon']; return Math.min(1, a + b * (book().miss[p.id] || 0)); };
  // Was dieser Held in einem Dungeon jagen kann
  G.legAt = (ch, id) => G.legFor(ch.cls).filter(p => p.src[0] === id);

  // Noch nicht gefundene Kräfte dieses Helden in einer Liste von Dungeons
  G.legMiss = (ch, list) => list.reduce((n, d) => n + G.legAt(ch, d.id).filter(p => !book().got[p.id]).length, 0);

  // ---------- Getragene Kräfte ----------
  const worn = (eq, skip) => { const s = new Set(); for (const k of G.SLOTS) { const it = eq[k]; if (it && it.leg && k !== skip && MAP[it.leg]) s.add(it.leg); } return s; };
  G.legOf = ch => [...worn(ch.eq)].slice(0, G.LEG_MAX).map(id => MAP[id]).filter(p => !p.cls || p.cls === ch.cls);
  // Passt noch eine Kraft an den Helden, wenn das Teil an diesen Platz kommt?
  G.legFull = (ch, it, slot) => { if (!it || !it.leg) return false; const w = worn(ch.eq, slot); return w.has(it.leg) || w.size >= G.LEG_MAX; };
  G.legWorth = ch => { let o = 1, d = 1; for (const p of G.legOf(ch)) { o *= 1 + p.worth[0]; d *= 1 + p.worth[1]; } return [o, d]; };

  // ---------- Gegenstand ----------
  // Beste Fassung je Kraft: plus = zusätzliches Itemlevel aus schweren Kämpfen (wirkt auf Stufe 60), sec = Nebenwerte je Klasse
  const best = id => { const b = book(); b.best = b.best || {}; return b.best[id] || (b.best[id] = { plus: 0, sec: {} }); };
  G.legBest = (ch, id) => { const b = best(id); return { plus: b.plus, sec: b.sec[ch.cls] || ['sta', 'crit'] }; };
  // Mehr Itemlevel für Funde aus Raids und heroischen Stufen
  G.LEG_HERO = 3; // wie bei anderer Beute (G.HERO_ILVL)
  G.legPlus = (d, N, b) => (d.raid ? 2 + 2 * (b || 0) : 0) + G.LEG_HERO * (N || 0);
  G.LEG_RAID = Math.max(...P.map(p => { const r = G.RAIDS.find(d => d.id === p.src[0]); return r ? G.legPlus(r, 0, p.src[1]) : 0; }));
  G.legIlvl = (ch, plus) => (ch.level >= G.MAX_LEVEL ? 66 + (plus || 0) : ch.level + 3) + 3 * (ch.prestige || 0);
  const mainOf = ch => { const w = G.weights(ch); return ['sp', 'str', 'agi'].reduce((a, b) => ((w[b] || 0) > (w[a] || 0) ? b : a)); };
  // Zwei Nebenwerte, die der Klasse nützen, anders als die bisherigen
  const rollSec = (ch, old) => {
    const w = G.weights(ch), L = ['sta', 'crit', 'haste', 'hit', 'int', 'spi'].filter(k => (w[k] || 0) >= 0.5), all = [];
    L.forEach((a, i) => L.slice(i + 1).forEach(b => { if (!old || !(old.includes(a) && old.includes(b))) all.push([a, b]); }));
    return G.pick(all);
  };
  G.legSec = sec => sec.map(k => G.STAT_N[k].replace(/^%\s/, '')).map(t => t[0].toUpperCase() + t.slice(1)).join(' und ');
  // Werte: Hauptwert der Spezialisierung und zwei Nebenwerte
  const make = (ch, id, v) => {
    const p = MAP[id], cls = G.CLASSES[ch.cls], main = mainOf(ch), w = { [main]: 1.5 }; v.sec.forEach(k => { w[k] = 1; });
    const it = G.genItem({ ilvl: G.legIlvl(ch, v.plus), q: 5, cat: p.slot, t: G.ARMOR_SLOTS.includes(p.slot) ? G.bestArmor(cls, ch.level) : undefined, cls: ch.cls, w, name: p.n, req: Math.min(60, ch.level) });
    it.leg = id; it.main = main; it.sec = v.sec.slice(); it.lock = 1; it.sell = Math.max(1, Math.round(it.sell / 25)); return it;
  };
  G.legItem = (ch, id) => make(ch, id, G.legBest(ch, id));
  // Vorhandenes Teil auf neue Werte bringen. Sockel, Verzauberung und Aufwertung bleiben
  const refit = (it, nw) => {
    Object.assign(it, { t: nw.t, req: nw.req, ilvl: nw.ilvl, st: Object.assign({}, nw.st), armor: nw.armor, n: nw.n, sell: nw.sell, main: nw.main, sec: nw.sec });
    if (it.up) {
      it.base = { st: Object.assign({}, nw.st), armor: nw.armor, min: nw.min, max: nw.max, ilvl: nw.ilvl, n: nw.n };
      const f = 1 + (it.upB || 0); for (const k in it.st) it.st[k] = Math.max(it.st[k] + it.up, Math.round(it.st[k] * f));
      if (it.armor) it.armor = Math.round(it.armor * f); it.ilvl += it.up; it.n = `${nw.n} +${it.up}`;
    }
    return it;
  };
  const own = G.legOwn = (ch, id) => G.SLOTS.map(s => ch.eq[s]).concat(ch.inv).find(it => it && it.leg === id);
  // Liegt das Teil in der gemeinsamen Bank, zählt es ebenfalls als vorhanden
  const banked = G.legBank = id => G.acc.bank.find(it => it && it.leg === id);
  const have = (ch, id) => own(ch, id) || banked(id);
  // Lohnt sich die Schmiede? Zu niedriges Itemlevel, andere Spezialisierung oder andere Nebenwerte im Buch
  G.legStale = (ch, it) => { const v = G.legBest(ch, it.leg); return (it.base || it).ilvl < G.legIlvl(ch, v.plus) || it.main !== mainOf(ch) || String(it.sec) !== String(v.sec); };
  G.legForgeCost = (ch, it) => { const il = G.legIlvl(ch); return { gold: G.workGold(il * il * (it ? 8 : 16)), ess: (it ? 2 : 4) * G.tier(il) }; };
  // Neu schmieden oder auf den Stand von Held und Buch bringen
  G.legForge = (ch, id) => {
    const p = MAP[id], old = own(ch, id); if (!p || !book().got[id] || (p.cls && p.cls !== ch.cls)) return 'Das kannst du nicht schmieden.';
    if (ch.level < G.LEG_LVL) return `Erst ab Stufe ${G.LEG_LVL}.`;
    if (!old && banked(id)) return 'Es liegt in deiner Bank.';
    if (old && !G.legStale(ch, old)) return 'Schon auf deinem Stand.';
    if (!old && ch.inv.length >= G.capacity(ch)) return 'Taschen sind voll.';
    const c = G.legForgeCost(ch, old), e = G.payErr(c); if (e) return e;
    G.pay(c); const nw = G.legItem(ch, id);
    if (old) refit(old, nw); else { ch.inv.push(nw); G.log(`🌠 Neu geschmiedet: <span class="q5">${G.esc(nw.n)}</span>`, 'loot'); }
    G.recalc(); G.dirty(); return null;
  };

  // ---------- Fund ----------
  // Nach dem Sieg über einen Boss würfeln. Der Fund bleibt verhüllt, bis der Spieler ihn aufdeckt
  G.legRoll = (ch, d, bossIdx, N) => {
    const b = book(), plus = G.legPlus(d, N, bossIdx);
    for (const p of G.legAt(ch, d.id)) {
      if (p.src[1] !== bossIdx) continue;
      // Wartet schon ein Fund dieser Kraft, zählt nur ein höheres Itemlevel
      const w = b.find.find(f => f.id === p.id); if (w) { w.plus = Math.max(w.plus || 0, plus); continue; }
      if (!G.chance(G.legChance(p))) { b.miss[p.id] = (b.miss[p.id] || 0) + 1; G.log(`🌠 Keine legendäre Beute. Beim nächsten Sieg über ${G.esc(d.bosses[bossIdx])}: ${Math.round(G.legChance(p) * 100)}\u00a0%`, 'loot'); continue; }
      b.find.push({ id: p.id, ch: ch.id, plus, re: b.got[p.id] ? 1 : 0 }); b.got[p.id] = b.got[p.id] || Date.now(); delete b.miss[p.id];
      if (G.C) G.C.beam = Date.now();
      G.log('🌠 <b>Ein Lichtstrahl steigt auf.</b> Etwas Legendäres wartet auf dich!', 'lvl', 'imp'); G.notify('Legendäre Beute!', 'Decke deinen Fund auf.'); G.sfx('epic'); G.dirty();
    }
  };
  // Nächster Fund, den der aktive Held aufdecken kann
  G.legWait = ch => book().find.find(f => MAP[f.id] && (!MAP[f.id].cls || MAP[f.id].cls === ch.cls));
  // Fund ansehen: bisherige und neue Fassung. Das höhere Itemlevel gilt für beide, gewählt werden nur die Nebenwerte
  G.legPeek = ch => {
    const f = G.legWait(ch); if (!f) return null;
    const v = G.legBest(ch, f.id), plus = Math.max(v.plus, f.plus || 0);
    if (!f.sec || f.cls !== ch.cls) { f.sec = rollSec(ch, f.re ? v.sec : null); f.cls = ch.cls; G.save(); }
    const has = have(ch, f.id), item = sec => { const nw = make(ch, f.id, { plus, sec }); return has ? refit(Object.assign({}, has), nw) : nw; };
    const a = f.re ? item(v.sec) : null, b = item(f.sec), s = has ? G.SLOTS.find(k => ch.eq[k] === has) || G.slotsFor(ch, b)[0] : G.slotsFor(ch, b)[0];
    return { f, plus, was: v.plus, has, a, b, d: a ? G.gearDiff(G.gearVals(ch, G.eqWith(ch, a, s)), G.gearVals(ch, G.eqWith(ch, b, s))) : null };
  };
  // Fund nehmen. keep: bisherige Nebenwerte behalten
  G.legTake = (ch, keep) => {
    const P = G.legPeek(ch); if (!P) return null;
    const { f, has } = P, b = best(f.id), nw = keep && P.a ? P.a : P.b; book().find.splice(book().find.indexOf(f), 1);
    b.plus = P.plus; b.sec[ch.cls] = nw.sec.slice();
    let it = nw; if (has) it = Object.assign(has, nw, { id: has.id }); else ch.inv.push(nw);
    if (!f.re) { G.statLoot(it); G.sesAdd('q5', 1); }
    G.log(`🌠 <span class="q5">${G.esc(it.n)}</span> ${f.re ? (keep ? 'behält seine Werte' : 'trägt neue Werte') : 'gehört dir'}!`, 'lvl', 'imp'); G.recalc(); G.save(); G.dirty(); return it;
  };
})(window.G);
