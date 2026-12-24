// Fenster Händler: Ware und Vorräte, Werkstatt (Aufwerten, Bestellung, Edelsteine), Verkauf und Rückkauf
const bagUps = ch => { const ups = {}; ch.inv.forEach(it => { ups[it.id] = it.k !== 'junk' && it.k !== 'bag' && G.upgradeSlot(ch, it); }); return ups; };

// Reittier und Taschen
function shopAusbau(ch) {
  const money = G.acc.money, cap = G.capacity(ch), ptBags = ((G.acc.ptree.bags || 0) + (G.acc.ptree.bags2 || 0)) * 4;
  const bags = `<div class="bagslots"><div class="bslot base"><b>16</b><span>Rucksack</span></div>${ch.bags.map(b => b ? `<div class="bslot"><b>${b.slots}</b><span>${G.esc(b.n)}</span></div>` : '<div class="bslot empty"><b>+</b><span>frei</span></div>').join('')}${ptBags ? `<div class="bslot pt"><b>${ptBags}</b><span>Ahnenbaum</span></div>` : ''}</div>`;
  const freeSlot = ch.bags.includes(null), minBag = freeSlot ? 0 : Math.min(...ch.bags.map(b => b.slots));
  const minName = freeSlot ? '' : ch.bags.find(b => b.slots === minBag).n;
  // Nur die größte bezahlbare Tasche und die nächste als Ziel
  const bigger = G.BAG_SHOP.map((b, i) => i).filter(i => G.BAG_SHOP[i].slots > minBag), affordable = bigger.filter(i => money >= G.BAG_SHOP[i].price);
  const bestBuy = affordable.length ? affordable[affordable.length - 1] : -1, goalBag = bigger.find(i => i > bestBuy);
  const shop = [bestBuy, goalBag].filter(i => i >= 0).map(i => {
    const b = G.BAG_SHOP[i];
    return line('👜', `<b>${b.n}</b> <span class="small muted">${b.slots} Plätze</span><br><span class="small muted">${freeSlot ? 'Für einen freien Taschenplatz' : `+${b.slots - minBag} Plätze · ersetzt ${G.esc(minName)}`}</span>${saveBar(money, b.price)}`, priceBtn('buyBag', i, b.price, true));
  }).join('') || '<div class="small muted">Größere Taschen gibt es hier nicht.</div>';
  const mi = (ch.mount || 0) + 1, mt = G.MOUNTS[mi], cur = G.MOUNTS[ch.mount || 0], cut = m => Math.round((1 - m.f) * 100);
  const mounts = mt
    ? line(mi === 2 ? '🦄' : '🐎', `<b>${mt.n}</b>${ch.level < mt.lvl ? ` <span class="pill">🔒 ab Stufe ${mt.lvl}</span>` : ''}<br><span class="small muted">${cut(mt)} % kürzere Wege${mi > 1 ? ` statt ${cut(cur)} %` : ''}</span>${saveBar(money, mt.price)}`, priceBtn('buyMount', mi, mt.price, ch.level >= mt.lvl, true))
    : line('🦄', `<b>${cur.n}</b><br><span class="small muted">${cut(cur)} % kürzere Wege</span>`, '<span class="good">✓ Besitzt du</span>', 'own');
  return `<div class="panel">${h3('Reittier und Taschen', `${cap} Plätze`)}${mounts}<div class="mt6"></div>${bags}${shop}</div>`;
}

