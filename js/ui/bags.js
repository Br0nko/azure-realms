// Fenster Taschen: Inventar, Bank, Händler, Sockel und Aufwertung
// ---------- Taschen ----------
// Suche in Taschen & Bank: Name, Platz, Typ und Qualität
const QNAME = ['grau plunder', 'weiß gewöhnlich', 'grün', 'blau rar', 'episch lila', 'legendär orange'];
const qKey = it => G.esc([it.n, G.SLOT_N[it.slot] || '', it.t && G.WEAP[it.t] ? G.WEAP[it.t].tn : it.t && G.ARMOR_N[it.t] ? G.ARMOR_N[it.t] : '', QNAME[it.q] || '', it.k === 'bag' ? 'tasche' : '', it.set ? 'set' : ''].join(' ').toLowerCase());
const matchQ = (it, q) => !q || q.toLowerCase().split(/\s+/).filter(Boolean).every(w => qKey(it).includes(G.esc(w)));
const searchBox = (k, ph) => `<div class="search"><input type="search" data-q="${k}" value="${G.esc(UI[k] || '')}" placeholder="🔍 ${ph}"></div>`;
// Materialien nach Art gruppiert, innerhalb der Gruppe nach Stufe
const MAT_ORDER = ['Erz', 'Kraut', 'Stoff', 'Fleisch', 'Fisch', 'Edelstein', 'Verzauberung'];
const MAT_ICON = { Erz: '⛏️', Kraut: '🌿', Stoff: '🧵', Fleisch: '🥩', Fisch: '🐟', Edelstein: '💎', Verzauberung: '✨', Trank: '🧪', Elixier: '⚗️', Essen: '🍲', Wetzstein: '🪨', Selten: '🌟' };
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
  return `<div class="eqrow2 irow${o.sel && o.sel.has(it.id) ? ' selc' : ''}${o.nouse ? ' nouse' : ''}" data-n="${qKey(it)}" data-act="${act}" data-v="${it.id}">${box}${itemTile(it)}<span class="eqtx itx"><span class="itl"><span class="itn q${it.q}">${G.esc(it.n)}</span>${upTag(o.up)}</span><span class="itl"><span class="itk">${o.nouse ? '<span class="bad">✕ Nicht tragbar</span> · ' : it.req > ch.level ? `<span class="bad">Ab Stufe ${it.req}</span> · ` : ''}${itemKind(it)}</span>${itemMarks(it)}<span class="small nw">${G.money(it.sell)}</span></span></span></div>`;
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
// Rohstoff-Tausch: Überschuss einer Art gegen eine andere Art derselben Stufe
function swapPanel() {
  const R = ['I', 'II', 'III', 'IV', 'V'], has = [];
  for (const p of G.RAW) for (let t = 1; t <= 5; t++) if ((G.acc.mats[p + t] || 0) >= G.SWAP[0]) has.push(p + t);
  has.sort((a, b) => G.acc.mats[b] - G.acc.mats[a]);
  if (!has.length) return `<div class="panel">${h3('Rohstoff-Tausch', `${G.SWAP[0]} gegen ${G.SWAP[1]}`)}<div class="small muted">Du hast von keinem Rohstoff ${G.SWAP[0]} Stück übrig.</div></div>`;
  const s = UI.swap = UI.swap && has.includes(UI.swap.from) ? UI.swap : { from: has[0], to: '' }, t = s.from.slice(-1), kind = s.from.slice(0, -1);
  const tos = G.RAW.filter(p => p !== kind).map(p => p + t); if (!tos.includes(s.to)) s.to = tos.sort((a, b) => (G.acc.mats[a] || 0) - (G.acc.mats[b] || 0))[0];
  const nm = id => `${G.esc(G.MATS[id].n)} (${G.fmt(G.acc.mats[id] || 0)})`, n = Math.floor(G.acc.mats[s.from] / G.SWAP[0]), half = Math.max(1, Math.floor(n / 2));
  return `<div class="panel">${h3('Rohstoff-Tausch', `${G.SWAP[0]} gegen ${G.SWAP[1]}, gleiche Stufe`)}
    <div class="swaprow"><label class="small muted">Geben<select data-act-change="swapFrom" aria-label="Rohstoff geben">${has.map(id => `<option value="${id}" ${id === s.from ? 'selected' : ''}>${nm(id)}</option>`).join('')}</select></label>
    <label class="small muted">Bekommen<select data-act-change="swapTo" aria-label="Rohstoff bekommen">${tos.map(id => `<option value="${id}" ${id === s.to ? 'selected' : ''}>${nm(id)}</option>`).join('')}</select></label></div>
    <div class="btns"><button class="sm" data-act="swapDo" data-v="1">${G.SWAP[0]} → ${G.SWAP[1]}</button>${half > 1 ? `<button class="sm pri" data-act="swapDo" data-v="half">${G.fmt(half * G.SWAP[0])} → ${G.fmt(half * G.SWAP[1])}</button>` : ''}</div>
    <div class="small muted">Stufe ${R[t - 1]}. Hilft bei Saga-Abgaben und Rezepten, wenn eine Art fehlt.</div></div>`;
}
// Fahrender Händler
function traderPanel(ch) {
  if (ch.level < G.TR_LVL) return `<div class="panel">${h3('Fahrender Händler', `ab Stufe ${G.TR_LVL}`)}<div class="small muted">Bringt später alle paar Stunden Edelsteine, seltene Rohstoffe und ein blaues Teil mit.</div></div>`;
  const t = G.trader(ch), now = Date.now();
  if (!t.here) return `<div class="panel">${h3('Fahrender Händler')}<div class="small muted">Unterwegs. Er kommt in ${G.dur((t.next - now) / 1000)} mit neuen Waren zurück.</div></div>`;
  G.acc.trader.seen = 1;
  const wgt = G.weights(ch), full = ch.inv.length >= G.capacity(ch), roll = G.traderRollCost(ch);
  return `<div class="panel">${h3('Fahrender Händler', `noch ${G.dur((t.until - now) / 1000)} hier`)}${t.off.map((o, i) => {
    const r = no => (o.sold ? `<span class="good">✓ ${o.s === 'angelegt' ? 'angelegt' : 'gekauft'}</span>` : priceBtn('trBuy', i, o.price, !no));
    if (o.k === 'item') return shopItem(ch, o.it, wgt, r(full), o.sold);
    if (o.k === 'chest') { const c = G.CHESTS[o.id]; return line(c.i, `<b class="q${c.q}">${c.n}</b><br><span class="small muted">In den Taschen öffnen</span>`, r(G.acc.chests.length >= G.CHEST_MAX), o.sold ? 'dim' : ''); }
    const id = o.id, m = G.MATS[id], have = G.fmt(G.acc.mats[id] || 0), pot = /^(hp|mp)(\d)$/.exec(id);
    const d = id.startsWith('gem_') ? Object.entries(G.gemSt(id)).map(([s, n]) => `+${n} ${G.STAT_N[s]}`).join('') + ' für einen Sockel'
      : `${pot ? `+${G.fmt(G.potVal(pot[1], +pot[2]))} ${pot[1] === 'hp' ? 'Gesundheit' : 'Mana'}` : id.startsWith('ore') ? 'Zum Aufwerten' : 'Für deine Berufe'} · Vorrat ${have}`;
    return line(pot ? '🧪' : MAT_ICON[m.cat] || '✨', `<b>${o.n > 1 ? o.n + '× ' : ''}${G.esc(m.n)}</b><br><span class="small muted">${d}</span>`, r(), o.sold ? 'dim' : '');
  }).join('')}${line('🔄', '<b>Andere Waren</b><br><span class="small muted">Kostet jedes Mal doppelt so viel</span>', priceBtn('trRoll', '', roll, true))}</div>`;
}
// Kaufknopf: der Preis steht auf dem Knopf
const priceBtn = (act, v, price, ok, pri) => `<button class="sm price${pri ? ' pri' : ''}" data-act="${act}" data-v="${v}" title="Kaufen" ${ok && G.acc.money >= price ? '' : 'disabled'}>${G.money(price)}</button>`;
// Ausrüstung beim Händler: antippen öffnet den Vergleich mit dem Angelegten
const shopItem = (ch, it, wgt, right, sold) => {
  const bag = it.k === 'bag', up = sold || bag ? null : G.upgradeSlot(ch, it), no = !bag && !G.canUseType(ch, it);
  return `<div class="shoprow tap${sold ? ' dim' : ''}" ${sold ? '' : `data-act="shopItem" data-v="${it.id}"`}>${itemTile(it)}<span class="eqtx itx"><span class="itl"><span class="itn q${it.q}">${G.esc(it.n)}</span></span>
    <span class="itl"><span class="itk">${no ? '<span class="bad">✕ Nicht tragbar</span> · ' : it.req > ch.level ? `<span class="bad">Ab Stufe ${it.req}</span> · ` : ''}${itemKind(it)}</span></span>${up ? `<span class="itl shopup">${upTag(up)}</span>` : bag ? '' : itemStatLine(it, wgt)}</span><span class="eqlv">${right}</span></div>`;
};
const saveBar = (money, price) => (money < price ? `<div class="small muted" style="margin-top:3px">Noch ${G.money(price - money)} sparen</div><div class="fill"><div style="width:${pct(money, price)}%"></div></div>` : '');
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
  if (!sorted.length) items = `<div class="small muted">${ch.inv.length ? 'Nichts passt zum Filter.' : 'Deine Taschen sind leer.'}</div>`;
  const selVal = sel ? ch.inv.filter(x => sel.has(x.id)).reduce((s, x) => s + x.sell, 0) : 0;
  // Händler: Taschenplätze als Kästchen, Kaufwirkung in Plätzen, Reittiere mit Sparfortschritt
  const money = G.acc.money, ptBags = ((G.acc.ptree.bags || 0) + (G.acc.ptree.bags2 || 0)) * 4;
  const bags = `<div class="bagslots"><div class="bslot base"><b>16</b><span>Rucksack</span></div>${ch.bags.map(b => b ? `<div class="bslot"><b>${b.slots}</b><span>${G.esc(b.n)}</span></div>` : '<div class="bslot empty"><b>+</b><span>frei</span></div>').join('')}${ptBags ? `<div class="bslot pt"><b>${ptBags}</b><span>Ahnenbaum</span></div>` : ''}</div>`;
  const freeSlot = ch.bags.includes(null), minBag = freeSlot ? 0 : Math.min(...ch.bags.map(b => b.slots));
  const minName = freeSlot ? '' : ch.bags.find(b => b.slots === minBag).n;
  // Nur die größte bezahlbare Tasche und die nächste als Ziel
  const bigger = G.BAG_SHOP.map((b, i) => i).filter(i => G.BAG_SHOP[i].slots > minBag), affordable = bigger.filter(i => money >= G.BAG_SHOP[i].price);
  const bestBuy = affordable.length ? affordable[affordable.length - 1] : -1, goalBag = bigger.find(i => i > bestBuy);
  const shop = [bestBuy, goalBag].filter(i => i >= 0).map(i => {
    const b = G.BAG_SHOP[i];
    return line('👜', `<b>${b.n}</b> <span class="small muted">${b.slots} Plätze</span><br><span class="small muted">${freeSlot ? 'Für einen freien Taschenplatz' : `+${b.slots - minBag} Plätze · ersetzt ${G.esc(minName)}`}</span>${saveBar(money, b.price)}`, priceBtn('buyBag', i, b.price, true, i === bestBuy));
  }).join('') || '<div class="small muted">Größere Taschen gibt es hier nicht.</div>';
  // Reittier: das nächste, das noch fehlt
  const mi = (ch.mount || 0) + 1, mt = G.MOUNTS[mi], cur = G.MOUNTS[ch.mount || 0], cut = m => Math.round((1 - m.f) * 100);
  const mounts = mt
    ? line(mi === 2 ? '🦄' : '🐎', `<b>${mt.n}</b>${ch.level < mt.lvl ? ` <span class="pill">🔒 ab Stufe ${mt.lvl}</span>` : ''}<br><span class="small muted">${cut(mt)} % kürzere Wege${mi > 1 ? ` statt ${cut(cur)} %` : ''}</span>${saveBar(money, mt.price)}`, priceBtn('buyMount', mi, mt.price, ch.level >= mt.lvl, true))
    : line('🦄', `<b>${cur.n}</b><br><span class="small muted">${cut(cur)} % kürzere Wege</span>`, '<span class="good">✓ Besitzt du</span>', 'own');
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
  const head = subTabs('bags', [['inv', '🎒 Inventar' + (full ? '<span class="dot"></span>' : '')], ['store', '🏦 Lager'], ['shop', '🐎 Händler' + (UI.sub.bags !== 'shop' && G.trader(ch).here && !G.acc.trader.seen ? '<span class="dot"></span>' : '')]]);
  if (UI.sub.bags === 'store') {
    const old = G.oldMats(ch), oldN = old.reduce((s, o) => s + o.n, 0);
    const matP = ['Material', `<div class="panel">${h3('Materialien', `${mats.length} ${mats.length === 1 ? 'Sorte' : 'Sorten'}`)}
        ${oldN ? setRow('♻️', 'Alte Vorräte', `${G.fmt(oldN)} Stück, je Sorte bleiben ${G.OLD_KEEP}`, `<button class="sm" data-act="sellOld">Verkaufen · ${G.money(old.reduce((s, o) => s + o.gold, 0))}</button>`) : ''}
        ${mats.length ? matGroups(mats) : '<div class="small muted">Noch keine Materialien. Sammelberufe, Stoff von humanoiden Gegnern und Fleisch von Tieren füllen diese Liste.</div>'}</div>`];
    return head + secs('store', [matP, ['Bank', `<div class="panel">${h3('Bank', `${G.acc.bank.length} von ${G.acc.bankSlots} Plätzen`)}${fillBar(G.acc.bank.length, G.acc.bankSlots)}
        ${G.acc.bank.length ? find('bankQ') + filter('bankF', [['all', 'Alle'], ['weapon', 'Waffen'], ['armor', 'Rüstung'], ['jewel', 'Schmuck'], ['blue', 'Ab Blau']]) : '<div style="height:8px"></div>'}
        ${rows(bank)}
        ${bankCost !== undefined ? setRow('➕', 'Bank erweitern', '10 weitere Plätze', `<button class="sm" data-act="bankUp" ${money < bankCost ? 'disabled' : ''}>${G.money(bankCost)}</button>`) : ''}</div>`]], { q: 'bankQ', scroll: 1 }) + `${help([['Materialien', 'Ein Lager für alle deine Helden. Tippe ein Material an, um zu sehen, wo es zu finden ist und welcher Beruf es braucht.'], ['Zeichen', '⛏️ Erz · 🌿 Kraut · 🧵 Stoff · 🥩 Fleisch · 🐟 Fisch · 💎 Edelstein · ✨ Verzauberung · 🧪 Trank · ⚗️ Elixier · 🍲 Essen · 🪨 Wetzstein'], ['Bank', 'Alle deine Helden teilen sich die Bank. Einlagern: Gegenstand antippen, dann „Verbessern“.']])}`;
  }
  if (UI.sub.bags === 'shop') {
    const bb = ch.buyback || [], bbAll = UI.bbAll || bb.length <= 4, buyRows = (bbAll ? bb : bb.slice(0, 3)).map(it => shopItem(ch, it, wgt, priceBtn('buyBack', it.id, it.sell, !full))).join('');
    const n = (k, a, b) => `${k} ${k === 1 ? a : b}`, sum = l => l.reduce((s, x) => s + x.sell, 0), sellBtn = (act, v) => `<button class="sm price" data-act="${act}" title="Verkaufen">+${G.money(v)}</button>`;
    const sur = surplus(ch, ups), old = G.oldMats(ch);
    const sells = [junk.length && setRow('🦴', 'Plunder', n(junk.length, 'Teil', 'Teile'), sellBtn('sellJunk', junkVal)),
      sur.length && setRow('🧥', 'Überflüssige Ausrüstung', `${n(sur.length, 'Teil', 'Teile')} bis Grün, keine Verbesserung`, sellBtn('sellSur', sum(sur))),
      old.length && setRow('♻️', 'Alte Vorräte', `${G.fmt(old.reduce((s, o) => s + o.n, 0))} Stück, je Sorte bleiben ${G.OLD_KEEP}`, sellBtn('sellOld', old.reduce((s, o) => s + o.gold, 0)))].filter(Boolean).join('');
    return head + secs('shop', [['Händler', traderPanel(ch)],
      ['Verkaufen', `<div class="panel">${h3('Verkaufen')}${sells || '<div class="small muted">Gerade nichts übrig. Einzelne Gegenstände verkaufst du im Inventar.</div>'}</div>`],
      ['Tausch', swapPanel(), 'Rohstoffe 5 gegen 2'],
      ['Ausbau', `<div class="panel">${h3('Reittier und Taschen', `${cap} Plätze`)}${mounts}<div style="height:6px"></div>${bags}${shop}</div>`, 'Reittier und Taschen'],
      bb.length && ['Rückkauf', `<div class="panel">${h3('Rückkauf', `${bb.length} von ${G.BUYBACK_MAX}`)}
        ${full ? '<div class="offnote">Taschen voll. Schaffe zum Zurückkaufen erst Platz.</div>' : ''}${buyRows}${bb.length > 4 ? `<button class="sm wide" data-act="bbAll">${bbAll ? 'Weniger zeigen' : `Alle ${bb.length} zeigen`}</button>` : ''}</div>`, `${bb.length} ${bb.length === 1 ? 'Teil' : 'Teile'}`]].filter(Boolean), { scroll: 1 }) + `${help([
      ['Kaufen', 'Ein Tipp auf den Preis kauft. Tippst du ein Teil an, siehst du den Vergleich mit deinem.'],
      ['Fahrender Händler', 'Alle vier Stunden zieht er vorbei und bleibt drei. Er bringt zwei Teile, die deinem Helden nützen, dazu Edelstein, Tränke und Rohstoffe. Für Gold zeigt er andere Ware.'],
      ['Verkaufen', 'Verkauft wird nur Ausrüstung bis Grün, die du nicht tragen kannst oder die nichts verbessert. Geschütztes, Set-Teile, Erbstücke und Gespeichertes bleiben.'],
      ['Tausch', 'Fünf Stück eines Rohstoffs gegen zwei einer anderen Art derselben Stufe. Gut für Überschuss, etwa Stoff, wenn Erz fehlt.'],
      ['Reittiere', 'Sie verkürzen die Wege zwischen den Kämpfen, gehören diesem Helden und bleiben über die Wiedergeburt.'],
      ['Rückkauf', `Die letzten ${G.BUYBACK_MAX} verkauften Teile dieses Helden ohne Plunder, zum Verkaufspreis.`],
      ['Taschen', 'Eine neue Tasche füllt einen freien Platz oder ersetzt deine kleinste.']
    ])}`;
  }
  // Kopf: Füllstand, Gesamtwert, Hinweis bei fast vollen Taschen
  // Leiste am unteren Rand: bleibt beim Scrollen stehen
  const dis = sel && sel.size ? '' : 'disabled';
  const tools = !used ? '' : sel
    ? `<div class="bagbar"><div class="unit"><span class="small">${sel.size ? `<b>${sel.size}</b> ausgewählt · ${G.money(selVal)}` : 'Tippe Gegenstände an'}</span><button class="sm" data-act="selAll">Alle auswählen</button></div><div class="bb"><button class="pri" data-act="selSell" ${dis}>Verkaufen</button>${ch.prof.ench !== undefined ? `<button data-act="selDe" ${dis}>Entzaubern</button>` : ''}<button data-act="selLock" ${dis}>Schützen</button><button data-act="selEnd">Fertig</button></div></div>`
    : `<div class="bagbar"><div class="bb">${junk.length ? `<button class="pri" data-act="sellJunk">Plunder verkaufen <span class="small nw">${G.money(junkVal)}</span></button>` : ''}<button data-act="selStart">Mehrere auswählen</button></div></div>`;
  return head + `${rewardTodo(ch)}${chestPanel(ch)}` + secs('inv', [['Inventar', `<div class="panel">${h3('Inventar', `${used} von ${cap} Plätzen`)}${fillBar(used, cap)}
      ${full ? '<div class="offnote">Taschen voll. Neue Beute wird sofort verkauft. Verkaufe Plunder oder kaufe größere Taschen beim Händler.</div>' : ''}
      ${used ? find('bagQ') + filter('bagF', [['all', 'Alle'], ['gear', 'Ausrüstung'], ['up', `▲ Besser${nUp ? ' ' + nUp : ''}`], ['junk', `Plunder${junk.length ? ' ' + junk.length : ''}`]]) : '<div style="height:8px"></div>'}
      ${rows(items)}${tools}</div>`]], { q: 'bagQ', scroll: 1 }) + `${help([['Zeichen', 'Zahl = Gegenstandsstufe · ▲ besser · ◆ Set · ✧ Erbstück · ✦ verzaubert · ● ○ Sockel · ⚡ Effekt · ✕ nicht nutzbar · 🔒 geschützt'], ['Qualität', 'Anfangs findest du meist <span class="q0">Graues</span> und <span class="q1">Weißes</span>, gelegentlich <span class="q2">Grünes</span>. Je stärker die Gegner, desto öfter Grünes und <span class="q3">Blaues</span>. Dungeon-Bosse geben Grünes oder Blaues, ihre Endbosse immer Blaues. <span class="q4">Episches</span> fällt vor allem in Schlachtzügen und heroischen Dungeons, in der Welt erst ab Stufe 50 und nur sehr selten.'], ['Was heißt besser?', 'Es zählt, wie stark dein Held mit dem Teil wäre, mit Talenten, Sets, Sockeln und Effekten. Die Gegenstandsstufe allein entscheidet nichts.'], ['Schutz', 'Geschütztes wird nie verkauft oder entzaubert. Einschalten unter „Verbessern“. Eine Wiedergeburt übersteht nur, was in der Bank liegt.'], ['Schatztruhen', 'Jede Truhe stammt aus einem Gebiet oder Dungeon und bringt Rohstoffe, Ausrüstung und Sammelstücke von dort. Holz: Gold, Rohstoffe, oft ein Teil. Silber: mehr Gold und immer ein Teil, oft blau. Gold: viel Gold, ein Edelstein und ein blaues Teil, ab Stufe 40 manchmal episch. Die Beute passt zu dem Helden, der öffnet.']])}`;
}

