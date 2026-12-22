// Fenster Taschen: Inventar, Lager und Bank, Verbessern eines Teils
// ---------- Taschen ----------
// Suche in Taschen & Bank: Name, Platz, Typ und Qualität
const QNAME = ['grau plunder', 'weiß gewöhnlich', 'grün', 'blau rar', 'episch lila', 'legendär orange'];
const qKey = it => G.esc([it.n, G.SLOT_N[it.slot] || '', it.t && G.WEAP[it.t] ? G.WEAP[it.t].tn : it.t && G.ARMOR_N[it.t] ? G.ARMOR_N[it.t] : '', QNAME[it.q] || '', it.k === 'bag' ? 'tasche' : '', it.set ? 'set' : ''].join(' ').toLowerCase());
const matchQ = (it, q) => !q || q.toLowerCase().split(/\s+/).filter(Boolean).every(w => qKey(it).includes(G.esc(w)));
const searchBox = (k, ph) => `<div class="search"><input type="search" data-q="${k}" value="${G.esc(UI[k] || '')}" placeholder="🔍 ${ph}"></div>`;
// Materialien nach Art gruppiert, innerhalb der Gruppe nach Stufe
const MAT_ORDER = ['Rohstoff', 'Essenz', 'Selten', 'Edelstein'];
const MAT_ICON = { Rohstoff: '⛏️', Essenz: '✨', Edelstein: '💎', Proviant: '🍲', Fläschchen: '⚗️', Selten: '🔥' };
// Eine durchgehende Liste in zwei Spalten; die Art steht als Symbol davor (statt eigener Überschriften)
function matGroups(keys) {
  const cat = k => { const m = G.MATS[k] || { n: k }; return m.cat || (/fleisch|wildbret/i.test(m.n) ? 'Fleisch' : 'Sonstiges'); };
  const pos = c => MAT_ORDER.indexOf(c) + 1 || 50 + (Object.keys(MAT_ICON).indexOf(c) + 1 || 49);
  const l = keys.slice().sort((a, b) => pos(cat(a)) - pos(cat(b)) || cat(a).localeCompare(cat(b)) || ((G.MATS[a] || {}).t || 0) - ((G.MATS[b] || {}).t || 0));
  return `<div class="mats">${l.map(k => `<div class="tap" data-act="matInfo" data-v="${k}" title="${cat(k)}: antippen für Herkunft und Verwendung"><span><i>${MAT_ICON[cat(k)] || '📦'}</i>${G.esc((G.MATS[k] || { n: k }).n)}</span><b>${G.fmt(G.acc.mats[k])}</b></div>`).join('')}</div>`;
}
// Listenzeile eines Gegenstands (Taschen & Bank): Symbol mit Stufe, Name, Preis, Art, Kurzzeichen, Werte
function itemRow(ch, it, act, wgt, o = {}) {
  const box = o.sel ? `<span class="selbox">${o.sel.has(it.id) ? '☑' : '☐'}</span>` : '';
  return `<div class="eqrow2 irow${o.sel && o.sel.has(it.id) ? ' selc' : ''}${o.nouse ? ' nouse' : ''}" data-n="${qKey(it)}" data-act="${act}" data-v="${it.id}">${box}${itemTile(it)}<span class="eqtx itx"><span class="itl"><span class="itn q${it.q}">${G.esc(it.n)}</span>${upTag(o.up)}</span><span class="itl"><span class="itk">${o.nouse ? '<span class="bad">✕ Nicht tragbar</span> · ' : it.req > ch.level ? `<span class="bad">Ab Stufe ${it.req}</span> · ` : ''}${itemKind(it)}</span>${itemMarks(it)}<span class="small nw">${G.money(it.sell)}</span></span>${upParts(o.up)}</span></div>`;
}
// Offene Questbelohnung
const rewardTodo = ch => ((ch.qrew || []).length ? todo(`🎁 Belohnung für <b>${G.esc(ch.qrew[0].b)}</b>`, '<button class="pri" data-act="rewOpen">Wählen</button>') : '');
// Schatztruhen: je Art eine Zeile
function chestPanel(ch) {
  const A = G.acc.chests; if (!A.length) return '';
  A.forEach(c => { if (!c.z) c.z = G.zoneForLevel(ch, c.L); });
  const cnt = t => A.filter(c => c.t === t).length, has = Object.keys(G.CHESTS).filter(cnt).reverse();
  const zs = [...new Set(A.map(c => c.z))];
  if (zs.length < 2) return `<div class="panel teach chests">${has.map(t => { const c = G.CHESTS[t]; return `<button data-act="chestOpen" data-v="${t}" title="${c.n} öffnen">${c.i} <b class="q${c.q}">${cnt(t)}×</b> <span class="small">${c.n.replace('truhe', '')}</span></button>`; }).join('')}<button class="pri" data-act="${A.length > 1 ? 'chestAll' : 'chestOpen'}" data-v="${A.length > 1 ? '' : has[0]}">${A.length > 1 ? 'Alle öffnen' : 'Öffnen'}</button></div>`;
  // Mehrere Herkunftsorte: je Ort eine Zeile, Orte mit fehlenden Sammelstücken zuerst
  const miss = z => G.curiosAt(z).filter(c => !G.curioHas(c.id)).length;
  zs.sort((a, b) => (miss(b) > 0) - (miss(a) > 0) || A.filter(c => c.z === b).length - A.filter(c => c.z === a).length);
  const rows = zs.map(z => {
    const L = A.filter(c => c.z === z), best = Object.keys(G.CHESTS).filter(t => L.some(c => c.t === t)).pop(), m = miss(z);
    const kinds = Object.keys(G.CHESTS).reverse().filter(t => L.some(c => c.t === t)).map(t => `${L.filter(c => c.t === t).length}× ${G.CHESTS[t].n.replace('truhe', '')}`).join(' · ');
    return line(G.CHESTS[best].i, `<b>${G.esc(G.chestPlace(z))}</b><br><span class="small muted">${kinds}</span>${m ? `<br><span class="small gold">🏺 ${m} ${m === 1 ? 'Sammelstück fehlt' : 'Sammelstücke fehlen'}</span>` : ''}`, `<button class="sm" data-act="chestOpen" data-v="z:${z}">Öffnen</button>`);
  }).join('');
  return `<div class="panel teach">${h3('Truhen', `${A.length} aus ${zs.length} Orten`)}${rows}<div class="btns"><button class="pri" data-act="chestAll">Alle öffnen</button></div></div>`;
}
// Ein Satz des Händlers, wechselt mit der Stufe des Helden
const TR_SAY = ['„Sieh dich um. Was du nicht brauchst, braucht der Nächste.“', '„Frisch vom Karren, und keine Frage, woher.“', '„Für dich habe ich etwas zurückgelegt.“', '„Die Straßen sind gefährlich. Gute Ausrüstung ist billiger als ein Begräbnis.“'];
const WORK_SAY = ['„Bring mir Erz und Geduld, den Rest macht der Hammer.“', '„Sag mir, was dir fehlt. Der Amboss ist heiß.“', '„Ein gutes Stück trägt den Namen dessen, der es führt.“'];
const sayBy = (l, ch) => `<div class="small lore mb8">${l[ch.level % l.length]}</div>`;
function traderPanel(ch) {
  if (ch.level < G.TR_LVL) return `<div class="panel">${h3('Ware', `🔒 ab Stufe ${G.TR_LVL}`)}<div class="small muted">Ab Stufe ${G.TR_LVL} bietet der Händler Ausrüstung, Edelsteine und Rohstoffe an, die zu deinem Helden passen.</div></div>`;
  const t = G.trader(ch);
  t.T.seen = 1;
  const wgt = G.weights(ch), full = ch.inv.length >= G.capacity(ch), roll = G.traderRollCost(ch);
  return `<div class="panel">${h3('Ware', `neu in ${G.dur(t.left)}`)}${sayBy(TR_SAY, ch)}${t.off.map((o, i) => {
    const r = no => (o.sold ? `<span class="good">✓ ${o.s === 'angelegt' ? 'angelegt' : 'gekauft'}</span>` : priceBtn('trBuy', i, o.price, !no));
    if (o.k === 'item') return shopItem(ch, o.it, wgt, r(full), o.sold);
    if (o.k === 'chest') { const c = G.CHESTS[o.id]; return line(c.i, `<b class="q${c.q}">${c.n}</b><br><span class="small muted">In den Taschen öffnen</span>`, r(G.acc.chests.length >= G.CHEST_MAX), o.sold ? 'dim' : ''); }
    const id = o.id, m = G.MATS[id], have = G.fmt(G.acc.mats[id] || 0);
    const d = id.startsWith('gem_') ? Object.entries(G.gemSt(id)).map(([s, n]) => `+${n} ${G.STAT_N[s]}`).join('') + ' für einen Sockel'
      : `Für die Werkstatt · Vorrat ${have}`;
    return line(MAT_ICON[m.cat] || '✨', `<b>${o.n > 1 ? o.n + '× ' : ''}${G.esc(m.n)}</b><br><span class="small muted">${d}</span>`, r(), o.sold ? 'dim' : '');
  }).join('')}${line('🔄', '<b>Andere Waren</b><br><span class="small muted">Kostet jedes Mal doppelt so viel</span>', priceBtn('trRoll', '', roll, true))}</div>`;
}
// Kaufknopf: der Preis steht auf dem Knopf
const priceBtn = (act, v, price, ok, pri) => `<button class="sm price${pri ? ' pri' : ''}" data-act="${act}" data-v="${v}" title="Kaufen" ${ok && G.acc.money >= price ? '' : 'disabled'}>${G.money(price)}</button>`;
// Ausrüstung beim Händler: antippen öffnet den Vergleich mit dem Angelegten
const shopItem = (ch, it, wgt, right, sold) => {
  const bag = it.k === 'bag', up = sold || bag ? null : G.upgradeSlot(ch, it), no = !bag && !G.canUseType(ch, it);
  return `<div class="shoprow tap${sold ? ' dim' : ''}" ${sold ? '' : `data-act="shopItem" data-v="${it.id}"`}>${itemTile(it)}<span class="eqtx itx"><span class="itl"><span class="itn q${it.q}">${G.esc(it.n)}</span></span>
    <span class="itl"><span class="itk">${no ? '<span class="bad">✕ Nicht tragbar</span> · ' : it.req > ch.level ? `<span class="bad">Ab Stufe ${it.req}</span> · ` : ''}${itemKind(it)}</span></span>${up ? `<span class="itl shopup">${upTag(up)}</span>${upParts(up)}` : bag ? '' : itemStatLine(it, wgt)}</span><span class="eqlv">${right}</span></div>`;
};
const saveBar = (money, price) => (money < price ? `<div class="small muted mt4">Noch ${G.money(price - money)} sparen</div><div class="fill"><div style="width:${pct(money, price)}%"></div></div>` : '');
// Überflüssige Ausrüstung: bis Grün, nicht geschützt, und entweder nicht tragbar oder keine Verbesserung
const surplus = (ch, ups) => ch.inv.filter(it => it.k !== 'junk' && it.k !== 'bag' && it.q >= 1 && it.q <= 2 && !it.lock && !it.heir && !it.set && !G.inGearSet(ch, it.id) && (!G.canUseType(ch, it) || (it.req <= ch.level && !ups[it.id])));
// Reihenfolge nach Art: Waffen, Rüstung von Kopf bis Fuß, Schmuck, Taschen, Plunder
const KIND_ORDER = ['2h', '1h', 'main', 'off', 'ranged', 'head', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet', 'neck', 'ring', 'trinket'];
const kindPos = it => (it.k === 'junk' ? 99 : it.k === 'bag' ? 98 : KIND_ORDER.indexOf(it.slot) + 1 || 97);
const byKind = (a, b) => kindPos(a) - kindPos(b) || itemKind(a).localeCompare(itemKind(b), 'de') || b.q - a.q || (b.ilvl || 0) - (a.ilvl || 0);
function viewBags(ch) {
  const cap = G.capacity(ch), set = G.acc.settings;
  // Ohne sichtbares Suchfeld darf keine alte Suche weiterwirken
  if (!ch.inv.length) UI.bagQ = '';
  if (!G.acc.bank.length) { UI.bankQ = ''; UI.bankF = 'all'; }
  const ups = {}; ch.inv.forEach(it => { const u = it.k !== 'junk' && it.k !== 'bag' && G.upgradeSlot(ch, it); ups[it.id] = u || null; });
  const wgt = G.weights(ch);
  const filt = { all: () => true, gear: it => it.k !== 'junk' && it.k !== 'bag', up: it => ups[it.id], junk: it => it.k === 'junk' || it.q === 0 }[UI.bagF];
  const sortF = { kind: byKind, q: (a, b) => b.q - a.q || b.ilvl - a.ilvl, lvl: (a, b) => (b.ilvl || 0) - (a.ilvl || 0) || b.q - a.q, val: (a, b) => b.sell - a.sell }[UI.bagS];
  const junk = ch.inv.filter(x => x.k === 'junk' || x.q === 0);
  const nUp = ch.inv.filter(it => ups[it.id]).length;
  const nouse = it => it.k !== 'junk' && it.k !== 'bag' && !G.canUseType(ch, it);
  const qm = it => matchQ(it, UI.bagQ);
  const sorted = ch.inv.filter(filt).filter(qm).sort(sortF);
  const sel = UI.sel;
  const act = sel ? 'selItem' : 'item';
  let items;
  // Raster für Taschen und Bank; freie Plätze nur angedeutet, die genaue Zahl steht in der Überschrift
  const grid = (l, o) => `<div class="bgrid">${l.map(it => `<div class="cell q${it.q}b ${o.sel && o.sel.has(it.id) ? 'selc' : ''}${nouse(it) ? ' nouse' : ''}" data-n="${qKey(it)}" data-act="${o.act}" data-v="${it.id}" title="${G.esc(it.n)}${nouse(it) ? ' (nicht nutzbar)' : ''}">${G.itemIcon(it)}${o.up(it) ? '<i class="iu">▲</i>' : ''}${it.lock ? '<i class="im">🔒</i>' : it.set ? '<i class="im">◆</i>' : ''}${itemLv(it)}</div>`).join('')}${Array.from({ length: Math.max(0, Math.min(o.free, 21 - l.length)) }).map(() => '<div class="cell empty"></div>').join('')}</div>`;
  if (set.bagView === 1) {
    items = grid(sorted, { sel, act, up: it => ups[it.id], free: cap - ch.inv.length });
  } else {
    items = sorted.map(it => itemRow(ch, it, act, wgt, { sel, up: ups[it.id], nouse: nouse(it) })).join('');
  }
  if (!sorted.length) items = `<div class="small muted">${ch.inv.length ? 'Nichts passt zum Filter.' : 'Deine Taschen sind leer. Beute von besiegten Gegnern landet hier.'}</div>`;
  const selVal = sel ? ch.inv.filter(x => sel.has(x.id)).reduce((s, x) => s + x.sell, 0) : 0;
  UI.bankF = UI.bankF || 'all';
  const bankF = { all: () => true, weapon: it => it.k === 'weapon', armor: it => it.k === 'armor', jewel: it => it.k === 'jewel', blue: it => it.q >= 3 }[UI.bankF || 'all'];
  const bankUp = it => (it.k !== 'junk' && it.k !== 'bag' && G.upgradeSlot(ch, it)) || null;
  const bankL = G.acc.bank.filter(bankF).filter(it => matchQ(it, UI.bankQ)).sort(sortF);
  const bank = (!bankL.length ? '' : set.bagView === 1 ? grid(bankL, { act: 'bankItem', up: bankUp, free: G.acc.bankSlots - G.acc.bank.length }) : bankL.map(it => itemRow(ch, it, 'bankItem', wgt, { up: bankUp(it), nouse: nouse(it) })).join('')) || `<div class="small muted">${G.acc.bank.length ? 'Nichts passt zum Filter.' : 'Die Bank ist leer. Tippe im Inventar einen Gegenstand an und wähle „Verbessern“, um ihn einzulagern.'}</div>`;
  const bankCost = G.bankUpCost();
  const mats = Object.keys(G.acc.mats).filter(k => G.acc.mats[k] > 0);
  const chip = (k, v, n) => `<button class="${UI[k] === v ? 'on' : ''}" data-act="bagUi" data-v="${k}|${v}">${n}</button>`;
  // Suche mit Knopf für Sortierung und Darstellung, darunter der Filter in gleich breiten Feldern
  const find = k => `<div class="bagfind">${searchBox(k, 'Suchen …')}<button data-act="bagOpts">⇅ Ansicht</button></div>`;
  const filter = (k, l) => `<div class="bagflt" style="grid-template-columns:repeat(${l.length},minmax(0,1fr))">${l.map(([v, n]) => chip(k, v, n)).join('')}</div>`;
  const rows = h => `<div class="list${set.bagView === 1 ? '' : ' rows'}">${h}</div>`;
  const used = ch.inv.length, full = used >= cap, junkVal = junk.reduce((s, x) => s + x.sell, 0);
  if (UI.sub.bags === 'shop') UI.sub.bags = 'inv';
  const head = subTabs('bags', [['inv', '🎒 Inventar' + (full ? '<span class="dot"></span>' : '')], ['store', '🏦 Lager']]);
  if (UI.sub.bags === 'store') {
    const matP = ['Material', `<div class="panel">${h3('Materialien', `${mats.length} ${mats.length === 1 ? 'Sorte' : 'Sorten'}`)}
        ${mats.length ? matGroups(mats) : '<div class="small muted">Noch keine Materialien. Rohstoffe fallen von Gegnern, Essenz entsteht beim Zerlegen.</div>'}</div>`];
    return head + secs('store', [matP, ['Bank', `<div class="panel">${h3('Bank', `${G.acc.bank.length} von ${G.acc.bankSlots} Plätzen`)}${fillBar(G.acc.bank.length, G.acc.bankSlots)}
        ${G.acc.bank.length ? find('bankQ') + filter('bankF', [['all', 'Alle'], ['weapon', 'Waffen'], ['armor', 'Rüstung'], ['jewel', 'Schmuck'], ['blue', 'Ab Blau']]) : '<div style="height:8px"></div>'}
        ${rows(bank)}
        ${bankCost !== undefined ? setRow('➕', 'Bank erweitern', '10 weitere Plätze', `<button class="sm" data-act="bankUp" ${money < bankCost ? 'disabled' : ''}>${G.money(bankCost)}</button>`) : ''}</div>`]], { q: 'bankQ', scroll: 1 }) + `${help([['Materialien', 'Ein Lager für alle deine Helden. Tippe ein Material an, um zu sehen, woher es kommt und wofür du es brauchst.'], ['Zeichen', '⛏️ Rohstoffe · ✨ Essenz · 💎 Edelstein · 🍲 Proviant · ⚗️ Fläschchen · 🔥 Glutkern'], ['Bank', 'Alle deine Helden teilen sich die Bank. Einlagern: Gegenstand antippen, dann „Verbessern“.']])}`;
  }
  // Kopf: Füllstand, Gesamtwert, Hinweis bei fast vollen Taschen
  // Leiste am unteren Rand: bleibt beim Scrollen stehen
  const dis = sel && sel.size ? '' : 'disabled';
  // Überflüssiges mit einem Tipp los: zerlegen oder verkaufen, wie in den Einstellungen gewählt
  const sur = surplus(ch, ups), salv = set.autoDE ? sur.filter(G.canSalvage) : [], surN = (salv.length ? salv : sur).length;
  const surB = !surN ? '' : `<button class="wide mt6" data-act="${salv.length ? 'salvAll' : 'sellSur'}">${salv.length ? '♻️' : '🧥'} ${surN} ${surN === 1 ? 'überflüssiges Teil' : 'überflüssige Teile'} ${salv.length ? 'zerlegen' : `verkaufen <span class="small nw">${G.money(sur.reduce((s, x) => s + x.sell, 0))}</span>`}</button>`;
  const tools = !used ? '' : sel
    ? `<div class="bagbar"><div class="unit"><span class="small">${sel.size ? `<b>${sel.size}</b> ausgewählt · ${G.money(selVal)}` : 'Tippe Gegenstände an'}</span><button class="sm" data-act="selAll">Alle auswählen</button></div><div class="bb"><button class="pri" data-act="selSell" ${dis}>Verkaufen</button><button data-act="selDe" ${dis}>Zerlegen</button><button data-act="selLock" ${dis}>Schützen</button><button data-act="selEnd">Fertig</button></div></div>`
    : `<div class="bagbar"><div class="bb">${junk.length ? `<button class="pri" data-act="sellJunk">Plunder verkaufen <span class="small nw">${G.money(junkVal)}</span></button>` : ''}<button data-act="selStart">Mehrere auswählen</button></div>${surB}</div>`;
  return head + `${rewardTodo(ch)}${chestPanel(ch)}` + secs('inv', [['Inventar', `<div class="panel">${h3('Inventar', `${used} von ${cap} Plätzen`)}${fillBar(used, cap)}
      ${full ? '<div class="offnote">Taschen voll. Neue Beute wird sofort verkauft. Verkaufe Plunder oder kaufe größere Taschen beim Händler.</div>' : ''}
      ${used ? find('bagQ') + filter('bagF', [['all', 'Alle'], ['gear', 'Ausrüstung'], ['up', `▲ Besser${nUp ? ' ' + nUp : ''}`], ['junk', `Plunder${junk.length ? ' ' + junk.length : ''}`]]) : '<div style="height:8px"></div>'}
      ${rows(items)}${tools}</div>`]], { q: 'bagQ', scroll: 1 }) + `${help([['Zeichen', 'Zahl = Itemlevel · ▲ besser · ◆ Set · ✧ Erbstück · ✦ verzaubert · ● ○ Sockel · ⚡ Effekt · ✕ nicht nutzbar · 🔒 geschützt'], ['Qualität', 'Anfangs findest du meist <span class="q0">Graues</span> und <span class="q1">Weißes</span>, gelegentlich <span class="q2">Grünes</span>. Je stärker die Gegner, desto öfter Grünes und <span class="q3">Blaues</span>. Dungeon-Bosse geben Grünes oder Blaues, ihre Endbosse immer Blaues. <span class="q4">Episches</span> fällt vor allem in Raids und heroischen Dungeons, in der Welt erst ab Stufe 50 und nur sehr selten.'], ['Was heißt besser?', `<b>⚔️ Angriff</b> ist dein geschätzter Schaden: Waffe, Angriffskraft oder Zaubermacht, kritische Treffer, Trefferchance, Tempo. <b>🛡️ Verteidigung</b> ist, wie viel Schaden du aushältst: Gesundheit, Rüstung, Ausweichen, Lebensentzug und Heilung. Aufwertung, Verzauberung, Edelsteine, Set-Boni, Effekte und deine Talente zählen überall mit.<br><b>Gesamt</b> entscheidet, ob ein Teil besser ist: Angriff zählt voll, Verteidigung bei dir zu ${Math.round(G.DEF_W[G.defRole(ch, G.getForm(ch))] * 100)} % (DPS 20 %, Heiler 25 %, Tanks 45 %).`], ['Schutz', 'Geschütztes wird nie verkauft oder zerlegt. Einschalten unter „Verbessern“. Eine Wiedergeburt übersteht nur, was in der Bank liegt.'], ['Schatztruhen', 'Jede Truhe stammt aus einem Gebiet oder Dungeon und bringt Rohstoffe, Ausrüstung und Sammelstücke von dort. Holz: Gold, Rohstoffe, oft ein Teil. Silber: mehr Gold und immer ein Teil, oft blau. Gold: viel Gold, ein Edelstein und ein blaues Teil, ab Stufe 40 manchmal episch. Die Beute passt zu dem Helden, der öffnet.']])}`;
}

// ---------- Item-Hilfen: Sockel & Aufwertung ----------
const findIt = (ch, id) => ch.inv.find(x => x.id === id) || G.SLOTS.map(s => ch.eq[s]).find(x => x && x.id === id);
// Zeilen im Fenster „Verbessern“: Symbol, Name, Erklärung oder Kosten, rechts der Knopf
function itemEdits(ch, it) {
  const L = [], inv = ch.inv.includes(it), row = (i, t, d, act, btn, ok = true, v = it.id) => L.push(line(i, `<b>${t}</b><br><span class="small muted">${d}</span>`, `<button class="sm" data-act="${act}" data-v="${v}" ${ok ? '' : 'disabled'}>${btn}</button>`));
  L.push('<div class="kvh">Verbessern</div>'); const n0 = L.length;
  if (G.canUpgrade(it, ch) && it.q >= 2) {
    const c = G.upgradeCost(ch, it);
    row('⚒️', `${c.master ? 'Meisteraufwertung' : 'Aufwerten'} auf +${c.next}`, `${G.costTxt(c)} · +${c.pct} % Werte${c.noMat ? ` · mit ${G.costTxt(c.noMat)} günstiger` : ''}`, 'upItem', 'Aufwerten', G.canPay(c));
  } else if (it.q >= 2 && (it.up || 0) >= G.UPGRADE_MAX && ch.level < G.MAX_LEVEL && !it.heir) row('⚒️', 'Meisteraufwertung', `Ab Stufe ${G.MAX_LEVEL} bis +${G.UPGRADE_MASTER}, mit Gold, Rohstoffen und Essenz`, 'upItem', 'Gesperrt', false);
  if (it.sock) row('💎', 'Sockel', `${it.sock.filter(Boolean).length} von ${it.sock.length} belegt`, 'sockOpen', 'Ansehen');
  if (G.drillOk(it)) { const dc = G.drillCost(it); row('🔩', 'Sockel bohren', G.costTxt(dc), 'drill', 'Bohren', G.canPay(dc)); }
  if (G.kitOk(it)) row('🧵', 'Rüstungsbesatz', it.kit ? G.esc(it.kit.n) : 'Noch keiner', 'kitOpen', 'Auswählen');
  if (it.k !== 'junk' && it.k !== 'bag' && G.enchOptions(ch, it).length) row('✨', 'Verzaubern', it.ench ? G.esc(it.ench.n.replace(/^Verzaubert: /, '')) : 'Noch nicht verzaubert', 'enOpen', 'Auswählen');
  if (L.length === n0) L.push('<div class="small muted">Für dieses Teil gibt es nichts zu verbessern.</div>');
  L.push('<div class="kvh">Verwalten</div>');
  if (inv && G.canSalvage(it)) { const r = G.salvageRange(it); row('✨', 'Zerlegen', `Wird zu ${r[0] === r[1] ? r[0] : r[0] + '–' + r[1]} Essenz für die Werkstatt`, 'de', 'Zerlegen'); }
  if (inv) row('🏦', 'Bank', 'Für alle Helden nutzbar', 'toBank', 'Einlagern');
  row(it.lock ? '🔒' : '🔓', 'Schutz', it.lock ? 'Wird nie verkauft oder zerlegt' : 'Nie verkaufen oder zerlegen', 'lock', it.lock ? 'Aufheben' : 'Schützen');
  return L.join('');
}