// Kurzinfo zum Feld Ausbau: das nächste Ziel
const shopAusbauF = ch => { const mt = G.MOUNTS[(ch.mount || 0) + 1]; return mt ? (ch.level >= mt.lvl ? (G.acc.money >= mt.price ? `● ${mt.n} kaufbar` : `${mt.n}: ${G.moneyTxt(mt.price)}`) : `Reittier ab Stufe ${mt.lvl}`) : `${G.capacity(ch)} Taschenplätze`; };
// Vorräte: Gerichte, Tränke und Fläschchen; der Preis gilt für ein Stück
const stTxt = st => Object.entries(st).filter(([k]) => k !== (G.oilUser(G.char()) ? 'ap' : 'sp')).map(([k, v]) => `+${G.fmt(v)} ${G.STAT_N[k] || k}`).join(', ');
const supTxt = (ch, s) => {
  if (s.k === 'flask') return `2 Std.: ${stTxt(G.FLASK_ST)}, zusätzlich zum Gericht. Kostet auch ${s.core} 🔥 Glutkern.`;
  if (s.k === 'food') { const x = G.dishFx(ch, s.id); return `${stTxt(x.st)}${x.fx ? `, ${G.fxDesc(x.fx)}` : ''}`; }
  return s.id === 'pheal' ? `Sofort ${G.POT.heal} % Gesundheit${G.CLASSES[ch.cls].res === 'mana' ? ' und Mana' : ''}` : `${G.POT.sec} Sek. lang +${G.POT.dmg} % Schaden`;
};
// Liste aller Vorräte; use = mit Knöpfen zum Benutzen (Beutel), sonst nur Kauf (Händler)
function supRows(ch, shop) {
  const row = s => {
    const have = G.mat(s.id), c = G.stockCost(ch, s), on = s.k === 'food' ? G.foodOn(ch) && ch.food.k === s.id : s.k === 'flask' && G.flaskOn(ch);
    const use = shop || s.k === 'pot' ? '' : on ? '<span class="small good">wirkt</span>' : have ? `<button class="sm" data-act="supUse" data-v="${s.id}">${s.k === 'food' ? 'Essen' : 'Trinken'}</button>` : '';
    const buy = have >= s.max ? '<span class="small muted">voll</span>' : `<button class="sm price" data-act="supBuy" data-v="${s.id}" ${G.canPay(c) ? '' : 'disabled'}>${G.money(c.gold)}</button>`;
    return line(s.i, `<b>${s.n}</b> <span class="small muted">${have}/${s.max}</span><br><span class="small muted">${supTxt(ch, s)}</span>`, `<span class="supb">${use}${shop || !use || !have ? buy : ''}</span>`);
  };
  const L = G.stockList(ch), part = (k, t) => { const l = L.filter(s => s.k === k); return l.length ? `<div class="kvh">${t}</div>${l.map(row).join('')}` : ''; };
  return part('food', 'Gerichte · 30 Min., eines zur Zeit') + part('pot', `Tränke · im Kampf, alle ${G.POT_CD} Sek. einer`) + part('flask', 'Fläschchen');
}
const supFill = ch => { const l = G.fillList(ch), c = G.fillCost(ch); return l.length ? `<button class="pri" data-act="supFill" ${G.acc.money > 0 ? '' : 'disabled'}>Auffüllen <span class="small nw">${G.money(c)}</span></button>` : ''; };
const shopStock = ch => `<div class="panel">${h3('Vorräte', 'du nutzt sie im Kampf')}${supRows(ch, 1)}<div class="mt8 wfill">${supFill(ch)}</div></div>`;

// Kosten in der Werkstatt: eine ruhige Zeile in Worten, nur Fehlendes ist rot. Ab 1 Gold ohne Kupfer (aufgerundet)
const costLine = c => {
  const g = c.gold || 0, P = (n, have, t) => (n ? `<span class="nb${have < n ? ' bad' : ''}">${t}</span>` : '');
  return `<span class="small muted">${[P(g, G.acc.money, G.moneyTxt(g >= 10000 ? Math.ceil(g / 100) * 100 : g)), P(c.raw, G.mat('raw'), G.fmt(c.raw || 0) + ' Rohstoffe'), P(c.ess, G.mat('ess'), G.fmt(c.ess || 0) + ' Essenz'), P(c.core, G.mat('core'), `${c.core} ${c.core === 1 ? 'Glutkern' : 'Glutkerne'}`)].filter(Boolean).join(' · ')}</span>`;
};

