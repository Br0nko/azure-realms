// Wahlfähigkeiten: je Klasse weitere Fähigkeiten für das Zauberbuch, jede mit eigener Aufgabe.
// Sie belegen immer einen Platz der Leiste, damit die Wahl zählt. Felder wie in data_classes.js
(function (G) {
  const A = G.ABIL;
  // Neue Fähigkeiten eintragen und vor „before“ in die Kampfreihenfolge der Klasse einfügen
  const add = (cls, before, list) => {
    const abil = G.CLASSES[cls].abil;
    list.forEach(a => { a.cls = cls; a.opt = 1; A[a.id] = a; });
    abil.splice(abil.indexOf(before), 0, ...list.map(a => a.id));
  };
  // Schübe setzt die Automatik nur ein, wenn der Kampf noch lange genug dauert
  const early = c => c.mobP() > 0.5;

  add('warrior', 'exec', [
    { id: 'charge', n: 'Sturmangriff', i: '🐂', lvl: 8, cd: 20, gcd: 0, use: c => c.mobP() > 0.85, fx: c => { c.gain(15); c.debuff('charge', 2, { stun: 1 }); }, d: 'Eröffnung: betäubt den Gegner 2 Sek. und erzeugt 15 Wut.' },
    { id: 'reck', n: 'Tollkühnheit', i: '👹', lvl: 46, cd: 120, gcd: 0, use: early, fx: c => c.buff('reck', 12, { critAdd: 30, dmgTakenPct: 15 }), d: '12 Sek. lang triffst du viel öfter kritisch, steckst aber auch mehr ein.' },
    { id: 'sunder', n: 'Rüstung zerreißen', i: '🪓', lvl: 16, r: 10, use: c => !c.mobHas('sunder') && c.mobP() > 0.4, fx: c => { c.phys(5 + 2 * c.L); c.debuff('sunder', 25, { dmgTakenPct: 12 }); }, d: 'Der Gegner erleidet 25 Sek. lang 12 % mehr Schaden.' },
    { id: 'victory', n: 'Siegesrausch', i: '🏅', lvl: 14, r: 10, cd: 12, fx: c => { c.phys(c.ap() * 0.25 + 8 + 3 * c.L); c.heal(c.maxHp() * 0.06, 0); }, d: 'Schlag, der dich um 6 % deiner Gesundheit heilt.' },
    { id: 'over', n: 'Überwältigen', i: '🤺', lvl: 12, r: 5, cd: 8, fx: c => c.weap(1, 2 + 2 * c.L), d: 'Billiger, schneller Waffenschlag.' },
    { id: 'bstorm', n: 'Klingensturm', i: '🌪️', lvl: 40, r: 25, cd: 30, use: c => c.mobP() > 0.3, fx: c => c.all(() => c.weap(2.4, 5 * c.L)), d: 'Gewaltiger Rundumschlag mit 240 % Waffenschaden gegen alle Gegner.' }
  ]);

  add('paladin', 'hshock', [
    { id: 'lay', n: 'Handauflegung', i: '🤲', lvl: 16, cd: 240, gcd: 0, use: c => c.hpP() < 0.3, fx: c => c.heal(c.maxHp() * 0.6, 0), d: 'Heilt sofort 60 % deiner Gesundheit.' },
    { id: 'wings', n: 'Zornige Vergeltung', i: '👼', lvl: 40, cd: 90, gcd: 0, use: early, fx: c => c.buff('wings', 18, { dmgPct: 30 }), d: '+30 % Schaden für 18 Sek.' },
    { id: 'raura', n: 'Aura der Vergeltung', i: '💫', lvl: 24, m: 0.06, use: c => !c.has('raura'), fx: c => c.buff('raura', 60, { dmgTakenPct: -6 }, null, { onTaken: c => c.spell(4 + 2.2 * c.L, 0.12, 'holy', 'Aura der Vergeltung') }), d: 'Eine Minute lang trifft jeden Angreifer Heiligschaden, und du erleidest 6 % weniger.' },
    { id: 'exor', n: 'Exorzismus', i: '📿', lvl: 12, m: 0.1, cd: 12, fx: c => c.spell(12 + 7.5 * c.L, 0.5, 'holy'), d: 'Sofortiger, schwerer Heiligschaden.' },
    { id: 'dstorm', n: 'Göttlicher Sturm', i: '🌠', lvl: 32, m: 0.1, cd: 10, fx: c => { c.all(() => c.weap(1.1, 5 + 1.5 * c.L)); c.heal(c.maxHp() * 0.03, 0); }, d: 'Waffenschaden an allen Gegnern, heilt dich um 3 % deiner Gesundheit.' },
    { id: 'hwrath', n: 'Heiliger Zorn', i: '🌤️', lvl: 28, m: 0.12, cd: 20, use: c => c.mobP() > 0.3, fx: c => c.all(() => { c.spell(10 + 5 * c.L, 0.3, 'holy'); c.debuff('hwrath', 3, { stun: 1 }); }), d: 'Heiligschaden an allen Gegnern, betäubt sie für 3 Sek.' }
  ]);

  add('hunter', 'sting', [
    { id: 'deter', n: 'Abschreckung', i: '🦔', lvl: 30, cd: 35, gcd: 0, use: c => c.hpP() < 0.8, fx: c => c.buff('deter', 10, { dodgeAdd: 30, dmgTakenPct: -55 }), d: '10 Sek. lang 55 % weniger Schaden und +30 % Ausweichen.' },
    { id: 'rfire', n: 'Schnellfeuer', i: '🔫', lvl: 26, cd: 90, gcd: 0, use: early, fx: c => c.buff('rfire', 15, { hastePct: 35 }), d: '+35 % Tempo für 15 Sek.' },
    { id: 'kshot', n: 'Tödlicher Schuss', i: '☠️', lvl: 38, m: 0.07, cd: 6, use: c => c.mobP() < 0.2, fx: c => c.ranged(2.4, 20 + 8 * c.L), d: 'Schwerer Schuss gegen Gegner unter 20 % Gesundheit.' },
    { id: 'conc', n: 'Erschütternder Schuss', i: '🥊', lvl: 12, m: 0.05, cd: 12, fx: c => { c.ranged(1, 5 + 2.5 * c.L); c.debuff('conc', 10, { mobDmgPct: -15 }); }, d: 'Schuss, nach dem der Gegner 10 Sek. lang 15 % schwächer zuschlägt.' },
    { id: 'kcmd', n: 'Tötungsbefehl', i: '🐾', lvl: 22, m: 0.06, cd: 10, fx: c => { c.phys(c.rap() * 0.22 + 8 + 3.5 * c.L); c.buff('kcmd', 5, { petPct: 40 }); }, d: 'Dein Begleiter springt den Gegner an und wütet 5 Sek. weiter (+40 % Schaden).' },
    { id: 'trap', n: 'Sprengfalle', i: '🧨', lvl: 16, m: 0.08, cd: 20, use: c => c.mobP() > 0.3, fx: c => c.all(() => c.dot('trap', 14 + 10 * c.L + c.rap() * 0.25, 10, 'fire')), d: 'Alle Gegner brennen 10 Sek. lang.' }
  ]);

  add('rogue', 'rupt', [
    { id: 'feint', n: 'Finte', i: '🎭', lvl: 16, e: 15, cd: 20, gcd: 0, use: c => c.hpP() < 0.85, fx: c => c.buff('feint', 8, { dmgTakenPct: -50 }), d: '8 Sek. lang 50 % weniger erlittener Schaden.' },
    { id: 'dance', n: 'Schattentanz', i: '🕺', lvl: 46, cd: 90, gcd: 0, use: early, fx: c => c.buff('dance', 10, { critAdd: 30 }), d: '+30 % kritische Trefferchance für 10 Sek.' },
    { id: 'adren', n: 'Adrenalinrausch', i: '💉', lvl: 40, cd: 90, gcd: 0, use: c => c.res() < 40 && c.mobP() > 0.4, fx: c => { c.gain(50); c.buff('adren', 12, { hastePct: 10 }); }, d: 'Sofort 50 Energie und +10 % Tempo für 12 Sek.' },
    { id: 'crims', n: 'Blutroter Sog', i: '🍷', lvl: 26, e: 15, cp: 2, use: c => c.hpP() < 0.75 && !c.has('crims'), fx: c => { const n = c.useCp(); c.hot('crims', c.maxHp() * 0.08 * n, 10); }, d: 'Verbraucht Combopunkte: heilt 8 % deiner Gesundheit je Punkt über 10 Sek.' },
    { id: 'kidney', n: 'Nierenhieb', i: '👊', lvl: 30, e: 25, cp: 3, cd: 20, use: c => c.mobP() > 0.35, fx: c => { const n = c.useCp(); c.phys((8 + 4 * c.L) * n); c.debuff('kidney', 1 + n * 0.8, { stun: 1 }); }, d: 'Verbraucht Combopunkte: Schaden und Betäubung, länger mit mehr Punkten.' },
    { id: 'venomb', n: 'Giftklinge', i: '🧪', lvl: 12, e: 25, use: c => !c.mobHas('venomb') && c.mobP() > 0.3, fx: c => { c.dot('venomb', 10 + 9 * c.L + c.ap() * 0.3, 12, 'nature'); c.addCp(1); }, d: 'Vergiftet den Gegner 12 Sek. lang, erzeugt einen Combopunkt.' }
  ]);

  add('priest', 'swp', [
    { id: 'psup', n: 'Schmerzunterdrückung', i: '🕊️', lvl: 42, cd: 60, gcd: 0, use: c => c.hpP() < 0.6, fx: c => c.buff('psup', 10, { dmgTakenPct: -60 }), d: '10 Sek. lang 60 % weniger erlittener Schaden.' },
    { id: 'fiend', n: 'Schattengeist', i: '👤', lvl: 36, cd: 120, gcd: 0, use: early, fx: c => { c.dot('fiend', 30 + 16 * c.L + c.sp() * 1.2, 15, 'shadow'); c.gain(c.maxRes() * 0.15); }, d: 'Ein Geist greift 15 Sek. lang an und bringt dir 15 % Mana zurück.' },
    { id: 'scream', n: 'Psychischer Schrei', i: '🗣️', lvl: 18, m: 0.06, cd: 25, use: c => c.hpP() < 0.8 && c.mobP() > 0.2, fx: c => c.all(() => c.debuff('scream', 6, { stun: 1 })), d: 'Alle Gegner fliehen 6 Sek. lang.' },
    { id: 'vtouch', n: 'Vampirberührung', i: '🦇', lvl: 28, m: 0.05, cast: 1.5, use: c => !c.mobHas('vtouch') && c.mobP() > 0.3, fx: c => { c.dot('vtouch', 10 + 9 * c.L + c.sp() * 1.2, 15, 'shadow', { ls: 0.3 }); c.gain(c.maxRes() * 0.04); }, d: 'Schattenschaden über 15 Sek., heilt dich um 30 % davon und bringt dir 4 % Mana zurück.' },
    { id: 'hfire', n: 'Heiliges Feuer', i: '🔥', lvl: 14, m: 0.11, cast: 2, cd: 10, fx: c => { c.spell(10 + 7 * c.L, 0.65, 'holy'); c.dot('hfire', 5 + 2 * c.L + c.sp() * 0.2, 8, 'holy'); }, d: 'Heiligschaden, der 8 Sek. nachbrennt.' },
    { id: 'swd', n: 'Schattenwort: Tod', i: '⚰️', lvl: 32, m: 0.08, cd: 10, use: c => c.hpP() > 0.5, fx: c => { c.spell(14 + 7 * c.L, 0.5, 'shadow'); c.loseHp(c.maxHp() * 0.02); }, d: 'Sofortiger, schwerer Schattenschaden, kostet dich 2 % deiner Gesundheit.' }
  ]);

  add('shaman', 'chain', [
    { id: 'stoneskin', n: 'Steinhauttotem', i: '🧱', lvl: 16, m: 0.06, cd: 20, use: c => !c.has('stoneskin') && c.hpP() < 0.85, fx: c => c.buff('stoneskin', 12, { dmgTakenPct: -20 }), d: '12 Sek. lang 20 % weniger erlittener Schaden.' },
    { id: 'hero', n: 'Heldentum', i: '🥁', lvl: 46, cd: 180, gcd: 0, use: early, fx: c => c.buff('hero', 20, { hastePct: 30 }), d: '+30 % Tempo für 20 Sek.' },
    { id: 'wolves', n: 'Geisterwölfe', i: '🐺', lvl: 34, cd: 90, gcd: 0, use: early, fx: c => c.dot('wolves', 30 + 20 * c.L + (c.ap() + c.sp()) * 0.8, 15, 'phys', { ls: 0.3 }), d: 'Zwei Wölfe reißen den Gegner 15 Sek. lang und heilen dich um 30 % des Schadens.' },
    { id: 'lavab', n: 'Lavaeruption', i: '🌋', lvl: 26, m: 0.05, cast: 1.5, cd: 8, fx: c => { const x = c.mobHas('fshock') ? 1.35 : 1; c.spell((14 + 8.5 * c.L) * x, 0.8 * x, 'fire'); }, d: 'Feuerschaden, 35 % stärker gegen Ziele mit Flammenschock.' },
    { id: 'llash', n: 'Lavapeitsche', i: '🏏', lvl: 28, m: 0.05, cd: 8, fx: c => c.weap(1.4, 8 + 2.5 * c.L), d: 'Glühender Waffenschlag mit 140 % Schaden. Gut für den Nahkampf.' },
    { id: 'frshock', n: 'Frostschock', i: '❄️', lvl: 14, m: 0.05, cd: 6, fx: c => { c.spell(8 + 5.6 * c.L, 0.42, 'frost'); c.debuff('frshock', 8, { mobDmgPct: -15 }); }, d: 'Frostschaden, der Gegner schlägt 8 Sek. lang 15 % schwächer zu.' }
  ]);

  add('mage', 'aex', [
    { id: 'iceblock', n: 'Eisblock', i: '🏔️', lvl: 30, cd: 90, gcd: 0, use: c => c.hpP() < 0.4, fx: c => c.buff('iceblock', 7, { dmgTakenPct: -90 }), d: '7 Sek. lang 90 % weniger erlittener Schaden.' },
    { id: 'mirror', n: 'Spiegelbilder', i: '🪞', lvl: 40, cd: 120, gcd: 0, use: early, fx: c => { c.dot('mirror', 30 + 15 * c.L + c.sp() * 1.2, 20, 'arcane'); c.debuff('mirror', 20, { mobDmgPct: -10 }); }, d: 'Abbilder von dir greifen 20 Sek. lang an und lenken den Gegner ab.' },
    { id: 'combust', n: 'Einäscherung', i: '♨️', lvl: 46, cd: 120, gcd: 0, use: early, fx: c => c.buff('combust', 12, { spellCritAdd: 30 }), d: '+30 % kritische Trefferchance mit Zaubern für 12 Sek.' },
    { id: 'lbomb', n: 'Lebende Bombe', i: '🧨', lvl: 28, m: 0.12, use: c => !c.mobHas('lbomb') && c.mobP() > 0.3, fx: c => c.dot('lbomb', 12 + 11 * c.L + c.sp() * 1.5, 12, 'fire'), d: 'Der Gegner brennt 12 Sek. lang.' },
    { id: 'cone', n: 'Kältekegel', i: '🌬️', lvl: 24, m: 0.1, cd: 10, fx: c => c.all(() => { c.spell(9 + 5.5 * c.L, 0.42, 'frost'); c.debuff('cone', 8, { mobDmgPct: -15 }); }), d: 'Frostschaden an allen Gegnern, die 8 Sek. lang 15 % schwächer zuschlagen.' },
    { id: 'lance', n: 'Eislanze', i: '🔹', lvl: 22, m: 0.06, cd: 4, use: c => c.mobHas('chill') || c.mobHas('nova') || c.mobHas('cone'), fx: c => { const x = c.mobHas('nova') ? 2 : 1; c.spell((8 + 4.5 * c.L) * x, 0.4 * x, 'frost'); }, d: 'Sofortiger Frostschaden gegen unterkühlte Gegner, doppelt gegen eingefrorene.' }
  ]);

  add('warlock', 'corr', [
    { id: 'pact', n: 'Dunkler Pakt', i: '🛡️', lvl: 18, cd: 40, gcd: 0, use: c => c.hpP() < 0.75 && !c.has('pact'), fx: c => c.buff('pact', 20, {}, null, { absorb: 40 + 32 * c.L + c.sp() * 0.8 }), d: 'Ein Schild aus Schatten fängt Schaden ab.' },
    { id: 'infernal', n: 'Höllenbestie', i: '☄️', lvl: 44, cd: 120, gcd: 0, use: early, fx: c => c.all(() => c.dot('infernal', 30 + 18 * c.L + c.sp() * 1.4, 20, 'fire')), d: 'Eine Bestie stürzt vom Himmel und verbrennt 20 Sek. lang alle Gegner.' },
    { id: 'coil', n: 'Todesgriff', i: '🖐️', lvl: 36, m: 0.08, cd: 30, use: c => c.hpP() < 0.8, fx: c => { const d = c.spell(20 + 9 * c.L, 0.7, 'shadow'); if (d > 0) c.heal(d, 0); c.debuff('coil', 4, { stun: 1 }); }, d: 'Schattenschaden, der dich heilt und den Gegner 4 Sek. lähmt.' },
    { id: 'cweak', n: 'Fluch der Schwäche', i: '🥀', lvl: 12, m: 0.05, use: c => !c.mobHas('cweak') && c.mobP() > 0.4, fx: c => c.debuff('cweak', 40, { mobDmgPct: -18 }), d: 'Der Gegner schlägt 40 Sek. lang 18 % schwächer zu.' },
    { id: 'haunt', n: 'Heimsuchung', i: '🫥', lvl: 26, m: 0.1, cast: 1.5, cd: 10, fx: c => { c.spell(10 + 6.5 * c.L, 0.6, 'shadow'); c.debuff('haunt', 12, { dmgTakenPct: 10 }); }, d: 'Schattenschaden, danach erleidet der Gegner 12 Sek. lang 10 % mehr.' },
    { id: 'sburn', n: 'Schattenbrand', i: '🌘', lvl: 22, m: 0.1, cd: 8, use: c => c.mobP() < 0.25, fx: c => c.spell(20 + 11 * c.L, 0.85, 'shadow'), d: 'Schwerer Sofortschaden gegen Gegner unter 25 % Gesundheit.' }
  ]);

  add('druid', 'mangle', [
    { id: 'bark', n: 'Baumrinde', i: '🌳', lvl: 26, cd: 45, gcd: 0, form: 'caster', use: c => c.hpP() < 0.75, fx: c => c.buff('bark', 10, { dmgTakenPct: -45 }), d: '10 Sek. lang 45 % weniger erlittener Schaden.' },
    { id: 'sfall', n: 'Sternenregen', i: '🌠', lvl: 38, m: 0.12, cd: 60, form: 'caster', use: c => c.mobP() > 0.4, fx: c => c.all(() => c.dot('sfall', 25 + 11 * c.L + c.sp() * 0.9, 10, 'arcane')), d: 'Sterne regnen 10 Sek. lang auf alle Gegner.' },
    { id: 'swarm', n: 'Insektenschwarm', i: '🐝', lvl: 14, m: 0.08, form: 'caster', use: c => !c.mobHas('swarm') && c.mobP() > 0.3, fx: c => { c.dot('swarm', 8 + 9 * c.L + c.sp() * 1.2, 14, 'nature'); c.debuff('swarm', 14, { mobDmgPct: -5 }); }, d: 'Naturschaden über 14 Sek., der Gegner schlägt etwas schwächer zu.' },
    { id: 'tfury', n: 'Tigerfuror', i: '🐅', lvl: 24, cd: 30, gcd: 0, form: 'cat', use: c => c.res() < 45, fx: c => { c.gain(40); c.buff('tfury', 6, { physPct: 10 }); }, d: 'Katze: sofort 40 Energie und +10 % Schaden für 6 Sek.' },
    { id: 'maim', n: 'Verstümmeln', i: '🦴', lvl: 36, e: 30, cp: 3, cd: 20, form: 'cat', use: c => c.mobP() > 0.35, fx: c => { const n = c.useCp(); c.phys((8 + 4 * c.L) * n); c.debuff('maim', 1 + n * 0.8, { stun: 1 }); }, d: 'Katze: verbraucht Combopunkte für Schaden und Betäubung.' },
    { id: 'shred', n: 'Schreddern', i: '🐾', lvl: 28, e: 45, form: 'cat', use: c => c.res() >= 70, fx: c => { c.weap(1.8, 8 + 3.2 * c.L); c.addCp(1); }, d: 'Katze: kräftiger Hieb mit 180 % Waffenschaden, erzeugt einen Combopunkt.' },
    { id: 'bash', n: 'Tatzenhieb', i: '🥊', lvl: 24, r: 10, cd: 45, form: 'bear', use: c => c.mobP() > 0.4, fx: c => c.debuff('bash', 4, { stun: 1 }), d: 'Bär: betäubt den Gegner 4 Sek. lang.' },
    { id: 'lacer', n: 'Aufschlitzen', i: '🩸', lvl: 26, r: 15, form: 'bear', use: c => !c.mobHas('lacer') && c.mobP() > 0.3, fx: c => c.dot('lacer', 10 + 5.5 * c.L + c.ap() * 0.15, 15, 'phys'), d: 'Bär: tiefe Wunde, die 15 Sek. lang blutet.' },
    { id: 'thrash', n: 'Hauen', i: '🌀', lvl: 34, r: 20, cd: 8, form: 'bear', fx: c => c.all(() => { c.phys(12 + 4 * c.L + c.ap() * 0.15); c.debuff('thrash', 10, { mobDmgPct: -8 }); }), d: 'Bär: trifft alle Gegner, die 10 Sek. lang 8 % schwächer zuschlagen.' }
  ]);
  add('druid', 'wrath', [
    { id: 'starfire', n: 'Sternenfeuer', i: '⭐', lvl: 20, m: 0.1, cast: 3, form: 'caster', use: c => c.mobHas('mf'), fx: c => c.spell(14 + 10.5 * c.L, 1, 'arcane'), d: 'Schwerer Arkanschaden gegen Gegner, auf denen Mondfeuer brennt.' }
  ]);

  // Voraussetzung, die in der Liste dabeisteht
  Object.entries({ exec: 'unter 20 % Gesundheit des Gegners', how: 'unter 20 % Gesundheit des Gegners', kshot: 'unter 20 % Gesundheit des Gegners', sburn: 'unter 25 % Gesundheit des Gegners', lance: 'nur gegen Unterkühlte', starfire: 'nur mit Mondfeuer', confl: 'nur mit Feuerbrand' }).forEach(([id, t]) => { A[id].need = t; });

  // ---------- Art einer Fähigkeit (ordnet das Zauberbuch) ----------
  G.AB_ROLES = [['atk', '⚔️ Angriff'], ['burst', '🔥 Schub'], ['safe', '🛡️ Schutz und Heilung'], ['ctrl', '⛓️ Schwächen und Betäuben']];
  const ROLE = {};
  [['burst', 'bw cb flurry snd pi em ap bloodrage enrage evo mtide tap reck wings rfire adren dance fiend wolves hero mirror combust infernal sfall tfury bstorm bshout'],
    ['safe', 'hl shield evas heal pws renew well wave barrier mshield drain hb swiftmend rejuv victory lay raura deter feint crims psup stoneskin iceblock pact coil bark'],
    ['ctrl', 'hoj mark nova fear roots tclap demo charge sunder conc kidney scream hwrath cweak maim bash frshock cone thrash']]
    .forEach(([r, l]) => l.split(' ').forEach(id => { ROLE[id] = r; }));
  G.abRole = id => ROLE[id] || 'atk';
})(window.G);
