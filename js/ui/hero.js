// Fenster Held: Ausrüstung mit Werten, Fähigkeiten
// ---------- Held ----------
function viewHero(ch) {
  const S = G.S, page = UI.sub.hero, dot = '<span class="dot"></span>';
  const head = subTabs('hero', [['gear', '🛡️ Ausrüstung'], ['abil', '✨ Fähigkeiten' + (G.trainTotal(ch) ? dot : '')], ['tal', '🌳 Talente' + (G.talentPoints(ch) > 0 || G.paraFree(ch) > 0 > 0 ? dot : '')]]);
  if (page === 'tal') return head + viewTalents(ch);
  if (page === 'abil') return head + viewAbil(ch);
  return head + `<div class="tap" data-act="goSub" data-v="hero|stats" title="Alle Werte ansehen">${heroTiles(ch, S)}</div>` + viewGear(ch);
}
// Die vier wichtigsten Werte; Antippen öffnet alle
const avgIlvl = ch => { const f = G.SLOTS.filter(s => ch.eq[s]); return Math.round(f.reduce((a, s) => a + ch.eq[s].ilvl, 0) / Math.max(1, f.length)); };
const heroTiles = (ch, S) => tiles([[G.fmt(G.estDps(ch, S)), 'DPS'], [G.fmt(S.hp), 'Gesundheit'], [G.fmt(G.gearVals(ch).def), 'Verteidigung'], [avgIlvl(ch), 'Itemlevel']]);
function viewGear(ch) {
  const cls = G.CLASSES[ch.cls], S = G.S;
  const two = ch.eq.main && G.WEAP[ch.eq.main.t] && G.WEAP[ch.eq.main.t].hand === 2;
  const noRanged = !cls.wpn.some(t => G.WEAP[t] && G.WEAP[t].ranged);
  const blocked = s => s === 'off' && two ? 'durch Zweihandwaffe belegt' : s === 'ranged' && noRanged ? 'nicht nutzbar' : '';
  // Ausrüstung: nach Waffen, Rüstung, Schmuck gegliedert; je Teil die wichtigsten Werte und Hinweise
  const ups = G.bagUpgrades(ch), wgt = G.weights(ch);
  const SL = { ring1: 'Finger 1', ring2: 'Finger 2', trinket1: 'Schmuck 1', trinket2: 'Schmuck 2' };
  // Leere Plätze zeigen blass, was hineingehört
  const ghost = s => ({ main: '🗡️', off: '🛡️', ranged: '🏹' })[s] || G.itemIcon({ slot: s.replace(/\d$/, '') });
  const eqRow = s => {
    const it = ch.eq[s], up = ups[s];
    const sl = `<span class="eqsl">${SL[s] || G.SLOT_N[s]}</span>`;
    if (!it) {
      const why = blocked(s);
      // Leer und nichts zum Anlegen: eine flache Zeile; mit Vorschlag aus den Taschen zwei Zeilen
      return `<div class="eqrow2 one empty${why ? ' dim' : ''}${up ? '' : ' flat'}"${up ? ` data-act="item" data-v="${up.it.id}"` : ''}><span class="eqic itile"><span>${ghost(s)}</span>${up ? '<i class="iu">▲</i>' : ''}</span><span class="eqtx itx"><span class="itl"><span class="itn muted">${why ? `Leer · ${why}` : 'Leer'}</span>${sl}</span>${up ? `<span class="small muted">In den Taschen: ${qn(up.it)}</span>` : ''}</span></div>`;
    }
    return `<div class="eqrow2 one" data-act="eqitem" data-v="${s}">${itemTile(it, up)}
      <span class="eqtx itx"><span class="itl"><span class="itn q${it.q}">${G.esc(it.n)}</span>${sl}</span><span class="itl">${itemStatLine(it, wgt)}${itemMarks(it)}</span></span></div>`;
  };
  const rowsEq = l => l.map(eqRow).join('');
  const filled = G.SLOTS.filter(s => ch.eq[s]).length, total = G.SLOTS.filter(s => !blocked(s)).length, nUp = Object.keys(ups).length;

  // Begleiter oder Gestalt
  const pets = G.PETS[ch.cls], feral = ch.cls === 'druid' && ch.level >= 20 && G.spec(ch) === 1;
  let style = '';
  if (pets) {
    const pb = G.petBonus(ch), pl = G.petL(ch);
    style = `<div class="panel">${h3('Begleiter', G.hasPet(ch) ? `Stufe ${pl.lvl}/${G.PET_MAX}` : `🔒 ab Stufe ${cls.petLvl}`)}
      ${pl.lvl < G.PET_MAX ? progBar('xp', pl.xp, G.petNeed(pl.lvl), `${pl.xp} / ${G.petNeed(pl.lvl)} EP`) : ''}
      <div class="small muted">+${Math.round((pb.dmg - 1) * 100)} % Schaden · +${Math.round((pb.hp - 1) * 100)} % Gesundheit${pb.aggro > 1 ? ' · Spott' : ''}${pb.crit ? ' · +10 % kritische Treffer' : ''}</div>
      ${pick('Art', G.petInfo(ch).d, Object.entries(pets).map(([k, p]) => [G.petInfo(ch) === p, 'petType', k, `${p.i} ${p.n}`]))}
      ${G.PET_SK.map((t, i) => { const open = pl.lvl >= t.lvl, cur = G.petSkChoice(ch, i); return pick(`Fähigkeit ab Stufe ${t.lvl}${open ? '' : ' 🔒'}`, t.opts[cur].d, Object.entries(t.opts).map(([k, o]) => [cur === k, 'petSk', `${t.lvl}|${k}`, `${o.i} ${o.n}`]), open ? '' : 'dim'); }).join('')}</div>`;
  } else if (feral) {
    const bear = ch.feralForm === 'bear';
    style = `<div class="panel">${h3('Gestalt')}${pick('Im Kampf', bear ? 'Wut, +180 % Rüstung, +25 % Gesundheit.' : 'Energie und viel Schaden.', [[!bear, 'feral', 'cat', '🐈 Katze'], [bear, 'feral', 'bear', '🐻 Bär']])}</div>`;
  }
  // Verbesserungen als festes Feld oben: die Seite verschiebt sich nicht, wenn eine dazukommt
  const upRows = Object.entries(ups).map(([s, u]) => `<div class="eqrow2 one" data-act="item" data-v="${u.it.id}">${itemTile(u.it)}${itemText(ch, u.it, wgt, { r: `<span class="eqsl">${SL[s] || G.SLOT_N[s]}</span>`, up: u.up })}</div>`).join('');
  const upPanel = `<div class="panel ${nUp ? 'teach' : ''}">${h3('Verbesserungen', nUp ? 'in den Taschen' : '')}${nUp ? `${upRows}<button class="pri wide mt8" data-act="equipUps">Alle anlegen</button>` : '<div class="small muted">Gerade liegt nichts Besseres in den Taschen. Neue Beute wird automatisch verglichen.</div>'}</div>`;
  return `${secs('gear', [
      ['Verbesserungen', upPanel, nUp ? `● ${nUp} in den Taschen` : 'nichts Besseres'],
      ['Werte', statsPanel(ch, S, cls, G.RACES[ch.race], G.dec(S.armor / (S.armor + 400 + 85 * ch.level) * 100, 1)), 'im Einzelnen'],
      ['Waffen', `<div class="panel">${h3('Waffen und Schmuck', `${filled}/${total} Plätze belegt`)}${rowsEq(['main', 'off', 'ranged', 'neck', 'ring1', 'ring2', 'trinket1', 'trinket2'])}</div>`],
      ['Rüstung', `<div class="panel">${h3('Rüstung')}${rowsEq(['head', 'shoulder', 'back', 'chest', 'wrist', 'hands', 'waist', 'legs', 'feet'])}</div>`],
      (G.relicList().length || legHas(ch)) && ['Kräfte', legWorn(ch) + (G.relicList().length ? relicPanel(ch) : ''), `${G.legOf(ch).length + G.relicsOn(ch).length} aktiv`],
      style && (pets ? ['Begleiter', style, G.hasPet(ch) ? `Stufe ${G.petL(ch).lvl}` : `🔒 ab Stufe ${cls.petLvl}`] : ['Gestalt', style, ch.feralForm === 'bear' ? 'Bär' : 'Katze']),
      ['Statistik', statPanel(ch), 'Zahlen und Rekorde']
    ])}${help([
      ['Zeichen', 'Zahl = Itemlevel · ▲ Besseres in den Taschen · goldene Werte zählen für dich · ✦ verzaubert · ● ○ Sockel · +1 aufgewertet · ◆ Set · ⚡ Effekt · 🔒 geschützt'],
      ['Werte', 'Unter „Werte“ steht, woher jeder Wert kommt, dazu deine Sets mit ihren Boni. ★ zählt für deine Spielweise besonders.'],
      ['Kräfte', `Legendäre Kräfte stecken in Ausrüstung, höchstens ${G.LEG_MAX} wirken zugleich. Relikte schenken dir die Heldensagen, sie brauchen keinen Ausrüstungsplatz.`],
      ['Verteidigung', 'Fasst zusammen, wie viel Schaden dein Held in einem längeren Kampf aushält: Gesundheit, Rüstung, Ausweichen, weniger erlittener Schaden und Heilung.'],
      ['Aufwerten', 'Alle Teile auf einmal wertest du beim Händler in der Werkstatt auf, ein einzelnes direkt am Gegenstand unter „Verbessern“.'],
      ['Eigene Ausrüstung', 'Jede Spezialisierung kann sich ihre Ausrüstung merken (Held → Talente → Spezialisierungen). Gemerkte Teile werden nie verkauft.'],
      pets && ['Begleiter', 'Er wächst mit jedem Sieg, solange er lebt. Ab Stufe 10 lenkt er mehr Angriffe auf sich, ab 20 trifft er öfter kritisch. Seine Stufe gilt für alle Arten und bleibt über die Wiedergeburt.']
    ])}`;
}