// Bestellung: Platz wählen, dann Qualität
function shopOrder(ch) {
  // Ohne eigene Wahl steht der Platz mit dem schwächsten Teil vorn
  const worn = k => Object.values(ch.eq).filter(it => it && (k === 'weapon' ? it.k === 'weapon' && it.slot !== 'ranged' : it.slot === k)).sort((a, b) => (a.ilvl || 0) - (b.ilvl || 0))[0];
  const low = G.ORDER_CATS.map(k => [k, (worn(k) || {}).ilvl || 0]).sort((a, b) => a[1] - b[1])[0][0];
  const cat = G.ORDER_CATS.includes(UI.orderCat) ? UI.orderCat : low, cur = worn(cat);
  const chips = `<div class="ordg">${G.ORDER_CATS.map(k => `<button class="${k === cat ? 'on' : ''}" data-act="orderCat" data-v="${k}" aria-label="${G.CAT_N[k]}"><span>${CAT_I[k]}</span><b>${(worn(k) || {}).ilvl || '–'}</b></button>`).join('')}</div>`;
  const full = ch.inv.length >= G.capacity(ch), rp = G.repOff(cat);
  const rows = G.ORDER_Q.map((o, i) => {
    const no = G.orderOk(ch, o), c = G.orderCost(ch, o, cat), t = `<b class="q${o.q}">${o.n}</b> <span class="small muted">Itemlevel ${G.orderIlvl(ch, o)}</span>`;
    return no ? `<div class="srow"><span>${t}</span><span class="small muted tar">🔒 ${no.replace(/\.$/, '')}</span></div>`
      : `<div class="srow act"><span>${t}<br>${costLine(c)}</span><button class="sm" data-act="order" data-v="${cat}|${i}" ${!full && G.canPay(c) ? '' : 'disabled'}>Bestellen</button></div>`;
  }).join('');
  return `<div class="panel">${h3('Bestellung', G.CAT_N[cat])}${chips}
    <div class="srow"><span class="small muted">Du trägst</span><span class="small tar">${cur ? `${G.esc(cur.n)} <span class="muted">Itemlevel ${cur.ilvl}</span>` : '<span class="muted">nichts</span>'}</span></div>${rows}
    ${full ? '<div class="small bad mt4">Taschen voll. Schaffe zum Bestellen erst Platz.</div>' : rp && rp.off ? `<div class="small muted mt4">${rp.r.n}: ${rp.off} % weniger Gold</div>` : ''}</div>`;
}

// Aufwerten: alle angelegten Teile je eine Stufe, Gesamtpreis vorher sichtbar
function upAllPanel(ch) {
  const l = G.upAllList(ch), mat = k => l.reduce((a, x) => a + (x.c[k] || 0), 0), sum = { gold: mat('gold'), raw: mat('raw'), ess: mat('ess'), core: mat('core') };
  const can = l.some(x => G.canPay(x.c)), all = G.canPay(sum), max = G.upMax(ch);
  if (!l.length) return `<div class="panel">${h3('Aufwerten', `bis +${max}`)}<div class="small muted">${G.SLOTS.some(s => ch.eq[s]) ? `Alle angelegten Teile sind auf +${max}.` : 'Du trägst noch nichts, das sich aufwerten lässt.'}</div></div>`;
  const open = UI.upOpen || l.length <= 5;
  return `<div class="panel">${h3('Aufwerten', `bis +${max}`)}
      <div class="srow"><span><b>${l.length} ${l.length === 1 ? 'Teil' : 'Teile'} um eine Stufe</b><br>${costLine(sum)}</span></div>
      <button class="pri wide mt6 mb8" data-act="upAll" ${can ? '' : 'disabled'}>${all || !can ? 'Alle aufwerten' : 'Aufwerten, soweit es reicht'}</button>
      <div class="kvh">Einzeln</div>${(open ? l : l.slice(0, 4)).map(({ it, c }) => `<div class="srow tap" data-act="eqitem" data-v="${G.SLOTS.find(s => ch.eq[s] === it)}"><span><span class="q${it.q}">${G.esc(it.base ? it.base.n : it.n)}</span><br>${costLine(c)}</span><span class="small muted nb">+${it.up || 0} → +${c.next}</span></div>`).join('')}${l.length > 5 ? `<button class="sm wide mt6" data-act="upOpen">${UI.upOpen ? 'Weniger zeigen' : `Alle ${l.length} zeigen`}</button>` : ''}</div>`;
}

// Edelsteine schleifen (ab Stufe 20)
function shopGems(ch) {
  const l = G.gemOffer(ch);
  if (!l.length) return `<div class="panel">${h3('Edelsteine', '🔒 ab Stufe 20')}<div class="small muted">Ab Stufe 20 schleift die Werkstatt Edelsteine für deine Sockel.</div></div>`;
  return `<div class="panel">${h3('Edelsteine', 'für deine Sockel')}${l.map(id => {
    const c = G.gemCost(ch, id), meta = G.isMeta(id), d = meta ? G.fxDesc(G.META[id].fx) + ' · nur im Kopf' : Object.entries(G.gemSt(id)).map(([s, n]) => `+${String(n).replace('.', ',')} ${G.STAT_N[s]}`).join(', ');
    return `<div class="srow act"><span><b>${G.esc(G.MATS[id].n)}</b>${G.mat(id) ? ` <span class="small muted">Vorrat ${G.fmt(G.mat(id))}</span>` : ''}<br><span class="small">${d}</span><br>${costLine(c)}</span><button class="sm" data-act="gemCut" data-v="${id}" ${G.canPay(c) ? '' : 'disabled'}>Schleifen</button></div>`;
  }).join('')}</div>`;
}

