// Fenster Berufe
// Berufs-Spezialisierung (ab Fertigkeit 225)
function specRow(ch, p) {
  const S = G.PSPEC[p]; if (!S) return '';
  const cur = G.pspec(ch, p), skill = ch.prof[p] || 0;
  if (skill < G.PSPEC_REQ && !cur) return `<div class="small muted" style="padding:2px 0 8px">🎓 Spezialisierung ab Fertigkeit ${G.PSPEC_REQ}: ${Object.values(S).map(x => x.n).join(' oder ')}</div>`;
  return `<div class="kvh" style="margin-top:8px">Spezialisierung</div>${Object.entries(S).map(([k, x]) => line('', `<b>${x.n}</b><br><span class="small muted">${x.d}</span>`, cur === k ? '<span class="good">✓ aktiv</span>' : `<button class="sm" data-act="pspec" data-v="${p}|${k}">${cur ? 'Wechseln · ' + G.money(G.PSPEC_COST) : 'Wählen'}</button>`)).join('')}`;
}
// Bonus des Berufs für diesen Charakter: jetzt und bei 300
function perkLine(ch, p, has) {
  const P = G.PROF_PERK[p]; if (!P) return '';
  const now = G.fxDesc(G.perkFx(ch, p)), full = G.fxDesc(G.perkFx(ch, p, 1));
  return `<div class="perk small"><b>${P.n}</b> · ${has && (ch.prof[p] || 0) < 300 ? `${now} <span class="muted">· bei 300: ${full}</span>` : full}${P.gem ? '<span class="muted"> · findet Edelsteine</span>' : ''}</div>`;
}
const PROF_SHORT = { smith: 'Schmied', alch: 'Alchemie', ench: 'Verzaub.', jewel: 'Juwelier', tailor: 'Schneider', cook: 'Kochen' };
const CRAFTS = ['smith', 'alch', 'ench', 'jewel', 'tailor', 'cook'];
function viewProfs(ch) {
  const known = G.mainProfs(ch);
  // Hinweis auf „Fertigkeit steigern“ nur einmal: beim ersten Handwerk, das deutlich hinter der Stufe liegt
  const lagK = G.apOn(ch, 'skill') ? null : CRAFTS.find(k => ch.prof[k] !== undefined && ch.prof[k] < Math.min(G.profCap(ch, k), G.profTarget(ch)) - 25);
  const list =Object.entries(G.PROFS).map(([k, p]) => {
    const has = ch.prof[k] !== undefined, sec = !!p.sec;
    if (!has) return { has, sec, html: line(p.i, `<b>${p.n}</b><br><span class="small muted">${p.d.replace(/^Nebenberuf:\s*/, '')}</span>${perkLine(ch, k, false)}`, `<button class="sm" data-act="learn" data-v="${k}" ${(!sec && known.length >= 2) || G.acc.money < G.PROF_RANKS[0].cost ? 'disabled' : ''}>Lernen · ${G.money(G.PROF_RANKS[0].cost)}</button>`) };
    const rk = G.PROF_RANKS[G.profRank(ch, k)], cap = rk.max, nx = G.profNext(ch, k), skill = ch.prof[k];
    // Nächster Rang beim Lehrer: Hinweis + Knopf nur, wenn er gelernt werden kann
    const canTrain = nx && nx.okSkill && nx.okLvl;
    const rankTxt = !nx ? '<span class="good">Höchster Rang erreicht</span>'
      : canTrain ? `<span class="gold">Nächster Rang ${nx.r.n} lernbar</span>`
      : `Nächster Rang ${nx.r.n} ${!nx.okSkill ? `ab Fertigkeit ${nx.need}` : `ab Stufe ${nx.r.lvl}`}`;
    const tgt = G.profTarget(ch);
    return { has, sec, html: `<div class="pcard">
      <div class="zhead"><b>${p.i} ${p.n}</b><span class="small ${skill >= cap && nx ? 'bad' : 'muted'}">${rk.n}${skill >= cap && nx ? ' · Obergrenze' : ''}</span></div>
      ${bar('rep r' + G.profRank(ch, k), skill, cap, `${skill} / ${cap}`)}
      ${perkLine(ch, k, true)}
      <div class="small muted pinfo"><span>${rankTxt}${tgt && skill < tgt && !p.sec ? ` · <span class="nw" title="Bis zu dieser Fertigkeit (5 Punkte je Stufe) steigt der Beruf schneller.">Aufholen bis ${tgt}</span>` : ''}</span>${CRAFTS.includes(k) || canTrain ? '' : `<button class="linkbtn" data-act="unlearn" data-v="${k}">Verlernen</button>`}</div>
      ${k === lagK ? `<div class="small" style="margin-top:4px">💡 Dein Handwerk hinkt hinterher. Stelle Rezepte her oder lass es nebenbei üben: <button class="linkbtn" data-act="apSkill">Fertigkeit steigern einschalten</button></div>` : ''}
      ${CRAFTS.includes(k) || canTrain ? `<div class="btns" style="margin-top:6px">${CRAFTS.includes(k) ? `<button class="sm" data-act="recipes" data-v="${k}">📖 Rezepte</button>` : ''}${canTrain ? `<button class="sm pri" data-act="profTrain" data-v="${k}" ${nx.okGold ? '' : 'disabled'}>${nx.r.n} lernen · ${G.money(nx.r.cost)}</button>` : ''}<span class="grow"></span><button class="linkbtn" data-act="unlearn" data-v="${k}">Verlernen</button></div>` : ''}
      ${specRow(ch, k)}</div>` };
  });
  const recipes = {};
  const ROM = ['I', 'II', 'III', 'IV', 'V'], recF = UI.recF || 'all';
  const fChip = (v, n) => `<button class="${recF === v ? 'on' : ''}" data-act="recF" data-v="${v}">${n}</button>`;
  for (const p of CRAFTS) {
    if (ch.prof[p] === undefined) continue;
    const skill = ch.prof[p], cap = G.profCap(ch, p), nx = G.profNext(ch, p);
    // Fortschritt zum nächsten Rang
    const nextTxt = !nx ? (skill >= 300 ? '<span class="good">Meister. Alle Rezepte stehen dir offen.</span>' : `Höchster Rang · noch ${300 - skill} Punkte bis 300`)
      : !nx.okSkill ? `Nächster Rang <b>${nx.r.n}</b> ab Fertigkeit ${nx.need}, noch ${nx.need - skill} Punkte`
      : !nx.okLvl ? `Nächster Rang <b>${nx.r.n}</b> ab Stufe ${nx.r.lvl}`
      : `<span class="gold">Nächster Rang <b>${nx.r.n}</b> jetzt beim Lehrer lernbar (${G.money(nx.r.cost)})</span>`;
    // Bekannte Rezepte nach Fertigkeitsband gruppiert
    const known = G.RECIPES.filter(r => r.p === p && G.knows(ch, r.id));
    const show = known.filter(r => recF === 'all' || (recF === 'can' ? G.craftMax(ch, r.id) > 0 : G.skillChance(ch, r) > 0));
    const bands = {};
    show.forEach(r => { const b = Math.min(4, Math.floor((r.req - 1) / 60)); (bands[b] = bands[b] || []).push(r); });
    const curB = Math.min(4, Math.floor(Math.max(0, skill - 1) / 60));
    const openB = Math.max(...Object.keys(bands).map(Number).filter(b => bands[b].some(r => G.craftMax(ch, r.id) > 0)), curB);
    const row = r => {
      // Beim Aufholen sind auch Rezepte über der Fertigkeit schon machbar (dann orange statt rot)
      const max = G.craftMax(ch, r.id), cq = G.craftReq(ch, r), gap =skill < cq ? -1 : Math.max(0, skill - r.req);
      const col = gap < 0 ? 'lv-red' : gap < 25 ? 'lv-orange' : gap < 50 ? 'lv-yellow' : gap < 75 ? 'lv-green' : 'lv-grey';
      const upCh = Math.round(G.skillChance(ch, r) * 100);
      const upTxt = skill >= cap ? '' : `<span class="nw small ${upCh >= 100 ? 'lv-orange' : upCh >= 50 ? 'lv-yellow' : upCh ? 'lv-green' : 'muted'}">${upCh ? `▲ ${upCh} %` : 'kein ▲'}</span>`;
      const out = r.make ? `${r.make.q === 4 ? '<span class="q4">episch</span>' : G.craftMastered(ch, r) ? '<span class="q3">blau</span>' : '<span class="q2">grün</span>'}, Stufe ${G.craftIlvl(ch, r)}`
        : r.bag ? `Tasche, ${r.bag} Plätze` : r.slot ? `→ ${G.SLOT_N[r.slot]}${ch.eq[r.slot] ? '' : ' <span class="bad">(nichts angelegt)</span>'}` : r.mat ? `${r.qty || 1}× · Vorrat ${G.acc.mats[r.mat] || 0}` : '';
      const matTxt = Object.entries(r.mats).map(([k, n]) => { const h = G.acc.mats[k] || 0; return `<span class="mchip ${h >= n ? 'ok' : 'miss'}" title="${G.esc(G.matSource(k))}">${G.esc(G.MATS[k].n)} <b>${G.fmt(h)}/${n}</b></span>`; }).join('');
      const miss = Object.entries(r.mats).filter(([k, n]) => (G.acc.mats[k] || 0) < n).map(([k]) => G.matSource(k));
      const verb = r.slot ? (r.p === 'tailor' ? 'Aufnähen' : 'Verzaubern') : 'Herstellen';
      return `<div class="pnode rec${max ? ' can' : ''}"><span><b class="${col}">${r.n}</b> ${skill < r.req && skill >= cq ? '<span class="small good" title="Deine Fertigkeit liegt hinter deiner Stufe, darum geht das Rezept schon jetzt.">zum Aufholen</span>' : `<span class="small muted">ab ${r.req}</span>`} ${upTxt}<br><span class="small muted">→ ${out}</span>${miss.length && gap >= 0 ? `<br><span class="small muted">📍 ${[...new Set(miss)].map(G.esc).join(' · ')}</span>` : ''}</span><div class="mchips">${matTxt}</div>
        <span class="rbtn"><button class="sm" data-act="craft" data-v="${r.id}" ${max ? '' : 'disabled'}>${verb}</button>${max > 1 && !r.slot ? `<button class="sm" data-act="craftN" data-v="${r.id}|${Math.min(5, max)}">×${Math.min(5, max)}</button>${max > 5 ? `<button class="sm" data-act="craftN" data-v="${r.id}|${max}">Alle ${max}</button>` : ''}` : ''}</span></div>`;
    };
    // Stufen als Umschalter statt aufklappender Gruppen; mit Filter stehen alle passenden untereinander
    const bl = Object.keys(bands).map(Number).sort((a, b) => b - a), selB = UI.recB && bl.includes(UI.recB[p]) ? UI.recB[p] : bl.includes(openB) ? openB : bl[0];
    const bandHead = b => { const nCan = bands[b].filter(r => G.craftMax(ch, r.id) > 0).length; return `<div class="kvh">Stufe ${ROM[b]} <span class="muted">· Fertigkeit ${b * 60 + 1}–${b * 60 + 60}</span>${nCan ? ` <span class="good">· ${nCan} herstellbar</span>` : ''}</div>`; };
    const groups = !bl.length ? '' : recF !== 'all' ? bl.map(b => bandHead(b) + bands[b].sort((x, y) => y.req - x.req).map(row).join('')).join('')
      : (bl.length > 1 ? `<div class="seg mini recband">${bl.slice().reverse().map(b => `<button class="${b === selB ? 'on' : ''}" data-act="recB" data-v="${p}|${b}">${ROM[b]}${bands[b].some(r => G.craftMax(ch, r.id) > 0) ? ' <b class="good">●</b>' : ''}</button>`).join('')}</div>` : '') + bandHead(selB) + bands[selB].sort((x, y) => y.req - x.req).map(row).join('');
    // Berufslehrer: Rezepte zum Kaufen
    // Berufslehrer: Rezepte zum Kaufen, aufgebaut wie der Lehrer der Fähigkeiten
    const allOff = G.recipeOffer(ch, p), offer = allOff.slice(0, 8), tot = G.recipeTotal(ch, p);
    const nLearn = allOff.filter(r => skill >= G.craftReq(ch, r)).length;
    const shop = `<div class="panel ${nLearn ? 'teach' : ''}">${h3('Lehrer')}${allOff.length ? `<div class="unit"><span class="small">${nLearn ? `<b>${nLearn} ${nLearn === 1 ? 'neues Rezept' : 'neue Rezepte'}</b>${tot ? ` für ${G.money(tot)}` : ''}<br><span class="muted">${G.acc.money >= tot ? 'Du kannst sie jetzt lernen.' : 'Dafür reicht dein Gold noch nicht.'}</span>` : `<span class="muted">Das nächste Rezept gibt es ab Fertigkeit ${Math.min(...allOff.map(r => G.craftReq(ch, r)))}.</span>`}</span>${nLearn && tot ? `<button class="pri" data-act="recipeAll" data-v="${p}" ${G.acc.money >= tot ? '' : 'disabled'}>Alle lernen</button>` : ''}</div>
      <div class="kvh">Rezepte einzeln</div>
      ${offer.map(r => { const ok = skill >= G.craftReq(ch, r), c = G.recipeCost(r); return `<div class="srow" style="align-items:center"><span class="${ok ? '' : 'muted'}">${r.n}<br><span class="small muted">ab Fertigkeit ${G.craftReq(ch, r)}</span></span><button class="sm" data-act="recipeBuy" data-v="${r.id}" ${ok && G.acc.money >= c ? '' : 'disabled'}>${c ? G.money(c) : 'Gratis'}</button></div>`; }).join('')}
      ${allOff.length > offer.length ? `<div class="small muted">und ${allOff.length - offer.length} weitere</div>` : ''}`
      : `<div class="small good">✓ Du kennst alle Rezepte deines Rangs.${nx ? ' <span class="muted">Weitere gibt es mit dem nächsten Rang.</span>' : ''}</div>`}</div>`;
    // Bestes Rezept zum Steigern: herstellbar, höchste Chance, bei Gleichstand das anspruchsvollere
    const best = skill >= cap ? null : known.filter(r => G.craftMax(ch, r.id) > 0 && G.skillChance(ch, r) > 0 && !r.slot).sort((a, b) => G.skillChance(ch, b) - G.skillChance(ch, a) || b.req - a.req)[0];
    const bestN = best ? G.craftMax(ch, best.id) : 0;
    const bestBox = skill >= cap || !known.length ? '' : best
      ? `<div class="unit bestrec"><span class="small">▲ <b>Zum Steigern:</b> ${G.esc(best.n)} <span class="lv-orange">${Math.round(G.skillChance(ch, best) * 100)} %</span><br><span class="muted">${bestN}× herstellbar</span></span><button class="sm pri" data-act="craftN" data-v="${best.id}|${bestN}">${bestN > 1 ? `Alle ${bestN}` : 'Herstellen'}</button></div>`
      : `<div class="small muted bestrec">▲ ${ch.inv.length >= G.capacity(ch) ? 'Deine Taschen sind voll. Schaffe Platz, dann kannst du wieder herstellen.' : 'Gerade bringt kein herstellbares Rezept Fertigkeit. Sammle Rohstoffe oder lerne neue Rezepte.'}</div>`;
    recipes[p] = secs('rec' + p, [['Rezepte', `<div class="panel">${h3(G.PROFS[p].n, G.PROF_RANKS[G.profRank(ch, p)].n)}
      ${bar('rep r' + G.profRank(ch, p), skill, cap, `${skill} / ${cap}`)}
      <div class="small" style="margin:4px 0 6px">${nextTxt}</div>${bestBox}
      ${known.length ? `<div class="seg" style="margin-bottom:6px">${fChip('all', 'Alle')}${fChip('can', 'Herstellbar')}${fChip('skill', '▲ Bringt Fertigkeit')}</div>` : ''}
      ${groups || `<div class="small muted">${known.length ? 'Kein Rezept passt zum Filter.' : 'Noch keine Rezepte.'}</div>`}</div>`], ['Lehrer', shop, nLearn ? `● ${nLearn} ${nLearn === 1 ? 'neues Rezept' : 'neue Rezepte'}` : 'nichts Neues']]);
  }
  // Gelernte Berufe oben, die übrigen eingeklappt
  const apN = Object.keys(G.AUTOPROF).filter(k => G.apOn(ch, k)).length;
  const autoPanel = Object.keys(ch.prof).length ? `<div class="panel">${h3('Automatik', apN ? `${apN} von ${Object.keys(G.AUTOPROF).length} an` : 'ausgeschaltet')}
    ${Object.entries(G.AUTOPROF).map(([k, x]) => setRow(AP_ICON[k] || '⚒️', x.n, x.d, `<input type="checkbox" class="sw" data-act-change="autoProf" value="${k}" ${G.apOn(ch, k) ? 'checked' : ''}>`, 1)).join('')}
    <div class="small muted" style="margin-top:8px">Gilt nur für ${G.esc(ch.name)} und läuft außerhalb von Kämpfen, solange du spielst.</div></div>` : '';
  const mine = list.filter(x => x.has && !x.sec).map(x => x.html).join('') || `<div class="unit"><span class="small muted">Noch kein Hauptberuf erlernt. Du kannst zwei lernen.</span><button class="pri" data-act="sheet" data-v="Beruf lernen">Beruf wählen</button></div>`;
  const rest = list.filter(x => !x.has && !x.sec).map(x => x.html).join('');
  const side = list.filter(x => x.sec).map(x => x.html).join('');
  // Auftragstafel
  G.ordersFill(ch);
  const O = G.acc.orders, nowT = Date.now();
  const orders = O.list.map(o => {
    const have = G.acc.mats[o.mat] || 0, ok = have >= o.n, r = G.orderReward(ch, o);
    return line(o.craft ? G.PROFS[o.p].i : MAT_ICON[G.MATS[o.mat].cat] || '📦', `<b>${o.n}× ${G.esc(G.MATS[o.mat].n)}</b> <span class="small ${ok ? 'good' : 'muted'}">${have}/${o.n}</span><br><span class="small muted">${o.craft ? `Herstellen mit ${G.PROFS[o.p].n}` : 'Rohstoff'}</span><br><span class="small">${G.money(r.gold)} · +${r.rep} Ruf</span>`,
      `<span class="nw"><button class="sm ${ok ? 'pri' : ''}" data-act="orderGo" data-v="${o.mat}" ${ok ? '' : 'disabled'}>Abliefern</button> <button class="sm" data-act="orderDrop" data-v="${o.mat}" title="Auftrag ablehnen" aria-label="Auftrag ablehnen">✕</button></span>`);
  }).join('') + (O.next || []).filter(x => x > nowT).sort((a, b) => a - b).map(x => `<div class="srow muted"><span>Neuer Auftrag</span><span>in ${G.dur((x - nowT) / 1000)}</span></div>`).join('');
  const orderPanel = `<div class="panel">${h3('Aufträge', `${O.list.filter(o => (G.acc.mats[o.mat] || 0) >= o.n).length ? '<b class="gold">abgabebereit</b> · ' : ''}${O.done || 0} erfüllt`)}${orders || '<div class="small muted">Gerade keine Aufträge.</div>'}</div>`;
  const crafts = CRAFTS.filter(p => ch.prof[p] !== undefined);
  if (!crafts.length) UI.sub.profs = 'all';
  if (!crafts.includes(UI.recP)) UI.recP = crafts[0];
  const head = crafts.length ? subTabs('profs', [['all', '⚒️ Berufe'], ['rec', '📖 Rezepte']]) : '';
  if (UI.sub.profs === 'rec') return head + (crafts.length > 1 ? `<div class="seg setseg recsel">${crafts.map(p => `<button class="${UI.recP === p ? 'on' : ''}" data-act="recipes" data-v="${p}">${G.PROFS[p].i} ${PROF_SHORT[p] || G.PROFS[p].n}</button>`).join('')}</div>` : '') + recipes[UI.recP];
  // Ungelernte Hauptberufe stehen in einem eigenen Fenster statt in einer aufklappbaren Liste
  const free = 2 - known.length;
  return head + secs('profs', [['Hauptberufe', `<div class="panel">${h3('Hauptberufe', `${known.length}/2`)}${mine}</div>`],
    rest && ['Beruf lernen', `<div class="panel">${h3(free > 0 ? 'Beruf lernen' : 'Andere Berufe', free > 0 ? `${free} ${free === 1 ? 'Platz' : 'Plätze'} frei` : 'beide Plätze belegt')}${free > 0 ? '' : '<div class="small muted" style="margin-bottom:4px">Um einen anderen zu lernen, verlerne erst einen deiner Hauptberufe.</div>'}${rest}</div>`, free > 0 ? `● ${free} ${free === 1 ? 'Platz' : 'Plätze'} frei` : 'zum Ansehen'],
    ['Nebenberufe', `<div class="panel">${h3('Nebenberufe', 'zählen nicht zum Limit')}${side}</div>`, `${list.filter(x => x.sec && x.has).length} von ${list.filter(x => x.sec).length} gelernt`], ['Aufträge', orderPanel], ['Automatik', autoPanel, apN ? `${apN} von ${Object.keys(G.AUTOPROF).length} an` : 'aus']]) + `${help([
      ['Berufe', 'Sammler arbeiten beim Kämpfen, Angler auf Reisen und in der Rast. Tränke, Elixiere, Wetzsteine und Essen nutzt dein Held von selbst.'],
      ['Bonus', 'Jeder Beruf stärkt den Helden, der ihn beherrscht, voll ab Fertigkeit 300. Hergestelltes können alle deine Helden nutzen.'],
      ['Ränge', `${G.PROF_RANKS.map(r => `${r.n} bis ${r.max} (ab Stufe ${r.lvl}, ${G.money(r.cost)})`).join(' · ')}. Der nächste Rang ist 25 Punkte vor der Obergrenze lernbar.`],
      ['Aufholen', 'Liegt ein Beruf hinter deiner Stufe (5 Punkte je Stufe), gehen Rezepte bis zu 60 Punkte über deiner Fertigkeit, und jeder Erfolg bringt bis zu 3 Punkte. So passen die Rohstoffe deiner Gebiete auch zu einem späten Einstieg.'],
      ['Aufträge', 'Händler suchen Waren und Rohstoffe. Selbst Hergestelltes bringt deutlich mehr Gold und Ruf. Nach einem erfüllten Auftrag folgt in 2 Std. ein neuer.']
    ])}`;
}
