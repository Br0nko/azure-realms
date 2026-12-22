// Fenster Ruhm: Wiedergeburt, Ruhm (mit Ruf, Erfolgen und Statistik), Sammlung
function viewFame(ch) {
  const tabs = [['prestige', '✦ Wiedergeburt' + (ch.level >= G.MAX_LEVEL && G.endGoals(ch).rec.id === 'reb' ? '<span class="dot"></span>' : '')], ['glory', '🌟 Ruhm' + (G.fameChOpen() ? '<span class="dot"></span>' : '')], ['curio', '🏺 Sammlung']];
  if (!{ prestige: 1, glory: 1, curio: 1 }[UI.sub.fame]) UI.sub.fame = 'glory';
  return subTabs('fame', tabs) + { prestige: viewPrestige, glory: viewGlory, curio: viewCurio }[UI.sub.fame](ch);
}
// Ruhm: eine gemeinsame Stufe aus Sagen, Relikten, Sammlung, Meisterschaft, Vermächtnis, Prüfungen, Erfolgen und Turm
function viewGlory(ch) {
  const pts = G.famePts(), lv = G.fameLv(), per = G.FAME.per, into = Math.max(0, pts - lv * per), nx = G.fameNext(), src = G.fameSources(), got = G.FAME_M.filter(m => lv >= m.lv).length, chOpen = G.fameChOpen();
  const bar = (n, c) => `<div class="fill"><div style="width:${pct(n, c)}%"></div></div>`;
  const prog = `<div class="panel">${h3(`Ruhm-Stufe ${lv}`, `${into}/${per} bis Stufe ${lv + 1}`)}${bar(into, per)}
    <div class="small">Jede Stufe: <span class="gold">+1 % Erfahrung und Gold</span> für alle Helden.</div>
    ${nx ? `<div class="small">Nächster Meilenstein auf Stufe ${nx.lv}: <b class="gold">${nx.n}</b>, ${G.fameMsDesc(nx)}</div>` : '<div class="small good">Alle Meilensteine erreicht.</div>'}
    <div class="btns">${chOpen ? '<button class="sm pri" data-act="sheet" data-v="Meilensteine">Meilenstein wählen</button>' : ''}<button class="sm" data-act="permFx">✦ Alle Dauerboni</button></div></div>`;
  const srcP = `<div class="panel">${h3('Woher Ruhm kommt', `${pts} von ${G.fameMax()}`)}${src.map(s => `<div class="curow" data-act="goSub" data-v="${s.go}">${line(s.i, `<b>${s.n}</b> <span class="${s.p >= s.max ? 'good' : 'muted'}">${s.p}/${s.max}</span><br><span class="small muted">${s.d}</span>`, '<span class="chev">›</span>')}</div>`).join('')}</div>`;
  const msRow = m => {
    if (m.pick >= 0 && lv >= m.lv) { const c = (G.acc.fameCh || {})[m.lv]; return pick(`${m.n} <span class="small muted">Stufe ${m.lv}</span>`, c >= 0 ? G.fameMsDesc(m) : G.MILE[m.pick].map(o => `${o.n}: ${G.fxDesc(o.fx)}`).join('<br>'), G.MILE[m.pick].map((o, i) => [c === i, 'fameCh', `${m.lv}|${i}`, `${o.i} ${o.n}`]), c >= 0 ? '' : 'open'); }
    return line(lv >= m.lv ? '✅' : '🔒', `<b>${m.n}</b> <span class="small muted">Stufe ${m.lv}</span><br><span class="small ${lv >= m.lv ? 'good' : 'muted'}">${G.fameMsDesc(m)}</span>`);
  };
  const ms = `<div class="panel">${h3('Meilensteine', chOpen ? `<b class="gold">${chOpen} zu wählen</b>` : `${got} von ${G.FAME_M.length}`)}${G.FAME_M.map(msRow).join('')}</div>`;
  const repS = G.REPS.reduce((s, r) => s + (G.repInfo(r.id).r >= 4 ? 1 : 0), 0), achN = G.achList().filter(a => G.acc.ach[a.id]).length;
  return tiles([[lv, 'Ruhm-Stufe'], [G.fmt(pts), 'Ruhmpunkte'], [`${got}/${G.FAME_M.length}`, 'Meilensteine']]) + secs('glory', [
    ['Stufe', prog],
    ['Meilensteine', ms, chOpen ? `● ${chOpen} zu wählen` : `${got} von ${G.FAME_M.length}`], ['Quellen', srcP, `${pts} Punkte`],
    ['Ruf', repHtml(ch), `${repS} von ${G.REPS.length} ehrfürchtig`], ['Erfolge', achHtml(ch), `${achN} von ${G.achList().length}`], ['Statistik', statPanel(ch), 'Zahlen und Rekorde']
  ]) + help([
    ['Ruhm', `Heldensagen, Relikte, Sammlung, Gebietsmeisterschaft, Vermächtnis, Prüfungen, Erfolge, Ruf und Turm geben Ruhmpunkte. Je ${per} Punkte steigt die Ruhm-Stufe. Sie gilt für alle Helden und bleibt nach einer Wiedergeburt.`],
    ['Meilensteine', 'Bestimmte Stufen schalten etwas frei: mehr Taschenplätze, weitere Reliktplätze, eine günstigere Werkstatt oder mehr Schaden und Gesundheit. Auf vier Stufen wählst du selbst eine von drei Wirkungen und kannst sie jederzeit ändern.'],
    ['Ruf', 'Ruf verdienst du mit Siegen, Quests und Kopfgeldern, Bosse bringen am meisten. Ab Respektvoll gibt er Ruhm und macht Bestellungen in der Werkstatt günstiger.'],
    ['Ahnenbaum', 'Die oberen Ahnen öffnen sich erst ab einer bestimmten Ruhm-Stufe.']
  ]);
}
// Sammlung: Stücke aus Truhen, jedes Stück und jede volle Sammlung gibt Ruhm
function viewCurio() {
  const have = Object.keys(G.curios()).filter(id => G.CURIO[id]).length, full = G.CURIO_SETS.filter(G.curioDone).length, F = G.FAME;
  const top = `<div class="panel">${h3('Sammlung', `${have} von ${G.CURIO_N} Stücken`)}${fillBar(have, G.CURIO_N)}
    <div class="small"><span class="gold">🌟 +${have * F.curio + full * F.set} Ruhm</span> <span class="muted">· +${F.curio} je Stück, +${F.set} je volle Sammlung</span></div>
    <div class="btns"><button class="sm" data-act="goSub" data-v="fame|glory">🌟 Zum Ruhm</button></div></div>`;
  const rows = G.CURIO_SETS.map(S => {
    const k = G.curioCount(S), n = S.items.length, ok = k >= n, where = S.z ? G.chestPlace(S.z) : S.id === 'heimat' ? 'Startgebiete' : 'Dungeons und Raids';
    return `<div class="curow" data-act="curioSet" data-v="${S.id}">${line(S.i, `<b>${S.n}</b> <span class="${ok ? 'good' : 'muted'}">${k}/${n}</span><br><span class="small ${ok ? 'good' : 'gold'}">${ok ? '✓ ' : ''}🌟 +${G.FAME.set} Ruhm</span><br><span class="small muted">📍 ${where}</span>`, '<span class="muted">›</span>')}</div>`;
  }).join('');
  return top + `<div class="panel">${h3('Sammlungen', `${full} von ${G.CURIO_SETS.length} vollständig`)}${rows}</div>` + help([
    ['Woher', 'Sammelstücke stecken in Truhen. Jede Truhe stammt aus dem Gebiet oder Dungeon, in dem du sie findest, und enthält nur Stücke von dort.'],
    ['Truhen', 'Holztruhen enthalten selten ein Stück, Silbertruhen oft, Goldtruhen fast immer. Fehlende Stücke kommen bevorzugt. Doppelte kauft ein Sammler gegen Gold.'],
    ['Dungeons', 'Nach einem vollständigen Durchgang steht manchmal eine Truhe im Schatzraum, mit Beute des Dungeons und seiner Trophäe. Auf höheren heroischen Stufen öfter, im Raid immer.'],
    ['Für immer', 'Die Sammlung gehört allen Helden und bleibt nach einer Wiedergeburt.']
  ]);
}
// Ahnenbaum: Symbole und Gruppen
const PT_ICON = { xp: '📖', gold: '🪙', rest: '🍞', gather: '🧺', drop: '🍀', power: '⚔️', vigor: '❤️', offline: '🌙', stats: '💪', bags: '🎒', start: '🚀', craft: '⚒️', ride: '🐎', tower: '🗼', heir2: '🏺', offline2: '💤', bags2: '👜', power2: '🔥' };
const PT_GROUP = [['Kampf', ['power', 'vigor', 'stats', 'power2', 'tower']], ['Fortschritt', ['xp', 'start', 'heir2', 'rest', 'ride', 'offline', 'offline2']], ['Beute & Besitz', ['gold', 'drop', 'gather', 'craft', 'bags', 'bags2']]];
const HEIR_ICON = { shoulder: '🦺', chest: '👕', weapon: '⚔️', trinket: '🔮' };
// Was bei der Wiedergeburt bleibt und was verloren geht (Ansicht und Bestätigung)
const rebirthLists = () => `<div class="rebx"><div><b class="good">✓ Bleibt</b><span>Gold und Materialien</span><span>Bank und Erbstücke</span><span>Reittier</span><span>Paragon und Turm-Rekord</span><span>Ruf, Erfolge, Vermächtnis</span><span>Truhen und Sammlung</span><span>Ruhm und Relikte</span><span>Dein Bild in der Ahnenhalle</span></div>
    <div><b class="bad">✕ Wird zurückgesetzt</b><span>Stufe und alle Talente</span><span>Angelegte Ausrüstung</span><span>Taschen samt Inhalt</span><span>Quests und Sagen</span><span>Offene Belohnungen</span><span>Ränge beim Lehrer</span></div></div>`;
