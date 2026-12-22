// Fenster Händler: Ware und Vorräte, Werkstatt (Bestellung, Edelsteine), Verkauf und Rückkauf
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
// Vorräte: Proviant und Fläschchen mit Bestand; der Preis gilt für ein Stück
const stTxt = st => Object.entries(st).filter(([k]) => k !== (G.oilUser(G.char()) ? 'ap' : 'sp')).map(([k, v]) => `+${G.fmt(v)} ${G.STAT_N[k] || k}`).join(', ');
function shopStock(ch) {
  const rows = G.stockList(ch).map(s => {
    const have = G.stockHave(ch, s), c = G.stockCost(ch, s, 1), t = G.tier(ch.level);
    const d = s.id === 'prov' ? `30 Min.: ${stTxt(G.provSt(t))}. Dazu Heil${G.CLASSES[ch.cls].res === 'mana' ? '- und Mana' : ''}tränke für den Notfall.` : `2 Std.: ${stTxt(G.FLASK_ST)}, zusätzlich zum Proviant. Kostet auch ${c.core} 🔥 Glutkern.`;
    return line(s.i, `<b>${s.n}</b> <span class="small ${!have && !s.core ? 'bad' : 'muted'}">Vorrat ${G.fmt(have)}</span><br><span class="small muted">${d}</span>`,
      `<button class="sm price" data-act="stockBuy" data-v="${s.id}" ${G.canPay(c) ? '' : 'disabled'}>${G.money(c.gold)}</button>`);
  }).join('');
  return `<div class="panel">${h3('Vorräte', 'werden von selbst genutzt')}${rows}
    ${setSw('autoStock', '🔄', 'Proviant nachkaufen', 'Hält immer ein paar Rationen bereit, solange das Gold reicht.')}</div>`;
}

// Bestellung: Platz wählen, dann Qualität
function shopOrder(ch) {
  // Ohne eigene Wahl steht der Platz mit dem schwächsten Teil vorn
  const worn = k => Object.values(ch.eq).filter(it => it && (k === 'weapon' ? it.k === 'weapon' && it.slot !== 'ranged' : it.slot === k)).sort((a, b) => (a.ilvl || 0) - (b.ilvl || 0))[0];
  const low = G.ORDER_CATS.map(k => [k, (worn(k) || {}).ilvl || 0]).sort((a, b) => a[1] - b[1])[0][0];
  const cat = G.ORDER_CATS.includes(UI.orderCat) ? UI.orderCat : low, cur = worn(cat);
  const chips = `<div class="ordg">${G.ORDER_CATS.map(k => `<button class="${k === cat ? 'on' : ''}" data-act="orderCat" data-v="${k}" aria-label="${G.CAT_N[k]}"><span>${CAT_I[k]}</span><b>${(worn(k) || {}).ilvl || '–'}</b></button>`).join('')}</div>
    <div class="srow"><span class="small muted">${G.CAT_N[cat]} · du trägst</span><span class="small tar">${cur ? `<span class="q${cur.q}">${G.esc(cur.n)}</span> <span class="muted">Itemlevel ${cur.ilvl}</span>` : '<span class="bad">nichts</span>'}</span></div>`;
  const full = ch.inv.length >= G.capacity(ch), rp = G.repOff(cat);
  const rows = G.ORDER_Q.map((o, i) => {
    const no = G.orderOk(ch, o), c = G.orderCost(ch, o, cat);
    return `<div class="srow"><span><b class="q${o.q}">${o.n}</b> <span class="small muted">Itemlevel ${G.orderIlvl(ch, o)}</span><br><span class="small ${no ? 'muted' : ''}">${no ? '🔒 ' + no : G.costTxt(c)}</span></span><button class="sm" data-act="order" data-v="${cat}|${i}" ${!no && !full && G.canPay(c) ? '' : 'disabled'}>Bestellen</button></div>`;
  }).join('');
  return `<div class="panel">${h3('Bestellung', G.CAT_N[cat])}${sayBy(WORK_SAY, ch)}${chips}${rows}
    ${rp ? `<div class="small mt4 ${rp.off ? 'good' : 'muted'}">${rp.r.i} ${rp.r.n}: ${rp.off ? `${rp.off} % weniger Gold` : `20 % weniger Gold ab ${G.REP_RANKS[3][1]}`}</div>` : ''}
    <div class="small muted mt4">${full ? '<span class="bad">Taschen voll.</span> ' : ''}Die Werkstatt fertigt ein Teil auf deiner Stufe, das zu deiner Klasse passt. Ist es besser als deins, wird es gleich angelegt.</div></div>`;
}

// Edelsteine schleifen (ab Stufe 20)
function shopGems(ch) {
  const l = G.gemOffer(ch);
  if (!l.length) return `<div class="panel">${h3('Edelsteine', '🔒 ab Stufe 20')}<div class="small muted">Ab Stufe 20 schleift die Werkstatt Edelsteine für deine Sockel.</div></div>`;
  return `<div class="panel">${h3('Edelsteine', 'für deine Sockel')}${l.map(id => {
    const c = G.gemCost(ch, id), meta = G.isMeta(id), d = meta ? G.fxDesc(G.META[id].fx) + ' · nur im Kopf' : Object.entries(G.gemSt(id)).map(([s, n]) => `+${n} ${G.STAT_N[s]}`).join(', ');
    return `<div class="srow"><span><b>${meta ? '👁️' : '💎'} ${G.esc(G.MATS[id].n)}</b> <span class="small muted">Vorrat ${G.fmt(G.mat(id))}</span><br><span class="small good">${d}</span><br><span class="small muted">${G.costTxt(c)}</span></span><button class="sm" data-act="gemCut" data-v="${id}" ${G.canPay(c) ? '' : 'disabled'}>Schleifen</button></div>`;
  }).join('')}<div class="small muted mt4">Einsetzen am Gegenstand unter „Verbessern“ oder von selbst mit „Edelsteine einsetzen“.</div></div>`;
}