// Mengen für die Werkstatt in einer Zeile (Zerlegen und Lager stehen in den Taschen)
function shopStore(ch) {
  const r = (k, i, n) => `<span class="tap" data-act="matInfo" data-v="${k}">${i} <b>${G.fmt(G.mat(k))}</b> <span class="small muted">${n}</span></span>`;
  return `<div class="panel wstore">${r('raw', '⛏️', 'Rohstoffe')}${r('ess', '✨', 'Essenz')}${G.mat('core') || ch.level >= 58 ? r('core', '🔥', 'Glutkerne') : ''}</div>`;
}

function viewShop(ch) {
  const t = G.trader(ch), news = !t.seen;
  if (!['buy', 'work', 'sell'].includes(UI.sub.shop)) UI.sub.shop = 'buy';
  const head = subTabs('shop', [['buy', '🧳 Händler' + (UI.sub.shop !== 'buy' && news ? '<span class="dot"></span>' : '')], ['work', '⚒️ Werkstatt'], ['sell', '💰 Verkauf']]);
  const wgt = G.weights(ch), full = ch.inv.length >= G.capacity(ch);
  if (UI.sub.shop === 'work') {
    // Auf dem Handy steht immer nur eine Arbeit auf der Seite, ab 700 px Breite alle nebeneinander
    const W = [['up', 'Aufwerten', upAllPanel], ['order', 'Bestellung', shopOrder], ['gems', 'Edelsteine', shopGems]], wide = innerWidth >= 700, on = W.find(w => w[0] === UI.workTab) || W[0];
    const pick = wide ? '' : `<div class="seg setseg mb8">${W.map(w => `<button class="${w === on ? 'on' : ''}" data-act="workTab" data-v="${w[0]}">${w[1]}</button>`).join('')}</div>`;
    return head + shopStore(ch) + pick + secs('shopwork', (wide ? W : [on]).map(w => [w[1], w[2](ch)]), { scroll: 1, cols: 3 }) + help([
      ['Bestellung', 'Die Werkstatt fertigt ein Teil auf deiner Stufe, das zu deiner Klasse passt. Es kommt in deine Taschen. Wähle einen Platz, die Zahl ist das Itemlevel deines schwächsten Teils dort. Grün geht immer. Blau gibt es, sobald du einen Dungeon deiner Stufe einmal geschafft hast. Episch auf Stufe 60 nach dem ersten Raid-Sieg, mit Glutkernen. Ruf bei der passenden Fraktion senkt den Goldpreis um 20 oder 40 %.'],
      ['Rohstoffe', 'Fallen von Gegnern, öfter von Elite-Gegnern, dazu aus Truhen, Tiefen Stollen und Begegnungen. Je höher die Gegner, desto mehr.'],
      ['Essenz', 'Entsteht beim Zerlegen von Ausrüstung ab Grün. Das passiert mit überflüssiger Beute von selbst (Einstellungen → Beute) oder mit einem Tipp im Inventar.'],
      ['Aufwerten', `Hebt alle angelegten Teile um eine Stufe, das günstigste zuerst. Mit 10 % Chance gelingt ein Meisterwerk und die Stufe zählt doppelt. Rohstoffe, ab +6 auch Essenz, machen es günstiger. Auf Stufe ${G.MAX_LEVEL} geht es bis +${G.UPGRADE_MASTER}; ab +11 braucht es viel Gold, Rohstoffe und Essenz.`],
      ['Einzeln', 'Tippe ein Teil an und wähle „Verbessern“. Dort gibt es auch Verzauberung, Sockel und Rüstungsbesatz.'],
      ['Edelsteine', 'Ab Stufe 20. Du setzt sie selbst ein: Teil antippen, „Verbessern“, dann „Sockel“.']
    ]);
  }
  if (UI.sub.shop === 'sell') {
    const ups = bagUps(ch), junk = ch.inv.filter(x => x.k === 'junk' || x.q === 0), junkVal = junk.reduce((s, x) => s + x.sell, 0);
    const bb = ch.buyback || [], bbAll = UI.bbAll || bb.length <= 4, buyRows = (bbAll ? bb : bb.slice(0, 3)).map(it => shopItem(ch, it, wgt, priceBtn('buyBack', it.id, it.sell, !full))).join('');
    const n = (k, a, b) => `${k} ${k === 1 ? a : b}`, sum = l => l.reduce((s, x) => s + x.sell, 0), sellBtn = (act, v) => `<button class="sm price" data-act="${act}" title="Verkaufen">+${G.money(v)}</button>`;
    const sur = surplus(ch, ups);
    const sells = [junk.length && setRow('🦴', 'Plunder', n(junk.length, 'Teil', 'Teile'), sellBtn('sellJunk', junkVal)),
      sur.length && setRow('🧥', 'Überflüssige Ausrüstung', `${n(sur.length, 'Teil', 'Teile')} bis Grün, keine Verbesserung`, sellBtn('sellSur', sum(sur)))].filter(Boolean).join('');
    return head + secs('shopsell', [['Verkaufen', `<div class="panel">${h3('Verkaufen')}${sells || '<div class="small muted">Gerade nichts übrig. Einzelne Gegenstände verkaufst du im Inventar.</div>'}</div>`],
      ['Rückkauf', `<div class="panel">${h3('Rückkauf', bb.length ? `${bb.length} von ${G.BUYBACK_MAX}` : '')}
        ${!bb.length ? `<div class="small muted">Verkaufte Teile ab Grün landen hier. Die letzten ${G.BUYBACK_MAX} kannst du zum Verkaufspreis zurückkaufen.</div>` : full ? '<div class="offnote">Taschen voll. Schaffe zum Zurückkaufen erst Platz.</div>' : ''}${buyRows}${bb.length > 4 ? `<button class="sm wide" data-act="bbAll">${bbAll ? 'Weniger zeigen' : `Alle ${bb.length} zeigen`}</button>` : ''}</div>`]], { scroll: 1, cols: 2 }) + help([
      ['Verkaufen', 'Verkauft wird nur Ausrüstung bis Grün, die du nicht tragen kannst oder die nichts verbessert. Geschütztes, Set-Teile und Gespeichertes bleiben.'],
      ['Rückkauf', `Die letzten ${G.BUYBACK_MAX} verkauften Teile dieses Helden ohne Plunder, zum Verkaufspreis.`]
    ]);
  }
  return head + secs('shopbuy', [['Ausbau', shopAusbau(ch), shopAusbauF(ch)], ch.level < G.TR_LVL && ['Ware', traderPanel(ch), `🔒 ab Stufe ${G.TR_LVL}`], ch.level >= G.TR_LVL && ['Ware', traderPanel(ch)], ['Vorräte', shopStock(ch)]].filter(Boolean), { scroll: 1, cols: 2 }) + help([
    ['Kaufen', 'Ein Tipp auf den Preis kauft. Tippst du ein Teil an, siehst du den Vergleich mit deinem.'],
    ['Ware', `Ab Stufe ${G.TR_LVL}: zwei Teile, die deinem Helden nützen, dazu Edelstein, Rohstoffe oder Essenz und manchmal eine Truhe. Neue Ware bei jedem Stufenaufstieg und nach jeder Stunde Spielzeit. Jeder Held hat seine eigene. Für Gold zeigt er andere.`],
    ['Vorräte', `Gerichte wirken 30 Min. und lassen sich nicht verbinden: Ein neues ersetzt das alte. Dasselbe Gericht verlängert, sobald weniger als 10 Min. übrig sind. Heiltrank und Krafttrank teilen sich ${G.POT_CD} Sek. Abklingzeit. „Auffüllen“ kauft Tränke und dein letztes Gericht nach. Elite-Gegner und Bosse lassen manchmal etwas fallen.`],
    ['Reittiere', 'Sie verkürzen die Wege zwischen den Kämpfen, gehören diesem Helden und bleiben über die Wiedergeburt.'],
    ['Taschen', 'Eine neue Tasche füllt einen freien Platz oder ersetzt deine kleinste.']
  ]);
}
