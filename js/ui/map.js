// Fenster Karte
const CAT_I = { ring: '💍', waist: '🎗️', wrist: '🔗', back: '🧣', feet: '👢', hands: '🧤', neck: '📿', shoulder: '🦺', trinket: '🔮', legs: '👖', head: '🪖', off: '🛡️', chest: '👕', weapon: '⚔️' };
// ---------- Karte ----------
function viewMap(ch) {
  const L = ch.level;
  // Karte eines Ortes: Name, Stufe mit Schwierigkeit, Fortschritt, Besonderheiten, Kopfgelder
  const DIFF_N = { 'lv-red': 'Sehr schwer', 'lv-orange': 'Schwer', 'lv-yellow': 'Passend', 'lv-green': 'Leicht', 'lv-grey': 'Zu leicht' };
  const goalD = L >= G.MAX_LEVEL ? G.endPath(ch).next : G.nextDungeon(ch);
  const best = G.bestZone(ch), bl = (ch.bounty && ch.bounty.list) || [];
  const row = (type, d) => {
    const cur = ch.loc.id === d.id, hero60 = type === 'dungeon' && G.heroTier(ch, d.id) > 0, mid = hero60 ? G.MAX_LEVEL : (d.lv[0] + d.lv[1]) / 2, lc = lvClass(mid - L, L);
    const lvTxt = hero60 ? G.MAX_LEVEL : d.lv[0] === d.lv[1] ? d.lv[0] : d.lv[0] + '–' + d.lv[1];
    const locked = type !== 'zone' && L < d.lv[0] - 2;
    const badges = [cur ? '<span class="pill gold">📍 Du bist hier</span>' : '', !cur && (type === 'zone' ? best && best.id === d.id : goalD && goalD.id === d.id) ? '<span class="pill gold">★ Empfohlen</span>' : ''];
    const lines = [];
    if (type === 'zone') {
      // Eine Zeile: Quests mit Balken, darunter der seltene Gegner (🎯 in Gold, wenn ein Kopfgeld auf ihn ausgesetzt ist)
      const st = ch.q[d.id] || { i: 0 }, n = G.zoneQuests(d).length, done = Math.min(st.i, n), wanted = bl.some(b => b.k === 'rare' && b.id === d.id);
      lines.push(`<div class="qprog"><span class="small ${done >= n ? 'good' : 'muted'}">${done >= n ? '✓ Alle Quests erledigt' : `Quests ${done}/${n}`}</span><div class="fill"><div style="width:${done / Math.max(1, n) * 100}%"></div></div></div>`);
      const cz = G.curiosAt(d.base || d.id), ck = cz.filter(c => G.curioHas(c.id)).length;
      if (cz.length && !G.MAST_Z.some(z => z.id === (d.base || d.id))) lines.push(`<span class="small muted"><span class="${ck >= cz.length ? 'good' : ''}" title="Sammelstücke aus Truhen dieses Gebiets">🏺 ${ck}/${cz.length}</span></span>`);
      // Gebietsmeisterschaft: vier Ziele, gilt auch im schweren Gebiet
      const mz = G.MAST_Z.find(z => z.id === (d.base || d.id));
      if (mz) { const mp = G.mastParts(mz), miss = mp.filter(x => !x.ok); lines.push(G.mastDone(mz.id) ? `<span class="small good">🗺️ Gemeistert: ${G.mastDesc()}</span>` : `<span class="small muted">🗺️ Meisterschaft ${mp.length - miss.length}/${mp.length} · fehlt: ${miss.map(x => `<span class="nw">${x.i} ${x.s}${x.i === '🏺' ? ` ${ck}/${cz.length}` : ''}</span>`).join(', ')}</span>`); }
      if (d.rare) lines.push(`<span class="small ${wanted ? 'gold' : 'muted'}">${wanted ? `🎯 Gesucht: ${G.esc(d.rare)}` : `⭐ Selten: ${G.esc(d.rare)}`}</span>`);
    } else {
      // Bosse: im laufenden Durchgang mit ✓ für die besiegten, gesuchte mit 🎯
      const cl = (ch.clears || {})[d.id], run = cur && G.C && G.C.run && G.C.run.d.id === d.id ? G.C.run : null;
      const down = run ? new Set(run.steps.slice(0, run.i).filter(s => s.type === 'boss').map(s => s.b)) : new Set();
      const hunted = new Set(bl.filter(b => b.k === 'boss' && b.id.split('|')[0] === d.id).map(b => +b.id.split('|')[1]));
      lines.push(`<span class="small muted">👑 ${d.bosses.map((b, i) => down.has(i) ? `<span class="good">✓ ${G.esc(b)}</span>` : hunted.has(i) ? `<span class="gold">🎯 ${G.esc(b)}</span>` : G.esc(b)).join(' · ')}</span>`);
      if (run) lines.push(`<div class="qprog"><span class="small gold">Durchgang: ${down.size} von ${d.bosses.length} Bossen</span><div class="fill"><div style="width:${down.size / d.bosses.length * 100}%"></div></div></div>`);
      const is = G.isetDrop(d.id), isn = is ? Object.keys(G.isetOwned(ch, is.id)).length : 0;
      const tr = G.curiosAt(d.id)[0], trh = tr && G.curioHas(tr.id);
      lines.push(`<span class="small muted">${cl ? `✓ ${cl}× geschafft` : 'Noch nicht geschafft'}${G.SET_SRC[d.id] !== undefined ? ' · <span class="gold">◆ Set-Teile</span>' : ''}${is ? ` · <span class="${isn >= is.size ? 'good' : 'gold'}">◇ Dungeon-Set ${isn}/${is.size}</span>` : ''}${tr && cl ? ` · <span class="${trh ? 'good' : ''}" title="Trophäe aus der Truhe im Schatzraum">🏺 ${trh ? '✓' : '0/1'}</span>` : ''}</span>`);
      const hunt = G.legAt(ch, d.id);
      // Offener erster Abschluss ersetzt die Zeile „Noch nicht geschafft“
      // Set-Teile und Rüstzeug bleiben in ihrer eigenen Zeile, die Belohnung steht kurz neben dem Knopf
      if (!d.raid && !locked && !(ch.dfirst || {})[d.id]) {
        if (!cl) { lines.pop(); const ex = [G.SET_SRC[d.id] !== undefined ? '<span class="gold">◆ Set-Teile</span>' : '', is ? `<span class="${isn >= is.size ? 'good' : 'gold'}">◇ Dungeon-Set ${isn}/${is.size}</span>` : ''].filter(Boolean).join(' · '); if (ex) lines.push(`<span class="small muted">${ex}</span>`); }
        lines.push(`<span class="small gold">🎁 Erstes Mal: +${G.fmt(G.firstXp(G.runLevel(ch, d)))} EP, blaues Teil</span>`);
      }
      if (hunt.length && !locked) lines.push(`<span class="small ${hunt.some(p => !G.legBook().got[p.id]) ? 'q5' : 'muted'}">🌠 ${hunt.some(p => !G.legBook().got[p.id]) ? 'Legendär bei' : 'Neue Fassung bei'} ${hunt.map(p => `<span class="nw">${G.esc(d.bosses[p.src[1]])}: ${Math.round(G.legChance(p) * 100)} %</span>`).join(', ')}</span>`);
      if (locked) badges.push(`<span class="pill">🔒 ab Stufe ${d.lv[0] - 2}</span>`);
      if (L >= G.MAX_LEVEL) {
        const N = ch.htier[d.id] || 0, mx = ch.hmax[d.id] || 0;
        // Ohne ersten Abschluss gibt es nichts einzustellen
        if (!mx) lines.push('<span class="small muted">🔒 Heroisch nach Sieg auf Stufe 60</span>');
        else lines.push(`<span class="hero"><button class="sm" data-act="hero" data-v="${d.id}|-1" ${N <= 0 ? 'disabled' : ''} aria-label="Stufe senken">−</button><b class="${N ? 'gold' : ''}">${N ? 'Heroisch +' + N : 'Normal'}</b><button class="sm" data-act="hero" data-v="${d.id}|1" ${N >= mx ? 'disabled' : ''} aria-label="Stufe erhöhen">+</button><span class="small muted">bis +${mx} frei</span></span>`);
      }
    }
    if (d.f) badges.push(`<span class="pill" style="color:${G.FACTIONS[d.f].c}">${G.esc(G.FACTIONS[d.f].n)}</span>`);
    const bad = badges.filter(Boolean).join('');
    return `<div class="zcard ${cur ? 'cur' : ''}${locked ? ' locked' : ''}" ${locked ? '' : `data-act="travel" data-v="${type}:${d.id}"`}>
      <div class="zhead"><b>${G.esc(d.n)}</b><span class="zlv ${lc}"><b>${lvTxt}</b><span>${DIFF_N[lc]}</span></span></div>
      ${bad ? `<div class="eqb">${bad}</div>` : ''}${lines.map(x => `<div class="zl">${x}</div>`).join('')}
      ${!cur && !locked ? `<button class="sm zgo" data-act="travel" data-v="${type}:${d.id}">Hinreisen</button>` : ''}</div>`;
  };
  // Standard-Unterreiter: dort, wo der Charakter gerade ist
  if (!UI.sub.map) UI.sub.map = ch.loc.type === 'zone' ? 'zone' : 'dungeon';
  G.bountyFill(ch);
  const head = subTabs('map', [['zone', '🏞️ Gebiete' + (UI.sub.map !== 'zone' && G.zoneAdvice(ch) ? '<span class="dot"></span>' : '')], ['dungeon', '🏰 Dungeons'], ['saga', '📖 Sagen' + (UI.sub.map !== 'saga' && G.sagaReady(ch) ? '<span class="dot"></span>' : '')]]);
  if (UI.sub.map === 'saga') return head + viewSaga(ch);
  const bounty = () => {
    const B = ch.bounty, cost = G.bountySwapCost(ch);
    const card = b => {
      const r = G.bountyReward(ch, b), [did] = b.id.split('|'), here = b.k === 'rare' ? ch.loc.id === b.id : ch.loc.id === did;
      const go = b.k === 'rare' ? `zone:${b.id}` : `${b.raid ? 'raid' : 'dungeon'}:${did}`;
      return line(b.k === 'rare' ? '⭐' : '👑', `<b>${G.esc(b.n)}</b> <span class="small muted">Stufe ${b.L}</span><br>
        <span class="small muted">${b.k === 'rare' ? 'Seltener Gegner' : b.raid ? 'Raid-Boss' : 'Dungeon-Boss'} · ${G.esc(b.where)}</span><br>
        <span class="small">${G.money(r.gold)} · ${G.fmt(r.xp)} EP · +${r.rep} Ruf</span>`,
        `${here ? '<span class="good">✓ Du bist dort</span>' : `<button class="sm" data-act="travel" data-v="${go}">Hinreisen</button>`}<button class="sm" data-act="bountySwap" data-v="${b.id}" ${G.acc.money < cost ? 'disabled' : ''} title="Gegen einen anderen Steckbrief tauschen">↻ ${G.money(cost)}</button>`);
    };
    const nextItem = 3 - ((B.done || 0) % 3);
    const N = ch.nem, nem = N ? `<div class="panel">${h3('👿 Dein Erzfeind', N.w > 1 ? `hat dich ${N.w}-mal besiegt` : '')}<div class="small"><b>${N.n}</b>, ${G.esc(N.of)}${N.by ? `, geschickt von ${G.esc(N.by)}` : ''}. Lauert dir in den Questgebieten auf. Besiegst du ihn, bekommst du ein gutes Beutestück.</div></div>` : '';
    return `${nem}<div class="panel">${h3('🎯 Kopfgelder', `${B.list.length} offen · ${B.done || 0} erfüllt`)}
      ${B.list.length ? B.list.map(card).join('') : '<div class="small muted">Gerade keine passenden Ziele.</div>'}
      <div class="offnote">🎁 Noch ${nextItem} Kopfgeld${nextItem > 1 ? 'er' : ''} bis zu einem Bonus-Gegenstand.</div></div>`;
  };
  const bountyHelp = ['Kopfgelder', `Steckbriefe passend zu deiner Stufe. Gesuchte seltene Gegner zeigen sich ${G.BOUNTY_RARE_X}× so oft. Jedes dritte Kopfgeld bringt ein blaues Teil, auf Stufe ${G.MAX_LEVEL} mit Glück ein episches. ↻ tauscht einen Steckbrief gegen Gold.`], nemHelp = ['Erzfeind', 'Wirst du ab Stufe 5 besiegt, merkt sich das jemand: der Sieger selbst oder ein Handlanger des Bosses. Er lauert dir später in einem Questgebiet auf. Gewinnst du die Revanche, bekommst du ein gutes Beutestück.'];
  // Questgebiete: passende zuerst, zu niedrige/zu hohe eingeklappt
  if (UI.sub.map === 'zone') {
    const fit = z => z.lv[1] >= L - 3 && z.lv[0] <= L + 3;
    const main = G.ZONES.filter(z => fit(z) || z.id === ch.loc.id), other = G.ZONES.filter(z => !main.includes(z));
    const low = other.filter(z => z.lv[1] < L), high = other.filter(z => z.lv[1] >= L);
    // Stufe 60: frühere Gebiete in einer schweren Fassung
    const hard = L >= G.MAX_LEVEL ? `<div class="panel">${h3('Schwere Gebiete', 'mit bevorzugter Beute')}<div class="hzs">${G.HARD_ZONES.map(z => {
      const st = ch.q[z.id] || { i: 0 }, n = G.zoneQuests(z).length, here = ch.loc.id === z.id;
      return `<button class="${here ? 'on' : ''}" data-act="travel" data-v="zone:${z.id}" title="Hinreisen"><span class="hi">${CAT_I[z.cat]}</span><span class="ht"><b>${G.esc(G.ZONE_MAP[z.base].n)}</b><span class="small muted">${G.CAT_N[z.cat]} · ${here ? '<span class="gold">📍 hier</span>' : st.i >= n ? '✓' : `${st.i}/${n}`}</span></span></button>`;
    }).join('')}</div><div class="small muted mt6">Antippen reist sofort dorthin. Die Zahl zeigt erledigte Quests.</div></div>` : '';
    // Höhere und niedrigere Gebiete stehen in einem eigenen Fenster, nichts klappt in der Seite auf
    const otherZ = other.length && ['Andere Gebiete', `<div class="panel">${h3('Andere Gebiete', `${other.length} weitere`)}${high.length ? `<div class="kvh">Höher</div>${high.map(z => row('zone', z)).join('')}` : ''}${low.length ? `<div class="kvh">Niedriger</div>${low.map(z => row('zone', z)).join('')}` : ''}</div>`, [high.length && `${high.length} höher`, low.length && `${low.length} niedriger`].filter(Boolean).join(' · ')];
    return head + secs('zone', [['Kopfgelder', bounty(), `${ch.bounty.list.length} offen${ch.nem ? ' · 👿' : ''}`], hard && ['Schwere Gebiete', hard, 'bevorzugte Beute'], otherZ, ['Gebiete', `<div class="panel">${h3('Gebiete', `passend für Stufe ${L}`)}${L < G.MAX_LEVEL && G.autoTravel() ? swZone() : ''}<div class="zgrid">${main.map(z => row('zone', z)).join('')}</div></div>`]]) + `${help([['Gebiete', 'Jedes Gebiet hat eigene Quests, einen seltenen Gegner und am Ende einen Boss, der dich eine von drei Belohnungen wählen lässt. Die Farbe der Stufe zeigt, wie gefährlich es für dich ist, zu leichte Gebiete lehren kaum noch etwas.'], ['Meisterschaft', `Ein Gebiet ist gemeistert, wenn alle Helden zusammen seine Quests erledigt, den seltenen Gegner besiegt, ein Kopfgeld auf ihn erfüllt und alle Sammelstücke von dort gefunden haben. Dann gilt dort für immer: ${G.mastDesc()}, auch im schweren Gebiet. Jedes gemeisterte Gebiet gibt +${G.FAME.mast} Ruhm.`], bountyHelp, nemHelp, L >= G.MAX_LEVEL && ['Schwere Gebiete', `Alte Gebiete, nun voller starker Gegner (+${Math.round((G.HARD.hp - 1) * 100)} % Gesundheit, +${Math.round((G.HARD.dmg - 1) * 100)} % Schaden). Dafür mehr Erfahrung und Gold, Beute mit +${G.HARD.ilvl} Itemlevel, und jedes Gebiet hat seine bevorzugte Ausrüstung.`]])}`;
  }
  // Stollen, Turm und Raids öffnen sich über die Felder oben
  // Ab Stufe 58 sind die Raids das Hauptziel und stehen als eigener Kasten offen vor den Dungeons
  const raidN = `${G.RAIDS.filter(d => (ch.clears || {})[d.id]).length} von ${G.RAIDS.length} geschafft`, raidMain = L >= G.MAX_LEVEL - 2;
  const raidP = L >= G.MAX_LEVEL - 10 && ['Raids', `<div class="panel">${h3('🐉 Raids', L < G.MAX_LEVEL ? `🔒 ab Stufe ${G.MAX_LEVEL - 2}` : `${G.RAIDS.filter(d => (ch.clears || {})[d.id]).length} von ${G.RAIDS.length} geschafft`)}${G.RAIDS.map(d => row('raid', d)).join('')}</div>`, raidMain ? undefined : ch.loc.type === 'raid' ? '📍 du bist hier' : raidN];
  const raidHelp = ['Raids', 'Allein gegen die Mächtigsten der Welt, um epische Beute und Set-Teile. Fürs Flammenherz genügt blaue Ausrüstung, der Sturmthron verlangt epische. Wer scheitert, findet den Boss beim nächsten Mal geschwächt. Jede Welle, die dich voll trifft, macht die nächste stärker: Abwehren lohnt sich hier am meisten.'];
  // Zu leichte Dungeons wandern nach „Andere“, sobald ihr erster Sieg geholt ist, auf Stufe 60 immer
  const grey = d => lvClass((d.lv[0] + d.lv[1]) / 2 - L, L) === 'lv-grey';
  const dLow = d => (d.lv[1] < L - 8 || (grey(d) && (L >= G.MAX_LEVEL || (ch.dfirst || {})[d.id]))) && ch.loc.id !== d.id;
  const dHigh = d => d.lv[0] > L + 5 && ch.loc.id !== d.id, dMain = G.DUNGEONS.filter(d => !dLow(d) && !dHigh(d)), dOld = G.DUNGEONS.filter(dLow), dNew = G.DUNGEONS.filter(dHigh);
  dMain.sort((a, b) => a.lv[0] - b.lv[0]); // feste Reihenfolge nach Stufe, das Ziel trägt „★ Empfohlen“
  const dv = delveSecs(ch), at = { delve: 'Stollen', tower: 'Turm', raid: 'Raids' }[ch.loc.type];
  const extra = [...dv.list, raidP].filter(Boolean).map(s => (s[0] === at && s[0] !== 'Raids' ? [s[0], s[1], '📍 du bist hier'] : s));
  const otherD = (dNew.length || dOld.length) && ['Andere Dungeons', `<div class="panel">${h3('Andere Dungeons', `${dNew.length + dOld.length} weitere`)}${dNew.length ? `<div class="kvh">Höher</div>${dNew.map(d => row('dungeon', d)).join('')}` : ''}${dOld.length ? `<div class="kvh">Niedriger</div>${dOld.map(d => row('dungeon', d)).join('')}` : ''}</div>`, [dNew.length && `${dNew.length} höher`, dOld.length && `${dOld.length} niedriger`].filter(Boolean).join(' · ')];
  // Offen steht zuerst, was gerade das Ziel ist: Dungeons, später Raids
  const dunP = ['Dungeons', `<div class="panel">${h3('Dungeons', `passend für Stufe ${L}`)}<div class="zgrid">${dMain.map(d => row('dungeon', d)).join('') || '<div class="small muted">Auf deiner Stufe gibt es noch keinen.</div>'}</div></div>`], rp = extra.filter(s => s[0] === 'Raids'), rest = extra.filter(s => s[0] !== 'Raids');
  return head + secs('dungeon', [...rest, ...(raidMain && goalD && !goalD.raid ? [otherD, dunP, ...rp] : [...rp, otherD, dunP])]) + `${help([
      ['Dungeons', 'Der erste Sieg in jedem Dungeon bringt viel Erfahrung und ein blaues Teil deiner Wahl. Drinnen warten Elite-Gruppen und Bosse mit Wutanfall und Flächenschaden, fang ihn mit einer Schutz- oder Volksfähigkeit ab. Fällst du, geht es hinter dem letzten Boss weiter. Jeder Dungeon hütet sein eigenes Dungeon-Set.'],
      L >= G.MAX_LEVEL && ['Heroisch', `Heroisch kämpfst du in jedem Dungeon gegen Gegner der Stufe ${G.MAX_LEVEL}. Jede Stufe: härtere Gegner, +${G.HERO_ILVL} Itemlevel, mehr Gold und öfter epische Beute. Ein Sieg öffnet die nächste Stufe, neue Rekorde bringen Ahnenpunkte.`],
      ...dv.help, raidP && raidHelp
    ])}`;
}
// Turm: Herausforderung neben dem Hauptweg, zu finden bei den Stollen (ab Stufe 60)
const towerHelp = () => ['Turm',  `Jede Etage ein einzelner Gegner, stärker als der vorige, jede 5. mit Flächenschaden, jede 10. mit zweiter Phase. Neue Rekorde bringen Gold und Paragon-Erfahrung, jede 10. Etage bis 100 dazu Ruhm. Du beginnst bei der Hälfte deines Rekords.`];
function towerPanel(ch) {
  const t = G.tower(ch), here = ch.loc.type === 'tower', f = here ? t.f : G.towerStart(ch), fl = G.towerFloor(f), ok = ch.level >= G.MAX_LEVEL;
  return `<div class="panel">${h3('🗼 Turm der Prüfungen', `Rekord: Etage ${t.best}`)}
    <div class="srow"><span>${here ? 'Aktuelle Etage' : 'Startetage'}</span><b>${f}</b></div>
    <div class="srow"><span>Gegner</span><b>${G.esc(fl.n)}</b></div>
    <div class="srow"><span>Gesundheit</span><b>${G.fmt(G.mobHp(60) * fl.hp * G.prMult(ch))}</b></div>
    <div class="srow"><span>Wutanfall</span><b>nach ${G.TOWER.enrage} Sek.</b></div>
    <div class="small gold">Rolle: Ruhm. Je 10 Etagen Rekord +${G.FAME.tower} Ruhm, bis Etage 100.</div>
    <div class="srow"><span>Belohnung für Etage ${t.best + 1}</span><span class="tar">${G.money(Math.round(G.mobGold(60) * (4 + (t.best + 1) * 0.6)))} · Paragon-EP${(t.best + 1) % 10 === 0 && t.best < 100 ? ` · +${G.FAME.tower} Ruhm` : ''}</span></div>
    ${here ? '<div class="small good mt8">✓ Du bist im Turm.</div>' : `<button class="pri wide" data-act="towerGo" ${ok ? '' : 'disabled'}>Turm betreten${ok ? '' : ` (ab Stufe ${G.MAX_LEVEL})`}</button>`}</div>`;
}