// ---------- Item-Hilfen: Sockel & Aufwertung ----------
const findIt = (ch, id) => ch.inv.find(x => x.id === id) || G.SLOTS.map(s => ch.eq[s]).find(x => x && x.id === id);
// Zeilen im Fenster „Verbessern“: Symbol, Name, Erklärung oder Kosten, rechts der Knopf
function itemEdits(ch, it) {
  const L = [], inv = ch.inv.includes(it), row = (i, t, d, act, btn, ok = true, v = it.id) => L.push(line(i, `<b>${t}</b><br><span class="small muted">${d}</span>`, `<button class="sm" data-act="${act}" data-v="${v}" ${ok ? '' : 'disabled'}>${btn}</button>`));
  L.push('<div class="kvh">Verbessern</div>'); const n0 = L.length;
  if (G.canUpgrade(it, ch) && it.q >= 2) {
    const c = G.upgradeCost(ch, it);
    const ore = Object.entries(c.mats).map(([k, n]) => ` + ${n}× ${G.MATS[k].n}`).join('');
    row('⚒️', `${c.master ? 'Meisteraufwertung' : 'Aufwerten'} auf +${c.next}`, `${G.money(c.gold)}${ore} · +${c.pct} % Werte${c.self ? ` (Schmied${c.cr && c.cr !== ch ? ' ' + G.esc(c.cr.name) : ''})` : ''}${c.noOre ? ' · mit Erz günstiger' : ''}`, 'upItem', 'Aufwerten', G.acc.money >= c.gold && G.hasMats(c.mats));
  } else if (it.q >= 2 && (it.up || 0) >= G.UPGRADE_MAX && ch.level < G.MAX_LEVEL && !it.heir) row('⚒️', 'Meisteraufwertung', `Ab Stufe ${G.MAX_LEVEL} bis +${G.UPGRADE_MASTER}, nur mit Gold`, 'upItem', 'Gesperrt', false);
  if (it.sock) row('💎', 'Sockel', `${it.sock.filter(Boolean).length} von ${it.sock.length} belegt${G.crafter(ch, 'jewel') ? ' · Juwelier fasst +20 %' : ''}`, 'sockOpen', 'Ansehen');
  if (G.drillOk(it)) { const cr = G.crafter(ch, 'smith', G.DRILL_REQ), dc = G.drillCost(it); if (cr) row('🔩', 'Sockel bohren', `${G.money(dc.gold)}${Object.entries(dc.mats).map(([k, n]) => ` + ${n}× ${G.MATS[k].n}`).join('')}${G.byName(ch, cr)}`, 'drill', 'Bohren', G.acc.money >= dc.gold && G.hasMats(dc.mats)); }
  if (G.kitOk(it)) row('🧵', 'Rüstungsbesatz', it.kit ? G.esc(it.kit.n) : 'Noch keiner', 'kitOpen', 'Auswählen');
  if (it.k !== 'junk' && it.k !== 'bag' && G.enchOptions(ch, it).length) row('✨', 'Verzaubern', it.ench ? G.esc(it.ench.n.replace(/^Verzaubert: /, '')) : 'Noch nicht verzaubert', 'enOpen', 'Auswählen');
  if (L.length === n0) L.push('<div class="small muted">Für dieses Teil gibt es nichts zu verbessern.</div>');
  L.push('<div class="kvh">Verwalten</div>');
  if (inv && !it.lock && ch.prof.ench !== undefined && it.q >= 2) row('✨', 'Entzaubern', 'Zerlegt das Teil in Verzauberstoffe', 'de', 'Entzaubern');
  if (inv) row('🏦', 'Bank', 'Für alle Helden nutzbar', 'toBank', 'Einlagern');
  row(it.lock ? '🔒' : '🔓', 'Schutz', it.lock ? 'Wird nie verkauft oder entzaubert' : 'Nie verkaufen oder entzaubern', 'lock', it.lock ? 'Aufheben' : 'Schützen');
  return L.join('');
}
