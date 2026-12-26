// Fenster Kampf
// ---------- Kampf ----------
const CLS_ICON = { warrior: '⚔️', paladin: '🔨', hunter: '🏹', rogue: '🗡️', priest: '✨', shaman: '⚡', mage: '🔮', warlock: '😈', druid: '🌿' };
// Symbol eines Gegners nach seinem Namen (erster Treffer gilt)
const MOB_ICON = [
  [/spinne|witwe|ascheweber/, '🕷️'], [/skorpi/, '🦂'], [/fledermaus|pestschwinge/, '🦇'], [/raptor/, '🦖'], [/lurch/, '🐸'], [/krokilisk|basilisk/, '🐊'],
  [/schlange|syssra/, '🐍'], [/krebs|schere/, '🦀'], [/wyrm|drach|drak/, '🐉'], [/wurm|kriecher/, '🐛'], [/insekt/, '🪲'], [/affe/, '🦍'], [/panther|schattenkralle/, '🐆'],
  [/wolf|hund|worg|rudel|eiszahn/, '🐺'], [/eber$|grimmhauer/, '🐗'], [/bär/, '🐻'], [/ratte/, '🐀'], [/stachelschwein/, '🦔'], [/geier|bussard|schreiter|läufer|harpyie/, '🦅'],
  [/büffel|grauhorn|donnerhuf/, '🐃'], [/ghul|leiche|skelett|knochen|seuche|erzlich|toten|aasfresser/, '💀'], [/geist|gespenst|irrwisch|verflucht/, '👻'],
  [/teufel|dämon|imp$/, '👿'], [/kultist|fanatik|priester|magier|hexe|mönch|inquisitor|rufer|prophet|schamane|abt|bruder|alchemist/, '🧙'],
  [/glut|feuer|flamm|lava|magma|brand|asche/, '🔥'], [/riese|troll|oger|yeti|-ork/, '👹'], [/^eis|frost/, '❄️'], [/sturm|blitz|donner/, '⚡'],
  [/stein|fels|^erd|titan|konstrukt/, '🗿'], [/dorn|wurzel|moos|baum|stachel/, '🌿'], [/kobold|gnoll|zentaur/, '👺'], [/fisch|sirene|murk|slarrk/, '🐟'],
  [/bandi|wegelagerer|schläger|räuber|pirat|kapitän|schlitzer|aufrührer/, '🥷'], [/wächter|krieger|aufseher|general|kriegsherr/, '🛡️']
];
const mobIcon = m => { const n = (m.of || m.n).toLowerCase(), f = MOB_ICON.find(([re]) => re.test(n)); return f ? f[1] : m.boss ? '👑' : '👹'; };
function combatShell() {
  return `<div class="cview" id="cview"><div class="cleft">
  <div class="panel place"><div class="unit"><b id="locn"></b><span class="pill" id="locmode"></span></div><div id="quest"></div><div id="goal"></div></div>
  <div class="vs">
    <div class="panel cframe" id="pframe" data-act="meInfo" title="Antippen für deine Effekte">
      <div class="stage" id="pstage"><span class="port" id="pport"></span></div>
      <div class="cname" id="pname"></div><div class="csub" id="pinfo"></div>
      <div class="bar hp"><div class="ghost" id="phg"></div><div id="php"></div><span id="phpt"></span></div>
      <div class="cslot">
        <div class="bar" id="presb"><div id="pres"></div><span id="prest"></span></div>
        <div class="bar pet" id="petb"><div id="petf"></div><span id="pett"></span></div>
        <div class="combo" id="combo"></div>
        <div class="bar cast" id="castb"><div id="castf"></div><span id="castt"></span></div>
      </div>
      <div class="efx" id="pbuffs"></div>
    </div>
    <div class="panel cframe foe" id="mframe" data-act="mobInfo" title="Antippen für Gegner-Infos">
      <div class="stage" id="mstage"><span class="port" id="mport"></span></div>
      <div class="cname" id="mname"></div><div class="csub" id="mlvl"></div>
      <div class="bar hp enemy"><div class="ghost" id="mhg"></div><div id="mhp"></div><i class="ptick" id="mtick" title="Zweite Phase"></i><span id="mhpt"></span></div>
      <div class="cslot" id="madds"></div>
      <div class="efx" id="mdebs"></div>
    </div>
  </div>
  <div class="cstat" id="phase"></div>
  <div class="panel cab"><div class="abar" id="abar"></div><div class="belt" id="belt"></div></div>
  <div class="keystats crate" id="sess"></div></div>
  <div class="panel clogp"><div class="unit"><span class="seg mini" style="justify-content:flex-start"><button id="clog" data-act="sub" data-v="combat|log">🗒️ Log</button><button id="cdmg" data-act="sub" data-v="combat|dmg">📊 Auswertung</button></span>
      <select id="lfsel" data-set="logFilter" class="sm" aria-label="Log filtern">${[[1, 'Kämpfe'], [0, 'Treffer'], [2, 'Wichtiges'], [3, 'Automatik']].map(([v, n]) => `<option value="${v}" ${G.acc.settings.logFilter === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <button id="dreset" class="sm" data-act="dmgReset">Schaden zurücksetzen</button></div>
    <div class="log mt6" id="log"></div><button id="lnew" class="sm" data-act="logTop">⬆️ Neues</button><div class="mt6" id="dmgt"></div></div></div>`;
}
// ---------- Log ----------
// Symbol eines Treffers: aus der Fähigkeit gleichen Namens, sonst nach Art
let HIT_I = null;
function hitIcon(l) {
  if (l.foe) return mobIcon({ n: l.foe });
  const n = l.m.replace(' (Echo)', '');
  if (!HIT_I) { HIT_I = { Schuss: '🏹', Angriff: '⚔️', Nebenhand: '⚔️', Zusatzangriff: '⚔️', Gegenschlag: '⚔️', Vergeltung: '🌵', 'Zweiter Begleiter': '🐾', 'Wilder Angriff': '🐾', 'Überspringender Schaden': '💥', Klingengift: '🧪', Qual: '🌀', Entzünden: '🔥', Siegel: '🔨', 'Arkane Geschosse': '🔮', 'Zweiter Atem': '💨', 'Brennendes Licht': '🌟' }; for (const id in G.ABIL) HIT_I[G.ABIL[id].n] = HIT_I[G.ABIL[id].n] || G.ABIL[id].i; }
  return HIT_I[n] || (n === G.petName(G.char()) ? '🐾' : l.c === 'heal' ? '💚' : '✨');
}
// Eine Zeile: Symbol, Text, Wert rechts
function logRow(l, clock) {
  const e = EMO.exec(l.m), tx = e ? l.m.slice(e[0].length) : l.m, num = typeof l.v === 'number';
  const ic = e ? e[1] : num || l.foe || l.c === 'miss' ? hitIcon(l) : l.c === 'lvl' ? '✨' : '·';
  const v = clock ? new Date(l.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
    : l.v === undefined ? '' : num ? (l.c === 'hurt' || l.c === 'pet' || l.v < 0 ? '−' : l.c === 'heal' ? '+' : '') + G.fmt(Math.abs(l.v)) : l.v;
  const note = l.x > 1 ? ` <small>×${l.x}</small>` : l.add ? ' <small>gesamt</small>' : l.crit || l.c === 'crit' ? ' <small>kritisch</small>' : '';
  return `<div class="lr ${clock ? 'lc ' : ''}${l.c}"><i>${ic}</i><span>${tx}${note}</span><b>${v}</b></div>`;
}
// Kopf eines Kampfes: wer, wie lange, was es gebracht hat
function fightHead(f, live, items) {
  const won = f.st === 'won', lost = f.st === 'lost', s = Math.max(1, Math.round(f.dur));
  const r = live ? '<span class="gold">läuft</span>' : lost ? '<span class="bad">Niederlage</span>' : !won ? '<span class="muted">abgebrochen</span>' : f.xp > 0 ? `<span class="xp">+${G.fmt(f.xp)} EP</span>` : 'besiegt';
  return `<div class="lf${live ? ' live' : lost ? ' lost' : ''}"><i>${mobIcon(f)}</i><span class="lfn">${f.boss && mobIcon(f) !== '👑' ? '👑 ' : f.rare ? '⭐ ' : ''}${G.esc(f.n)}${f.more > 0 ? ` <small>und ${f.more} ${f.more > 1 ? 'weitere' : 'weiterer'}</small>` : ` <small>Stufe ${f.L}</small>`}</span><b>${r}</b>
    <span class="lfs">${s < 60 ? s + ' Sek.' : G.dur(s)} · ${G.fmt(f.out)} Schaden · ${lost ? `Gegner noch ${f.left} %` : `${G.fmt(f.in)} erlitten`}</span><b class="lfs">${f.gold > 0 ? '+' + G.money(f.gold) : ''}</b></div>`
    + (items && f.items.length ? f.items.map(h => `<div class="lr loot">${h.replace(/^(\S+)\s/, '<i>$1</i><span>')}</span></div>`).join('') : '');
}
function logHtml(C, lf) {
  if (lf === 3) return C.logImp.filter(l => /^🤖/.test(l.m)).reverse().map(l => logRow(l, 1)).join('') || '<div class="muted">Hier steht, was deine Automatiken erledigt haben. Einschalten unter ⚙️ Beute & Automatik.</div>';
  if (lf === 2) { G.acc.evUnread = 0; return eventRows() || `<div class="muted">${NO_EV}</div>`; }
  const rows = (lf === 1 ? C.logImp.filter(l => !l.item) : C.log.concat(C.logImp)).sort((a, b) => b.n - a.n);
  const by = {}, loose = [], known = {}; C.fights.forEach(f => { known[f.id] = 1; });
  rows.forEach(l => { if (!l.f) loose.push(l); else if (known[l.f]) (by[l.f] = by[l.f] || []).push(l); });
  const blocks = C.fights.filter(f => lf === 1 || by[f.id] || f === C.fight).map(f => ({ n: f.id, f })).concat(loose.map(l => ({ n: l.n, l }))).sort((a, b) => b.n - a.n);
  let out = '', left = lf === 1 ? 60 : 90;
  for (const b of blocks) {
    if (left <= 0) break;
    if (b.l) { out += logRow(b.l); left--; continue; }
    out += fightHead(b.f, b.f === C.fight && C.phase === 'fight' && !!C.mob, lf === 1); left--;
    // gleiche Treffer direkt hintereinander zusammenfassen
    // Wichtiges und was nach einer Niederlage passiert steht in der Reihenfolge, in der es geschah
    const m = [], all = by[b.f.id] || [], after = all.filter(l => lf === 1 || (b.f.end && l.n > b.f.end)).reverse();
    for (const l of after.concat(all.filter(l => !after.includes(l)))) { const p = m[m.length - 1]; if (p && typeof l.v === 'number' && typeof p.v === 'number' && !l.add && p.m === l.m && p.c === l.c && !p.crit === !l.crit) { p.x = (p.x || 1) + 1; p.v += l.v; } else m.push(Object.assign({}, l)); }
    for (const l of m) { out += logRow(l); left--; }
  }
  return out || '<div class="muted">Noch keine Kämpfe.</div>';
}
// Sitzungsrückblick
function sessionView(ch, C) {
  const s = C.ses, st = s.simT, h = st / 3600, ph = v => (st >= 60 ? ` <span class="muted small">(${G.fmt(v / h)}/Std.)</span>` : '');
  const QN = ['Plunder', 'Gewöhnlich', 'Grün', 'Blau', 'Episch', 'Legendär'];
  const loot = [0, 1, 2, 3, 4, 5].filter(q => s['q' + q]).map(q => `<span class="q${q}">${QN[q]} ${s['q' + q]}</span>`).join(' · ') || '<span class="muted">noch keine</span>';
  const para = ch.para ? ch.para.lvl : 0;
  return `<div class="kv small">
    <span>Spielzeit</span><span>${G.dur(st)}</span>
    <span>Siege</span><span>${G.fmt(s.kills)}${ph(s.kills)}</span>
    <span>Erfahrung</span><span>+${G.fmt(s.xp)}${ph(s.xp)}</span>
    ${ch.level > (s.lvl0 || ch.level) ? `<span>Stufen</span><span class="gold">${s.lvl0} → ${ch.level}</span>` : ''}
    ${para > (s.para0 || 0) ? `<span>Paragon</span><span class="gold">${s.para0 || 0} → ${para}</span>` : ''}
    <span>Gold</span><span>${G.money(s.money)}${st >= 60 ? ` <span class="muted small">(${G.money(Math.round(s.money / h))}/Std.)</span>` : ''}</span>
    <span>Bosse</span><span>${s.bosses || 0}</span>
    <span>Seltene Gegner</span><span>${s.rares || 0}</span>
    ${s.parry ? `<span>Flächenschaden abgewehrt</span><span class="good">${s.parry}×</span>` : ''}
    ${s.counter ? `<span>Gegenstöße</span><span class="good">${s.counter}×</span>` : ''}
    <span>Niederlagen</span><span class="${s.deaths ? 'bad' : ''}">${s.deaths || 0}</span>
    <span>Beute</span><span>${loot}</span></div>
    ${s.best && s.best.length ? `<div class="small muted mt6">Beste Funde</div><div class="small">${s.best.slice().sort((a, b) => b.q - a.q).map(b => `${b.i} <span class="q${b.q}">${G.esc(b.n)}</span>`).join('<br>')}</div>` : ''}
    <div class="small muted mt6">Die Sitzung beginnt beim Laden des Spiels oder beim Heldenwechsel.</div>`;
}
// Schadensaufschlüsselung je Fähigkeit (laufende Sitzung)
function dmgTable(C) {
  const rows = Object.entries(C.abStats).filter(([, s]) => s.sum > 0 || s.miss).sort((a, b) => b[1].sum - a[1].sum);
  const tot = rows.reduce((s, [, x]) => s + x.sum, 0);
  if (!tot) return '<div class="small muted">Noch kein Schaden verursacht.</div>';
  const ft = Math.max(1, (C.ses.fightT || 0) - (C.dmgT0 || 0));
  return `<div class="unit small mb6"><span>Gesamt <b>${G.fmt(tot)}</b></span><span>im Kampf <b class="gold">${G.fmt(tot / ft)}</b> DPS</span></div>
    <div class="dmgt">${rows.map(([n, s]) => {
      const p = s.sum / tot * 100, hits = s.n + (s.miss || 0);
      return `<div class="drow"><div class="unit small"><b>${G.esc(n)}</b><span>${G.fmt(s.sum)} · <b>${G.dec(p, 1)} %</b></span></div>
        <div class="dbar"><div style="width:${p}%"></div></div>
        <div class="small muted">${s.n} Treffer · Ø ${G.fmt(s.n ? s.sum / s.n : 0)} · höchster ${G.fmt(s.max || 0)} · kritisch ${s.n ? Math.round(s.crit / s.n * 100) : 0} %${s.miss ? ` · verfehlt ${Math.round(s.miss / hits * 100)} %` : ''}</div></div>`;
    }).join('')}</div>`;
}
// Nächstes Ziel: die wichtigste offene Sache, antippen führt dorthin
G.nextGoal = ch => {
  const L = ch.level, money = G.acc.money;
  const enc = G.C && G.C.enc, dr = G.delveRun(ch);
  if (dr && dr.pick) return { t: 'Wähle einen Segen, um weiterzugehen', act: 'delveOpen', v: '', cls: 'now', i: '✨' };
  if (enc) return { t: `<b>${enc.n}</b> · noch ${Math.max(1, Math.ceil(enc.t))} Sek.`, act: 'encOpen', v: '', cls: 'now', i: enc.i };
  if (G.legWait(ch)) return { t: '<b>Etwas Legendäres wartet:</b> jetzt aufdecken', act: 'legOpen', v: '', cls: 'now leg', i: '🌠' };
  const rv = G.C && G.C.review;
  if (rv && !rv.seen && Date.now() - rv.t < 120000) return { t: `Rückblick: Niederlage gegen ${G.esc(rv.n)}`, act: 'review', v: '', cls: 'now', i: '📋' };
  const tip = UI.hint(ch);
  if (tip) return tip;
  // Bessere Ausrüstung liegt bereit: anlegen muss sie der Spieler
  const nUp = Object.keys(G.bagUpgrades(ch)).length;
  if (nUp) return { t: `<b>${nUp} ${nUp === 1 ? 'Verbesserung' : 'Verbesserungen'}</b> in den Taschen anlegen`, act: 'goSub', v: 'hero|gear', i: '▲', cls: 'one' };
  // Mehrere Kleinigkeiten offen: ein Tipp erledigt alle
  const ch2 = G.chores(ch);
  if (ch2.length >= 2) return { t: `<b>${ch2.length} Dinge erledigen</b> <span class="muted">${ch2.map(x => x[1]).join(', ')}</span>`, act: 'chores', v: '', i: '🧹', cls: 'one' };
  // Laufende Regel: neuer Dungeon, danach zurück
  const au = ch.auto;
  if (au && au.dFirst && G.autoTravel() && au.dz && ch.loc.id === au.dz) return { t: `<b>${G.esc(G.DUNGEON_MAP[au.dz].n)}</b>, danach zurück <span class="muted">· abbrechen</span>`, act: 'dzStop', v: '', i: '🤖', cls: 'one' };
  // Dungeon geschafft: Abschluss ansehen
  const lr = G.C && G.C.lastRun;
  if (lr && !lr.seen && Date.now() - lr.t < 90000) return { t: `<b>${G.esc(lr.n)}</b> geschafft <span class="muted">· Beute ansehen</span>`, act: 'runSum', v: '', i: '🏆', cls: 'one' };
  if (ch.inv.length >= G.capacity(ch)) return { t: 'Taschen voll: Plunder verkaufen oder größere Taschen kaufen', act: 'goSub', v: 'bags|inv' };
  const adv = G.zoneAdvice(ch);
  if (adv && (!G.zoneAuto() || ch.stay === ch.loc.id)) return { t: G.questsDone(ch, G.ZONE_MAP[ch.loc.id]) && G.ZONE_MAP[ch.loc.id].lv[1] >= ch.level - 2 ? `Aufträge erfüllt: neue Quests in ${G.esc(adv.n)}` : `${G.esc(G.locName(ch))} ist zu leicht: weiter nach ${G.esc(adv.n)}`, act: 'travel', v: 'zone:' + adv.id };
  if ((ch.qrew || []).length) return { t: `Belohnung für ${G.esc(ch.qrew[0].b)} wählen`, act: 'rewOpen', v: '' };
  const sr = G.sagaReady(ch);
  if (sr) return { t: `Saga: ${G.esc(sr)}`, act: 'goSub', v: 'map|saga', i: '📖' };
  const nc = G.acc.chests.length;
  if (nc) return { t: `${nc} ${nc === 1 ? 'Schatztruhe' : 'Schatztruhen'} öffnen`, act: 'goSub', v: 'bags|inv' };
  const tp = G.talentPoints(ch);
  if (tp > 0) return { t: `${tp} Talentpunkt${tp > 1 ? 'e' : ''} verteilen`, act: 'goSub', v: 'hero|tal' };
  const pf = G.paraFree(ch);
  if (pf > 0) return { t: `${pf} Paragon-Punkt${pf > 1 ? 'e' : ''} verteilen`, act: 'goSub', v: 'hero|tal' };
  if (G.fameChOpen()) return { t: 'Ruhm-Meilenstein wählen', act: 'goSub', v: 'fame|ms' };
  const go = G.gemOpen(ch);
  if (go) return { t: `Edelstein einsetzen: leerer Sockel in ${G.esc(go.n)}`, act: 'sockOpen', v: go.id, i: '💎' };
  if (G.tabOpen('shop') && !G.trader(ch).seen) return { t: 'Neue Ware beim Händler', act: 'goSub', v: 'shop|buy' };
  const tc = G.trainTotal(ch);
  if (tc > 0) return { t: `Neue Ränge beim Lehrer${money >= tc ? '' : ' (noch ' + G.money(tc - money) + ' sparen)'}`, act: 'goSub', v: 'hero|abil' };
  const mt = G.MOUNTS[(ch.mount || 0) + 1];
  if (mt && L >= mt.lvl && money >= mt.price) return { t: `${mt.n} jetzt kaufbar!`, act: 'goSub', v: 'shop|buy' };
  // Dungeons: der erste Abschluss ist der beste Weg zu Erfahrung und Ausrüstung
  const run = ch.loc.type === 'dungeon', nd = G.nextDungeon(ch);
  if (nd && ch.loc.id !== nd.id) return { t: `Neuer Dungeon: ${nd.n} ${G.legMiss(ch, [nd]) ? '<span class="q5 nw">🌠 Legendäres möglich</span>' : `<span class="nw">(+${G.fmt(G.firstXp(G.runLevel(ch, nd)))} EP)</span>`}`, act: 'goSub', v: 'map|dungeon', i: '🏰' };
  if (run && L < G.MAX_LEVEL && (ch.dfirst || {})[ch.loc.id]) { const bz = G.bestZone(ch); return { t: `Dungeon geschafft: weiter nach ${G.esc(bz.n)}`, act: 'travel', v: 'zone:' + bz.id }; }
  if (L >= G.DELVE.lvl && !G.delve(ch).runs && !dr && ch.loc.type === 'zone') return { t: 'Neu auf der Karte: die Tiefen Stollen', act: 'goSub', v: 'map|delve' };
  const empty = ['neck', 'back', 'ring1', 'ring2', 'trinket1', 'trinket2'].concat(G.ARMOR_SLOTS).filter(s => !ch.eq[s]);
  if (empty.length && L >= 20) return { t: `Leerer Platz: ${[...new Set(empty.map(s => G.SLOT_N[s]))].slice(0, 3).join(', ')}. Dungeons und seltene Gegner helfen`, act: 'goSub', v: 'hero|gear' };
  if (L < G.MAX_LEVEL) {
    // Ganz am Anfang steht das Abenteuer, nicht das Menü
    const z0 = ch.loc.type === 'zone' && G.ZONE_MAP[ch.loc.id];
    if (z0 && L < 3 && (ch.q[z0.id] || { i: 0 }).i < G.zoneQuests(z0).length) return { t: `Befreie ${z0.n} von „${z0.boss}“`, act: 'qList', v: '', i: '⚔️' };
    if (mt && L >= mt.lvl && money >= mt.price * 0.5) return { t: `${mt.n}: noch ${G.money(mt.price - money)} sparen`, act: 'goSub', v: 'shop|buy' };
    const nxt = G.CLASSES[ch.cls].abil.map(id => G.ABIL[id]).filter(a => !a.talent && a.lvl > L).sort((a, b) => a.lvl - b.lvl)[0];
    const win = Object.keys(G.UNLOCK).find(t => !G.tabOpen(t));
    if (win && (!nxt || G.UNLOCK[win] <= nxt.lvl)) return { t: `Stufe ${G.UNLOCK[win]}: Fenster ${G.UNLOCK_N[win]} öffnet sich`, act: 'tab', v: win };
    if (nxt) return { t: `Stufe ${nxt.lvl}: neue Fähigkeit ${nxt.i} ${nxt.n}`, act: 'goSub', v: 'hero|abil' };
    return { t: `Stufe ${G.MAX_LEVEL} erreichen, noch ${G.MAX_LEVEL - L} Stufe${G.MAX_LEVEL - L > 1 ? 'n' : ''}`, act: 'tab', v: 'map' };
  }
  const P = G.endPath(ch), no = `<span class="muted">Schritt ${P.at + 1} von 3:</span> `;
  if (P.next) return { t: no + P.next.n + (G.legMiss(ch, [P.next]) ? ' <span class="q5 nw">🌠 Legendäres möglich</span>' : ''), act: 'goSub', v: P.steps[P.at].go, i: P.steps[P.at].i };
  const E = G.endGoals(ch);
  return { t: `<b>Ziele auf 60</b> <span class="muted">· Empfohlen: ${G.esc(E.rec.n)}</span>`, act: 'goals60', v: '', i: '🎯' };
};
// Bewegungen im Kampf: kurze Stöße bei Treffern, Aufblitzen bei kritischen Treffern, Auftritt der Bosse
const calm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const fxOn = () => G.acc.settings.anim !== false && !calm.matches && !document.hidden;
const MOVE = { hitR: [[0, 0], [5, -1], [-2, 0], [0, 0]], hitL: [[0, 0], [-5, -1], [2, 0], [0, 0]], goR: [[0, 0], [-2, 0], [9, -2], [0, 0]], goL: [[0, 0], [2, 0], [-9, -2], [0, 0]] };
function nudge(id, kind, big) {
  const el = $(id); if (!el || !el.animate) return;
  const now = Date.now(); if (!big && now - (el._mv || 0) < 260) return; el._mv = now;
  const k = big ? 1.8 : 1; el.animate(MOVE[kind].map(([x, y]) => ({ transform: `translate(${x * k}px,${y * k}px)` })), { duration: big ? 300 : 230, easing: 'ease-out' });
}
function flashOn(stage, red) { const f = document.createElement('div'); f.className = 'flash' + (red ? ' red' : ''); stage.prepend(f); setTimeout(() => f.remove(), 450); }
function combatMoves(list) {
  const pf = $('pstage'), mf = $('mstage'); if (!pf || !mf) return;
  const out = list.filter(f => f.kind === 'dmg' || f.kind === 'auto'), hurt = list.filter(f => f.kind === 'hurt'), oc = out.some(f => f.crit), hc = hurt.some(f => f.crit);
  if (out.length) { nudge('pport', 'goR', oc); nudge('mport', 'hitR', oc); if (oc) flashOn(mf); }
  if (hurt.length) { if (!out.length) nudge('mport', 'goL', hc); nudge('pport', 'hitL', hc); if (hc) flashOn(pf, 1); }
}
// Auftritt und Ende eines Bosses als kurze Einblendung über den Kämpfern
function bossShow(m) {
  const was = UI.fxMob; if (was === m) return; UI.fxMob = m;
  const vs = document.querySelector('.vs'), show = (ic, t, s, cls) => { vs.querySelectorAll('.bossin').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'bossin ' + cls; d.innerHTML = `<i>${ic}</i><b>${G.esc(t)}</b><span>${s}</span>`; vs.append(d); setTimeout(() => d.remove(), 2100); };
  if (!vs) return;
  const big = x => x && (x.boss || x.questBoss || x.nem) && !x.tower;
  if (big(m) && m.age < 2) show(mobIcon(m), m.n, m.nem ? `Dein Erzfeind · ${G.esc(m.of)}` : `Stufe ${m.L} · Boss`, '');
  else if (!m && big(was) && was.hp <= 0) { const lit = G.C.beam && Date.now() - G.C.beam < 3000; G.C.beam = 0; show(lit ? '🌠' : '🏆', was.n, lit ? 'hinterlässt etwas Legendäres' : 'besiegt', lit ? 'won lit' : 'won'); }
}
// Schwebende Kampfzahlen: steigen neben dem Porträt auf, ohne Namen und Balken zu verdecken
function drainFloats() {
  const C = G.C;
  if (!C.floats.length) return;
  const list = C.floats.splice(0);
  if (fxOn()) combatMoves(list);
  if (!G.acc.settings.floats || document.hidden) return;
  const pf = $('pstage'), mf = $('mstage'); if (!pf || !mf) return;
  list.slice(-6).forEach((f, i) => {
    const onPlayer = f.kind === 'heal' || f.kind === 'hurt' || f.kind === 'pmiss';
    const el = document.createElement('span');
    el.className = `float f-${f.kind}${f.crit ? ' crit' : ''}`;
    el.textContent = typeof f.v === 'number' ? G.fmt(f.v) : f.v;
    if (f.kind === 'miss' || f.kind === 'pmiss') el.textContent = String(f.v).replace('Ausgewichen', 'Ausweichen').replace('Absorbiert', 'Schild');
    // abwechselnd links und rechts vom Porträt
    UI.fside = !UI.fside;
    el.style[UI.fside ? 'left' : 'right'] = (2 + Math.random() * 14) + '%';
    el.style.animationDelay = (i * 0.05) + 's';
    (onPlayer ? pf : mf).appendChild(el);
    setTimeout(() => el.remove(), 1300);
  });
}
// Nur schreiben, wenn sich etwas geändert hat
const setH = (id, h) => { const el = $(id); if (el._h !== h) { el._h = h; el.innerHTML = h; } };
const cdT = t => (t < 100 ? Math.ceil(t) : Math.ceil(t / 60) + 'm');
// Effekte als Symbole in einer festen Zeile; Namen stehen im Info-Fenster
function efxRow(list) {
  const max = window.innerWidth < 700 ? 5 : 10, show = list.length > max ? list.slice(0, max - 1) : list;
  return show.map(e => `<span class="ef ${e.c}" title="${G.esc(e.n)}">${e.i}<small>${cdT(e.t)}</small></span>`).join('') + (list.length > max ? `<span class="ef more">+${list.length - show.length}</span>` : '');
}
const EMO = /^(\p{Extended_Pictographic}️?)\s*/u;
const abIcon = (id, d, n) => (G.ABIL[id] && G.ABIL[id].i) || (EMO.exec(n || '') || [])[1] || d;
const foeEffects = m => Object.entries(m.dots).map(([id, x]) => ({ i: abIcon(id, '🩸', x.n), n: x.n, t: x.t, c: 'deb', d: `${G.fmt(x.per)} Schaden pro Sek.` }))
  .concat(Object.entries(m.deb).map(([id, x]) => ({ i: abIcon(id, '🔻', x.n), n: x.n, t: x.t, c: 'deb', d: G.fxDesc(x.mods || {}) })));
const myEffects = C => Object.entries(C.buffs).map(([id, b]) => ({ i: abIcon(id, '✨', b.n), n: b.n, t: b.t, c: 'buf',
  d: [G.fxDesc(b.mods || {}), b.absorb > 0 ? `absorbiert noch ${G.fmt(b.absorb)} Schaden` : '', b.hot ? 'heilt über Zeit' : ''].filter(Boolean).join(', ') }));
// Erholung: als Symbol bei den Effekten und als Zeile im Info-Fenster
const restEf = ch => (ch.rest > 0 ? [{ i: '⏩', n: 'Erholung: +50 % Spieltempo', t: ch.rest * 60, c: 'buf' }] : []);
const restRow = ch => { const r = ch.rest || 0; return line(r > 0 ? '⏩' : '💤', `<b>${r >= 1 ? restMin(r) : r > 0 ? 'Unter 1 Min.' : 'Kein Vorrat'}</b><br><span class="small muted">${r > 0 ? '+50 % Spieltempo, bis sie aufgebraucht ist' : 'Füllt sich, während du nicht spielst'}</span>`, ''); };
const efxList = list => list.map(e => `<div class="srow"><span>${e.i} ${G.esc(e.n.replace(EMO, ''))}${e.d ? `<br><span class="small muted">${e.d}</span>` : ''}</span><b>${e.t < 100 ? Math.ceil(e.t) + ' Sek.' : Math.ceil(e.t / 60) + ' Min.'}</b></div>`).join('');

// Ort: Questbalken, Dungeon-Schritte oder Turm-Etage
function placeHtml(ch, C) {
  const line = (t, r = '') => `<div class="unit small pline"><span>${t}</span>${r ? `<b>${r}</b>` : ''}</div>`;
  let h = '';
  if (ch.loc.type === 'zone') {
    const z = G.ZONE_MAP[ch.loc.id], st = ch.q[z.id] || { i: 0, p: 0 }, qs = G.zoneQuests(z), q = qs[st.i];
    const x = C.qx;
    h = q ? `<div class="unit small pline qrow" data-act="qList"><span>📜 <span class="quest">${q.d}</span> <span class="muted">(Quest ${st.i + 1}/${qs.length})</span></span><b>${st.p}/${q.n}</b></div>` + `<div class="fill"><div style="width:${pct(st.p, q.n)}%"></div></div>${!x ? '' : `<div class="pline">${x.kind === 'escort' ? bar('hp', x.hp, x.max, `${x.n} ${Math.round(pct(x.hp, x.max))} %`) : bar('xp', x.t, x.max, `Noch ${Math.max(0, Math.ceil(x.t))} Sek.`)}</div>`}${q.type === 'boss' && !(C.mob && C.mob.questBoss) ? `<div class="pline unit small"><span class="muted">${C.callBoss ? 'Kommt als Nächstes' : G.bossWaits(st) ? `${st.l}× verloren, wartet auf dich` : st.l ? `${st.l}× gegen ihn verloren` : 'Taucht von selbst auf'}</span>${C.callBoss ? '' : '<button class="sm" data-act="callBoss">⚔️ Jetzt stellen</button>'}</div>` : ''}` : line('✅ Alle Quests dieses Gebiets erledigt');
  } else if (ch.loc.type === 'tower') {
    const t = G.tower(ch);
    h = line(`🗼 Etage <b>${t.f}</b>`, `Rekord ${t.best}`) + `<div class="small muted pnote">Nach einer Niederlage geht es ab Etage ${G.towerStart(ch)} weiter.</div>`;
  } else if (ch.loc.type === 'delve') {
    h = delvePlace(ch);
  } else if (C.run) {
    const r = C.run, at = Math.min(r.i, r.steps.length - 1), cur = r.steps[at];
    const next = r.steps.slice(at).find(s => s.type === 'boss');
    h = `<div class="pips">${r.steps.map((s, i) => `<i class="${s.type === 'boss' ? 'boss' : ''}${i < r.i ? ' done' : i === at ? ' cur' : ''}"${s.type === 'boss' ? ` title="${G.esc(r.d.bosses[s.b])}"` : ''}>${s.type === 'boss' ? '👑' : ''}</i>`).join('')}</div>`
      + line(next ? `${cur.type === 'boss' ? 'Boss' : 'Nächster Boss'}: ${G.esc(r.d.bosses[next.b])}` : '', `${at + 1}/${r.steps.length}`);
  }
  // Laufende Saga: eine Zeile, antippen öffnet sie
  const sc = G.sagaCur(ch);
  if (sc) {
    const x = sc.x, need = G.sagaNeed(x), on = G.sagaHere(ch, x) || x.k === 'pick' || x.k === 'mats';
    const pr = x.k === 'kill' || x.k === 'drop' ? `${sc.st.p}/${need}` : x.k === 'mats' ? `${Math.min(G.sagaHave(x), need)}/${need}` : '';
    h += `<div class="unit small pline qrow" data-act="goSub" data-v="map|saga"><span>📖 <span class="${on ? 'quest' : 'muted'}">${G.esc(x.d)}</span>${on ? '' : ` <span class="muted">(${G.esc(G.sagaWhere(x))})</span>`}</span>${pr ? `<b>${pr}</b>` : ''}</div>`;
  }
  // Fehlende Sammelstücke an diesem Ort (sobald der Held das erste Stück besitzt)
  const cz = ch.loc.type === 'zone' ? G.curiosAt(G.ZONE_MAP[ch.loc.id].base || ch.loc.id) : C.run ? G.curiosAt(ch.loc.id) : [], ck = cz.filter(c => G.curioHas(c.id)).length;
  if (cz.length && ck < cz.length && Object.keys(G.curios()).length) h += `<div class="small muted pnote qrow pcur" data-act="goSub" data-v="fame|curio">🏺 Sammelstücke in Truhen von hier: ${ck}/${cz.length}</div>`;
  const bh = (ch.bounty ? ch.bounty.list : []).filter(b => (b.k === 'rare' ? b.id : b.id.split('|')[0]) === ch.loc.id);
  if (bh.length) h += `<div class="small gold pnote">📌 Kopfgeld: ${bh.map(b => G.esc(b.n)).join(', ')}</div>`;
  return h;
}
// Lohnt sich jetzt eine Schutzfähigkeit? Kurz vor dem Flächenschaden oder im Wutanfall
const guardNow = (C, m) => !!(m && m.mech && C.phase === 'fight' && !C.buffs.guard && ((m.mech.aoe && m.aoeT <= G.GUARD_WIN) || m.enraged));
// Statuszeile unter den Kämpfern: Boss-Mechaniken oder was der Held gerade tut
function statusHtml(C, m, adds) {
  if (m && C.phase === 'fight') {
    const x = m.mech, out = [];
    if (x) {
      const e = Math.max(0, Math.ceil(x.enrage - m.age)), a = Math.max(0, Math.ceil(m.aoeT));
      const gd = !!C.buffs.guard, now = guardNow(C, m);
      out.push(m.enraged ? `<span class="${gd ? 'ok' : 'hot'}" title="Wutanfall${gd ? ' gebremst' : ''}">😡 ${gd ? 'gebremst' : 'Wutanfall!'}</span>` : `<span class="${e <= 10 ? 'hot' : ''}">😡 Wutanfall ${e} Sek.</span>`);
      // Geschätzte Zeit bis zum Sieg aus dem Schaden dieses Kampfes: blau, wenn es vor dem Wutanfall reicht
      const f = C.fight, k = f && f.dur >= 4 && f.out > 0 ? Math.ceil(Math.max(0, m.hp) / (f.out / f.dur)) : 0;
      if (k) out.push(`<span class="${m.enraged || k <= e ? 'ok' : 'hot'}" title="Geschätzte Zeit bis zum Sieg">⏳ Sieg ~${k < 100 ? k + ' Sek.' : Math.round(k / 60) + ' Min.'}</span>`);
      if (m.stag > 0) out.push(`<span class="stg">💫 Er wankt: zuschlagen! ${Math.ceil(m.stag)} Sek.</span>`);
      else if (x.aoe) out.push(gd && !m.enraged ? `<span class="ok">🛡️ Abwehr ${a} Sek.</span>` : `<span class="${a <= G.GUARD_WIN ? 'hot' : ''}">💥 ${now && a <= G.GUARD_WIN ? 'Abwehren!' : 'Fläche'} ${a} Sek.</span>`);
      // Die zweite Phase steht als Marke auf dem Lebensbalken und, sobald sie läuft, unter dem Namen des Gegners
      return out.join('');
    }
    return `<em>⚔️ Im Kampf${adds ? ` gegen ${adds + 1} Gegner` : ''}${m.magic ? ' · ✨ Zauberwirker' : ''}</em>`;
  }
  // Ohne Kampf steht das im Gegnerrahmen; die Zeile bleibt leer, damit nichts doppelt steht
  return '';
}
// Tempo: Zeit bis zur nächsten Stufe, EP, Gold und Schaden
function rateTiles(ch, C) {
  const s = C.ses, ok = s.simT >= 60, h = s.simT / 3600, max = ch.level >= G.MAX_LEVEL, p = max ? G.para(ch) : null;
  const xph = ok ? s.xp / h : 0, left = max ? G.paraNeed(p.lvl) - p.xp : G.xpNeed(ch.level) - ch.xp;
  const t = xph > 0 ? left / xph * 60 : 0;
  const time = !t ? '–' : t < 1 ? '< 1 Min.' : t < 60 ? `${Math.round(t)} Min.` : t < 6000 ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')} Std.` : '> 99 Std.';
  const gph = ok ? s.money / h : 0, gold = !ok ? '–' : G.money(gph >= 1e6 ? Math.round(gph / 1e4) * 1e4 : gph >= 1e4 ? Math.round(gph / 100) * 100 : Math.round(gph));
  const dmg = Object.values(C.abStats).reduce((a, x) => a + x.sum, 0), ft = (s.fightT || 0) - (C.dmgT0 || 0);
  const tile = (v, n, c) => `<div><b${c ? ` class="${c}"` : ''}>${v}</b><span>${n}</span></div>`;
  return tile(time, max ? `bis Paragon ${p.lvl + 1}` : `bis Stufe ${ch.level + 1}`) + tile(ok ? G.fmt(xph) : '–', 'EP/Std.', 'xp') + tile(gold, 'Gold/Std.') + tile(ft >= 3 ? G.fmt(dmg / ft) : '–', 'DPS', 'dmg');
}
// Gürtel unter den Fähigkeiten: Gericht (öffnet den Beutel), Heiltrank und Krafttrank
function beltDraw(ch, C) {
  const on = ch.level >= G.UNLOCK.shop || G.STOCK.some(s => G.mat(s.id) > 0), b = $('belt'); b.style.display = on && !G.trialOn(ch, 'dry') ? '' : 'none';
  if (b.style.display) return;
  if (!b.children.length) b.innerHTML = ['_food', '_pheal', '_pkraft'].map(id => `<button data-act="supUse" data-v="${id}"><div class="cd"></div><i></i><span></span></button>`).join('');
  const food = G.foodOn(ch), cd = C.potCd > 0 ? C.potCd : 0, fight = C.phase === 'fight', m = C.mob;
  const set = (el, i, t, off, cls, h) => { const k = [i, t, off, cls, Math.round(h)].join('|'); if (el._k === k) return; el._k = k; el.className = `${off ? 'nores' : ''} ${cls}`; el.children[0].style.width = h + '%'; el.children[1].textContent = i; el.children[2].textContent = t; };
  const n = G.STOCK.filter(s => s.k === 'food').reduce((a, s) => a + G.mat(s.id), 0), [f, h, p] = b.children;
  set(f, food ? ch.food.i || '🍲' : '🍲', food ? G.dur((ch.food.until - Date.now()) / 1000) : n ? 'Essen' : 'Leer', !food && !n, '', 0);
  const pot = (el, id, i, cls) => { const k = G.mat(id); set(el, i, cd ? `${Math.ceil(cd)} Sek.` : `×${k}`, !k || !fight, k && fight && !cd ? cls : '', cd / G.POT_CD * 100); };
  pot(h, 'pheal', '🧪', C.hp < G.S.hp * G.POT_LOW ? 'hlp' : '');
  pot(p, 'pkraft', '💪', m && m.stag > 0 ? 'ctr' : '');
  [f, h, p].forEach((el, i) => { el.title = ['Vorräte ansehen und Gericht wählen', 'Heiltrank trinken, gedrückt halten für die Erklärung', 'Krafttrank trinken, gedrückt halten für die Erklärung'][i]; });
}
function updateCombat(ch) {
  const C = G.C, S = G.S; if (!C || !S) return;
  const cls = G.CLASSES[ch.cls], now = Date.now();
  const run = C.run, heroN = run && run.N;
  $('locn').textContent = G.locName(ch);
  setH('locmode', ({ zone: G.hardZone(ch) ? 'Schweres Gebiet' : 'Questgebiet', raid: 'Raid', tower: 'Turm', delve: `Tiefe ${(G.delveRun(ch) || {}).d || 1}` }[ch.loc.type] || 'Dungeon') + (heroN ? ` · <span class="gold">Heroisch +${heroN}</span>` : ''));
  setH('quest', placeHtml(ch, C));
  // Held
  const hpP = pct(C.hp, S.hp), dead = C.phase === 'dead';
  $('pframe').classList.toggle('low', !dead && hpP < 30); $('pframe').classList.toggle('dead', dead);
  $('pname').textContent = ch.name; $('pname').style.color = cls.c;
  $('pport').style.borderColor = cls.c;
  setH('pport', dead ? '👻' : S.form === 'cat' ? '🐆' : S.form === 'bear' ? '🐻' : CLS_ICON[ch.cls] || '🧍');
  $('pinfo').textContent = `Stufe ${ch.level}${S.form === 'cat' ? ' · Katze' : S.form === 'bear' ? ' · Bär' : ''}`;
  $('php').style.width = $('phg').style.width = hpP + '%'; $('phpt').textContent = `${G.fmt(Math.max(0, C.hp))} / ${G.fmt(S.hp)}`;
  const pet = G.hasPet(ch), rt = G.resType(), mr = G.maxRes(), comboOn = rt === 'energy' || S.form === 'cat';
  $('petb').style.display = pet ? '' : 'none';
  if (pet) {
    $('petf').style.width = pct(C.pet.hp, C.pet.max) + '%';
    $('pett').textContent = C.pet.dead ? `${G.petName(ch)}, neu in ${Math.ceil(C.pet.dead)} Sek.` : `${G.petName(ch)} ${Math.round(pct(C.pet.hp, C.pet.max))} %`;
  }
  $('presb').className = 'bar ' + rt;
  $('pres').style.width = pct(C.res, mr) + '%';
  $('prest').textContent = `${RES_N[rt]} ${G.fmt(C.res)} / ${G.fmt(mr)}`;
  $('combo').style.display = comboOn ? '' : 'none';
  if (comboOn) setH('combo', [1, 2, 3, 4, 5].map(i => `<i class="${i <= C.combo ? 'on' : ''}"></i>`).join(''));
  if (C.cast) { $('castb').style.visibility = 'visible'; $('castf').style.width = pct(C.cast.total - C.cast.t, C.cast.total) + '%'; $('castt').textContent = C.cast.a.n; }
  else $('castb').style.visibility = 'hidden';
  setH('pbuffs', efxRow(restEf(ch).concat(encEf(ch), myEffects(C))));
  // Gegner
  const m = C.mob, mf = $('mframe'), fx = fxOn();
  $('cview').classList.toggle('fx', fx); if (fx) bossShow(m); else UI.fxMob = m;
  const adds = C.pack.filter(x => x !== m && x.hp > 0);
  mf.classList.toggle('rare', !!(m && m.rare)); mf.classList.toggle('boss', !!(m && m.boss)); mf.classList.toggle('none', !m);
  if (m) {
    const d = m.L - ch.level;
    const mi = mobIcon(m);
    setH('mport', mi + ((m.boss || m.questBoss) && mi !== '👑' ? '<u>👑</u>' : m.rare ? '<u>⭐</u>' : m.nem ? '<u>👿</u>' : ''));
    $('mname').textContent = m.n;
    $('mlvl').className = 'csub ' + lvClass(d, ch.level); setH('mlvl', `Stufe ${m.L}${m.boss || m.questBoss ? ' · Boss' : m.rare ? ' · Selten' : m.nem ? ' · Erzfeind' : m.elite ? ' · Elite' : ''}${m.phase2 ? ' · <span class="bad">⚠️ Phase 2</span>' : ''}`);
    // Bosse und Seltene: Prozent zuerst, weil Wutanfall und Phasen daran hängen
    const big = m.boss || m.questBoss || m.rare || m.nem, hp = Math.max(0, m.hp);
    $('mhp').style.width = $('mhg').style.width = pct(m.hp, m.max) + '%'; $('mhpt').textContent = big ? `${Math.ceil(pct(hp, m.max))} % · ${G.fmt(hp)}` : `${G.fmt(hp)} / ${G.fmt(m.max)}`;
    $('mtick').style.display = m.mech && m.mech.phase && !m.phase2 ? 'block' : 'none';
    setH('mdebs', efxRow(foeEffects(m)));
  } else {
    // Ohne Gegner zeigt der Rahmen, was der Held gerade tut
    const dr = G.delveRun(ch), idle = dr && dr.pick ? ['✨', 'Segen wählen', 'wartet auf dich'] : { travel: ['🚶', 'Unterwegs', 'sucht den nächsten Gegner'], rest: ['🍞', 'Rast', 'erholt sich'], dead: ['👻', 'Besiegt', `weiter in ${Math.max(1, Math.ceil(C.t))} Sek.`] }[C.phase] || ['…', 'Kein Gegner', ''];
    setH('mport', idle[0]); $('mname').textContent = idle[1]; $('mlvl').className = 'csub'; setH('mlvl', G.esc(idle[2]));
    $('mhp').style.width = $('mhg').style.width = '0'; $('mhpt').textContent = ''; setH('mdebs', ''); $('mtick').style.display = 'none';
  }
  setH('madds', adds.slice(0, 3).map(x => `<div class="bar hp enemy mini"><div style="width:${pct(x.hp, x.max)}%"></div><span>${G.esc(x.n)}</span></div>`).join('') + (adds.length > 3 ? `<div class="small muted">+${adds.length - 3} weitere</div>` : ''));
  $('cview').classList.toggle('paused', !!G.paused);
  setH('phase', G.paused ? '<em class="gold" data-act="pause">⏸️ Pause · antippen zum Weiterspielen</em>' : statusHtml(C, m, adds.length));
  // Fähigkeiten: nur neu aufbauen, wenn sich die Liste ändert (damit Antippen zuverlässig funktioniert)
  beltDraw(ch, C);
  const order = G.rotationOrder(ch), key = order.join(',');
  if (UI.abKey !== key || !$('abar').children.length) {
    UI.abKey = key; UI.abCd = {};
    $('abar').innerHTML = order.map(id => `<div class="ab" role="button" data-act="abUse" data-v="${id}" title="${G.esc(G.ABIL[id].n)}${G.ABIL[id].pre ? '' : ': antippen zum Einsetzen'}, gedrückt halten für die Erklärung">${G.ABIL[id].i}<div class="cd"></div><small></small></div>`).join('');
  }
  const warn = guardNow(C, m), stag = !!m && m.stag > 0;
  [...$('abar').children].forEach((el, i) => {
    const a = G.ABIL[order[i]], cd = C.cds[a.id] || 0, off = !!ch.off[a.id], free = !!m && !(cd > 0);
    // Vorgemerkt, zum Abwehren geeignet oder eine starke Fähigkeit, die auf dich wartet
    el.classList.toggle('want', !!C.want && C.want.id === a.id);
    el.classList.toggle('grd', warn && free && G.isGuard(a.id));
    el.classList.toggle('rdy', free && !off && !warn && !stag && G.isStrong(a.id) && !a.save);
    el.classList.toggle('ctr', stag && free && !warn && !a.pre && G.isHit(ch, a.id) && G.tapOk(ch, a));
    if (C.handAt && C.handAt.id === a.id && UI.handN !== C.handAt.n) { UI.handN = C.handAt.n; el.classList.add('hand'); setTimeout(() => el.classList.remove('hand'), 600); }
    el.classList.toggle('off', off);
    el.classList.toggle('nores', !off && C.res < G.abCost(a));
    // Aufleuchten, sobald eine Fähigkeit mit Abklingzeit eingesetzt wurde
    if (cd > (UI.abCd[a.id] || 0) + 0.5) { el.classList.add('used'); setTimeout(() => el.classList.remove('used'), 450); }
    UI.abCd[a.id] = cd;
    el.children[0].style.height = cd > 0 ? pct(cd, a.cd) + '%' : '0';
    el.children[1].textContent = off ? 'aus' : cd > 0 ? cdT(cd) : '';
  });
  // Umschalter Kampflog / Auswertung (Schaden je Fähigkeit und Sitzung)
  const dmgView = UI.sub.combat === 'dmg', logView = !dmgView;
  $('clog').classList.toggle('on', logView); $('cdmg').classList.toggle('on', dmgView);
  $('log').style.display = logView ? '' : 'none'; $('lfsel').style.display = logView ? '' : 'none';
  $('dmgt').style.display = dmgView ? '' : 'none'; $('dreset').style.display = dmgView ? '' : 'none';
  $('cview').classList.toggle('wide', !logView);
  if (dmgView && now - (UI.dmgT || 0) > 1000) { UI.dmgT = now; $('dmgt').innerHTML = `${dmgTable(C)}<div class="kvh">Diese Sitzung</div>${sessionView(ch, C)}`; }
  // Tempo und nächstes Ziel (jede Sekunde)
  if (now - (UI.goalT || 0) > 1000 || !$('sess').innerHTML) {
    UI.goalT = now;
    const g = G.nextGoal(ch);
    setH('goal', g ? `<div class="goal ${g.cls || ''}" data-act="${g.act}" data-v="${g.v}"><span>${g.i || '🎯'} ${g.t}</span><span class="muted">›</span></div>` : '');
    setH('sess', rateTiles(ch, C));
  }
  // Log: wer nach unten gescrollt hat, liest. Dann bleibt der Text stehen, bis er wieder oben ist
  const lf = G.acc.settings.logFilter, lg = $('log'), nl = UI.logF !== lf || UI.logN === -1, read = logView && !nl && lg.scrollTop > 8;
  $('lnew').style.display = read && UI.logN !== C.logN ? 'block' : 'none';
  if (logView && !read && (nl || (UI.logN !== C.logN && now - (UI.logT || 0) > 300) || (C.fight && now - (UI.logT || 0) > 1000))) {
    UI.logN = C.logN; UI.logF = lf; UI.logT = now;
    setH('log', logHtml(C, lf)); if (nl) lg.scrollTop = 0;
  }
  drainFloats();
  // Segen: das Fenster öffnet sich nach jedem Raum einmal von selbst
  const dr = G.delveRun(ch);
  if (dr && dr.pick) { const k = dr.i + '|' + Object.values(dr.bless).reduce((a, b) => a + b, 0) + '|' + dr.boss; if (UI.pickSeen !== k && !modalOpen()) { UI.pickSeen = k; UI.delvePick(); } }
}
function lvClass(d, L) {
  const grey = -(5 + Math.floor(L / 10));
  return d >= 5 ? 'lv-red' : d >= 3 ? 'lv-orange' : d >= -2 ? 'lv-yellow' : d > grey ? 'lv-green' : 'lv-grey';
}
