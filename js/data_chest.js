// Gebietstruhen und Sammlung: Jede Truhe weiß, woher sie stammt. Sie bringt Beute dieses Ortes
// und manchmal ein Sammelstück. Volle Sammlungen stärken alle Helden für immer
(function (G) {
  const mod = k => (((G.S && G.S.mod[k]) || 0) / 100);

  // ---------- Sammlungen ----------
  // z: Fundort für alle Stücke; bei Heimat und Trophäen hat jedes Stück einen eigenen Fundort (Stück.z)
  G.CURIO_SETS = [
    { id: 'heimat', n: 'Erinnerungen der Heimat', i: '🏡', fx: { xpPct: 2 }, items: [
      ['ahre', 'Goldene Ähre', '🌾', 'goldauen'], ['krug', 'Zwergischer Bierkrug', '🍺', 'frostgipfel'], ['blatt', 'Mondsilberblatt', '🍃', 'mondhain'],
      ['feder', 'Glutfeder', '🪶', 'glutsteppe'], ['laterne', 'Moorlaterne', '🏮', 'totenmoor'], ['horn', 'Präriehorn', '📯', 'weite']] },
    { id: 'kupfer', n: 'Schätze der Kupferhügel', i: '🪔', z: 'kupfer', fx: { goldPct: 2 }, items: [
      ['lampe', 'Alte Grubenlampe', '🪔'], ['nagel', 'Kupferner Glücksnagel', '📌'], ['kerze', 'Koboldkerze', '🕯️'], ['karte', 'Karte der alten Schächte', '🗺️']] },
    { id: 'daemmer', n: 'Geheimnisse des Dämmerforsts', i: '🦋', z: 'daemmer', fx: { dropPct: 2 }, items: [
      ['motte', 'Mondmotte im Glas', '🦋'], ['zahn', 'Geschnitzter Wolfszahn', '🦷'], ['puppe', 'Verwunschene Puppe', '🧸'], ['glocke', 'Glocke des Nachtwächters', '🔔']] },
    { id: 'klagen', n: 'Fundstücke aus dem Sumpf', i: '🐢', z: 'klagen', fx: { hpPct: 2 }, items: [
      ['ring', 'Versunkener Siegelring', '💍'], ['krone', 'Krone des Froschkönigs', '👑'], ['perle', 'Moorperle', '🫧'], ['panzer', 'Gebleichter Schildkrötenpanzer', '🐢']] },
    { id: 'sturm', n: 'Strandgut der Sturmküste', i: '🐚', z: 'sturm', fx: { goldPct: 2 }, items: [
      ['post', 'Flaschenpost', '🍾'], ['kompass', 'Messingkompass', '🧭'], ['krake', 'Krakensaugnapf', '🐙'], ['muschel', 'Muschelhorn', '🐚']] },
    { id: 'schwarz', n: 'Relikte der Schwarzfels-Öde', i: '🐉', z: 'schwarz', fx: { armorPct: 3 }, items: [
      ['obsidian', 'Obsidiansplitter', '🪨'], ['schuppe', 'Alte Drachenschuppe', '🐉'], ['stempel', 'Rußiger Zunftstempel', '🔨'], ['banner', 'Verkohltes Kriegsbanner', '🚩']] },
    { id: 'smaragd', n: 'Wunder der Smaragdwildnis', i: '🌺', z: 'smaragd', fx: { gatherPct: 5 }, items: [
      ['bluete', 'Traumblüte', '🌺'], ['eichel', 'Uralte Eichel', '🌰'], ['kaefer', 'Smaragdkäfer', '🪲'], ['floete', 'Schilfflöte', '🎶']] },
    { id: 'wueste', n: 'Schätze unter dem Sand', i: '🏺', z: 'wueste', fx: { dropPct: 2 }, items: [
      ['krug', 'Versiegelter Tonkrug', '🏺'], ['sonne', 'Sonnenscheibe', '☀️'], ['uhr', 'Sanduhr der Karawane', '⏳'], ['rose', 'Gläserne Wüstenrose', '🌹']] },
    { id: 'asche', n: 'Asche und Glut', i: '🔥', z: 'asche', fx: { dmgPct: 1.5 }, items: [
      ['glut', 'Ewige Glut', '🔥'], ['feder', 'Schwarze Feder', '🪶'], ['spiegel', 'Lavaglas-Spiegel', '🪞'], ['horn', 'Zerbrochenes Höllenhorn', '🦴']] },
    { id: 'seuche', n: 'Zeugen der Seuche', i: '🎭', z: 'seuche', fx: { hpPct: 2 }, items: [
      ['maske', 'Pestmaske', '🎭'], ['phiole', 'Gesegnete Phiole', '🧪'], ['glocke', 'Glocke der Totenwache', '🔔'], ['buch', 'Tagebuch einer Heilerin', '📔']] },
    { id: 'winter', n: 'Schätze aus dem Eis', i: '❄️', z: 'winter', fx: { allPct: 1 }, items: [
      ['blume', 'Eisblume', '❄️'], ['fell', 'Frostwolffell', '🐺'], ['traene', 'Gefrorene Träne', '💧'], ['eis', 'Splitter ewigen Eises', '🔷']] },
    { id: 'tief', n: 'Trophäen der Tiefe', i: '🏆', fx: { bossPct: 3 }, items: [
      ['zunder', 'Brandhands Zunderdose', '🧨', 'glutklamm'], ['helm', 'Grimmbarts Grubenhelm', '⛑️', 'kohle'], ['wolf', 'Silberner Wolfskopf', '🐺', 'schattenzahn'],
      ['fessel', 'Zerbrochene Fesseln', '⛓️', 'klingen'], ['dorn', 'Krasks Dornenzweig', '🌿', 'dornen'], ['fass', 'Weihrauchfass des Abtes', '🪔', 'kloster'],
      ['tafel', 'Tafel der Erbauer', '📜', 'uldarin'], ['idol', 'Schlangenidol', '🐍', 'tempel'], ['kriegshorn', 'Drakkons Kriegshorn', '📯', 'schwarzspitze'],
      ['splitter', 'Splitter des Phylakteriums', '💠', 'frostweh'], ['kern', 'Herz des Feuerfürsten', '❤️‍🔥', 'flammenherz'], ['sturm', 'Schuppe des Sturmdrachen', '⚡', 'sturmthron']] }
  ];
  G.CURIO = {}; G.CURIO_SET_MAP = {};
  G.CURIO_SETS.forEach(S => {
    G.CURIO_SET_MAP[S.id] = S;
    S.items = S.items.map(([k, n, i, z]) => { const c = { id: S.id + '_' + k, n, i, set: S.id, z: z || S.z }; G.CURIO[c.id] = c; return c; });
  });
  G.CURIO_N = Object.keys(G.CURIO).length;
  G.curios = () => (G.acc.curio = G.acc.curio || {});
  G.curioHas = id => !!G.curios()[id];
  G.curioCount = S => S.items.filter(c => G.curioHas(c.id)).length;
  G.curioDone = S => G.curioCount(S) >= S.items.length;
  G.curioFx = () => { const fx = {}; if (G.acc) for (const S of G.CURIO_SETS) if (G.curioDone(S)) for (const k in S.fx) fx[k] = (fx[k] || 0) + S.fx[k]; return fx; };
  // Sammelstücke, die eine Truhe von diesem Ort enthalten kann
  G.curiosAt = z => Object.values(G.CURIO).filter(c => c.z === z);

  // ---------- Herkunft der Truhen ----------
  const place = z => (G.ZONE_MAP[z] || G.DUNGEON_MAP[z] || {});
  G.chestPlace = z => place(z).n || '';
  G.chestIsDungeon = z => !!G.DUNGEON_MAP[z];
  // Herkunft aus dem Ort des Helden; in Stollen und anderswo das passende Gebiet zur Stufe
  G.chestOrigin = (ch, L) => {
    const l = ch && ch.loc;
    if (l && l.type === 'zone' && G.ZONE_MAP[l.id]) return G.ZONE_MAP[l.id].base || l.id;
    if (l && (l.type === 'dungeon' || l.type === 'raid')) return l.id;
    return G.zoneForLevel(ch, L || (ch && ch.level) || 1);
  };
  G.zoneForLevel = (ch, L) => {
    if (L <= 10) return (ch && G.RACES[ch.race] && G.RACES[ch.race].start) || 'goldauen';
    const Z = G.ZONES.filter(z => !z.hard && z.lv[0] > 1 && L >= z.lv[0] && L <= z.lv[1] + 2);
    return (Z.length ? Z[Z.length - 1] : G.ZONES.filter(z => !z.hard).slice(-1)[0]).id;
  };
  // Ausrüstungsart, die Truhen eines Gebiets bevorzugt enthalten (wie in den schweren Gebieten)
  G.chestCat = z => { const h = (G.HARD_ZONES || []).find(x => x.base === z); return h ? h.cat : { winter: 'waist', seuche: 'ring' }[z] || null; };

  // ---------- Truhen am Ende eines Dungeons ----------
  G.DCHEST = { p: 0.3, pN: 0.03, max: 0.6 };
  G.dungeonChest = (ch, r) => {
    const d = r.d, p = d.raid ? 1 : Math.min(G.DCHEST.max, G.DCHEST.p + G.DCHEST.pN * (r.N || 0));
    if (!G.chance(p)) return;
    const t = d.raid || G.chance(0.3) ? 'gold' : 'silver';
    G.addChest(t, r.L, null, d.id);
  };

  // ---------- Inhalt ----------
  // Gegenstand aus der Beute des Dungeons oder passend zum Gebiet
  G.chestItem = (ch, c, q) => {
    const ilvl = Math.min(c.L, ch.level) + (q >= 3 ? 4 : 1), d = G.DUNGEON_MAP[c.z];
    if (d && d.loot && d.loot.length) {
      for (let k = 0; k < 6; k++) {
        const e = G.pick(d.loot), it = G.genItem({ ilvl: Math.max(ilvl, c.L + 3), q: Math.max(q, d.raid && G.chance(0.4) ? 4 : 3), type: e[1], w: e[2], name: e[0], cls: ch.cls });
        if (G.canUseType(ch, it) && G.itemScore(ch, it) > 0) return it;
      }
    }
    const cat = G.chance(0.6) && G.chestCat(c.z);
    if (cat && G.ARMOR_SLOTS.includes(cat)) return G.fitItem(ch, { ilvl, q, type: `${cat}:${G.bestArmor(G.CLASSES[ch.cls], Math.min(60, ilvl))}` });
    if (cat && cat !== 'off') return G.fitItem(ch, { ilvl, q, cat });
    return G.fitItem(ch, { ilvl, q });
  };
  // Sammelstück würfeln: fehlende Stücke kommen bevorzugt
  G.chestCurio = (ch, c, out) => {
    const pool = G.curiosAt(c.z); if (!pool.length || !G.chance(G.CHESTS[c.t].curio * (1 + mod('dropPct')))) return;
    const miss = pool.filter(x => !G.curioHas(x.id)), cu = miss.length && G.chance(0.75) ? G.pick(miss) : G.pick(pool), S = G.CURIO_SET_MAP[cu.set];
    if (G.curioHas(cu.id)) {
      const gold = Math.round(G.mobMoney(c.L) * 20 * (1 + mod('goldPct')));
      G.acc.money += gold; out.gold += gold; G.stat('gold', gold);
      out.curios.push({ c: cu, dup: gold });
      return;
    }
    G.curios()[cu.id] = Date.now();
    const done = G.curioDone(S);
    out.curios.push({ c: cu, n: G.curioCount(S), of: S.items.length, done });
    G.log(`🏺 Neues Sammelstück: <b class="gold">${cu.i} ${G.esc(cu.n)}</b> (${S.n} ${G.curioCount(S)}/${S.items.length})`, 'loot', 'imp');
    if (done) { G.log(`🏺 Sammlung vollständig: <b>${S.n}</b>! ${G.fxDesc(S.fx)} für alle Helden, für immer.`, 'lvl', 'imp'); G.toast(`🏺 ${S.n} vollständig!`); G.sfx && G.sfx('epic'); G.notify && G.notify('Sammlung vollständig', S.n); }
    else G.toast(`🏺 ${cu.n}`);
  };
})(window.G = window.G || {});