// ---------- Fähigkeiten-Seite ----------
const secTxt = s => (s >= 60 ? G.dec(s / 60, s % 60 ? 1 : 0) + ' Min.' : G.dec(s, s % 1 ? 1 : 0) + ' Sek.');
// Wirkungszeilen kürzen: gleiche Treffer zusammenfassen, fünf gleiche Attribute als „alle Attribute“
const tidy = lines => {
  const out = [];
  lines.filter(x => x !== '–').forEach(x => {
    x = x.replace('~', '').replace(/(\+[\d.,]+) Stärke, \1 Beweglichkeit, \1 Ausdauer, \1 Intelligenz, \1 Willenskraft/, '$1 auf alle Attribute');
    const l = out[out.length - 1]; if (l && l.x === x) l.n++; else out.push({ x, n: 1 });
  });
  return out.map(o => (o.n > 1 ? `${o.n}× ` : '') + o.x);
};
// Wirkung mit den aktuellen Werten, sonst die Beschreibung
const abEffect = (ch, a) => {
  const p = G.abPreview(ch, a), l = tidy(p.lines.filter(x => !x.startsWith('Effekt')));
  return l.length ? l.join(' · ') + (p.aoe ? ' · trifft alle Gegner' : '') : a.d || '';
};
const every = s => (s === 60 ? 'jede Minute' : 'alle ' + secTxt(s));
// Kosten, Zauberzeit, Abklingzeit und Voraussetzungen
const abFacts = (ch, a) => {
  const rt = G.resType(), cost = G.abCost(a), miss = a.req === 'shield' ? !(ch.eq.off && ch.eq.off.t === 'shield') : a.req === 'dagger' ? !(ch.eq.main && ch.eq.main.t === 'dagger') : false;
  return [cost ? `${G.fmt(cost)} ${RES_N[rt]}` : 'kostenlos', a.cast ? `${G.dec(a.cast, a.cast % 1 ? 1 : 0)} Sek. Zauberzeit` : '', a.cd ? every(a.cd) : '', a.cp ? `ab ${a.cp} Combopunkt${a.cp > 1 ? 'en' : ''}` : '',
    a.req ? `<span class="${miss ? 'bad' : ''}">braucht ${a.req === 'shield' ? 'Schild' : 'Dolch'}</span>` : '', a.need || ''].filter(Boolean).join(' · ');
};
const abShare = a => { const st = G.C && G.C.abStats, x = st && st[a.n]; if (!x || !x.sum) return 0; return x.sum / Object.values(st).reduce((s, y) => s + y.sum, 0) * 100; };
const rankMax = (ch, a) => G.rankLevels(a).filter(l => l <= ch.level).length;
// Wirkung jetzt → nach dem nächsten Rang
function rankGain(ch, a, nr) {
  const old = ch.train[a.id], num = /\d[\d.]*(?:,\d+)?/, now = G.abPreview(ch, a).lines;
  let next; ch.train[a.id] = nr.lvl;
  try { next = G.abPreview(ch, a).lines; } finally { if (old === undefined) delete ch.train[a.id]; else ch.train[a.id] = old; }
  const i = now.findIndex((l, k) => next[k] && next[k] !== l && num.test(l)); if (i < 0) return '';
  return now[i].replace('~', '').replace(num, m => `${m} → <b class="good">${num.exec(next[i])[0]}</b>`);
}
function viewAbil(ch) {
  const S = G.S, cls = G.CLASSES[ch.cls], act = G.bar(ch), auto = ch.autoBar !== false;
  const known = G.learned(ch), book = G.bookIds(ch).filter(id => !act.includes(id)), passives = G.passives(ch), rac = G.racial(ch);
  const row = (id, o) => {
    const a = G.ABIL[id], nr = G.nextRank(ch, a), cd = ch.cond && ch.cond[id] && G.CONDS[ch.cond[id]], sh = o.share ? abShare(a) : 0;
    return `<div class="abrow ${o.cls || ''}"><div class="abmain" data-act="abInfo" data-v="${id}"><span class="eqic">${a.i}${o.n ? `<i>${o.n}</i>` : ''}</span>
      <span class="eqtx"><b>${a.n}</b>${G.trainable(a) ? ` <span class="small ${nr ? 'gold' : 'muted'}" title="${nr ? 'Neuer Rang beim Lehrer' : 'Höchster Rang für deine Stufe'}">Rang ${G.rankOf(ch, a)}/${rankMax(ch, a)}</span>` : ''}<br><span class="small">${o.txt || abEffect(ch, a)}</span><br><span class="small muted">${o.sub || abFacts(ch, a)}</span>
        ${cd || sh ? `<div class="eqb">${cd ? `<span class="pill gold">⚙ ${cd.n}</span>` : ''}${sh ? `<span class="pill">${G.dec(sh, 0)} % deines Schadens</span>` : ''}</div>` : ''}</span></div>${o.btn || ''}</div>`;
  };
  const active = act.map((id, i) => row(id, { n: i + 1, share: 1, btn: `<span class="abmove"><button class="sm" data-act="rotUp" data-v="${id}" title="Früher einsetzen" aria-label="Früher einsetzen" ${i ? '' : 'disabled'}>▲</button><button class="sm" data-act="rotDown" data-v="${id}" title="Später einsetzen" aria-label="Später einsetzen" ${i < act.length - 1 ? '' : 'disabled'}>▼</button></span>` })).join('')
    + Array.from({ length: G.BAR_MAX - act.length }, (_, i) => `<div class="abrow free"><div class="abmain"><span class="eqic"><i>${act.length + i + 1}</i></span><span class="eqtx small muted">${book.length ? 'Freier Platz. Wähle im Zauberbuch „Aktivieren“.' : 'Freier Platz für kommende Fähigkeiten'}</span></div></div>`).join('');
  const extra = (rac ? row(rac, { sub: `Volksfähigkeit · ${every(G.ABIL[rac].cd)}`, txt: G.ABIL[rac].d }) : '') + passives.map(id => row(id, { sub: G.ABIL[id].save ? `Im Notfall von selbst · ${every(G.ABIL[id].cd)}` : 'Dauereffekt, erneuert sich selbst' })).join('');
  // Lehrer
  const cost = G.trainTotal(ch), todo = cls.abil.map(id => G.ABIL[id]).filter(a => G.trainable(a) && a.lvl <= ch.level);
  const open = todo.reduce((n, a) => n + rankMax(ch, a) - G.rankOf(ch, a), 0), cheap = Math.min(...todo.map(a => G.nextRank(ch, a)).filter(Boolean).map(r => r.cost)), money = G.acc.money;
  const ranks = todo.slice().sort((x, y) => !!G.nextRank(ch, y) - !!G.nextRank(ch, x)).map(a => {
    const nr = G.nextRank(ch, a), g = nr && known.includes(a.id) ? rankGain(ch, a, nr) : '';
    return `<div class="srow"><span>${a.i} ${a.n} <span class="small muted">Rang ${G.rankOf(ch, a)} von ${rankMax(ch, a)}</span>${g ? `<br><span class="small muted">${g}</span>` : ''}</span>${nr ? `<button class="sm" data-act="train" data-v="${a.id}" ${money < nr.cost ? 'disabled' : ''}>${G.money(nr.cost)}</button>` : '<span class="small good">✓ aktuell</span>'}</div>`;
  }).join('');
  const teacher = `<div class="panel ${cost ? 'teach' : ''}">${h3('Lehrer')}<div class="unit"><span class="small">${cost ? `<b>${open} ${open === 1 ? 'neuer Rang' : 'neue Ränge'}</b> für ${G.money(cost)}<br><span class="muted">${money >= cost ? 'Höhere Ränge verstärken deine Fähigkeiten.' : money >= cheap ? 'Dein Gold reicht für einen Teil davon.' : `Für den nächsten Rang fehlen ${G.money(cheap - money)}.`}</span>` : '<span class="good">✓ Alle Fähigkeiten sind auf dem neuesten Rang.</span>'}</span>${cost ? `<button class="pri" data-act="trainAll" ${money < cheap ? 'disabled' : ''}>${money >= cost ? 'Alle lernen' : 'Lernen'}</button>` : ''}</div>
    ${swTrain()}
    <div class="kvh">Ränge einzeln</div>${ranks}</div>`;
  // Zauberbuch
  const all = cls.abil.map(id => G.ABIL[id]);
  const soon = all.filter(a => !a.talent && a.lvl > ch.level).sort((x, y) => x.lvl - y.lvl), tal = all.filter(a => a.talent && !known.includes(a.id) && !G.grants(ch)[a.id]);
  const other = all.filter(a => a.lvl <= ch.level && !known.includes(a.id) && (!a.talent || G.grants(ch)[a.id]));
  const mini = (a, r) => `<div class="srow abmini" data-act="abInfo" data-v="${a.id}"><span>${a.i} ${a.n}<br><span class="small muted">${a.d || ''}</span></span><span class="small muted nw">${r}</span></div>`;
  const FORM = { caster: 'ohne Gestalt', cat: 'Katze', bear: 'Bär', feral: 'Katze/Bär' };
  const fold = (t, l, f) => (l.length ? `<div class="kvh">${t} (${l.length})</div>${l.map(f).join('')}` : '');
  const bookRow = id => row(id, { btn: `<button class="sm" data-act="barAdd" data-v="${id}">${act.length < G.BAR_MAX ? 'Aktivieren' : 'Tauschen'}</button>` });
  const bookHtml = G.AB_ROLES.map(([r, n]) => { const l = book.filter(id => G.abRole(id) === r); return l.length ? `<div class="kvh">${n} (${l.length})</div>${l.map(bookRow).join('')}` : ''; }).join('') || `<div class="small muted">${act.length ? 'Alle passenden Fähigkeiten sind bereits aktiv.' : 'Noch keine Fähigkeiten gelernt.'}</div>`;
  const nx = soon[0];
  return secs('abil', [['Im Einsatz', `<div class="panel">${h3('Im Einsatz', `${act.length}/${G.BAR_MAX}${S.form ? ` · ${S.form === 'cat' ? 'Katzengestalt' : 'Bärengestalt'}` : ''}`)}
      ${pick('Auswahl', auto ? 'Die empfohlenen Fähigkeiten werden für dich gewählt.' : 'Du bestimmst Auswahl und Reihenfolge selbst.', [[auto, 'barMode', 'auto', 'Automatisch'], [!auto, 'barMode', 'own', 'Eigene']])}
      ${active}</div>`], extra && ['Zusätzlich', `<div class="panel">${h3('Zusätzlich', 'wirkt ohne Platz')}${extra}</div>`, `${passives.length + (rac ? 1 : 0)} ${passives.length + (rac ? 1 : 0) === 1 ? 'Wirkung' : 'Wirkungen'}`],
    ['Zauberbuch', `<div class="panel">${h3('Zauberbuch', 'gelernt, nicht im Einsatz')}${bookHtml}
      ${nx ? `<div class="offnote">Als Nächstes: ${nx.i} <b>${nx.n}</b> auf Stufe ${nx.lvl} <span class="muted">(noch ${nx.lvl - ch.level})</span></div>` : ''}
      ${fold('Andere Gestalt', other, a => mini(a, FORM[a.form] || ''))}${fold('Kommende Fähigkeiten', soon, a => mini(a, 'Stufe ' + a.lvl))}${fold('Durch Talente', tal, a => mini(a, 'Talent'))}</div>`, book.length ? `${book.length} ohne Platz` : 'alles im Einsatz'], ['Lehrer', teacher, cost ? `● ${open} ${open === 1 ? 'neuer Rang' : 'neue Ränge'}` : '✓ alles gelernt']]) + `${help([
      ['Selbst einsetzen', `Tippst du eine Fähigkeit an, kommt sie als Nächstes. Große Fähigkeiten wirken dann um die Hälfte besser, Schutz- und Volksfähigkeiten fangen den Flächenschaden von Bossen ab. Ein abgewehrter Boss wankt kurz: Der nächste Angriff, den du antippst, ist ein Gegenstoß mit ${G.dec(G.STAG_X, 1)}-fachem Schaden. Sehr starker Schutz wie Gottesschild oder Schildwall endet kurz nach der Abwehr, ist dafür aber bald wieder bereit.`],
      ['Auswahl', `Du kennst mehr Fähigkeiten, als in die ${G.BAR_MAX} Plätze passen. „Automatisch“ wählt eine bewährte Mischung. Unter „Eigene“ stellst du sie selbst zusammen: mehr Schutz, wenn dich Bosse besiegen, Schübe für den richtigen Moment oder Fähigkeiten gegen mehrere Gegner.`],
      ['Reihenfolge', 'Dein Held nutzt stets die oberste Fähigkeit, die bereit ist. Tippe eine an, um festzulegen, wann sie kommt, etwa nur gegen Bosse.'],
      ['Ränge', 'Alle 6 Stufen lehrt dich der Lehrer einen neuen Rang.']
    ])}`;
}

