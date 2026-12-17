// Gebietstruhen und Sammlung: Jede Truhe weiß, woher sie stammt. Sie bringt Beute dieses Ortes
// und manchmal ein Sammelstück. Jedes Stück und jede volle Sammlung gibt Ruhm
(function (G) {
  const mod = k => (((G.S && G.S.mod[k]) || 0) / 100);

  // ---------- Sammlungen ----------
  // z: Fundort für alle Stücke; bei Heimat und Trophäen hat jedes Stück einen eigenen Fundort (Stück.z)
  G.CURIO_SETS = [
    { id: 'heimat', n: 'Erinnerungen der Heimat', i: '🏡', items: [
      ['ahre', 'Goldene Ähre', '🌾', 'goldauen'], ['krug', 'Zwergischer Bierkrug', '🍺', 'frostgipfel'], ['blatt', 'Mondsilberblatt', '🍃', 'mondhain'],
      ['feder', 'Glutfeder', '🪶', 'glutsteppe'], ['laterne', 'Moorlaterne', '🏮', 'totenmoor'], ['horn', 'Präriehorn', '📯', 'weite']] },
    { id: 'kupfer', n: 'Schätze der Kupferhügel', i: '🪔', z: 'kupfer', items: [
      ['lampe', 'Alte Grubenlampe', '🪔'], ['nagel', 'Kupferner Glücksnagel', '📌'], ['kerze', 'Koboldkerze', '🕯️'], ['karte', 'Karte der alten Schächte', '🗺️']] },
    { id: 'daemmer', n: 'Geheimnisse des Dämmerforsts', i: '🦋', z: 'daemmer', items: [
      ['motte', 'Mondmotte im Glas', '🦋'], ['zahn', 'Geschnitzter Wolfszahn', '🦷'], ['puppe', 'Verwunschene Puppe', '🧸'], ['glocke', 'Glocke des Nachtwächters', '🔔']] },
    { id: 'klagen', n: 'Fundstücke aus dem Sumpf', i: '🐢', z: 'klagen', items: [
      ['ring', 'Versunkener Siegelring', '💍'], ['krone', 'Krone des Froschkönigs', '👑'], ['perle', 'Moorperle', '🫧'], ['panzer', 'Gebleichter Schildkrötenpanzer', '🐢']] },
    { id: 'sturm', n: 'Strandgut der Sturmküste', i: '🐚', z: 'sturm', items: [
      ['post', 'Flaschenpost', '🍾'], ['kompass', 'Messingkompass', '🧭'], ['krake', 'Krakensaugnapf', '🐙'], ['muschel', 'Muschelhorn', '🐚']] },
    { id: 'schwarz', n: 'Relikte der Schwarzfels-Öde', i: '🐉', z: 'schwarz', items: [
      ['obsidian', 'Obsidiansplitter', '🪨'], ['schuppe', 'Alte Drachenschuppe', '🐉'], ['stempel', 'Rußiger Zunftstempel', '🔨'], ['banner', 'Verkohltes Kriegsbanner', '🚩']] },
    { id: 'smaragd', n: 'Wunder der Smaragdwildnis', i: '🌺', z: 'smaragd', items: [
      ['bluete', 'Traumblüte', '🌺'], ['eichel', 'Uralte Eichel', '🌰'], ['kaefer', 'Smaragdkäfer', '🪲'], ['floete', 'Schilfflöte', '🎶']] },
    { id: 'wueste', n: 'Schätze unter dem Sand', i: '🏺', z: 'wueste', items: [
      ['krug', 'Versiegelter Tonkrug', '🏺'], ['sonne', 'Sonnenscheibe', '☀️'], ['uhr', 'Sanduhr der Karawane', '⏳'], ['rose', 'Gläserne Wüstenrose', '🌹']] },
    { id: 'asche', n: 'Asche und Glut', i: '🔥', z: 'asche', items: [
      ['glut', 'Ewige Glut', '🔥'], ['feder', 'Schwarze Feder', '🪶'], ['spiegel', 'Lavaglas-Spiegel', '🪞'], ['horn', 'Zerbrochenes Höllenhorn', '🦴']] },
    { id: 'seuche', n: 'Zeugen der Seuche', i: '🎭', z: 'seuche', items: [
      ['maske', 'Pestmaske', '🎭'], ['phiole', 'Gesegnete Phiole', '🧪'], ['glocke', 'Glocke der Totenwache', '🔔'], ['buch', 'Tagebuch einer Heilerin', '📔']] },
    { id: 'winter', n: 'Schätze aus dem Eis', i: '❄️', z: 'winter', items: [
      ['blume', 'Eisblume', '❄️'], ['fell', 'Frostwolffell', '🐺'], ['traene', 'Gefrorene Träne', '💧'], ['eis', 'Splitter ewigen Eises', '🔷']] },
    { id: 'tief', n: 'Trophäen der Tiefe', i: '🏆', items: [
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
  // Erzähltexte der Sammelstücke
  G.CURIO_LORE = {
    "heimat_ahre": "Aus dem ersten Feld, das die Siedler von Goldauen bestellten. Sie wird nie welk.",
    "heimat_krug": "Ein Zwerg schwor, ihn nie leer zu trinken. Er hielt sein Wort, indem er ihn nie absetzte.",
    "heimat_blatt": "Fällt nur in Nächten mit vollem Mond und glänzt bis zum Morgen.",
    "heimat_feder": "Die Schamanen der Steppe sagen, sie stamme von einem Vogel aus Feuer.",
    "heimat_laterne": "Ihr Licht zeigt den Weg durch das Moor, aber nur wer ihr nicht folgt, kommt an.",
    "heimat_horn": "Einst rief es die Herden der Ebenen zusammen. Heute hört nur noch der Wind darauf.",
    "kupfer_lampe": "Ruß an der Haube, ein Name eingeritzt. Ihr Bergmann kam nie aus dem Schacht zurück.",
    "kupfer_nagel": "Kobolde schlagen ihn in jede neue Stollenwand. Fehlt er, stürzt sie ein, sagen sie.",
    "kupfer_kerze": "Brennt mit grüner Flamme und riecht nach Schwefel. Kobolde nennen sie Glücksbringer.",
    "kupfer_karte": "Zeigt Gänge, die es heute nicht mehr gibt, oder die nie jemand gefunden hat.",
    "daemmer_motte": "Sie leuchtet nur, wenn jemand in der Nähe lügt.",
    "daemmer_zahn": "Ein Jäger schnitzte die Namen seiner Hunde hinein. Der letzte Name ist sein eigener.",
    "daemmer_puppe": "Wer sie nachts ansieht, schwört, dass sie den Kopf gedreht hat.",
    "daemmer_glocke": "Läutete jede Stunde gegen die Dunkelheit, bis der Wächter verschwand.",
    "klagen_ring": "Das Siegel gehörte einem Fürsten, dessen Burg heute unter dem Sumpf liegt.",
    "klagen_krone": "Zu klein für jeden Kopf, außer dem eines sehr stolzen Froschs.",
    "klagen_perle": "Trüb wie Sumpfwasser, bis man sie gegen das Licht hält.",
    "klagen_panzer": "Groß genug, um darin zu schlafen. Jemand hat es getan, die Decke liegt noch drin.",
    "sturm_post": "Die Nachricht darin ist verwischt. Nur ein Wort ist lesbar: „Bald“.",
    "sturm_kompass": "Zeigt nicht nach Norden, sondern dorthin, wo sein Kapitän begraben liegt.",
    "sturm_krake": "Er haftet noch immer an allem, was man ihm hinhält.",
    "sturm_muschel": "Hält man es ans Ohr, hört man keine Wellen, sondern ein Lied.",
    "schwarz_obsidian": "Scharf genug zum Rasieren und kalt, obwohl er aus Feuer geboren wurde.",
    "schwarz_schuppe": "Älter als die Öde selbst. Kein Schmied hat sie je durchbohrt.",
    "schwarz_stempel": "Das Zeichen einer Schmiedezunft, die es seit dem Drachenfeuer nicht mehr gibt.",
    "schwarz_banner": "Unter ihm fiel ein ganzes Heer. Es selbst blieb stehen.",
    "smaragd_bluete": "Wer an ihr riecht, träumt in der Nacht von einem Wald ohne Ende.",
    "smaragd_eichel": "Die Druiden sagen, aus ihr wuchs der erste Baum der Wildnis. Sie ist noch warm.",
    "smaragd_kaefer": "Lebt nicht mehr, glänzt aber, als wäre er gerade aus dem Moos gekrochen.",
    "smaragd_floete": "Spielt man darauf, verstummen ringsum die Vögel und hören zu.",
    "wueste_krug": "Das Siegel ist unversehrt. Was darin ist, gluckst manchmal.",
    "wueste_sonne": "Aus Gold getrieben, zu Ehren eines Gottes, den niemand mehr kennt.",
    "wueste_uhr": "Der Sand darin rinnt nach oben, wenn niemand hinsieht.",
    "wueste_rose": "Wo ein Blitz in den Sand schlug, blühte Glas.",
    "asche_glut": "Glüht seit dem Fall der Aschenlande. Kein Wasser löscht sie.",
    "asche_feder": "Von den Raben, die über den Schlachtfeldern kreisen und sich alles merken.",
    "asche_spiegel": "Zeigt das eigene Gesicht, aber älter und müder.",
    "asche_horn": "Ein Dämon trug es in die Schlacht. Jemand hat es ihm abgenommen.",
    "seuche_maske": "Der Schnabel war mit Kräutern gefüllt. Geholfen hat es wenig.",
    "seuche_phiole": "Ein Tropfen Licht, gesegnet in der letzten Kapelle der Lande.",
    "seuche_glocke": "Sie läutete für die Toten. Am Ende läutete sie ununterbrochen.",
    "seuche_buch": "Die letzten Seiten sind leer, bis auf ein einziges Wort: „Hoffnung“.",
    "winter_blume": "Blüht nur im tiefsten Frost und zerfällt, wenn man sie wärmt.",
    "winter_fell": "Weiß wie Schnee und so warm, dass es nie wieder taut, wo es liegt.",
    "winter_traene": "Von der Frostkönigin, als sie zum letzten Mal weinte.",
    "winter_eis": "Schmilzt nicht. Wer es hält, hört leise Stimmen aus der Kälte.",
    "tief_zunder": "Brandhand trug sie immer bei sich. Leer war sie nie.",
    "tief_helm": "Verbeult von hundert Steinschlägen und einem Zwergenschädel, der härter war.",
    "tief_wolf": "Das Wappen des Hauses Schattenzahn, bevor es dem Wahnsinn verfiel.",
    "tief_fessel": "Wer hier gefangen war, ist frei. Wer sie gesprengt hat, weiß keiner.",
    "tief_dorn": "Treibt in jedem Topf aus, egal wie oft man ihn schneidet.",
    "tief_fass": "Der Rauch riecht noch nach Weihrauch und ein wenig nach Asche.",
    "tief_tafel": "Die Schrift der Erbauer. Gelehrte streiten, ob sie ein Gebet oder eine Warnung ist.",
    "tief_idol": "Seine Augen folgen dir durch den Raum.",
    "tief_kriegshorn": "Ein Stoß hinein und die ganze Spitze erzittert.",
    "tief_splitter": "Ein Stück aus dem Gefäß einer Seele. Es pulsiert langsam, wie ein Herz.",
    "tief_kern": "Brennt in der Hand, ohne sie zu verbrennen. Noch nicht.",
    "tief_sturm": "Knistert vor Blitzen, sobald sich der Himmel bewölkt."
    };
  G.CURIO_N = Object.keys(G.CURIO).length;
  G.curios = () => (G.acc.curio = G.acc.curio || {});
  G.curioHas = id => !!G.curios()[id];
  G.curioCount = S => S.items.filter(c => G.curioHas(c.id)).length;
  G.curioDone = S => G.curioCount(S) >= S.items.length;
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
    if (done) { G.log(`🏺 Sammlung vollständig: <b>${S.n}</b>! +${G.FAME.set} Ruhm.`, 'lvl', 'imp'); G.toast(`🏺 ${S.n} vollständig!`); G.sfx && G.sfx('epic'); G.notify && G.notify('Sammlung vollständig', S.n); }
    else G.toast(`🏺 ${cu.n}`);
  };
})(window.G = window.G || {});
