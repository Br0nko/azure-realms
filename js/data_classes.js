// Fraktionen, Völker, Klassen, Fähigkeiten
(function (G) {
  G.FACTIONS = {
    crown: { n: 'Bund der Krone', c: '#4a7bd0', d: 'Ein Bündnis alter Königreiche, Bergvölker und Waldbewohner.' },
    pact: { n: 'Der Kriegspakt', c: '#c0392b', d: 'Ein Zusammenschluss der Ausgestoßenen, Stämme und Wanderer.' }
  };

  G.RACES = {
    human: { n: 'Mensch', f: 'crown', start: 'goldauen', base: { str: 20, agi: 20, sta: 20, int: 20, spi: 21 }, cls: ['warrior', 'paladin', 'rogue', 'priest', 'mage', 'warlock'], fx: { spiPct: 5, xpPct: 5 }, act: 'r_resolve', d: '+5 % Willenskraft, +5 % Erfahrung · Entschlossenheit (aktiv)' },
    dwarf: { n: 'Zwerg', f: 'crown', start: 'frostgipfel', base: { str: 22, agi: 16, sta: 23, int: 19, spi: 19 }, cls: ['warrior', 'paladin', 'hunter', 'rogue', 'priest'], fx: { armorPct: 5 }, act: 'r_stone', d: '+5 % Rüstung · Steinhaut (aktiv)' },
    gnome: { n: 'Gnom', f: 'crown', start: 'frostgipfel', base: { str: 15, agi: 23, sta: 19, int: 24, spi: 20 }, cls: ['warrior', 'rogue', 'mage', 'warlock'], fx: { intPct: 5, goldPct: 5 }, act: 'r_bomb', d: '+5 % Intelligenz, +5 % Gold · Tüftlerbombe (aktiv)' },
    elf: { n: 'Waldelf', f: 'crown', start: 'mondhain', base: { str: 17, agi: 25, sta: 19, int: 20, spi: 20 }, cls: ['warrior', 'hunter', 'rogue', 'priest', 'druid'], fx: { dodgeAdd: 1, critAdd: 1, dropPct: 5 }, act: 'r_shadow', d: '+1 % Ausweichen, +1 % kritische Treffer, +5 % Beutechance · Schattenhaftigkeit (aktiv)' },
    orc: { n: 'Ork', f: 'pact', start: 'glutsteppe', base: { str: 23, agi: 17, sta: 22, int: 17, spi: 23 }, cls: ['warrior', 'hunter', 'rogue', 'shaman', 'warlock'], fx: { petPct: 5 }, act: 'r_fury', d: '+5 % Begleiterschaden · Kampfrausch (aktiv)' },
    troll: { n: 'Troll', f: 'pact', start: 'glutsteppe', base: { str: 21, agi: 22, sta: 21, int: 16, spi: 21 }, cls: ['warrior', 'hunter', 'rogue', 'priest', 'shaman', 'mage'], fx: { regenPct: 10 }, act: 'r_berserk', d: '+10 % Regeneration · Berserker (aktiv)' },
    undead: { n: 'Untoter', f: 'pact', start: 'totenmoor', base: { str: 19, agi: 18, sta: 21, int: 18, spi: 25 }, cls: ['warrior', 'rogue', 'priest', 'mage', 'warlock'], fx: { restPct: 50, shadowPct: 2 }, act: 'r_soul', d: '+50 % schnellere Rast, +2 % Schattenschaden · Seelenraub (aktiv)' },
    horn: { n: 'Hornvolk', f: 'pact', start: 'weite', base: { str: 25, agi: 15, sta: 22, int: 15, spi: 22 }, cls: ['warrior', 'hunter', 'shaman', 'druid'], fx: { hpPct: 5 }, act: 'r_stomp', d: '+5 % Gesundheit · Kriegsdonner (aktiv)' }
  };

  const W_MELEE = ['sword1h', 'axe1h', 'mace1h', 'dagger', 'sword2h', 'axe2h', 'mace2h', 'polearm', 'staff'];
  G.CLASSES = {
    warrior: {
      n: 'Krieger', c: '#c79c6e', res: 'rage', hp: 28, mana: 0, apf: 'str', melee: 1,
      grow: { str: 1.7, agi: 1, sta: 1.5, int: 0.15, spi: 0.5 }, add: { str: 3, agi: 0, sta: 2, int: 0, spi: 0 },
      armor: 'mail', armor40: 'plate', wpn: W_MELEE.concat(['bow', 'gun', 'shield']), dw: 1,
      trees: ['Waffen', 'Furor', 'Schutz'],
      w: { str: 2, agi: 1.2, sta: 1, spi: 0.1, ap: 1, crit: 20, hit: 18, armor: 0.04, mdps: 14, rdps: 1 },
      abil: ['swall', 'bshout', 'bloodrage', 'exec', 'ms', 'bt', 'slam', 'rend', 'tclap', 'ww', 'hs'],
      d: 'Nahkämpfer mit Wut. Viel Gesundheit, starke Waffenangriffe.'
    },
    paladin: {
      n: 'Paladin', c: '#f58cba', res: 'mana', hp: 26, mana: 1, apf: 'str', melee: 1,
      grow: { str: 1.4, agi: 0.6, sta: 1.3, int: 0.8, spi: 0.8 }, add: { str: 2, agi: 0, sta: 2, int: 0, spi: 1 },
      armor: 'mail', armor40: 'plate', wpn: ['sword1h', 'axe1h', 'mace1h', 'sword2h', 'axe2h', 'mace2h', 'polearm', 'shield'],
      trees: ['Heilig', 'Schutz', 'Vergeltung'],
      w: { str: 2, agi: 0.8, sta: 1, int: 0.8, spi: 0.3, ap: 1, sp: 1, crit: 18, hit: 15, armor: 0.04, mdps: 12 },
      abil: ['bubble', 'hl', 'might', 'seal', 'hoj', 'hshock', 'shield', 'crus', 'how', 'judge', 'cons'],
      d: 'Heiliger Krieger. Siegel, Segen und Selbstheilung.'
    },
    hunter: {
      n: 'Jäger', c: '#abd473', res: 'mana', hp: 24, mana: 1, apf: 'agi', ranged: 1,
      grow: { str: 0.6, agi: 1.7, sta: 1.2, int: 0.7, spi: 0.8 }, add: { str: 0, agi: 3, sta: 1, int: 0, spi: 1 },
      armor: 'leather', armor40: 'mail', wpn: ['sword1h', 'axe1h', 'dagger', 'sword2h', 'axe2h', 'polearm', 'staff', 'bow', 'gun'], dw: 1,
      trees: ['Tierherrschaft', 'Treffsicherheit', 'Überleben'],
      w: { str: 0.3, agi: 2, sta: 1, int: 0.6, spi: 0.2, ap: 1, crit: 20, hit: 18, armor: 0.03, mdps: 2, rdps: 14 },
      abil: ['bw', 'hawk', 'mark', 'sting', 'aimed', 'arcane', 'multi', 'wbite', 'raptor'],
      pet: 'Wolf', petLvl: 10,
      d: 'Fernkämpfer mit Bogen oder Büchse und einem treuen Begleiter.'
    },
    rogue: {
      n: 'Schurke', c: '#fff569', res: 'energy', hp: 33, mana: 0, apf: 'agi', melee: 1,
      grow: { str: 0.9, agi: 2, sta: 1.6, int: 0.3, spi: 0.5 }, add: { str: 1, agi: 3, sta: 1, int: 0, spi: 0 },
      armor: 'leather', wpn: ['dagger', 'sword1h', 'mace1h', 'bow', 'gun'], dw: 1,
      trees: ['Meucheln', 'Kampf', 'Täuschung'],
      w: { str: 1, agi: 2, sta: 1, ap: 1, crit: 20, hit: 20, armor: 0.02, mdps: 14, rdps: 1 },
      abil: ['evas', 'cb', 'flurry', 'snd', 'fan', 'rupt', 'evis', 'hemo', 'bstab', 'ss'],
      d: 'Schneller Nahkämpfer mit Energie und Combopunkten.'
    },
    priest: {
      n: 'Priester', c: '#ffffff', res: 'mana', hp: 18, mana: 1, apf: 'caster', caster: 1,
      grow: { str: 0.2, agi: 0.3, sta: 0.6, int: 1.6, spi: 1.7 }, add: { str: 0, agi: 0, sta: 0, int: 2, spi: 3 },
      armor: 'cloth', wpn: ['mace1h', 'dagger', 'staff', 'wand', 'held'],
      trees: ['Disziplin', 'Heilig', 'Schatten'],
      w: { int: 1.5, spi: 1.2, sta: 1, sp: 1.8, crit: 12, hit: 10, armor: 0.01, mdps: 0.5 },
      abil: ['heal', 'pws', 'renew', 'well', 'fort', 'ifire', 'sform', 'pi', 'hnova', 'swp', 'mb', 'mflay', 'smite'],
      d: 'Zauberwirker mit Heiligem Licht, Schilden und Schattenmagie.'
    },
    shaman: {
      n: 'Schamane', c: '#0070de', res: 'mana', hp: 24, mana: 1, apf: 'str', melee: 1, caster: 1,
      grow: { str: 1, agi: 0.5, sta: 1.1, int: 1.2, spi: 1.2 }, add: { str: 1, agi: 0, sta: 1, int: 1, spi: 2 },
      armor: 'leather', armor40: 'mail', wpn: ['axe1h', 'mace1h', 'axe2h', 'mace2h', 'staff', 'dagger', 'shield'],
      trees: ['Elementar', 'Verstärkung', 'Wiederherstellung'],
      w: { str: 1, agi: 0.6, int: 1.4, spi: 0.8, sta: 1, sp: 1.5, ap: 0.5, crit: 15, hit: 12, armor: 0.03, mdps: 5 },
      abil: ['wave', 'mtide', 'rock', 'lshield', 'soe', 'em', 'chain', 'storm', 'fshock', 'sear', 'eshock', 'lb'],
      d: 'Elementarkundiger mit Totems, Schocks und Heilwellen.'
    },
    mage: {
      n: 'Magier', c: '#69ccf0', res: 'mana', hp: 22, mana: 1, apf: 'caster', caster: 1,
      grow: { str: 0.2, agi: 0.3, sta: 0.8, int: 1.8, spi: 1.6 }, add: { str: 0, agi: 0, sta: 0, int: 3, spi: 2 },
      armor: 'cloth', wpn: ['sword1h', 'dagger', 'staff', 'wand', 'held'],
      trees: ['Arkan', 'Feuer', 'Frost'],
      w: { int: 1.6, spi: 0.9, sta: 1, sp: 2, crit: 15, hit: 15, armor: 0.01, mdps: 0.3 },
      abil: ['evo', 'barrier', 'mshield', 'armor', 'ai', 'ap', 'nova', 'aex', 'pyro', 'fblast', 'frostbolt', 'fireball', 'missiles'],
      d: 'Meister von Feuer, Frost und arkaner Magie.'
    },
    warlock: {
      n: 'Hexenmeister', c: '#9482c9', res: 'mana', hp: 20, mana: 1, apf: 'caster', caster: 1,
      grow: { str: 0.3, agi: 0.4, sta: 0.8, int: 1.5, spi: 1.6 }, add: { str: 0, agi: 0, sta: 1, int: 2, spi: 2 },
      armor: 'cloth', wpn: ['sword1h', 'dagger', 'staff', 'wand', 'held'],
      trees: ['Gebrechen', 'Dämonologie', 'Zerstörung'],
      w: { int: 1.4, spi: 1, sta: 1.2, sp: 2, crit: 12, hit: 15, armor: 0.01, mdps: 0.3 },
      abil: ['tap', 'fear', 'dskin', 'slink', 'sdrink', 'rof', 'corr', 'coa', 'drain', 'immo', 'confl', 'sbolt'],
      pet: 'Wichtel', petLvl: 1,
      d: 'Dunkler Zauberwirker mit Flüchen, Schattenmagie und einem Dämon.'
    },
    druid: {
      n: 'Druide', c: '#ff7d0a', res: 'mana', hp: 22, mana: 1, apf: 'caster', caster: 1,
      grow: { str: 0.8, agi: 0.8, sta: 0.9, int: 1.2, spi: 1.2 }, add: { str: 1, agi: 1, sta: 1, int: 1, spi: 1 },
      armor: 'leather', wpn: ['mace1h', 'mace2h', 'dagger', 'staff', 'held'],
      trees: ['Gleichgewicht', 'Wilder Kampf', 'Wiederherstellung'],
      w: { str: 1, agi: 1.2, int: 1.3, spi: 1, sta: 1, sp: 1.4, ap: 0.6, crit: 15, hit: 12, armor: 0.03, mdps: 2 },
      wCat: { str: 1.5, agi: 2, sta: 1, ap: 1, crit: 20, hit: 18, armor: 0.03 },
      abil: ['hb', 'swiftmend', 'rejuv', 'fregen', 'motw', 'thorns', 'moonkin', 'roots', 'enrage', 'demo', 'mangle', 'rip', 'bite', 'rake', 'claw', 'swipe', 'maul', 'hurri', 'mf', 'wrath'],
      d: 'Gestaltwandler. Zaubert in normaler Gestalt. Mit Talenten in Wilder Kampf kämpft er ab Stufe 20 als Katze oder Bär.'
    }
  };

  // ---------- Fähigkeiten ----------
  // Felder: n Name, i Icon, lvl Stufe, m Mana (Anteil Grundmana), r Wut, e Energie, cd, cast, gcd:0 = außerhalb GCD,
  // pre: auch außerhalb des Kampfes, talent: per Talent erlernt, form, req, cp (Combopunkte), use(c) Bedingung, fx(c) Wirkung
  const A = G.ABIL = {};
  const def = (cls, list) => list.forEach(a => { a.cls = cls; A[a.id] = a; });

  def('race', [
    { id: 'r_stone', n: 'Steinhaut', i: '🪨', lvl: 1, cd: 120, gcd: 0, use: c => c.hpP() < 0.5 || c.mobP() > 0.5, fx: c => c.buff('r_stone', 10, { armorPct: 50, dmgPct: 10 }), d: '+50 % Rüstung und +10 % Schaden für 10 Sek.' },
    { id: 'r_fury', n: 'Kampfrausch', i: '😤', lvl: 1, cd: 120, gcd: 0, use: c => c.mobP() > 0.6, fx: c => c.buff('r_fury', 15, { dmgPct: 15 }), d: '+15 % Schaden für 15 Sek.' },
    { id: 'r_berserk', n: 'Berserker', i: '🔥', lvl: 1, cd: 180, gcd: 0, use: c => c.mobP() > 0.5, fx: c => c.buff('r_berserk', 10, { hastePct: 15 }), d: '+15 % Tempo für 10 Sek.' },
    { id: 'r_stomp', n: 'Kriegsdonner', i: '🦶', lvl: 1, cd: 120, gcd: 0, use: c => c.mobP() > 0.5, fx: c => { c.debuff('r_stomp', 2, { stun: 1 }); c.debuff('r_stomp2', 8, { dmgTakenPct: 6 }, 'Erschüttert'); }, d: 'Betäubt den Gegner für 2 Sek. Danach erleidet er 8 Sek. lang 6 % mehr Schaden.' },
    { id: 'r_resolve', n: 'Entschlossenheit', i: '🦁', lvl: 1, cd: 150, gcd: 0, use: c => c.mobP() > 0.5 || c.hpP() < 0.5, fx: c => c.buff('r_resolve', 12, { dmgPct: 10, dmgTakenPct: -10 }), d: '+10 % Schaden und 10 % weniger erlittener Schaden für 12 Sek.' },
    { id: 'r_bomb', n: 'Tüftlerbombe', i: '💣', lvl: 1, cd: 90, gcd: 0, use: c => c.mobP() > 0.3, fx: c => c.all(() => c.spell(15 + 7 * c.L, 0.2, 'fire')), d: 'Feuerschaden an allen Gegnern.' },
    { id: 'r_shadow', n: 'Schattenhaftigkeit', i: '🍃', lvl: 1, cd: 120, gcd: 0, use: c => c.hpP() < 0.6, fx: c => c.buff('r_shadow', 10, { dodgeAdd: 20 }), d: '+20 % Ausweichen für 10 Sek.' },
    { id: 'r_soul', n: 'Seelenraub', i: '💀', lvl: 1, cd: 60, gcd: 0, use: c => c.hpP() < 0.75, fx: c => { const d = c.spell(10 + 4.5 * c.L, 0.1, 'shadow'); if (d > 0) c.heal(d, 0); }, d: 'Schattenschaden, heilt dich um den verursachten Schaden.' }
  ]);

  def('warrior', [
    { id: 'swall', n: 'Schildwall', i: '🛡️', lvl: 28, cd: 120, gcd: 0, save: 1, use: c => c.hpP() < 0.4, fx: c => c.buff('swall', 12, { dmgTakenPct: -60 }), d: 'Verringert erlittenen Schaden 12 Sek. lang um 60 %.' },
    { id: 'bshout', n: 'Schlachtruf', i: '📯', lvl: 1, r: 10, use: c => !c.has('bshout'), fx: c => c.buff('bshout', 120, { ap: 15 + 3 * c.L }), d: 'Erhöht die Angriffskraft 2 Min. lang.' },
    { id: 'bloodrage', n: 'Blutrausch', i: '🩸', lvl: 10, cd: 60, gcd: 0, use: c => c.res() < 30, fx: c => c.gain(20), d: 'Erzeugt sofort 20 Wut.' },
    { id: 'exec', n: 'Hinrichten', i: '⚰️', lvl: 24, r: 15, use: c => c.mobP() < 0.2 + c.mod('execAt'), fx: c => c.weap(1, 10 + 6 * c.L), d: 'Wuchtiger Schlag gegen Gegner unter 20 % Gesundheit.' },
    { id: 'ms', n: 'Tödlicher Stoß', i: '🗡️', lvl: 1, talent: 1, r: 25, cd: 6, fx: c => c.weap(1.5, 20 + 5 * c.L), d: 'Waffenschaden von 150 % plus großer Bonusschaden.' },
    { id: 'bt', n: 'Blutdurst', i: '💢', lvl: 1, talent: 1, r: 25, cd: 6, fx: c => c.phys(c.ap() * 0.5 + 20 + 4 * c.L), d: 'Schaden in Höhe von 50 % der Angriffskraft plus Bonusschaden.' },
    { id: 'slam', n: 'Schildschlag', i: '🔰', lvl: 1, talent: 1, r: 15, cd: 6, req: 'shield', fx: c => c.phys(40 + 8 * c.L + c.ap() * 0.35), d: 'Schlägt mit dem Schild zu. Benötigt einen Schild.' },
    { id: 'rend', n: 'Verwunden', i: '🩹', lvl: 4, r: 10, use: c => !c.mobHas('rend') && c.mobP() > 0.4, fx: c => c.dot('rend', 10 + 9 * c.L + c.ap() * 0.2, 15, 'phys'), d: 'Blutung über 15 Sek.' },
    { id: 'tclap', n: 'Donnerknall', i: '💥', lvl: 6, r: 10, cd: 6, use: c => !c.mobHas('tclap'), fx: c => c.all(() => { c.phys(10 + 2.2 * c.L); c.debuff('tclap', 10, { mobDmgPct: -15 }); }), d: 'Trifft alle Gegner und schwächt ihre Angriffe um 15 %.' },
    { id: 'ww', n: 'Wirbelwind', i: '🌀', lvl: 36, r: 25, cd: 10, fx: c => c.all(() => c.weap(1.3, 5 + 2.5 * c.L)), d: 'Wirbelnder Waffenangriff mit 130 % Schaden gegen alle Gegner.' },
    { id: 'hs', n: 'Heldenhafter Stoß', i: '⚔️', lvl: 1, r: 15, use: c => c.res() >= 30 || c.L < 6, fx: c => c.weap(1, 3 + 2.3 * c.L), d: 'Starker Waffenschlag.' }
  ]);

  def('paladin', [
    { id: 'bubble', n: 'Gottesschild', i: '🔆', lvl: 34, cd: 300, gcd: 0, save: 1, use: c => c.hpP() < 0.2, fx: c => c.buff('bubble', 12, { dmgTakenPct: -100 }), d: '12 Sek. immun gegen Schaden.' },
    { id: 'hl', n: 'Heiliges Licht', i: '💛', lvl: 1, m: 0.18, cast: 2.5, use: c => c.hpP() < 0.4, fx: c => c.heal(15 + 9 * c.L, 0.71), d: 'Heilt dich.' },
    { id: 'might', n: 'Segen der Macht', i: '💪', lvl: 4, m: 0.05, pre: 1, use: c => !c.has('might'), fx: c => c.buff('might', 300, { ap: 10 + 2.8 * c.L }), d: 'Erhöht die Angriffskraft 5 Min. lang.' },
    { id: 'seal', n: 'Siegel der Rechtschaffenheit', i: '✨', lvl: 1, m: 0.05, pre: 1, use: c => !c.has('seal'), fx: c => c.buff('seal', 30, {}, null, { onHit: c => c.spell(1 + 0.9 * c.L, 0.1, 'holy', 'Siegel') }), d: 'Nahkampftreffer verursachen zusätzlichen Heiligschaden.' },
    { id: 'hoj', n: 'Hammer der Gerechtigkeit', i: '🔨', lvl: 8, m: 0.03, cd: 60, use: c => c.mobP() > 0.5, fx: c => c.debuff('hoj', 6, { stun: 1 }), d: 'Betäubt den Gegner für 6 Sek.' },
    { id: 'hshock', n: 'Heiliger Schock', i: '⚡', lvl: 1, talent: 1, m: 0.15, cd: 30, fx: c => c.hpP() < 0.5 ? c.heal(20 + 6 * c.L, 0.43) : c.spell(20 + 6 * c.L, 0.43, 'holy'), d: 'Schaden oder Heilung, je nach Lage.' },
    { id: 'shield', n: 'Heiliger Schild', i: '🛡️', lvl: 1, talent: 1, m: 0.08, cd: 10, use: c => !c.has('shield'), fx: c => c.buff('shield', 10, { dmgTakenPct: -25 }), d: 'Verringert erlittenen Schaden 10 Sek. lang um 25 %.' },
    { id: 'crus', n: 'Kreuzfahrerstoß', i: '✝️', lvl: 1, talent: 1, m: 0.06, cd: 10, fx: c => c.weap(1.5, 5 + 1.5 * c.L), d: 'Waffenangriff mit 150 % Schaden und Bonusschaden.' },
    { id: 'how', n: 'Hammer des Zorns', i: '⚒️', lvl: 44, m: 0.1, cd: 6, use: c => c.mobP() < 0.2, fx: c => c.spell(30 + 6 * c.L, 0.43, 'holy'), d: 'Erledigt geschwächte Gegner.' },
    { id: 'judge', n: 'Richturteil', i: '⚖️', lvl: 4, m: 0.06, cd: 8, use: c => c.has('seal'), fx: c => c.spell(7 + 6.5 * c.L, 0.5, 'holy'), d: 'Entfesselt das Siegel als Heiligschaden.' },
    { id: 'cons', n: 'Weihe', i: '🌟', lvl: 20, m: 0.15, cd: 8, use: c => !c.mobHas('cons') && c.resP() > 0.4, fx: c => c.all(() => c.dot('cons', 8 + 4.8 * c.L + c.sp() * 0.33, 8, 'holy')), d: 'Heiligt den Boden. Schaden über 8 Sek. an allen Gegnern.' }
  ]);

  def('hunter', [
    { id: 'bw', n: 'Zorn des Wildtiers', i: '🐺', lvl: 1, talent: 1, cd: 90, gcd: 0, use: c => c.mobP() > 0.3, fx: c => c.buff('bw', 18, { petPct: 80, dmgPct: 10 }), d: 'Begleiterschaden +80 % und dein Schaden +10 % für 18 Sek.' },
    { id: 'hawk', n: 'Aspekt des Falken', i: '🦅', lvl: 10, m: 0.05, pre: 1, use: c => !c.has('hawk'), fx: c => c.buff('hawk', 600, { rap: 5 + 1.6 * c.L, dmgTakenPct: -6 }), d: 'Erhöht die Distanzangriffskraft, 6 % weniger erlittener Schaden.' },
    { id: 'mark', n: 'Mal des Jägers', i: '🎯', lvl: 6, m: 0.04, use: c => !c.mobHas('mark') && c.mobP() > 0.5, fx: c => c.debuff('mark', 120, { dmgTakenPct: 5 }), d: 'Gegner erleidet 5 % mehr Schaden.' },
    { id: 'sting', n: 'Schlangenbiss', i: '🐍', lvl: 4, m: 0.07, use: c => !c.mobHas('sting') && c.mobP() > 0.3, fx: c => c.dot('sting', 6 + 4.6 * c.L + c.rap() * 0.25, 15, 'nature'), d: 'Naturschaden über 15 Sek.' },
    { id: 'aimed', n: 'Gezielter Schuss', i: '🏹', lvl: 1, talent: 1, m: 0.12, cast: 2.5, cd: 6, fx: c => c.ranged(1.6, 40 + 9 * c.L), d: 'Mächtiger gezielter Schuss mit 160 % Waffenschaden.' },
    { id: 'arcane', n: 'Arkaner Schuss', i: '🔮', lvl: 6, m: 0.06, cd: 6, fx: c => c.spell(5 + 4 * c.L + c.rap() * 0.15, 0, 'arcane'), d: 'Sofortiger arkaner Schuss.' },
    { id: 'multi', n: 'Mehrfachschuss', i: '🎆', lvl: 18, m: 0.1, cd: 10, fx: c => c.all(() => c.ranged(1, 10 + 2 * c.L)), d: 'Trifft bis zu 3 Gegner.' },
    { id: 'wbite', n: 'Wildtierstich', i: '🦂', lvl: 1, talent: 1, m: 0.06, cd: 8, fx: c => c.weap(1.3, 10 + 3 * c.L), d: 'Brutaler Nahkampfstich.' },
    { id: 'raptor', n: 'Raptorstoß', i: '🦖', lvl: 1, m: 0.03, cd: 6, fx: c => c.weap(1, 4 + 2 * c.L), d: 'Nahkampfangriff.' }
  ]);

  def('rogue', [
    { id: 'evas', n: 'Entrinnen', i: '💨', lvl: 8, cd: 120, gcd: 0, save: 1, use: c => c.hpP() < 0.45, fx: c => c.buff('evas', 20, { dodgeAdd: 50 }), d: '+50 % Ausweichen für 20 Sek.' },
    { id: 'cb', n: 'Kaltblütigkeit', i: '🧊', lvl: 1, talent: 1, cd: 180, gcd: 0, use: c => c.cp() >= 5, fx: c => c.buff('cb', 2, { critAdd: 100 }), d: 'Die nächste Fähigkeit trifft kritisch.' },
    { id: 'flurry', n: 'Klingenwirbel', i: '🌪️', lvl: 1, talent: 1, cd: 120, gcd: 0, use: c => c.mobP() > 0.5, fx: c => c.buff('flurry', 15, { hastePct: 20 }), d: '+20 % Angriffstempo für 15 Sek.' },
    { id: 'snd', n: 'Zerhäckseln', i: '🔪', lvl: 10, e: 25, cp: 1, use: c => !c.has('snd') && c.cp() >= 3 && c.mobP() > 0.4, fx: c => { const n = c.useCp(); c.buff('snd', 9 + 3 * n, { hastePct: 35 }); }, d: 'Verbraucht mindestens 3 Combopunkte: +35 % Angriffstempo.' },
    { id: 'rupt', n: 'Blutung', i: '🩸', lvl: 20, e: 25, cp: 4, use: c => !c.mobHas('rupt') && c.mobP() > 0.5, fx: c => { const n = c.useCp(); c.dot('rupt', (9 + 9 * c.L) * n + c.ap() * 0.07 * n, 16, 'phys'); }, d: 'Verbraucht Combopunkte: starke Blutung.' },
    { id: 'evis', n: 'Ausweiden', i: '💀', lvl: 1, e: 35, cp: 1, use: c => c.cp() >= 4 || c.mobP() < 0.2, fx: c => { const n = c.useCp(); c.phys((8 + 5.8 * c.L) * n + c.ap() * 0.06 * n); }, d: 'Verbraucht Combopunkte: hoher Sofortschaden.' },
    { id: 'hemo', n: 'Blutsturz', i: '🫀', lvl: 1, talent: 1, e: 35, fx: c => { c.weap(1, 6 + 3.2 * c.L); c.addCp(1); c.debuff('hemo', 15, { dmgTakenPct: 3 }); }, d: 'Combopunkt-Angriff, Gegner erleidet mehr Schaden.' },
    { id: 'bstab', n: 'Meucheln', i: '🗡️', lvl: 4, e: 60, req: 'dagger', fx: c => { c.weap(1.5, 3 + 2 * c.L); c.addCp(1); }, d: 'Stich mit dem Dolch für 150 % Schaden. Benötigt einen Dolch.' },
    { id: 'ss', n: 'Finsterer Stoß', i: '⚔️', lvl: 1, e: 40, fx: c => { c.weap(1, 5 + 2.8 * c.L); c.addCp(1); }, d: 'Waffenangriff, erzeugt einen Combopunkt.' }
  ]);

  def('priest', [
    { id: 'heal', n: 'Heilen', i: '💖', lvl: 1, m: 0.2, cast: 2.5, use: c => c.hpP() < 0.4, fx: c => c.heal(15 + 10 * c.L, 0.86), d: 'Heilt dich.' },
    { id: 'pws', n: 'Machtwort: Schild', i: '🔵', lvl: 6, m: 0.12, use: c => !c.has('pws') && !c.has('ws'), fx: c => { c.buff('pws', 30, {}, null, { absorb: (10 + 8 * c.L + c.sp() * 0.6) * (1 + c.mod('ab_pws')) }); c.buff('ws', 15, {}, 'Geschwächte Seele'); }, d: 'Absorbiert Schaden.' },
    { id: 'renew', n: 'Erneuerung', i: '🌿', lvl: 8, m: 0.12, use: c => !c.has('renew') && (c.hpP() < 0.75 || (c.mod('healDmgPct') > 0.3 && c.mobP() > 0.4 && c.resP() > 0.4)), fx: c => c.hot('renew', 12 + 7 * c.L + c.sp(), 15), d: 'Heilung über 15 Sek.' },
    { id: 'well', n: 'Lichtbrunnen', i: '⛲', lvl: 1, talent: 1, m: 0.1, cd: 60, use: c => c.hpP() < 0.6, fx: c => c.hot('well', 30 + 12 * c.L + c.sp(), 10), d: 'Starke Heilung über 10 Sek.' },
    { id: 'fort', n: 'Machtwort: Seelenstärke', i: '🤍', lvl: 1, m: 0.1, pre: 1, use: c => !c.has('fort'), fx: c => c.buff('fort', 1800, { sta: 3 + 0.9 * c.L }), d: 'Erhöht die Ausdauer.' },
    { id: 'ifire', n: 'Inneres Feuer', i: '🕯️', lvl: 12, m: 0.08, pre: 1, use: c => !c.has('ifire'), fx: c => c.buff('ifire', 600, { armor: 30 + 8 * c.L, sp: c.L * 0.5 }), d: 'Erhöht Rüstung und Zaubermacht.' },
    { id: 'sform', n: 'Schattengestalt', i: '🌑', lvl: 1, talent: 1, m: 0.1, pre: 1, use: c => !c.has('sform'), fx: c => c.buff('sform', 600, { shadowPct: 15, dmgTakenPct: -15 }), d: '+15 % Schattenschaden, 15 % weniger erlittener Schaden.' },
    { id: 'pi', n: 'Seele der Macht', i: '🌞', lvl: 1, talent: 1, cd: 120, gcd: 0, use: c => c.mobP() > 0.5, fx: c => c.buff('pi', 15, { hastePct: 20, spellPct: 10 }), d: '+20 % Tempo und +10 % Zauberschaden für 15 Sek.' },
    { id: 'swp', n: 'Schattenwort: Schmerz', i: '🖤', lvl: 4, m: 0.1, use: c => !c.mobHas('swp') && c.mobP() > 0.3, fx: c => c.dot('swp', 8 + 6.5 * c.L + c.sp(), 18, 'shadow'), d: 'Schattenschaden über 18 Sek.' },
    { id: 'mb', n: 'Gedankenschlag', i: '🧠', lvl: 10, m: 0.12, cast: 1.5, cd: 8, fx: c => c.spell(12 + 7 * c.L, 0.6, 'shadow'), d: 'Schattenschaden.' },
    { id: 'mflay', n: 'Gedankenschinden', i: '🌀', lvl: 10, m: 0.09, cast: 3, use: c => c.spec() === 2, fx: c => { c.spell(14 + 8.6 * c.L, 0.85, 'shadow'); c.debuff('mflay', 4, { mobDmgPct: -10 }, 'Geschunden'); }, d: 'Schattenschaden über mehrere Sekunden, schwächt den Gegner. Standardzauber mit Schatten-Talenten.' },
    { id: 'smite', n: 'Göttliche Pein', i: '☀️', lvl: 1, m: 0.1, cast: 2.5, use: c => c.spec() !== 2 || c.L < 10, fx: c => c.spell(9 + 8.4 * c.L, 0.76, 'holy'), d: 'Heiligschaden. Standardzauber, außer mit Schatten-Talenten.' }
  ]);

  def('shaman', [
    { id: 'wave', n: 'Welle der Heilung', i: '🌊', lvl: 1, m: 0.2, cast: 2.5, use: c => c.hpP() < 0.4, fx: c => c.heal(15 + 9 * c.L, 0.86), d: 'Heilt dich.' },
    { id: 'mtide', n: 'Manaflutstotem', i: '💧', lvl: 1, talent: 1, cd: 90, gcd: 0, use: c => c.mobP() > 0.3, fx: c => { c.gain(c.maxRes() * 0.25); c.buff('mtide', 15, { spellPct: 25, healPct: 25 }); }, d: 'Stellt 25 % Mana wieder her. 15 Sek. lang +25 % Zauberschaden und Heilung.' },
    { id: 'rock', n: 'Waffe des Felsbeißers', i: '🪨', lvl: 1, m: 0.04, pre: 1, use: c => !c.has('rock'), fx: c => c.buff('rock', 300, { ap: 10 + 2.5 * c.L }), d: 'Erhöht die Angriffskraft.' },
    { id: 'lshield', n: 'Blitzschlagschild', i: '⚡', lvl: 8, m: 0.06, pre: 1, use: c => !c.has('lshield'), fx: c => c.buff('lshield', 600, { dmgTakenPct: -8 }, null, { onTaken: c => c.spell(3 + 1.5 * c.L, 0.1, 'nature', 'Blitzschlagschild') }), d: 'Fügt Angreifern Naturschaden zu, 8 % weniger erlittener Schaden.' },
    { id: 'soe', n: 'Totem der Erdstärke', i: '🗿', lvl: 10, m: 0.05, pre: 1, use: c => !c.has('soe'), fx: c => c.buff('soe', 120, { str: 5 + 1.4 * c.L }), d: 'Erhöht die Stärke.' },
    { id: 'em', n: 'Elementarbeherrschung', i: '🌋', lvl: 1, talent: 1, cd: 90, gcd: 0, use: c => c.mobP() > 0.3, fx: c => c.buff('em', 10, { spellCritAdd: 100 }), d: '10 Sek. lang treffen deine Zauber immer kritisch.' },
    { id: 'storm', n: 'Sturmschlag', i: '🌩️', lvl: 1, talent: 1, m: 0.06, cd: 10, fx: c => { c.weap(1, 0); c.weap(1, 0); c.debuff('storm', 12, { dmgTakenPct: 10 }); }, d: 'Zwei schnelle Waffenangriffe, der Gegner erleidet danach mehr Schaden.' },
    { id: 'fshock', n: 'Flammenschock', i: '🔥', lvl: 10, m: 0.1, cd: 6, use: c => !c.mobHas('fshock'), fx: c => { c.spell(3 + 2 * c.L, 0.15, 'fire'); c.dot('fshock', 6 + 5 * c.L + c.sp() * 0.8, 12, 'fire'); }, d: 'Feuerschaden und Brand.' },
    { id: 'sear', n: 'Totem der Verbrennung', i: '🏮', lvl: 10, m: 0.06, use: c => !c.mobHas('sear') && c.mobP() > 0.3, fx: c => c.dot('sear', (2 + 1.1 * c.L) * 20 + c.sp() * 1.1, 30, 'fire'), d: 'Totem, das den Gegner verbrennt.' },
    { id: 'eshock', n: 'Erdschock', i: '🌍', lvl: 4, m: 0.1, cd: 6, fx: c => c.spell(9 + 5 * c.L, 0.39, 'nature'), d: 'Sofortiger Naturschaden.' },
    { id: 'lb', n: 'Blitzschlag', i: '⚡', lvl: 1, m: 0.1, cast: 2.5, use: c => c.spec() !== 1 || c.L < 20, fx: c => c.spell(10 + 7 * c.L, 0.79, 'nature'), d: 'Naturschaden. Mit Talenten in Verstärkung kämpfst du ab Stufe 20 stattdessen im Nahkampf.' }
  ]);

  def('mage', [
    { id: 'evo', n: 'Hervorrufung', i: '🌀', lvl: 20, cd: 120, gcd: 0, use: c => c.resP() < 0.8, fx: c => { c.gain(c.maxRes() * 0.4); c.buff('evo', 10, { spellPct: 15 }); }, d: 'Stellt 40 % Mana wieder her und gibt dir 10 Sek. lang +15 % Zauberschaden.' },
    { id: 'barrier', n: 'Eisbarriere', i: '🧊', lvl: 1, talent: 1, m: 0.12, cd: 30, use: c => !c.has('barrier'), fx: c => c.buff('barrier', 60, {}, null, { absorb: 20 + 16 * c.L + c.sp() * 0.2 }), d: 'Absorbiert Schaden.' },
    { id: 'mshield', n: 'Manaschild', i: '🔵', lvl: 20, m: 0.1, cd: 12, use: c => !c.has('mshield') && !c.has('barrier') && c.hpP() < 0.85, fx: c => c.buff('mshield', 60, {}, null, { absorb: 20 + 18 * c.L + c.sp() * 0.45 }), d: 'Absorbiert Schaden mit Mana.' },
    { id: 'armor', n: 'Frostrüstung', i: '❄️', lvl: 1, m: 0.06, pre: 1, use: c => !c.has('armor'), fx: c => c.buff('armor', 1800, { armor: 20 + 6 * c.L, dmgTakenPct: -8 }), d: 'Erhöht die Rüstung, 8 % weniger erlittener Schaden.' },
    { id: 'ai', n: 'Arkane Intelligenz', i: '📘', lvl: 1, m: 0.1, pre: 1, use: c => !c.has('ai'), fx: c => c.buff('ai', 1800, { int: 2 + 0.5 * c.L }), d: 'Erhöht die Intelligenz.' },
    { id: 'ap', n: 'Arkane Macht', i: '💠', lvl: 1, talent: 1, cd: 180, gcd: 0, use: c => c.mobP() > 0.5, fx: c => c.buff('apow', 15, { dmgPct: 30 }), d: '+30 % Schaden für 15 Sek.' },
    { id: 'nova', n: 'Frostnova', i: '✳️', lvl: 10, m: 0.06, cd: 25, use: c => c.mobP() > 0.3 && c.hpP() < 0.8, fx: c => { c.spell(3 + c.L, 0.04, 'frost'); c.debuff('nova', 8, { stun: 1 }, 'Eingefroren'); }, d: 'Friert den Gegner 8 Sek. lang ein.' },
    { id: 'pyro', n: 'Pyroschlag', i: '☄️', lvl: 1, talent: 1, m: 0.22, cast: 4, use: c => c.mobP() > 0.9, fx: c => { c.spell(50 + 18 * c.L, 1.15, 'fire'); c.dot('pyro', 10 + 4 * c.L, 12, 'fire'); }, d: 'Gewaltiger Feuerball als Eröffnung.' },
    { id: 'fblast', n: 'Feuerschlag', i: '💥', lvl: 6, m: 0.08, cd: 8, fx: c => c.spell(10 + 5.5 * c.L, 0.55, 'fire'), d: 'Sofortiger Feuerschaden.' },
    { id: 'frostbolt', n: 'Frostblitz', i: '🔷', lvl: 4, m: 0.11, cast: 2.5, use: c => c.spec() === 2 || c.spec() < 0, fx: c => { c.spell(8 + 7.6 * c.L, 0.81, 'frost'); c.debuff('chill', 5, { mobDmgPct: -15 }, 'Unterkühlt'); }, d: 'Frostschaden, schwächt den Gegner.' },
    { id: 'fireball', n: 'Feuerball', i: '🔥', lvl: 1, m: 0.12, cast: 3, use: c => c.spec() === 1 || c.L < 4, fx: c => { c.spell(10 + 8.6 * c.L, 1, 'fire'); c.dot('fbdot', 2 + 0.8 * c.L, 8, 'fire'); }, d: 'Feuerschaden und Brand.' },
    { id: 'missiles', n: 'Arkane Geschosse', i: '✨', lvl: 8, m: 0.13, cast: 3, use: c => c.spec() === 0, fx: c => c.spell(12 + 8 * c.L, 1, 'arcane'), d: 'Arkanschaden. Standardzauber mit Arkan-Talenten.' }
  ]);

  def('warlock', [
    { id: 'tap', n: 'Aderlass', i: '🩸', lvl: 6, cd: 15, gcd: 0, use: c => c.hpP() > 0.6 && c.mobP() > 0.2, fx: c => { const v = 5 + 5 * c.L; c.loseHp(v); c.gain(v * 1.2 * (1 + c.mod('regenPct'))); c.buff('tap', 10, { dmgPct: 8 }); }, d: 'Wandelt Gesundheit in Mana um und gibt dir 10 Sek. lang +8 % Schaden.' },
    { id: 'fear', n: 'Furcht', i: '😱', lvl: 8, m: 0.06, cd: 20, use: c => c.hpP() < 0.5 && c.mobP() > 0.3, fx: c => c.debuff('fear', 5, { stun: 1 }, 'Furcht'), d: 'Der Gegner flieht 5 Sek. lang.' },
    { id: 'dskin', n: 'Dämonenhaut', i: '👿', lvl: 1, m: 0.06, pre: 1, use: c => !c.has('dskin'), fx: c => c.buff('dskin', 1800, { armor: 10 + 4 * c.L, regenPct: 20, dmgTakenPct: -8 }), d: 'Erhöht Rüstung und Regeneration, 8 % weniger erlittener Schaden.' },
    { id: 'slink', n: 'Seelenverbindung', i: '🔗', lvl: 1, talent: 1, pre: 1, use: c => !c.has('slink'), fx: c => c.buff('slink', 600, { dmgTakenPct: -20, petPct: 10 }), d: '20 % weniger erlittener Schaden, +10 % Begleiterschaden.' },
    { id: 'sdrink', n: 'Seelentrinker', i: '👻', lvl: 1, talent: 1, m: 0.15, use: c => !c.mobHas('sdrink'), fx: c => c.dot('sdrink', 20 + 8 * c.L + c.sp(), 15, 'shadow', { ls: 0.5 }), d: 'Schattenschaden über Zeit, heilt dich um 50 %.' },
    { id: 'corr', n: 'Verderbnis', i: '☠️', lvl: 4, m: 0.08, use: c => !c.mobHas('corr') && c.mobP() > 0.3, fx: c => c.dot('corr', 8 + 6 * c.L + c.sp(), 18, 'shadow'), d: 'Schattenschaden über 18 Sek.' },
    { id: 'coa', n: 'Fluch der Pein', i: '🌀', lvl: 8, m: 0.06, use: c => !c.mobHas('coa') && c.mobP() > 0.4, fx: c => c.dot('coa', 6 + 5 * c.L + c.sp(), 24, 'shadow'), d: 'Schattenschaden über 24 Sek.' },
    { id: 'drain', n: 'Lebensentzug', i: '🧛', lvl: 14, m: 0.1, use: c => !c.mobHas('drain') && c.hpP() < 0.8, fx: c => c.dot('drain', 6 + 4 * c.L + c.sp() * 0.75, 10, 'shadow', { ls: 1 }), d: 'Entzieht dem Gegner Gesundheit und heilt dich.' },
    { id: 'immo', n: 'Feuerbrand', i: '🔥', lvl: 10, m: 0.12, cast: 2, use: c => !c.mobHas('immo') && c.mobP() > 0.3, fx: c => { c.spell(6 + 4 * c.L, 0.2, 'fire'); c.dot('immo', 8 + 5 * c.L + c.sp() * 0.6, 15, 'fire'); }, d: 'Feuerschaden und Brand.' },
    { id: 'confl', n: 'Feuersbrunst', i: '🌋', lvl: 1, talent: 1, m: 0.1, cd: 10, use: c => c.mobHas('immo'), fx: c => c.spell(30 + 8 * c.L, 0.43, 'fire'), d: 'Sofortiger Feuerschaden an brennenden Gegnern.' },
    { id: 'sbolt', n: 'Schattenblitz', i: '🟣', lvl: 1, m: 0.1, cast: 2.5, fx: c => c.spell(10 + 8 * c.L, 0.86, 'shadow'), d: 'Schattenschaden.' }
  ]);

  def('druid', [
    { id: 'hb', n: 'Heilende Berührung', i: '💚', lvl: 1, m: 0.2, cast: 3, form: 'caster', use: c => c.hpP() < 0.4, fx: c => c.heal(18 + 11 * c.L, 1), d: 'Heilt dich.' },
    { id: 'swiftmend', n: 'Rasche Heilung', i: '🍃', lvl: 1, talent: 1, m: 0.1, cd: 15, form: 'caster', use: c => c.hpP() < 0.5, fx: c => c.heal(20 + 10 * c.L, 0.5), d: 'Sofortige Heilung.' },
    { id: 'rejuv', n: 'Verjüngung', i: '🌱', lvl: 4, m: 0.12, form: 'caster', use: c => !c.has('rejuv') && (c.hpP() < 0.7 || (c.mod('hotPct') > 0 && c.mobP() > 0.4 && c.resP() > 0.3)), fx: c => c.hot('rejuv', 10 + 8 * c.L + c.sp() * 0.8, 12), d: 'Heilung über 12 Sek.' },
    { id: 'fregen', n: 'Rasende Regeneration', i: '🐾', lvl: 20, cd: 120, gcd: 0, save: 1, form: 'feral', use: c => c.hpP() < 0.35, fx: c => c.hot('fregen', c.maxHp() * 0.3, 10), d: 'Heilt 30 % Gesundheit über 10 Sek.' },
    { id: 'motw', n: 'Mal der Wildnis', i: '🍀', lvl: 1, pre: 1, use: c => !c.has('motw'), fx: c => { const v = 1 + 0.25 * c.L; c.buff('motw', 1800, { str: v, agi: v, sta: v, int: v, spi: v, armor: 10 + 3 * c.L }); }, d: 'Erhöht alle Attribute und die Rüstung.' },
    { id: 'thorns', n: 'Dornen', i: '🌵', lvl: 6, pre: 1, use: c => !c.has('thorns'), fx: c => c.buff('thorns', 600, {}, null, { onTaken: c => c.spell(3 + 1.2 * c.L, 0.05, 'nature', 'Dornen') }), d: 'Fügt Angreifern Naturschaden zu.' },
    { id: 'moonkin', n: 'Gestalt des Mondes', i: '🌙', lvl: 1, talent: 1, pre: 1, form: 'caster', use: c => !c.has('moonkin'), fx: c => c.buff('moonkin', 600, { spellPct: 15, armorPct: 50 }), d: '+15 % Zauberschaden, +50 % Rüstung.' },
    { id: 'roots', n: 'Wucherwurzeln', i: '🌿', lvl: 8, m: 0.08, cd: 30, form: 'caster', use: c => c.mobP() > 0.4 && c.hpP() < 0.85, fx: c => { c.debuff('roots', 6, { stun: 1 }, 'Verwurzelt'); c.dot('roots_d', 3 + 2 * c.L, 9, 'nature'); }, d: 'Hält den Gegner 6 Sek. fest.' },
    { id: 'mangle', n: 'Zerfleischen', i: '🐯', lvl: 1, talent: 1, e: 45, r: 15, cd: 6, form: 'feral', fx: c => { c.weap(2.4, 10 + 3.5 * c.L); if (c.res !== undefined) c.addCp(1); c.debuff('mangle', 12, { dmgTakenPct: 10 }); }, d: 'Wuchtiger Hieb, Gegner erleidet 10 % mehr Schaden.' },
    { id: 'rip', n: 'Zerfetzen', i: '🩸', lvl: 20, e: 30, cp: 4, form: 'cat', use: c => !c.mobHas('rip') && c.mobP() > 0.4, fx: c => { const n = c.useCp(); c.dot('rip', (6 + 3 * c.L) * n + c.ap() * 0.06 * n, 12, 'phys'); }, d: 'Verbraucht Combopunkte: starke Blutung.' },
    { id: 'bite', n: 'Wilder Biss', i: '🦷', lvl: 32, e: 35, cp: 1, form: 'cat', use: c => c.cp() >= 5 || c.mobP() < 0.15, fx: c => { const n = c.useCp(); c.phys((8 + 4 * c.L) * n / 1.5 + c.ap() * 0.1); }, d: 'Verbraucht Combopunkte: hoher Sofortschaden.' },
    { id: 'rake', n: 'Krallenhieb', i: '🐾', lvl: 24, e: 35, form: 'cat', use: c => !c.mobHas('rake') && c.mobP() > 0.4, fx: c => { c.phys(2 + c.L); c.dot('rake', 5 + 3 * c.L, 9, 'phys'); c.addCp(1); }, d: 'Schaden und Blutung, erzeugt einen Combopunkt.' },
    { id: 'claw', n: 'Klaue', i: '🐈', lvl: 20, e: 40, form: 'cat', use: c => c.res() >= 70, fx: c => { c.weap(1, 6 + 1.5 * c.L); c.addCp(1); }, d: 'Krallenangriff, erzeugt einen Combopunkt.' },
    { id: 'enrage', n: 'Wutanfall', i: '😾', lvl: 20, cd: 60, gcd: 0, form: 'bear', use: c => c.res() < 30, fx: c => c.gain(20), d: 'Bär: erzeugt sofort 20 Wut.' },
    { id: 'demo', n: 'Demoralisierendes Gebrüll', i: '📢', lvl: 20, r: 10, form: 'bear', use: c => !c.mobHas('demo'), fx: c => c.debuff('demo', 30, { mobDmgPct: -15 }, 'Demoralisiert'), d: 'Bär: Gegner verursacht 15 % weniger Schaden.' },
    { id: 'swipe', n: 'Prankenhieb', i: '🐻', lvl: 22, r: 20, form: 'bear', use: c => c.res() >= 35, fx: c => c.all(() => c.phys(6 + 2.2 * c.L + c.ap() * 0.1)), d: 'Bär: Hieb gegen alle Gegner.' },
    { id: 'maul', n: 'Prankenschlag', i: '🐾', lvl: 20, r: 15, form: 'bear', fx: c => c.weap(1, 8 + 2 * c.L), d: 'Bär: starker Schlag mit der Pranke.' },    { id: 'mf', n: 'Mondfeuer', i: '🌕', lvl: 4, m: 0.1, form: 'caster', use: c => !c.mobHas('mf'), fx: c => { c.spell(6 + 3.5 * c.L, 0.15, 'arcane'); c.dot('mf', 6 + 5 * c.L + c.sp() * 0.5, 12, 'arcane'); }, d: 'Arkanschaden und Schaden über Zeit.' },
    { id: 'wrath', n: 'Zorn', i: '🌿', lvl: 1, m: 0.08, cast: 2, form: 'caster', fx: c => c.spell(8 + 6.8 * c.L, 0.65, 'nature'), d: 'Naturschaden.' }
  ]);

  // Flächenzauber (nur bei mindestens 2 Gegnern)
  const multi = c => c.n() >= 2;
  def('rogue', [{ id: 'fan', n: 'Messerfächer', i: '🔪', lvl: 22, e: 50, cd: 6, use: multi, fx: c => c.all(() => c.weap(0.8, 0)), d: 'Trifft alle Gegner mit deinen Waffen.' }]);
  def('priest', [{ id: 'hnova', n: 'Heilige Nova', i: '✴️', lvl: 20, m: 0.14, use: c => multi(c) && c.resP() > 0.3, fx: c => { c.all(() => c.spell(8 + 3 * c.L, 0.21, 'holy')); c.heal(5 + 2 * c.L, 0.1); }, d: 'Heiligschaden an allen Gegnern, heilt dich leicht.' }]);
  def('shaman', [{ id: 'chain', n: 'Kettenblitz', i: '⛓️', lvl: 32, m: 0.16, cd: 6, cast: 2.5, use: multi, fx: c => c.all(() => c.spell(10 + 5.5 * c.L, 0.57, 'nature')), d: 'Blitz, der auf alle Gegner überspringt.' }]);
  def('mage', [{ id: 'aex', n: 'Arkane Explosion', i: '💫', lvl: 14, m: 0.14, use: c => multi(c) && c.hpP() > 0.35, fx: c => c.all(() => c.spell(8 + 3.6 * c.L, 0.21, 'arcane')), d: 'Arkanschaden an allen Gegnern.' }]);
  def('warlock', [{ id: 'rof', n: 'Feuerregen', i: '🌋', lvl: 20, m: 0.2, cast: 3, use: multi, fx: c => c.all(() => c.spell(10 + 7 * c.L, 0.5, 'fire')), d: 'Feuerschaden an allen Gegnern.' }]);
  def('druid', [{ id: 'hurri', n: 'Hurrikan', i: '🌪️', lvl: 40, m: 0.22, cast: 3, form: 'caster', use: multi, fx: c => c.all(() => c.spell(10 + 5 * c.L, 0.33, 'nature')), d: 'Naturschaden an allen Gegnern.' }]);

  // Begleiter (Jäger & Hexenmeister)
  G.PETS = {
    hunter: {
      wolf: { n: 'Wolf', i: '🐺', dmg: 1, spd: 1.6, hp: 1, aggro: 1, crit: 0, d: 'Schnelle Angriffe.' },
      bear: { n: 'Bär', i: '🐻', dmg: 0.75, spd: 2, hp: 1.7, aggro: 1.5, crit: 0, d: 'Zäh, zieht mehr Angriffe auf sich.' },
      cat: { n: 'Katze', i: '🐆', dmg: 1.05, spd: 2, hp: 0.9, aggro: 0.9, crit: 0.25, d: '25 % kritische Treffer.' }
    },
    warlock: {
      imp: { n: 'Wichtel', i: '😈', dmg: 1.05, spd: 2, hp: 0.6, aggro: 0.4, crit: 0, school: 'fire', d: 'Feuerblitze, wird selten angegriffen.' },
      void: { n: 'Leerwandler', i: '🌑', dmg: 0.6, spd: 2, hp: 2, aggro: 1.6, crit: 0, d: 'Zieht die Angriffe auf sich.' },
      succ: { n: 'Sukkubus', i: '💋', dmg: 1.35, spd: 2, hp: 0.8, aggro: 1, crit: 0, d: 'Hoher Schaden.' }
    }
  };
  // Begleiter-Stufen (1–20): Erfahrung pro Sieg, solange der Begleiter lebt
  G.PET_MAX = 20;
  G.petNeed = l => 40 + 25 * l;
  G.petL = ch => ch.petL || (ch.petL = { lvl: 1, xp: 0 });
  G.petBonus = ch => {
    const l = ch.petL ? ch.petL.lvl : 1;
    return { dmg: 1 + 0.025 * (l - 1), hp: 1 + 0.025 * (l - 1), aggro: l >= 10 ? 1.3 : 1, crit: l >= 20 ? 0.1 : 0, lvl: l };
  };
  G.petGain = (ch, n) => {
    const p = G.petL(ch); if (p.lvl >= G.PET_MAX) return;
    p.xp += n || 1;
    while (p.lvl < G.PET_MAX && p.xp >= G.petNeed(p.lvl)) {
      p.xp -= G.petNeed(p.lvl); p.lvl++;
      if (!G.quiet) G.log(`🐾 ${G.petName(ch)} erreicht Stufe ${p.lvl}!${p.lvl === 10 ? ' Neu: Spott (zieht mehr Angriffe auf sich).' : p.lvl === 20 ? ' Neu: +10 % kritische Treffer.' : ''}${G.PET_SK.some(t => t.lvl === p.lvl) ? ' Neue Begleiter-Fähigkeit frei (Held → Ausrüstung → Kampfstil).' : ''}`, 'lvl', p.lvl % 5 === 0 ? 'imp' : undefined);
      if (G.recalc) G.recalc();
    }
    if (p.lvl >= G.PET_MAX) p.xp = 0;
  };
  // Begleiter-Fähigkeiten: je Stufe 5/10/15 eine von zwei Wahlen (gratis umschaltbar, Standard = erste)
  G.PET_SK = [
    { lvl: 5, opts: { strike: { n: 'Wilder Angriff', i: '💥', d: 'Alle 6 Sek. ein zusätzlicher Angriff mit doppeltem Schaden.' }, taunt: { n: 'Spott', i: '📣', d: 'Zieht deutlich mehr Angriffe der Gegner auf sich.' } } },
    { lvl: 10, opts: { leech: { n: 'Lebensentzug', i: '🩸', d: 'Heilt dich um 10 % des Schadens deines Begleiters.' }, shield: { n: 'Schutzschild', i: '🛡️', d: 'Unter 40 % Gesundheit schützt dich ein Schild (15 % deiner Gesundheit), alle 45 Sek.' } } },
    { lvl: 15, opts: { side: { n: 'Seite an Seite', i: '🤝', d: '+5 % Schaden für dich, solange dein Begleiter lebt.' }, tough: { n: 'Zähigkeit', i: '🪨', d: '+30 % Gesundheit für den Begleiter, Wiederbeschwörung in 5 statt 10 Sek.' } } }
  ];
  G.petSkChoice = (ch, tier) => { const t = G.PET_SK[tier]; const v = ch.petSk && ch.petSk[t.lvl]; return t.opts[v] ? v : Object.keys(t.opts)[0]; };
  G.petSk = (ch, id) => {
    if (!G.PETS[ch.cls]) return false;
    const l = ch.petL ? ch.petL.lvl : 1;
    return G.PET_SK.some((t, i) => l >= t.lvl && t.opts[id] && G.petSkChoice(ch, i) === id);
  };
  G.setPetSk = (ch, lvl, id) => { ch.petSk = ch.petSk || {}; ch.petSk[lvl] = id; if (G.recalc) G.recalc(); G.dirty && G.dirty(); };
  G.petInfo = ch => { const p = G.PETS[ch.cls]; if (!p) return null; return p[ch.petType] || p[Object.keys(p)[0]]; };
})(window.G);
