// Fenster Held: Talente und Paragon
// ---------- Talente ----------
const ROLE_I = { dmg: '⚔️', tank: '🛡️', heal: '💚' }, ROLE_T = { dmg: 'Schaden', tank: 'Robust', heal: 'Kampfheiler' };
// Symbol eines Talents: gelernte/verstärkte Fähigkeit, sonst nach der ersten Wirkung
const TAL_ICON = { twoHPct: '🔨', dualPct: '⚔️', shieldHPct: '🛡️', armorAp: '🛡️', spiSp: '🕯️', hpSp: '❤️', fifthPct: '🖐️', castShieldPct: '🔰', counterCh: '↩️', resDmgPct: '💧', dotSpread: '🦠', petShare: '🤝', petHastePct: '🐾', petTwin: '🐺', critBuild: '📈', comboKeepCh: '♻️', comboStart: '🎬', stunPct: '🧊', openStun: '🪤', manaShieldPct: '🔵', healDmgPct: '🌟', overShieldPct: '🔰', shieldDmgPct: '🔰', instCritCh: '⚡', venomPct: '🧪', openCrit: '🎯', execAt: '⚰️', ohAbility: '🗡️', secondWind: '🌬️', extraChain: '⛓️', extraDouble: '🌪️', perDotPct: '🥀', afterPct: '👁️', echoFull: '🔊', clearDmgPct: '🎁', stunHitCh: '❄️', chaosPct: '🎲', eclipsePct: '🌗', hotPct: '🌱', hpRegPct: '💧', dodgeDmgPct: '💨', strPct: '💪', agiPct: '🤸', staPct: '❤️', intPct: '🧠', spiPct: '🕯️', apPct: '💪', dmgPct: '⚔️', physPct: '⚔️', spellPct: '✨', healPct: '💚', critAdd: '🎯', spellCritAdd: '🎯', hitAdd: '🏹', dodgeAdd: '💨', armorPct: '🛡️', hpPct: '❤️', manaPct: '💧', hastePct: '⚡', regenPct: '💧', petPct: '🐾', dotPct: '🩸', costPct: '🔹', critDmg: '💥', dmgTakenPct: '🧱', ohPct: '🗡️', firePct: '🔥', frostPct: '❄️', arcanePct: '🔮', shadowPct: '🌑', naturePct: '🌿', holyPct: '🌟', execPct: '☠️', freshPct: '🌅', bossPct: '👑', packPct: '👥', rampPct: '📈', critHealPct: '💗', killHealPct: '🍖', killResPct: '🔋', lowHpDrPct: '🧱', ignitePct: '🔥', extraAtkCh: '⚔️', cdResetCh: '🔁', clearCh: '🎁', thornsPct: '🌵', openShieldPct: '🔰', armorPen: '🪓', echoCh: '🔊', leechPct: '🧛', splashPct: '🌊', woundPct: '🩹', highHpDmgPct: '💯', lowHpDmgPct: '😤', killHastePct: '🏃', critHastePct: '⏩', critResPct: '🔋', dotCritCh: '🎲', cdrPct: '⏳', guardCh: '🔰', dodgeHealPct: '🍃', magicDrPct: '🔕', bossDrPct: '🐲', cheatPct: '🪽', xpPct: '📖', goldPct: '💰', dropPct: '🍀', gatherPct: '🧺', travelPct: '🥾', restPct: '🏕️', allPct: '⭐' };
const talIcon = t => { const k = Object.keys(t.fx)[0], a = k === 'grant' ? G.ABIL[t.fx[k]] : k.startsWith('ab_') ? G.ABIL[k.slice(3)] : null; return (a && a.i) || TAL_ICON[k] || '✦'; };
// Wirkung bei einem Rang, ohne „Erlernt:“ und HTML; kurz = für die Kacheln
const talFx = (t, r, kurz) => {
  if (t.fx.grant) { const a = G.ABIL[t.fx.grant]; return (kurz ? '' : `Neue Fähigkeit: ${a.n}. `) + (a.d || ''); }
  const s = G.fxDesc(t.fx, Math.max(1, r)); return kurz ? shy(s.replace(/\+([\d.,]+)\s?% Wirkung von ([^,]+)/g, '$2 +$1 %').replace(/(\p{L}{3})(schadens?|treffer|chance|wirkung|zeit|gesundheit|rüstung|punkte?n?|kraft|stärke|heilung|angriffe?)(?=\P{L}|$)/gu, '$1­$2').replace(/gegnerisch/g, 'gegne­risch')) : s;
};
// Trennstellen für lange Namen in den schmalen Kacheln (Browser trennen deutsche Wörter nicht überall selbst)
const SHY_END = /(?<=.{3})(kunde|meister|spezialisierung|brecher|rausch|erfahrung|rhythmus|gewebe|plan|richter|händigkeit|wunsch|taumel|schlag|blick|maschine|schritt|pause|knalle|panzer|experte|geschmiedet|schild|fahrer|stoß|instinkt|leser|witterung|jäger|schütze|pfeile|fieber|töter|überleben|angriff|stich|sprung|stelle|kampf|mörder|stärke|wirbel|kämpfer|schnelle|herz|machen|haut|haft|schleier|tanz|wandler|klinge|fokus|reichweite|verwundbarkeit|umarmung|gestalt|hülle|fänger|schutz|magie|furor|beherrschung|front|wissen|heilung|geschick|geboren|wächter|schnelligkeit|totem|sammler|sinnigkeit|absorption|begierig|kreislauf|krümmung|zauber|werfen|regen|brand|kuss|zunge|feuer|warnung|präzision|kanalisierung|treiben|entzug|sauger|trinker|splitter|intellekt|ausdauer|dämonologe|verbindung|blut|hunger|rüstung|blitz|meer|klasmus|glut|brunst|schatzung|aufgang|schnuppen|lauf|finsternis|kraft|schläge|reflexe|greifer|freund|wolke|erwachen|gewicht|schaft|brunnen|korb|wort|geformt|fest|herr|keit)/g;
const SHY_IN = ['Kriegs-handwerk', 'Vernich-tend', 'kleinzu-kriegen', 'Berserker-könig', 'Einzel-gänger', 'Einge-spielt', 'Doppel-schuss', 'Schlangen-gift', 'Unver-wüstlich', 'Rüstungs-zersetzer', 'Lebens-wichtig', 'Wetter-leuchten', 'Über-spannung', 'Gezeiten-macht', 'Verbren-n', 'Verschwen-der', 'Geschoss-hagel', 'Schlei-chend', 'Dämonen-könig', 'Welten-zerstörer', 'Sonnen-wende', 'Mond-gefieder', 'Dornen-hecke', 'Dornen-ranken', 'Durch-bohren', 'Verbes-sert', 'Unauf-haltsam', 'Verzweif-l', 'Erschüt-ter', 'Rücksichts-los', 'Unerschüt-terlich', 'Komman-dant', 'Unbezwing-bar', 'Flammen-des', 'Schützen-des', 'Über-fließ', 'Unbeug-sam', 'Entschlos-sen', 'Unermüd-lich', 'Unerbitt-lich', 'Gemein-same', 'Konzen-tr', 'Verstüm-meln', 'Schimmern-der', 'Verschlin-gend', 'Auf-ziehend', 'Wiederge-boren', 'Durch-dringend', 'Unbe-rührt', 'Unter-drückung', 'Schwä-chend', 'Dämo-nisch', 'Beschwö-rung', 'Zerstöre-risch', 'Vollkom-men', 'Verwunde-tes', 'Gelas-senheit', 'Verzwei-felt', 'Rechtschaf-fen', 'Abschir-mung'].map(s => [s.replace('-', ''), s.replace('-', '­')]);
const shy = n => n.split(' ').map(w => { if (w.length < 9) return w; for (const [a, b] of SHY_IN) if (w.startsWith(a)) { w = b + w.slice(a.length); break; } return w.replace(SHY_END, '­$1').replace(/(speziali|kanali)(sierung)/i, '$1­$2').replace(/(beherr)(schung)/i, '$1­$2').replace('Ver­brennung', 'Verbren­nung'); }).join(' ');
const pips = (r, max) => `<span class="pipr">${Array.from({ length: max }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join('')}</span>`;
// Spezialisierungen: Symbol, Punkte je Baum und Leiste mit den vier Plätzen
const specIcon = (ch, x) => (x.main >= 0 ? ROLE_I[(G.TALENTS[ch.cls][x.main].info || {}).r || 'dmg'] : '＋');
const specDist = x => x.pts.join(' / ') + (x.free > 0 ? ` · ${x.free} frei` : '');
const specBar = (ch, m = '') => { const w = G.C && G.C.specNext >= 0 && G.C.specNext !== null ? G.C.specNext : -1; return `<div class="specs">${G.specs(ch).map((s, i) => { const x = G.specInfo(ch, i); return `<button class="${x.cur ? 'on' : ''} ${w === i ? 'wait' : ''} ${x.sum || x.own ? '' : 'none'}" data-act="specGo" data-v="${i}${m}" title="${x.cur ? 'Aktiv, antippen zum Bearbeiten' : 'Zu dieser Spezialisierung wechseln'}"><i>${i + 1}</i><span>${shy(G.esc(x.name))}</span></button>`; }).join('')}</div>`; };
// Geplante Punkte: gelten je Charakter und Spezialisierung, bis sie übernommen oder verworfen werden
UI.plans = {};
const planKey = ch => `${ch.id}|${ch.specI || 0}`;
const talSig = tal => Object.keys(tal).filter(k => tal[k]).sort().map(k => k + tal[k]).join();
function planOf(ch) {
  const p = UI.plans[planKey(ch)]; if (!p) return null;
  if (p.base !== talSig(ch.tal) || talSig(p.tal) === p.base || !G.talValid(ch, p.tal)) { delete UI.plans[planKey(ch)]; return null; }
  return p.tal;
}
const planCh = ch => { const p = planOf(ch); return p ? Object.assign({}, ch, { tal: p }) : ch; };
const planSet = (ch, tal) => { UI.plans[planKey(ch)] = { base: talSig(ch.tal), tal }; };
// Entweder-oder umentscheiden: Verteilung mit diesem statt dem bisher gewählten Talent (null, wenn es nicht geht)
const talSwap = (ch, id) => { const o = G.talXor(ch, id); if (!o) return null; const t = Object.assign({}, ch.tal, { [id]: 1 }); delete t[o]; return G.talValid(ch, t) ? t : null; };
// Leiste unter dem Baum: was der Plan ändert, mit Übernehmen und Verwerfen
function planBar(ch) {
  const tal = planOf(ch); if (!tal) return '';
  const d = G.talDiff(ch, tal), p = G.talCompare(ch, tal), free = G.respecFree(ch), c = G.respecCost(ch);
  const v = (n, [a, b]) => { const x = a ? (b - a) / a * 100 : 0; return `<span><i>${n}</i><b class="${x > 0.04 ? 'good' : x < -0.04 ? 'bad' : 'muted'}">${Math.abs(x) <= 0.04 ? '±0' : `${x > 0 ? '+' : '−'}${G.dec(Math.abs(x), 1)}`} %</b></span>`; };
  return `<div class="tplan"><div class="tpv"><span class="tpn"><i>Geplant</i><b>${[d.add && `+${d.add}`, d.del && `−${d.del}`].filter(Boolean).join(' / ')}</b></span>${v('Schaden', p.dps)}${v('Gesundheit', p.hp)}${v('Rüstung', p.armor)}</div>
    <div class="tpb">${d.del ? `<span class="small muted">${free ? 'Heute gratis' : G.money(c)}</span>` : ''}<button class="sm" data-act="planNo">Verwerfen</button><button class="sm pri" data-act="planOk" ${G.acc.money < (d.del ? c : 0) ? 'disabled' : ''}>Übernehmen</button></div></div>`;
}
// Der Baum scrollt in seinem Kasten, alles Übrige öffnet sich über die Felder darüber; UI.treeBig zeigt ihn über den ganzen Bildschirm
function viewTalents(ch) {
  const T = planCh(ch), trees = G.TALENTS[ch.cls], pts = G.treePoints(T), free = G.talentPoints(T), all = G.talAll(ch), used = all - G.talentPoints(ch);
  // Beim ersten Öffnen den Baum mit den meisten Punkten zeigen
  if (UI.treeFor !== ch.id) { UI.treeFor = ch.id; const s = G.spec(ch); UI.tree = s >= 0 ? s : 0; }
  const ti = UI.tree, tree = trees[ti], inf = tree.info || { r: 'dmg', d: '' };
  const rowN = tree.rows, nextR = Math.floor(pts[ti] / 5) + 1, toNext = nextR < rowN ? nextR * 5 - pts[ti] : 0;
  const rows = Array.from({ length: rowN }, (_, r) => {
    const ids = tree.ids.filter(id => G.TAL[id].row === r), need = r * 5, locked = pts[ti] < need;
    return `<div class="trow ${locked ? 'locked' : ''}"><span class="rl" title="Benötigt ${need} Punkte in diesem Baum"><i>${need}</i><em>${r === rowN - 1 ? `Endtalent · ab ${need} Punkten` : need ? `ab ${need} Punkten` : 'Erste Reihe'}</em></span>${ids.map(id => {
      const t = G.TAL[id], rank = T.tal[id] || 0, dif = rank - (ch.tal[id] || 0), can = G.canLearnTalent(T, id), drop = G.canDropTalent(T, id), mech = G.isMechTal(t), q = t.req && G.TAL[t.req], open = G.talReqOk(T, id), other = G.talXor(T, id), swap = other && talSwap(T, id), or = t.xor ? Math.min(...t.xor.map(x => G.TAL[x].col - t.col).filter(d => d > 0)) : 0;
      return `<div class="tal2 ${t.cap ? 'cap' : ''} ${other ? 'off' : ''} ${dif ? 'plan' : ''} ${rank >= t.max ? 'max' : rank ? 'some' : ''} ${can ? 'can' : ''} ${open ? '' : 'shut'} ${t.fx.grant ? 'grant' : mech ? 'mech' : ''}" style="grid-column:${t.cap ? '2 / span 2' : t.col + 1}" data-act="talent" data-v="${id}">${q ? `<i class="tln ${open ? 'on' : ''}"></i>` : ''}${or > 0 && or < 9 ? `<i class="tor ${or > 1 ? 'far' : ''}">oder</i>` : ''}
        <div class="th"><span class="ti">${talIcon(t)}</span><b>${shy(t.n)}</b></div><span class="te">${talFx(t, rank, true)}${open ? '' : `<br><span class="treq">🔗 braucht ${q.n} ${T.tal[t.req] || 0}/${q.max}</span>`}</span>
        <div class="tf">${pips(rank, t.max)}<span class="small">${rank}/${t.max}${dif ? ` <b class="${dif > 0 ? 'good' : 'bad'}">${dif > 0 ? '+' : '−'}${Math.abs(dif)}</b>` : ''}</span><span class="tbt">${drop ? `<button class="tplus tminus" data-act="talSub" data-v="${id}" title="Punkt zurücknehmen" aria-label="Punkt aus ${t.n} zurücknehmen">−</button>` : ''}${can || swap ? `<button class="tplus" data-act="talAdd" data-v="${id}" title="${swap ? 'Hierhin wechseln' : 'Punkt vergeben'}" aria-label="${swap ? `Zu ${t.n} wechseln` : `Punkt in ${t.n} vergeben`}">${swap ? '⇄' : '+'}</button>` : ''}</span></div></div>`;
    }).join('')}</div>`;
  }).join('');
  // Zusammenfassung aller aktiven Talentwirkungen
  const sum = {}, grants = [];
  for (const id in ch.tal) {
    const t = G.TAL[id]; if (!t || !ch.tal[id]) continue;
    for (const k in t.fx) { if (k === 'grant') grants.push(G.ABIL[t.fx[k]]); else sum[k] = (sum[k] || 0) + t.fx[k] * ch.tal[id]; }
  }
  const fxLine = k => `<div class="small">${G.fxDesc({ [k]: Math.round(sum[k] * 10) / 10 })}</div>`;
  const ks = Object.keys(sum), ab = ks.filter(k => k.startsWith('ab_')), mk = ks.filter(k => G.MECH_FX.includes(k)), sk = ks.filter(k => !ab.includes(k) && !mk.includes(k));
  const sec = (t, h) => (h ? `<div class="kvh">${t}</div><div class="fxl">${h}</div>` : '');
  const sumHtml = `<div class="panel">${h3('Deine Talentwirkungen')}${used > 0 ? sec('Neue Fähigkeiten', grants.map(a => `<div class="small">${a.i} <b>${a.n}</b></div>`).join('')) + sec('Besondere Effekte', mk.map(fxLine).join('')) + sec('Stärkere Fähigkeiten', ab.map(k => `<div class="small">${(G.ABIL[k.slice(3)] || {}).i || ''} ${(G.ABIL[k.slice(3)] || {}).n || k} <b>+${G.dec(sum[k], sum[k] % 1 ? 1 : 0)} %</b></div>`).join('')) + sec('Werte', sk.map(fxLine).join('')) : '<div class="small muted">Sobald du Punkte vergibst, steht hier alles auf einen Blick.</div>'}</div>`;

  const rec = all ? G.recBuild(ch, ti) : {}, same = all > 0 && free === 0 && talSig(rec) === talSig(T.tal);
  const treeP = `<div class="panel ttree ${UI.treeBig ? 'big' : ''}">${all ? specBar(ch) : ''}<div class="trees tabs3">${trees.map((t, i) => { const r = (t.info || {}).r || 'dmg'; return `<button class="${i === ti ? 'on' : ''}" data-act="tree" data-v="${i}" title="${ROLE_T[r]}"><b>${t.n}</b><span class="tpm"><span class="small muted">${ROLE_I[r]}<em> ${ROLE_T[r]}</em></span><span class="tpt ${pts[i] ? 'gold' : 'muted'}">${pts[i]} ${pts[i] === 1 ? 'Punkt' : 'Punkte'}</span></span></button>`; }).join('')}</div>
    <div class="tfree"><span>${!all ? `Talente gibt es ab Stufe ${G.TAL_LVL} (noch ${G.TAL_LVL - ch.level})` : `${free > 0 ? `<b>${free}</b> ${free === 1 ? 'freier Punkt' : 'freie Punkte'}` : 'Alle Punkte verteilt'}${toNext ? `<br><span class="muted">🔒 noch ${toNext} bis zur nächsten Reihe</span>` : ''}`}</span>
      ${all ? (same ? '<span class="small good">✓ Empfohlen</span>' : `<button class="sm" data-act="recBuild" data-v="${ti}">✨ Empfehlung</button>`) : ''}<button class="sm" data-act="treeBig">${UI.treeBig ? '✕ Verkleinern' : '⤢ Vergrößern'}</button></div>
    <div class="tscroll"><div class="small muted tdesc">${inf.d}</div>${rows}</div>${planBar(ch)}</div>`;
  // Spezialisierungen und Zurücksetzen
  const gs = ch.gsets || [], cost = G.money(G.respecCost(ch));
  const manage = !all ? '' : `<div class="panel">${h3('Spezialisierungen', 'Wechsel jederzeit gratis')}
    ${G.specs(ch).map((s, i) => { const x = G.specInfo(ch, i); return setRow(specIcon(ch, x), `${i + 1}. ${G.esc(x.name)}`, `${x.sum ? specDist(x) : 'Noch keine Talente'}${x.gset >= 0 ? ` · 🧷 ${gs[x.gset] ? G.esc(gs[x.gset].n) : `Platz ${x.gset + 1}`}` : ''}`, `${x.cur ? '<span class="pill gold">aktiv</span>' : `<button class="sm pri" data-act="specGo" data-v="${i}">Wechseln</button>`}<button class="sm" data-act="specEdit" data-v="${i}" title="Name und Ausrüstung" aria-label="Bearbeiten">✎</button>`); }).join('')}
    ${G.specPlan(ch) ? setRow('📋', G.specs(ch)[ch.specI || 0].planNew ? 'Wieder im bisherigen Baum verteilen' : 'Wie früher verteilen', G.specs(ch)[ch.specI || 0].planNew ? 'Vergibt deine freien Punkte nach der Empfehlung für diesen Baum.' : 'Vergibt deine freien Punkte wie vor der Wiedergeburt.', '<button class="sm pri" data-act="specPlan">Verteilen</button>') : ''}
    ${used > 0 ? setRow('↩️', 'Talente zurücksetzen', `Nur die aktive Spezialisierung. ${G.respecFree(ch) ? 'Heute gratis.' : `Kosten: ${cost}. Einmal am Tag gratis.`}`, '<button class="sm danger" data-act="respec">Zurücksetzen</button>') : ''}</div>`;
  const mOpen = G.mileOpen(ch) > 0, para = paragonPanel(ch, mOpen), pf = G.paraFree(ch);
  const treeS = ['Baum', treeP];
  return secs('tal', [treeS, ['Paragon', para, pf ? `● ${pf} ${pf === 1 ? 'Punkt' : 'Punkte'} frei` : mOpen ? '● Meilenstein wählen' : `Stufe ${G.para(ch).lvl}`], ['Spezialisierungen', manage, 'gratis wechseln'], ['Wirkungen', sumHtml, 'im Überblick']]) + `${help([
    all && ['Spezialisierungen', 'Vier Plätze mit eigenen Talenten, Fähigkeiten und Gestalt oder Begleiter. Wechseln kostet nichts, auch im Kampf: Tippe dort deinen Helden an. Den aktiven Platz benennst du mit einem Tipp.'],
    ['Talente', 'Ab Stufe 10 bringt jede Stufe einen Punkt. Jede Reihe verlangt 5 Punkte mehr im Baum, nach 20 wartet eine neue Fähigkeit. Lila Talente verändern deine Spielweise.'],
    ['Ein Baum oder mehrere', 'Am Grund jedes Baums ruht ein mächtiges Endtalent für 45 Punkte. Wer aufteilt, verzichtet darauf, gewinnt aber Fähigkeiten aus zwei Bäumen.'],
    ['Entweder-oder', 'Stehen Talente mit „oder“ nebeneinander, gilt nur eines davon. Mit ⇄ wechselst du zum anderen.'],
    ['Planen', 'Mit + und − probierst du aus und siehst sofort, was sich ändert. Erst „Übernehmen“ zählt. Übernommene Punkte zurückzunehmen ist einmal am Tag gratis.'],
    para && ['Paragon', 'Auf Stufe 60 füllt Erfahrung die Paragon-Leiste. Jede volle Leiste gibt einen Punkt, alle zehn Stufen wählst du eine stärkere Wirkung. Paragon bleibt über die Wiedergeburt.']
  ])}`;
}