// Mengen für die Werkstatt in einer Zeile, dazu Überflüssiges zerlegen (das Lager selbst steht in den Taschen)
function shopStore(ch) {
  const salv = surplus(ch, bagUps(ch)).filter(G.canSalvage);
  const r = (k, i, n) => `<span class="tap" data-act="matInfo" data-v="${k}">${i} <b>${G.fmt(G.mat(k))}</b> <span class="small muted">${n}</span></span>`;
  return `<div class="panel wstore">${r('raw', '⛏️', 'Rohstoffe')}${r('ess', '✨', 'Essenz')}${G.mat('core') || ch.level >= 58 ? r('core', '🔥', 'Glutkerne') : ''}${salv.length ? `<button class="sm" data-act="salvAll">♻️ ${salv.length} ${salv.length === 1 ? 'Teil' : 'Teile'} zerlegen</button>` : ''}</div>`;
}

function viewShop(ch) {
  const t = G.trader(ch), news = !t.seen;
  if (!['buy', 'work', 'sell'].includes(UI.sub.shop)) UI.sub.shop = 'buy';
  const head = subTabs('shop', [['buy', '🧳 Händler' + (UI.sub.shop !== 'buy' && news ? '<span class="dot"></span>' : '')], ['work', '⚒️ Werkstatt'], ['sell', '💰 Verkauf']]);
  const wgt = G.weights(ch), full = ch.inv.length >= G.capacity(ch);
  if (UI.sub.shop === 'work') {
    return head + shopStore(ch) + secs('shopwork', [ch.level < 20 && ['Edelsteine', shopGems(ch), '🔒 ab Stufe 20'], ['Bestellung', shopOrder(ch)], ch.level >= 20 && ['Edelsteine', shopGems(ch)]].filter(Boolean), { scroll: 1, cols: 2 }) + help([
      ['Bestellung', 'Wähle einen Platz, die Zahl ist das Itemlevel deines schwächsten Teils dort. Grün geht immer. Blau gibt es, sobald du einen Dungeon deiner Stufe einmal geschafft hast. Episch auf Stufe 60 nach dem ersten Raid-Sieg, mit Glutkernen. Ruf bei der passenden Fraktion senkt den Goldpreis um 20 oder 40 %.'],
      ['Rohstoffe', 'Fallen von Gegnern, öfter von Elite-Gegnern, dazu aus Truhen, Tiefen Stollen und Begegnungen. Je höher die Gegner, desto mehr.'],
      ['Essenz', 'Entsteht beim Zerlegen von Ausrüstung ab Grün. Das passiert mit überflüssiger Beute von selbst (Einstellungen → Beute).'],
      ['Verbessern', 'Aufwerten, Verzaubern, Sockel bohren und Rüstungsbesatz machst du am Gegenstand: antippen, dann „Verbessern“.']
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
      ['Verkaufen', 'Verkauft wird nur Ausrüstung bis Grün, die du nicht tragen kannst oder die nichts verbessert. Geschütztes, Set-Teile, Erbstücke und Gespeichertes bleiben.'],
      ['Rückkauf', `Die letzten ${G.BUYBACK_MAX} verkauften Teile dieses Helden ohne Plunder, zum Verkaufspreis.`]
    ]);
  }
  return head + secs('shopbuy', [['Ausbau', shopAusbau(ch), shopAusbauF(ch)], ch.level < G.TR_LVL && ['Ware', traderPanel(ch), `🔒 ab Stufe ${G.TR_LVL}`], ch.level >= G.TR_LVL && ['Ware', traderPanel(ch)], ['Vorräte', shopStock(ch)]].filter(Boolean), { scroll: 1, cols: 2 }) + help([
    ['Kaufen', 'Ein Tipp auf den Preis kauft. Tippst du ein Teil an, siehst du den Vergleich mit deinem.'],
    ['Ware', `Ab Stufe ${G.TR_LVL}: zwei Teile, die deinem Helden nützen, dazu Edelstein, Rohstoffe oder Essenz und manchmal eine Truhe. Neue Ware bei jedem Stufenaufstieg und nach jeder Stunde Spielzeit. Jeder Held hat seine eigene. Für Gold zeigt er andere.`],
    ['Vorräte', 'Eine Ration Proviant stärkt deinen Helden 30 Min. und enthält Tränke für den Notfall. Er nutzt sie von selbst.'],
    ['Reittiere', 'Sie verkürzen die Wege zwischen den Kämpfen, gehören diesem Helden und bleiben über die Wiedergeburt.'],
    ['Taschen', 'Eine neue Tasche füllt einen freien Platz oder ersetzt deine kleinste.']
  ]);
}
