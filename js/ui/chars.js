// Charakterübersicht und Charaktererstellung
function viewChars() {
  const cs = G.acc.chars, A = G.acc.active, M = G.MAX_LEVEL, now = Date.now();
  const back = cs.filter(c => G.expDone(c)), out = cs.filter(c => c.exp && !G.expDone(c)), idle = cs.filter((c, i) => i !== A && !c.exp);
  const card = (c, i) => {
    const cls = G.CLASSES[c.cls], act = i === A, done = G.expDone(c), e = c.exp && G.EXPS.find(x => x.h === c.exp.h), sp = G.spec(c), rest = charRest(c);
    const xp = c.level >= M ? [G.para(c).xp, G.paraNeed(G.para(c).lvl), `Paragon ${G.para(c).lvl}`] : [c.xp, G.xpNeed(c.level), ''];
    const tp = G.talentPoints(c), pf = G.paraFree(c), full = c.inv.length >= G.capacity(c);
    const pills = [rest ? `<span class="pill gold">💤 ${restMin(rest)} Erholung</span>` : '', tp > 0 ? `<span class="pill gold">🌳 ${tp} ${tp > 1 ? 'Talentpunkte' : 'Talentpunkt'}</span>` : '', pf > 0 ? `<span class="pill gold">⭐ ${pf} Paragon</span>` : '', full ? '<span class="pill bad">🎒 Taschen voll</span>' : ''].join('');
    let ex = '';
    if (done) ex = `<div class="chex"><span class="small good">🧭 Zurück: ${e.n}</span><button class="sm pri" data-act="expClaim" data-v="${i}">+${e.rest} Min. Erholung</button></div>`;
    else if (c.exp) ex = `<div class="chex"><span class="small">🧭 ${e.n}</span><span class="small muted">noch ${G.dur((c.exp.end - now) / 1000)}</span><div class="fill"><div style="width:${pct(now - c.exp.start, c.exp.end - c.exp.start)}%"></div></div></div>`;
    else if (!act) ex = `<div class="chex"><span class="small muted">🧭 Expedition</span><span class="chgo">${G.EXPS.map(x => `<button class="sm" data-act="expGo" data-v="${i}|${x.h}" title="${x.n}">${x.h} Std.</button>`).join('')}</span></div>`;
    return `<div class="chcard ${act ? 'cur' : ''}" data-act="charInfo" data-v="${i}">
      <div class="chtop"><span class="eqic" style="border-color:${cls.c}">${CLS_ICON[c.cls]}</span>
        <span class="eqtx"><b style="color:${cls.c}">${G.esc(c.name)}</b>${c.prestige ? ` <span class="small gold" title="Wiedergeburten">✦${c.prestige}</span>` : ''}<br><span class="small">Stufe ${c.level} <span class="muted">${G.RACES[c.race].n} ${cls.n}</span></span><br><span class="small muted">${sp >= 0 ? cls.trees[sp] + ' · ' : ''}${G.locName(c)}</span></span>
        ${act ? '<span class="pill gold">wird gespielt</span>' : `<button class="sm ${c.exp && !done ? '' : 'pri'}" data-act="play" data-v="${i}">${c.exp && !done ? 'Zurückrufen' : 'Spielen'}</button>`}</div>
      <div class="chxp"><div class="fill"><div style="width:${pct(xp[0], xp[1])}%"></div></div><span class="small muted">${xp[2] ? xp[2] + ' · ' : ''}${Math.floor(pct(xp[0], xp[1]))} %</span></div>
      ${pills ? `<div class="chpills">${pills}</div>` : ''}${ex}</div>`;
  };
  const order = cs.map((c, i) => i).sort((a, b) => (b === A) - (a === A) || a - b);
  const bulk = back.length > 1 ? todo(`🧭 <b>${back.length}</b> Charaktere sind zurück`, '<button class="pri" data-act="expAll">Alles abholen</button>')
    : idle.length > 1 ? `<div class="panel">${setRow('🧭', 'Alle losschicken', `${idle.length} freie Charaktere`, `<span class="chgo">${G.EXPS.map(x => `<button class="sm" data-act="expSend" data-v="${x.h}" title="${x.n}">${x.h} Std.</button>`).join('')}</span>`)}</div>` : '';
  return `${tiles([[cs.length, cs.length === 1 ? 'Charakter' : 'Charaktere'], [cs.filter(c => c.level >= M).length, `auf Stufe ${M}`], [out.length, 'auf Expedition']])}
    ${bulk}${secs('chars', [...order.map(i => ['Charaktere', card(cs[i], i)]), ['Charaktere', '<button class="chnew wide" data-act="newChar">＋ Neuer Charakter</button>'], ...(cs.length > 1 ? charCompare() : [])])}
    ${help([
      ['Charaktere', 'Gold, Lager, Bank, Ruf und Prestige teilen sich alle. Es kämpft nur, wer gerade spielt.'],
      ['Erholung', `Wer ruht, sammelt Erholung: 10 Min. je Stunde, höchstens ${restMin(G.restCap())}. Solange sie reicht, läuft das Spiel doppelt so schnell.`],
      ['Expeditionen', 'Wer nicht spielt, kann auf Expedition ziehen und bringt Erholung mit. Längere Reisen lohnen sich etwas mehr, wer zu früh heimkehrt, bringt nichts.']
    ])}`;
}
// Erholung eines Charakters in Minuten und als Text
const charRest = c => Math.floor(G.restOf(c));
const restMin = m => G.dur(Math.floor(m) * 60).replace(' 0 Min.', '');
// Kennzahlen eines Charakters (Schätzung mit der angelegten Ausrüstung)
const charNums = c => {
  let S = { hp: 0 }, dps = 0;
  try { S = c === G.char() && G.S ? G.S : G.calcStats(c); dps = G.estDps(c, S); } catch (e) { /* nicht berechenbar */ }
  const eq = G.SLOTS.map(s => c.eq[s]).filter(Boolean);
  return { dps, hp: S.hp, il: eq.length ? Math.round(eq.reduce((a, x) => a + (x.ilvl || 0), 0) / eq.length) : 0, lvl: c.level, para: c.para ? c.para.lvl : 0, tower: c.tower ? c.tower.best || 0 : 0 };
};
// Vergleich: ein Wert, alle Charaktere, der Größe nach
function charCompare() {
  const rows = G.acc.chars.map(c => ({ c, v: charNums(c) }));
  const opts = [['dps', 'Schaden'], ['hp', 'Gesundheit'], ['il', 'Ausrüstung'], ['para', 'Paragon'], ['tower', 'Turm']].filter(([k]) => ['dps', 'hp', 'il'].includes(k) || rows.some(r => r.v[k] > 0));
  const k = opts.some(([x]) => x === UI.cmpK) ? UI.cmpK : 'dps', max = Math.max(1, ...rows.map(r => r.v[k]));
  const unit = { dps: 'Schaden pro Sekunde, geschätzt', hp: 'Gesundheit', il: 'Ausrüstungsstufe im Durchschnitt', para: 'Paragon-Stufe', tower: 'Höchste geschaffte Turm-Etage' }[k];
  // Berufe: wer ist darin am weitesten?
  const profs = Object.keys(G.PROFS).map(p => { const b = G.acc.chars.filter(c => c.prof[p] !== undefined).sort((x, y) => y.prof[p] - x.prof[p])[0]; return `<div class="srow ${b ? '' : 'muted'}"><span>${G.PROFS[p].i} ${G.PROFS[p].n}</span><span class="nw">${b ? `<span style="color:${G.CLASSES[b.cls].c}">${G.esc(b.name)}</span> <b>${b.prof[p]}</b>` : 'niemand'}</span></div>`; }).join('');
  return [['Vergleich', `<div class="panel">${h3('Vergleich', 'alle Charaktere')}<div class="seg setseg" style="margin:0 0 6px">${opts.map(([x, n]) => `<button class="${k === x ? 'on' : ''}" data-act="cmpK" data-v="${x}">${n}</button>`).join('')}</div><div class="small muted" style="margin-bottom:6px">${unit}</div>
      ${rows.sort((a, b) => b.v[k] - a.v[k]).map(r => `<div class="chbar"><div class="unit small"><span><b style="color:${G.CLASSES[r.c.cls].c}">${G.esc(r.c.name)}</b> <span class="muted">Stufe ${r.c.level}</span></span><b>${G.fmt(r.v[k])}</b></div><div class="fill"><div style="width:${pct(r.v[k], max)}%;background:${G.CLASSES[r.c.cls].c}"></div></div></div>`).join('')}</div>`, 'alle Charaktere'], ['Berufe', `<div class="panel">${h3('Berufe', 'alle Charaktere')}${profs}</div>`, 'wer kann was']];
}
// Zurückgekehrte Expeditionen abholen: die Erholung geht an den gespielten Charakter
function expReport(ids, force) {
  const res = ids.map(i => G.expClaim(i, force)).filter(Boolean);
  if (!res.length) return UI.toast('Deine Erholung ist voll. Die Expedition wartet auf dich.');
  const min = Math.round(res.reduce((s, x) => s + x.min, 0));
  UI.restView({ t: res.length > 1 ? `${res.length} Charaktere sind zurück` : `${G.esc(res[0].ch.name)} ist zurück`, i: '🧭', min });
}
// ---------- Charaktererstellung ----------
const RACE_I = { human: '🧑', dwarf: '⛏️', gnome: '🧑‍🔧', elf: '🧝', orc: '👹', troll: '🧌', undead: '🧟', horn: '🐂' };
const FAC_I = { crown: '👑', pact: '🪓' };
// Namenssilben je Volk (Anfang, Ende)
const NAMES = {
  human: [['Al', 'Ber', 'Cor', 'Ed', 'Ger', 'Hel', 'Lor', 'Mar', 'Ro', 'Wil'], ['an', 'bert', 'da', 'en', 'in', 'mar', 'na', 'ric', 'win']],
  dwarf: [['Bal', 'Bor', 'Dur', 'Gim', 'Hal', 'Kor', 'Mor', 'Thra', 'Tor', 'Ul'], ['bur', 'da', 'din', 'grim', 'ga', 'li', 'nar', 'rik', 'run']],
  gnome: [['Bix', 'Fiz', 'Gli', 'Kni', 'Nib', 'Piz', 'Tik', 'Tüf', 'Wim', 'Zwi'], ['bel', 'bo', 'fi', 'ka', 'li', 'mo', 'nik', 'pi', 'zel']],
  elf: [['Ae', 'Cae', 'Ela', 'Fae', 'Ily', 'Lia', 'Nae', 'Sha', 'Syl', 'Tha'], ['dris', 'len', 'lia', 'nor', 'ra', 'riel', 'thas', 'via', 'wen']],
  orc: [['Bra', 'Dro', 'Gar', 'Gro', 'Kar', 'Mog', 'Rok', 'Shar', 'Ur', 'Zog'], ['dak', 'ga', 'gul', 'ka', 'mar', 'nak', 'ra', 'tar', 'zug']],
  troll: [['Ja', 'Ka', 'Mal', 'Ra', 'Sen', 'Ta', 'Vol', 'Xa', 'Za', 'Zul'], ['bali', 'jin', 'ka', 'kari', 'mba', 'rak', 'tu', 'wa', 'zi']],
  undead: [['Al', 'Cad', 'Dre', 'Gor', 'Mal', 'Mor', 'Ned', 'Sel', 'Var', 'Vel'], ['a', 'gor', 'ica', 'iel', 'mir', 'ric', 'tha', 'us', 'ven']],
  horn: [['Aku', 'Bran', 'Ha', 'Ka', 'Ma', 'Nah', 'Ota', 'Ta', 'Tor', 'Wa'], ['ha', 'huf', 'ka', 'kan', 'mu', 'nok', 'ra', 'tan', 'wa']]
};
const nameTaken = n => G.acc.chars.some(c => c.name.toLowerCase() === n.toLowerCase());
const rollName = r => { const [a, b] = NAMES[r], p = l => l[Math.floor(Math.random() * l.length)]; let n; for (let i = 0; i < 30; i++) { n = p(a) + p(b); if (n !== UI.cc.name && n.length > 3 && !nameTaken(n)) break; } return n; };
function viewCreate() {
  const cc = UI.cc, races = Object.entries(G.RACES).filter(([, r]) => r.f === cc.f);
  if (!cc.r || G.RACES[cc.r].f !== cc.f) cc.r = (races.find(([, r]) => r.cls.includes(cc.c)) || races[0])[0];
  const race = G.RACES[cc.r];
  if (!cc.c || !race.cls.includes(cc.c)) cc.c = race.cls[0];
  const cls = G.CLASSES[cc.c], ra = G.ABIL[race.act], n = G.acc.chars.length, infos = G.TREE_INFO[cc.c] || [];
  const facs = Object.entries(G.FACTIONS).map(([k, f]) => `<button class="ccf ${cc.f === k ? 'on' : ''}" data-act="ccF" data-v="${k}"><span class="ci">${FAC_I[k]}</span><b>${f.n}</b><span class="small muted">${f.d}</span></button>`).join('');
  const rts = races.map(([k, r]) => `<button class="${cc.r === k ? 'on' : ''}" data-act="ccR" data-v="${k}"><span class="ci">${RACE_I[k]}</span><b>${r.n}</b></button>`).join('');
  const cts = Object.entries(G.CLASSES).map(([k, c]) => { const ok = race.cls.includes(k); return `<button class="${cc.c === k ? 'on' : ''} ${ok ? '' : 'no'}" data-act="ccC" data-v="${k}" ${ok ? '' : `title="Passt nicht zu diesem Volk. Antippen wechselt das Volk."`}><span class="ci">${CLS_ICON[k]}</span><b style="color:${c.c}">${c.n}</b></button>`; }).join('');
  const kind = cls.ranged ? 'Fernkampf' : cls.melee && cls.caster ? 'Nahkampf und Zauber' : cls.melee ? 'Nahkampf' : cc.c === 'druid' ? 'Zauber und Gestalten' : 'Zauber';
  const tags = [kind, RES_N[cls.res], G.ARMOR_N[cls.armor] + (cls.armor40 ? `, ab 40 ${G.ARMOR_N[cls.armor40]}` : ''), cls.pet ? `Begleiter${cls.petLvl > 1 ? ` ab Stufe ${cls.petLvl}` : ''}` : ''].filter(Boolean);
  const first = cls.abil.map(id => G.ABIL[id]).filter(a => a && !a.talent).sort((a, b) => a.lvl - b.lvl).slice(0, 4);
  // Wichtigste Attribute der Klasse hervorheben
  const top = ['str', 'agi', 'int', 'spi'].filter(k => cls.w[k]).sort((a, b) => cls.w[b] - cls.w[a])[0];
  const stats = ['str', 'agi', 'sta', 'int', 'spi'].map(k => `<div class="${k === top ? 'top' : ''}"><b>${race.base[k] + cls.add[k]}</b><span>${{ str: 'Stärke', agi: 'Bewegl.', sta: 'Ausdauer', int: 'Intelligenz', spi: 'Willenskr.' }[k]}</span></div>`).join('');
  return `<div class="cchead"><b>${n ? 'Neuer Charakter' : 'Erschaffe deinen Helden'}</b><button class="sm" data-act="${n ? 'cancelCreate' : 'import'}">${n ? 'Abbrechen' : 'Spielstand einfügen'}</button></div>
    ${n ? '<div class="offnote" style="margin:0 0 10px">Gold, Bank, Ruf und Prestige-Boni gelten auch für diesen Charakter.</div>' : ''}
    ${secs('create', [['Volk', `<div class="panel"><h3>Fraktion</h3><div class="cct two">${facs}</div>
      <h3 style="margin-top:10px">Volk</h3><div class="cct four">${rts}</div>
        <div class="ccd"><div class="small"><b class="gold">${G.fxDesc(race.fx).split(', ').join(' · ')}</b></div>
          <div class="setrow"><span class="si">${ra.i}</span><span class="eqtx"><b>${ra.n}</b> <span class="small muted">Volksfähigkeit</span><br><span class="small muted">${ra.d}</span></span></div>
          <div class="small muted">Startgebiet: ${G.ZONE_MAP[race.start].n}</div></div></div>`],
    ['Klasse', `<div class="panel"><h3>Klasse</h3><div class="cct three">${cts}</div>
        ${race.cls.length < 9 ? `<div class="small muted" style="margin-top:6px">Blasse Klassen passen nicht zu diesem Volk. Tippst du sie an, wechselt das Volk.</div>` : ''}
        <div class="ccd"><div>${cls.d}</div><div class="cctags">${tags.map(t => `<span class="pill">${t}</span>`).join('')}</div></div></div>`],
    ['Einzelheiten', `<div class="panel">${h3(cls.n, race.n)}
          <div class="kvh">Spielweisen</div>${cls.trees.map((t, i) => { const r = (infos[i] || {}).r || 'dmg'; return `<div class="srow"><span><b>${t}</b><br><span class="small muted">${(infos[i] || {}).d || ''}</span></span><span class="small nw">${ROLE_I[r]} ${ROLE_T[r]}</span></div>`; }).join('')}
          <div class="kvh">Erste Fähigkeiten</div><div class="fxl">${first.map(a => `<div class="small">${a.i} ${a.n} <span class="muted">Stufe ${a.lvl}</span></div>`).join('')}</div>
          <div class="kvh">Startwerte</div><div class="keystats ccst">${stats}</div></div>`]])}
    <div class="ccbar"><div class="unit small"><span>${RACE_I[cc.r]} ${race.n} <b style="color:${cls.c}">${cls.n}</b></span><span class="muted">${G.FACTIONS[cc.f].n}</span></div>
      <div class="ccn"><input id="ccname" maxlength="16" placeholder="Name eingeben" aria-label="Name" autocomplete="off" spellcheck="false" value="${G.esc(cc.name || '')}"><button data-act="ccName" title="Zufälliger Name" aria-label="Zufälliger Name">🎲</button><button class="pri" data-act="create">Erstellen</button></div></div>`;
}