// ---------- Alle Werte, ein Kasten im Reiter Ausrüstung ----------
// Zahlen und Rekorde in zwei Reitern: dieser Held oder gesamt über alle Helden. Beide laufen über Wiedergeburten hinweg.
// Helden von vor v103 (part 2) haben unvollständige Zahlen: keine Verhältnisse daraus bilden
function statPanel(ch) {
  const all = !!UI.statAll, cs = G.acc.chars, gone = G.acc.gone, s = all ? G.acc.stats : G.hs(ch), who = !all ? [ch] : gone ? [...cs, gone] : cs, rate = all || s.part !== 2;
  const sum = f => who.reduce((a, c) => a + (f(c) || 0), 0), top = f => Math.max(0, ...who.map(c => f(c) || 0)), N = k => s[k] || 0;
  const R = (t, v, d) => `<div class="srow"><span>${t}${d ? `<br><span class="small muted">${d}</span>` : ''}</span><b>${v}</b></div>`;
  const num = (t, k) => (N(k) ? R(t, G.fmt(N(k))) : '');
  const part = (t, h) => (h ? `<div class="kvh">${t}</div>${h}` : '');
  const hrs = N('time') / 3600, dur = h => (h >= 10 ? G.fmt(Math.floor(h)) + ' Std.' : h >= 1 ? G.dec(h, 1) + ' Std.' : Math.floor(h * 60) + ' Min.');
  const kills = all ? N('kills') : ch.kills || 0;
  // Kampf: Rekorde gibt es je Held, für alle zusammen zählt der beste
  const run = top(c => G.hs(c).runMax), hit = who.map(c => G.hs(c).hit).filter(Boolean).sort((a, b) => b.v - a.v)[0];
  const abs = {}; who.forEach(c => { const A = G.hs(c).ab || {}; for (const k in A) abs[k] = (abs[k] || 0) + A[k]; });
  const ab = Object.entries(abs).sort((a, b) => b[1] - a[1]), abSum = ab.reduce((a, x) => a + x[1], 0);
  const fight = [
    rate && N('deaths') ? R('Siege je Niederlage', G.fmt(N('kills') / N('deaths'))) : '',
    rate && hrs >= 1 ? R('Siege pro Stunde', G.fmt(N('kills') / hrs)) : '',
    run ? R('Längste Siegesserie', G.fmt(run), !all && s.run ? `gerade ${G.fmt(s.run)} ohne Niederlage` : '') : '',
    hit ? R('Größter Treffer', G.fmt(hit.v), hit.n) : '',
    N('waves') ? R('Flächenschaden abgewehrt', `${G.fmt(N('wavesOk'))} von ${G.fmt(N('waves'))}`, `${Math.round(N('wavesOk') / N('waves') * 100)} %`) : '',
    num('Gegenstöße', 'counter'), num('Elite-Gegner', 'elite'), num('Seltene Gegner', 'rares'), num('Erzfeinde bezwungen', 'nem')
  ].join('');
  const dmg = ab.slice(0, 5).map(([n, v]) => R(n, `${Math.round(v / abSum * 100)} %`)).join('');
  // Beute: jedes gefundene Ausrüstungsteil nach Qualität, egal was danach damit geschah
  const QN = ['Grau', 'Weiß', 'Grün', 'Blau', 'Episch', 'Legendär'], lt = QN.map((_, q) => (s.loot || [])[q] || 0), n = lt.reduce((a, b) => a + b, 0);
  const share = x => { const p = x / n * 100; return p > 0 && p < 1 ? 'unter 1 %' : Math.round(p) + ' %'; };
  const loot = n ? `<div class="lootbar">${lt.map((x, q) => (x ? `<div style="flex:${x};background:var(--q${q})"></div>` : '')).join('')}</div>${QN.map((t, q) => (lt[q] || q > 1 ? `<div class="srow"><span class="q${q}">${t}</span><span><span class="small muted">${lt[q] ? share(lt[q]) : ''}</span> <b>${G.fmt(lt[q])}</b></span></div>` : '')).join('')}
      ${s.best ? R('Bester Fund', `Itemlevel ${s.best.ilvl}`, `<span class="q${s.best.q}">${G.esc(s.best.n)}</span>`) : ''}${num('Verbesserungen angelegt', 'ups')}${num('Zerlegt', 'salv')}` : '<div class="small muted">Noch keine Ausrüstung gefunden.</div>';
  const gold = [R('Aus Kämpfen, Quests und Truhen', G.money(N('gold'))), N('sold') > 0 ? R('Aus Verkäufen', G.money(N('sold'))) : '', rate && hrs >= 1 ? R('Pro Stunde', G.money(Math.round((N('gold') + Math.max(0, N('sold'))) / hrs / 100) * 100)) : '', num('In der Werkstatt gefertigt', 'crafted'), num('Aufwertungen', 'upg')].join('');
  const bty = sum(c => c.bounty && c.bounty.done), tw = top(c => c.tower && c.tower.best), dv = top(c => c.delve && c.delve.best), pr = sum(c => c.prestige), pa = top(c => c.para && c.para.lvl);
  const adv = [num('Quests', 'quests'), bty ? R('Kopfgelder', G.fmt(bty)) : '', num('Begegnungen', 'enc'), num('Schatztruhen', 'chests'), num('Tiefe Stollen', 'delves'), dv ? R('Tiefster Stollen', 'Tiefe ' + dv) : '', tw ? R('Turm-Rekord', 'Etage ' + tw) : '', pa ? R('Paragon-Stufe', pa) : '', pr ? R('Wiedergeburten', G.fmt(pr)) : '',
    !all && ch.prestige && ch.lifeT > 0 && ch.lifeK >= 0 ? R('Dieses Leben', dur(ch.lifeT / 3600), `${G.fmt((ch.kills || 0) - ch.lifeK)} Siege`) : ''].join('');
  const D = G.DUNGEONS.concat(G.RAIDS), done = D.filter(d => sum(c => (c.clears || {})[d.id]) > 0);
  const runs = done.map(d => { const h = top(c => (c.hmax || {})[d.id]) - 1; return R(`${d.n}${h > 0 ? ` <span class="pill gold">Heroisch +${h}</span>` : ''}`, G.fmt(sum(c => (c.clears || {})[d.id])) + '×'); }).join('');
  // Alle Helden mit ihrem Anteil, gelöschte zählen weiter mit
  const list = !all ? '' : cs.slice().sort((a, b) => (b.kills || 0) - (a.kills || 0)).map(c => R(`${G.esc(c.name)} · ${G.CLASSES[c.cls].n}`, G.fmt(c.kills || 0) + ' Siege', `Stufe ${c.level}${c.prestige ? ` · ${c.prestige} ${c.prestige === 1 ? 'Wiedergeburt' : 'Wiedergeburten'}` : ''}${G.hs(c).time >= 60 ? ` · ${dur(G.hs(c).time / 3600)}` : ''}`)).join('')
    + (gone ? R(gone.n === 1 ? '1 gelöschter Held' : `${gone.n} gelöschte Helden`, G.fmt(gone.kills || 0) + ' Siege') : '');
  return `<div class="panel">${h3('Statistik', all ? `${cs.length} ${cs.length === 1 ? 'Held' : 'Helden'} · ${sum(c => c.prestige) + cs.length + (gone ? gone.n : 0)} Leben` : `${G.esc(ch.name)} · Stufe ${ch.level}`)}
    <div class="seg setseg mb4"><button class="${all ? '' : 'on'}" data-act="statAll" data-v="">Dieser Held</button><button class="${all ? 'on' : ''}" data-act="statAll" data-v="1">Gesamt</button></div>
    ${tiles([[dur(hrs), 'Spielzeit'], [G.fmt(kills), 'Siege'], [G.fmt(N('bosses')), 'Bosse'], [G.fmt(N('deaths')), 'Niederlagen']], 'off')}
    ${part('Helden', list)}${part('Kampf', fight)}${part(all ? 'Schaden aller Helden' : 'Dein Schaden kommt von', dmg)}${part(`Gefundene Ausrüstung · ${G.fmt(n)} ${n === 1 ? 'Teil' : 'Teile'}`, loot)}${part('Gold und Werkstatt', gold)}${part('Abenteuer', adv)}${part(`Dungeons und Raids · ${done.length} von ${D.length}`, runs || '<div class="small muted">Noch keinen abgeschlossen.</div>')}
    </div>`;
}
// Angelegte Sets mit allen Boni; aktive sind hervorgehoben
function setRows(ch) {
  const c = G.setCounts(ch);
  return Object.keys(c).filter(id => G.SET_MAP[id]).map(id => {
    const s = G.SET_MAP[id];
    return `<div class="srow sx"><span><span class="gold">${s.n}</span>${s.bonus.map(b => `<span class="small ${c[id] >= b.n ? 'good' : 'muted'}">${c[id] >= b.n ? '✓' : '○'} ${b.n} Teile: ${G.fxDesc(b.fx)}</span>`).join('')}</span><b>${c[id]}/${s.size || 8}</b></div>`;
  }).join('');
}
function statsPanel(ch, S, cls, race, red) {
  const P = (v, d = 1) => G.dec(v, d) + ' %', L = ch.level, w = G.weights(ch);
  const caster = cls.caster && !S.form, mana = !!cls.mana && !S.form;
  // Wichtige Werte für diese Klasse/Spezialisierung (nach Gewichtung)
  const topW = Math.max(...G.PRIMS.map(k => w[k] || 0));
  const star = k => (w[k] || 0) >= topW * 0.75 ? ' <span class="gold" title="Wichtig für deine Spielweise">★</span>' : '';
  // Herkunft eines Attributs: Grundwert, Ausrüstung, Sonstiges, Prozentbonus
  const gear = {}; G.PRIMS.forEach(k => (gear[k] = 0));
  for (const s of G.SLOTS) { const it = ch.eq[s]; if (!it) continue;
    for (const k in it.st) if (k in gear) gear[k] += it.st[k];
    if (it.ench) for (const k in it.ench.st) if (k in gear) gear[k] += it.ench.st[k];
    if (it.sock) it.sock.forEach(g => { if (g) for (const k in g.st) if (k in gear) gear[k] += g.st[k]; }); }
  const src = k => {
    const base = race.base[k] + cls.add[k] + cls.grow[k] * (L - 1), pct = (S.mod[k + 'Pct'] || 0) + (S.mod.allPct || 0);
    const flat = S.prim[k] / (1 + pct / 100) - base, other = Math.round(flat - gear[k]);
    return [`Grundwert ${Math.round(base)}`, gear[k] ? `Ausrüstung +${Math.round(gear[k])}` : '', other > 0 ? `Sonstiges +${other}` : '', pct ? `Bonus +${G.dec(pct, 0)} %` : ''].filter(Boolean).join(' · ');
  };
  const form = S.form === 'cat' || S.form === 'bear';
  const eff = {
    str: form || cls.apf === 'str' ? '+2 Angriffskraft je Punkt' : '+1 Angriffskraft je Punkt',
    agi: ['+1 % kritische Treffer und +1 % Ausweichen je 20 Punkte, +2 Rüstung je Punkt', form || cls.apf === 'agi' ? '+1 Angriffskraft je Punkt' : '', cls.ranged ? '+2 Distanzangriffskraft je Punkt' : ''].filter(Boolean).join(', '),
    sta: '+10 Gesundheit je Punkt (die ersten 20: +1)',
    int: mana ? '+15 Mana je Punkt, +1 % kritische Zaubertreffer je 60 Punkte' + (cls.caster && !form ? `, +${G.dec(G.INT_SP, 2)} Zaubermacht je Punkt über 20` : '') : 'Für deine Klasse ohne Wirkung',
    spi: mana ? 'Regeneration von Mana und Gesundheit' : 'Regeneration der Gesundheit außerhalb des Kampfes'
  };
  const row = (n, v, d, extra = '') => d
    ? `<div class="srow sx"><span>${n}${extra}<span class="small muted">${d}</span></span><b>${v}</b></div>`
    : `<div class="srow"><span>${n}${extra}</span><b>${v}</b></div>`;
  const attr = G.PRIMS.map(k => row(G.STAT_N[k], G.fmt(S.prim[k]), `${src(k)}<br>Wirkung: ${eff[k]}`, star(k))).join('');
  // Angriff
  const md = k => S.mod[k] || 0;
  const schools = [['physPct', 'Körperlich'], ['spellPct', 'Zauber'], ['holyPct', 'Heilig'], ['firePct', 'Feuer'], ['frostPct', 'Frost'], ['arcanePct', 'Arkan'], ['naturePct', 'Natur'], ['shadowPct', 'Schatten'], ['dotPct', 'Über Zeit'], ['petPct', 'Begleiter']].filter(([k]) => md(k)).map(([k, n]) => `${n} +${G.dec(md(k), 1)} %`);
  const atk = [
    !caster || cls.melee ? row('Angriffskraft', G.fmt(S.ap), `Erhöht Waffenschaden um 1 je 14 Punkte pro Sekunde.${md('apPct') ? ` Bonus +${G.dec(md('apPct'), 0)} %.` : ''}`, star('ap')) : '',
    cls.ranged ? row('Distanzangriffskraft', G.fmt(S.rap), 'Erhöht Fernkampfschaden um 1 je 14 Punkte pro Sekunde.') : '',
    caster || S.sp ? row('Zaubermacht', G.fmt(S.sp), 'Erhöht Schaden und Heilung deiner Zauber.', star('sp')) : '',
    !caster || cls.melee ? row('Kritische Treffer', P(S.crit, 2), `Grundwert 5 % · Beweglichkeit +${G.dec(S.prim.agi / 20, 2)} %${md('critAdd') ? ` · Talente & Boni +${G.dec(md('critAdd'), 1)} %` : ''}. Kritische Treffer machen doppelten Schaden.`) : '',
    caster ? row('Kritische Zaubertreffer', P(S.scrit, 2), `Grundwert 1 % · Intelligenz +${G.dec(S.prim.int / 60, 2)} %${md('critAdd') + md('spellCritAdd') ? ` · Talente & Boni +${G.dec(md('critAdd') + md('spellCritAdd'), 1)} %` : ''}.`) : '',
    md('critDmg') ? row('Kritischer Schaden', '+' + P(md('critDmg'), 0), 'Zusätzlich zum doppelten Schaden kritischer Treffer.') : '',
    row('Trefferwertung', '+' + P(S.hit), `Senkt die Chance zu verfehlen. Gegen Raid-Bosse verfehlst du gerade ${P(G.missChance(caster ? 'spell' : 'melee', 3, S))}, siehe Tabelle unten.`),
    row('Tempo', (S.haste < 0 ? '−' : '+') + P(Math.abs(S.haste), 0), [
      'Schnellere Angriffe, kürzere Zauberzeiten und globale Abklingzeit.',
      ch.eq.main && ch.eq.main.spd ? (S.haste ? `Waffe: alle ${G.dec(ch.eq.main.spd / (1 + S.haste / 100), 2)} Sek. (ohne Tempo ${G.dec(ch.eq.main.spd, 1)}).` : `Waffe: alle ${G.dec(ch.eq.main.spd, 1)} Sek.`) : '',
      S.haste ? [S.hasteGear ? `Ausrüstung +${G.dec(S.hasteGear, S.hasteGear % 1 ? 1 : 0)} %` : '', S.haste - (S.hasteGear || 0) ? `Talente & Wirkungen ${S.haste < (S.hasteGear || 0) ? '−' : '+'}${G.dec(Math.abs(S.haste - (S.hasteGear || 0)), (S.haste - (S.hasteGear || 0)) % 1 ? 1 : 0)} %` : ''].filter(Boolean).join(' · ') + '.' : 'Kommt von Ausrüstung, Talenten, Set-Boni und Wirkungen im Kampf.'
    ].filter(Boolean).join('<br>')),
    md('dmgPct') || schools.length ? row('Schadensbonus', md('dmgPct') ? '+' + P(md('dmgPct'), 0) : schools.length === 1 ? schools[0].replace(/^\S+ /, '') : 'mehrere', [md('dmgPct') ? `Allgemein +${G.dec(md('dmgPct'), 1)} %` : '', ...schools].filter(Boolean).join(' · ')) : ''
  ].join('');
  // Verteidigung
  const regen = mana ? `${G.dec(S.regen * 5, 0)} Mana / 5 Sek.` : '';
  const def = [
    row('Verteidigung gesamt', G.fmt(G.gearVals(ch).def), 'So viel Schaden hältst du in einem längeren Kampf etwa aus. Zählt alles Folgende zusammen, dazu Heilung, Lebensentzug und Schutz aus Talenten. Kurze Wirkungen im Kampf zählen hier nicht.'),
    row('Gesundheit', G.fmt(S.hp), `Ausdauer liefert ${G.fmt(Math.min(S.prim.sta, 20) + Math.max(0, S.prim.sta - 20) * 10)}${md('hpPct') ? ` · Bonus +${G.dec(md('hpPct'), 0)} %` : ''}.`, star('sta')),
    mana ? row('Mana', G.fmt(S.mana), `Regeneration: ${regen}${md('costPct') ? ` · Fähigkeiten kosten ${G.dec(md('costPct'), 0)} % weniger.` : ''}`) : '',
    row('Rüstung', G.fmt(S.armor), `Senkt körperlichen Schaden gleichstufiger Gegner um <b>${red} %</b>. Zauberschaden wird nicht verringert.<div class="mbar"><div style="width:${Math.min(100, parseFloat(String(red).replace(',', '.')) / 75 * 100)}%"></div></div>`),
    row('Ausweichen', P(S.dodge, 2), `Chance, einem Nahkampfangriff ganz zu entgehen. Grundwert 3 % · Beweglichkeit +${G.dec(S.prim.agi / 20, 2)} %.`),
    md('dmgTakenPct') ? row('Erlittener Schaden', (md('dmgTakenPct') < 0 ? '−' : '+') + P(Math.abs(md('dmgTakenPct')), 0), 'Verringert jeden erlittenen Schaden.') : '',
    row('Regeneration', `${G.dec(S.hpRegen * 5, 0)} Gesundheit / 5 Sek.`, 'Beim Rasten zwischen den Kämpfen erholst du dich zusätzlich deutlich schneller.')
  ].join('');
  // Trefferchance als Tabelle
  const cols = [0, 1, 3], miss = kind => cols.map(d => `<span>${P(G.missChance(kind, d, S))}</span>`).join('');
  const hitTable = `<div class="htab"><span></span><span>Gleiche Stufe</span><span>Dungeon-Boss</span><span>Raid-Boss</span>
    <span>Verfehlen ${cls.ranged ? 'Waffe' : 'Nahkampf'}</span>${miss('melee')}
    ${mana ? `<span>Verfehlen Zauber</span>${miss('spell')}` : ''}
    <span>Gegner weicht aus</span>${cols.map(d => `<span>${P(Math.max(0, 5 + d * 0.5))}</span>`).join('')}</div>
    <div class="small muted mt4">Dungeon-Bosse sind 1 Stufe, Raid-Bosse 3 Stufen über dir. Trefferwertung senkt das Verfehlen.</div>`;
  // Boni aus Fortschritt (Ahnenbaum, Paragon, Ruf, Erfolge, Volk)
  const prog = [['xpPct', 'Erfahrung'], ['goldPct', 'Gold'], ['dropPct', 'Beutechance'], ['rawPct', 'Rohstoffe'], ['restPct', 'Rasttempo'], ['workPct', 'Werkstatt'], ['travelPct', 'Reisetempo']]
    .filter(([k]) => md(k)).map(([k, n]) => `<div class="srow"><span>${n}</span><b class="good">+${G.dec(md(k), 0)} %</b></div>`).join('');
  // Aktive Stärkungen mit Restzeit
  const now = Date.now();
  const buffs = [['⚗️', ch.elix], [(ch.food && ch.food.i) || '🍲', ch.food]].filter(([, b]) => b && b.until > now)
    .map(([i, b]) => `<div class="srow"><span>${i} ${G.esc(b.n)}<br><span class="small muted">${Object.entries(b.st).map(([k, v]) => `+${G.fmt(v)} ${G.STAT_N[k] || k}`).join(", ")}${b.fx ? `, ${G.fxDesc(b.fx)}` : ''}</span></span><b class="small">${G.dur((b.until - now) / 1000)}</b></div>`).join('');
  const part = (t, h) => (h ? `<div class="kvh">${t}</div>${h}` : '');
  return `<div class="panel">${h3('Alle Werte', `${race.n} ${cls.n}`)}${part('Attribute', attr)}${part('Angriff', atk)}${part('Verteidigung', def)}${part('Sets', setRows(ch))}${part('Aktive Stärkungen', buffs)}${part('Trefferchance', hitTable)}${part('Boni aus Fortschritt', prog)}${part('Volk und Klasse', `<div class="small muted">${race.n}: ${race.d}</div><div class="small muted">${cls.n}: ${cls.d}</div>`)}</div>`;
}
