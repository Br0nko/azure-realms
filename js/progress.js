// Erfahrung, Beute, Quests, Reisen, Talente, Prestige, Charaktere, Erholung
(function (G) {
  const mod = k => ((G.S.mod[k] || 0) / 100);

  // ---------- Erfahrung ----------
  const xpRaw = L => 100 * Math.pow(L, 1.8) + 200;
  const xpBase = (L, up) => Math.floor(xpRaw(L) * (1 + up * G.clamp((L - 12) / 13, 0, 1)));
  // Bedarf je Stufe: ab 12 ansteigend bis zum 6-Fachen (Stufe 30 bis 42), danach etwas flacher; der Anfang bleibt flott.
  // Ziel (v104, mit längeren Kämpfen, siehe G.LONG): etwa 9 Stunden am Gerät für einen normalen Spieler mit Pausen und Erholung, gemessen mit _sim
  G.xpNeed = L => Math.floor(xpRaw(L) * (1 + 5 * G.clamp((L - 12) / 18, 0, 1) * (1 - 0.3 * G.clamp((L - 42) / 17, 0, 1))));
  G.xpNeedOld = L => xpBase(L, 1.15); // bis v100, nur zum Umrechnen alter Spielstände
  G.mobXp = (pL, mL) => {
    const d = mL - pL;
    if (d <= -(5 + Math.floor(pL / 10))) return 0; // graue Gegner
    const base = (45 + 5 * mL) * 2.4 * (1 + mL / 30);
    return Math.round(base * G.clamp(1 + 0.05 * d, 0.2, 1.2) * (1 + mod('xpPct')));
  };
  // ---------- Paragon (ab Stufe 60, pro Charakter, bleibt bei der Wiedergeburt) ----------
  G.PARA = {
    dmg: { n: 'Macht', i: '⚔️', fx: { dmgPct: 1 } },
    hp: { n: 'Zähigkeit', i: '❤️', fx: { hpPct: 1 } },
    armor: { n: 'Panzerung', i: '🛡️', fx: { armorPct: 2 } },
    gold: { n: 'Wohlstand', i: '💰', fx: { goldPct: 2 } },
    drop: { n: 'Glück', i: '🍀', fx: { dropPct: 1 } }
  };
  G.paraNeed = n => Math.round(1.5e6 * (1 + 0.15 * n + 0.024 * n * n));
  G.para = ch => ch.para || (ch.para = { lvl: 0, xp: 0, pts: {} });
  G.paraFree = ch => { const p = ch.para; return p ? p.lvl - Object.values(p.pts).reduce((a, b) => a + b, 0) : 0; };
  G.paraAdd = (ch, k) => { if (!G.PARA[k] || G.paraFree(ch) <= 0) return; const p = G.para(ch); p.pts[k] = (p.pts[k] || 0) + 1; G.recalc(); G.dirty(); };
  G.paraReset = ch => { G.para(ch).pts = {}; G.recalc(); G.dirty(); };
  function gainPara(ch, xp, quiet) {
    const p = G.para(ch);
    p.xp += Math.round(xp);
    while (p.xp >= G.paraNeed(p.lvl)) {
      p.xp -= G.paraNeed(p.lvl); p.lvl++;
      if (!quiet) { G.log(`🔷 Paragon-Stufe ${p.lvl}! Ein Paragon-Punkt ist frei (Held → Talente).`, 'lvl', 'imp'); G.toast(`🔷 Paragon ${p.lvl}`); G.sfx('lvl'); }
      if (ch.autoPara && G.PARA[ch.autoPara]) { p.pts[ch.autoPara] = (p.pts[ch.autoPara] || 0) + 1; G.recalc(); }
    }
    G.dirty();
  }
  G.gainXp = (ch, xp, quiet) => {
    if (xp <= 0) return;
    if (G.C && !quiet) G.C.ses.xp += xp;
    if (ch.level >= G.MAX_LEVEL) { gainPara(ch, xp, quiet); return; }
    ch.xp += Math.round(xp);
    let up = false; const news = [];
    while (ch.level < G.MAX_LEVEL && ch.xp >= G.xpNeed(ch.level)) {
      ch.xp -= G.xpNeed(ch.level); ch.level++; up = true;
      if (!quiet) {
        G.log(`✨ Stufe ${ch.level} erreicht!`, 'lvl');
        const newAb = G.CLASSES[ch.cls].abil.map(id => G.ABIL[id]).filter(a => a.lvl === ch.level && !a.talent);
        newAb.forEach(a => { G.log(`Neue Fähigkeit erlernt: ${a.i} ${a.n}`, 'lvl'); news.push(`${a.i} ${a.n}`); });
        if (ch.level >= G.TAL_LVL) G.log('Du hast einen neuen Talentpunkt.', 'lvl', 'min');
        if (!G.quiet) G.event && G.event(`Stufe ${ch.level}!`, 'sys');
        G.notify('Stufenaufstieg', `${ch.name} hat Stufe ${ch.level} erreicht.`);
      }
    }
    if (up && !quiet && !G.quiet) { G.sfx(ch.level % 10 ? 'lvl' : 'lvl10'); G.UI && G.UI.levelUp && G.UI.levelUp(ch, news); }
    if (ch.level >= G.MAX_LEVEL) ch.xp = 0;
    ch.maxLevel = Math.max(ch.maxLevel || 1, ch.level);
    if (up) {
      G.unlockCheck(ch, quiet);
      if (G.acc.settings.autoTrain) G.trainAll(ch, quiet);
      G.trialCheck(ch);
      G.recalc(); if (G.C) { G.C.hp = G.S.hp; if (G.resType() === 'mana') G.C.res = G.S.mana; } G.dirty(); }
  };

  // ---------- Quests ----------
  // Jedes Gebiet hat eine eigene Folge von 5 bis 8 Aufträgen: Art (k Kampf, c Sammeln, e Geleit, d Verteidigung)
  // mit Nummer des Gegners, Anzahl, Auftrag. Zum Schluss kommt immer der Gebietsboss
  const QLIST = {
    goldauen: ['k0 6 Vertreibe die Kobolde aus Goldauen', 'k1 8 Halte die Grauwölfe von den Herden fern', 'e 6 Geleite Händlerin Mira zum Markt', 'c0 5 Nimm den Kobolden ihre Kerzen ab', 'k2 8 Jage die Wegelagerer von der Straße', 'd 7 Verteidige die Mühle von Goldauen'],
    frostgipfel: ['c0 6 Sammle Bärenfelle gegen die Kälte', 'k1 10 Schlage die Frosttrolle zurück', 'd 8 Halte die Passwache gegen den Ansturm', 'k3 12 Banne die Eisgeister vom Gipfel'],
    mondhain: ['k3 8 Verscheuche die Waldharpyien', 'c2 6 Sammle die Glut verderbter Irrwische', 'e 7 Geleite Heilerin Selva zum Mondbrunnen', 'k4 10 Räume die Nester der Waldspinnen aus', 'k1 10 Halte die Moosbestien auf'],
    glutsteppe: ['k2 8 Vertreibe die Zentaur-Späher', 'k1 8 Halte die Stachelschweine vom Lager fern', 'c0 6 Sammle Stacheln der Steppenskorpione', 'd 8 Verteidige die Wasserstelle', 'k3 10 Jage die Glutimpe aus der Steppe', 'e 6 Geleite Schmied Barto zur Esse'],
    totenmoor: ['k3 8 Schicke die Knochenkrieger zurück ins Grab', 'e 6 Geleite Botin Irka durchs Moor', 'c0 6 Sammle Zähne der Ghule', 'k2 10 Erlöse die verirrten Geister', 'd 8 Halte den Friedhof bis zum Morgen'],
    weite: ['k0 8 Schütze die Herden vor den Präriewölfen', 'c1 7 Sammle Federn der Ebenenschreiter', 'k4 12 Vertreibe die Gnoll-Wilderer', 'e 8 Geleite Gelehrten Tamos zum Ahnenstein'],
    kupfer: ['d 7 Verteidige die Kupfermine', 'k0 8 Brich den Angriff der Gnolle', 'k1 8 Wirf die Bergkobolde aus den Stollen', 'c0 6 Erbeute Halsbänder der Gnolle', 'e 7 Geleite Karawanenführer Dorn zum Markt', 'k4 8 Stelle die Späher der Banditen', 'k2 6 Hole die Felsenbussarde vom Himmel'],
    daemmer: ['k2 10 Vertreibe die Nachtgespenster', 'e 7 Geleite Priester Anselm zur Kapelle', 'c0 6 Sammle Felle der Worge', 'k3 12 Brenne die Nester der Riesenspinnen aus', 'k1 10 Erlöse die verfluchten Dorfbewohner'],
    klagen: ['c3 6 Sammle Giftdrüsen für ein Gegengift', 'k0 8 Räume die Sumpfkriecher vom Steg', 'k1 8 Brich den Bann der Moorhexen', 'd 9 Verteidige das Pfahldorf', 'k2 8 Jage die Krokilisken', 'e 7 Geleite Kräuterfrau Wenna durchs Moor'],
    sturm: ['k2 12 Wirf die Piraten zurück ins Meer', 'd 8 Halte den Hafen gegen die Plünderer', 'c1 7 Sammle Scheren der Küstenkrebse', 'k4 10 Bringe die Sirenen zum Schweigen', 'e 7 Geleite Kapitänin Lorre zu ihrem Schiff'],
    schwarz: ['k4 12 Zerschlage den Schwarzfels-Kult', 'c1 8 Sammle Splitter der Glutelementare', 'k2 14 Besiege die Ogerschläger', 'e 9 Geleite Bergmann Hauke aus der Schlucht'],
    smaragd: ['e 6 Geleite Forscherin Ysolde ins Lager', 'k0 7 Stelle die Raptor-Alphas', 'c1 6 Erbeute Hauer der Dschungeltrolle', 'k2 8 Vertreibe die Riesenaffen aus der Ruine', 'k3 7 Jage die Dschungelpanther', 'd 8 Verteidige das Lager der Forscher', 'k1 8 Schlage die Dschungeltrolle zurück'],
    wueste: ['k4 10 Jage die Wüstenbanditen', 'c2 7 Sammle Chitinplatten der Insektoiden', 'e 7 Geleite Nomaden Rashid zur Oase', 'd 9 Halte die Oase bis zum Abend', 'k0 12 Erlege die Sandwürmer'],
    asche: ['k3 8 Störe das Ritual der Dämonenkultisten', 'k0 8 Erlege die Höllenhunde', 'e 7 Geleite Flüchtling Edrik in Sicherheit', 'c1 6 Sammle Blut der Teufelswachen', 'd 9 Halte die Stellung am Portal', 'k4 8 Erlöse die verderbten Baumhirten'],
    seuche: ['d 9 Halte das Lazarett', 'c0 7 Sammle Proben der Seuchenbestien', 'k1 10 Zerschlage die Skelettmagier', 'e 7 Geleite Feldscher Balthas zum Lazarett', 'k2 10 Bringe die Leichenkolosse zu Fall'],
    winter: ['k1 8 Vertreibe die Yetis vom Pass', 'c2 6 Sammle ewiges Eis der Elementare', 'e 6 Geleite Späherin Runa über den Grat', 'k0 8 Bezwinge die Frostriesen', 'k4 8 Jage die Winterwölfe', 'd 8 Halte das letzte Feuer am Gipfel', 'k3 7 Zerstöre die Brut der Frostwyrms']
  };
  const QCACHE = {}, QT = { k: 'kill', c: 'collect', e: 'escort', d: 'defend' };
  // Kämpfen und Sammeln dauert mit der Stufe des Gebiets länger (ab Stufe 10 ansteigend, ab Stufe 40 das 4- bzw. 3,2-Fache),
  // damit Quests den Weg bis 60 tragen. Schwere Gebiete behalten die Grundzahl
  G.QUEST_X = { k: 4, c: 3.2 };
  const questN = (z, t, n) => (!G.QUEST_X[t] ? n : Math.max(1, Math.round(n / G.longW(z.lv[0]) * (z.hard ? 1 : 1 + (G.QUEST_X[t] - 1) * G.clamp((z.lv[0] - 8) / 32, 0, 1)))));
  G.zoneQuests = z => {
    if (QCACHE[z.id]) return QCACHE[z.id];
    const mid = Math.round((z.lv[0] + z.lv[1]) / 2);
    const q = QLIST[z.base || z.id].map(s => { const [, t, m, n, d] = s.match(/^(\w)(\d?) (\d+) (.+)$/); return { type: QT[t], mob: m ? z.mobs[+m] : undefined, n: questN(z, t, +n), d }; });
    // Lohn passend zum Aufwand: lange Folgen geben insgesamt mehr, je Kampf bleibt es gleich
    const W = { kill: 0.17, collect: 0.17, escort: 0.2, defend: 0.2 }, effort = q.reduce((a, x) => a + x.n / ({ kill: 0.6, collect: 0.36 }[x.type] || 1), 0);
    const f = 1.08 * effort * G.longW(z.lv[0]) / 78 / q.reduce((a, x) => a + W[x.type], 0);
    q.push({ type: 'boss', n: 1, d: `Bezwinge „${z.boss}“` });
    q.forEach(x => { const b = x.type === 'boss', s = x.type === 'escort' || x.type === 'defend'; x.lvl = mid; x.xp = Math.round(xpBase(mid, 0.3) * (b ? 0.45 : W[x.type] * f)); x.money = Math.round(G.mobGold(mid) * (b ? 25 : (s ? 12 : 7) * f)); x.itemQ = s ? 2 : 0; x.choice = b; });
    return (QCACHE[z.id] = q);
  };
  function questProgress(ch, m) {
    if (ch.loc.type !== 'zone') return;
    const z = G.ZONE_MAP[ch.loc.id];
    const st = ch.q[z.id] || (ch.q[z.id] = { i: 0, p: 0 });
    const quests = G.zoneQuests(z), q = quests[st.i];
    if (!q) return;
    let hit = false;
    if (q.type === 'kill' && m.n === q.mob) hit = true;
    if (q.type === 'collect' && m.n === q.mob && G.chance(0.6)) hit = true;
    if (q.type === 'boss' && m.questBoss) hit = true;
    if ((q.type === 'escort' || q.type === 'defend') && G.C.qx) hit = true;
    if (!hit) return;
    st.p++;
    if (st.p >= q.n) {
      G.stat('quests', 1);
      st.i++; st.p = 0; delete st.f; delete st.l; delete st.w; G.C.qx = null;
      if (!G.acc.stats.chests && !G.acc.chests.length) G.addChest('wood', ch.level); // erste Truhe nach der ersten Quest
      G.log(`📜 Quest abgeschlossen: ${q.d}`, 'lvl');
      const qm = Math.round(q.money * (1 + mod('goldPct')));
      G.acc.money += qm; G.stat('gold', qm); G.C.ses.money += qm;
      G.gainRep(G.repFor(ch), 250);
      G.gainXp(ch, q.xp * (1 + mod('xpPct')));
      if (q.itemQ) G.gainItem(ch, G.genItem({ ilvl: G.clamp(ch.level, z.lv[0], z.lv[1]) + 2 + (z.hard ? G.HARD.ilvl : 0), q: z.hard ? 3 : q.itemQ, cls: ch.cls }));
      if (q.choice) G.questChoice(ch, z, q);
      G.toast('Quest abgeschlossen!');
      G.dirty();
    }
  }

  // ---------- Beute ----------
  // Qualität nach Gegnerstufe (v99): anfangs Grau und Weiß, gelegentlich Grün; Blau wird mit der Stufe häufiger,
  // Episches fällt in der Welt erst ab Stufe 50 und nur sehr selten. Werte je Kampf ohne Glücksboni.
  G.lootOdds = L => {
    const t = G.clamp((L - 1) / 59, 0, 1);
    return {
      junk: 0.45 - 0.13 * t,                                   // Grau: 45 % → 32 %
      white: 0.13 - 0.08 * t,                                  // Weiß: 13 % → 5 %
      green: 0.02 + 0.05 * t,                                  // Grün: 2 % → 7 %
      blue: L < 10 ? 0 : 0.0006 + 0.0084 * t * t,              // Blau: ab Stufe 10, bis 0,9 %
      epic: L < 50 ? 0 : 0.00005 + 0.00025 * (L - 50) / 10     // Lila: ab Stufe 50, höchstens 0,03 %
    };
  };
  G.rollLoot = (ch, m, sum) => {
    const drop = 1 + mod('dropPct');
    const hz = G.hardZone(ch), ilvlBonus = (ch.prestige || 0) * 2 + (hz ? G.HARD.ilvl : 0);
    // Schwere Gebiete: eine Ausrüstungsart fällt besonders oft
    const gear = o => (hz && G.chance(G.HARD.focus) ? G.fitItem(ch, Object.assign(o, { cat: hz.cat })) : G.genItem(Object.assign(o, { cls: ch.cls })));
    const o = G.lootOdds(m.L), w = m.w || 1, e = (m.elite ? 2.5 : 1) * w;
    if (G.chance(o.junk * w)) G.gainItem(ch, G.genJunk(m.L), sum);
    const r = Math.random() / drop;
    let q = null, a = o.epic * e;
    if (r < a) q = 4; else if (r < (a += o.blue * e)) q = 3; else if (r < (a += o.green * e)) q = 2; else if (r < a + o.white * w) q = 1;
    // Seltene Gegner: immer etwas Gutes – bis Stufe 15 grün (selten blau), danach blau, ab Stufe 50 mit 3 % episch
    if (m.rare) { const rq = m.L >= 50 && G.chance(0.03) ? 4 : m.L >= 15 || G.chance(0.25) ? 3 : 2; G.gainItem(ch, gear({ ilvl: m.L + ilvlBonus + 4, q: rq }), sum); }
    if (q !== null) G.gainItem(ch, gear({ ilvl: m.L + ilvlBonus + (q >= 3 ? 2 : 0), q }), sum);
    if (G.chance(0.006 * drop * w)) G.gainItem(ch, G.genBag(G.clamp(6 + 2 * Math.floor(m.L / 12), 6, 14)), sum);
  };
  G.HERO_ILVL = 3; G.HERO_EPIC = 0.1; // je heroischer Stufe: Gegenstandsstufen und Chance auf Episches von Dungeon-Bossen
  // Bossbeute. N = heroische Stufe, sum = Offline-Zusammenfassung
  G.bossBlueP = (d, bossIdx, L) => (d.raid || bossIdx === d.bosses.length - 1 || L >= 55 ? 1 : G.clamp(0.25 + (L - 10) * 0.016, 0.25, 0.95));
  G.bossLoot = (ch, d, bossIdx, L, N, sum) => {
    const raid = !!d.raid, pr = (ch.prestige || 0) * 3, hN = G.HERO_ILVL * (N || 0);
    // Dungeon-Bosse: niedrige Dungeons eher grün, mit der Stufe öfter blau; der Endboss gibt immer Blau
    const blueP = G.bossBlueP(d, bossIdx, L);
    const qOf = () => raid || G.chance(G.HERO_EPIC * (N || 0)) ? 4 : G.chance(blueP) ? 3 : 2;
    const ilvl = (raid ? 66 + bossIdx * 2 : L + 3) + pr + hN;
    const n = raid ? 2 : 1;
    const setT = G.SET_SRC[d.id];
    for (let i = 0; i < n; i++) {
      const q = qOf();
      if (setT !== undefined && G.chance(raid ? 0.4 : 0.25)) G.gainItem(ch, G.genSetItem(ch, setT, ilvl, Math.max(q, 3)), sum);
      else if (G.chance(0.55)) {
        const e = G.pick(d.loot);
        G.gainItem(ch, G.genItem({ ilvl, q, type: e[1], w: e[2], name: e[0], cls: ch.cls }), sum);
      } else G.gainItem(ch, G.genItem({ ilvl, q, cls: ch.cls }), sum);
    }
    if (G.chance(raid ? 0.5 : 0.3)) G.dropGem(ch, raid ? 60 : L);
    // Glutkern (für Episches): Raid-Bosse 1–3, Dungeon-Bosse ab Stufe 58 mit 25 % (+5 % je Heroisch-Stufe)
    if (G.MATS.core && (raid || L >= 58)) {
      const n = raid ? G.ri(1, 3) : G.chance(Math.min(0.75, 0.25 + 0.05 * (N || 0))) ? 1 : 0;
      if (n) { G.addMat('core', n); if (sum) sum.mats += n; else G.log(`🔥 +${n} Glutkern`, 'loot'); }
    }
    G.instDrop(ch, d, ilvl, sum);
    if (raid && G.chance(0.1)) G.dropMeta();
    if (!raid && G.chance(0.3)) G.gainItem(ch, G.genItem({ ilvl: L + hN, q: 2, cls: ch.cls }), sum);
    if (raid && bossIdx === d.bosses.length - 1 && G.chance(0.03 * (1 + mod('dropPct')))) {
      const it = G.genItem({ ilvl: 80 + pr + hN, q: 5, cls: ch.cls }); G.gainItem(ch, it, sum);
      G.log('🌟 Legendäre Beute! Davon werden die Barden singen.', 'lvl');
    }
  };
  // Gegner besiegt
  G.onKill = (ch, m) => {
    ch.kills = (ch.kills || 0) + 1; if (m.elite && !m.boss) G.stat('elite', 1);
    const xp = G.mobXp(ch.level, m.L) * m.xpm;
    if (xp > 0) { G.fightAdd('xp', xp); G.gainXp(ch, xp); }
    if (m.delve) { // Stollen: Beute wandert in den Beutel des Laufs
      G.stat('kills', 1); if (m.boss) { G.stat('bosses', 1); G.sesAdd('bosses', 1); }
      G.delveKill(ch, m, xp);
      if (G.hasPet(ch) && G.C.pet && !G.C.pet.dead) G.petGain(ch, m.boss ? 5 : 2);
      G.gainRep('silver', m.boss ? 100 : 10); G.dirty(); return;
    }
    G.sfx(m.boss || m.questBoss ? 'boss' : 'win');
    const money = Math.round(G.mobGold(m.L) * G.rnd(0.6, 1.4) * m.mm * (1 + mod('goldPct')) * (G.mastHere(ch) ? 1 + G.MAST_FX.gold / 100 : 1));
    G.acc.money += money; G.C.ses.money += money; G.fightAdd('gold', money);
    G.stat('kills', 1); G.stat('gold', money);
    G.rollLoot(ch, m); G.supDrop(ch, m);
    if (m.enc) G.encWin(ch, m);
    if (m.nem) G.nemWin(ch);
    if (m.rare && ch.loc.type === 'zone') {
      G.sesAdd('rares', 1); G.stat('rares', 1);
      const bz = G.ZONE_MAP[ch.loc.id].base || ch.loc.id; G.acc.rares = G.acc.rares || {}; G.acc.rares[bz] = (G.acc.rares[bz] || 0) + 1;
      G.log(`⭐ Seltener Gegner besiegt: <b>${G.esc(m.n)}</b>!`, 'lvl', 'imp');
      G.bountyHit && G.bountyHit(ch, 'rare', ch.loc.id);
    }
    const rid = G.repFor(ch);
    if (G.hasPet(ch) && G.C.pet && !G.C.pet.dead) G.petGain(ch, m.boss ? 5 : Math.round((m.elite ? 2 : 1) * (m.w || 1)));
    if (m.tower) { G.towerWin(ch); G.stat('bosses', 1); G.sesAdd('bosses', 1); }
    if (m.boss && G.C.run) {
      const r = G.C.run, d = r.d;
      ch.bk[m.n] = (ch.bk[m.n] || 0) + 1;
      ch.runBosses[m.n] = 1;
      G.stat('bosses', 1); G.sesAdd('bosses', 1);
      G.gainRep(rid, d.raid ? 300 : 100);
      G.C.failStreak = 0;
      G.bossLoot(ch, d, m.bossIdx, r.L, r.N);
      G.bountyHit && G.bountyHit(ch, 'boss', d.id + '|' + m.bossIdx);
    } else G.gainRep(rid, ch.loc.type === 'zone' ? Math.round(5 * (m.w || 1)) : ch.loc.type === 'raid' ? 20 : 10);
    questProgress(ch, m);
    G.sagaKill(ch, m);
    G.findChest(ch, m.L, m.w);
    G.dropRaw(ch, m);
    G.checkZone(ch);
    G.dirty();
  };

  // ---------- Reisen ----------
  G.travel = (type, id) => {
    const ch = G.char();
    if (type === 'zone' && G.ZONE_MAP[id].hard && ch.level < G.MAX_LEVEL) return G.toast(`Öffnet sich ab Stufe ${G.MAX_LEVEL}.`);
    G.C.qx = null; G.C.enc = null; G.C.encFoe = null; G.C.sagaFoe = null;
    if (type !== 'zone' && ch.level < G.DUNGEON_MAP[id].lv[0] - 2) return G.toast(`Benötigt mindestens Stufe ${G.DUNGEON_MAP[id].lv[0] - 2}.`);
    G.delveLeave(ch);
    delete ch.stay;
    if (type === 'zone') { ch.loc = { type: 'zone', id }; G.C.run = null; G.sagaArrive(ch); }
    else {
      const d = G.DUNGEON_MAP[id];
      ch.loc = { type: d.raid ? 'raid' : 'dungeon', id };
      G.startRun(id);
    }
    G.C.mob = null; G.C.cast = null; G.C.phase = 'travel'; G.C.t = 1.5; G.C.zoneHint = 0; G.C.failStreak = 0; G.C.pack = [];
    G.log(`🧭 Du brichst auf nach ${type === 'zone' ? G.ZONE_MAP[id].n : G.DUNGEON_MAP[id].n} …`, 'sys', 'min');
    G.save(); G.dirty();
  };
  // Passendstes Questgebiet für die aktuelle Stufe
  G.bestZone = ch => {
    const L = ch.level, f = G.RACES[ch.race].f;
    const ok = G.ZONES.filter(z => z.lv[0] <= L && z.lv[1] >= L && (!z.f || z.f === f));
    if (!ok.length) return G.ZONES[G.ZONES.length - 1];
    const start = ok.find(z => z.id === G.RACES[ch.race].start);
    if (start && L < 10) return start;
    // Gebiete mit offenen Quests zuerst: erledigte Gebiete sind nur noch Jagdgrund
    ok.sort((a, b) => b.lv[0] - a.lv[0]);
    // Alles erledigt: Vorstoß in ein Gebiet bis 2 Stufen höher, statt alte Wege abzulaufen
    const next = L + 2 < G.MAX_LEVEL && G.ZONES.filter(z => z.lv[0] > L && z.lv[0] <= L + 2 && !z.hard && (!z.f || z.f === f) && !G.questsDone(ch, z)).sort((a, b) => a.lv[0] - b.lv[0])[0];
    const open = ok.filter(z => !G.questsDone(ch, z));
    return open.find(z => z.lv[0] >= L - 4) || next || open[0] || ok[0];
  };
  G.questsDone = (ch, z) => ((ch.q[z.id] || {}).i || 0) >= G.zoneQuests(z).length;
  // Empfohlenes Gebiet: das jetzige ist zu leicht, oder alle Quests sind erledigt und anderswo warten neue (sonst null)
  G.zoneAdvice = ch => {
    if (ch.loc.type !== 'zone' || ch.level >= G.MAX_LEVEL) return null;
    const z = G.ZONE_MAP[ch.loc.id], easy = z.lv[1] < ch.level - 2;
    if (!easy && !G.questsDone(ch, z)) return null;
    const b = G.bestZone(ch);
    if (b.id === z.id || (!easy && G.questsDone(ch, b))) return null;
    return b;
  };
  // Von selbst reisen (Gebiet wechseln, neue Dungeons, Ziele auf 60) kann nur, wer schon eine Wiedergeburt hinter sich hat
  G.autoTravel = () => G.acc.chars.some(c => c.prestige > 0) || !!(G.acc.gone && G.acc.gone.prestige > 0);
  G.zoneAuto = () => G.acc.settings.autoZone && G.autoTravel();
  // Prüft nach jedem Sieg, ob es anderswo weitergeht
  G.checkZone = ch => {
    if (ch.loc.type !== 'zone') return;
    const sc = G.sagaCur(ch); if (sc && G.sagaHere(ch, sc.x)) return; // die Saga hält den Helden hier
    const z = G.ZONE_MAP[ch.loc.id], b = G.zoneAdvice(ch);
    if (!b) return;
    if (G.zoneAuto() && ch.stay !== z.id) { G.travel('zone', b.id); G.toast(`Weitergezogen: ${b.n}`); }
    else if (!G.C.zoneHint) {
      G.C.zoneHint = 1;
      G.log(G.questsDone(ch, z) && z.lv[1] >= ch.level - 2 ? `💡 Die Aufträge in ${z.n} sind erfüllt. In ${b.n} braucht man dich (Karte).` : `💡 In ${z.n} gibt es nichts mehr zu lernen. Neue Abenteuer warten in ${b.n} (Karte).`, 'sys');
    }
  };
  G.locName = ch => (ch.loc.type === 'zone' ? G.ZONE_MAP[ch.loc.id].n : ch.loc.type === 'tower' ? 'Turm der Prüfungen' : ch.loc.type === 'delve' ? 'Tiefe Stollen' : G.DUNGEON_MAP[ch.loc.id].n);

  // ---------- Talente ----------
  // Ab dieser Stufe gibt jede Stufe einen Punkt
  G.TAL_LVL = 10;
  G.talAll = ch => Math.max(0, ch.level - G.TAL_LVL + 1);
  G.talentPoints = ch => G.talAll(ch) - Object.values(ch.tal).reduce((a, b) => a + b, 0);
  G.canLearnTalent = (ch, id) => {
    const t = G.TAL[id]; if (!t || t.cls !== ch.cls) return false;
    if (G.talentPoints(ch) <= 0) return false;
    if ((ch.tal[id] || 0) >= t.max || G.talXor(ch, id)) return false;
    return G.talReqOk(ch, id) && G.treePoints(ch)[t.tree] >= t.row * 5;
  };
  // Aufbauende Talente: die Voraussetzung muss voll ausgebaut sein
  G.talReqOk = (ch, id) => { const q = G.TAL[id].req; return !q || (ch.tal[q] || 0) >= G.TAL[q].max; };
  // Entweder-oder: das gewählte Gegenstück, das dieses Talent gerade sperrt
  G.talXor = (ch, id) => (G.TAL[id].xor || []).find(x => ch.tal[x] > 0) || null;
  G.learnTalent = (ch, id) => {
    if (!G.canLearnTalent(ch, id)) return false;
    ch.tal[id] = (ch.tal[id] || 0) + 1;
    G.recalc(); G.dirty(); return true;
  };
  // Planen: ist eine Verteilung nach den Regeln erreichbar (Punkte je Reihe, Voraussetzungen)?
  G.talValid = (ch, tal) => {
    const c = { cls: ch.cls, level: ch.level, tal }; if (G.talentPoints(c) < 0) return false;
    return Object.keys(tal).every(id => {
      const t = G.TAL[id], n = tal[id]; if (!n) return true;
      if (!t || t.cls !== ch.cls || n > t.max || !G.talReqOk(c, id) || G.talXor(c, id)) return false;
      return !t.row || G.TALENTS[ch.cls][t.tree].ids.reduce((s, x) => s + (G.TAL[x].row < t.row ? tal[x] || 0 : 0), 0) >= t.row * 5;
    });
  };
  G.talLess = (tal, id) => { const t = Object.assign({}, tal); if (t[id] > 1) t[id]--; else delete t[id]; return t; };
  G.canDropTalent = (ch, id) => (ch.tal[id] || 0) > 0 && G.talValid(ch, G.talLess(ch.tal, id));
  // Unterschied zur gültigen Verteilung. Nur Punkte, die schon vergeben waren, kosten beim Herausnehmen etwas
  G.talDiff = (ch, tal) => { let add = 0, del = 0; for (const id of new Set(Object.keys(ch.tal).concat(Object.keys(tal)))) { const d = (tal[id] || 0) - (ch.tal[id] || 0); if (d > 0) add += d; else del -= d; } return { add, del }; };
  G.applyTal = (ch, tal) => {
    if (!G.talValid(ch, tal)) return 'Diese Verteilung passt nicht mehr.';
    if (G.talDiff(ch, tal).del && !G.payRespec(ch)) return 'Nicht genug Gold zum Zurücknehmen.';
    ch.tal = Object.assign({}, tal);
    if (G.C) { const known = G.learned(ch); for (const id in G.C.buffs) if (G.ABIL[id] && G.ABIL[id].cls !== 'race' && !known.includes(id)) delete G.C.buffs[id]; }
    G.recalc(); G.save(); G.dirty(); return null;
  };
  // Wert eines Talents für eine Rolle (für Automatik und Empfehlung)
  // Wirkung je Einheit, verglichen mit +1 % Schaden bzw. 1 % weniger erlittenem Schaden (gemessen bzw. aus den Formeln)
  const DMG_V = {
    dmgPct: 1, physPct: 0.95, spellPct: 0.9, firePct: 0.75, frostPct: 0.8, arcanePct: 0.75, shadowPct: 0.8, naturePct: 0.75, holyPct: 0.8, critAdd: 1, spellCritAdd: 0.7, critDmg: 0.15, hitAdd: 0.6, hastePct: 0.75, apPct: 0.55, allPct: 0.6,
    strPct: 0.5, agiPct: 0.35, intPct: 0.1, ohPct: 0.12, petPct: 0.15, dotPct: 0.1, armorPen: 0.25, execPct: 0.18, freshPct: 0.25, bossPct: 0.35, packPct: 0.12, rampPct: 1.1, ignitePct: 0.14, extraAtkCh: 0.65, cdResetCh: 0.1, clearCh: 0.05, echoCh: 0.35,
    splashPct: 0.3, woundPct: 0.6, highHpDmgPct: 0.55, lowHpDmgPct: 0.18, killHastePct: 0.4, critHastePct: 0.5, dotCritCh: 0.14, cdrPct: 0.2,
    twoHPct: 0.95, dualPct: 0.95, shieldHPct: 1, armorAp: 2, spiSp: 0.2, hpSp: 2.5, fifthPct: 0.17, counterCh: 0.3, resDmgPct: 0.6, dotSpread: 0.12, petHastePct: 0.25, petTwin: 0.2, critBuild: 1.3, comboKeepCh: 0.25, comboStart: 2, stunPct: 0.2, openStun: 2,
    healDmgPct: 0.05, shieldDmgPct: 0.6, instCritCh: 0.15, venomPct: 0.8, afterPct: 0.9, openCrit: 1.2, perDotPct: 2, clearDmgPct: 0.12, stunHitCh: 0.4, chaosPct: 0.48, eclipsePct: 0.6, hotPct: 0.6, dodgeDmgPct: 0.4
  };
  // Krieger und Schurke: mehr Wut/Energie heißt direkt mehr Schaden
  const DMG_V_RES = { clearCh: 0.6, costPct: 0.5, critResPct: 1.6, killResPct: 0.4 };
  const DEF_V = { armorPct: 0.4, dodgeAdd: 0.9, hpPct: 0.9, staPct: 0.7, dmgTakenPct: -1.1, lowHpDrPct: 0.35, openShieldPct: 0.8, thornsPct: 0.1, killHealPct: 0.7, critHealPct: 0.5, healPct: 0.35, leechPct: 2, guardCh: 0.9, dodgeHealPct: 1, magicDrPct: 0.3, bossDrPct: 0.6, cheatPct: 0.12, petShare: 0.6, manaShieldPct: 0.6, castShieldPct: 2, secondWind: 0.3, overShieldPct: 0.08, hpRegPct: 3, counterCh: 0.1, openStun: 2, stunHitCh: 0.5 };
  const UTIL_V = { costPct: 0.3, regenPct: 0.1, manaPct: 0.2, spiPct: 0.3, killResPct: 0.1, critResPct: 0.3 };
  // Anteil von Schaden, Schutz und Ressourcen je Rolle
  const ROLE_V = { dmg: [1, 0.25, 0.6], heal: [0.8, 0.75, 0.7], tank: [0.55, 1, 0.4] };
  G.talScore = (t, role) => {
    if (t.fx.grant || t.cap) return 1000;
    const R = ROLE_V[role] || ROLE_V.dmg;
    const more = G.CLASSES[t.cls].res !== 'mana' ? DMG_V_RES : null;
    let s = t.row * 0.01;
    for (const k in t.fx) {
      const v = t.fx[k];
      if (k.startsWith('ab_')) { const a = G.ABIL[k.slice(3)], heal = a && /eil|bsorb/.test(a.d || ''); s += v * (heal ? 0.12 * R[1] : 0.2 * R[0]); }
      else s += v * (((more && more[k]) || DMG_V[k] || 0) * R[0] + (DEF_V[k] || 0) * R[1] + (UTIL_V[k] || 0) * R[2]);
    }
    return s;
  };
  // Wert samt der Aussicht auf Talente, die darauf aufbauen
  const talWorth = (t, role) => G.talScore(t, role) + 0.4 * Math.max(0, ...t.kids.map(k => talWorth(G.TAL[k], role)));
  // Empfohlene Verteilung aller Punkte der aktuellen Stufe: zuerst im gewählten Baum, immer das stärkste lernbare Talent für dessen Rolle
  G.recBuild = (ch, ti) => {
    const c = { cls: ch.cls, level: ch.level, tal: {} }, trees = G.TALENTS[ch.cls], role = (trees[ti].info || {}).r || 'dmg';
    const order = [ti].concat([0, 1, 2].filter(i => i !== ti));
    for (let guard = 0; guard < 80 && G.talentPoints(c) > 0; guard++) {
      const t = order.find(i => trees[i].ids.some(x => G.canLearnTalent(c, x))); if (t === undefined) break;
      const id = trees[t].ids.filter(x => G.canLearnTalent(c, x)).sort((a, b) => talWorth(G.TAL[b], role) - talWorth(G.TAL[a], role))[0];
      c.tal[id] = (c.tal[id] || 0) + 1;
    }
    return c.tal;
  };
  G.applyRecBuild = (ch, ti) => {
    const spent = Object.values(ch.tal).reduce((a, x) => a + x, 0);
    if (spent > 0 && !G.payRespec(ch)) return 'Nicht genug Gold zum Zurücksetzen.';
    ch.tal = G.recBuild(ch, ti);
    G.recalc(); G.dirty(); return null;
  };
  // ---------- Spezialisierungen ----------
  // Vier Plätze je Charakter, jeder mit eigenen Talenten, Zauberbuch, Gestalt und Begleiter.
  // Der aktive Platz lebt direkt im Charakter (ch.tal usw.); ch.specs merkt sich die anderen. plan = Verteilung vor einer Wiedergeburt
  G.SPEC_N = 4;
  const SPEC_KEYS = ['tal', 'bars', 'autoBar', 'feralForm', 'petType'], talSum = tal => Object.values(tal || {}).reduce((a, b) => a + b, 0);
  G.specs = ch => {
    if (!Array.isArray(ch.specs)) { ch.specs = []; ch.specI = 0; }
    while (ch.specs.length < G.SPEC_N) ch.specs.push({ tal: {} });
    return ch.specs;
  };
  // Vergibt freie Punkte nach einer gewünschten Verteilung, Reihe für Reihe
  G.fillTal = (c, want) => {
    const w = Object.assign({}, want), ids = Object.keys(w).filter(id => G.TAL[id]).sort((x, y) => G.TAL[x].row - G.TAL[y].row);
    let n = 0;
    for (let go = true; go;) { go = false; for (const id of ids) while (w[id] > 0 && G.canLearnTalent(c, id)) { c.tal[id] = (c.tal[id] || 0) + 1; w[id]--; n++; go = true; } }
    return n;
  };

  // Überblick über einen Platz (für die Anzeige)
  G.specInfo = (ch, i) => {
    const s = G.specs(ch)[i], cur = i === (ch.specI || 0), tal = cur ? ch.tal : s.tal || {}, c = { cls: ch.cls, level: ch.level, tal }, pts = G.treePoints(c), sum = talSum(tal);
    const show = sum || !s.plan ? pts : G.treePoints({ cls: ch.cls, level: ch.level, tal: s.plan }), top = Math.max(...show), main = top ? show.indexOf(top) : -1; // leer nach Wiedergeburt: Name aus dem Plan
    return { i, cur, tal, pts, sum, main, free: G.talentPoints(c), name: s.n || (main >= 0 ? G.TALENTS[ch.cls][main].n : 'Leer'), own: !!s.n, gset: s.gset >= 0 ? s.gset : -1 };
  };
  // Wechselt den Platz. Mitten im Kampf erst danach: liefert dann 'wait'
  G.specSwitch = (ch, i) => {
    const cur = ch.specI || 0, list = G.specs(ch), to = list[i];
    if (!to) return null;
    if (i === cur) { if (G.C) G.C.specNext = null; return null; }
    if (G.C && G.C.phase === 'fight') { G.C.specNext = i; return 'wait'; }
    if (G.C) { G.C.specNext = null; G.C.cast = null; }
    const from = list[cur];
    SPEC_KEYS.forEach(k => { from[k] = ch[k]; });
    if (from.gset >= 0) G.saveGearSet(ch, from.gset); // neue Teile im verknüpften Set behalten
    ch.tal = to.tal || {}; ch.bars = to.bars || {}; ch.autoBar = to.autoBar; ch.barSig = null;
    if (to.feralForm) ch.feralForm = to.feralForm;
    if (to.petType !== undefined) ch.petType = to.petType;
    to.tal = ch.tal; ch.specI = i;
    // Stärkungen von Fähigkeiten, die es hier nicht gibt, enden
    if (G.C) { const known = G.learned(ch); for (const id in G.C.buffs) if (G.ABIL[id] && G.ABIL[id].cls !== 'race' && !known.includes(id)) delete G.C.buffs[id]; }
    G.recalc();
    if (to.gset >= 0 && ch.gsets[to.gset]) G.loadGearSet(ch, to.gset);
    G.log(`🔀 Spezialisierung gewechselt: ${G.esc(G.specInfo(ch, i).name)}.`, 'sys');
    G.save(); G.dirty(); return null;
  };
  // Jede Spezialisierung kann sich ihre eigene Ausrüstung merken (Platz i in ch.gsets)
  G.specGear = (ch, i, on) => {
    const s = G.specs(ch)[i]; s.gset = on ? i : -1; ch.gsets = ch.gsets || [null, null, null, null];
    if (!on || i !== (ch.specI || 0)) return G.dirty();
    if (ch.gsets[i]) G.loadGearSet(ch, i); else G.saveGearSet(ch, i);
  };
  // Aktive Talente in einen leeren Platz kopieren
  G.specCopy = (ch, i) => {
    const s = G.specs(ch)[i]; if (i === (ch.specI || 0) || talSum(s.tal)) return;
    s.tal = Object.assign({}, ch.tal); s.bars = JSON.parse(JSON.stringify(ch.bars || {})); s.autoBar = ch.autoBar; s.feralForm = ch.feralForm; s.petType = ch.petType;
    G.dirty();
  };
  // Nach einer Wiedergeburt: freie Punkte wieder wie vorher vergeben
  G.specPlan = ch => { const s = G.specs(ch)[ch.specI || 0]; return s.plan && G.talentPoints(ch) > 0 && Object.keys(s.plan).some(id => s.plan[id] > (ch.tal[id] || 0)) ? s.plan : null; };
  G.specUsePlan = ch => {
    const p = G.specPlan(ch); if (!p) return 0;
    const want = {}; for (const id in p) want[id] = p[id] - (ch.tal[id] || 0);
    const n = G.fillTal(ch, want); G.recalc(); G.dirty(); return n;
  };
  G.specRebirth = ch => {
    G.specs(ch).forEach((s, i) => { const t = i === (ch.specI || 0) ? ch.tal : s.tal; if (talSum(t)) { s.plan = Object.assign({}, t); delete s.planNew; } s.tal = {}; });
    ch.tal = {};
  };
  // Nach einem völligen Neubau der Bäume: alle Punkte sind wieder frei. Als Plan bleibt die Empfehlung für den früheren Hauptbaum
  G.talFresh = ch => {
    let n = 0; const main = tal => { const p = [0, 0, 0]; for (const id in tal || {}) { const i = +id.split('_')[1]; if (i >= 0 && i < 3) p[i] += tal[id]; } const m = Math.max(...p); return m ? p.indexOf(m) : -1; };
    G.specs(ch).forEach((s, i) => {
      const old = i === (ch.specI || 0) ? ch.tal : s.tal, ti = talSum(old) ? main(old) : main(s.plan);
      n += talSum(old); s.tal = {}; delete s.plan;
      if (ti >= 0) { s.plan = G.recBuild({ cls: ch.cls, level: G.MAX_LEVEL }, ti); s.planNew = 1; }
    });
    ch.tal = G.specs(ch)[ch.specI || 0].tal; ch.barSig = null;
    return n;
  };
  // Frühere Vorlagen werden zu Spezialisierungen (passen die Punkte nicht mehr, als Plan)
  G.specFromBuilds = ch => {
    if (!ch.builds) return;
    const list = G.specs(ch);
    ch.builds.slice(0, G.SPEC_N - 1).forEach((b, k) => {
      const c = { cls: ch.cls, level: ch.level, tal: {} }; G.fillTal(c, b.tal);
      const n = String(b.n || ''), s = { tal: c.tal }; if (n && !/^Vorlage \d+$/.test(n)) s.n = n;
      if (talSum(b.tal) > talSum(c.tal)) s.plan = b.tal;
      list[k + 1] = s;
    });
    delete ch.builds;
  };
  // Vorschau: Werte mit einem zusätzlichen Talentpunkt
  G.talentPreview = (ch, id) => G.talCompare(ch, Object.assign({}, ch.tal, { [id]: (ch.tal[id] || 0) + 1 }));
  G.talCompare = (ch, tal) => {
    const S0 = G.calcStats(ch, G.C ? G.C.buffs : null);
    const ch2 = Object.assign({}, ch, { tal });
    const S1 = G.calcStats(ch2, G.C ? G.C.buffs : null);
    return { dps: [G.estDps(ch, S0), G.estDps(ch2, S1)], hp: [S0.hp, S1.hp], armor: [S0.armor, S1.armor] };
  };
  // Talente zurücksetzen: einmal pro Tag gratis, sonst günstig und stufenabhängig (Stufe 60: 3,6 Gold)
  const today = () => new Date().toDateString();
  G.respecFree = ch => ch.respecDay !== today();
  G.respecCost = ch => (G.respecFree(ch) ? 0 : Math.round(ch.level * ch.level * 10));
  G.payRespec = ch => { const c = G.respecCost(ch); if (G.acc.money < c) return false; G.acc.money -= c; if (!c) ch.respecDay = today(); ch.respecs = (ch.respecs || 0) + 1; return true; };
  G.resetTalents = ch => {
    if (!G.payRespec(ch)) return false;
    ch.tal = {};
    G.recalc(); G.dirty(); return true;
  };

  // ---------- Materialien ----------
  G.tier = L => G.clamp(Math.ceil(L / 12), 1, 5);
  G.zoneHere = ch => (ch.loc && ch.loc.type === 'zone' ? G.ZONE_MAP[ch.loc.id] : null);
  G.addMat = (id, n) => { G.acc.mats[id] = (G.acc.mats[id] || 0) + n; };
  G.hasMats = mats => Object.keys(mats).every(k => (G.acc.mats[k] || 0) >= mats[k]);
  // ---------- Verzaubern in der Werkstatt: volle Wirkung für jeden Helden ----------
  G.enchSt = (ch, r, x = 1) => {
    const w = G.weights(ch), t = r.v;
    let st = {};
    if (r.st === 'power') st = (w.sp || 0) > (w.ap || 0) ? { sp: 6 * t } : { ap: 10 * t };
    if (r.st === 'stats') st = { str: t, agi: t, sta: t, int: t, spi: t };
    if (r.st === 'armor') st = { armor: 20 * t };
    if (r.st === 'sta') st = { sta: 2 * t + 1 };
    if (r.st === 'thread') st = (w.sp || 0) > (w.ap || 0) ? { sp: 5 * t, sta: 3 * t } : { ap: 8 * t, sta: 3 * t };
    if (r.st === 'haste') st = { haste: Math.round(t * 2.5) / 10 };
    if (r.st === 'main') { const best = ['str', 'agi', 'int'].sort((a, b) => (w[b] || 0) - (w[a] || 0))[0]; st = { [best]: 2 * t + 1 }; }
    if (x !== 1) for (const k in st) st[k] = G.PCT_ST[k] ? Math.max(0.1, Math.round(st[k] * x * 10) / 10) : Math.max(1, Math.round(st[k] * x));
    return st;
  };
  G.enchDesc = st => Object.entries(st || {}).map(([k, v]) => `+${G.PCT_ST[k] ? G.dec(v, v % 1 ? 1 : 0) + ' %' : G.fmt(v)} ${(G.STAT_N[k] || k).replace(/^%\s/, '')}`).join(', ');
  G.enchFits = (ch, it, r) => !!(it && r.slot) && G.slotsFor(ch, it).includes(r.slot);
  G.enchCost = r => ({ gold: G.workGold(1500 * r.t * r.t * (r.st === 'proc' ? 1.5 : 1) * (r.core ? 3 : 1)), ess: 3 * r.t * (r.core ? 3 : 1), core: r.core || 0 });
  // Je Art die beste Stufe, die der Held schon tragen darf (Glut-Verzauberungen ab Stufe 60)
  G.enchOptions = (ch, it) => {
    const maxT = G.tier(ch.level), fam = {};
    G.ENCH.filter(r => G.enchFits(ch, it, r) && (r.core ? ch.level >= G.MAX_LEVEL : r.t <= maxT)).forEach(r => {
      const k = r.core ? r.id : r.id.replace(/\d+$/, '');
      if (!fam[k] || r.t > fam[k].t) fam[k] = r;
    });
    return Object.values(fam);
  };
  G.enchant = (ch, it, rid) => {
    const r = G.ENCH_MAP[rid]; if (!r || !G.enchFits(ch, it, r)) return 'Passt nicht.';
    const c = G.enchCost(r), e = G.payErr(c); if (e) return e;
    G.pay(c);
    it.ench = { n: 'Verzaubert: ' + r.n, st: G.enchSt(ch, r), rid: r.id };
    if (r.st === 'proc') it.ench.proc = { id: r.proc, v: Math.round(14 * r.v) };
    G.recalc(); G.dirty(); return null;
  };

  // ---------- Prestige ----------
  G.PR_STEP = 0.08; G.PR_STEP_DMG = 0.05; G.PR_BASE = 10; G.PR_RANK = 2;
  // Gegnerstärke je Prestige-Rang: Leben +8 %, Schaden +5 %
  G.prMult = (ch, k) => 1 + (k === 'dmg' ? G.PR_STEP_DMG : G.PR_STEP) * ((ch && ch.prestige) || 0);
  // Rekorde zählen je Charakter nur einmal: ch.prRec merkt sich, was schon Punkte gebracht hat
  G.PR_REC = [
    { id: 'hero', n: 'Heroisch', pts: 2, per: 1, best: ch => Math.max(0, ...Object.values(ch.hmax || {}).map(v => v - 1)) },
    { id: 'delve', n: 'Stollen-Tiefe', pts: 1, per: 1, best: ch => (ch.delve && ch.delve.best) || 0 },
    { id: 'tower', n: 'Turm-Etage', pts: 1, per: 3, best: ch => (ch.tower && ch.tower.best) || 0 }
  ];
  // Aufstellung der Punkte: Grundwert, Dungeons und Raid-Bosse dieses Lebens, neue Rekorde
  G.prestigeParts = ch => {
    const F = ch.dfirst || {}, R = ch.prRec || {}, step = (r, v) => Math.floor((v || 0) / r.per) * r.pts;
    const rec = G.PR_REC.map(r => { const best = r.best(ch), had = R[r.id] || 0; return { n: r.n, best, had, pts: Math.max(0, step(r, best) - step(r, had)) }; });
    return {
      base: G.PR_BASE + G.PR_RANK * (ch.prestige || 0),
      dun: G.DUNGEONS.filter(d => F[d.id]).length,
      raid: G.RAIDS.reduce((s, d) => s + d.bosses.filter(b => ch.runBosses[b]).length, 0),
      rec, recSum: rec.reduce((s, r) => s + r.pts, 0)
    };
  };
  G.prestigePoints = ch => { const p = G.prestigeParts(ch); return p.base + p.dun + p.raid + p.recSum; };
  // Preis des nächsten Rangs im Ahnenbaum. up: wird je Rang teurer
  G.ptCost = p => p.cost + (p.up || 0) * (G.acc.ptree[p.id] || 0);
  G.rebirth = (ch, trial) => {
    if (ch.level < G.MAX_LEVEL) return false;
    if (ch.delve) { delete ch.delve.run; ch.delve.d = 1; }
    delete ch.encB; delete ch.trial; if (G.TRIALS[trial] && !(G.acc.trials || {})[trial]) ch.trial = { id: trial, deaths: 0 };
    const pts = G.prestigePoints(ch);
    G.acc.pp += pts; G.acc.ppTotal += pts;
    ch.prRec = ch.prRec || {}; G.PR_REC.forEach(r => { ch.prRec[r.id] = Math.max(ch.prRec[r.id] || 0, r.best(ch)); });
    G.hallAdd(ch);
    ch.prestige = (ch.prestige || 0) + 1;
    ch.level = 1 + (G.acc.ptree.start || 0) * 2; ch.xp = 0;
    ch.eq = {}; ch.inv = []; ch.bags = [null, null, null, null];
    G.specRebirth(ch); ch.q = {}; ch.saga = null; ch.runBosses = {}; ch.dfirst = {}; ch.respecs = 0; ch.train = {}; ch.htier = {};
    ch.elix = null; ch.food = null; ch.qrew = [];
    // Alte Ausrüstung ist fort: gespeicherte Plätze und Rückkauf leeren
    ch.gsets = [null, null, null, null]; ch.buyback = []; delete ch.stay;
    ch.loc = { type: 'zone', id: G.RACES[ch.race].start };
    G.starterGear(ch);
    G.resetCombat();
    G.log(`✦ Wiedergeburt Nr. ${ch.prestige}! +${pts} Ahnenpunkte.`, 'lvl');
    G.save(); G.dirty();
    return pts;
  };
  G.buyPrestige = id => {
    const p = G.PTREE_MAP[id], r = G.acc.ptree[id] || 0;
    const cost = G.ptCost(p);
    if (r >= p.max || G.acc.pp < cost) return false;
    if (p.need && (G.acc.ppTotal || 0) < p.need) return false;
    if (p.fame && G.fameLv() < p.fame) return false;
    G.acc.pp -= cost; G.acc.ptree[id] = r + 1;
    G.recalc(); G.dirty(); return true;
  };

  // ---------- Charaktere ----------
  G.createChar = (name, race, cls) => {
    const ch = {
      id: G.uid(), name, race, cls, level: 1 + (G.acc.ptree.start ? 0 : 0), xp: 0, eq: {}, inv: [], bags: [null, null, null, null],
      tal: {}, q: {}, loc: { type: 'zone', id: G.RACES[race].start }, rot: null, off: {}, prestige: 0,
      runBosses: {}, dfirst: {}, bk: {}, kills: 0, lifeT: 0, lifeK: 0, created: Date.now(), train: {}, mount: 0, htier: {}, hmax: {}, feralForm: 'cat', petType: null, gsets: [null, null, null, null], st: G.hsNew()
    };
    G.starterGear(ch);
    G.acc.chars.push(ch);
    return G.acc.chars.length - 1;
  };
  // ---------- Erholung ----------
  // Gekämpft wird nur beim Spielen. Abwesenheit füllt einen Vorrat an Minuten, in denen das Spiel danach um die Hälfte schneller läuft
  G.REST_RATE = 10; G.REST_CAP = 120; // Minuten Vorrat je Stunde Abwesenheit, höchstens so viele Minuten
  G.REST_SPEED = 1.5; // Spieltempo, solange Vorrat da ist
  G.restCap = () => G.REST_CAP + 20 * (G.acc.ptree.offline || 0);
  const restGain = secs => Math.max(0, secs) / 3600 * G.REST_RATE * (1 + 0.15 * (G.acc.ptree.offline2 || 0));
  // Vorrat auffüllen, nie über die Grenze; gibt die gewonnenen Minuten zurück
  G.restAdd = (ch, min) => { const a = ch.rest || 0; ch.rest = Math.max(a, Math.min(G.restCap(), a + min)); return ch.rest - a; };
  // Rückkehr nach secs Sekunden: Vorrat füllen, Proviant und Fläschchen haben so lange geruht
  G.restReturn = (ch, secs) => {
    if (!ch || !(secs > 0)) return 0;
    const now = Date.now();
    ['elix', 'food'].forEach(k => { const x = ch[k]; if (x && x.until > now - secs * 1000) x.until += secs * 1000; });
    return G.restAdd(ch, restGain(secs));
  };
  // Vorrat eines Charakters, auch wenn er gerade nicht gespielt wird
  G.restOf = ch => (ch.leftAt ? Math.max(ch.rest || 0, Math.min(G.restCap(), (ch.rest || 0) + restGain((Date.now() - ch.leftAt) / 1000))) : ch.rest || 0);
  // Begegnungen und die Segenswahl laufen normal schnell und verbrauchen nichts
  G.restOn = ch => ch.rest > 0 && !(G.C && G.C.enc) && !(G.delveRun(ch) || {}).pick;
  // Der Vorrat läuft in echter Zeit ab (dt = echte Sekunden)
  G.restTick = (ch, dt) => {
    ch.rest -= dt / 60;
    if (ch.rest > 0) return;
    ch.rest = 0; G.log('💤 Deine Erholung ist verbraucht, die Zeit läuft wieder gewohnt.', 'sys', 'imp'); G.dirty();
  };
  G.selectChar = i => {
    const nc = G.acc.chars[i], oc = G.char();
    if (oc && oc !== nc) oc.leftAt = Date.now();
    if (nc && nc.leftAt) { G.restReturn(nc, (Date.now() - nc.leftAt) / 1000); delete nc.leftAt; }
    G.acc.active = i;
    G.S = null;
    G.resetCombat();
    G.save(); G.dirty();
  };
  G.deleteChar = i => {
    const was = G.acc.active === i; if (!G.acc.chars[i]) return; G.statGone(G.acc.chars[i]); G.acc.chars.splice(i, 1);
    if (!was) { if (G.acc.active > i) G.acc.active--; G.save(); G.dirty(); return; }
    // Gespielter Held gelöscht: den ersten übrigen nehmen
    G.acc.active = G.acc.chars.length ? 0 : -1;
    if (G.acc.active >= 0) G.selectChar(G.acc.active); else { G.C = null; G.S = null; }
    G.save();
  };

  G.restRoom = () => { const c = G.char(); return !!c && (c.rest || 0) < G.restCap() - 1; };
})(window.G);
