// Talentbäume. Jeder Baum ist eine Liste von Reihen, jede Reihe hat bis zu vier Spalten (0 = leer).
// Talent: [Name, Max-Rang, Wirkung pro Rang, Zusatz]. Zusatz: 1 = baut auf dem Talent direkt darüber auf (muss voll sein),
// 'x' = entweder-oder: von allen x-Talenten einer Reihe lässt sich nur eines wählen.
// Reihe r benötigt 5*r Punkte im selben Baum. Reihe 5 (20 Punkte) bringt die neue Fähigkeit, die letzte Reihe genau ein Endtalent.
// Regel: Innerhalb einer Klasse teilen sich die drei Bäume keine besonderen Effekte (G.MECH_FX). Beim Ändern TAL_VERSION erhöhen.
(function (G) {
  G.TAL_VERSION = 4;
  const T = {
    warrior: [
      [ // Waffen: Zweihänder, lange Vorbereitung, ein vernichtender Schlag
        [['Klingenkunde', 5, { critAdd: 0.8 }], ['Tiefe Wunden', 3, { ignitePct: 5, ab_rend: 20 }], 0, ['Zweihandmeister', 5, { twoHPct: 1.6 }]],
        [0, ['Nicht zu stillen', 3, { woundPct: 1.5 }, 1], ['Durchbohren', 3, { critDmg: 7 }], ['Schwerer Schwung', 3, { twoHPct: 3.4 }, 1]],
        [['Geduldiger Hieb', 3, { critBuild: 1 }], 0, ['Rüstungsbrecher', 3, { armorPen: 7 }], ['Narbengewebe', 3, { hpPct: 2.5 }]],
        [0, ['Erster Streich', 1, { freshPct: 22 }, 'x'], ['Kurzer Prozess', 1, { execPct: 18 }, 'x'], 0],
        [['Offene Wunden', 3, { ignitePct: 10 }], ['Tödlicher Stoß', 1, { grant: 'ms' }], 0, ['Kriegshandwerk', 5, { strPct: 1.4 }]],
        [0, ['Vernichtender Stoß', 3, { ab_ms: 10 }, 1], ['Scharfrichter', 3, { ab_exec: 10 }], 0],
        [['Hünentöter', 3, { bossPct: 5 }], 0, ['Wucht', 5, { critDmg: 4 }], ['Alter Haudegen', 3, { staPct: 4 }]],
        [0, ['Mit aller Kraft', 1, { twoHPct: 16, hastePct: -6 }, 'x'], ['Ruhige Klinge', 1, { critBuild: 6, hpPct: 5 }, 'x'], 0],
        [['Aderschnitt', 3, { woundPct: 2.5 }], 0, ['Waffenmeister', 5, { twoHPct: 1.6 }], 0],
        [0, ['Kriegsherr', 1, { execAt: 10, dmgPct: 6 }], 0, 0]
      ],
      [ // Furor: zwei Waffen, Tempo, gefährlich nah am Abgrund
        [['Beidhändigkeit', 5, { dualPct: 1 }], 0, ['Entfesselte Wut', 5, { hastePct: 0.8 }], ['Blutgier', 3, { killHealPct: 3, apPct: 1.5 }]],
        [['Schwere Nebenhand', 3, { ohPct: 6 }, 1], ['Grausamkeit', 5, { critAdd: 1 }], 0, 0],
        [0, ['Heißes Blut', 3, { critResPct: 1.5, critDmg: 5 }, 1], ['Nicht zu bremsen', 3, { hastePct: 1.2 }], ['Zähes Leder', 3, { hpPct: 2 }]],
        [['Zornesglut', 3, { ab_hs: 5, ab_bt: 5 }], ['Schlachtenrausch', 3, { rampPct: 0.8 }], 0, ['Rundumschlag', 3, { splashPct: 6 }]],
        [0, ['Blutdurst', 1, { grant: 'bt' }], ['Roter Nebel', 3, { critHastePct: 3 }], 0],
        [['Am Abgrund', 1, { lowHpDmgPct: 45, dmgTakenPct: 5 }, 'x'], 0, ['Nicht kleinzukriegen', 1, { leechPct: 3, hpPct: 4 }, 'x'], ['Verbesserter Wirbelwind', 3, { ab_ww: 20 }]],
        [0, ['Unstillbarer Durst', 3, { ab_bt: 10 }], ['Klingen im Takt', 5, { dualPct: 1.2 }], 0],
        [['Kriegsmaschine', 5, { apPct: 2 }], 0, ['Endlose Raserei', 3, { rampPct: 1.2 }], ['Blut für Blut', 2, { killHealPct: 5, physPct: 1.5 }]],
        [0, ['Wutschrei', 3, { critHastePct: 3 }], ['Blindwütig', 3, { hastePct: 2 }], 0],
        [0, 0, ['Berserkerkönig', 1, { ohAbility: 1, hastePct: 6 }], 0]
      ],
      [ // Schutz: Schild und Rüstung werden zur Waffe
        [0, ['Schildspezialisierung', 5, { armorPct: 3 }], ['Schildhand', 5, { shieldHPct: 3 }], 0],
        [['Eiserner Wille', 5, { hpPct: 2 }], ['Schildreflex', 3, { guardCh: 4 }, 1], ['Wuchtige Donnerknalle', 3, { ab_tclap: 15, packPct: 4 }], 0],
        [0, ['Vergeltung', 3, { thornsPct: 18 }], ['Geübte Deckung', 3, { shieldHPct: 4 }], ['Magiebrecher', 3, { magicDrPct: 6 }]],
        [['Kampfbereit', 3, { openShieldPct: 5 }], 0, ['Panzerbrecher', 3, { armorAp: 1 }], 0],
        [['Bollwerk', 1, { bossDrPct: 12 }, 'x'], ['Dornenpanzer', 1, { thornsPct: 60 }, 'x'], ['Schildschlag', 1, { grant: 'slam' }], 0],
        [0, ['Letztes Gefecht', 3, { lowHpDrPct: 14 }], ['Schildstoß', 3, { ab_slam: 18 }, 1], ['Wachsamkeit', 3, { staPct: 4 }]],
        [['Gegenschlag', 3, { counterCh: 5 }], 0, ['Stahl auf Stahl', 5, { armorAp: 1 }], 0],
        [0, ['Durchatmen', 2, { secondWind: 12 }], ['Eisenhaut', 3, { dmgTakenPct: -3 }], ['Rache des Wächters', 5, { shieldHPct: 3 }]],
        [['Unbezwingbar', 2, { cheatPct: 20 }], ['Lebende Festung', 3, { hpPct: 3, armorPct: 4 }], 0, ['Geübter Konter', 3, { counterCh: 6 }]],
        [0, 0, ['Der letzte Verteidiger', 1, { armorAp: 5, counterCh: 12, dmgTakenPct: -6 }], 0]
      ]
    ],
    paladin: [
      [ // Heilig: Heilung wird zu Licht, das den Gegner verbrennt
        [['Göttliche Weisheit', 5, { intPct: 3 }], 0, ['Lichtgeschmiedet', 5, { holyPct: 4 }], 0],
        [['Andacht', 3, { spiSp: 15 }, 1], ['Heilendes Licht', 3, { healPct: 8 }], 0, ['Erleuchtung', 5, { echoCh: 2 }]],
        [0, ['Heiliger Funke', 3, { critHealPct: 8 }], ['Verbessertes Richturteil', 3, { ab_judge: 12 }], 0],
        [['Strahlendes Licht', 5, { spellCritAdd: 2 }], 0, ['Läuterndes Licht', 3, { healDmgPct: 25 }], ['Reines Herz', 3, { staPct: 4 }]],
        [0, ['Heiliger Schock', 1, { grant: 'hshock' }], 0, ['Göttliche Eingebung', 3, { clearCh: 5, clearDmgPct: 12 }]],
        [0, ['Lichtstoß', 3, { ab_hshock: 25, cdrPct: 5 }, 1], ['Flammendes Licht', 3, { echoCh: 5 }], 0],
        [['Überfließende Gnade', 1, { overShieldPct: 60 }, 'x'], ['Brennende Gnade', 1, { healDmgPct: 60 }, 'x'], 0, ['Heilige Macht', 5, { holyPct: 5 }]],
        [0, ['Strahlende Zuversicht', 3, { highHpDmgPct: 5 }], ['Geduld des Gerechten', 3, { cdrPct: 6 }], 0],
        [['Gleißen', 3, { critDmg: 10 }], 0, ['Ewiges Licht', 5, { holyPct: 5 }], 0],
        [0, ['Stimme des Lichts', 1, { healDmgPct: 100, holyPct: 14 }], 0, 0]
      ],
      [ // Schutz: Gesundheit wird zu heiliger Macht, jeder Angriff straft den Angreifer
        [['Zähigkeit', 5, { armorPct: 3 }], ['Glaubensfest', 5, { staPct: 2 }], 0, 0],
        [0, ['Kraft aus Hingabe', 3, { hpSp: 1 }, 1], ['Vergeltende Aura', 3, { thornsPct: 25, holyPct: 8 }], 0],
        [['Lichtschild', 3, { guardCh: 4 }], 0, ['Weihe der Macht', 3, { ab_cons: 18 }], ['Bannkreis', 3, { magicDrPct: 6 }]],
        [0, ['Geweihte Wehr', 5, { shieldHPct: 5 }], 0, ['Heiliger Schutz', 3, { openShieldPct: 5 }]],
        [['Brennende Aura', 1, { thornsPct: 90 }, 'x'], 0, ['Eiserner Eid', 1, { dmgTakenPct: -8 }, 'x'], ['Heiliger Schild', 1, { grant: 'shield' }]],
        [0, ['Glühender Boden', 3, { ab_cons: 20, packPct: 5 }], ['Drachenschild', 3, { bossDrPct: 5 }], 0],
        [['Heilige Ruhe', 3, { hpRegPct: 0.6 }], ['Gesegnetes Leben', 5, { hpPct: 3 }], 0, ['Geweihter Schild', 3, { guardCh: 5 }, 0]],
        [0, ['Macht des Ordens', 3, { hpSp: 1.5 }, 1], ['Schwert und Schild', 5, { shieldHPct: 4 }], 0],
        [['Vom Licht bewahrt', 2, { cheatPct: 20 }], 0, ['Wachsamer Geist', 3, { dmgTakenPct: -3, holyPct: 4 }], 0],
        [0, ['Hüter des Glaubens', 1, { secondWind: 35, hpSp: 4, shieldHPct: 8 }], 0, 0]
      ],
      [ // Vergeltung: jeder fünfte Treffer ist das Urteil
        [0, ['Kraft des Glaubens', 5, { strPct: 2 }], 0, ['Verbessertes Siegel', 5, { ab_seal: 10, holyPct: 1 }]],
        [['Hingabe', 3, { hpPct: 3 }], ['Zweihandspezialisierung', 3, { twoHPct: 2.2 }, 1], ['Weiter Hieb', 3, { splashPct: 6 }], 0],
        [0, ['Fünfter Schlag', 3, { fifthPct: 12 }], 0, ['Gerechtes Urteil', 3, { ab_judge: 14 }]],
        [['Siegreicher Schritt', 3, { killHastePct: 5 }], 0, ['Geschärfter Stahl', 5, { critAdd: 1 }], 0],
        [0, ['Kreuzfahrerstoß', 1, { grant: 'crus' }], ['Siegel des Befehls', 3, { extraAtkCh: 3 }], 0],
        [['Richter', 1, { bossPct: 16 }, 'x'], ['Henker', 1, { execPct: 24 }, 'x'], ['Eiferer', 5, { hastePct: 2 }], 0],
        [0, ['Wucht des Kreuzzugs', 3, { ab_crus: 15 }], 0, ['Rausch des Gerechten', 3, { critHastePct: 4 }]],
        [['Unbeirrt', 2, { hpPct: 4 }], ['Klinge der Vergeltung', 5, { twoHPct: 1.8 }], ['Zorn des Himmels', 3, { fifthPct: 20 }], 0],
        [0, ['Letztes Urteil', 3, { ab_how: 25, execPct: 5 }], 0, ['Heiliger Eifer', 3, { physPct: 2.5 }]],
        [0, 0, ['Streiter des Himmels', 1, { fifthPct: 80, extraAtkCh: 7 }], 0]
      ]
    ],
    hunter: [
      [ // Tierherrschaft: das Rudel kämpft, du führst
        [['Wildes Herz', 5, { petPct: 6 }], 0, ['Band der Wildnis', 5, { hpPct: 1.5 }], 0],
        [['Wildes Gebiss', 3, { petPct: 9 }, 1], ['Flinke Pfoten', 3, { petHastePct: 8 }], 0, ['Verbesserter Aspekt', 3, { apPct: 2.5 }]],
        [0, ['Schutz des Rudels', 3, { petShare: 8 }], ['Beute teilen', 3, { killHealPct: 3 }], 0],
        [['Anführer', 1, { petPct: 30 }, 'x'], ['Einzelgänger', 1, { physPct: 9 }, 'x'], 0, ['Rudeljagd', 3, { rampPct: 0.8 }]],
        [0, ['Zorn des Wildtiers', 1, { grant: 'bw' }], ['Tierdisziplin', 5, { petPct: 8 }], 0],
        [['Blutleine', 3, { leechPct: 1, petPct: 3 }], 0, ['Wilde Hetze', 3, { petHastePct: 9 }, 1], 0],
        [0, ['Ungestüme Bestie', 3, { petPct: 12 }], 0, ['In die Enge getrieben', 3, { lowHpDmgPct: 10 }]],
        [['Dickes Fell', 3, { petShare: 8, hpPct: 2 }], ['Eingespieltes Team', 5, { petPct: 9, physPct: 1 }], 0, 0],
        [0, ['Gemeinsame Jagd', 3, { rampPct: 1.2 }], ['Herr der Wildnis', 3, { petPct: 14 }], 0],
        [0, ['Leitwolf', 1, { petTwin: 60, hpPct: 5 }], 0, 0]
      ],
      [ // Treffsicherheit: alles entscheidet sich in den ersten Sekunden
        [0, ['Verbesserter Schuss', 5, { critAdd: 1 }], ['Ruhige Hand', 5, { apPct: 1.5 }], 0],
        [0, ['Tödliche Schüsse', 3, { critDmg: 8 }, 1], ['Präzision', 3, { hitAdd: 1, physPct: 0.8 }], ['Splitterpfeile', 3, { splashPct: 6 }]],
        [['Aus der Deckung', 3, { freshPct: 6 }], 0, ['Verbesserter Arkaner Schuss', 3, { ab_arcane: 18 }], 0],
        [0, ['Durchschlag', 3, { armorPen: 8 }], 0, ['Schneller Nachschub', 3, { critResPct: 2, apPct: 2 }]],
        [['Geduldiger Jäger', 1, { openCrit: 2 }, 'x'], ['Schneller Schütze', 1, { hastePct: 8 }, 'x'], ['Gezielter Schuss', 1, { grant: 'aimed' }], 0],
        [0, ['Sperrfeuer', 3, { ab_multi: 20 }], ['Langer Atem', 3, { ab_aimed: 14 }, 1], 0],
        [['Schnelle Schüsse', 3, { extraAtkCh: 2.5 }], 0, ['Volltreffer', 3, { cdResetCh: 12 }], ['Sichere Entfernung', 3, { dmgTakenPct: -3 }]],
        [0, ['Ins Schwarze', 5, { critDmg: 5 }], ['Fernkampfspezialisierung', 5, { physPct: 1.4 }], 0],
        [['Doppelschuss', 3, { extraAtkCh: 3 }], 0, ['Scharfschütze', 3, { apPct: 4 }], 0],
        [0, 0, ['Legendärer Schütze', 1, { openCrit: 3, critDmg: 25, critAdd: 5 }], 0]
      ],
      [ // Überleben: Fallen, Gift und Geduld
        [['Zähe Natur', 5, { staPct: 2.5, apPct: 1 }], ['Giftige Spitzen', 5, { venomPct: 2 }], 0, 0],
        [['Wildnisüberleben', 5, { dodgeAdd: 1, agiPct: 1.2 }], ['Schlangengift', 3, { ab_sting: 15, dotPct: 4 }, 1], 0, ['Fallensteller', 2, { openStun: 1 }]],
        [0, ['Schwachstelle', 3, { woundPct: 2.5 }], 0, ['Gefangene Beute', 3, { stunPct: 10, critDmg: 5 }]],
        [['Gegenangriff', 3, { counterCh: 6 }], 0, ['Wildes Geschick', 5, { agiPct: 2 }], 0],
        [0, ['Wildtierstich', 1, { grant: 'wbite' }], ['Monstertöter', 3, { bossPct: 4 }], 0],
        [['Wendig', 1, { dodgeDmgPct: 18, dodgeAdd: 3 }, 'x'], ['Unverwüstlich', 1, { hpPct: 12 }, 'x'], 0, ['Kräuterkunde', 3, { magicDrPct: 6, hpPct: 2.5 }]],
        [0, ['Giftzahn', 3, { ab_wbite: 16 }], ['Fallenmeister', 5, { dotPct: 7 }], 0],
        [['Abwehrinstinkt', 3, { dmgTakenPct: -4 }], 0, ['Tödliches Gift', 5, { venomPct: 3 }], 0],
        [['Dem Tod entwischt', 2, { cheatPct: 20 }], ['Raubtier', 3, { dmgPct: 1.8 }], ['Offene Bisse', 3, { woundPct: 3 }], 0],
        [0, ['Letzter der Wildnis', 1, { venomPct: 14, openStun: 2, dmgTakenPct: -5 }], 0, 0]
      ]
    ],
    rogue: [
      [ // Meucheln: Gift und vernichtende Abschlüsse
        [0, ['Giftige Klingen', 5, { venomPct: 2 }], 0, ['Verbessertes Ausweiden', 3, { ab_evis: 8 }]],
        [['Zäher Hund', 5, { hpPct: 1.5 }], ['Zehrendes Gift', 3, { leechPct: 0.7 }, 1], ['Bösartigkeit', 5, { critAdd: 0.8 }], 0],
        [0, ['Überfall', 3, { freshPct: 6 }], ['Heimtücke', 3, { critDmg: 7 }, 1], 0],
        [['Auftakt', 2, { comboStart: 1 }], 0, 0, ['Mordlust', 3, { killResPct: 12 }]],
        [['Fechtgift', 1, { venomPct: 9 }, 'x'], ['Ein Stich genügt', 1, { ab_evis: 25 }, 'x'], ['Kaltblütigkeit', 1, { grant: 'cb' }], 0],
        [0, ['Giftexperte', 5, { venomPct: 2.6 }], ['Eiskalt', 3, { critDmg: 9 }, 1], 0],
        [['Rüstungszersetzer', 3, { armorPen: 7 }], 0, ['Kaltblütiger Mörder', 3, { execPct: 8 }], 0],
        [0, ['Skrupellos', 5, { physPct: 2 }], ['Vollstrecker', 3, { ab_evis: 12 }], ['Giftiger Kuss', 2, { leechPct: 1.2 }]],
        [['Tödliche Dosis', 3, { venomPct: 4 }], 0, ['Lebenswichtige Punkte', 3, { critAdd: 2 }], 0],
        [0, 0, ['Meuchelmeister', 1, { comboStart: 3, venomPct: 16, ab_evis: 30 }], 0]
      ],
      [ // Kampf: Schlag auf Schlag, jede Klinge zieht die nächste nach
        [['Verbesserter Finsterer Stoß', 3, { ab_ss: 9 }], 0, ['Klingenpaar', 5, { dualPct: 1.4 }], 0],
        [['Straßenkämpfer', 5, { apPct: 1.5 }], 0, ['Flinke Nebenhand', 3, { ohPct: 12 }, 1], ['Präzision', 3, { hitAdd: 1.5, critAdd: 1 }]],
        [0, ['Riposte', 3, { counterCh: 7 }], ['Klingentanz', 3, { splashPct: 7 }], 0],
        [['Waffenexperte', 5, { hastePct: 1.4 }], 0, 0, ['Schwertspezialisierung', 3, { extraAtkCh: 2 }]],
        [0, ['Klingenwirbel', 1, { grant: 'flurry' }], ['Brutale Hiebe', 3, { ab_ss: 10, ab_fan: 10 }], 0],
        [['Wirbelnder Stahl', 1, { splashPct: 25 }, 'x'], ['Zweikämpfer', 1, { rampPct: 2 }, 'x'], 0, ['Klingenrausch', 3, { extraAtkCh: 2.5 }]],
        [0, ['Adrenalin', 3, { critResPct: 2.5 }], ['Kampffieber', 3, { critHastePct: 4 }], 0],
        [['Harte Schule', 3, { hpPct: 3.5 }], 0, ['Klingenmeister', 5, { dualPct: 2.2 }], 0],
        [0, ['Im Takt der Klingen', 3, { rampPct: 1.1 }], 0, ['Tausend Schnitte', 3, { extraAtkCh: 3 }]],
        [0, 0, ['Fechtmeister', 1, { extraChain: 1, extraAtkCh: 8, hastePct: 3 }], 0]
      ],
      [ // Täuschung: ausweichen, betäuben, aus dem Schatten zurückschlagen
        [['Schattenhaft', 5, { dodgeAdd: 1.2 }], 0, 0, ['Schmutzige Tricks', 5, { costPct: 2 }]],
        [['Aus dem Nichts', 3, { dodgeDmgPct: 5 }, 1], ['Hinterhalt', 2, { openStun: 1 }], ['Tiefe Schnitte', 3, { ab_rupt: 10, dotPct: 4 }], 0],
        [0, ['Wehrlose Opfer', 3, { stunPct: 10, critDmg: 5 }], 0, ['Leichtfüßig', 5, { agiPct: 1.6 }]],
        [['Flüchtiger Schatten', 3, { dodgeHealPct: 1.5 }], 0, ['Ausblutung', 3, { ignitePct: 12 }], 0],
        [0, ['Geisterhaft', 1, { dodgeAdd: 8 }, 'x'], ['Trickreich', 1, { comboKeepCh: 18 }, 'x'], ['Blutsturz', 1, { grant: 'hemo' }]],
        [['Nebelschleier', 3, { guardCh: 4 }], 0, ['Salz in der Wunde', 5, { woundPct: 1.8 }], ['Reißender Schnitt', 3, { ab_hemo: 14 }, 1]],
        [0, ['Nachtjäger', 3, { killHastePct: 6 }], ['Hinterhältig', 3, { highHpDmgPct: 4 }], 0],
        [['Spiel mit der Gefahr', 3, { dodgeDmgPct: 7 }], 0, 0, ['Unsichtbare Klinge', 5, { dmgPct: 1.5 }]],
        [0, ['Dem Tod von der Schippe', 2, { cheatPct: 20 }], ['Offene Adern', 3, { ignitePct: 14 }], ['Fingerfertig', 3, { comboKeepCh: 7 }]],
        [0, ['Eins mit der Nacht', 1, { comboKeepCh: 20, dodgeDmgPct: 14, dmgPct: 5 }], 0, 0]
      ]
    ],
    priest: [
      [ // Disziplin: Solange der Schild hält, schlägt das Wort doppelt
        [['Verbesserter Schild', 3, { ab_pws: 15, castShieldPct: 0.4 }], 0, ['Innere Stärke', 5, { staPct: 2 }], ['Strenge', 5, { holyPct: 2.5, shadowPct: 1 }]],
        [['Kraft im Schild', 3, { shieldDmgPct: 4 }, 1], ['Innerer Fokus', 3, { clearCh: 5, clearDmgPct: 12 }], 0, 0],
        [0, ['Geistige Agilität', 5, { hastePct: 1.2 }], ['Schimmernder Schild', 3, { guardCh: 4 }], 0],
        [['Gesegnete Abwehr', 3, { openShieldPct: 5 }], 0, ['Geisteskraft', 5, { spellPct: 2.4 }], ['Abschirmung', 3, { magicDrPct: 6 }]],
        [0, ['Wort der Wehr', 1, { castShieldPct: 3.5 }, 'x'], ['Wort der Macht', 1, { spellPct: 22 }, 'x'], ['Seele der Macht', 1, { grant: 'pi' }]],
        [['Gehärteter Schild', 3, { ab_pws: 15, shieldDmgPct: 3 }], 0, 0, ['Beherrschung', 3, { cdrPct: 8, shieldDmgPct: 2 }]],
        [0, ['Sühnende Worte', 5, { ab_smite: 7 }], ['Seelenpanzer', 3, { dmgTakenPct: -3 }], 0],
        [['Aus dem Schutz heraus', 3, { shieldDmgPct: 6 }], 0, ['Klare Gedanken', 3, { hastePct: 3 }], 0],
        [0, ['Vollendete Disziplin', 5, { spellPct: 2 }], 0, ['Schutzgeist', 2, { cheatPct: 20 }]],
        [0, ['Vollendeter Geist', 1, { castShieldPct: 3, shieldDmgPct: 12 }], 0, 0]
      ],
      [ // Heilig: Was dich heilt, verbrennt den Gegner; kritische Zauber folgen Schlag auf Schlag
        [0, ['Himmlisches Licht', 5, { holyPct: 3 }], ['Heilfokus', 3, { healPct: 8 }], 0],
        [['Frommer Geist', 5, { spiSp: 8 }], ['Heilige Spezialisierung', 5, { spellCritAdd: 1.5 }, 1], 0, ['Anhaltender Segen', 3, { ab_renew: 20, holyPct: 2 }]],
        [0, ['Plötzliches Licht', 3, { instCritCh: 12 }], ['Läuterndes Feuer', 3, { healDmgPct: 25 }], 0],
        [['Blendendes Licht', 3, { splashPct: 7 }], 0, ['Inspiration', 3, { critHealPct: 7 }], ['Läuternde Worte', 5, { ab_smite: 6 }]],
        [0, ['Lichtbrunnen', 1, { grant: 'well' }], ['Ruhe des Glaubens', 3, { hpRegPct: 0.6 }], 0],
        [['Lichtwoge', 1, { holyPct: 22 }, 'x'], 0, ['Lebenswoge', 1, { healDmgPct: 70 }, 'x'], ['Frommer Panzer', 3, { hpPct: 3 }]],
        [0, ['Nachhall des Lichts', 3, { echoCh: 6 }], ['Tiefer Brunnen', 3, { ab_well: 30, healPct: 6 }], 0],
        [['Geistige Führung', 5, { spellPct: 2.6 }], 0, ['Überfließender Segen', 3, { overShieldPct: 20 }], 0],
        [0, ['Glanz des Himmels', 3, { critDmg: 12 }], 0, ['Lichtgestalt', 5, { holyPct: 4 }]],
        [0, 0, ['Heilige Erscheinung', 1, { instCritCh: 40, healDmgPct: 50, holyPct: 6 }], 0]
      ],
      [ // Schatten: je mehr Leid auf dem Gegner liegt, desto härter trifft alles
        [['Verbessertes Schattenwort', 3, { ab_swp: 10 }], ['Dunkelheit', 5, { shadowPct: 2 }], 0, 0],
        [['Qualvolle Worte', 3, { dotPct: 8 }, 1], 0, ['Geistesblitz', 3, { ab_mb: 10 }], ['Düstere Ausdauer', 5, { hpPct: 1.5 }]],
        [0, ['Schattenfokus', 3, { hitAdd: 1, shadowPct: 1 }], 0, ['Seelenfänger', 3, { killResPct: 8, dotCritCh: 5 }]],
        [['Wahnsinn', 3, { afterPct: 4 }], 0, ['Verbessertes Schinden', 5, { ab_mflay: 5 }], 0],
        [0, ['Schattengestalt', 1, { grant: 'sform' }], 0, ['Vampirumarmung', 3, { leechPct: 1.2 }]],
        [['Ewige Pein', 3, { dotCritCh: 12 }], ['Geduldige Qual', 1, { dotPct: 22 }, 'x'], ['Stechender Geist', 1, { ab_mb: 38, ab_mflay: 12 }, 'x'], 0],
        [0, ['Wandelnder Schatten', 5, { shadowPct: 2.6 }], 0, ['Abgrund', 3, { lowHpDmgPct: 11 }]],
        [['Flüstern im Dunkel', 3, { rampPct: 0.9 }], 0, ['Dünne Wand', 3, { spellCritAdd: 3 }], 0],
        [0, ['Zerrütteter Geist', 3, { perDotPct: 3 }], ['Herz der Finsternis', 5, { shadowPct: 2.8 }], 0],
        [0, ['Stimme der Leere', 1, { perDotPct: 4, afterPct: 6, leechPct: 2 }], 0, 0]
      ]
    ],
    shaman: [
      [ // Elementar: Blitze, die sich verdoppeln
        [0, ['Erschütterung', 5, { naturePct: 2.5 }], 0, ['Konvektion', 5, { hastePct: 1.2 }]],
        [['Ruf der Flamme', 3, { firePct: 8, naturePct: 2 }], ['Verbesserter Blitzschlag', 3, { ab_lb: 8 }, 1], ['Erdgriff', 3, { ab_eshock: 15 }], 0],
        [0, ['Nachhall', 3, { echoCh: 4 }], 0, ['Elementarhaut', 3, { hpPct: 3 }]],
        [['Elementarfuror', 3, { critDmg: 12 }], 0, ['Funkenflug', 3, { splashPct: 7 }], ['Elementarfokus', 3, { clearCh: 5, clearDmgPct: 12 }]],
        [0, ['Wetterleuchten', 1, { instCritCh: 30 }, 'x'], ['Aufziehender Sturm', 1, { freshPct: 24, naturePct: 18 }, 'x'], ['Elementarbeherrschung', 1, { grant: 'em' }]],
        [['Sturmruf', 5, { spellCritAdd: 1.6 }], 0, ['Gewitterfront', 3, { ab_lb: 8, ab_chain: 12 }], 0],
        [0, ['Überspannung', 3, { echoCh: 4 }], 0, ['Ahnenschutz', 3, { dmgTakenPct: -3 }]],
        [['Blitzbeherrschung', 5, { naturePct: 3 }], 0, ['Geladene Luft', 3, { hastePct: 3 }], 0],
        [0, ['Donnerherz', 3, { echoCh: 5 }], ['Entladung', 3, { critDmg: 14 }], 0],
        [0, 0, ['Herr des Gewitters', 1, { echoFull: 50, echoCh: 10 }], 0]
      ],
      [ // Verstärkung: Windzorn im Nahkampf
        [['Verbesserte Waffe', 5, { apPct: 1.8 }], 0, ['Wolfsblut', 5, { staPct: 2 }], 0],
        [0, ['Donnernde Stöße', 5, { critAdd: 1 }], 0, ['Geisterwolf', 3, { dodgeAdd: 2 }]],
        [['Kraft der Erde', 3, { strPct: 3 }], ['Windzorn', 3, { extraAtkCh: 3 }, 1], 0, 0],
        [0, 0, ['Siegesruf', 3, { killHastePct: 6 }], ['Blutdurst der Ahnen', 3, { leechPct: 1.5 }]],
        [['Schwerer Hammer', 1, { twoHPct: 10 }, 'x'], ['Flinker Wolf', 1, { hastePct: 9 }, 'x'], ['Sturmschlag', 1, { grant: 'storm' }], 0],
        [0, ['Reißender Wind', 3, { critHastePct: 4 }], ['Grollender Donner', 3, { ab_storm: 16 }, 1], 0],
        [['Orkan', 3, { extraAtkCh: 3.5 }], 0, 0, ['Durch Mark und Bein', 3, { armorPen: 9 }]],
        [0, ['Waffenmeisterschaft', 5, { physPct: 2.4 }], ['Wilde Entschlossenheit', 3, { lowHpDmgPct: 11 }], 0],
        [['Sturmgeboren', 3, { hastePct: 3.5 }], 0, ['Unbändige Waffen', 3, { extraAtkCh: 3.5 }], ['Gunst der Ahnen', 2, { hpPct: 4 }]],
        [0, ['Sturmkönig', 1, { extraDouble: 75, extraAtkCh: 4 }], 0, 0]
      ],
      [ // Wiederherstellung: Wasser, das dich trägt und den Gegner ertränkt
        [['Ruhiges Wasser', 5, { spiSp: 8 }], ['Verbesserte Welle', 3, { healPct: 8 }], 0, 0],
        [0, ['Reinigende Flut', 3, { healDmgPct: 25 }, 1], ['Totemfokus', 3, { ab_sear: 20, spellPct: 2.5 }], ['Lebenskraft', 5, { hpPct: 1.5 }]],
        [['Sanfter Regen', 3, { hpRegPct: 0.7 }], 0, ['Gezeitenmacht', 5, { naturePct: 2.8 }], 0],
        [0, ['Erdschild', 3, { openShieldPct: 5 }], ['Verbrennende Totems', 3, { dotPct: 10, naturePct: 2 }], 0],
        [['Manaflutstotem', 1, { grant: 'mtide' }], 0, ['Springflut', 1, { naturePct: 9, firePct: 9 }, 'x'], ['Tiefes Wasser', 1, { hpRegPct: 2.5 }, 'x']],
        [['Quell der Kraft', 3, { manaPct: 5, spellPct: 3 }, 1], ['Schützende Ahnen', 3, { guardCh: 5 }], 0, 0],
        [0, ['Brandung', 5, { ab_lb: 6, ab_eshock: 6 }], ['Überlaufender Quell', 3, { overShieldPct: 20, naturePct: 2 }], 0],
        [['Fels in der Brandung', 3, { bossDrPct: 6 }], 0, ['Gezeitenbeherrschung', 5, { spellPct: 1.8 }], 0],
        [0, ['Strom des Lebens', 3, { healDmgPct: 40, hpRegPct: 0.5 }], 0, ['Wiedergeborener Geist', 2, { cheatPct: 20 }]],
        [0, ['Stimme des Ozeans', 1, { hpRegPct: 3, healDmgPct: 80, naturePct: 6 }], 0, 0]
      ]
    ],
    mage: [
      [ // Arkan: Mana ist Macht und Schild zugleich
        [['Weiter Geist', 5, { manaPct: 3, arcanePct: 1 }], 0, ['Arkane Feinsinnigkeit', 5, { arcanePct: 2 }], 0],
        [['Volle Kraft', 3, { resDmgPct: 4 }, 1], ['Arkane Konzentration', 5, { clearCh: 2 }], 0, ['Verbesserte Geschosse', 3, { ab_missiles: 6 }]],
        [0, ['Reiner Gedanke', 3, { clearDmgPct: 8 }, 1], ['Arkane Haut', 3, { magicDrPct: 6, intPct: 2 }], 0],
        [['Dichter Manaschild', 3, { ab_mshield: 20 }], 0, ['Arkaner Geist', 5, { intPct: 3, spellPct: 0.8 }], ['Manakreislauf', 3, { critResPct: 2 }]],
        [0, ['Verschwender', 1, { spellPct: 11, costPct: -15 }, 'x'], ['Sparsamer Geist', 1, { costPct: 14, resDmgPct: 5 }, 'x'], ['Arkane Macht', 1, { grant: 'ap' }]],
        [['Zeitkrümmung', 3, { cdrPct: 8 }], 0, ['Geschosshagel', 5, { ab_missiles: 5 }], 0],
        [0, ['Mana statt Blut', 3, { manaShieldPct: 8 }], 0, ['Arkane Aufladung', 3, { rampPct: 0.8 }]],
        [['Präsenz des Geistes', 3, { hastePct: 3 }], 0, ['Arkane Kraft', 5, { arcanePct: 4 }], 0],
        [0, ['Geballter Gedanke', 3, { clearDmgPct: 12, clearCh: 2 }], ['Erzmagier', 3, { resDmgPct: 8 }], 0],
        [0, 0, ['Wandelnde Magie', 1, { clearDmgPct: 60, clearCh: 8, arcanePct: 8 }], 0]
      ],
      [ // Feuer: kritische Treffer setzen alles in Brand
        [0, ['Verbesserter Feuerball', 5, { ab_fireball: 3 }], ['Kritische Masse', 5, { spellCritAdd: 1.2 }], 0],
        [['Funkenregen', 3, { splashPct: 7 }], 0, ['Entzünden', 3, { ignitePct: 14 }, 1], ['Warmes Blut', 5, { hpPct: 1.5 }]],
        [0, ['Verbesserter Feuerschlag', 3, { ab_fblast: 18 }], 0, ['Flammenkuss', 3, { critHealPct: 5 }]],
        [['Spiel mit dem Feuer', 1, { lowHpDmgPct: 40 }, 'x'], ['Verbrannte Erde', 1, { dotPct: 45 }, 'x'], ['Lauffeuer', 3, { ignitePct: 14 }], 0],
        [0, ['Pyroschlag', 1, { grant: 'pyro' }], 0, ['Flammenwerfen', 3, { dotPct: 14 }]],
        [0, ['Sengender Schlag', 3, { ab_pyro: 20 }, 1], ['Heißer Funke', 3, { instCritCh: 12 }], 0],
        [['Feuermacht', 5, { firePct: 2.8 }], 0, ['Feuriger Puls', 3, { critHastePct: 4 }], 0],
        [0, ['Verbrennung', 3, { execPct: 10 }], 0, ['Phönixherz', 2, { critHealPct: 7 }]],
        [['Großer Feuerball', 3, { ab_fireball: 6 }], 0, ['Weißglut', 5, { ignitePct: 9 }], 0],
        [0, 0, ['Feuerfürst', 1, { instCritCh: 45, spellCritAdd: 4, firePct: 5, bossDrPct: 15, hpPct: 10 }], 0]
      ],
      [ // Frost: einfrieren, abwarten, zersplittern
        [['Winterpelz', 5, { armorPct: 5, hpPct: 1 }], 0, 0, ['Verbesserter Frostblitz', 5, { ab_frostbolt: 3 }]],
        [0, ['Frostbiss', 3, { stunHitCh: 5, frostPct: 1.5 }], ['Elementarpräzision', 3, { hitAdd: 1, frostPct: 2.5 }], ['Geschärftes Eis', 3, { ab_frostbolt: 5 }, 1]],
        [['Frostpanzer', 3, { guardCh: 4 }], ['Zersplittern', 3, { stunPct: 12 }, 1], 0, 0],
        [0, ['Verbesserte Frostnova', 3, { ab_nova: 40, stunPct: 4 }], ['Durchdringende Kälte', 5, { frostPct: 2.2 }], ['Kalter Verstand', 3, { hastePct: 2.5 }]],
        [['Eisbarriere', 1, { grant: 'barrier' }], 0, ['Tiefkühlung', 1, { stunHitCh: 9 }, 'x'], ['Frostklinge', 1, { frostPct: 10 }, 'x']],
        [['Dickes Eis', 3, { ab_barrier: 25 }, 1], 0, ['Splitternde Kälte', 3, { freshPct: 8 }], 0],
        [['Kälte im Schild', 3, { shieldDmgPct: 6 }], ['Eissplitter', 5, { critDmg: 9 }], 0, ['Eiskalte Ruhe', 3, { dmgTakenPct: -4 }]],
        [0, ['Klirrender Frost', 5, { frostPct: 3.6 }], 0, ['Winterkälte', 3, { spellCritAdd: 3 }]],
        [['Vom Eis bewahrt', 2, { cheatPct: 20 }], 0, ['Scherben', 3, { stunPct: 14 }], 0],
        [0, ['Winterkönig', 1, { stunHitCh: 12, shieldDmgPct: 10, frostPct: 8 }], 0, 0]
      ]
    ],
    warlock: [
      [ // Gebrechen: Seuchen, die von Opfer zu Opfer springen
        [['Verbesserte Verderbnis', 5, { ab_corr: 10 }], 0, ['Finstere Ausdauer', 5, { staPct: 2 }], 0],
        [['Ansteckung', 3, { dotSpread: 18 }, 1], ['Seelensauger', 5, { dotPct: 4 }], 0, ['Unterdrückung', 3, { shadowPct: 2 }]],
        [0, ['Verstärkter Fluch', 3, { ab_coa: 14 }, 1], ['Seelensplitter', 3, { killResPct: 9, shadowPct: 1.5 }], 0],
        [['Siechtum', 3, { dotCritCh: 10 }], 0, 0, ['Gieriger Griff', 3, { ab_drain: 15, leechPct: 0.4, dotPct: 4 }]],
        [0, ['Seelentrinker', 1, { grant: 'sdrink' }], ['Langsamer Tod', 1, { dotPct: 22 }, 'x'], ['Schneller Verfall', 1, { perDotPct: 6 }, 'x']],
        [['Schleichende Fäulnis', 3, { ab_corr: 16 }], ['Leere Hülle', 3, { ab_sdrink: 15 }, 1], 0, 0],
        [0, 0, ['Nachtfall', 3, { instCritCh: 15, shadowPct: 1.5 }], ['Schwächender Fluch', 3, { dmgTakenPct: -3 }]],
        [['Tausend Qualen', 3, { dotCritCh: 13 }], 0, ['Schattenbeherrschung', 5, { shadowPct: 2.6 }], 0],
        [0, ['Meister der Flüche', 5, { dotPct: 5 }], 0, ['Leid auf Leid', 3, { perDotPct: 1.3 }]],
        [0, ['Herr der Seuchen', 1, { dotSpread: 46, dotPct: 10, perDotPct: 1.5 }], 0, 0]
      ],
      [ // Dämonologie: du und dein Dämon teilen alles
        [['Verbesserter Dämon', 5, { petPct: 7 }], 0, ['Dämonische Umarmung', 5, { staPct: 2.5 }], 0],
        [['Eiserne Leine', 3, { petPct: 10 }, 1], 0, ['Macht aus Blut', 3, { hpSp: 1 }, 1], ['Dämonische Schuppen', 3, { armorPct: 6 }]],
        [0, ['Geteiltes Leid', 3, { petShare: 6, hpPct: 3, spellPct: 1.5 }], 0, ['Höllenhunger', 3, { killHealPct: 4 }]],
        [['Gehetzter Diener', 3, { petHastePct: 8 }], 0, ['Teufelsintellekt', 5, { spellPct: 2 }], 0],
        [0, ['Dämonische Opferung', 1, { petPct: -40, spellPct: 14 }, 'x'], ['Dämonische Wut', 1, { petPct: 35 }, 'x'], ['Seelenverbindung', 1, { grant: 'slink' }]],
        [['Unheilige Macht', 5, { petPct: 9 }], 0, ['Teufelspanzer', 3, { guardCh: 5 }], 0],
        [0, ['Finsteres Bündnis', 3, { hpSp: 1.4 }], 0, ['Dämonischer Schild', 3, { openShieldPct: 8 }]],
        [['Ritual der Eile', 3, { petHastePct: 10 }], 0, ['Verzweifelter Pakt', 3, { lowHpDmgPct: 12 }], 0],
        [0, ['Dämonenherr', 5, { petPct: 9, spellPct: 1.2 }], 0, ['Seelenstein', 2, { cheatPct: 20 }]],
        [0, 0, ['Dämonenkönig', 1, { petHastePct: 35, petShare: 15, hpSp: 3 }], 0]
      ],
      [ // Zerstörung: unberechenbar, jeder Treffer kann alles sein
        [0, ['Verbesserter Schattenblitz', 5, { ab_sbolt: 3 }], ['Verbesserter Feuerbrand', 3, { ab_immo: 20 }], 0],
        [['Wilde Magie', 3, { chaosPct: 5 }], ['Dunkle Salve', 3, { ab_sbolt: 5 }, 1], 0, ['Feuerfest', 5, { hpPct: 2.5 }]],
        [0, 0, ['Verwüstung', 5, { spellCritAdd: 1.3 }], ['Flächenbrand', 3, { splashPct: 7 }]],
        [['Ruin', 3, { critDmg: 16 }], ['Feuerhunger', 3, { firePct: 4, critResPct: 1 }], 0, 0],
        [0, ['Glücksspiel', 1, { chaosPct: 24 }, 'x'], ['Kalkül', 1, { fifthPct: 55 }, 'x'], ['Feuersbrunst', 1, { grant: 'confl' }]],
        [['Schwefelbrand', 3, { firePct: 4 }], 0, ['Katastrophe', 3, { chaosPct: 6 }], ['Inferno', 3, { ab_confl: 20 }, 1]],
        [0, ['Gnadenloses Feuer', 3, { execPct: 9 }], 0, ['Pyroklasmus', 3, { cdResetCh: 20, ab_confl: 8 }]],
        [['Völliger Ruin', 3, { critDmg: 15 }], 0, ['Brennende Eile', 5, { hastePct: 2 }], 0],
        [0, ['Meister der Zerstörung', 5, { spellPct: 2.6 }], 0, ['Entfesseltes Chaos', 3, { chaosPct: 8 }]],
        [0, ['Weltenzerstörer', 1, { chaosPct: 30, critDmg: 18 }], 0, 0]
      ]
    ],
    druid: [
      [ // Gleichgewicht: Sonne und Mond lösen einander ab
        [['Verbesserter Zorn', 5, { ab_wrath: 3 }], 0, ['Verbessertes Mondfeuer', 3, { ab_mf: 18 }], 0],
        [0, ['Sonnenwende', 3, { eclipsePct: 4 }], ['Vollmond', 3, { ab_mf: 12 }, 1], ['Borkenhaut', 5, { armorPct: 5, hpPct: 1 }]],
        [['Mondschein', 5, { naturePct: 1.5, arcanePct: 1.5 }], 0, 0, ['Wurzeln der Macht', 3, { intPct: 4, spellPct: 1.5 }]],
        [0, ['Mondfuror', 3, { critDmg: 12 }], ['Sternenstaub', 3, { splashPct: 7 }], ['Omen der Klarsicht', 3, { clearCh: 5, clearDmgPct: 15 }]],
        [['Gestalt des Mondes', 1, { grant: 'moonkin' }], 0, ['Kind der Sonne', 1, { naturePct: 11 }, 'x'], ['Kind des Mondes', 1, { arcanePct: 25, eclipsePct: 7 }, 'x']],
        [['Mondgefieder', 3, { spellPct: 2.5 }, 1], ['Sternenlicht', 5, { spellCritAdd: 1.6 }], 0, 0],
        [0, 0, ['Lange Finsternis', 3, { eclipsePct: 6 }], ['Mondquell', 3, { killResPct: 10, eclipsePct: 3 }]],
        [['Zorn der Sterne', 5, { ab_wrath: 3 }], 0, ['Widerhall der Nacht', 3, { echoCh: 6 }], 0],
        [0, ['Harmonie', 5, { spellPct: 2 }], 0, ['Neumond', 2, { dmgTakenPct: -4 }]],
        [0, ['Wächter der Finsternis', 1, { eclipsePct: 26, spellPct: 5 }], 0, 0]
      ],
      [ // Wilder Kampf: blutende Wunden und Krallen ohne Pause
        [0, ['Scharfe Klauen', 5, { critAdd: 1 }], 0, ['Dickes Fell', 5, { armorPct: 3, hpPct: 0.8 }]],
        [['Raubtierschläge', 3, { ab_claw: 12, ab_maul: 12 }], ['Blutende Klauen', 3, { ignitePct: 14 }, 1], 0, ['Wilde Instinkte', 3, { dodgeAdd: 2 }]],
        [0, ['Blutfährte', 3, { perDotPct: 2 }], ['Auf dem Sprung', 3, { killHastePct: 6 }], 0],
        [['Herz der Wildnis', 5, { agiPct: 2.5, strPct: 1 }], 0, ['Reißende Pranken', 3, { ab_rake: 15, ab_swipe: 20 }], ['Katzenreflexe', 3, { dodgeHealPct: 1.5 }]],
        [0, ['Aufreißen', 1, { ab_rip: 35, ab_rake: 35 }, 'x'], ['Zubeißen', 1, { ab_bite: 45, ab_maul: 20 }, 'x'], ['Zerfleischen', 1, { grant: 'mangle' }]],
        [['Raubtierinstinkt', 3, { extraAtkCh: 5 }], 0, 0, ['In Stücke reißen', 3, { ab_mangle: 16 }, 1]],
        [0, ['Tiefe Krallen', 3, { dotPct: 14 }], ['Jagdfieber', 3, { critHastePct: 4 }], 0],
        [['Wilder Angriff', 5, { apPct: 4 }], 0, ['Beutegreifer', 3, { execPct: 9 }], 0],
        [0, ['Blutige Fänge', 3, { ignitePct: 18 }], ['Ungezügelt', 5, { physPct: 2.8 }], ['Neun Leben', 2, { cheatPct: 20 }]],
        [0, ['Urbestie', 1, { perDotPct: 8, extraAtkCh: 12, hpPct: 5 }], 0, 0]
      ],
      [ // Wiederherstellung: solange etwas wächst, wächst auch deine Kraft
        [['Wildes Wachstum', 5, { healPct: 4 }], 0, ['Naturalist', 5, { naturePct: 2.5 }], 0],
        [0, ['Tiefe Wurzeln', 5, { hpPct: 2 }], 0, ['Verbesserte Verjüngung', 3, { ab_rejuv: 15 }]],
        [['Dornenhecke', 3, { thornsPct: 20 }], 0, ['Im Saft stehen', 3, { hotPct: 4 }], ['Gelassenheit', 3, { healPct: 5, naturePct: 1.5 }]],
        [0, ['Rindenschild', 3, { guardCh: 6, naturePct: 1.5 }], ['Stimme des Waldes', 3, { ab_wrath: 7 }], 0],
        [['Rasche Heilung', 1, { grant: 'swiftmend' }], 0, ['Giftige Blüte', 1, { healDmgPct: 70 }, 'x'], ['Süße Blüte', 1, { hpRegPct: 2.5 }, 'x']],
        [['Neue Kraft', 3, { ab_swiftmend: 25, cdrPct: 6 }, 1], 0, ['Wuchernde Kraft', 3, { hotPct: 5 }], 0],
        [0, ['Kreislauf des Lebens', 3, { killHealPct: 4, hotPct: 3 }], 0, ['Geschenk der Natur', 5, { spellPct: 2.4 }]],
        [['Uralte Eiche', 3, { dmgTakenPct: -3 }], 0, ['Dornenranken', 3, { healDmgPct: 35 }], 0],
        [0, ['Gabe des Hains', 5, { naturePct: 3 }], 0, ['Neues Leben', 2, { hpRegPct: 1 }]],
        [0, ['Baum des Lebens', 1, { hotPct: 14, hpRegPct: 2, healDmgPct: 50 }], 0, 0]
      ]
    ]
  };

  // Rolle und Spielweise je Baum (für Anzeige und Empfehlung)
  G.TREE_INFO = {
    warrior: [
      { r: 'dmg', d: 'Zweihandwaffe und Geduld: Jeder gewöhnliche Treffer macht den nächsten kritischen wahrscheinlicher, angeschlagene Gegner richtest du hin.' },
      { r: 'dmg', d: 'Zwei Waffen und Tempo: Je länger der Kampf dauert, desto härter triffst du. Wer den Abgrund wählt, schlägt schwer verletzt am härtesten zu.' },
      { r: 'tank', d: 'Schild und Rüstung werden zur Waffe: Rüstung stärkt deine Angriffe, und wer dich trifft, bekommt einen Gegenschlag.' }
    ],
    paladin: [
      { r: 'heal', d: 'Heiler: Deine Heilung verbrennt den Gegner als Heiligschaden, Zauber können ein Echo auslösen.' },
      { r: 'tank', d: 'Schild und Gesundheit: Mehr Gesundheit gibt dir mehr Zaubermacht, Angreifer verletzen sich an deiner Aura.' },
      { r: 'dmg', d: 'Zweihandwaffe: Jeder fünfte Treffer ist ein Urteil und schlägt besonders hart ein.' }
    ],
    hunter: [
      { r: 'dmg', d: 'Dein Begleiter macht den größten Teil der Arbeit. Am Ende des Baums jagt ein zweiter mit.' },
      { r: 'dmg', d: 'Die ersten Sekunden entscheiden: Schüsse aus der Deckung und sichere kritische Treffer zu Kampfbeginn.' },
      { r: 'tank', d: 'Fallen halten den Gegner zu Kampfbeginn fest, Gift erledigt den Rest. Robust und sehr sicher.' }
    ],
    rogue: [
      { r: 'dmg', d: 'Vergiftete Klingen und vernichtende Abschlüsse. Du beginnst Kämpfe schon mit Combopunkten.' },
      { r: 'dmg', d: 'Zwei Klingen ohne Pause: Zusatzangriffe, die am Ende des Baums weitere auslösen.' },
      { r: 'dmg', d: 'Ausweichen macht dich stärker. Gegner beginnen den Kampf betäubt, Combopunkte bleiben dir erhalten.' }
    ],
    priest: [
      { r: 'tank', d: 'Solange ein Schild auf dir liegt, richtest du mehr Schaden an. Am Ende gibt dir jeder Zauber einen neuen.' },
      { r: 'heal', d: 'Heiler: Heilung verbrennt den Gegner, und nach kritischen Treffern wirkt der nächste Zauber sofort.' },
      { r: 'dmg', d: 'Jeder Schaden über Zeit auf dem Gegner verstärkt alles andere. Lange Kämpfe liegen dir.' }
    ],
    shaman: [
      { r: 'dmg', d: 'Blitze, die ein zweites Mal einschlagen. Am Ende des Baums treffen die Echos viel härter.' },
      { r: 'dmg', d: 'Nahkampf statt Blitzschlag: Der Windzorn schenkt dir Zusatzangriffe, am Ende gleich zwei auf einmal.' },
      { r: 'heal', d: 'Heiler: Ein ständiger Strom heilt dich und schadet dem Gegner, Totems verbrennen ihn.' }
    ],
    mage: [
      { r: 'dmg', d: 'Mana ist Macht: Volles Mana erhöht deinen Schaden, Freizauber treffen viel härter, und dein Mana fängt Schaden ab.' },
      { r: 'dmg', d: 'Kritische Treffer setzen den Gegner in Brand und lassen den nächsten Zauber sofort wirken.' },
      { r: 'dmg', d: 'Einfrieren und zersplittern: Gegen eingefrorene Gegner und hinter deiner Eisbarriere bist du am stärksten.' }
    ],
    warlock: [
      { r: 'dmg', d: 'Seuchen über Seuchen: Schaden über Zeit springt nach einem Sieg auf den nächsten Gegner über.' },
      { r: 'tank', d: 'Du und dein Dämon teilt alles: Er fängt Schaden für dich ab, deine Gesundheit wird zu Zaubermacht.' },
      { r: 'dmg', d: 'Unberechenbar: Jeder Treffer kann weit stärker ausfallen als der letzte, kritische Treffer sind verheerend.' }
    ],
    druid: [
      { r: 'dmg', d: 'Sonne und Mond wechseln sich alle 8 Sek. ab: erst mehr Schaden, dann mehr kritische Treffer.' },
      { r: 'dmg', d: 'Katze oder Bär: Jede offene Wunde verstärkt den nächsten Hieb, Krallen schlagen zusätzlich zu.' },
      { r: 'heal', d: 'Heiler: Solange Heilung über Zeit auf dir wirkt, richtest du mehr Schaden an. Dornen schützen dich.' }
    ]
  };
  G.ROLE_N = { dmg: '⚔️ DPS', tank: '🛡️ Tank', heal: '💚 Heiler' };

  G.TAL = {};      // id -> Talent
  G.TALENTS = {};  // cls -> [ {n, info, rows, ids:[]} ]
  // Punkte, die eine Reihe im selben Baum verlangt
  G.talNeed = t => t.row * 5;
  for (const cls in T) {
    G.TALENTS[cls] = T[cls].map((rows, ti) => {
      const ids = [], at = (r, c) => `${cls}_${ti}_${r}${c}`;
      rows.forEach((row, r) => row.forEach((t, c) => {
        if (!t) return;
        const id = at(r, c), o = G.TAL[id] = { id, cls, tree: ti, row: r, col: c, n: t[0], max: t[1], fx: t[2], kids: [] };
        if (t[3] === 1) { o.req = at(r - 1, c); G.TAL[o.req].kids.push(id); }
        if (t[3] === 'x') o.xor = row.map((y, k) => (y && y[3] === 'x' && k !== c ? at(r, k) : 0)).filter(Boolean);
        if (r === rows.length - 1) o.cap = 1;
        ids.push(id);
      }));
      return { n: G.CLASSES[cls].trees[ti], info: (G.TREE_INFO[cls] || [])[ti] || { r: 'dmg', d: '' }, rows: rows.length, ids };
    });
  }
  // Besondere Effekte (verändern die Spielweise statt nur Werte)
  G.MECH_FX = ['execPct', 'freshPct', 'bossPct', 'packPct', 'rampPct', 'critHealPct', 'killHealPct', 'killResPct', 'lowHpDrPct', 'ignitePct', 'extraAtkCh', 'cdResetCh', 'clearCh', 'thornsPct', 'openShieldPct', 'armorPen', 'echoCh', 'leechPct',
    'splashPct', 'woundPct', 'highHpDmgPct', 'lowHpDmgPct', 'killHastePct', 'critHastePct', 'critResPct', 'dotCritCh', 'cdrPct', 'guardCh', 'dodgeHealPct', 'magicDrPct', 'bossDrPct', 'cheatPct',
    'twoHPct', 'dualPct', 'shieldHPct', 'armorAp', 'spiSp', 'hpSp', 'fifthPct', 'castShieldPct', 'counterCh', 'resDmgPct', 'dotSpread', 'petShare', 'petHastePct', 'petTwin', 'critBuild', 'comboKeepCh', 'comboStart', 'stunPct', 'openStun', 'manaShieldPct',
    'healDmgPct', 'overShieldPct', 'shieldDmgPct', 'instCritCh', 'venomPct', 'openCrit', 'execAt', 'ohAbility', 'secondWind', 'extraChain', 'extraDouble', 'perDotPct', 'afterPct', 'echoFull', 'clearDmgPct', 'stunHitCh', 'chaosPct', 'eclipsePct', 'hotPct', 'hpRegPct', 'dodgeDmgPct'];
  G.isMechTal = t => !t.fx.grant && Object.keys(t.fx).some(k => G.MECH_FX.includes(k));

  // Beschriftung der Effekt-Schlüssel
  G.FX_LABEL = {
    strPct: ' % Stärke', agiPct: ' % Beweglichkeit', staPct: ' % Ausdauer', intPct: ' % Intelligenz', spiPct: ' % Willenskraft', allPct: ' % auf alle Attribute',
    apPct: ' % Angriffskraft', dmgPct: ' % Schaden', physPct: ' % körperlicher Schaden', spellPct: ' % Zauberschaden', healPct: ' % Heilung',
    critAdd: ' % kritische Trefferchance', spellCritAdd: ' % kritische Trefferchance mit Zaubern', hitAdd: ' % Trefferchance', dodgeAdd: ' % Ausweichen',
    armorPct: ' % Rüstung', hpPct: ' % Gesundheit', manaPct: ' % Mana', hastePct: ' % Tempo', regenPct: ' % Regeneration', petPct: ' % Begleiterschaden',
    dotPct: ' % Schaden über Zeit', costPct: ' % geringere Kosten', critDmg: ' % kritischer Schaden', dmgTakenPct: ' % erlittener Schaden',
    ohPct: ' % Nebenhand-Schaden', firePct: ' % Feuerschaden', frostPct: ' % Frostschaden', arcanePct: ' % Arkanschaden', shadowPct: ' % Schattenschaden',
    mobDmgPct: ' % verursachter Schaden', naturePct: ' % Naturschaden', holyPct: ' % Heiligschaden', xpPct: ' % Erfahrung', goldPct: ' % Gold', dropPct: ' % Beutechance', restPct: ' % Rastgeschwindigkeit',
    restMax: ' Min. größerer Vorrat an Erholung', restFill: ' % schnellere Erholung, während du weg bist', bagSlots: ' Taschenplätze', chestPct: ' % öfter Truhen', startLvl: ' Startstufen nach der Wiedergeburt', rawPct: ' % öfter Rohstoffe',
    workPct: ' % günstigere Werkstatt', travelPct: ' % kürzere Wege', towerStart: ' Startetagen im Turm (höchstens bis zum Rekord)', critDmgMeta: ' % kritischer Schaden', leechPct: ' % des Schadens als Heilung',
    // Mechaniken
    execPct: ' % Schaden gegen Gegner unter 35 % Gesundheit', freshPct: ' % Schaden gegen Gegner über 80 % Gesundheit', bossPct: ' % Schaden gegen Elite & Bosse',
    packPct: ' % Schaden, solange mindestens 2 Gegner kämpfen', rampPct: ' % Schaden je 3 Sek. Kampf (bis 5×)', critHealPct: ' % des kritischen Schadens als Heilung',
    killHealPct: ' % Gesundheit nach jedem Sieg', killResPct: ' % Mana, Wut oder Energie nach jedem Sieg', lowHpDrPct: ' % weniger erlittener Schaden unter 35 % Gesundheit',
    ignitePct: ' % des kritischen Schadens zusätzlich als Brand oder Blutung (4 Sek.)', extraAtkCh: ' % Chance auf einen Zusatzangriff bei Waffentreffern',
    cdResetCh: ' % Chance, dass ein kritischer Treffer die Abklingzeit zurücksetzt', clearCh: ' % Chance auf Freizauber (nächste Fähigkeit kostenlos)',
    thornsPct: ' % des erlittenen Nahkampfschadens wird zurückgeworfen, von zähen Gegnern in Gebieten bis zu dreimal so viel', openShieldPct: ' % der Gesundheit als Schild zu Kampfbeginn', armorPen: ' % der gegnerischen Rüstung wird ignoriert',
    echoCh: ' % Chance auf ein Zauber-Echo (50 % Schaden)',
    splashPct: ' % des direkten Schadens trifft auch die anderen Gegner', woundPct: ' % Schaden gegen Gegner, die bluten, brennen oder vergiftet sind',
    highHpDmgPct: ' % Schaden, solange du über 80 % Gesundheit hast', lowHpDmgPct: ' % Schaden im Höchstfall, je weniger Gesundheit du hast',
    killHastePct: ' % Tempo für 8 Sek. nach jedem Sieg', critHastePct: ' % Tempo für 6 Sek. nach einem kritischen Treffer', critResPct: ' % Mana, Wut oder Energie bei jedem kritischen Treffer',
    dotCritCh: ' % Chance, dass Schaden über Zeit doppelt trifft', cdrPct: ' % kürzere Abklingzeiten',
    guardCh: ' % Chance auf einen Schild (8 % deiner Gesundheit), wenn du getroffen wirst', dodgeHealPct: ' % Gesundheit, wenn du ausweichst',
    magicDrPct: ' % weniger Schaden durch Zauber', bossDrPct: ' % weniger Schaden durch Elite & Bosse',
    cheatPct: ' % Gesundheit behalten statt besiegt zu werden (alle 3 Min.)',
    // Eigenheiten einzelner Bäume
    twoHPct: ' % Waffenschaden mit Zweihandwaffe', dualPct: ' % Waffenschaden mit zwei Waffen', shieldHPct: ' % Schaden mit angelegtem Schild', armorAp: ' % deiner Rüstung als Angriffskraft', spiSp: ' % deiner Willenskraft als Zaubermacht',
    hpSp: ' % deiner Gesundheit als Zaubermacht', fifthPct: ' % Schaden mit jedem fünften Treffer', castShieldPct: ' % der Gesundheit als Schild bei jeder eingesetzten Fähigkeit', counterCh: ' % Chance auf einen Gegenschlag, wenn du getroffen wirst',
    resDmgPct: ' % Schaden im Höchstfall, je voller dein Mana ist', dotSpread: ' % Chance, dass Schaden über Zeit nach einem Sieg auf den nächsten Gegner überspringt', petShare: ' % deines erlittenen Schadens fängt dein Begleiter ab', petHastePct: ' % Angriffstempo des Begleiters',
    petTwin: ' % Schaden durch einen zweiten Begleiter, der mitkämpft', critBuild: ' % kritische Trefferchance je Treffer, der nicht kritisch war (bis zum nächsten kritischen)', comboKeepCh: ' % Chance je verbrauchtem Combopunkt, ihn zu behalten',
    comboStart: ' Combopunkte zu Kampfbeginn', stunPct: ' % Schaden gegen betäubte, eingefrorene oder festgehaltene Gegner', openStun: ' Sek. Betäubung der Gegner zu Kampfbeginn', manaShieldPct: ' % des erlittenen Schadens zahlt dein Mana',
    healDmgPct: ' % deiner Heilung trifft den Gegner als Schaden', overShieldPct: ' % der überschüssigen Heilung wird zum Schild', shieldDmgPct: ' % Schaden, solange ein Schild auf dir liegt', instCritCh: ' % Chance nach einem kritischen Treffer, dass der nächste Zauber sofort wirkt',
    venomPct: ' % des Waffenschadens zusätzlich als Gift (6 Sek.)', openCrit: ' Sek. lang sind alle Treffer zu Kampfbeginn kritisch', execAt: ' % früher', secondWind: ' % Gesundheit sofort, wenn du unter 30 % fällst (alle 60 Sek.)',
    extraDouble: ' % Chance, dass ein Zusatzangriff gleich zweimal trifft', perDotPct: ' % Schaden je Schaden über Zeit auf dem Gegner', echoFull: ' % mehr Grundstärke der Zauber-Echos', clearDmgPct: ' % Schaden mit Freizaubern',
    stunHitCh: ' % Chance, dass ein Zauber den Gegner 3 Sek. einfriert (höchstens alle 12 Sek.)', chaosPct: ' % Schaden im Höchstfall, bei jedem Treffer neu ausgewürfelt', eclipsePct: ' % Schaden oder kritische Trefferchance, alle 8 Sek. im Wechsel',
    enchPct: ' % Wirkung deiner Verzauberungen', gemPct: ' % Wirkung deiner Edelsteine',
    hotPct: ' % Schaden, solange Heilung über Zeit auf dir wirkt', hpRegPct: ' % deiner Gesundheit alle 5 Sek. im Kampf geheilt', dodgeDmgPct: ' % Schaden für 6 Sek., nachdem du ausgewichen bist'
  };
  // Wirkungen, die ein ganzer Satz besser beschreibt als eine Zahl
  const FX_TEXT = {
    costPct: v => v < 0 ? `${G.dec(-v, 0)} % höhere Kosten` : `${G.dec(v, v % 1 ? 1 : 0)} % geringere Kosten`,
    comboStart: v => `Kämpfe beginnen mit ${v} ${v === 1 ? 'Combopunkt' : 'Combopunkten'}`,
    execAt: v => `Hinrichten geht schon ab ${20 + v} % Gesundheit des Gegners`, ohAbility: () => 'Jede Wutfähigkeit schlägt zusätzlich mit der Nebenhand zu', extraChain: () => 'Zusatzangriffe können weitere Zusatzangriffe auslösen'
  };
  // Kein Plus vor Wirkungen wie „5 % geringere Kosten“ oder „3 % Chance auf …“
  const FX_PLAIN = /^\s(%|Min\.)\s(geringere|kürzere|weniger|schnellere|größerer|des |der |deiner |deines |Chance|Gesundheit |Schaden durch |früher)|^\sSek\./;
  G.fxDesc = (fx, mult = 1) => {
    const out = [];
    for (const k in fx) {
      const v = fx[k] * mult;
      if (k === 'grant') { const a = G.ABIL[fx[k]]; out.push(`Neue Fähigkeit <b>${a.n}</b>: ${a.d || ''}`); continue; }
      if (k.startsWith('ab_')) { const a = G.ABIL[k.slice(3)]; out.push(`+${G.dec(v, Number.isInteger(v) ? 0 : 1)} % Wirkung von ${a ? a.n : k}`); continue; }
      if (FX_TEXT[k]) { out.push(FX_TEXT[k](v)); continue; }
      const lab = G.FX_LABEL[k] || ' ' + ((G.STAT_N || {})[k] || k);
      const less = v < 0 && /\s((erlittener|verursachter)\sSchaden|Begleiterschaden|Tempo)$/.test(lab), flat = !G.FX_LABEL[k] && Math.abs(v) >= 5;
      const n = G.dec(less ? -v : v, flat || Number.isInteger(+(+v).toFixed(1)) ? 0 : 1);
      out.push(less ? `${n}${lab.replace(/%\s/, '% weniger ')}` : `${v > 0 && !FX_PLAIN.test(lab) ? '+' : ''}${n}${lab}`);
    }
    return out.join(', ');
  };
})(window.G);
