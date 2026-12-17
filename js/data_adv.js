// Abenteuer: Begegnungen unterwegs, Tiefe Stollen, Prüfungen nach der Wiedergeburt
(function (G) {
  const mod = k => (((G.S && G.S.mod[k]) || 0) / 100);

  // ---------- Begegnungen unterwegs ----------
  // Tauchen beim Reisen durch Gebiete auf. Der Kampf läuft weiter, ohne Antwort verschwinden sie ohne Folgen
  // Begegnungen gestärkt: häufiger, Lohn ×1,6, Rohstoffe ×1,5, Wirkungen 5 Min. länger
  G.ENC_FIRST = 120; G.ENC_WAIT = 270; G.ENC_P = 0.15; G.ENC_TIME = 60; G.ENC_X = 1.6;
  const gold = (ch, L, x) => { const v = Math.max(1, Math.round(G.mobMoney(L) * x * G.ENC_X * G.rnd(0.85, 1.2) * (1 + mod('goldPct')))); G.acc.money += v; G.stat('gold', v); G.C.ses.money += v; return G.money(v); };
  const xp = (ch, L, x) => { const v = Math.max(1, Math.round(G.mobXp(ch.level, Math.max(L, ch.level - 2)) * x * G.ENC_X)); G.gainXp(ch, v); return `${G.fmt(v)} EP`; };
  const mat = (ch, L, pre, n) => { const id = pre + G.tier(L); n = Math.round(n * 1.5); G.addMat(id, n); return `${n}× ${G.MATS[id].n}`; };
  const rep = (ch, n) => { G.gainRep(G.repFor(ch), n); return `${n} Ruf`; };
  const item = (ch, L, q) => { const it = G.fitItem(ch, { ilvl: L + (q >= 3 ? 4 : 2) + (ch.prestige || 0) * 2, q }); G.gainItem(ch, it); return `<span class="q${it.q}">${G.esc(it.n)}</span>`; };
  const chest = (ch, L, t) => (G.addChest(t, L, {}) ? G.CHESTS[t].n : gold(ch, L, G.CHESTS[t].gold * 0.6));
  const buff = (ch, i, n, fx, min = 10) => { min += 5; ch.encB = { i, n, fx, t: min * 60 }; G.recalc(); return `${n}: ${G.fxDesc(fx)} für ${min} Min.`; };
  const foe = (n, rew) => { G.C.encFoe = { n, rew }; };
  const hurt = p => { G.C.hp = Math.max(1, G.C.hp - G.S.hp * p); };
  const RIDDLE = [
    ['Ich habe Städte, aber keine Häuser, und Flüsse ohne Wasser. Was bin ich?', ['Eine Landkarte', 'Ein Traum', 'Ein Spiegel'], 0],
    ['Je mehr du von mir wegnimmst, desto größer werde ich.', ['Ein Schatten', 'Ein Loch', 'Ein Hunger'], 1],
    ['Ich laufe den ganzen Tag und komme nie aus meinem Bett.', ['Ein Esel', 'Die Sonne', 'Ein Bach'], 2],
    ['Wer mich macht, braucht mich nicht. Wer mich kauft, will mich nicht. Wer mich hat, weiß es nicht.', ['Ein Sarg', 'Ein Gift', 'Ein Schwert'], 0],
    ['Ich spreche jede Sprache, aber nur, wenn du zuerst rufst.', ['Ein Buch', 'Ein Echo', 'Ein Rabe'], 1]
  ];
  // Antworten: t Text, d Aussicht, c Kosten in Gold (Vielfaches eines Siegs), m benötigte Waren, f Wirkung → Ergebnistext
  G.ENC = [
    { id: 'bote', i: '📨', n: 'Verwundeter Bote', x: 'Ein Bote lehnt an einem Baum und hält dir einen blutigen Brief hin. „Er muss heute noch ankommen.“', o: [
      { t: 'Seine Wunden versorgen', d: 'Mehr Erfahrung für 15 Min.', f: (ch, L) => `Er dankt dir mit einem Rat. ${buff(ch, '📨', 'Rat des Boten', { xpPct: 15 })}` },
      { t: 'Den Brief überbringen', d: 'Erfahrung und Ruf', f: (ch, L) => `Der Brief kommt rechtzeitig an. +${xp(ch, L, 7)}, +${rep(ch, 100)}.` }] },
    { id: 'karren', i: '🛒', n: 'Umgestürzter Karren', x: 'Ein Karren liegt im Graben, die Ladung ist verstreut. Niemand ist zu sehen.', o: [
      { t: 'Auf den Besitzer warten', d: 'Sicherer Lohn', f: (ch, L) => `Der Händler kommt zurück und zahlt dir ${gold(ch, L, 14)}.` },
      { t: 'Die Ladung durchsuchen', d: 'Truhe oder Hinterhalt', f: (ch, L) => { if (G.chance(0.6)) return `Unter der Plane steht eine Truhe: ${chest(ch, L, G.chance(0.3) ? 'silver' : 'wood')}.`; foe('Wegelagerer im Hinterhalt', 'chest'); return 'Eine Falle! Ein Wegelagerer greift gleich an. Besiegst du ihn, gehört die Truhe dir.'; } }] },
    { id: 'schrein', i: '⛩️', n: 'Alter Schrein', x: 'Zwischen den Steinen glimmt ein vergessener Schrein. Du darfst eine Bitte äußern.', o: [
      { t: 'Um Stärke bitten', d: 'Mehr Schaden für 15 Min.', f: ch => buff(ch, '⛩️', 'Segen der Stärke', { dmgPct: 15 }) },
      { t: 'Um Schutz bitten', d: 'Mehr Gesundheit für 15 Min.', f: ch => buff(ch, '⛩️', 'Segen des Schutzes', { hpPct: 18, dmgTakenPct: -6 }) },
      { t: 'Um Glück bitten', d: 'Mehr Beute für 15 Min.', f: ch => buff(ch, '⛩️', 'Segen des Glücks', { dropPct: 35, goldPct: 25 }) }] },
    { id: 'amulett', i: '📿', n: 'Verlorenes Amulett', x: 'Im Gras liegt ein Amulett mit einem eingravierten Namen. Das nächste Dorf ist nicht weit.', o: [
      { t: 'Zurückbringen', d: 'Ruf und Erfahrung', f: (ch, L) => `Eine alte Frau schließt es in die Arme. +${rep(ch, 250)}, +${xp(ch, L, 3)}.` },
      { t: 'Verkaufen', d: 'Gold', f: (ch, L) => `Ein Händler gibt dir ${gold(ch, L, 18)}.` }] },
    { id: 'feld', i: '🌿', n: 'Wilder Kräuterhang', x: 'Ein ganzer Hang voller Heilkräuter, unberührt. Aber es dämmert schon.', o: [
      { t: 'Kräuter sammeln', d: 'Kräuter, mit Kräuterkunde doppelt', f: (ch, L) => `Du sammelst ${mat(ch, L, 'herb', ch.prof.herb !== undefined ? 14 : 7)}.` },
      { t: 'Einen Sud kochen', d: 'Schnellere Rast für 15 Min.', f: ch => buff(ch, '🍵', 'Kräutersud', { restPct: 60, regenPct: 25 }) }] },
    { id: 'spalte', i: '⛏️', n: 'Glitzernde Felsspalte', x: 'Tief in einer Spalte funkelt etwas. Der Fels darüber sieht nicht sehr fest aus.', o: [
      { t: 'Vorsichtig am Rand schürfen', d: 'Erz, mit Bergbau doppelt', f: (ch, L) => `Du schlägst ${mat(ch, L, 'ore', ch.prof.mining !== undefined ? 14 : 7)} heraus.` },
      { t: 'Tief hineingreifen', d: 'Edelstein oder Schrammen', f: (ch, L) => { if (L >= 20 ? G.chance(0.55) : G.chance(0.6)) { if (L < 20) return `Ein Beutel mit Münzen! ${gold(ch, L, 20)}.`; const id = 'gem_' + G.gemFor(ch) + (L >= 58 ? 3 : L >= 40 ? 2 : 1); G.addMat(id, 1); return `Du ziehst einen Stein heraus: ${G.MATS[id].n}.`; } hurt(0.3); return 'Der Fels rutscht nach. Du kommst mit Schrammen davon.'; } }] },
    { id: 'duell', i: '🤺', n: 'Fremder Kämpfer', x: '„Du siehst aus, als könntest du kämpfen“, ruft jemand vom Wegrand. „Zeig es mir.“', o: [
      { t: 'Das Duell annehmen', d: 'Starker Gegner, gute Ausrüstung', f: () => { foe('Fremder Kämpfer', 'item'); return 'Der Fremde zieht seine Klinge. Er wartet am Ende deines Weges.'; } },
      { t: 'Gemeinsam üben', d: 'Mehr kritische Treffer für 15 Min.', f: ch => buff(ch, '🤺', 'Frisch geübt', { critAdd: 5, spellCritAdd: 2 }) }] },
    { id: 'hoehle', i: '🕳️', n: 'Dunkler Eingang', x: 'Hinter einem Wasserfall öffnet sich eine Höhle. Etwas atmet darin.', o: [
      { t: 'Hineingehen', d: 'Starker Gegner bewacht eine Silbertruhe', f: () => { foe('Wächter der Höhle', 'silver'); return 'Du ziehst deine Waffe und gehst hinein. Der Wächter hat dich bemerkt.'; } },
      { t: 'Den Eingang melden', d: 'Gold und Ruf', f: (ch, L) => `Die Wachen danken dir für den Hinweis: ${gold(ch, L, 8)}, +${rep(ch, 120)}.` }] },
    { id: 'koechin', i: '🍲', n: 'Reisende Köchin', x: 'Über einem kleinen Feuer brodelt ein Kessel. Es riecht wunderbar.', o: [
      { t: 'Einen Teller kaufen', d: 'Mehr Gesundheit und Tempo für 20 Min.', c: 4, f: ch => `Der Eintopf wärmt von innen. ${buff(ch, '🍲', 'Kräftiger Eintopf', { hpPct: 10, hastePct: 5 }, 15)}` },
      { t: 'Beim Kochen helfen', d: 'Erfahrung', f: (ch, L) => `Du lernst ein paar Kniffe. +${xp(ch, L, 5)}.` }] },
    { id: 'tier', i: '🦊', n: 'Verletztes Tier', x: 'Ein Fuchs hat sich in einer Schlinge verfangen und sieht dich ruhig an.', o: [
      { t: 'Befreien und pflegen', d: 'Er begleitet dich 20 Min. und findet Beute', f: ch => buff(ch, '🦊', 'Treuer Fuchs', { dropPct: 15, gatherPct: 40 }, 15) },
      { t: 'Der Spur des Jägers folgen', d: 'Starker Gegner, Gold', f: () => { foe('Wilderer', 'gold'); return 'Du findest das Lager des Wilderers. Er hat dich auch gesehen.'; } }] },
    { id: 'raetsel', i: '🧩', n: 'Rätselnder Gelehrter', x: 'Ein Gelehrter sitzt auf einem Stein. „Beantworte mir eine Frage, dann teile ich mein Wissen.“', mk: () => {
      const r = G.pick(RIDDLE), ord = [0, 1, 2].sort(() => Math.random() - 0.5);
      return { x: `„${r[0]}“`, o: ord.map(k => ({ t: r[1][k], d: '', ok: k === r[2] })) };
    }, f: (ch, L, o) => (o.ok ? `„Richtig!“ Er schenkt dir sein Wissen: +${xp(ch, L, 12)}.` : `„Leider nein.“ Er lächelt und erzählt dir trotzdem etwas Nützliches: +${xp(ch, L, 3)}.`) },
    { id: 'lager', i: '🏕️', n: 'Verlassenes Lager', x: 'Die Glut ist noch warm, aber das Lager ist leer. Rucksäcke liegen herum.', o: [
      { t: 'Kurz ausruhen', d: '12 Min. Erholung', f: ch => { hurt(-1); G.C.hp = Math.min(G.S.hp, G.C.hp); const was = ch.rest || 0; ch.rest = Math.min(G.restCap(), was + 12); return `Du sammelst Kraft: +${Math.round(ch.rest - was)} Min. Erholung.`; } },
      { t: 'Die Rucksäcke durchsuchen', d: 'Ausrüstung', f: (ch, L) => `Zwischen alten Decken findest du ${item(ch, L, G.chance(0.15) ? 3 : 2)}.` }] },
    { id: 'zoll', i: '🚧', n: 'Wegzoll', x: 'Drei zwielichtige Gestalten haben ein Seil über den Weg gespannt. „Hier kostet es Zoll.“', o: [
      { t: 'Zahlen', d: 'Schneller reisen für 20 Min.', c: 6, f: ch => `Sie zeigen dir eine Abkürzung. ${buff(ch, '🚧', 'Abkürzung', { travelPct: 25 }, 15)}` },
      { t: 'Ihren Anführer fordern', d: 'Starker Gegner, Gold', f: () => { foe('Anführer der Wegelagerer', 'gold'); return '„Na schön.“ Der Anführer tritt vor und knackt mit den Fingern.'; } },
      { t: 'Verhandeln', d: 'Mal so, mal so', f: (ch, L) => (G.chance(0.5) ? `Du redest so lange, bis sie dir Geld geben, damit du gehst: ${gold(ch, L, 10)}.` : `Sie lassen dich durch, mehr nicht. Immerhin: +${xp(ch, L, 2)}.`) }] },
    { id: 'stern', i: '🌠', n: 'Gefallener Stern', x: 'In einem kleinen Krater liegt ein warmer, leuchtender Stein.', min: 12, o: [
      { t: 'Den Stein zerlegen', d: 'Seltene Materialien', f: (ch, L) => `Du gewinnst ${mat(ch, L, 'ess', 2)} und ${mat(ch, L, 'shard', 1)}.` },
      { t: 'Sich etwas wünschen', d: 'Eine zufällige Wirkung für 20 Min.', f: ch => buff(ch, '🌠', 'Sternenwunsch', G.pick([{ dmgPct: 15 }, { xpPct: 20 }, { goldPct: 60 }, { leechPct: 4 }, { hastePct: 12 }]), 15) }] },
    { id: 'sammler', i: '🧐', n: 'Wandernder Sammler', x: 'Ein Mann mit einem Rucksack voller Kisten mustert dich. „Ich tausche Truhen gegen Rohstoffe. Ehrlich!“', min: 8, o: [
      { t: 'Rohstoffe gegen eine Truhe', d: 'Silbertruhe von hier', m: ['cloth', 20], f: (ch, L) => `Er reicht dir eine schwere Kiste: ${chest(ch, L, 'silver')}.` },
      { t: 'Ihn ausfragen', d: 'Erfahrung', f: (ch, L) => `Er kennt jede Truhe im Land und erzählt gern davon. +${xp(ch, L, 4)}.` }] },
    { id: 'brunnen', i: '⛲', n: 'Wunschbrunnen', x: 'Ein moosiger Brunnen, auf seinem Grund glitzern Münzen.', o: [
      { t: 'Eine Münze hineinwerfen', d: 'Ein Wunsch für 15 Min.', c: 3, f: ch => buff(ch, '⛲', 'Erfüllter Wunsch', G.pick([{ dropPct: 30 }, { xpPct: 20 }, { goldPct: 40 }, { hpPct: 15 }]), 10) },
      { t: 'Münzen herausfischen', d: 'Gold, aber das bringt Unglück', f: (ch, L) => (G.chance(0.7) ? `Nasse Ärmel, volle Taschen: ${gold(ch, L, 12)}.` : (hurt(0.25), 'Ein Stein löst sich und trifft dich am Kopf. Der Brunnen ist nachtragend.')) }] },
    { id: 'baer', i: '🐻', n: 'Hungriger Bär', min: 8, x: 'Ein Bär versperrt den Pfad und schnüffelt an deinem Rucksack.', o: [
      { t: 'Ihn mit Fleisch füttern', d: 'Er bewacht dich 20 Min.', m: ['meat', 8], f: ch => `Satt trottet er hinter dir her. ${buff(ch, '🐻', 'Bärenfreund', { dmgTakenPct: -8, thornsPct: 10 }, 15)}` },
      { t: 'Kämpfen', d: 'Starker Gegner, Ausrüstung', f: () => { foe('Zorniger Bär', 'item'); return 'Der Bär richtet sich auf und brüllt.'; } }] },
    { id: 'barde', i: '🎻', n: 'Reisender Barde', x: '„Ein Lied für eine Münze, oder eine Geschichte für ein Lied?“', o: [
      { t: 'Ein Lied bezahlen', d: 'Mehr Erfahrung für 20 Min.', c: 4, f: ch => `Die Melodie bleibt dir im Kopf. ${buff(ch, '🎻', 'Heldenlied', { xpPct: 20 }, 15)}` },
      { t: 'Eine Geschichte erzählen', d: 'Ruf, mehr mit vollendeten Sagen', f: (ch, L) => { const n = Object.keys(G.acc.saga || {}).length; return n ? `Er lauscht gebannt deiner Saga und will ein Lied daraus machen. +${rep(ch, 150 + 100 * n)}.` : `Er nickt höflich. Vielleicht erlebst du bald Größeres. +${rep(ch, 60)}.`; } }] },
    { id: 'unwetter', i: '⛈️', n: 'Aufziehendes Unwetter', x: 'Der Himmel wird schwarz, die ersten Tropfen fallen.', o: [
      { t: 'Unterstellen', d: '8 Min. Erholung', f: ch => { const was = ch.rest || 0; ch.rest = Math.min(G.restCap(), was + 8); return `Unter einem Felsvorsprung döst du ein: +${Math.round(ch.rest - was)} Min. Erholung.`; } },
      { t: 'Im Regen sammeln', d: 'Kräuter und Fisch', f: (ch, L) => `Der Regen lockt alles hervor: ${mat(ch, L, 'herb', 5)} und ${mat(ch, L, 'fish', 5)}.` }] },
    { id: 'karte', i: '🗺️', n: 'Zerrissene Karte', x: 'Unter einem Stein klemmt die Hälfte einer Schatzkarte. Das Kreuz ist ganz in der Nähe.', min: 10, o: [
      { t: 'Dem Kreuz folgen', d: 'Ein Grabräuber war schneller', f: () => { foe('Grabräuber', 'silver'); return 'Am Kreuz gräbt schon jemand. Er dreht sich um und zieht ein Messer.'; } },
      { t: 'Die Karte verkaufen', d: 'Gold', f: (ch, L) => `Ein Abenteurer zahlt gut für Träume: ${gold(ch, L, 10)}.` }] },
    { id: 'schmied', i: '⚒️', n: 'Wandernder Schmied', x: 'Ein Schmied hat seinen Amboss am Wegrand aufgestellt. „Bring mir Erz, und ich schärfe deine Waffe.“', min: 6, o: [
      { t: 'Erz geben', d: 'Mehr Schaden für 20 Min.', m: ['ore', 10], f: ch => `Die Klinge singt, als er fertig ist. ${buff(ch, '⚒️', 'Frisch geschärft', { dmgPct: 12, critAdd: 2 }, 15)}` },
      { t: 'Zusehen und lernen', d: 'Erfahrung', f: (ch, L) => `Du lernst, wie man eine Kante richtig führt. +${xp(ch, L, 4)}.` }] },
    { id: 'pilgerin', i: '🙏', n: 'Erschöpfte Pilgerin', min: 8, x: 'Eine Pilgerin sitzt am Wegrand, ihre Füße sind wund. „Der Schrein ist nicht mehr weit, aber ich schaffe es nicht allein.“', o: [
      { t: 'Ihr Kräuter für einen Umschlag geben', d: 'Ruf und ein Segen', m: ['herb', 8], f: ch => `Sie segnet dich zum Dank. +${rep(ch, 150)}. ${buff(ch, '🙏', 'Segen der Pilgerin', { hpRegPct: 2, hpPct: 8 }, 15)}` },
      { t: 'Sie zum Schrein begleiten', d: 'Erfahrung und Ruf', f: (ch, L) => `Ihr kommt bei Sonnenuntergang an. +${xp(ch, L, 6)}, +${rep(ch, 80)}.` }] },
    { id: 'fischer', i: '🎣', n: 'Alter Fischer', x: 'Ein Fischer flickt sein Netz. „Hilfst du mir, teile ich den Fang.“', o: [
      { t: 'Beim Flicken helfen', d: 'Fisch', f: (ch, L) => `Am Abend ist das Netz voll: ${mat(ch, L, 'fish', 8)}.` },
      { t: 'Ihm Stoff für ein neues Netz geben', d: 'Er erzählt von einer versteckten Truhe', m: ['cloth', 12], f: (ch, L) => `Er zeigt dir eine Stelle am Ufer, halb im Sand vergraben: ${chest(ch, L, G.chance(0.25) ? 'gold' : 'silver')}.` }] },
    { id: 'ruine', i: '🏛️', n: 'Eingestürzte Ruine', x: 'Zwischen den Trümmern eines alten Turms ragt eine Kiste hervor, halb verschüttet.', min: 15, o: [
      { t: 'Ausgraben', d: 'Truhe, kostet Zeit und Kraft', f: (ch, L) => { hurt(0.15); return `Nach einer Stunde Graben ist die Kiste frei: ${chest(ch, L, G.chance(0.2) ? 'gold' : G.chance(0.5) ? 'silver' : 'wood')}.`; } },
      { t: 'Die Inschrift lesen', d: 'Erfahrung', f: (ch, L) => `Eine Chronik der alten Kriege. +${xp(ch, L, 6)}.` }] }
  ];
  G.ENC_MAP = {}; G.ENC.forEach(e => { G.ENC_MAP[e.id] = e; });
  const encL = ch => { const z = ch.loc.type === 'zone' && G.ZONE_MAP[ch.loc.id]; return z ? G.clamp(ch.level, z.lv[0], z.lv[1]) : ch.level; };
  G.encStart = (ch, id) => {
    const last = G.encLast || (G.encLast = []), e = G.ENC_MAP[id] || G.pick(G.ENC.filter(x => !last.includes(x.id) && ch.level >= (x.min || 1)));
    last.push(e.id); if (last.length > 6) last.shift();
    const L = encL(ch);
    G.C.enc = Object.assign({ id: e.id, i: e.i, n: e.n, x: e.x, o: e.o, L, t: G.ENC_TIME }, e.mk ? e.mk() : null);
    G.C.enc.o = G.C.enc.o.map(o => Object.assign({}, o, o.c ? { cost: Math.round(G.mobMoney(L) * o.c) } : null, o.m ? { need: { p: o.m[0], t: G.tier(L), n: o.m[1] } } : null));
    G.log(`❓ <b>${e.n}</b> kreuzt deinen Weg. Dir bleiben ${G.ENC_TIME} Sek. für eine Antwort.`, 'sys', 'sys');
    if (!G.quiet && G.UI && G.UI.toast) G.UI.toast(`${e.i} Begegnung: ${e.n}`);
  };
  // Waren für eine Antwort: die Art ab der Stufe des Ortes, niedrigste zuerst
  G.encHave = w => { let n = 0; for (let t = w.t; t <= 5; t++) n += G.acc.mats[w.p + t] || 0; return n; };
  G.encPay = w => { let need = w.n; for (let t = w.t; t <= 5 && need > 0; t++) { const id = w.p + t, k = Math.min(need, G.acc.mats[id] || 0); G.acc.mats[id] -= k; need -= k; } };
  // Nach jedem Kampf im Gebiet
  G.encRoll = ch => { const C = G.C; if (ch.loc.type !== 'zone' || C.enc || C.encFoe || C.qx || !(C.encCd <= 0) || ch.level < 3 || !G.chance(G.ENC_P)) return; G.encStart(ch); };
  G.encAnswer = (ch, i) => {
    const e = G.C && G.C.enc, o = e && e.o[i]; if (!o) return null;
    if (o.cost && G.acc.money < o.cost) return { err: 'Nicht genug Gold.' };
    if (o.need && G.encHave(o.need) < o.need.n) return { err: `Nicht genug ${G.MSPEC_N[o.need.p]}.` };
    if (o.cost) G.acc.money -= o.cost;
    if (o.need) G.encPay(o.need);
    const D = G.ENC_MAP[e.id], txt = (o.f || D.f)(ch, e.L, o);
    G.C.enc = null; G.C.encCd = G.ENC_WAIT; G.stat('enc', 1);
    G.log(`${e.i} <b>${e.n}</b>: ${txt}`, 'loot', 'imp'); G.save(); G.dirty();
    return { i: e.i, n: e.n, txt };
  };
  // Besiegter Gegner aus einer Begegnung
  G.encWin = (ch, m) => {
    const r = m.enc.rew, L = m.L;
    const t = r === 'chest' ? chest(ch, L, G.chance(0.35) ? 'silver' : 'wood') : r === 'silver' ? chest(ch, L, G.chance(0.2) ? 'gold' : 'silver') : r === 'item' ? item(ch, L, G.chance(0.55) ? 3 : 2) : gold(ch, L, 25);
    G.log(`⚔️ ${G.esc(m.n)} ist besiegt. Belohnung: ${t}`, 'loot', 'imp');
  };
  G.advTick = (ch, dt) => {
    const C = G.C;
    if (C.encCd === undefined) C.encCd = G.ENC_FIRST;
    if (C.encCd > 0 && ch.loc.type === 'zone') C.encCd -= dt;
    if (C.enc && !C.enc.open) { C.enc.t -= dt; if (C.enc.t <= 0) { C.enc = null; C.encCd = G.ENC_WAIT * 0.6; G.dirty(); } }
    if (ch.encB) { ch.encB.t -= dt; if (ch.encB.t <= 0) { delete ch.encB; G.recalc(); G.dirty(); } }
    if (ch.loc.type === 'delve' && ch.delve && ch.delve.run) ch.delve.run.time += dt;
  };

  // ---------- Tiefe Stollen ----------
  // Läufe aus sieben Räumen. Nach jedem Raum wählt man einen von drei Segen, der nur für diesen Lauf gilt
  // xp: mehr Erfahrung als im Gebiet, weil man hier ständig entscheidet, xpUp: Aufschlag je Tiefe
  G.DELVE = { lvl: 15, rooms: 7, room: 0.07, depth: 0.12, lose: 0.5, hp: 1.55, dmg: 1.15, xp: 1.6, xpUp: 0.04 };
  G.delveXp = d => G.DELVE.xp * (1 + G.DELVE.xpUp * (d - 1));
  G.DELVE_ROOMS = {
    fight: { n: 'Gegnergruppen', i: '⚔️', w: 45, packs: 3, gold: 8, item: 0.35, blue: 0.15, mats: 4 },
    elite: { n: 'Wächter', i: '🛡️', w: 22, packs: 2, gold: 12, item: 1, blue: 0.3, mats: 4 },
    horde: { n: 'Nest', i: '🕷️', w: 15, packs: 4, gold: 14, item: 0.5, blue: 0.15, mats: 8 },
    vault: { n: 'Schatzkammer', i: '💎', w: 10, packs: 2, gold: 32, item: 0.8, blue: 0.4, mats: 8, chest: 1 },
    spring: { n: 'Heilquelle', i: '💧', w: 8, packs: 0, gold: 0, item: 0, blue: 0, mats: 0 },
    boss: { n: 'Herr der Tiefe', i: '👑', w: 0, packs: 1, gold: 45, item: 1, blue: 1, mats: 10, chest: 1 }
  };
  const FOES = ['Tiefenratte', 'Höhlenspinne', 'Stollenkriecher', 'Grubengeist', 'Steinkonstrukt', 'Schachtkobold', 'Glutkäfer', 'Verirrte Leiche'];
  const ELITES = ['Wächter der Ader', 'Verfluchter Vorarbeiter', 'Kristallbasilisk', 'Geist des Grubenmeisters', 'Steinriese'];
  const BOSSES = ['Tiefenwurm Urgrund', 'Koboldkönig Raffzahn', 'Spinnenmutter Velka', 'Der Verschüttete', 'Kristalltitan Orm', 'Glutdämon Sakkar', 'Erzlich Morwen'];
  // Segen: mehrfach wählbar, die Wirkung addiert sich
  G.BLESS = {
    zorn: { n: 'Zorn der Tiefe', i: '⚔️', fx: { dmgPct: 12 } }, hast: { n: 'Flinke Hände', i: '⚡', fx: { hastePct: 12 } },
    blick: { n: 'Scharfer Blick', i: '🎯', fx: { critAdd: 6, spellCritAdd: 3 } }, wucht: { n: 'Schwere Hand', i: '💥', fx: { critDmg: 25, critAdd: 2 } },
    ende: { n: 'Gnadenstoß', i: '☠️', fx: { execPct: 35 } }, auftakt: { n: 'Überfall', i: '🗡️', fx: { freshPct: 40 } },
    funke: { n: 'Überspringende Funken', i: '🎆', fx: { splashPct: 35 } }, jagd: { n: 'Großwildjagd', i: '🏹', fx: { bossPct: 18 } },
    haut: { n: 'Steinhaut', i: '🪨', fx: { dmgTakenPct: -10 } }, herz: { n: 'Großes Herz', i: '❤️', fx: { hpPct: 18 } },
    blut: { n: 'Blutdurst', i: '🩸', fx: { leechPct: 4 } }, atem: { n: 'Zweiter Atem', i: '🌬️', fx: { killHealPct: 12 } },
    dorn: { n: 'Dornenkleid', i: '🌵', fx: { thornsPct: 45, armorPct: 15 } }, schild: { n: 'Schutzgeist', i: '🔰', fx: { openShieldPct: 15 } },
    quell: { n: 'Kraftquell', i: '🔷', fx: { killResPct: 20, costPct: 12 } }, gier: { n: 'Schatzsucher', i: '💰', fx: {}, luck: 0.35, d: '+35 % Gold und Materialien aus den nächsten Räumen' }
  };
  G.blessDesc = b => b.d || G.fxDesc(b.fx);
  G.delve = ch => ch.delve || (ch.delve = { best: 0, d: 1, runs: 0 });
  const runOf = ch => (ch.loc.type === 'delve' && ch.delve && ch.delve.run) || null;
  G.delveRun = runOf;
  G.advFx = ch => {
    const fx = {}, add = (o, n = 1) => { for (const k in o) fx[k] = (fx[k] || 0) + o[k] * n; };
    if (ch.encB) add(ch.encB.fx);
    const r = runOf(ch); if (r) for (const id in r.bless) if (G.BLESS[id]) add(G.BLESS[id].fx, r.bless[id]);
    return fx;
  };
  G.delveMult = (d, i) => (1 + G.DELVE.depth * (d - 1)) * (1 + G.DELVE.room * i);
  G.delveGo = ch => {
    if (ch.level < G.DELVE.lvl) return G.toast(`Die Stollen öffnen sich ab Stufe ${G.DELVE.lvl}.`);
    if (runOf(ch)) return;
    const D = G.delve(ch), back = ch.loc.type === 'zone' ? ch.loc.id : null, rooms = [], pool = {};
    for (const k in G.DELVE_ROOMS) if (G.DELVE_ROOMS[k].w) pool[k] = G.DELVE_ROOMS[k].w;
    for (let i = 0; i < G.DELVE.rooms - 1; i++) {
      let k = i === 0 ? 'fight' : G.pickW(pool);
      if ((k === 'spring' || k === 'vault') && rooms.includes(k)) k = 'fight'; // höchstens je einmal
      rooms.push(k);
    }
    rooms.push('boss');
    D.d = G.clamp(D.d || 1, 1, D.best + 1);
    D.run = { d: D.d, i: 0, rooms, k: G.DELVE_ROOMS[rooms[0]].packs, bless: {}, pick: null, boss: G.pick(BOSSES), back, loot: { gold: 0, mats: {}, items: [], chests: [] }, xp: 0, time: 0 };
    ch.loc = { type: 'delve', id: 'delve' };
    const C = G.C; C.run = null; C.qx = null; C.enc = null; C.encFoe = null; C.mob = null; C.cast = null; C.pack = []; C.phase = 'travel'; C.t = 1.5;
    G.log(`⛏️ Du steigst in die Tiefen Stollen hinab (Tiefe ${D.d}).`, 'sys');
    G.recalc(); G.save(); G.dirty();
  };
  G.delveSpawn = ch => {
    const C = G.C, r = runOf(ch), V = { dBossHp: 3.3, dBossDmg: 1.15, dTrashHp: 1.4, dTrashDmg: 1 }, k = r.rooms[r.i], f = G.delveMult(r.d, r.i) * G.DELVE.hp, fd = G.delveMult(r.d, r.i) * G.DELVE.dmg, L = ch.level, gm = 0.6;
    if (k === 'boss') C.pack = [G.makeMob(r.boss, L + 1, { boss: 1, elite: 1, hp: V.dBossHp * 1.1 * f, dmg: V.dBossDmg * fd, xp: 5, money: 4, arm: 1.2, mech: { enrage: 90, aoe: r.d >= 3 ? 0.16 : 0, phase: r.d >= 5 } })];
    else if (k === 'elite' || k === 'vault') C.pack = [G.makeMob(G.pick(ELITES), L + 1, { elite: 1, hp: 2.1 * f, dmg: 1.05 * fd, xp: 2.4, money: 2 * gm })];
    else {
      const n = k === 'horde' ? 4 : G.ri(2, 3), hp = (k === 'horde' ? 1.2 : V.dTrashHp) / n, dmg = (k === 'horde' ? 0.9 : V.dTrashDmg) / n; C.pack = [];
      for (let i = 0; i < n; i++) { const m = G.makeMob(k === 'horde' ? 'Höhlenspinne' : G.pick(FOES), L, { elite: 1, hp: hp * f, dmg: dmg * fd, xp: 1.9 / n, money: 1.9 / n * gm }); m.swing = 1.2 + i * 0.5; C.pack.push(m); }
    }
    C.pack.forEach(m => { m.delve = 1; m.xpm *= G.delveXp(r.d); }); C.mob = C.pack[0];
  };
  // Statt der üblichen Beute: Gold wandert in den Lauf
  G.delveKill = (ch, m, xp) => {
    const r = runOf(ch); if (!r) return;
    r.xp += xp; r.loot.gold += Math.round(G.mobMoney(m.L) * G.rnd(0.6, 1.4) * m.mm * (1 + mod('goldPct')));
  };
  const luck = r => 1 + (r.bless.gier || 0) * G.BLESS.gier.luck;
  function roomLoot(ch, r) {
    const R = G.DELVE_ROOMS[r.rooms[r.i]], L = ch.level, boss = r.rooms[r.i] === 'boss', dM = 1 + 0.1 * (r.d - 1), got = [];
    const g = Math.round(G.mobMoney(L) * R.gold * dM * luck(r) * G.rnd(0.85, 1.2) * (1 + mod('goldPct'))); if (g) { r.loot.gold += g; got.push(G.money(g)); }
    for (let n = Math.round(R.mats * luck(r)); n > 0;) { const id = G.pick(['ore', 'herb', 'cloth', 'meat', 'dust']) + G.tier(L), k = Math.min(n, G.ri(2, 5)); if (G.MATS[id]) { r.loot.mats[id] = (r.loot.mats[id] || 0) + k; } n -= k; }
    if (G.chance(R.item * (1 + mod('dropPct') * 0.5))) {
      const epic = boss && L >= 58 && G.chance(Math.min(0.6, 0.04 * (r.d - 1))), q = epic ? 4 : G.chance(R.blue + 0.02 * (r.d - 1)) ? 3 : 2;
      const it = G.fitItem(ch, { ilvl: L + (q >= 3 ? 3 : 1) + Math.round(1.5 * (r.d - 1)) + (ch.prestige || 0) * 3, q });
      r.loot.items.push(it); got.push(`<span class="q${it.q}">${G.esc(it.n)}</span>`);
    }
    if (R.chest) { const t = G.chance(boss ? 0.12 + 0.03 * r.d : 0.1) ? 'gold' : boss || G.chance(0.4) ? 'silver' : 'wood'; r.loot.chests.push(t); got.push(G.CHESTS[t].n); }
    if (got.length) G.log(`${R.i} Raum ${r.i + 1} geschafft. In deinem Beutel: ${got.join(', ')}`, 'loot');
  }
  const offer = (ch, r) => {
    const mana = G.CLASSES[ch.cls].res === 'mana', l = Object.keys(G.BLESS).filter(id => (r.bless[id] || 0) < 3 && (id !== 'gier' || r.i < r.rooms.length - 1)), out = [];
    while (out.length < 3 && l.length) out.push(l.splice(Math.floor(Math.random() * l.length), 1)[0]);
    if (!mana && out.includes('quell') && l.length) out[out.indexOf('quell')] = G.chance(0.5) ? 'quell' : l[0];
    return out;
  };
  // Nach jedem Kampf: Raum fertig?
  G.delveNext = ch => {
    const r = runOf(ch); if (!r) return;
    if (--r.k > 0) return;
    roomLoot(ch, r); r.i++;
    if (r.i >= r.rooms.length) return G.delveWin(ch);
    r.pick = offer(ch, r); r.k = G.DELVE_ROOMS[r.rooms[r.i]].packs;
    G.save(); G.dirty();
  };
  G.delveBless = (ch, id) => {
    const r = runOf(ch); if (!r || !r.pick || !r.pick.includes(id)) return;
    r.bless[id] = (r.bless[id] || 0) + 1; r.pick = null;
    G.log(`✨ Segen: <b>${G.BLESS[id].n}</b> (${G.blessDesc(G.BLESS[id])})`, 'lvl');
    const p = G.C.hp / G.S.hp; G.recalc(); G.C.hp = Math.min(G.S.hp, G.S.hp * p);
    if (r.rooms[r.i] === 'spring') { // Quelle: volle Heilung und noch ein Segen
      G.C.hp = G.S.hp; if (G.resType() === 'mana') G.C.res = G.S.mana;
      G.log('💧 Eine Heilquelle. Du bist wieder bei Kräften und darfst noch einen Segen wählen.', 'heal');
      r.i++; r.k = G.DELVE_ROOMS[r.rooms[r.i]].packs; r.pick = offer(ch, r);
    }
    G.C.t = 1; G.save(); G.dirty();
  };
  // Wartet auf die Wahl eines Segens. true = der Held geht noch nicht weiter
  G.delveHold = (ch, dt) => {
    if (ch.loc.type !== 'delve') return false;
    const r = runOf(ch), C = G.C;
    if (!r) { home(ch); return true; }
    if (!r.pick) return false;
    C.hp = Math.min(G.S.hp, C.hp + G.S.hp * 0.1 * dt); if (G.resType() === 'mana') C.res = Math.min(G.S.mana, C.res + G.S.mana * 0.1 * dt);
    if (!C.pet.dead) C.pet.hp = Math.min(C.pet.max, C.pet.hp + C.pet.max * 0.1 * dt);
    return true;
  };
  function home(ch) {
    const r = ch.delve && ch.delve.run, z = r && r.back && G.ZONE_MAP[r.back];
    ch.loc = { type: 'zone', id: z && (ch.level <= z.lv[1] + 2 || z.hard) ? z.id : G.bestZone(ch).id };
    if (ch.delve) delete ch.delve.run;
    const C = G.C; if (C.phase !== 'dead') { C.phase = 'travel'; C.t = 1.5; } C.mob = null; C.cast = null; C.pack = []; C.run = null;
    G.recalc(); G.dirty();
  }
  // Beute auszahlen. keep = Anteil, der bleibt
  function pay(ch, r, keep) {
    const o = { gold: Math.round(r.loot.gold * keep), mats: {}, items: [], chests: [], xp: r.xp, lost: keep < 1 };
    const half = l => (keep >= 1 ? l : l.slice().sort(() => Math.random() - 0.5).slice(0, Math.ceil(l.length * keep)));
    G.acc.money += o.gold; G.stat('gold', o.gold); G.C.ses.money += o.gold;
    for (const id in r.loot.mats) { const n = Math.floor(r.loot.mats[id] * keep); if (n) { G.addMat(id, n); o.mats[id] = n; } }
    half(r.loot.chests).forEach(t => { if (G.addChest(t, ch.level, {})) o.chests.push(t); else o.gold += Math.round(G.mobMoney(ch.level) * G.CHESTS[t].gold * 0.5); });
    half(r.loot.items).forEach(it => { G.gainItem(ch, it); o.items.push({ it, s: G.SLOTS.some(s => ch.eq[s] === it) ? 'angelegt' : ch.inv.includes(it) ? 'in den Taschen' : 'verkauft oder entzaubert' }); });
    return o;
  }
  const end = (ch, kind, o, r) => { G.delve(ch).runs++; G.save(); if (!G.quiet && G.UI && G.UI.delveEnd) G.UI.delveEnd(kind, o, r); };
  // Freiwillig gehen: alles bleibt. Auch wenn man einfach anderswohin reist
  G.delveLeave = ch => {
    const r = runOf(ch); if (!r) return;
    const o = pay(ch, r, 1); home(ch);
    G.log(`⛏️ Du verlässt die Stollen mit deiner ganzen Beute (${G.money(o.gold)}${o.items.length ? `, ${o.items.length} ${o.items.length === 1 ? 'Teil' : 'Teile'}` : ''}).`, 'loot', 'imp');
    end(ch, 'leave', o, r);
  };
  G.delveFail = ch => {
    const r = runOf(ch); if (!r) return;
    const o = pay(ch, r, 1 - G.DELVE.lose); home(ch);
    G.log('⛏️ Der Lauf ist zu Ende. Die Hälfte deiner Beute bleibt in der Tiefe zurück.', 'hurt', 'imp');
    end(ch, 'fail', o, r);
  };
  G.delveWin = ch => {
    const r = runOf(ch), D = G.delve(ch), first = r.d > D.best;
    const bx = Math.round(G.mobXp(ch.level, ch.level) * 8 * G.delveXp(r.d)); r.xp += bx; G.gainXp(ch, bx);
    const o = pay(ch, r, 1); o.first = first;
    if (first) {
      D.best = r.d; D.d = r.d + 1;
      const ilvl = ch.level + 4 + Math.round(1.5 * (r.d - 1)) + (ch.prestige || 0) * 3, mk = cat => G.fitItem(ch, G.ARMOR_SLOTS.includes(cat) ? { ilvl, q: 3, type: `${cat}:${G.bestArmor(G.CLASSES[ch.cls], ch.level)}` } : { ilvl, q: 3, cat });
      ch.qrew = ch.qrew || []; ch.qrew.push({ z: `Tiefe Stollen, Tiefe ${r.d}`, b: r.boss, items: [mk('weapon'), mk(G.pick(G.ARMOR_SLOTS)), mk(G.pick(['ring', 'neck', 'trinket', 'back']))] });
    }
    // Rolle der Stollen: Rohstoffe und Edelsteine. Jeder Sieg bringt einen Edelstein, der erste auf einer Tiefe zwei
    for (let k = first ? 2 : 1; k > 0; k--) G.dropGem(ch, ch.level);
    G.stat('delves', 1); G.gainRep('silver', 150); home(ch);
    G.log(`🏆 Tiefe Stollen geschafft (Tiefe ${r.d})!${first ? ` Tiefe ${r.d + 1} ist jetzt offen.` : ''}`, 'lvl', 'imp'); G.sfx && G.sfx('ach');
    end(ch, 'win', o, r);
  };
  G.delveDepth = (ch, dir) => { const D = G.delve(ch); D.d = G.clamp((D.d || 1) + dir, 1, D.best + 1); G.dirty(); };

  // ---------- Prüfungen: freiwillige Erschwernis ab einer Wiedergeburt ----------
  G.TRIAL_DEATHS = 10;
  G.TRIALS = {
    dry: { n: 'Leere Flaschen', i: '🧪', d: 'Keine Tränke, Elixiere, Wetzsteine und kein Essen.' },
    plain: { n: 'Schlichtes Gewand', i: '🧥', d: 'Nur Ausrüstung bis grüne Qualität, auch keine Erbstücke.' },
    foes: { n: 'Raue Welt', i: '👹', d: 'Alle Gegner haben 35 % mehr Gesundheit und 20 % mehr Schaden.' },
    life: { n: 'Zähes Leben', i: '🕯️', d: `Höchstens ${G.TRIAL_DEATHS} Niederlagen bis Stufe 60.` }
  };
  G.trialOn = (ch, id) => !!(ch && ch.trial && ch.trial.id === id);
  G.trialFoe = (ch, k) => (G.trialOn(ch, 'foes') ? (k === 'dmg' ? 1.2 : 1.35) : 1);
  G.trialDeath = ch => {
    if (!ch.trial) return; ch.trial.deaths = (ch.trial.deaths || 0) + 1;
    if (ch.trial.id === 'life' && ch.trial.deaths >= G.TRIAL_DEATHS) { G.log('🕯️ Prüfung „Zähes Leben“ gescheitert. Du spielst normal weiter.', 'hurt', 'imp'); G.toast('Prüfung gescheitert.'); delete ch.trial; }
  };
  G.trialStop = ch => { if (!ch.trial) return; G.log(`Prüfung „${G.TRIALS[ch.trial.id].n}“ abgebrochen.`, 'sys', 'imp'); delete ch.trial; G.recalc(); G.autoEquipInv(ch); G.save(); G.dirty(); };
  G.trialCheck = ch => {
    if (!ch.trial || ch.level < G.MAX_LEVEL) return;
    const id = ch.trial.id, T = G.TRIALS[id]; delete ch.trial; if (!T) return;
    G.acc.trials = G.acc.trials || {}; G.acc.trials[id] = Date.now();
    G.log(`🏵️ Prüfung „${T.n}“ bestanden: +${G.FAME.trial} Ruhm.`, 'lvl', 'imp'); G.toast(`🏵️ Prüfung bestanden: ${T.n}`); G.sfx && G.sfx('ach');
    G.recalc(); G.autoEquipInv(ch); G.save(); G.dirty();
  };
})(window.G);