function rebirthNext(ch) {
  const n = (ch.prestige || 0) + 1;
  return `<div class="small muted">Nach der ${n}. Wiedergeburt: Gegner haben insgesamt +${Math.round(G.PR_STEP * 100 * n)} % Gesundheit und +${Math.round(G.PR_STEP_DMG * 100 * n)} % Schaden, Beute hat +${2 * n} Itemlevel (in Dungeons +${3 * n}).</div>`;
}
// Klassen-Vermächtnis: je Klasse auf Stufe 60 ein Bonus für alle
function legacyPanel() {
  const L = G.acc.legacy, n = Object.keys(G.LEGACY).filter(c => L[c]).length;
  return `<div class="panel">${h3('Klassen-Vermächtnis', `${n}/9 · für alle Helden`)}${Object.entries(G.LEGACY).sort((a, b) => !!L[b[0]] - !!L[a[0]]).map(([c, l]) => {
    const top = G.acc.chars.filter(x => x.cls === c).reduce((m, x) => Math.max(m, x.maxLevel || x.level), 0);
    return line(CLS_ICON[c], `<b style="color:${G.CLASSES[c].c}">${G.CLASSES[c].n}</b> <span class="small muted">${l.n}</span><br><span class="small ${L[c] ? 'gold' : 'muted'}">🌟 +${G.FAME.legacy} Ruhm</span>`, L[c] ? '<span class="good">✓ erhalten</span>' : `<span class="small muted">${top ? `Stufe ${top}/${G.MAX_LEVEL}` : `ab Stufe ${G.MAX_LEVEL}`}</span>`, L[c] ? 'own' : '');
  }).join('')}</div>`;
}
// Erbstücke, Vermächtnis und Prüfungen: Abschnitte im Reiter Wiedergeburt
function heirPanel(ch) {
  const heirN = G.HEIRLOOMS.filter(h => G.acc.heir[h.id]).length, hxp = G.HEIR_XP + 5 * (G.acc.ptree.heir2 || 0), pp = G.acc.pp;
  return `<div class="panel">${h3('Erbstücke', `${heirN}/${G.HEIRLOOMS.length} · für alle Helden`)}
      ${G.HEIRLOOMS.map(h => { const own = !!G.acc.heir[h.id]; return `<div class="shoprow ${own ? 'own' : ''}"><span class="eqic">${HEIR_ICON[h.cat]}</span><span class="eqtx"><b>${h.n}</b><br><span class="small muted">${{ shoulder: 'Schultern', chest: 'Brust', weapon: 'Waffe deiner Klasse', trinket: 'Schmuckstück' }[h.cat]} · +${hxp} % Erfahrung</span></span><span class="eqlv">${own ? (G.hasHeirloom(ch, h.id) ? '<span class="good">✓ erhalten</span>' : `<button class="sm" data-act="heirGet" data-v="${h.id}">Abholen</button>`) : `<button class="sm ${pp >= h.cost ? 'pri' : ''}" data-act="heirBuy" data-v="${h.id}" ${pp < h.cost ? 'disabled' : ''} title="Kosten in Ahnenpunkten">${h.cost} ✦</button>`}</span></div>`; }).join('')}</div>`;
}
// Der Weg auf Stufe 60 in drei Schritten
function endPathHtml(ch) {
  const P = G.endPath(ch);
  return `<div class="kvh">Dein Weg auf Stufe 60</div>${P.steps.map((s, i) => `<div class="srow endst ${i === P.at ? 'now' : ''}" ${s.list.length ? `data-act="goSub" data-v="${s.go}"` : ''}><span>${s.ok ? '✅' : s.i} ${i === P.at ? `<b>${s.n}</b>` : s.n}</span><span class="small tar">${s.list.length ? s.list.map(x => `<span class="${x.ok ? 'good' : 'muted'}">${x.ok ? '✓' : '○'} ${x.d.n}</span>`).join('<br>') : 'jederzeit, Rekorde bringen mehr'}</span></div>`).join('')}`;
}
// Ahnenhalle: ein Bild je früherem Leben, das jüngste zuerst
function hallPanel() {
  const H = (G.acc.hall || []).slice().reverse();
  if (!H.length) return `<div class="panel">${h3('Ahnenhalle')}<div class="small muted">Noch hängt hier kein Bild. Mit jeder Wiedergeburt kommt eines dazu und erzählt von dem Leben, das zu Ende ging.</div></div>`;
  return `<div class="panel">${h3('Ahnenhalle', `${H.length} Leben`)}${H.map(x => {
    const C = G.CLASSES[x.c] || {}, R = G.RACES[x.r] || {}, S = x.s.map(G.hallSaga).filter(Boolean);
    return `<div class="hallc"><span class="port">${CLS_ICON[x.c] || '✦'}</span><div class="eqtx"><b style="color:${C.c}">${G.esc(x.n)}</b> <span class="small muted">${x.no}. Leben · ${R.n} ${C.n}</span>
      <div class="small gold">${G.esc(x.d)}</div>
      ${x.it ? `<div class="small"><span class="q${x.it.q}">${G.esc(x.it.n)}</span> <span class="muted">iLvl ${x.it.il}</span></div>` : ''}
      ${S.map(s => `<div class="small">${s.i} ${G.esc(s.n)}${s.t ? `: <span class="lore">${G.esc(s.t)}</span>` : ''}</div>`).join('')}
      <div class="small muted">${[x.dur >= 60 ? `${G.dur(x.dur)} gespielt` : '', x.k >= 0 ? `${G.fmt(x.k)} Siege` : '', x.nem ? `${x.nem} ${x.nem === 1 ? 'Erzfeind' : 'Erzfeinde'} besiegt` : '', new Date(x.t).toLocaleDateString('de-DE')].filter(Boolean).join(' · ')}</div></div></div>`;
  }).join('')}</div>`;
}
function viewPrestige(ch) {
  const can = ch.level >= G.MAX_LEVEL, rank = ch.prestige || 0, pts = G.prestigePoints(ch), tot = G.acc.ppTotal || 0, pp = G.acc.pp;
  const parts = G.prestigeParts(ch), recs = parts.rec.filter(r => r.pts).map(r => `${r.n} ${r.best}: +${r.pts}`).join(' · ');
  const isLocked = p => !(G.acc.ptree[p.id] > 0) && ((p.need && tot < p.need) || (p.fame && G.fameLv() < p.fame));
  const needTxt = p => `ab ${p.need} ✦${p.fame ? ` und Ruhm-Stufe ${p.fame}` : ''}`;
  const node = p => {
    const r = G.acc.ptree[p.id] || 0, full = r >= p.max, cost = G.ptCost(p);
    return `<div class="shoprow ptn ${full ? 'own' : ''}"><span class="eqic">${PT_ICON[p.id] || '✦'}</span>
      <span class="eqtx"><b>${p.n}</b> <span class="muted small">${r}/${p.max}</span><br><span class="small">${r ? `<span class="gold">${G.fxDesc(p.fx, r)}</span>${full ? '' : `<span class="muted"> · nächster Rang ${G.fxDesc(p.fx)}</span>`}` : `<span class="muted">${G.fxDesc(p.fx)} pro Rang</span>`}</span>
        </span>
      <span class="eqlv">${full ? '<span class="good">✓ voll</span>' : `<button class="sm" data-act="ptUp" data-v="${p.id}" ${pp < cost ? 'disabled' : ''} title="Kosten in Ahnenpunkten">${cost} ✦</button>`}</span></div>`;
  };
  // Ahnenbaum in drei Gruppen zum Umschalten; ● zeigt, wo du gerade etwas kaufen kannst
  const gl = PT_GROUP.map(([n, ids]) => [n, ids.map(id => G.PTREE_MAP[id]).filter(p => p && !isLocked(p))]), gi = Math.min(UI.ptG || 0, gl.length - 1);
  const buyable = l => l.some(p => (G.acc.ptree[p.id] || 0) < p.max && pp >= G.ptCost(p));
  const groups = `<div class="seg ptseg">${gl.map(([n, l], i) => `<button class="${i === gi ? 'on' : ''}" data-act="ptG" data-v="${i}">${n}${buyable(l) ? ' <b class="gold">●</b>' : ''}</button>`).join('')}</div>${gl[gi][1].map(node).join('')}`;
  const locked = G.PTREE.filter(isLocked), nxt = locked[0];

  return `${tiles([[rank, rank === 1 ? 'Wiedergeburt' : 'Wiedergeburten'], [`${G.fmt(pp)} ✦`, 'Freie Ahnenpunkte'], [`${G.fmt(tot)} ✦`, 'Insgesamt gesammelt']])}
    ${secs('prestige', [['Wiedergeburt', `<div class="panel"><h3>Wiedergeburt</h3>
      <div class="unit"><span>Du bekämst jetzt</span><b class="gold rebpts">+${pts} ✦</b></div>
      <div class="small muted">${parts.base} Grundwert · ${parts.dun} Dungeons · ${parts.raid} Bosse · ${parts.recSum} Rekorde</div>${recs ? `<div class="small gold">${recs}</div>` : ''}
      ${can ? endPathHtml(ch) + '<button class="pri wide" data-act="rebirth">✦ Wiedergeburt …</button>' : `<div class="mt8">${bar('xp', ch.level, G.MAX_LEVEL, `Stufe ${ch.level} von ${G.MAX_LEVEL}`)}</div>`}
      ${can ? '' : rebirthLists() + rebirthNext(ch)}</div>`], ['Erbstücke', heirPanel(ch), `${G.HEIRLOOMS.filter(h => G.acc.heir[h.id]).length} von ${G.HEIRLOOMS.length}`], ['Vermächtnis', legacyPanel(), `${Object.keys(G.LEGACY).filter(c => G.acc.legacy[c]).length} von 9`], ['Ahnenhalle', hallPanel(), `${(G.acc.hall || []).length} Leben`], ['Prüfungen', trialPanel(ch), `${Object.keys(G.TRIALS).filter(id => (G.acc.trials || {})[id]).length} von ${Object.keys(G.TRIALS).length}`], ['Ahnenbaum', `<div class="panel">${h3('Ahnenbaum', 'für alle Helden')}${groups}
      ${nxt ? `<div class="kvh">Später</div><div class="small muted">Als Nächstes <b>${nxt.n}</b>, ${needTxt(nxt)} (jetzt ${tot} ✦, Ruhm-Stufe ${G.fameLv()})</div><div class="fill mt4 mb4"><div style="width:${pct(tot, nxt.need)}%"></div></div>` : ''}</div>`],
      locked.length && ['Weitere Ahnen', `<div class="panel">${h3('Weitere Ahnen', 'öffnen sich mit gesammelten ✦ und Ruhm')}${locked.map(p => `<div class="srow"><span>${PT_ICON[p.id] || '✦'} ${p.n}<br><span class="small muted">${G.fxDesc(p.fx)} pro Rang</span></span><b class="small muted tar">${needTxt(p)}</b></div>`).join('')}</div>`, `${locked.length} noch verschlossen`]])}${help([
      ['Wiedergeburt', `Ab Stufe ${G.MAX_LEVEL} beginnt dein Held von vorn und erhält Ahnenpunkte ✦, mehr für jede frühere Wiedergeburt, jeden besiegten Boss und jeden neuen Rekord. Was bleiben soll, gehört in die Bank.`],
      ['Prüfungen', `Wähle bei der Wiedergeburt eine Erschwernis. Wer damit Stufe 60 erreicht, bekommt +${G.FAME.trial} Ruhm für alle Helden.`],
      ['Vermächtnis', `Erreicht eine Klasse Stufe ${G.MAX_LEVEL}, gibt das +${G.FAME.legacy} Ruhm für alle Helden.`],
      ['Erbstücke', 'Einmal freigeschaltet, trägt sie jeder Held, auch neue. Sie wachsen mit.']
    ])}`;
}
// Ruf: vier Abschnitte bis „Ehrfürchtig“, darunter die Belohnungen
const REP_S = { wild: 'Wildnis', dawn: 'Morgenwacht', silver: 'Silberwacht', ember: 'Glut' };
const REP_GO = { wild: ['zone', 'Gebieten'], dawn: ['zone', 'Gebieten'], silver: ['dungeon', 'Dungeons'], ember: ['raid', 'Raids'] };
function repHtml(ch) {
  const cur = G.repFor(ch), R = G.REP_RANKS;
  const list = G.REPS.map(r => {
    const x = G.repInfo(r.id), go = REP_GO[r.id];
    const seg = [1, 2, 3, 4].map(i => `<div><div style="width:${x.r >= i ? 100 : x.r === i - 1 ? pct(x.cur, x.need) : 0}%"></div></div>`).join('');
    const perk = (rk, t) => `<div class="${x.r >= rk ? 'on' : ''}"><span>${x.r >= rk ? '✓' : '○'} ${R[rk][1]}</span><span>${t}</span></div>`;
    return `<div class="panel repcard ${cur === r.id ? 'cur' : ''}"><div class="rephead"><span class="eqic">${r.i}</span><span class="eqtx"><b>${r.n}</b><br><span class="small muted">${r.d}</span></span><span class="eqlv"><b class="rr${x.r}">${x.n}</b>${cur === r.id ? '<span class="pill gold">sammelst du gerade</span>' : `<button class="linkbtn" data-act="goSub" data-v="map|${go[0]}">Zu den ${go[1]} ›</button>`}</span></div>
      <div class="seg4">${seg}</div>
      <div class="unit small muted"><span>${x.r < 4 ? `Noch ${G.fmt(x.need - x.cur)} bis ${R[x.r + 1][1]}` : 'Höchster Rang erreicht'}</span><span>${x.r < 4 ? `${G.fmt(x.cur)} / ${G.fmt(x.need)}` : ''}</span></div>
      <div class="perks">${perk(2, G.fxDesc(r.fx))}${perk(3, `Bestellungen −${G.REP_OFF[3]} % Gold · 🌟 +${G.FAME.rep3} Ruhm`)}${perk(4, `Bestellungen −${G.REP_OFF[4]} % Gold · 🌟 +${G.FAME.rep4 - G.FAME.rep3} Ruhm`)}</div>
      <div class="small muted">Gilt für: ${r.slots.map(k => G.CAT_N[k]).join(', ')}</div>
      <button class="sm wide" data-act="goSub" data-v="shop|work">⚒️ Zur Werkstatt ›</button></div>`;
  });
  return list.join('');
}
// Ein Erfolg als Zeile (Fortschrittsbalken, solange er offen ist)
function achRow(a) {
    const t = G.acc.ach[a.id], p = t ? null : G.achProg(a);
    return `<div class="shoprow ach ${t ? 'own' : ''}"><span class="eqic">${G.achCat(a).i}</span><span class="eqtx"><b>${a.n.replace('⭐ ', '')}</b><br><span class="small muted">${a.d}</span>${p && p[1] > 1 ? `<div class="qprog"><div class="fill"><div style="width:${pct(p[0], p[1])}%"></div></div><span class="small muted">${p[2] ? p[2](p[0]) : G.fmt(p[0])} / ${p[2] ? p[2](p[1]) : G.fmt(p[1])}</span></div>` : ''}</span>
      <span class="eqlv"><b class="${t ? 'gold' : 'muted'}">${t ? '✓ ' : ''}🌟 ${G.achFame(a)}</b><span class="small muted">${t ? (t > 1 ? new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) : '') : 'Punkte'}</span></span></div>`;
}
// Alle Erfolge einer Kategorie im kleinen Fenster, offene zuerst
function achCatHtml(id) {
  const c = G.ACH_CATS.find(c => c.id === id), got = G.acc.ach, l = G.achList().filter(a => G.achCat(a) === c), d = l.filter(a => got[a.id]).length;
  return `${mHead(c.i, c.n, `${d} von ${l.length} errungen`)}${l.slice().sort((x, y) => !!got[x.id] - !!got[y.id]).map(achRow).join('')}<div class="btns"><button data-act="close">Schließen</button></div>`;
}
function achHtml(ch) {
  const list = G.achList(), got = G.acc.ach, pts = G.achPoints();
  const done = list.filter(a => got[a.id]), open = list.filter(a => !got[a.id]);
  const P = new Map(open.map(a => [a, G.achProg(a)])), ratio = a => { const p = P.get(a); return p ? p[0] / p[1] : 0; }, row = achRow;
  // Fast geschafft: je Reihe (z. B. Stufen) nur das nächste Ziel, höchster Fortschritt zuerst
  const seen = {}, near = open.filter(a => { const s = a.id.replace(/\d+$/, ''); if (!P.get(a) || seen[s] || ratio(a) >= 1) return false; seen[s] = 1; return ratio(a) > 0; }).sort((x, y) => ratio(y) - ratio(x)).slice(0, 4);
  const last = done.slice().sort((x, y) => got[y.id] - got[x.id]).slice(0, 3);
  const cats = G.ACH_CATS.map(c => {
    const l = list.filter(a => G.achCat(a) === c), d = l.filter(a => got[a.id]).length;
    return `<div class="acat"><div class="acath" data-act="achOpen" data-v="${c.id}"><span class="acn"><i>${c.i}</i><b>${c.n}</b></span><span class="fill"><span style="width:${pct(d, l.length)}%"></span></span><span class="small ${d === l.length ? 'good' : 'muted'}">${d}/${l.length}</span><span class="chev">›</span></div></div>`;
  }).join('');
  return `<div class="panel">${h3('Alle Erfolge', `🌟 +${pts} Ruhm`)}${cats}</div>${near.length ? `<div class="panel">${h3('Fast geschafft')}${near.map(row).join('')}</div>` : ''}${last.length ? `<div class="panel">${h3('Zuletzt errungen')}${last.map(row).join('')}</div>` : ''}`;
}
function statPanel(ch) {
  const s = G.acc.stats, QN = ['Plunder', 'Gewöhnlich', 'Grün', 'Blau', 'Episch', 'Legendär'], lt = s.loot || {};
  const n = [0, 1, 2, 3, 4, 5].map(q => lt[q] || 0), sum = n.reduce((a, b) => a + b, 0), hrs = (s.time || 0) / 3600;
  const R = (t, v) => `<div class="srow"><span>${t}</span><b>${v}</b></div>`;
  const rares = Object.keys(G.acc.rares || {}).length, clears = ch.clears || {};
  const runs = G.DUNGEONS.concat(G.RAIDS).filter(d => clears[d.id] > 0);
  const perH = v => v / Math.max(1, hrs);
  return `<div class="panel">${h3('Statistik', `${hrs >= 10 ? G.fmt(Math.floor(hrs)) + ' Std.' : hrs >= 1 ? G.dec(hrs, 1) + ' Std.' : Math.floor(hrs * 60) + ' Min.'} gespielt`)}
      ${R('Siege', G.fmt(s.kills || 0))}${R('Bosse besiegt', G.fmt(s.bosses || 0))}${R('Niederlagen', G.fmt(s.deaths || 0))}
      ${R('Gold verdient', G.money(s.gold || 0))}
      ${hrs >= 1 ? R('Gold pro Stunde', G.money(Math.round(perH(s.gold || 0) / 100) * 100)) + R('Siege pro Stunde', G.fmt(perH(s.kills || 0))) : ''}
      ${s.deaths ? R('Siege je Niederlage', G.fmt((s.kills || 0) / s.deaths)) : ''}
      ${R('Seltene Gegner entdeckt', `${rares}/${G.ZONES.length}`)}
      ${R('In der Werkstatt gefertigt', G.fmt(s.crafted || 0))}
      ${R('Schatztruhen geöffnet', G.fmt(s.chests || 0))}
      <div class="kvh">Beute · ${G.fmt(sum)} Teile</div>
      ${sum ? `<div class="lootbar">${n.map((x, q) => (x ? `<div style="flex:${x};background:var(--q${q})"></div>` : '')).join('')}</div><div class="lootleg">${n.map((x, q) => (x || q > 3 ? `<span><i style="background:var(--q${q})"></i><b>${G.fmt(x)}</b> ${QN[q]}</span>` : '')).join('')}</div>` : '<div class="small muted">Noch keine Ausrüstung gefunden.</div>'}
      ${s.best ? `<div class="offnote">Bester Fund: <b class="q${s.best.q}">${G.esc(s.best.n)}</b> <span class="muted">(Stufe ${s.best.ilvl})</span></div>` : ''}
      <div class="kvh">Nur ${G.esc(ch.name)}</div>
      ${R('Siege', G.fmt(ch.kills || 0))}
      ${R('Höchste Stufe', ch.maxLevel || ch.level)}
      ${ch.prestige ? R('Wiedergeburten', ch.prestige) : ''}
      ${ch.para && ch.para.lvl ? R('Paragon-Stufe', ch.para.lvl) : ''}
      ${ch.tower && ch.tower.best ? R('Turm-Rekord', 'Etage ' + ch.tower.best) : ''}
      ${R('Kopfgelder erfüllt', G.fmt((ch.bounty && ch.bounty.done) || 0))}
      ${R('Reittier', G.MOUNTS[ch.mount || 0].n)}
      <div class="kvh">Dungeons und Raids · ${runs.length}/${G.DUNGEONS.length + G.RAIDS.length}</div>
      ${runs.map(d => { const h = ((ch.hmax || {})[d.id] || 0) - 1; return R(`${d.n}${h > 0 ? ` <span class="pill gold">Heroisch +${h}</span>` : ''}`, G.fmt(clears[d.id]) + '×'); }).join('') || '<div class="small muted">Noch keinen abgeschlossen.</div>'}</div>`;
}
