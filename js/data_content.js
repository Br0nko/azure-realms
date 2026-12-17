// Welt, Items, Berufe, Prestige
(function (G) {
  // ---------- Zonen ----------
  G.ZONES = [
    { id: 'goldauen', n: 'Goldauen', lv: [1, 10], f: 'crown', mobs: ['Kobold-Gräber', 'Grauwolf', 'Wegelagerer', 'Fischmensch-Späher', 'Wilder Eber'], boss: 'Häuptling Rattenzahn', trophy: 'Koboldkerze' },
    { id: 'frostgipfel', n: 'Frostgipfel', lv: [1, 10], f: 'crown', mobs: ['Schneebär-Junges', 'Frosttroll-Plünderer', 'Höhlenratte', 'Eisgeist', 'Winterwolf'], boss: 'Grimmhauer der Eisige', trophy: 'Bärenfell' },
    { id: 'mondhain', n: 'Mondhain', lv: [1, 10], f: 'crown', mobs: ['Schattenpanther-Junges', 'Moosbestie', 'Verderbter Irrwisch', 'Waldharpyie', 'Waldspinne'], boss: 'Mutter der Spinnen', trophy: 'Irrwischglut' },
    { id: 'glutsteppe', n: 'Glutsteppe', lv: [1, 10], f: 'pact', mobs: ['Steppenskorpion', 'Stachelschwein', 'Zentaur-Späher', 'Glutimp', 'Dürrgeier'], boss: 'Brennzahn', trophy: 'Skorpionstachel' },
    { id: 'totenmoor', n: 'Totenmoor', lv: [1, 10], f: 'pact', mobs: ['Verwester Ghul', 'Moorratte', 'Verirrter Geist', 'Knochenkrieger', 'Aasfresser'], boss: 'Der Totengräber', trophy: 'Ghulzahn' },
    { id: 'weite', n: 'Die Weiten Ebenen', lv: [1, 10], f: 'pact', mobs: ['Präriewolf', 'Ebenenschreiter', 'Steppenläufer', 'Steppenbüffel', 'Gnoll-Wilderer'], boss: 'Altes Grauhorn', trophy: 'Schreiterfeder' },
    { id: 'kupfer', n: 'Kupferhügel', lv: [10, 20], mobs: ['Gnoll-Krieger', 'Bergkobold', 'Felsenbussard', 'Hügelriesen-Junges', 'Banditen-Späher'], boss: 'Bandenführer Schwarzzahn', trophy: 'Gnollhalsband' },
    { id: 'daemmer', n: 'Dämmerforst', lv: [15, 25], mobs: ['Worg', 'Verfluchter Dorfbewohner', 'Nachtgespenst', 'Riesenspinne', 'Ghulhund'], boss: 'Die Graue Witwe', trophy: 'Worgfell' },
    { id: 'klagen', n: 'Sumpf der Klagen', lv: [20, 30], mobs: ['Sumpfkriecher', 'Moorhexe', 'Krokilisk', 'Giftlurch', 'Sumpfgeist'], boss: 'Moorlord Slarrk', trophy: 'Giftdrüse' },
    { id: 'sturm', n: 'Sturmküste', lv: [25, 35], mobs: ['Schlangenkrieger', 'Küstenkrebs', 'Piraten-Matrose', 'Sturmharpyie', 'Sirene der Tiefe'], boss: 'Kapitän Salzbart', trophy: 'Krebsschere' },
    { id: 'schwarz', n: 'Schwarzfels-Öde', lv: [30, 40], mobs: ['Steinwächter', 'Glutelementar', 'Ogerschläger', 'Basiliskenjäger', 'Schwarzfels-Kultist'], boss: 'Ogermagier Gromm', trophy: 'Glutsplitter' },
    { id: 'smaragd', n: 'Smaragdwildnis', lv: [35, 45], mobs: ['Raptor-Alpha', 'Dschungeltroll', 'Riesenaffe', 'Dschungelpanther', 'Flusskrokilisk'], boss: 'Hohepriester Zaakul', trophy: 'Trollhauer' },
    { id: 'wueste', n: 'Sengende Wüste', lv: [40, 50], mobs: ['Sandwurm', 'Wüstenskorpid', 'Insektoidenkrieger', 'Staubteufel', 'Wüstenbandit'], boss: 'Der Sandkönig', trophy: 'Chitinplatte' },
    { id: 'asche', n: 'Aschenlande', lv: [45, 55], mobs: ['Höllenhund', 'Teufelswache', 'Aschenbestie', 'Dämonenkultist', 'Verderbter Baumhirte'], boss: 'Dämonenfürst Vazhul', trophy: 'Dämonenblut' },
    { id: 'seuche', n: 'Verseuchte Lande', lv: [50, 60], mobs: ['Seuchenbestie', 'Skelettmagier', 'Leichenkoloss', 'Kultist der Verdammten', 'Seuchenfledermaus'], boss: 'Der Seuchenbringer', trophy: 'Seuchenprobe' },
    { id: 'winter', n: 'Winterhauch-Gipfel', lv: [55, 60], mobs: ['Frostriese', 'Yeti', 'Eiselementar', 'Frostwyrm-Brut', 'Winterwolf-Alpha'], boss: 'Frostkönigin Ylva', trophy: 'Ewiges Eis' }
  ];

  // ---------- Dungeons & Schlachtzüge ----------
  // loot: [Name, Typ (Waffentyp | 'slot:rüstung' | neck/ring/trinket/back/shield/held), Werte-Gewichtung]
  G.DUNGEONS = [
    { id: 'glutklamm', n: 'Die Glutklamm', lv: [13, 18], packs: 3, trash: ['Glutkultist', 'Feuerhund', 'Flammenrufer'], bosses: ['Taragon der Feuerspeier', 'Hexenmeister Brandhand', 'Glutzorn'],
      loot: [['Brandhands Zauberstab', 'wand', { int: 1, sp: 1 }], ['Glutgeschmiedete Axt', 'axe2h', { str: 1, sta: 1 }], ['Rauchgeschwärzte Weste', 'chest:leather', { agi: 1, sta: 1 }], ['Ring des Flammenrufers', 'ring', { int: 1, spi: 1 }], ['Feuerhundkettenhemd', 'chest:mail', { str: 1, agi: 1 }], ['Funkenschutzgürtel', 'waist:cloth', { int: 1, sta: 1 }]] },
    { id: 'kohle', n: 'Die Kohleschächte', lv: [16, 21], packs: 3, trash: ['Grubenarbeiter', 'Sprengmeister', 'Tunnelkobold'], bosses: ['Vorarbeiter Grimmbart', 'Schmelzmeister Ruß', 'Kapitän Kohlenherz'],
      loot: [['Grimmbarts Spitzhacke', 'axe1h', { str: 1, sta: 1 }], ['Rußgeschwärzte Lederweste', 'chest:leather', { agi: 1, sta: 1 }], ['Kohlenherz-Amulett', 'neck', { int: 1, spi: 1 }], ['Sprengmeisterhandschuhe', 'hands:mail', { agi: 1, int: 1 }], ['Robe des Schmelzers', 'chest:cloth', { int: 1, sp: 1 }], ['Kohlenstahlschild', 'shield', { sta: 1, str: 1 }], ['Entermesser des Kapitäns', 'sword1h', { agi: 1, ap: 1 }]] },
    { id: 'schattenzahn', n: 'Burg Schattenzahn', lv: [19, 25], packs: 3, trash: ['Verfluchter Wächter', 'Schattenwolf', 'Geisterdiener'], bosses: ['Baron Graufang', 'Der Bleiche Alchemist', 'Fürst Schattenzahn'],
      loot: [['Graufangs Kralle', 'dagger', { agi: 1, crit: 0.3 }], ['Umhang des Fürsten', 'back', { agi: 1, sta: 1 }], ['Alchemistenrobe', 'chest:cloth', { int: 1, spi: 1 }], ['Schattenzahn-Schultern', 'shoulder:mail', { str: 1, sta: 1 }], ['Nachtwandlerstiefel', 'feet:leather', { agi: 1, sta: 1 }], ['Stab der Bleichen', 'staff', { int: 1, sp: 1, sta: 1 }]] },
    { id: 'klingen', n: 'Das Klingenverlies', lv: [23, 29], packs: 3, trash: ['Gefangener Schläger', 'Kerkerwächter', 'Aufrührer'], bosses: ['Kerkermeister Brax', 'Der Schlitzer', 'Aufseher Kalgor'],
      loot: [['Schlüsselbund des Kerkermeisters', 'trinket', { sta: 1, ap: 1 }], ['Klinge des Schlitzers', 'sword1h', { agi: 1, sta: 1 }], ['Kalgors Brecher', 'mace2h', { str: 1, crit: 0.3 }], ['Gefängnisbeinkleider', 'legs:plate', { str: 1, sta: 1 }], ['Zellenwärterhose', 'legs:leather', { agi: 1, sta: 1 }], ['Ketten der Aufrührer', 'wrist:cloth', { int: 1, sp: 1 }]] },
    { id: 'dornen', n: 'Dornenkral-Gewölbe', lv: [27, 33], packs: 3, trash: ['Dornenwächter', 'Stachelbestie', 'Wurzelschamane'], bosses: ['Wurzelmutter', 'Dornenkönig Krask', 'Die Ahnenwurzel'],
      loot: [['Krasks Dornenkrone', 'head:mail', { agi: 1, int: 1 }], ['Wurzelstab', 'staff', { int: 1, spi: 1, sp: 1 }], ['Dornenhauer', 'axe1h', { str: 1, agi: 1 }], ['Rindenhaut-Wams', 'chest:leather', { agi: 1, sta: 1 }], ['Siegel der Ahnenwurzel', 'ring', { sta: 1, hit: 0.3 }], ['Dornenbogen', 'bow', { agi: 1 }]] },
    { id: 'kloster', n: 'Kloster der Asche', lv: [31, 40], packs: 3, trash: ['Aschenmönch', 'Fanatiker', 'Inquisitor'], bosses: ['Bruder Varn', 'Hochinquisitorin Ilsa', 'Abt Morgrim', 'Der Aschenprophet'],
      loot: [['Hammer des Abtes', 'mace1h', { str: 1, sta: 1 }], ['Ilsas Inquisitionsrobe', 'chest:cloth', { int: 1, sp: 1, sta: 1 }], ['Mönchskutte', 'chest:leather', { agi: 1, sta: 1 }], ['Prophetenamulett', 'neck', { int: 1, spi: 1 }], ['Brustplatte des Kreuzzugs', 'chest:plate', { str: 1, sta: 1 }], ['Zelotenschild', 'shield', { sta: 1, int: 1 }], ['Klinge der Asche', 'sword2h', { str: 1, crit: 0.3 }]] },
    { id: 'uldarin', n: 'Ruinen von Uldarin', lv: [38, 46], packs: 3, trash: ['Steinkonstrukt', 'Erdwächter', 'Grabräuber'], bosses: ['Steinhüter Agrom', 'Die Verschollene Wächterin', 'Titanenwächter Orrun'],
      loot: [['Orruns Kernstein', 'trinket', { sta: 1, sp: 1 }], ['Steinhüter-Gamaschen', 'legs:mail', { str: 1, sta: 1 }], ['Runenklinge', 'sword1h', { agi: 1, crit: 0.3 }], ['Ruinenkapuze', 'head:cloth', { int: 1, spi: 1 }], ['Wächterbüchse', 'gun', { agi: 1, sta: 1 }], ['Titanenstahl-Helm', 'head:plate', { str: 1, sta: 1 }]] },
    { id: 'tempel', n: 'Versunkener Tempel', lv: [45, 52], packs: 3, trash: ['Schlangenpriester', 'Sumpfdrache-Brut', 'Tempelwächter'], bosses: ['Brutmutter Syssra', 'Hohepriester Zhal', 'Avatar des Schlangengottes'],
      loot: [['Schlangenzahndolch', 'dagger', { agi: 1, hit: 0.3 }], ['Zhals Ritualstab', 'staff', { int: 1, sp: 1 }], ['Schuppenschultern', 'shoulder:mail', { agi: 1, int: 1 }], ['Avatarumhang', 'back', { sta: 1, sp: 1 }], ['Tempelwächter-Beinplatten', 'legs:plate', { str: 1, sta: 1 }], ['Schlangenlederhandschuhe', 'hands:leather', { agi: 1, crit: 0.3 }]] },
    { id: 'schwarzspitze', n: 'Schwarzfelsspitze', lv: [52, 60], packs: 3, trash: ['Schwarzfels-Ork', 'Drachkin', 'Ogerkrieger'], bosses: ['Kriegsherr Gromak', 'Drachenwächterin Ashara', 'General Drakkon', 'Oberanführer Skarg'],
      loot: [['Skargs Kriegsaxt', 'axe2h', { str: 1, sta: 1, crit: 0.3 }], ['Drachenschuppenwams', 'chest:leather', { agi: 1, sta: 1 }], ['Asharas Fokus', 'held', { int: 1, sp: 1 }], ['Drakkons Siegelring', 'ring', { str: 1, hit: 0.3 }], ['Kettenhemd des Generals', 'chest:mail', { agi: 1, int: 1, sta: 1 }], ['Gromaks Panzerhandschuhe', 'hands:plate', { str: 1, sta: 1 }], ['Drachenfeuerrobe', 'chest:cloth', { int: 1, sp: 1 }]] },
    { id: 'frostweh', n: 'Nekropole Frostweh', lv: [56, 60], packs: 3, trash: ['Seuchenwächter', 'Knochenmagier', 'Leichenkoloss'], bosses: ['Der Knochenschnitter', 'Lady Morwen', 'Erzlich Valgorath'],
      loot: [['Sense des Knochenschnitters', 'polearm', { str: 1, agi: 1 }], ['Morwens Schleier', 'head:cloth', { int: 1, sp: 1, spi: 1 }], ['Valgoraths Phylakterium', 'trinket', { sp: 1, int: 1 }], ['Frostwebstiefel', 'feet:leather', { agi: 1, sta: 1 }], ['Nekropolen-Schulterplatten', 'shoulder:plate', { str: 1, sta: 1 }], ['Knochenbogen', 'bow', { agi: 1, crit: 0.3 }]] }
  ];
  G.RAIDS = [
    { id: 'flammenherz', n: 'Flammenherz-Abgrund', raid: 1, pw: { hp: 1.25, dmg: 1.35 }, lv: [60, 60], packs: 2, trash: ['Lavawüter', 'Feuerwächter', 'Magmaspucker'], bosses: ['Magmor', 'Glutfürst Kaz', 'Die Lavaschwestern', 'Feuerwächter Ignar', 'Herold der Flamme', 'Feuerlord Azrok'],
      loot: [['Azroks Flammenhammer', 'mace2h', { str: 1, sta: 1, crit: 0.3 }], ['Robe des Glutfürsten', 'chest:cloth', { int: 1, sp: 1, sta: 1 }], ['Magmaschuppen-Brustplatte', 'chest:plate', { str: 1, sta: 1, hit: 0.3 }], ['Lavaläufer-Wams', 'chest:leather', { agi: 1, sta: 1, crit: 0.3 }], ['Kettenrüstung des Herolds', 'chest:mail', { agi: 1, int: 1, sta: 1 }], ['Auge der Flamme', 'trinket', { sp: 1, crit: 0.3 }], ['Ignars Klingenpaar', 'sword1h', { agi: 1, ap: 1 }], ['Schwesternring', 'ring', { int: 1, sp: 1 }], ['Feuerherz-Umhang', 'back', { str: 1, agi: 1, sta: 1 }], ['Glutstab', 'staff', { int: 1, sp: 1, spi: 1 }]] },
    { id: 'sturmthron', n: 'Thron des Sturmdrachen', raid: 1, pw: { hp: 1.7, dmg: 1.65 }, lv: [60, 60], packs: 2, trash: ['Sturmwyrm', 'Donnerwächter', 'Blitzelementar'], bosses: ['Sturmwächter Kael', 'Die Zwillinge des Donners', 'Drachenbrut-Schwarm', 'Hochmagier Velos', 'Sturmdrache Thalgrim'],
      loot: [['Thalgrims Fang', 'sword2h', { str: 1, crit: 0.3, sta: 1 }], ['Velos’ Sturmfokus', 'held', { int: 1, sp: 1 }], ['Donnerschuppen-Helm', 'head:plate', { str: 1, sta: 1 }], ['Sturmläufer-Kapuze', 'head:leather', { agi: 1, crit: 0.3 }], ['Gewitterkettenhelm', 'head:mail', { agi: 1, int: 1 }], ['Drachenschwingen-Umhang', 'back', { sp: 1, sta: 1 }], ['Sturmbogen', 'bow', { agi: 1, hit: 0.3 }], ['Kaels Donnerring', 'ring', { str: 1, agi: 1 }], ['Herz des Sturms', 'trinket', { ap: 1, crit: 0.3 }], ['Krone des Hochmagiers', 'head:cloth', { int: 1, sp: 1, sta: 1 }]] }
  ];

  // Seltene, benannte Elite-Gegner je Questgebiet
  const RARE_N = {
    goldauen: 'Murk der Gierige', frostgipfel: 'Eiszahn', mondhain: 'Schattenkralle', glutsteppe: 'Sengschwanz', totenmoor: 'Knochenbrecher Mordax', weite: 'Donnerhuf',
    kupfer: 'Rostfell der Rudelführer', daemmer: 'Witwer Grauschleier', klagen: 'Moorhexe Gisla', sturm: 'Schreckensschere', schwarz: 'Glutfaust', smaragd: 'Zahnkönig Rakh',
    wueste: 'Der Sandflüsterer', asche: 'Ascheweber Kol', seuche: 'Pestschwinge', winter: 'Hrimnar der Uralte'
  };
  G.ZONES.forEach(z => (z.rare = RARE_N[z.id]));
  G.RARE_CHANCE = 0.007; // etwa 1 von 150 Kämpfen

  G.ZONE_MAP = {}; G.ZONES.forEach(z => (G.ZONE_MAP[z.id] = z));
  G.DUNGEON_MAP = {}; G.DUNGEONS.concat(G.RAIDS).forEach(d => (G.DUNGEON_MAP[d.id] = d));

  // ---------- Items ----------
  G.SLOTS = ['head', 'neck', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet', 'ring1', 'ring2', 'trinket1', 'trinket2', 'main', 'off', 'ranged'];
  G.SLOT_N = { head: 'Kopf', neck: 'Hals', shoulder: 'Schultern', back: 'Rücken', chest: 'Brust', wrist: 'Handgelenke', hands: 'Hände', waist: 'Taille', legs: 'Beine', feet: 'Füße', ring1: 'Finger', ring2: 'Finger', trinket1: 'Schmuck', trinket2: 'Schmuck', main: 'Waffenhand', off: 'Nebenhand', ranged: 'Distanz', ring: 'Finger', trinket: 'Schmuck', '1h': 'Einhändig', '2h': 'Zweihändig' };
  G.ARMOR_SLOTS = ['head', 'shoulder', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet'];
  G.ARMOR_RANK = { cloth: 0, leather: 1, mail: 2, plate: 3 };
  G.ARMOR_N = { cloth: 'Stoff', leather: 'Leder', mail: 'Schwere Rüstung', plate: 'Platte' };
  G.ARMOR_NAMES = {
    cloth: { head: 'Kapuze', shoulder: 'Schulterpolster', chest: 'Robe', wrist: 'Stoffbänder', hands: 'Handschuhe', waist: 'Schärpe', legs: 'Hose', feet: 'Schuhe' },
    leather: { head: 'Lederkappe', shoulder: 'Schulterstücke', chest: 'Wams', wrist: 'Lederarmschienen', hands: 'Lederhandschuhe', waist: 'Gürtel', legs: 'Lederhose', feet: 'Stiefel' },
    mail: { head: 'Kettenhaube', shoulder: 'Kettenschultern', chest: 'Kettenhemd', wrist: 'Kettenarmschienen', hands: 'Kettenhandschuhe', waist: 'Kettengürtel', legs: 'Kettengamaschen', feet: 'Kettenstiefel' },
    plate: { head: 'Helm', shoulder: 'Schulterplatten', chest: 'Brustplatte', wrist: 'Plattenarmschienen', hands: 'Panzerhandschuhe', waist: 'Plattengurt', legs: 'Beinplatten', feet: 'Plattenstiefel' }
  };
  G.ARMOR_SLOT_W = { chest: 1, legs: 0.9, head: 0.8, shoulder: 0.75, feet: 0.7, hands: 0.6, waist: 0.55, wrist: 0.45 };
  G.ARMOR_TYPE_M = { cloth: 1.6, leather: 3.2, mail: 6.5, plate: 11.5 };
  G.SLOT_BUDGET = { chest: 1, legs: 1, head: 1, '2h': 1.3, shoulder: 0.75, hands: 0.75, feet: 0.75, waist: 0.75, wrist: 0.55, neck: 0.55, back: 0.55, ring: 0.55, '1h': 0.55, trinket: 0.6, off: 0.5, ranged: 0.4 };
  G.JEWEL = { neck: ['Halskette', 'Amulett', 'Anhänger'], ring: ['Ring', 'Siegelring', 'Reif'], trinket: ['Talisman', 'Götze', 'Abzeichen'], back: ['Umhang', 'Mantel', 'Cape'] };

  G.WEAP = {
    sword1h: { n: ['Kurzschwert', 'Langschwert', 'Säbel', 'Klinge'], tn: 'Schwert', hand: 1, spd: [1.8, 2.7] },
    axe1h: { n: ['Handbeil', 'Kriegsbeil', 'Hackbeil'], tn: 'Axt', hand: 1, spd: [2.0, 2.8] },
    mace1h: { n: ['Streitkolben', 'Hammer', 'Morgenstern'], tn: 'Streitkolben', hand: 1, spd: [2.0, 2.8] },
    dagger: { n: ['Dolch', 'Stilett', 'Messer'], tn: 'Dolch', hand: 1, spd: [1.4, 1.9] },
    sword2h: { n: ['Zweihänder', 'Großschwert'], tn: 'Zweihandschwert', hand: 2, spd: [3.0, 3.6] },
    axe2h: { n: ['Großaxt', 'Henkersaxt'], tn: 'Zweihandaxt', hand: 2, spd: [3.2, 3.8] },
    mace2h: { n: ['Kriegshammer', 'Großer Hammer'], tn: 'Zweihandstreitkolben', hand: 2, spd: [3.2, 3.8] },
    polearm: { n: ['Hellebarde', 'Speer', 'Glefe'], tn: 'Stangenwaffe', hand: 2, spd: [3.0, 3.6] },
    staff: { n: ['Stab', 'Kampfstab', 'Wanderstab'], tn: 'Stab', hand: 2, spd: [2.8, 3.4], caster: 1 },
    bow: { n: ['Kurzbogen', 'Langbogen', 'Kompositbogen'], tn: 'Bogen', ranged: 1, spd: [2.4, 3.0] },
    gun: { n: ['Donnerbüchse', 'Flinte', 'Muskete'], tn: 'Schusswaffe', ranged: 1, spd: [2.5, 3.0] },
    wand: { n: ['Zauberstab', 'Rute'], tn: 'Zauberstab', ranged: 1, spd: [1.5, 1.9], caster: 1 },
    shield: { n: ['Schild', 'Turmschild', 'Rundschild'], tn: 'Schild', off: 1 },
    held: { n: ['Foliant', 'Kristallkugel', 'Fokus'], tn: 'In der Nebenhand geführt', off: 1, caster: 1 }
  };

  // Grün-Suffixe
  G.AFFIX = [
    { n: 'des Bären', w: { str: 1, sta: 1 } }, { n: 'des Affen', w: { agi: 1, sta: 1 } }, { n: 'des Tigers', w: { str: 1, agi: 1 } },
    { n: 'des Adlers', w: { int: 1, sta: 1 } }, { n: 'der Eule', w: { int: 1, spi: 1 } }, { n: 'des Falken', w: { agi: 1, int: 1 } },
    { n: 'des Wals', w: { sta: 1, spi: 1 } }, { n: 'des Gorillas', w: { str: 1, int: 1 } }, { n: 'des Wolfes', w: { agi: 1, spi: 1 } },
    { n: 'der Stärke', w: { str: 1 } }, { n: 'der Beweglichkeit', w: { agi: 1 } }, { n: 'der Ausdauer', w: { sta: 1 } },
    { n: 'des Intellekts', w: { int: 1 } }, { n: 'der Willenskraft', w: { spi: 1 } }, { n: 'der Zauberei', w: { sp: 1 } },
    { n: 'der Macht', w: { ap: 1 } }, { n: 'der Verteidigung', w: { armor: 1, sta: 1 } }, { n: 'des Gelehrten', w: { int: 1, sp: 1 } },
    { n: 'des Sturmwinds', w: { agi: 1, haste: 0.3 } }, { n: 'der Raserei', w: { str: 1, haste: 0.3 } }, { n: 'des Funkenflugs', w: { int: 1, sp: 0.6, haste: 0.3 } }
  ];
  G.EPIC_SUFFIX = ['der Morgenröte', 'des Sturms', 'der Wacht', 'des Wächters', 'der Ahnen', 'des Zwielichts', 'der Flammen', 'des Frosts', 'der Tiefe', 'der Sterne'];
  G.STAT_COST = { str: 1, agi: 1, sta: 1, int: 1, spi: 1, ap: 0.5, rap: 0.5, sp: 0.85, crit: 12, hit: 12, haste: 12, armor: 0.1 };
  // Werte in Prozent: werden nicht auf ganze Zahlen gerundet
  G.PCT_ST = { crit: 1, hit: 1, haste: 1 };
  G.STAT_N = { str: 'Stärke', agi: 'Beweglichkeit', sta: 'Ausdauer', int: 'Intelligenz', spi: 'Willenskraft', ap: 'Angriffskraft', rap: 'Distanzangriffskraft', sp: 'Zaubermacht', crit: '% kritische Trefferchance', hit: '% Trefferchance', haste: '% Tempo', armor: 'Rüstung', hp: 'Gesundheit' };
  G.JUNK = ['Zerbrochener Zahn', 'Zerfetztes Fell', 'Verbogener Löffel', 'Rostiges Zahnrad', 'Schleimiger Klumpen', 'Abgebrochene Kralle', 'Verschimmeltes Brot', 'Glänzender Kiesel', 'Alter Knochen', 'Zerrissenes Tuch', 'Matschige Pfote', 'Stumpfe Pfeilspitze'];
  G.BAG_SHOP = [
    { slots: 6, price: 100, n: 'Kleiner Beutel' }, { slots: 8, price: 1500, n: 'Leinentasche' }, { slots: 10, price: 12000, n: 'Wolltasche' },
    { slots: 12, price: 50000, n: 'Seidentasche' }, { slots: 14, price: 180000, n: 'Zaubertuchtasche' }, { slots: 16, price: 600000, n: 'Mondstofftasche' }
  ];

  // ---------- Berufe ----------
  const TIER = ['I', 'II', 'III', 'IV', 'V'];
  G.MATS = {};
  const mats = (pre, names, cat) => names.forEach((n, i) => (G.MATS[pre + (i + 1)] = { n, t: i + 1, cat }));
  mats('ore', ['Kupfererz', 'Zinnerz', 'Eisenerz', 'Mithrilerz', 'Thoriumerz'], 'Erz');
  mats('cloth', ['Leinenstoff', 'Wollstoff', 'Seidenstoff', 'Magiestoff', 'Runenstoff'], 'Stoff');
  mats('herb', ['Wiesenblume', 'Silberkraut', 'Sonnendistel', 'Mondglanz', 'Schattenmoos'], 'Kraut');
  mats('dust', ['Glimmerstaub', 'Funkelstaub', 'Leuchtstaub', 'Sternenstaub', 'Ewigstaub'], 'Verzauberung');
  mats('ess', ['Schwache Essenz', 'Geringe Essenz', 'Mächtige Essenz', 'Große Essenz', 'Ewige Essenz'], 'Verzauberung');
  mats('shard', ['Kleiner Glimmersplitter', 'Großer Glimmersplitter', 'Kleiner Leuchtsplitter', 'Großer Leuchtsplitter', 'Strahlender Splitter'], 'Verzauberung');
  mats('hp', ['Schwacher Heiltrank', 'Geringer Heiltrank', 'Heiltrank', 'Großer Heiltrank', 'Erstklassiger Heiltrank'], 'Trank');
  mats('mp', ['Schwacher Manatrank', 'Geringer Manatrank', 'Manatrank', 'Großer Manatrank', 'Erstklassiger Manatrank'], 'Trank');
  mats('fish', ['Glanzbarsch', 'Schlammkarpfen', 'Silberlachs', 'Stachelflosser', 'Tiefseeaal'], 'Fisch');
  mats('meat', ['Zähes Fleisch', 'Wildbret', 'Saftiges Fleisch', 'Raptorfleisch', 'Drachenfleisch'], 'Fleisch');
  mats('fsta', ['Gebratener Glanzbarsch', 'Geräucherter Karpfen', 'Gegrillter Silberlachs', 'Stachelflosser-Filet', 'Tiefseeaal-Ragout'], 'Essen');
  mats('fpow', ['Würziger Spieß', 'Wildbret-Eintopf', 'Saftiger Braten', 'Raptorsteak', 'Drachenbraten'], 'Essen');
  mats('ffeast', ['Bauernschmaus', 'Jägerplatte', 'Fürstliches Mahl', 'Heldenfestmahl', 'Ahnenbankett'], 'Essen');
  // Essen: Buff für 30 Min., stapelt mit Elixieren
  G.FOOD = [
    { pre: 'ffeast', st: t => ({ sta: 6 * t, ap: 15 * t, sp: 9 * t }) },
    { pre: 'fpow', st: t => ({ ap: 18 * t, sp: 10 * t }) },
    { pre: 'fsta', st: t => ({ sta: 8 * t, spi: 5 * t }) }
  ];
  TIER.forEach((r, i) => {
    G.MATS['elx' + (i + 1)] = { n: 'Elixier der Macht ' + r, t: i + 1, cat: 'Elixier' };
    G.MATS['tough' + (i + 1)] = { n: 'Elixier der Zähigkeit ' + r, t: i + 1, cat: 'Elixier' };
    G.MATS['stone' + (i + 1)] = { n: 'Wetzstein ' + r, t: i + 1, cat: 'Wetzstein' };
    G.MATS['oil' + (i + 1)] = { n: 'Zauberöl ' + r, t: i + 1, cat: 'Wetzstein' };
  });

  G.PROFS = {
    mining: { n: 'Bergbau', i: '⛏️', gather: 'ore', d: 'Sammelt Erz beim Erkunden.' },
    herb: { n: 'Kräuterkunde', i: '🌿', gather: 'herb', d: 'Sammelt Kräuter beim Erkunden.' },
    smith: { n: 'Schmiedekunst', i: '⚒️', d: 'Stellt aus Erz Waffen, Rüstungen und Wetzsteine her. Wertet mit Erz auf (+4 % statt +3 % je Stufe, weniger Gold, Chance auf ein Meisterwerk), schmiedet günstiger um, bohrt Sockel und flickt die eigene Rüstung zum halben Preis. Hilft auch deinen anderen Helden.' },
    alch: { n: 'Alchemie', i: '⚗️', d: 'Braut aus Kräutern Tränke und Elixiere, die automatisch genutzt werden.' },
    ench: { n: 'Verzauberkunst', i: '✨', d: 'Entzaubert Gegenstände, verzaubert mit Materialien in voller Stärke (gekauft nur 70 %), auch für deine anderen Helden, und stellt Zauberöl für Zauberer her.' },
    tailor: { n: 'Schneiderei', i: '🧵', d: 'Näht aus Stoff Taschen, Stoffrüstung, Zauberfaden und Rüstungsbesatz in voller Stärke (gekauft nur 70 %). Stoff erbeutet jeder Held.' },
    // Nebenberufe: zählen nicht zum Limit von 2
    fish: { n: 'Angeln', i: '🎣', sec: 1, gather: 'fish', d: 'Nebenberuf: Angelt beim Reisen und Rasten nebenbei Fische.' },
    cook: { n: 'Kochkunst', i: '🍳', sec: 1, d: 'Nebenberuf: Kocht aus Fisch und Fleisch Essen, das automatisch gegessen wird und 30 Min. stärkt. Fleisch erbeutet jeder Held von Tieren.' }
  };
  G.isSecProf = p => !!(G.PROFS[p] && G.PROFS[p].sec);

  // Rezepte (pro Stufe generiert)
  G.RECIPES = [];
  for (let t = 1; t <= 5; t++) {
    const req = (t - 1) * 60 + 1, r = TIER[t - 1];
    G.RECIPES.push(
      { id: 'sm_helm' + t, p: 'smith', t, req, n: `Geschmiedeter Helm ${r}`, mats: { ['ore' + t]: 6 }, make: { cat: 'head', armor: 1 } },
      { id: 'sm_chest' + t, p: 'smith', t, req: req + 15, n: `Geschmiedeter Harnisch ${r}`, mats: { ['ore' + t]: 10 }, make: { cat: 'chest', armor: 1 } },
      { id: 'sm_weap' + t, p: 'smith', t, req: req + 30, n: `Geschmiedete Waffe ${r}`, mats: { ['ore' + t]: 12 }, make: { cat: 'weapon' } },
      { id: 'sm_stone' + t, p: 'smith', t, req, n: `Wetzstein ${r}`, mats: { ['ore' + t]: 2 }, mat: 'stone' + t, qty: 2 },
      { id: 'al_hp' + t, p: 'alch', t, req, n: G.MATS['hp' + t].n, mats: { ['herb' + t]: 2 }, mat: 'hp' + t, qty: 2 },
      { id: 'al_mp' + t, p: 'alch', t, req: req + 10, n: G.MATS['mp' + t].n, mats: { ['herb' + t]: 2 }, mat: 'mp' + t, qty: 2 },
      { id: 'al_elx' + t, p: 'alch', t, req: req + 25, n: G.MATS['elx' + t].n, mats: { ['herb' + t]: 4 }, mat: 'elx' + t, qty: 1 },
      { id: 'al_tough' + t, p: 'alch', t, req: req + 35, n: G.MATS['tough' + t].n, mats: { ['herb' + t]: 4 }, mat: 'tough' + t, qty: 1 },
      { id: 'en_weap' + t, p: 'ench', t, req: req + 20, n: `Waffe – Macht ${r}`, slot: 'main', mats: Object.assign({ ['dust' + t]: 4, ['ess' + t]: 1 }, t >= 4 ? { ['shard' + t]: 1 } : {}), st: 'power', v: t },
      ...(t >= 2 ? [{ id: 'en_fire' + t, p: 'ench', t, req: req + 45, n: `Waffe – Feuerstoß ${r}`, slot: 'main', mats: { ['dust' + t]: 6, ['ess' + t]: 2 }, st: 'proc', proc: 'fire', v: t }] : []),
      ...(t >= 3 ? [{ id: 'en_leech' + t, p: 'ench', t, req: req + 50, n: `Waffe – Lebensentzug ${r}`, slot: 'main', mats: { ['dust' + t]: 6, ['ess' + t]: 2, ['shard' + t]: 1 }, st: 'proc', proc: 'leech', v: t }] : []),
      { id: 'en_oil' + t, p: 'ench', t, req: req + 5, n: `Zauberöl ${r}`, mats: { ['dust' + t]: 2 }, mat: 'oil' + t, qty: 2 },
      { id: 'en_chest' + t, p: 'ench', t, req, n: `Brust – Werte ${r}`, slot: 'chest', mats: { ['dust' + t]: 3 }, st: 'stats', v: t },
      { id: 'en_back' + t, p: 'ench', t, req, n: `Umhang – Schutz ${r}`, slot: 'back', mats: { ['dust' + t]: 2 }, st: 'armor', v: t },
      { id: 'en_feet' + t, p: 'ench', t, req: req + 10, n: `Stiefel – Ausdauer ${r}`, slot: 'feet', mats: { ['dust' + t]: 3, ['ess' + t]: 1 }, st: 'sta', v: t },
      { id: 'en_wrist' + t, p: 'ench', t, req: req + 30, n: `Armschiene – Hauptattribut ${r}`, slot: 'wrist', mats: { ['dust' + t]: 4, ['ess' + t]: 1 }, st: 'main', v: t },
      { id: 'en_hands' + t, p: 'ench', t, req: req + 40, n: `Handschuhe – Eile ${r}`, slot: 'hands', mats: { ['dust' + t]: 4, ['ess' + t]: 1 }, st: 'haste', v: t },
      { id: 'ta_bag' + t, p: 'tailor', t, req, n: `${G.MATS['cloth' + t].n.replace('stoff', '')}tasche (${6 + 2 * t} Plätze)`, mats: { ['cloth' + t]: 4 + 2 * t }, bag: 6 + 2 * t },
      { id: 'ta_head' + t, p: 'tailor', t, req: req + 10, n: `Genähte Kapuze ${r}`, mats: { ['cloth' + t]: 6 }, make: { cat: 'head', t: 'cloth' } },
      { id: 'ta_legs' + t, p: 'tailor', t, req: req + 20, n: `Genähte Hose ${r}`, mats: { ['cloth' + t]: 8 }, make: { cat: 'legs', t: 'cloth' } },
      { id: 'ta_chest' + t, p: 'tailor', t, req: req + 30, n: `Genähte Robe ${r}`, mats: { ['cloth' + t]: 10 }, make: { cat: 'chest', t: 'cloth' } },
      { id: 'ta_thread' + t, p: 'tailor', t, req: req + 40, n: `Beine – Zauberfaden ${r}`, slot: 'legs', mats: Object.assign({ ['cloth' + t]: 6 }, t >= 3 ? { ['dust' + t]: 2 } : {}), st: 'thread', v: t },
      { id: 'co_fish' + t, p: 'cook', t, req, n: G.MATS['fsta' + t].n, mats: { ['fish' + t]: 2 }, mat: 'fsta' + t, qty: 2 },
      { id: 'co_meat' + t, p: 'cook', t, req: req + 15, n: G.MATS['fpow' + t].n, mats: { ['meat' + t]: 2 }, mat: 'fpow' + t, qty: 2 },
      { id: 'co_feast' + t, p: 'cook', t, req: req + 35, n: G.MATS['ffeast' + t].n, mats: { ['fish' + t]: 2, ['meat' + t]: 2 }, mat: 'ffeast' + t, qty: 2 }
    );
  }
  G.RECIPE_MAP = {}; G.RECIPES.forEach(r => (G.RECIPE_MAP[r.id] = r));

  // ---------- Prestige-Baum (accountweit) ----------
  G.PTREE = [
    { id: 'xp', n: 'Weisheit der Ahnen', max: 10, cost: 1, up: 1, fx: { xpPct: 10 } },
    { id: 'gold', n: 'Glückspfennig', max: 10, cost: 1, fx: { goldPct: 5 } },
    { id: 'rest', n: 'Kurze Rast', max: 5, cost: 1, fx: { restPct: 20 } },
    { id: 'gather', n: 'Fleißige Hände', max: 5, cost: 1, fx: { gatherPct: 20 } },
    { id: 'drop', n: 'Schatzsucher', max: 10, cost: 2, fx: { dropPct: 3 } },
    { id: 'power', n: 'Erbe der Helden', max: 20, cost: 2, fx: { dmgPct: 1.5 } },
    { id: 'vigor', n: 'Unbeugsam', max: 20, cost: 2, fx: { hpPct: 1.5 } },
    { id: 'offline', n: 'Traumwandler', max: 6, cost: 2, fx: { restMax: 20 } },
    { id: 'stats', n: 'Stärke der Ahnen', max: 20, cost: 3, fx: { allPct: 1 } },
    { id: 'bags', n: 'Tiefe Taschen', max: 4, cost: 3, fx: { bagSlots: 4 } },
    { id: 'start', n: 'Schneller Neubeginn', max: 5, cost: 3, fx: { startLvl: 2 } },
    // Späte Knoten: erst ab einer Summe gesammelter Prestigepunkte (need) und einer Ruhm-Stufe (fame) freigeschaltet
    { id: 'craft', n: 'Meisterhände', max: 5, cost: 4, need: 40, fame: 3, fx: { profPct: 20 } },
    { id: 'ride', n: 'Schnelle Hufe', max: 3, cost: 5, need: 50, fame: 5, fx: { travelPct: 10 } },
    { id: 'tower', n: 'Turmkletterer', max: 5, cost: 5, need: 60, fame: 8, fx: { towerStart: 5 } },
    { id: 'heir2', n: 'Reiches Erbe', max: 5, cost: 5, need: 80, fame: 10, fx: { heirXp: 5 } },
    { id: 'offline2', n: 'Tiefer Schlaf', max: 4, cost: 6, need: 100, fame: 14, fx: { restFill: 15 } },
    { id: 'bags2', n: 'Bodenlose Taschen', max: 4, cost: 8, need: 120, fame: 18, fx: { bagSlots: 4 } },
    { id: 'power2', n: 'Zorn der Ahnen', max: 10, cost: 10, need: 160, fame: 22, fx: { dmgPct: 1, hpPct: 1 } }
  ];
  G.PTREE_MAP = {}; G.PTREE.forEach(p => (G.PTREE_MAP[p.id] = p));
})(window.G);
