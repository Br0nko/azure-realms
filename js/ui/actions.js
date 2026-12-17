// Einführung und alle Knopf-Aktionen
// ---------- Einführung ----------
// Beim Start erscheint nur die erste Seite, der Rest als kleiner Hinweis im Kampffenster, wenn er gebraucht wird
const TUT = [
  ['🌍 Willkommen in Azure Realms!', 'Dein Held zieht hinaus in die Welt, kämpft und wird stärker, solange du spielst. Du bestimmst seinen Weg, seine Talente und den rechten Moment für seine mächtigsten Fähigkeiten.'],
  ['⚔️ Kampf', 'Dein Held kämpft von selbst. Tippe eine Fähigkeit an, und er setzt sie sofort ein, gedrückt halten verrät, was sie tut. Leuchtet eine golden, ist sie bereit: Von dir ausgelöst wirkt sie um die Hälfte stärker.'],
  ['🧍 Held und Taschen', 'Bessere Beute legt dein Held selbst an, Plunder wandert zum Händler. Ein goldener Punkt zeigt, wo etwas auf dich wartet. Mit den ersten Stufen öffnen sich weitere Fenster.'],
  ['❓ Unterwegs', 'Auf Reisen kreuzen manchmal Fremde deinen Weg. Tippe die Begegnung an, um zu antworten. Der Kampf geht weiter, und wer schweigt, verliert nichts.']
];
// Erklärung beim ersten Öffnen eines neuen Fensters
const INTRO = {
  map: ['🗺️ Karte', 'Wähle, wohin dein Held zieht: Gebiete voller Quests, Dungeons und später Schlachtzüge. Der erste Sieg in einem Dungeon lohnt sich am meisten. Ab Stufe 15 locken die Tiefen Stollen.'],
  profs: ['⚒️ Berufe', 'Zwei Hauptberufe kann dein Held erlernen. Sammler finden Rohstoffe im Kampf, Handwerker machen daraus Ausrüstung und Tränke. Ein guter Anfang: ein Sammelberuf und das passende Handwerk.'],
  fame: ['🏆 Ruhm', 'Erfolge, Sammlung und Sagen geben Ruhm, Ruf stärkt dich bei einer Fraktion. Beides gilt für alle Helden, für immer. Auf Stufe 60 warten Wiedergeburt, Prüfungen und das Vermächtnis deiner Klasse.'],
  hero: ['🌳 Talente', 'Ab jetzt bringt jede Stufe einen Talentpunkt (Held → Talente). Mit + und − planst du in Ruhe, erst „Übernehmen“ macht es gültig. Jeder Baum zeigt dir einen empfohlenen Weg.']
};
// Nur in der vollständigen Einführung aus den Einstellungen
const TUT_MORE = [
  ['🛡️ Bosse abwehren', 'Am Ende jedes Gebiets wartet ein Boss. Unter den Kämpfern läuft die Zeit bis zu seinem Flächenschaden. Leuchtet eine Schutz- oder Volksfähigkeit blau, tippe sie an und fang den Schlag ab. Fällst du, stellst du ihn später erneut.'],
  ['🔗 Aufbauende Talente', 'Manche Talente hängen an einem oberen und öffnen sich, wenn es voll ist. Punkte zurücknehmen ist einmal am Tag gratis.'],
  ['🔀 Spezialisierungen', 'Vier Plätze mit eigenen Talenten und Fähigkeiten. Wechseln kostet nichts: Tippe im Kampf deinen Helden an.'],
  ['💤 Erholung', 'Ohne dich ruht dein Held und sammelt Erholung. Kehrst du zurück, läuft das Spiel doppelt so schnell, bis sie verbraucht ist.'],
  ['⛏️ Tiefe Stollen', 'Sieben zufällige Räume, Beute in einem Beutel. Gehst du rechtzeitig, behältst du alles. Fällst du, bleibt die Hälfte zurück.'],
  ['🏵️ Prüfungen', 'Auf Stufe 60 kann dein Held neu beginnen. Eine Prüfung macht den Weg schwerer, bringt aber Ruhm für alle Helden.']
];
const introHead = (t, s) => mHead(t.slice(0, t.indexOf(' ')), t.slice(t.indexOf(' ') + 1), s);
// Hinweise zur rechten Zeit: [Zeile im Kampffenster, wann, Text]
const HINTS = {
  snd: ['Klänge für Kampf und Beute', () => !G.acc.settings.sound],
  taps: ['So setzt du Fähigkeiten ein', ch => ch.level >= 2, () => TUT[1]],
  gear: ['So funktioniert deine Beute', ch => ch.level >= 4, () => TUT[2]],
  guard: ['So wehrst du den Gebietsboss ab', ch => { const q = G.curQuest(ch); return q && q.type === 'boss' && G.zoneBoss(G.ZONE_MAP[ch.loc.id]).mech; }, () => TUT_MORE[0]]
};
UI.hint = ch => {
  const seen = G.acc.hints || (G.acc.hints = {});
  // Erfahrene Spieler (ein Charakter auf Höchststufe oder eine Wiedergeburt) sehen keine Einführung mehr
  if (G.acc.chars.some(c => c.level >= G.MAX_LEVEL || (c.prestige || 0) > 0)) { Object.keys(HINTS).forEach(k => { seen[k] = 1; }); return null; }
  const id = Object.keys(HINTS).find(k => !seen[k] && HINTS[k][1](ch));
  if (!id) return null;
  // Wer ihn nicht antippt, wird nach 45 Sekunden nicht weiter gestört
  const now = Date.now(); if (UI.hintId !== id) { UI.hintId = id; UI.hintT = now; }
  if (now - UI.hintT > 45000) { seen[id] = 1; return null; }
  return { t: HINTS[id][0], act: 'hint', v: id, i: id === 'snd' ? '🔊' : '💡', cls: 'now' };
};
const sndBtns = '<div class="btns"><button class="pri" data-act="sndGo" data-v="1">🔊 Mit Ton spielen</button><button data-act="sndGo">Ohne Ton</button></div>';
// Beim Spielstart eine Seite mit dem ersten Auftrag, aus den Einstellungen heraus alle
UI.tutorial = () => {
  const ch = G.char();
  if (!UI.tutAll) {
    if (!ch || (G.acc.tut || 0) > 0) return;
    G.acc.tut = 99; const z = G.ZONE_MAP[ch.loc.id];
    UI.modal(`${introHead(TUT[0][0], z ? `${G.esc(ch.name)} erreicht ${z.n}` : '')}<div class="small">${TUT[0][1]}</div>
      ${z ? `<div class="offnote">📜 Dein erster Auftrag:<br><b class="gold">${G.zoneQuests(z)[0].d}</b></div>` : ''}${sndBtns}`);
    return;
  }
  const list = TUT.concat(Object.values(INTRO), TUT_MORE), i = G.acc.tut || 0;
  if (i >= list.length || !ch) { UI.tutAll = false; G.acc.tut = 99; return; }
  const last = i + 1 >= list.length;
  UI.modal(`${introHead(list[i][0], `Einführung ${i + 1}/${list.length}`)}<div class="small">${list[i][1]}</div>
    <div class="btns"><button class="pri" data-act="tutNext">${last ? 'Los geht’s' : 'Weiter'}</button>${last ? '' : '<button data-act="tutSkip">Überspringen</button>'}</div>`);
};
// Fenster betreten: false = noch verschlossen
const enterTab = t => {
  if (!G.tabOpen(t)) { UI.toast(`${G.UNLOCK_N[t]} öffnet sich auf Stufe ${G.UNLOCK[t]}.`); return false; }
  if (G.acc.fresh[t] && INTRO[t]) { delete G.acc.fresh[t]; G.save(); UI.modal(`${introHead(INTRO[t][0], 'Neu für dich')}<div class="small">${INTRO[t][1]}</div><div class="btns"><button class="pri" data-act="close">Verstanden</button></div>`); }
  return true;
};
// Hinweis, wenn eine Änderung die automatische Belegung abschaltet
const ownBar = () => { if (G.char().autoBar !== false) UI.toast('Die Belegung steht jetzt auf „Eigene“.'); };

const lockBtn = it => `<button data-act="lock" data-v="${it.id}">${it.lock ? '🔓 Schutz aufheben' : '🔒 Schützen'}</button>`;