// Paragon-Punkte (ab Stufe 60)
function paragonPanel(ch, mOpen) {
  if (ch.level < G.MAX_LEVEL && !(ch.para && ch.para.lvl)) return '';
  const p = G.para(ch), free = G.paraFree(ch), auto = G.PARA[ch.autoPara] ? ch.autoPara : '';
  return `<div class="panel ${free > 0 || mOpen ? 'teach' : ''}">${h3('Paragon', `${free > 0 ? `<b class="gold">${free} ${free === 1 ? 'freier Punkt' : 'freie Punkte'}</b> · ` : mOpen ? '<b class="gold">Meilenstein wählen</b> · ' : ''}Stufe ${p.lvl}`)}
    ${mOpen ? mileHtml(ch) : ''}
    ${ch.level >= G.MAX_LEVEL ? `<div class="paraxp">${bar('xp', p.xp, G.paraNeed(p.lvl), `${G.fmt(p.xp)} / ${G.fmt(G.paraNeed(p.lvl))} EP`)}</div>` : '<div class="small muted">Deine Boni wirken weiter. Neue Paragon-Stufen gibt es wieder ab Stufe 60.</div>'}
    ${Object.entries(G.PARA).map(([k, x]) => { const n = p.pts[k] || 0; return `<div class="shoprow"><span class="eqic">${x.i}</span><span class="eqtx"><b>${x.n}</b> <span class="small muted">${n} ${n === 1 ? 'Punkt' : 'Punkte'}</span><br><span class="small">${n ? `<span class="gold">${G.fxDesc(x.fx, n)}</span>` : `<span class="muted">${G.fxDesc(x.fx)} pro Punkt</span>`}</span></span>
      <span class="nw">${free > 1 ? `<button class="sm" data-act="paraMax" data-v="${k}">alle</button> ` : ''}<button class="sm ${free > 0 ? 'pri' : ''}" data-act="paraAdd" data-v="${k}" ${free > 0 ? '' : 'disabled'}>+1</button></span></div>`; }).join('')}
    ${setRow('⭐', 'Neue Punkte automatisch verteilen', '', `<select data-act-change="paraAutoSet"><option value="">Aus</option>${Object.entries(G.PARA).map(([k, x]) => `<option value="${k}" ${auto === k ? 'selected' : ''}>${x.n}</option>`).join('')}</select>`)}
    ${p.lvl - free > 0 ? '<button class="sm wide" data-act="paraReset">Punkte neu verteilen (gratis)</button>' : ''}
    ${mOpen ? '' : mileHtml(ch)}</div>`;
}
// Meilensteine: offene zuerst, gewählte darunter; stehen im Kasten Paragon
function mileHtml(ch) {
  const p = G.para(ch), ml = G.mileList(ch), ms = p.ms || {}, isOpen = n => !(ms[n] >= 0), nextM = (Math.floor(p.lvl / 10) + 1) * 10;
  return `<div class="kvh">Meilensteine · nächster auf Paragon ${nextM}</div>${ml.slice().sort((a, b) => isOpen(b) - isOpen(a) || b - a).map(n => { const s = G.mileSet(n), c = ms[n]; return pick(`Paragon ${n}`, isOpen(n) ? s.map(o => `${o.n}: ${G.fxDesc(o.fx)}`).join('<br>') : G.fxDesc(s[c].fx), s.map((o, i) => [c === i, 'mile', `${n}|${i}`, `${o.i} ${o.n}`])); }).join('')}
    <div class="small muted" style="margin-top:6px">Zur Wahl stehen dann: ${G.mileSet(nextM).map(o => o.n).join(', ')}.</div>`;
}