// Stufenaufstieg: großer Schriftzug über dem Spiel, hält nichts an
UI.levelUp = (ch, news) => {
  if (document.hidden || modalOpen() || UI.tab !== 'combat') return UI.toast(`Stufe ${ch.level}!`);
  let el = $('lvlup'); if (!el) { el = document.createElement('div'); el.id = 'lvlup'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  const tp = G.talentPoints(ch), big = ch.level % 10 === 0;
  el.className = ''; void el.offsetWidth;
  el.innerHTML = `<div><span>${ch.level >= G.MAX_LEVEL ? 'Höchste Stufe erreicht' : 'Stufe'}</span><b>${ch.level}</b>${news.length ? `<small>Neu: ${news.join(' · ')}</small>` : ''}${tp > 0 ? `<small>${tp} Talentpunkt${tp > 1 ? 'e' : ''} frei</small>` : ''}</div>`;
  el.className = `show${big ? ' big' : ''}${fxOn() ? '' : ' calm'}`;
  clearTimeout(UI._lu); UI._lu = setTimeout(() => { el.className = ''; }, big ? 3600 : 2300);
};

// Nach dem Verteilen: was die Talente gebracht haben
const talDone = (ch, old, p) => {
  const up = (n, [a, b]) => { const x = a ? (b - a) / a * 100 : 0; return Math.abs(x) <= 0.04 ? '' : `<div class="srow"><span>${n}</span><span>${G.fmt(a)} → <b>${G.fmt(b)}</b> <b class="${x > 0 ? 'good' : 'bad'}">${x > 0 ? '+' : '−'}${G.dec(Math.abs(x), 1)}&nbsp;%</b></span></div>`; };
  // Neu oder höher gewordene Talente, deren Nutzen nicht (nur) in den Werten oben steckt
  const list = Object.keys(ch.tal).filter(id => ch.tal[id] > (old[id] || 0)).map(id => G.TAL[id]), ext = list.length <= 4 ? list : list.filter(t => t.fx.grant || G.isMechTal(t) || Object.keys(t.fx).some(k => k.startsWith('ab_')));
  UI.modal(`${mHead('🌳', 'Talente wirken jetzt', `${list.length} ${list.length === 1 ? 'Talent' : 'Talente'} verstärkt`)}
    ${up('Schaden/Sek.', p.dps)}${up('Gesundheit', p.hp)}${up('Rüstung', p.armor)}
    ${ext.length ? `<div class="kvh">Dazu im Kampf</div><div class="reclist">${ext.map(t => `<div class="small">${talIcon(t)} <b>${G.esc(t.n)}</b>: ${talFx(t, ch.tal[t.id], true)}</div>`).join('')}</div>` : ''}
    <div class="btns"><button class="pri" data-act="close">Weiter</button></div>`);
};

// ---------- Aktionen ----------
const ACT = {
  tab: v => { if (!enterTab(v)) return; UI.tab = v; UI.creating = false; UI.sel = null; },
  offGo: v => { UI.go(v); UI.creating = false; UI.close(); },
  talNews: () => { UI.tab = 'hero'; UI.sub.hero = 'tal'; UI.close(); },
  sub: v => { const [t, k] = v.split('|'); UI.sub[t] = k; UI.sel = null; },
  // Abschnitt im Fenster über der Seite öffnen
  sheet: v => { UI.sheet = v; UI.sheetAt = here(); UI.sheetSt = 0; },
  help: (v, el) => { UI.modal(`${mHead('📖', 'Wissen')}${el.querySelector('.hidden').innerHTML}<div class="btns"><button data-act="close">Schließen</button></div>`); UI.keepView = true; },
  // Schneller Charakterwechsel über den Namen oben
  swap: () => {
    const A = G.acc; if (!A.chars.length) return;
    const ord = A.chars.map((c, i) => i).sort((a, b) => (b === A.active) - (a === A.active) || a - b);
    UI.modal(`${mHead('⇄', 'Helden wechseln', `${A.chars.length} ${A.chars.length === 1 ? 'Held' : 'Helden'}`)}<div class="list">${ord.map(i => {
      const c = A.chars[i], act = i === A.active, done = G.expDone(c), rest = act ? 0 : charRest(c);
      const st = act ? '<span class="pill gold">wird gespielt</span>' : done ? '<span class="pill good">🧭 zurück</span>' : c.exp ? `<span class="small muted">🧭 noch ${G.dur((c.exp.end - Date.now()) / 1000)}</span>` : rest ? `<span class="small gold">💤 ${restMin(rest)}</span>` : '';
      return `<div class="shoprow swrow" ${act ? 'data-act="close"' : `data-act="swapTo" data-v="${i}"`}><span class="eqic" style="border-color:${G.CLASSES[c.cls].c}">${CLS_ICON[c.cls]}</span><span class="eqtx"><b style="color:${G.CLASSES[c.cls].c}">${G.esc(c.name)}</b><br><span class="small muted">Stufe ${c.level} ${G.CLASSES[c.cls].n} · ${G.locName(c)}</span></span><span class="eqlv">${st}</span></div>`;
    }).join('')}</div><div class="btns"><button data-act="swapAll">Alle Helden ansehen</button><button data-act="swapNew">＋ Neuer Held</button><button data-act="close">Schließen</button></div>`);
  },
  swapAll: () => { UI.close(); ACT.tab('chars'); },
  swapNew: () => { UI.close(); UI.creating = true; },
  // Wechselt und bleibt im selben Fenster; laufende Expeditionen fragen erst nach
  swapTo: v => {
    const c = G.acc.chars[+v], t = UI.tab; if (!c) return;
    if (c.exp && !G.expDone(c)) return ACT.play(v);
    ACT.play(v); UI.creating = false; UI.sel = null; UI.sub.map = null; UI.tab = t;
  },
  // Schutz vor Verkaufen und Entzaubern
  lock: v => { const ch = G.char(), it = findIt(ch, v) || G.acc.bank.find(x => x.id === v); if (!it) return; G.toggleLock(it); UI.toast(it.lock ? 'Geschützt.' : 'Schutz aufgehoben.'); const s = G.SLOTS.find(x => ch.eq[x] === it); if (s || ch.inv.includes(it)) ACT.itMore(v); else ACT.bankItem(v); },
  selLock: () => { const l = G.char().inv.filter(x => UI.sel.has(x.id) && x.k !== 'junk' && x.k !== 'bag'), on = l.some(x => !x.lock); l.forEach(x => { if (on) x.lock = 1; else delete x.lock; }); UI.toast(!l.length ? 'Plunder und Taschen lassen sich nicht schützen.' : on ? `${l.length} geschützt.` : 'Schutz aufgehoben.'); UI.sel = new Set(); G.save(); },
  // Schatztruhen, Händler, Questbelohnung, Meilensteine
  chestOpen: (v, el, all) => {
    const r = G.openChests(G.char(), v, all || (v || '').startsWith('z:')); if (!r.n) return UI.toast(r.full ? 'Schaffe erst Platz in den Taschen.' : 'Keine Truhe da.');
    const left = G.acc.chests.length, from = Object.keys(r.from);
    const sub = from.length === 1 ? `aus ${G.esc(G.chestPlace(from[0]))}` : `aus ${from.length} Orten`;
    // Sammelstücke zuerst: neue in Gold, doppelte gehen an einen Sammler
    const cur = r.curios.map(x => { const S = G.CURIO_SET_MAP[x.c.set]; return line(x.c.i, x.dup ? `<b>${G.esc(x.c.n)}</b><br><span class="small muted">Schon in der Sammlung, an einen Sammler verkauft</span>` : `<b class="gold">${G.esc(x.c.n)}</b><br><span class="small ${x.done ? 'good' : 'gold'}">${x.done ? `✓ ${S.n} vollständig: +${G.FAME.set} Ruhm` : `Neues Sammelstück · ${S.n} ${x.n}/${x.of}`}</span>`); }).join('');
    const ct = (v && G.CHESTS[v]) || (r.n === 1 && G.CHESTS[r.t]), more = v && G.acc.chests.some(c => (v.startsWith('z:') ? c.z === v.slice(2) : c.t === v));
    UI.modal(`${mHead(ct ? ct.i : '🧰', r.n > 1 ? `${r.n} Truhen geöffnet` : ct ? ct.n : 'Truhe geöffnet', sub, '', { tc: ct ? 'q' + ct.q : '' })}
      ${cur}
      ${r.items.sort((a, b) => b.it.q - a.it.q).map(({ it, s }) => `<div class="shoprow">${itemTile(it)}${itemText(G.char(), it, G.weights(G.char()), { r: `<span class="small nw ${s === 'angelegt' ? 'good' : 'muted'}">${s}</span>` })}</div>`).join('')}
      <div class="srow"><span>Gold</span><b>+${G.money(r.gold)}</b></div>${Object.entries(r.mats).map(([k, n]) => `<div class="srow"><span>${G.esc(G.MATS[k].n)}</span><b>+${n}</b></div>`).join('')}
      ${r.full ? '<div class="offnote">Taschen voll. Schaffe Platz für die übrigen Truhen.</div>' : ''}
      <div class="btns">${left && !r.full ? `<button class="pri" data-act="${more ? 'chestOpen' : 'chestAll'}" data-v="${more ? v : ''}">${more ? 'Nächste öffnen' : 'Übrige öffnen'}</button>` : ''}<button data-act="close">Schließen</button></div>`);
  },
  chestAll: () => ACT.chestOpen('', null, true),
  // Alle Dauerboni für alle Helden, nach Quelle
  permFx: () => {
    const L = G.permSources(), all = {};
    L.forEach(([, , fx]) => { for (const k in fx) all[k] = (all[k] || 0) + fx[k]; });
    UI.modal(`${mHead('✦', 'Dauerboni', 'Für alle Helden, auch nach der Wiedergeburt')}
      ${L.map(([i, n, fx, go]) => `<div class="curow" data-act="offGo" data-v="${go}">${line(i, `<b>${n}</b><br><span class="small ${Object.keys(fx).length ? 'good' : 'muted'}">${Object.keys(fx).length ? G.fxDesc(fx) : 'noch nichts'}</span>`, '<span class="muted">›</span>')}</div>`).join('')}
      <div class="kvh">Zusammen</div><div class="small good">${Object.keys(all).length ? G.fxDesc(all) : 'Noch keine Dauerboni.'}</div>
      <div class="btns"><button data-act="close">Schließen</button></div>`);
  },
  // Ziele auf Stufe 60
  goals60: () => {
    const E = G.endGoals(G.char());
    UI.modal(`${mHead('🎯', 'Ziele auf Stufe 60', `Empfohlen: ${E.rec.n}`)}
      ${E.list.map(x => `<div class="curow" data-act="offGo" data-v="${x.go}">${line(x.i, `<b>${x.n}</b>${x.rec ? ' <span class="pill good">★ Empfohlen</span>' : ''}${x.r ? `<br><span class="small gold">${G.esc(x.r)}</span>` : ''}<br><span class="small ${x.ok ? 'good' : 'muted'}">${G.esc(x.s)}</span>${x.x ? `<br><span class="small muted">${G.esc(x.x)}</span>` : ''}`, '<span class="muted">›</span>', x.rec ? 'own' : '')}</div>`).join('')}
      <div class="btns"><button data-act="permFx">✦ Dauerboni</button><button data-act="close">Schließen</button></div>`);
  },
  // Eine Sammlung mit ihren Stücken
  curioSet: v => {
    const S = G.CURIO_SET_MAP[v]; if (!S) return;
    UI.modal(`${mHead(S.i, S.n, `${G.curioCount(S)} von ${S.items.length} gefunden`)}
      ${S.items.map(c => { const h = G.curioHas(c.id); return line(h ? c.i : '❔', h ? `<b class="gold">${G.esc(c.n)}</b>${G.CURIO_LORE[c.id] ? `<br><span class="small lore">${G.esc(G.CURIO_LORE[c.id])}</span>` : ''}` : `<span class="muted">${G.esc(c.n)}</span><br><span class="small muted">Noch nicht gefunden</span>`, `<span class="small muted">${G.esc(G.chestPlace(c.z))}</span>`, h ? '' : 'dim'); }).join('')}
      <div class="srow"><span>Vollständig</span><b class="${G.curioDone(S) ? 'good' : 'gold'}">${G.curioDone(S) ? '✓ ' : ''}🌟 +${G.FAME.set} Ruhm</b></div>
      <div class="small muted">${S.z ? `Die Stücke liegen in Truhen aus ${G.esc(G.chestPlace(S.z))}, auch im schweren Gebiet auf Stufe 60.` : S.id === 'tief' ? 'Jede Trophäe liegt in der Truhe ihres Dungeons oder Schlachtzugs. Sie steht manchmal nach einem vollständigen Durchgang bereit.' : 'Jedes Stück liegt in Truhen aus seinem Startgebiet, auch im schweren Gebiet auf Stufe 60.'} Gold- und Silbertruhen enthalten öfter eines.</div>
      <div class="btns"><button data-act="close">Schließen</button></div>`);
  },
  trBuy: v => { const ch = G.char(), o = G.trader(ch).off[+v], e = G.traderBuy(ch, +v); UI.toast(e || (o.s === 'angelegt' ? 'Gekauft und angelegt!' : 'Gekauft!')); UI.close(); },
  trRoll: () => { const e = G.traderRoll(G.char()); UI.toast(e || 'Der Händler zeigt dir andere Waren.'); },
  bbAll: () => { UI.bbAll = !UI.bbAll; },
  sellSur: () => {
    const ch = G.char(), ups = {}; ch.inv.forEach(it => { ups[it.id] = it.k !== 'junk' && it.k !== 'bag' && G.upgradeSlot(ch, it); });
    const r = G.sellMany(ch, surplus(ch, ups).map(x => x.id)); UI.toast(r.n ? `${r.n} ${r.n === 1 ? 'Teil' : 'Teile'} für ${G.moneyTxt(r.total)} verkauft.` : 'Nichts übrig.');
  },
  // Ausrüstung beim Händler oder im Rückkauf ansehen
  shopItem: v => {
    const [id, sl] = v.split('|'), ch = G.char(), off = G.trader(ch).off, i = off.findIndex(o => o.k === 'item' && !o.sold && o.it.id === id);
    const it = i >= 0 ? off[i].it : (ch.buyback || []).find(x => x.id === id); if (!it) return UI.close();
    const use = it.k !== 'bag' && G.canUseType(ch, it), price = i >= 0 ? off[i].price : it.sell, full = ch.inv.length >= G.capacity(ch);
    UI.modal((use ? G.itemCompare(ch, it, G.slotsFor(ch, it).includes(sl) ? sl : G.cmpSlot(ch, it)) : G.itemTooltip(ch, it))
      + `${full ? '<div class="offnote">Taschen voll. Schaffe erst Platz.</div>' : ''}<div class="btns ibtns"><button class="pri" data-act="${i >= 0 ? 'trBuy' : 'buyBack'}" data-v="${i >= 0 ? i : id}" ${full || G.acc.money < price ? 'disabled' : ''}>${i >= 0 ? 'Kaufen' : 'Zurückkaufen'} <span class="small nw">${G.money(price)}</span></button><button data-act="close">Schließen</button></div>`);
  },
  rewOpen: () => {
    const ch = G.char(), r = (ch.qrew || [])[0]; if (!r) return UI.close();
    const wgt = G.weights(ch);
    UI.modal(`${mHead('🎁', 'Belohnung wählen', `${G.esc(r.b)}, ${G.esc(r.z)}`)}<div class="small muted" style="margin-bottom:4px">Du bekommst eines dieser drei Teile.</div>
      ${r.items.map((it, i) => { const u = G.upgradeSlot(ch, it); return `<div class="shoprow">${itemTile(it)}${itemText(ch, it, wgt, { up: u, all: 1 })}<span class="eqlv"><button class="sm ${u ? 'pri' : ''}" data-act="rewTake" data-v="${i}">Nehmen</button></span></div>`; }).join('')}
      <div class="btns"><button data-act="close">Später</button></div>`);
  },
  rewTake: v => { const ch = G.char(), e = G.takeChoice(ch, +v); UI.toast(e || 'Belohnung erhalten.'); if (!e) { if (ch.qrew.length) ACT.rewOpen(); else UI.close(); } },
  mile: v => { const [n, i] = v.split('|').map(Number); G.mileSetPick(G.char(), n, i); },
  meInfo: () => {
    const ch = G.char(), C = G.C, S = G.S; if (!C || !S) return;
    const list = encEf(ch).concat(myEffects(C));
    UI.modal(`${mHead(CLS_ICON[ch.cls], G.esc(ch.name), `Gesundheit ${G.fmt(C.hp)} / ${G.fmt(S.hp)} · ${RES_N[G.resType()]} ${G.fmt(C.res)} / ${G.fmt(G.maxRes())}`, '', { c: G.CLASSES[ch.cls].c })}
      <div class="kvh">Aktive Effekte</div>${list.length ? efxList(list) : '<div class="small muted">Gerade keine.</div>'}
      ${runEf(ch) ? `<div class="kvh">Segen dieses Laufs</div>${runEf(ch)}` : ''}
      ${ch.level >= G.TAL_LVL ? `<div class="kvh">Spezialisierung</div>${specBar(ch, '|m')}` : ''}
      <div class="kvh">Erholung</div>${restRow(ch)}
      <div class="btns"><button data-act="offGo" data-v="hero|stats">📊 Alle Werte</button><button data-act="close">Schließen</button></div>`);
  },
  mobInfo: () => {
    const C = G.C, m = C && C.mob, ch = G.char(), S = G.S;
    if (!m) return UI.toast('Gerade kein Gegner.');
    const armRed = Math.min(0.75, S.armor / (S.armor + 400 + 85 * m.L));
    let deb = 0; for (const id in m.deb) deb += m.deb[id].mods.mobDmgPct || 0;
    const hit = m.dmg * (m.magic ? 0.85 : 1 - armRed) * Math.max(0, 1 + deb / 100) * (m.enraged ? 2.5 : 1) * (m.phase2 ? 1.3 : 1) * Math.max(0, 1 + (S.mod.dmgTakenPct || 0) / 100);
    const myRed = Math.min(0.75, m.armor / (m.armor + 400 + 85 * S.L));
    const d = m.L - ch.level;
    const miss = G.missChance('melee', d, S), smiss = G.missChance('spell', d, S);
    const mech = [];
    if (m.magic) mech.push('✨ <b>Zauberwirker</b>: Schaden ignoriert deine Rüstung (dafür 15 % schwächer), du kannst nicht ausweichen.');
    if (m.mech) {
      mech.push(`😡 <b>Wutanfall</b> nach ${m.mech.enrage} Sek. Kampf: +150 % Schaden.${m.enraged ? ' <span class="bad">Aktiv!</span> Eine angetippte Schutzfähigkeit bremst ihn kurz.' : ` Noch ${Math.ceil(m.mech.enrage - m.age)} Sek.`}`);
      if (m.mech.aoe) mech.push(`💥 <b>Flächenschaden</b> alle 15 Sek.: ${Math.round(m.mech.aoe * 100)} % deiner Gesundheit (≈ ${G.fmt(S.hp * m.mech.aoe)}), ignoriert Rüstung. Tippe kurz vorher eine Schutz- oder deine Volksfähigkeit an: Sie wehrt 80 % ab.`);
      if (m.mech.phase) mech.push(`⚠️ <b>Zweite Phase</b> unter 50 % Gesundheit: +30 % Schaden.${m.phase2 ? ' <span class="bad">Aktiv!</span>' : ''}`);
    }
    const others = C.pack.filter(x => x !== m && x.hp > 0);
    if (others.length) mech.push(`👥 <b>Gruppe</b>: ${others.length} weitere Gegner greifen gleichzeitig an.`);
    let loot;
    if (m.boss && C.run) {
      const dd = C.run.d, named = (dd.loot || []).map(e => e[0]);
      loot = `${dd.raid ? '2 epische' : '1 blauer'} Gegenstand${dd.raid ? 'e' : ''}${G.SET_SRC[dd.id] !== undefined ? ', mit Chance auf dein Klassen-Set' : ''}${G.ISET_MAP[dd.id] ? `, dazu ${dd.raid ? 25 : 20} % Chance auf ein Teil von ${G.esc(G.ISET_MAP[dd.id].n)}` : ''}${named.length ? `<br><span class="muted">Mögliche Beute: ${named.map(G.esc).join(', ')}</span>` : ''}${dd.raid && m.bossIdx === dd.bosses.length - 1 ? '<br><span class="q5">3 % Chance auf einen legendären Gegenstand</span>' : ''}`;
    } else if (m.rare) loot = 'Garantiert ein blauer Gegenstand (5 % episch) mit höherer Gegenstandsstufe.';
    else loot = `Plunder, Gold, gelegentlich grüne${m.elite ? ' und blaue' : ''} Gegenstände${m.elite ? ' (Elite: 2,5× höhere Chance)' : ''}.`;
    UI.modal(`${mHead(mobIcon(m), G.esc(m.n), `<span class="${lvClass(d, ch.level)}">Stufe ${m.L}${m.boss || m.questBoss ? ' · Boss' : m.rare ? ' · Selten' : m.elite ? ' · Elite' : ''}</span>`)}
      <div class="kv">
        <span>Gesundheit</span><span>${G.fmt(Math.max(0, m.hp))} / ${G.fmt(m.max)}</span>
        <span>Schaden pro Treffer</span><span>≈ ${G.fmt(hit)} <span class="muted">(${G.dec(hit / S.hp * 100, 1)} % von dir)</span></span>
        <span>Angriffstempo</span><span>alle ${G.dec(m.spd, 1)} Sek.</span>
        <span>Deine Rüstung</span><span>${m.magic ? 'wirkungslos (Magie)' : `−${Math.round(armRed * 100)} % Schaden`}</span>
        <span>Seine Rüstung</span><span>−${Math.round(myRed * 100)} % Schaden</span>
        <span>Du verfehlst</span><span>${G.dec(miss, 1)} % · Zauber ${G.dec(smiss, 1)} %</span>
      </div>
      ${mech.length ? `<div class="kvh">Besonderheiten</div><div class="small">${mech.join('<br>')}</div>` : ''}
      ${foeEffects(m).length ? `<div class="kvh">Aktive Effekte</div>${efxList(foeEffects(m))}` : ''}
      <div class="kvh">Beute</div><div class="small">${loot}</div>
      <div class="btns"><button data-act="close">Schließen</button></div>`);
  },
  rfOpen: v => {
    const [id, from] = v.split('|'), ch = G.char(), it = findIt(ch, id); if (!it) return;
    const w = G.weights(ch);
    const fromBtns = Object.keys(it.st).filter(k => G.REFORGE_TO.includes(k)).map(k => `<button class="sm ${k === from ? 'pri' : ''}" data-act="rfOpen" data-v="${id}|${k}">+${it.st[k]} ${G.STAT_N[k]}</button>`).join('');
    const toBtns = from ? G.REFORGE_TO.filter(k => k !== from).map(k => ({ k, v: G.reforgeVal(it, from, k) })).sort((a, b) => (w[b.k] || 0) * b.v - (w[a.k] || 0) * a.v)
      .map(x => `<button class="sm" data-act="rfDo" data-v="${id}|${from}|${x.k}">→ +${x.v} ${G.STAT_N[x.k]}${(w[x.k] || 0) > 0.5 ? '' : ' <span class="muted">(wenig nützlich)</span>'}</button>`).join('') : '';
    UI.modal(`${mHead('🔨', 'Umschmieden', qn(it), `<span class="small">${G.money(G.reforgeCost(it, ch))}</span>`)}
      <div class="small muted">Wandelt einen Wert in einen anderen um, ${Math.round(G.reforgeRate(ch) * 100)} % davon bleiben erhalten${ch.prof.smith !== undefined ? ' (als Schmied, zum halben Preis)' : '. Schmiede behalten 75 % und zahlen die Hälfte'}. Einmal je Gegenstand, kostenlos rückgängig zu machen.</div>
      <div class="kvh">Diesen Wert</div><div class="btns">${fromBtns}</div>
      ${from ? `<div class="kvh">Umwandeln in (nützlichste zuerst)</div><div class="btns">${toBtns}</div>` : ''}
      <div class="btns ibtns"><button data-act="itMore" data-v="${id}">Zurück</button><button data-act="close">Schließen</button></div>`);
  },
  // Verzaubern: beim Verzauberer kaufen (70 %) oder als Verzauberer selbst (volle Wirkung, mit Materialien)
  enOpen: v => {
    const ch = G.char(), it = findIt(ch, v); if (!it) return;
    const fx = (r, x) => (r.st === 'proc' ? G.procDesc({ id: r.proc, v: Math.round(14 * r.v * x) }) : G.enchDesc(G.enchSt(ch, r, x)));
    const list = G.enchOptions(ch, it).map(f => {
      const name = (f.self || f.buy).n.replace(/ [IV]+$/, '').replace(/^.*– /, '');
      const own = f.self && (() => { const r = f.self, ok = G.hasMats(r.mats), mats = Object.entries(r.mats).map(([k, n]) => `${n}× ${G.esc(G.MATS[k].n)}${(G.acc.mats[k] || 0) < n ? ' <span class="bad">(fehlt)</span>' : ''}`).join(', ');
        return `<div class="srow"><span><b>${f.cr === ch ? 'Selbst' : 'Von ' + G.esc(f.cr.name)}</b> <span class="small muted">Stufe ${r.t}</span><br><span class="small good">${fx(r, G.enchBoost(f.cr, r) ? 1.5 : 1)}</span><br><span class="small muted">${mats}</span></span><button class="sm pri" data-act="enSelf" data-v="${it.id}|${r.id}" ${ok ? '' : 'disabled'}>Verzaubern</button></div>`; })();
      const buy = f.buy ? `<div class="srow"><span><b>Beim Verzauberer</b> <span class="small muted">Stufe ${f.buy.t}</span><br><span class="small">${fx(f.buy, G.ENCH_BUY_X)}</span></span><button class="sm" data-act="enBuy" data-v="${it.id}|${f.buy.id}" ${G.acc.money < G.enchBuyCost(f.buy) ? 'disabled' : ''}>${G.money(G.enchBuyCost(f.buy))}</button></div>` : '';
      return `<div class="kvh">${G.esc(name)}</div>${own || ''}${buy}`;
    }).join('');
    const cur = it.ench ? `${G.esc(it.ench.n.replace(/^Verzaubert: /, ''))}<br><span class="small muted">${it.ench.proc ? G.procDesc(it.ench.proc) : G.enchDesc(it.ench.st)}</span>` : '<span class="muted">Noch nicht verzaubert</span>';
    UI.modal(`${mHead('✨', 'Verzaubern', qn(it))}<div class="srow"><span>${cur}</span></div>
      <div class="small muted" style="margin-top:4px">Von Verzaubererhand wirkt es voll und kostet nur Materialien, gekauft wirkt es zu 70 %. Auch deine anderen Helden mit Verzauberkunst können helfen. Eine neue ersetzt die alte.</div>
      ${list}<div class="btns ibtns"><button data-act="itMore" data-v="${it.id}">Zurück</button><button data-act="close">Schließen</button></div>`);
  },
  enBuy: v => {
    const [id, rid] = v.split('|'), ch = G.char(), it = findIt(ch, id); if (!it) return;
    const err = G.enchantBuy(ch, it, rid); UI.toast(err || '✨ Verzaubert!');
    if (!err) ACT.itMore(id);
  },
  enSelf: v => {
    const [id, rid] = v.split('|'), ch = G.char(), it = findIt(ch, id); if (!it) return;
    const f = G.enchOptions(ch, it).find(x => x.self && x.self.id === rid); if (!f) return UI.toast('Niemand kann diese Verzauberung.');
    const err = G.craftOne(f.cr, rid, true, it, ch); if (typeof err === 'string') return UI.toast(err);
    G.recalc(); G.dirty(); UI.toast('✨ Selbst verzaubert!'); ACT.itMore(id);
  },
  // Rüstungsbesatz: beim Händler kaufen (70 %) oder von Schneiderhand aus Stoff
  kitOpen: v => {
    const ch = G.char(), it = findIt(ch, v); if (!it) return;
    const t = G.kitTier(it), cr = G.crafter(ch, 'tailor', G.kitReq(t)), m = G.kitMats(t), ok = G.hasMats(m);
    const mats = Object.entries(m).map(([k, n]) => `${n}× ${G.esc(G.MATS[k].n)}${(G.acc.mats[k] || 0) < n ? ' <span class="bad">(fehlt)</span>' : ''}`).join(', ');
    const own = cr ? `<div class="srow"><span><b>${cr === ch ? 'Selbst' : 'Von ' + G.esc(cr.name)}</b> <span class="small muted">Stufe ${t}</span><br><span class="small good">${G.enchDesc(G.kitSt(t))}</span><br><span class="small muted">${mats}</span></span><button class="sm pri" data-act="kitSelf" data-v="${it.id}" ${ok ? '' : 'disabled'}>Nähen</button></div>` : '';
    const buy = `<div class="srow"><span><b>Beim Händler</b> <span class="small muted">Stufe ${t}</span><br><span class="small">${G.enchDesc(G.kitSt(t, 0.7))}</span></span><button class="sm" data-act="kitBuy" data-v="${it.id}" ${G.acc.money < G.kitBuyCost(t) ? 'disabled' : ''}>${G.money(G.kitBuyCost(t))}</button></div>`;
    const cur = it.kit ? `${G.esc(it.kit.n)}<br><span class="small muted">${G.enchDesc(it.kit.st)}</span>` : '<span class="muted">Noch kein Besatz</span>';
    UI.modal(`${mHead('🧵', 'Rüstungsbesatz', qn(it))}<div class="srow"><span>${cur}</span></div>
      <div class="small muted" style="margin-top:4px">Aufgenähte Verstärkung für Brust, Schultern, Beine und Füße, zusätzlich zur Verzauberung. Von Schneiderhand aus Stoff in voller Stärke, gekauft wirkt sie zu 70 %.</div>
      ${own}${buy}<div class="btns ibtns"><button data-act="itMore" data-v="${it.id}">Zurück</button><button data-act="close">Schließen</button></div>`);
  },
  kitBuy: v => { const ch = G.char(), it = findIt(ch, v); if (!it) return; const err = G.kitBuy(ch, it); UI.toast(err || '🧵 Besatz aufgenäht!'); if (!err) ACT.itMore(v); },
  kitSelf: v => { const ch = G.char(), it = findIt(ch, v); if (!it) return; const err = G.kitSelf(ch, it); UI.toast(err || '🧵 Selbst genäht!'); if (!err) ACT.itMore(v); },
  drill: v => { const ch = G.char(), it = findIt(ch, v); if (!it) return; const err = G.drill(ch, it); UI.toast(err || '🔩 Neuer Sockel gebohrt!'); if (!err) ACT.itMore(v); },
  rfDo: v => {
    const [id, from, to] = v.split('|'), ch = G.char(), it = findIt(ch, id); if (!it) return;
    const err = G.reforge(ch, it, from, to); UI.toast(err || 'Umgeschmiedet!');
    if (!err) ACT.itBack(id);
  },
  rfUndo: v => {
    const ch = G.char(), it = findIt(ch, v); if (!it) return;
    G.unReforge(ch, it); UI.toast('Umschmieden rückgängig gemacht.');
    ACT.itBack(v);
  },
  abCond: (val, el) => { const ch = G.char(), id = el.dataset.v; ch.cond = ch.cond || {}; if (val) ch.cond[id] = val; else delete ch.cond[id]; UI.toast(val ? `${G.ABIL[id].n}: ${G.CONDS[val].n}` : `${G.ABIL[id].n}: automatisch`); UI.abKey = null; },
  orderGo: v => { const e = G.orderDeliver(G.char(), v); UI.toast(e || '📦 Auftrag erfüllt!'); },
  orderDrop: v => { G.orderDrop(v); UI.toast('Auftrag abgelehnt.'); },
  bountySwap: v => { const e = G.bountySwap(G.char(), v); UI.toast(e || 'Neuer Steckbrief.'); },
  petSk: v => { const [l, k] = v.split('|'); G.setPetSk(G.char(), +l, k); },
  autoSet: (val, el) => { const a = G.autoCfg(G.char()); a[el.dataset.v] = !!el.checked; },
  autoD60: val => { const a = G.autoCfg(G.char()); a.d60 = val; if (a.done) delete a.done.d60; },
  autoReset: () => { G.autoCfg(G.char()).done = {}; UI.toast('Einmal-Regeln sind wieder aktiv.'); },
  buyBack: v => { const err = G.buyBack(G.char(), v); UI.toast(err || 'Zurückgekauft.'); if (UI.mOwn !== 'sheet') UI.close(); },
  pspec: v => { const [p, k] = v.split('|'); const err = G.setPspec(G.char(), p, k); UI.toast(err || `Spezialisierung: ${G.PSPEC[p][k].n}`); },
  towerGo: () => { G.towerEnter(G.char()); UI.tab = 'combat'; },
  paraAdd: v => G.paraAdd(G.char(), v),
  paraReset: () => G.paraReset(G.char()),
  goSub: v => { if (enterTab(v.split('|')[0])) UI.go(v); },
  recipes: v => { UI.sub.profs = 'rec'; UI.recP = v; },
  logTop: () => { $('log').scrollTop = 0; UI.logN = -1; },
  dmgReset: () => { G.C.abStats = {}; G.C.dmgT0 = G.C.ses.fightT || 0; UI.dmgT = 0; },
  tree: v => { UI.tree = +v; },
  ccF: v => { UI.cc.f = v; }, ccR: v => { UI.cc.r = v; },
  ccC: v => {
    const cc = UI.cc; cc.c = v;
    if (G.RACES[cc.r].cls.includes(v)) return;
    // Klasse passt nicht zum Volk: passendes Volk suchen, zuerst in der gewählten Fraktion
    const l = Object.entries(G.RACES).filter(([, r]) => r.cls.includes(v)), [k, r] = l.find(([, r]) => r.f === cc.f) || l[0];
    const f = r.f !== cc.f; cc.f = r.f; cc.r = k;
    UI.toast(`Volk gewechselt: ${r.n}${f ? `, ${G.FACTIONS[r.f].n}` : ''}`);
  },
  ccName: () => { UI.cc.name = rollName(UI.cc.r); },
  newChar: () => { UI.creating = true; },
  cancelCreate: () => { UI.creating = false; },
  create: () => {
    const name = (UI.cc.name || '').trim().replace(/\s+/g, ' '), no = t => { UI.toast(t); UI.keepView = true; $('ccname').focus(); };
    if (name.length < 2) return no(name ? 'Der Name braucht mindestens 2 Zeichen.' : 'Gib deinem Helden noch einen Namen.');
    if (nameTaken(name)) return no('So heißt schon einer deiner Helden.');
    const i = G.createChar(name, UI.cc.r, UI.cc.c);
    UI.creating = false; UI.cc.name = ''; UI.tab = 'combat';
    G.selectChar(i);
    G.log(`Willkommen in Azure Realms, ${G.esc(name)}!`, 'lvl');
    if (!(G.acc.tut > 0)) setTimeout(UI.tutorial, 300);
  },
  cmpK: v => { UI.cmpK = v; },
  charInfo: v => {
    const i = +v, c = G.acc.chars[i]; if (!c) return;
    const cls = G.CLASSES[c.cls], act = i === G.acc.active, n = charNums(c), sp = G.spec(c), M = G.MAX_LEVEL, rest = charRest(c), done = G.expDone(c);
    const row = (t, x) => `<div class="srow"><span>${t}</span><span style="text-align:right">${x}</span></div>`;
    const xp = c.level >= M ? `Paragon ${G.para(c).lvl} <span class="muted">· ${Math.floor(pct(G.para(c).xp, G.paraNeed(G.para(c).lvl)))} %</span>` : `${G.fmt(c.xp)} / ${G.fmt(G.xpNeed(c.level))} EP`;
    const pr = Object.keys(c.prof).map(p => `${G.PROFS[p].i} ${G.PROFS[p].n} ${c.prof[p]}`).join('<br>');
    const exp = act ? '' : c.exp ? `<div class="offnote">🧭 ${G.EXPS.find(e => e.h === c.exp.h).n}: ${done ? `zurück, bringt ${G.EXPS.find(e => e.h === c.exp.h).rest} Min. Erholung mit.` : `noch ${G.dur((c.exp.end - Date.now()) / 1000)} unterwegs.`}</div>`
      : `<div class="kvh">Auf Expedition schicken</div>${G.EXPS.map(e => `<div class="srow" style="align-items:center"><span><b>${e.h} Std.</b> ${e.n}<br><span class="small muted">+${e.rest} Min. Erholung für deinen gespielten Helden</span></span><button class="sm" data-act="expGo" data-v="${i}|${e.h}">Los</button></div>`).join('')}`;
    UI.modal(`${mHead(CLS_ICON[c.cls], G.esc(c.name), `${G.RACES[c.race].n} ${cls.n}, ${G.FACTIONS[G.RACES[c.race].f].n}`, `<b>Stufe ${c.level}</b>`, { c: cls.c })}
      ${tiles([[G.fmt(n.dps), 'Schaden/Sek.'], [G.fmt(n.hp), 'Gesundheit'], [n.il, 'Ausrüstungsstufe']], 'off')}
      ${row('Erfahrung', xp)}${rest >= 1 ? row('Erholung', `<span class="gold">${restMin(rest)}</span>`) : ''}${row('Talente', c.level < G.TAL_LVL ? `<span class="muted">ab Stufe ${G.TAL_LVL}</span>` : sp >= 0 ? `${cls.trees[sp]} <span class="muted">(${G.treePoints(c).join(' / ')})</span>` : '<span class="muted">noch keine</span>')}
      ${row('Aufenthaltsort', G.locName(c))}${row('Taschen', `${c.inv.length} / ${G.capacity(c)}`)}${c.prestige ? row('Wiedergeburten', '✦' + c.prestige) : ''}${c.tower && c.tower.best ? row('Turm-Rekord', 'Etage ' + c.tower.best) : ''}${row('Besiegte Gegner', G.fmt(c.kills || 0))}${row('Berufe', pr || '<span class="muted">keine</span>')}
      ${exp}<div class="btns">${done ? `<button class="pri" data-act="expClaim" data-v="${i}">Abholen</button>` : ''}${act ? '' : `<button class="${done ? '' : 'pri'}" data-act="play" data-v="${i}">${c.exp && !done ? 'Zurückrufen' : 'Spielen'}</button>`}<button data-act="close">Schließen</button><span class="grow" style="flex:1"></span><button class="danger" data-act="delChar" data-v="${i}">Löschen …</button></div>`);
  },
  play: v => {
    const c = G.acc.chars[+v]; if (!c) return;
    if (c.exp && !G.expDone(c)) return UI.modal(`${mHead('🧭', `${G.esc(c.name)} zurückrufen?`)}<div class="small">In ${G.dur((c.exp.end - Date.now()) / 1000)} ist die Expedition beendet. Rufst du ${G.esc(c.name)} jetzt zurück, bringt die Expedition nichts mit.</div><div class="btns"><button class="danger" data-act="playForce" data-v="${v}">Zurückrufen und spielen</button><button data-act="close">Weiter warten</button></div>`);
    UI.close();
    G.selectChar(+v); UI.tab = 'combat';
    if (G.expDone(c)) expReport([+v], true);
  },
  playForce: v => { UI.close(); G.selectChar(+v); UI.tab = 'combat'; },
  expGo: v => { const [i, h] = v.split('|').map(Number); G.expStart(i, h); UI.close(); UI.toast(`🧭 ${G.acc.chars[i].name} bricht auf (${h} Std.).`); },
  expSend: v => { let n = 0; G.acc.chars.forEach((c, i) => { if (i !== G.acc.active && !c.exp) { G.expStart(i, +v); n++; } }); UI.toast(`🧭 ${n} Helden brechen auf (${v} Std.).`); },
  expClaim: v => expReport([+v]),
  expAll: () => expReport(G.acc.chars.map((c, i) => i).filter(i => G.expDone(G.acc.chars[i]))),
  delChar: v => {
    const c = G.acc.chars[+v], last = G.acc.chars.length === 1;
    UI.modal(`${mHead('🗑️', `${G.esc(c.name)} löschen?`)}${charLine(c)}<div class="offnote">Ausrüstung, Tascheninhalt, Berufe und Fortschritt dieses Helden gehen verloren. Das lässt sich nicht rückgängig machen. Gold, Bank, Ruf und Prestige-Boni bleiben.${last ? ' Danach erstellst du einen neuen Helden.' : ''}</div><div class="btns"><button class="danger" data-act="delCharOk" data-v="${v}">Endgültig löschen</button><button data-act="close">Abbrechen</button></div>`);
  },
  delCharOk: v => { G.deleteChar(+v); UI.close(); if (!G.acc.chars.length) UI.creating = true; },
  close: () => UI.close(),
  events: () => UI.events(),
  evClear: () => { G.acc.events = []; UI.events(); },
  reload: () => { G.save(); location.reload(); },
  eqitem: v => {
    const ch = G.char(), it = ch.eq[v]; if (!it) return;
    UI.modal(G.itemTooltip(ch, it) + `<div class="btns ibtns"><button data-act="itMore" data-v="${it.id}">Bearbeiten …</button><button data-act="unequip" data-v="${v}">Ablegen</button><button data-act="close">Schließen</button></div>`);
  },
  // Sockel, Aufwerten, Umschmieden, Entzaubern, Bank und Schutz in einem eigenen Fenster
  itMore: v => {
    const ch = G.char(), it = findIt(ch, v); if (!it) return UI.close();
    UI.modal(`${G.itemHead(ch, it)}${itemEdits(ch, it)}<div class="btns ibtns"><button data-act="itBack" data-v="${v}">Zurück</button><button data-act="close">Schließen</button></div>`);
  },
  itBack: v => { const ch = G.char(), s = G.SLOTS.find(x => ch.eq[x] && ch.eq[x].id === v); if (s) ACT.eqitem(s); else ACT.item(v);
  },
  sockOpen: v => {
    const ch = G.char(), it = findIt(ch, v); if (!it) return;
    const gems = Object.keys(G.acc.mats).filter(k => k.startsWith('gem_') && G.acc.mats[k] > 0 && (!G.isMeta(k) || it.slot === 'head'));
    const rows = it.sock.map((g, i) => `<div class="kvh">Sockel ${i + 1}</div><div class="small">${g ? `${G.esc(G.MATS[g.id].n)} <span class="muted">(wird ersetzt)</span>` : '<span class="muted">leer</span>'}</div>
      <div class="btns">${gems.map(k => `<button class="sm" data-act="sockSet" data-v="${it.id}|${i}|${k}">${G.esc(G.MATS[k].n)} ×${G.acc.mats[k]}<br><span class="small">${G.isMeta(k) ? G.fxDesc(G.META[k].fx) : Object.entries(G.gemSt(k)).map(([s, n]) => `+${n} ${G.STAT_N[s]}`).join('')}</span></button>`).join('') || '<span class="small muted">Keine Edelsteine. Sie fallen bei Bossen oder werden mit Juwelierskunst geschliffen.</span>'}</div>`).join('') + (it.slot === 'head' ? info(`💠 Meister-Edelsteine passen nur in Kopfteile. Ihr Effekt wirkt, sobald in deiner übrigen Ausrüstung mindestens ${G.META_NEED} weitere Edelsteine stecken. Sie fallen selten bei Schlachtzug-Bossen oder werden ab Juwelierskunst 260 geschliffen.`) : '');
    UI.modal(`${mHead('💎', 'Sockel', qn(it))}${rows}<div class="btns ibtns"><button data-act="itMore" data-v="${it.id}">Zurück</button><button data-act="close">Schließen</button></div>`);
  },
  sockSet: v => { const [id, i, g] = v.split('|'); const ch = G.char(), it = findIt(ch, id); if (!it) return; const err = G.socket(ch, it, +i, g); UI.toast(err || 'Edelstein eingesetzt.'); if (!err) ACT.sockOpen(id); },
  upItem: v => {
    const ch = G.char(), it = findIt(ch, v); if (!it) return;
    const err = G.upgradeItem(ch, it); UI.toast(err || (G.lastMw ? `🌟 Meisterwerk! +${it.up} wirkt doppelt.` : `Aufgewertet auf +${it.up}!`));
    if (!err) ACT.itMore(v);
  },
  petType: v => { const ch = G.char(); ch.petType = v; G.recalc(); },
  gsetSave: v => { G.saveGearSet(G.char(), +v); UI.toast('Ausrüstung gespeichert.'); },
  gsetLoad: v => { const err = G.loadGearSet(G.char(), +v); UI.toast(err || 'Ausrüstung angelegt.'); },
  heirBuy: v => { const err = G.buyHeirloom(v); UI.toast(err || 'Erbstück freigeschaltet!'); },
  heirGet: v => { const ch = G.char(); if (ch.inv.length >= G.capacity(ch)) return UI.toast('Taschen sind voll.'); G.giveHeirlooms(ch); UI.toast('Erbstück erhalten.'); },
  // Fähigkeit im Kampf selbst einsetzen; Dauereffekte zeigen ihre Erklärung
  abUse: v => {
    if (G.ABIL[v].pre) return ACT.abInfo(v);
    const e = G.useAb(G.char(), v); if (e) UI.toast(e);
    UI.keepView = true; if (UI.tab === 'combat') updateCombat(G.char());
  },
  callBoss: () => { G.callBoss(G.char()); },
  abInfo: v => {
    const ch = G.char(), a = G.ABIL[v], p = G.abPreview(ch, a), st = G.C.abStats[a.n];
    const pas = G.isPassive(v), race = a.cls === 'race', has = G.learned(ch).includes(v), act = G.bar(ch).includes(v), pos = G.bar(ch).indexOf(v) + 1;
    const nr = has ? G.nextRank(ch, a) : null, gain = nr ? rankGain(ch, a, nr) : '', cur = (ch.cond || {})[v];
    const state = !has ? (a.lvl > ch.level ? `Ab Stufe ${a.lvl}` : a.talent && !G.grants(ch)[v] ? 'Durch ein Talent' : 'In anderer Gestalt') : race ? 'Volksfähigkeit' : a.save ? 'Im Notfall von selbst' : pas ? 'Dauereffekt' : act ? `Platz ${pos}` : 'Im Zauberbuch';
    UI.modal(`${mHead(a.i, a.n, `${has && G.trainable(a) ? `Rang ${G.rankOf(ch, a)} von ${rankMax(ch, a)} · ` : ''}${abFacts(ch, a)}`, `<span class="pill ${has && (act || pas || race) ? 'good' : ''}">${state}</span>`)}
      ${a.d ? `<div class="small" style="margin-top:8px">${a.d}</div>` : ''}
      ${has ? `<div class="kvh">Wirkung mit deinen Werten</div>
      <div class="small">${(tidy(p.lines).map(l => `<div>${l}</div>`).join('') + (p.aoe ? '<div class="muted">Trifft alle Gegner der Gruppe.</div>' : '')) || '<div class="muted">Keine direkte Wirkung</div>'}</div>` : ''}
      ${has && !a.pre && (G.isStrong(v) || G.isGuard(v)) ? `<div class="kvh">Wenn du sie selbst antippst</div><div class="small">${G.isStrong(v) ? '<div>✋ Wirkt um die Hälfte länger oder stärker.</div>' : ''}${G.isGuard(v) ? `<div>🛡️ Wehrt ${G.GUARD_SEC} Sek. lang Flächenschaden ab (80 % weniger) und bremst den Wutanfall eines Bosses.</div>` : ''}</div>` : ''}
      ${nr ? `<div class="offnote unit"><span>Nächster Rang${gain ? `: ${gain}` : ''}</span><button class="sm pri" data-act="train" data-v="${v}|m" ${G.acc.money < nr.cost ? 'disabled' : ''}>${G.money(nr.cost)}</button></div>` : ''}
      ${has && st && st.n ? `<div class="kvh">Diese Sitzung</div>${tiles([[G.fmt(st.n), 'Treffer'], [G.fmt(st.sum / st.n), 'im Schnitt'], [Math.round(st.crit / st.n * 100) + ' %', 'kritisch'], [G.dec(abShare(a), 0) + ' %', 'Schadensanteil']], 'off')}` : ''}
      ${has && !pas ? `<div class="kvh">Wann benutzen?</div><select data-act-change="abCond" data-v="${v}" style="width:100%" aria-label="Wann benutzen">${[['', 'Immer, wenn es passt']].concat(Object.entries(G.CONDS).map(([k, c]) => [k, c.n])).map(([k, n]) => `<option value="${k}" ${(cur || '') === k ? 'selected' : ''}>${n}</option>`).join('')}</select>` : ''}
      <div class="btns">${!has || pas || race ? '' : act ? `<button data-act="barRemove" data-v="${v}">Ins Zauberbuch legen</button>` : `<button class="pri" data-act="barAdd" data-v="${v}">${G.bar(ch).length < G.BAR_MAX ? 'Aktivieren' : 'Tauschen'}</button>`}<button data-act="close">Schließen</button></div>`);
  },
  volume: v => { G.acc.settings.volume = +v; G.sfx('ach'); },
  hint: v => {
    G.acc.hints[v] = 1; G.save();
    if (v === 'snd') return UI.modal(`${mHead('🔊', 'Klänge')}<div class="small">Kritische Treffer, Siege, Beute, Bosse und Stufenaufstiege sind jetzt zu hören. Die Lautstärke stellst du unter Einstellungen → Allgemein ein.</div>${sndBtns}`);
    const x = HINTS[v][2](); UI.modal(`${introHead(x[0], 'Hinweis')}<div class="small">${x[1]}</div><div class="btns"><button class="pri" data-act="close">Verstanden</button></div>`);
  },
  // Abschlussfenster eines Dungeons oder Schlachtzugs
  runSum: () => {
    const r = G.C.lastRun; if (!r) return; r.seen = 1;
    UI.modal(`${mHead('🏆', G.esc(r.n), r.N ? `Heroisch +${r.N}` : r.raid ? 'Schlachtzug' : 'Dungeon')}
      ${tiles([[secTxt(r.dur), 'im Kampf'], [G.fmt(r.xp), 'Erfahrung'], [String(r.deaths), r.deaths === 1 ? 'Niederlage' : 'Niederlagen']], 'off')}
      <div class="srow"><span>Gold aus Kämpfen</span><b>${G.money(r.gold)}</b></div><div class="srow"><span>Bonus für den Abschluss</span><b>${G.money(r.bonus)}</b></div>
      <div class="kvh">Beute</div>${r.items.length ? r.items.slice(0, 12).map(t => `<div class="small" style="margin:4px 0">${t}</div>`).join('') : '<div class="small muted">Diesmal keine besondere Beute.</div>'}
      <div class="btns"><button class="pri" data-act="close">Schließen</button></div>`);
  },
  dzStop: () => { const r = G.dzStop(G.char()); UI.toast(r ? `Zurück nach ${r}. Dieser Dungeon wird übersprungen.` : 'Nichts abzubrechen.'); },
  matGo: v => { UI.close(); ACT.travel('zone:' + v); UI.toast(`Unterwegs nach ${G.ZONE_MAP[v].n}`); },
  upAll: () => { const r = G.upgradeAll(G.char()); UI.toast(r.n ? `${r.n} ${r.n === 1 ? 'Teil' : 'Teile'} aufgewertet für ${G.moneyTxt(r.gold)}.` : r.err || 'Nichts aufzuwerten.'); },
  chores: () => { const r = G.doChores(G.char()); UI.goalT = 0; UI.toast(r.length ? `🧹 ${r.join(' · ')}` : 'Nichts zu erledigen.'); },
  // Material: Herkunft, Vorrat und Verwendung (Rezepte der gelernten Berufe, Aufträge)
  matInfo: k => {
    const ch = G.char(), m = G.MATS[k]; if (!m) return;
    const use = G.RECIPES.filter(r => r.mats[k] && ch.prof[r.p] !== undefined), mine = use.filter(r => G.knows(ch, r.id)), other = use.filter(r => !G.knows(ch, r.id));
    const ord = (G.acc.orders ? G.acc.orders.list : []).filter(o => o.mat === k);
    const rl = r => `<div class="srow"><span>${G.PROFS[r.p].i} ${G.esc(r.n)}<br><span class="small muted">ab Fertigkeit ${r.req}</span></span><b class="small">${r.mats[k]}×</b></div>`;
    UI.modal(`${mHead(MAT_ICON[m.cat] || '📦', G.esc(m.n), `Vorrat ${G.fmt(G.acc.mats[k] || 0)}`)}
      ${(() => {
        // Welche Berufe damit zu tun haben: sammeln, verarbeiten, gewinnen
        const pre = k.replace(/\d+$/, ''), P = {};
        for (const p in G.PROFS) if (G.PROFS[p].gather === pre) P[p] = 'sammelt';
        if (/^(dust|ess|shard)$/.test(pre)) P.ench = 'gewinnt durch Entzaubern';
        G.RECIPES.forEach(r => { if (r.mats[k] && !P[r.p]) P[r.p] = 0; if (r.mats[k] && typeof P[r.p] === 'number') P[r.p]++; if (r.mat === k && P[r.p] === undefined) P[r.p] = 'stellt her'; });
        if (pre === 'ore' && P.smith === undefined) P.smith = 0;
        const rows = Object.entries(P).map(([p, v]) => `<div class="srow"><span>${G.PROFS[p].i} ${G.PROFS[p].n}${ch.prof[p] !== undefined ? ' <span class="good small">✓ gelernt</span>' : ''}</span><b class="small">${typeof v === 'number' ? (v ? `${v} ${v === 1 ? 'Rezept' : 'Rezepte'}` : 'Aufwerten') : v}</b></div>`).join('');
        return rows ? `<div class="kvh">Wichtig für diese Berufe</div>${rows}` : '';
      })()}
      <div class="kvh">Herkunft</div><div class="small">${G.esc(G.matSource(k)) || 'Händler, Truhen und Begegnungen'}</div>
      ${(() => { const zs = G.matZones(k); return zs.length ? `<div class="small muted" style="margin-top:4px">${zs.length} ${zs.length === 1 ? 'Gebiet' : 'Gebiete'}${zs.some(x => x.spec) ? ', (×2) mit doppelter Chance' : ''}. Jedes Gebiet liefert immer seine eigenen Rohstoffe, egal wie hoch deine Stufe ist.</div>` : ''; })()}
      ${ord.length ? `<div class="kvh">Aufträge</div>${ord.map(o => `<div class="srow"><span>📦 ${o.n}× abliefern</span><b class="small">${G.money(G.orderReward(ch, o).gold)}</b></div>`).join('')}` : ''}
      <div class="kvh">Gebraucht für</div>${mine.slice(0, 8).map(rl).join('') || '<div class="small muted">Keines deiner bekannten Rezepte.</div>'}
      ${other.length ? `<div class="small muted" style="margin-top:4px">Dazu ${other.length} ${other.length === 1 ? 'Rezept' : 'Rezepte'} beim Lehrer.</div>` : ''}
      ${/^ore/.test(k) ? '<div class="small muted" style="margin-top:4px">Erz brauchst du außerdem zum Aufwerten von Ausrüstung.</div>' : ''}
      ${(() => { const z = G.matZone(ch, k); return z ? `<div class="small muted" style="margin-top:6px">Passendes Gebiet für dich: <b>${G.esc(z.n)}</b> (Stufe ${z.lv[0]}–${z.lv[1]})${ch.loc.id === z.id ? ', da bist du gerade' : ''}.</div>` : ''; })()}
      <div class="btns">${(() => { const z = G.matZone(ch, k); return z && ch.loc.id !== z.id ? `<button class="pri" data-act="matGo" data-v="${z.id}">Hinreisen</button>` : ''; })()}<button data-act="close">Schließen</button></div>`);
  },
  // Rückblick nach einer Niederlage gegen einen Boss: Zahlen und bis zu drei Tipps
  review: () => {
    const r = G.C.review; if (!r) return; r.seen = 1;
    const tips = [];
    if (r.tp > 0) tips.push(`🌳 Du hast ${r.tp} freie Talentpunkte. Verteile sie zuerst.`);
    if (r.aoe && r.waves && r.ok < r.waves) tips.push(`🛡️ Du hast ${r.ok} von ${r.waves} Flächenschäden abgewehrt. Tippe kurz vor der Welle, wenn „Abwehren!“ erscheint, eine Schutz- oder deine Volksfähigkeit an.`);
    if (r.enraged) tips.push(`😡 Der Wutanfall kam nach ${r.enrage} Sek. Für mehr Schaden: starke Fähigkeiten selbst zünden, Ausrüstung verbessern, Elixiere und Essen nutzen.`);
    if (r.left <= 15) tips.push('🎯 Das war knapp. Ein neuer Versuch klappt oft schon.');
    if (r.run) tips.push('📖 Im Dungeon wird der Boss bei jedem neuen Versuch etwas schwächer.');
    if (!tips.length) tips.push('⚔️ Bessere Ausrüstung, Talente für mehr Haltbarkeit oder ein Gebiet mehr Erfahrung helfen.');
    const share = r.fin > 0 ? Math.round(r.aoeIn / r.fin * 100) : 0;
    UI.modal(`${mHead('📋', 'Rückblick', G.esc(r.n))}
      ${tiles([[r.left + ' %', 'Boss übrig'], [secTxt(r.age), 'Kampfdauer'], [r.aoe ? `${r.ok}/${r.waves}` : '–', 'abgewehrt']], 'off')}
      ${r.aoe && r.fin ? `<div class="small muted" style="margin:4px 0 6px">Flächenschaden war ${share} % des erlittenen Schadens.</div>` : ''}
      <div class="kvh">Das hilft</div>${tips.slice(0, 3).map(t => `<div class="small" style="margin:5px 0">${t}</div>`).join('')}
      <div class="btns"><button class="pri" data-act="close">Verstanden</button></div>`);
  },
  sndGo: v => { G.acc.settings.sound = !!v; G.acc.hints.snd = 1; if (v) { G.audioInit(); G.sfx('ach'); } G.save(); UI.close(); },
  // Alle Aufträge des Gebiets
  qList: () => {
    const ch = G.char(), z = G.ZONE_MAP[ch.loc.id]; if (!z) return;
    const st = ch.q[z.id] || { i: 0, p: 0 }, qs = G.zoneQuests(z), I = { kill: '⚔️', collect: '🧺', escort: '🧭', defend: '⏳', boss: '👑' };
    UI.modal(`${mHead('📜', G.esc(z.n), `${Math.min(st.i, qs.length)} von ${qs.length} Aufträgen erledigt`)}
      ${qs.map((q, i) => `<div class="srow ${i > st.i ? 'muted' : ''}"><span>${I[q.type]} ${i === st.i ? `<b>${q.d}</b>` : q.d}</span><b class="nw ${i < st.i ? 'good' : ''}">${i < st.i ? '✓' : i === st.i ? `${st.p}/${q.n}` : q.n > 1 ? q.n : ''}</b></div>`).join('')}
      <div class="small muted" style="margin-top:6px">Geleit und Verteidigung bringen Ausrüstung, beim Gebietsboss wählst du eines von drei blauen Teilen.</div>
      <div class="btns"><button class="pri" data-act="close">Schließen</button></div>`);
  },

  tutNext: () => { G.acc.tut++; UI.close(); UI.tutorial(); },
  tutSkip: () => { G.acc.tut = 99; UI.tutAll = false; UI.close(); },
  tutReset: () => { G.acc.tut = 0; UI.tutAll = true; UI.tab = 'combat'; UI.tutorial(); },
  unequip: v => { const ch = G.char(); if (ch.inv.length >= G.capacity(ch)) return UI.toast('Taschen sind voll.'); G.unequip(ch, v); UI.close(); },
  item: v => {
    const [id, sl] = v.split('|'), ch = G.char(), it = ch.inv.find(x => x.id === id); if (!it) return;
    const btns = [], gear = it.k !== 'junk' && it.k !== 'bag', use = gear && G.canUseType(ch, it), slots = use ? G.slotsFor(ch, it) : [], s = slots.includes(sl) ? sl : use ? G.cmpSlot(ch, it) : null;
    if (G.canEquip(ch, it)) btns.push(`<button class="pri" data-act="equip" data-v="${it.id}|${s}">Anlegen</button>`);
    if (it.k === 'bag') btns.push(`<button class="pri" data-act="useBag" data-v="${it.id}">Tasche anlegen</button>`);
    if (!it.lock) btns.push(`<button data-act="sell" data-v="${it.id}">Verkaufen <span class="small nw">${G.money(it.sell)}</span></button>`);
    if (gear) btns.push(`<button data-act="itMore" data-v="${it.id}">Bearbeiten …</button>`);
    else if (it.k === 'bag') btns.push(`<button data-act="toBank" data-v="${it.id}">In die Bank</button>`);
    btns.push(`<button data-act="close">Schließen</button>`);
    UI.modal((use ? G.itemCompare(ch, it, s) : G.itemTooltip(ch, it)) + `<div class="btns ibtns">${btns.join('')}</div>`);
  },
  // Im Vergleich den Platz wechseln (zwei Ringe, zwei Schmuckstücke, zwei Waffen)
  cmpSlot: v => { if (G.char().inv.some(x => x.id === v.split('|')[0])) ACT.item(v); else if (G.acc.bank.some(x => x.id === v.split('|')[0])) ACT.bankItem(v); else ACT.shopItem(v); },
  toBank: v => { const err = G.toBank(G.char(), v); UI.toast(err || 'In die Bank gelegt.'); UI.close(); },
  bankItem: v => {
    const [id, sl] = v.split('|'), ch = G.char(), it = G.acc.bank.find(x => x.id === id); if (!it) return;
    const use = it.k !== 'junk' && it.k !== 'bag' && G.canUseType(ch, it);
    UI.modal((use ? G.itemCompare(ch, it, G.slotsFor(ch, it).includes(sl) ? sl : G.cmpSlot(ch, it)) : G.itemTooltip(ch, it)) + `<div class="btns ibtns"><button class="pri" data-act="fromBank" data-v="${id}">Ins Inventar</button>${it.k === 'bag' ? '' : lockBtn(it)}<button data-act="close">Schließen</button></div>`);
  },
  fromBank: v => { const err = G.fromBank(G.char(), v); UI.toast(err || 'Ins Inventar gelegt.'); UI.close(); },
  bankUp: () => { const err = G.bankUp(); UI.toast(err || 'Bank erweitert!'); },
  buyMount: v => { const err = G.buyMount(G.char(), +v); UI.toast(err || 'Reittier gekauft!'); },
  bagUi: v => { const [k, x] = v.split('|'); UI[k] = x; },
  // Ansicht von Taschen und Bank: Sortierung und Darstellung
  bagOpts: () => {
    const g = G.acc.settings.bagView === 1;
    UI.modal(`${mHead('⇅', 'Ansicht', 'Gilt für Inventar und Bank')}
      ${pick('Sortieren nach', '', [['q', 'Qualität'], ['kind', 'Art'], ['lvl', 'Stufe'], ['val', 'Wert']].map(([k, n]) => [UI.bagS === k, 'bagOpt', 's|' + k, n]))}
      ${pick('Darstellung', '', [[g, 'bagOpt', 'v|1', 'Raster'], [!g, 'bagOpt', 'v|0', 'Liste']])}
      ${setRow('⚙️', 'Beute-Regeln', 'Automatisch anlegen und verkaufen', '<button class="sm" data-act="offGo" data-v="settings|loot">Öffnen</button>')}
      <div class="btns"><button class="pri" data-act="close">Fertig</button></div>`);
  },
  bagOpt: v => { const [k, x] = v.split('|'); if (k === 's') UI.bagS = x; else G.acc.settings.bagView = +x; ACT.bagOpts(); },
  selStart: () => { UI.sel = new Set(); },
  selEnd: () => { UI.sel = null; },
  selItem: v => { if (!UI.sel) return; if (UI.sel.has(v)) UI.sel.delete(v); else UI.sel.add(v); },
  selAll: () => {
    const ch = G.char();
    const f = { all: () => true, gear: it => it.k !== 'junk' && it.k !== 'bag', up: it => it.k !== 'junk' && it.k !== 'bag' && G.upgradeSlot(ch, it), junk: it => it.k === 'junk' || it.q === 0 }[UI.bagF];
    ch.inv.filter(f).filter(it => !it.lock).forEach(it => UI.sel.add(it.id));
  },
  selSell: () => { const r = G.sellMany(G.char(), [...UI.sel]); UI.toast(`${r.n} Gegenstände verkauft.`); UI.sel = new Set(); },
  selDe: () => { const n = G.deMany(G.char(), [...UI.sel]); UI.toast(n ? `${n} Gegenstände entzaubert.` : 'Nichts zum Entzaubern (ab Grün).'); UI.sel = new Set(); },
  train: v => { const [id, m] = v.split('|'), ch = G.char(), a = G.ABIL[id], nr = G.nextRank(ch, a); if (!nr) return; if (G.acc.money < nr.cost) return UI.toast('Nicht genug Gold.'); G.acc.money -= nr.cost; ch.train[id] = nr.lvl; UI.toast(`${a.n}: Rang ${G.rankOf(ch, a)} gelernt.`); if (m) ACT.abInfo(id); },
  trainAll: () => { const r = G.trainAll(G.char()); UI.toast(r.n ? `${r.n} ${r.n === 1 ? 'Rang' : 'Ränge'} gelernt.` : 'Nicht genug Gold.'); },
  feral: v => { const ch = G.char(); ch.feralForm = v; G.recalc(); },
  hero: v => {
    const [id, d] = v.split('|'), ch = G.char();
    ch.htier[id] = G.clamp((ch.htier[id] || 0) + +d, 0, ch.hmax[id] || 0);
    if (ch.loc.id === id && G.C) G.startRun(id);
  },
  // Erholung ansehen
  rest: () => UI.restView(),
  // Spezialisierungen: wechseln, bearbeiten, Plan fortsetzen. „m“ = aus dem Info-Fenster im Kampf
  specGo: v => {
    const [i, m] = v.split('|'), ch = G.char(), n = +i;
    if (n === (ch.specI || 0) && !(G.C && G.C.specNext >= 0 && G.C.specNext !== null)) { if (!m) ACT.specEdit(i); return; }
    const w = G.specSwitch(ch, n), x = G.specInfo(ch, n);
    UI.treeFor = null;
    UI.toast(w ? `Wechsel zu „${x.name}“ nach diesem Kampf.` : x.sum ? `„${x.name}“ ist aktiv.` : 'Leerer Platz: Alle Punkte sind frei.');
    if (m) ACT.meInfo();
  },
  specEdit: v => {
    const ch = G.char(), i = +v, x = G.specInfo(ch, i), act = G.specInfo(ch, ch.specI || 0), g = ch.gsets || [null, null];
    UI.modal(`${mHead(specIcon(ch, x), G.esc(x.name), x.sum ? specDist(x) : 'Noch keine Talente', x.cur ? '<span class="pill gold">aktiv</span>' : '')}
      <div class="setblock"><b>Name</b><div class="seg setseg"><input id="spname" class="spname" data-spec="${i}" maxlength="18" value="${x.own ? G.esc(x.name) : ''}" placeholder="${x.own ? '' : G.esc(x.name)}" aria-label="Name" autocomplete="off" spellcheck="false"></div></div>
      ${pick('Ausrüstung mitwechseln', x.gset < 0 ? 'Beim Wechsel bleibt an, was du trägst.' : 'Wird beim Wechsel angelegt. Findest du bessere Teile, merkt sich das Set sie.', [[x.gset < 0, 'specGear', `${i}|-1`, 'Nein']].concat(g.map((s, k) => [x.gset === k, 'specGear', `${i}|${k}`, s ? G.esc(s.n) : `Platz ${k + 1} (leer)`])))}
      ${!x.cur && !x.sum && act.sum ? setRow('📋', 'Talente übernehmen', `Kopiert „${G.esc(act.name)}“ hierher.`, `<button class="sm" data-act="specCopy" data-v="${i}">Kopieren</button>`) : ''}
      <div class="btns">${x.cur ? '' : `<button class="pri" data-act="specTo" data-v="${i}">Wechseln</button>`}<button data-act="close">Schließen</button></div>`);
  },
  specTo: v => { UI.close(); ACT.specGo(v); },
  specGear: v => { const [i, g] = v.split('|').map(Number); G.specGear(G.char(), i, g); ACT.specEdit(i); },
  specCopy: v => { G.specCopy(G.char(), +v); UI.toast('Talente kopiert.'); ACT.specEdit(v); },
  specPlan: () => { const n = G.specUsePlan(G.char()); UI.toast(`${n} ${n === 1 ? 'Punkt' : 'Punkte'} verteilt.`); },
  achOpen: v => UI.modal(achCatHtml(v)),
  repOpen: v => UI.modal(repShopHtml(v)),
  repBuy: v => { const [r, slot, t] = v.split('|'); const err = G.buyRepItem(G.char(), r, slot, +t); UI.toast(err || 'Gekauft!'); ACT.repOpen(r); },
  ptG: v => { UI.ptG = +v; },
  equip: v => {
    const [id, s] = v.split('|'); const ch = G.char(), it = ch.inv.find(x => x.id === id);
    if (it) { const up = G.upgradeSlot(ch, it); if (up && up[0] === s && up[2]) G.equipUp(ch, it, up); else G.equip(ch, it, s); }
    UI.close();
    // Letztes bessere Teil angelegt: wieder alles zeigen statt einer leeren Liste
    if (UI.bagF === 'up' && !ch.inv.some(x => x.k !== 'junk' && x.k !== 'bag' && G.upgradeSlot(ch, x))) UI.bagF = 'all'; },
  sell: v => { const ch = G.char(), it = ch.inv.find(x => x.id === v); if (it) G.sellItem(ch, it); UI.close(); },
  de: v => { const ch = G.char(), it = ch.inv.find(x => x.id === v); if (it) G.disenchant(ch, it); UI.close(); },
  useBag: v => { const ch = G.char(), it = G.removeInv(ch, v); if (it) G.gainItem(ch, it); UI.close(); },
  sellJunk: () => { const t = G.sellJunk(G.char()); UI.toast(t ? `Plunder verkauft: +${G.moneyTxt(t)}` : 'Kein Plunder vorhanden.'); },
  buyBag: v => { const err = G.buyBag(G.char(), +v); UI.toast(err || 'Tasche gekauft!'); },
  rotUp: v => { ownBar(); G.barUp(G.char(), v); },
  rotDown: v => { const ch = G.char(), b = G.bar(ch), n = b[b.indexOf(v) + 1]; if (n) { ownBar(); G.barUp(ch, n); } },
  barMode: v => { G.setAutoBar(G.char(), v === 'auto'); },
  barRemove: v => { G.barRemove(G.char(), v); UI.close(); },
  barAdd: v => {
    const ch = G.char(), bar = G.bar(ch);
    if (bar.length < G.BAR_MAX) { G.barAdd(ch, v); UI.close(); return; }
    const a = G.ABIL[v];
    UI.modal(`${mHead(a.i, `${a.n} aktivieren`, 'Welche Fähigkeit soll dafür ins Zauberbuch?')}
      <div class="list">${bar.map(id => `<div class="it" data-act="barSwap" data-v="${v}|${id}"><span>${G.ABIL[id].i} ${G.ABIL[id].n}</span><span class="small muted">ersetzen</span></div>`).join('')}</div>
      <div class="btns"><button data-act="close">Abbrechen</button></div>`);
  },
  barSwap: v => { const [id, old] = v.split('|'); const err = G.barAdd(G.char(), id, old); UI.toast(err || `${G.ABIL[id].n} ist jetzt aktiv.`); UI.close(); },
  talent: v => {
    const real = G.char(), ch = planCh(real), t = G.TAL[v], rank = ch.tal[v] || 0, tree = G.TALENTS[ch.cls][t.tree], have = G.treePoints(ch)[t.tree], need = t.row * 5, can = G.canLearnTalent(ch, v), q = t.req && G.TAL[t.req];
    const other = G.talXor(ch, v), swap = other && talSwap(ch, v);
    const why = rank >= t.max || swap ? '' : other ? `Du hast dich für ${G.TAL[other].n} entschieden. Nimm dort erst den Punkt zurück.` : !G.talReqOk(ch, v) ? `Baut auf ${q.n} auf. Dieses Talent muss erst voll sein (${ch.tal[t.req] || 0}/${q.max}).` : have < need ? `Benötigt ${need} Punkte in ${tree.n}, du hast ${have}.` : G.talentPoints(ch) <= 0 ? 'Du hast gerade keine freien Punkte.' : '';
    let prev = '';
    if (rank < t.max) {
      const p = G.talentPreview(ch, v);
      const row = (n, a, b, f) => { const d = b - a; return Math.abs(d) < 0.05 ? '' : `<div class="srow"><span>${n}</span><span>${f(a)} → <b class="${d > 0 ? 'good' : 'bad'}">${f(b)}</b></span></div>`; };
      const r = row('Schaden/Sek.', p.dps[0], p.dps[1], x => G.dec(x, 1)) + row('Gesundheit', p.hp[0], p.hp[1], G.fmt) + row('Rüstung', p.armor[0], p.armor[1], G.fmt);
      prev = `<div class="kvh">Mit einem weiteren Punkt</div>${r || '<div class="small muted">Wirkt nur in bestimmten Situationen, deshalb ändern sich deine Grundwerte nicht.</div>'}`;
    }
    UI.modal(`${mHead(talIcon(t), t.n, `${tree.n}${t.fx.grant ? ' · neue Fähigkeit' : t.cap ? ' · Endtalent' : t.xor ? ' · entweder-oder' : G.isMechTal(t) ? ' · besonderer Effekt' : ''}`, `<span class="eqlv">${pips(rank, t.max)}<span class="small muted" style="font-size:12px;margin-top:3px">Rang ${rank}/${t.max}</span></span>`)}
      <div class="talcmp">${rank ? `<div class="on"><span>${rank >= t.max ? 'Höchster Rang' : 'Jetzt'}</span>${talFx(t, rank)}</div>` : ''}${rank < t.max ? `<div><span>${rank ? 'Nächster Rang' : 'Rang 1'}</span>${talFx(t, rank + 1)}</div>` : ''}</div>
      ${q && !why ? `<div class="small muted" style="margin-top:6px">🔗 Baut auf ${q.n} auf.</div>` : ''}${t.kids.map(k => `<div class="small muted" style="margin-top:6px">🔗 Voll ausgebaut öffnet es <b>${G.TAL[k].n}</b>: ${talFx(G.TAL[k], 1)}</div>`).join('')}
      ${(t.xor || []).map(x => `<div class="small muted" style="margin-top:6px">⚖️ Entweder dieses Talent oder <b>${G.TAL[x].n}</b>: ${talFx(G.TAL[x], 1)}</div>`).join('')}
      ${swap ? '' : prev}${why ? `<div class="offnote">${why}</div>` : ''}
      <div class="btns">${swap ? `<button class="pri" data-act="talUp" data-v="${v}">Hierhin wechseln</button>` : rank < t.max ? `<button class="pri" data-act="talUp" data-v="${v}" ${can ? '' : 'disabled'}>Punkt planen${can ? ` <span class="small">(${G.talentPoints(ch)} frei)</span>` : ''}</button>` : ''}${G.canDropTalent(ch, v) ? `<button data-act="talDown" data-v="${v}">− Zurücknehmen</button>` : ''}<button data-act="close">Schließen</button></div>`);
  },
  treeBig: () => { UI.treeBig = !UI.treeBig; },
  talAdd: v => { const ch = G.char(), c = planCh(ch), sw = talSwap(c, v); if (sw) planSet(ch, sw); else if (G.canLearnTalent(c, v)) planSet(ch, Object.assign({}, c.tal, { [v]: (c.tal[v] || 0) + 1 })); },
  talSub: v => { const ch = G.char(), c = planCh(ch); if (G.canDropTalent(c, v)) planSet(ch, G.talLess(c.tal, v)); },
  planOk: () => { const ch = G.char(), p = planOf(ch); if (!p) return; const old = ch.tal, v = G.talCompare(ch, p), e = G.applyTal(ch, p); if (e) return UI.toast(e); delete UI.plans[planKey(ch)]; talDone(ch, old, v); },
  planNo: () => { delete UI.plans[planKey(G.char())]; },
  paraMax: v => { const ch = G.char(); while (G.paraFree(ch) > 0) G.paraAdd(ch, v); },
  paraAutoSet: v => { const ch = G.char(); ch.autoPara = v || null; if (v) while (G.paraFree(ch) > 0) G.paraAdd(ch, v); },
  talUp: v => { ACT.talAdd(v); ACT.talent(v); },
  talDown: v => { ACT.talSub(v); ACT.talent(v); },
  // Empfohlene Verteilung: Vorschau und Übernahme
  recBuild: v => {
    const ch = G.char(), ti = +v, trees = G.TALENTS[ch.cls], tree = trees[ti], rec = G.recBuild(ch, ti);
    const total = G.talAll(ch), spent = Object.values(ch.tal).reduce((a, b) => a + b, 0);
    if (!total) return UI.toast(`Talentpunkte gibt es ab Stufe ${G.TAL_LVL}.`);
    const list = [ti, 0, 1, 2].filter((x, i, a) => a.indexOf(x) === i).map(i => {
      const l = trees[i].ids.filter(id => rec[id]); if (!l.length) return '';
      return `<div class="kvh">${trees[i].n} · ${l.reduce((s, id) => s + rec[id], 0)}</div>${l.map(id => { const t = G.TAL[id], d = rec[id] - (ch.tal[id] || 0); return `<div class="unit small"><span>${talIcon(t)} ${G.esc(t.n)}</span><span class="nw">${d && spent ? `<span class="${d > 0 ? 'good' : 'bad'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</span> ` : ''}<b>${rec[id]}/${t.max}</b></span></div>`; }).join('')}`;
    }).join('');
    const bf = G.C ? G.C.buffs : null, S0 = G.calcStats(ch, bf), ch2 = Object.assign({}, ch, { tal: rec }), S1 = G.calcStats(ch2, bf);
    const cmp = (n, a, b) => `<div class="srow"><span>${n}</span><span>${G.fmt(a)} → <b class="${b > a ? 'good' : b < a ? 'bad' : ''}">${G.fmt(b)}</b></span></div>`;
    const free = G.respecFree(ch), cost = spent ? (free ? 'Das Zurücksetzen ist heute gratis.' : `Das Zurücksetzen kostet ${G.money(G.respecCost(ch))}.`) : '';
    UI.modal(`${mHead('✨', `Empfehlung: ${G.esc(tree.n)}`, `${ROLE_I[tree.info.r]} ${ROLE_T[tree.info.r]} · ${total} Punkte`)}
      <div class="reclist">${list}</div>
      <div class="kvh">Geschätzte Änderung</div>${cmp('Schaden/Sek.', G.estDps(ch, S0), G.estDps(ch2, S1))}${cmp('Gesundheit', S0.hp, S1.hp)}${cmp('Rüstung', S0.armor, S1.armor)}
      ${cost ? `<div class="small muted" style="margin-top:6px">${cost}</div>` : ''}
      <div class="btns"><button class="pri" data-act="recBuildOk" data-v="${ti}">Übernehmen</button><button data-act="close">Abbrechen</button></div>`);
  },
  recBuildOk: v => { const ch = G.char(), old = ch.tal, p = G.talCompare(ch, G.recBuild(ch, +v)), e = G.applyRecBuild(ch, +v); UI.close(); if (e) return UI.toast(e); talDone(ch, old, p); },
  respec: () => UI.modal(`${mHead('↩️', 'Talente zurücksetzen?')}<div class="small">Alle Punkte dieser Spezialisierung werden wieder frei. Das ${G.respecFree(G.char()) ? 'ist heute gratis' : 'kostet ' + G.money(G.respecCost(G.char()))}.</div><div class="btns"><button class="danger" data-act="respecOk">Zurücksetzen</button><button data-act="close">Abbrechen</button></div>`),
  respecOk: () => { if (!G.resetTalents(G.char())) UI.toast('Nicht genug Gold.'); UI.close(); },
  travel: v => {
    const [t, id] = v.split(':'), ch = G.char();
    G.travel(t === 'zone' ? 'zone' : 'dungeon', id);
    // Bewusst gewähltes Gebiet: automatisches Weiterziehen lässt den Helden dort
    if (t === 'zone' && ch.loc.id === id && G.bestZone(ch).id !== id) ch.stay = id;
    if (ch.loc.id === id) UI.tab = 'combat';
  },
  learn: v => G.learnProf(G.char(), v),
  recipeBuy: v => { const err = G.buyRecipe(G.char(), v); UI.toast(err || 'Rezept gelernt!'); },
  recipeAll: v => { const n = G.buyAllRecipes(G.char(), v); UI.toast(n ? `${n} Rezepte gelernt.` : 'Nichts gelernt.'); },
  profTrain: v => { const err = G.profTrain(G.char(), v); UI.toast(err || 'Neuer Rang erlernt!'); },
  unlearn: v => UI.modal(`${mHead(G.PROFS[v].i, `${G.PROFS[v].n} verlernen?`)}<div class="offnote">Deine Fertigkeit geht verloren. Das lässt sich nicht rückgängig machen.</div><div class="btns"><button class="danger" data-act="unlearnOk" data-v="${v}">Verlernen</button><button data-act="close">Abbrechen</button></div>`),
  unlearnOk: v => { G.unlearnProf(G.char(), v); UI.close(); },
  craft: v => G.craft(G.char(), v),
  equipUps: () => { const n = G.equipAllUpgrades(G.char()); UI.toast(n ? `${n} ${n > 1 ? 'Teile' : 'Teil'} angelegt.` : 'Nichts Besseres gefunden.'); },
  craftN: v => { const [id, n] = v.split('|'); G.craftN(G.char(), id, +n); },
  recF: v => { UI.recF = v; },
  recB: v => { const [p, b] = v.split('|'); (UI.recB = UI.recB || {})[p] = +b; },
  apSkill: () => { const ch = G.char(); ch.autoProf = ch.autoProf || {}; ch.autoProf.skill = 1; const n = G.autoProf(ch, 10); UI.toast(`Fertigkeit steigern ist an${n ? `: ${n}× hergestellt` : ''}. Abschalten unter Berufe → Automatik.`); G.dirty(); },
  autoProf: (v, el) => { const ch = G.char(); ch.autoProf = ch.autoProf || {}; ch.autoProf[v] = el.checked ? 1 : 0; if (el.checked) G.autoProf(ch, 10); },
  swapFrom: v => { UI.swap = { from: v, to: '' }; },
  swapTo: v => { UI.swap = Object.assign(UI.swap || {}, { to: v }); },
  swapDo: v => {
    const s = UI.swap || {}, have = Math.floor((G.acc.mats[s.from] || 0) / G.SWAP[0]), n = G.matSwap(s.from, s.to, v === 'half' ? Math.max(1, Math.floor(have / 2)) : 1);
    UI.toast(n ? `${G.fmt(n * G.SWAP[0])} ${G.MATS[s.from].n} gegen ${G.fmt(n * G.SWAP[1])} ${G.MATS[s.to].n} getauscht.` : 'Nicht genug zum Tauschen.');
  },
  sellOld: () => { const r = G.sellOldMats(G.char()); UI.toast(r.n ? `${G.fmt(r.n)} alte Vorräte für ${G.moneyTxt(r.total)} verkauft.` : 'Keine alten Vorräte vorhanden.'); },
  rebirth: () => {
    const ch = G.char(); if (ch.level < G.MAX_LEVEL) return;
    UI.modal(`${mHead('✦', 'Wiedergeburt', `${G.esc(ch.name)} beginnt neu`, `<b class="gold rebpts">+${G.prestigePoints(ch)} ✦</b>`)}
      ${rebirthLists()}${rebirthNext(ch)}
      ${ch.inv.length ? `<div class="offnote">In deinen Taschen ${ch.inv.length === 1 ? 'liegt noch 1 Gegenstand' : `liegen noch ${ch.inv.length} Gegenstände`}. Was du behalten willst, lege vorher in die Bank.</div>` : ''}
      ${trialPick()}
      <div class="btns"><button class="pri" data-act="rebirthOk">Wiedergeboren werden</button>${ch.inv.length ? '<button data-act="offGo" data-v="bags|bank">Zur Bank</button>' : ''}<button data-act="close">Abbrechen</button></div>`);
  },
  rebirthOk: () => { const p = G.rebirth(G.char(), UI.trial); UI.trial = ''; UI.close(); if (p) { UI.toast(`+${p} Prestigepunkte!`); UI.tab = 'combat'; } },
  ptUp: v => { if (!G.buyPrestige(v)) UI.toast('Nicht genug Prestigepunkte.'); },
  saveNow: () => { G.save(); UI.toast('Gespeichert.'); },
  setVal: v => { const [k, x] = v.split('|'); G.acc.settings[k] = +x; G.save(); },
  lootDef: () => { const d = G.newAccount().settings; LOOT_KEYS.forEach(k => { G.acc.settings[k] = d[k]; }); G.save(); UI.toast('Beute-Regeln zurückgesetzt.'); },
  export: () => {
    G.save();
    UI.modal(`${mHead('📤', 'Spielstand-Code')}<div class="small" style="margin-bottom:8px">Kopiere den ganzen Code und bewahre ihn sicher auf, oder füge ihn auf dem anderen Gerät unter Einstellungen → Allgemein ein.</div>
      <textarea id="saveio" readonly aria-label="Spielstand-Code"></textarea>
      <div class="btns"><button class="pri" data-act="expCopy">Code kopieren</button><button data-act="close">Schließen</button></div>`);
    $('saveio').value = G.exportSave();
  },
  expCopy: () => {
    const ta = $('saveio'), no = () => { ta.focus(); ta.select(); UI.toast('Code markiert, bitte selbst kopieren.'); };
    if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(() => UI.toast('Code kopiert.'), no); else no();
    UI.keepView = true;
  },
  import: () => UI.modal(`${mHead('📥', 'Spielstand einfügen')}<div class="small" style="margin-bottom:8px">Füge hier den vollständigen Code ein. Geladen wird erst nach deiner Bestätigung.</div>
    <textarea id="saveio" placeholder="Spielstand-Code" aria-label="Spielstand-Code"></textarea><div id="imperr"></div>
    <div class="btns"><button class="pri" data-act="impCheck">Prüfen</button><button data-act="close">Abbrechen</button></div>`),
  impCheck: () => {
    UI.keepView = true;
    const s = $('saveio').value.trim(), err = t => { $('imperr').innerHTML = `<div class="offnote">${t}</div>`; };
    if (!s) return err('Das Feld ist noch leer.');
    let a; const rep = G.repairs; G.repairs = [];
    try { a = G.importSave(s.replace(/\s+/g, '')); } catch (e) { return err('Das ist kein gültiger Code. Wurde er vollständig kopiert?'); } finally { G.repairs = rep; }
    ACT.impShow(a);
  },
  // Sicherung laden: gleiche Bestätigung wie beim Einfügen
  bakLoad: v => { const b = G.backups()[+v]; if (!b) return UI.toast('Keine Sicherung gefunden.'); let a; const rep = G.repairs; G.repairs = []; try { a = G.migrate(JSON.parse(b.s)); } catch (e) { return UI.toast('Die Sicherung ist nicht lesbar.'); } finally { G.repairs = rep; } ACT.impShow(a); },
  impShow: a => {
    UI.impAcc = a;
    UI.modal(`${mHead('📥', 'Diesen Spielstand laden?')}${a.chars.map(charLine).join('') || '<div class="small muted">Keine Helden enthalten.</div>'}
      <div class="srow"><span>Gold</span><b>${G.money(a.money)}</b></div><div class="srow"><span>Gespeichert</span><b>${new Date(a.lastSaved).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}</b></div>
      ${G.acc.chars.length ? `<div class="offnote">⚠️ Dein jetziger Spielstand wird dabei ersetzt (${G.acc.chars.map(c => `${G.esc(c.name)}, Stufe ${c.level}`).join(' · ')}). Er bleibt als automatische Sicherung unter Einstellungen → Allgemein erhalten.</div>` : ''}
      <div class="btns"><button class="pri" data-act="impOk">Laden</button>${G.acc.chars.length ? '<button data-act="export">Jetzigen Stand sichern</button>' : ''}<button data-act="close">Abbrechen</button></div>`);
  },
  impOk: () => { const a = UI.impAcc; if (!a) return; UI.impAcc = null; UI.close(); G.backupTick(true); UI.creating = false; UI.treeFor = null; G.acc = a; G.save(); G.boot2(); UI.toast('Spielstand geladen.'); },
  wipe: () => UI.modal(`${mHead('🗑️', 'Alles löschen?')}${G.acc.chars.map(charLine).join('')}
    <div class="offnote">Dazu Gold, Bank, Ruf, Erfolge und Prestige. Das lässt sich nicht rückgängig machen. Nur mit einem Spielstand-Code kommst du wieder zurück.</div>
    <div class="btns"><button class="danger" data-act="wipeOk">Endgültig löschen</button><button data-act="export">Erst Code erstellen</button><button data-act="close">Abbrechen</button></div>`),
  wipeOk: () => { localStorage.removeItem(G.SAVE_KEY); localStorage.removeItem(G.SAVE_KEY + '_sicherung'); G.acc = G.newAccount(); G.C = null; G.S = null; UI.close(); UI.creating = true; G.save(); }
};
UI.ACT = ACT;
