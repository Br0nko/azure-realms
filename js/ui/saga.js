// Heldensagen: Unterreiter der Karte
const SAGA_I = { go: '🧭', kill: '⚔️', drop: '🧺', dun: '🏰', mats: '📦', pick: '⚖️', foe: '👑' };
const TIER_R = ['I', 'II', 'III', 'IV', 'V'];
function sagaTask(ch, c) {
  const x = c.x, C = G.C, here = G.sagaHere(ch, x), where = G.sagaWhere(x), need = G.sagaNeed(x);
  const at = where ? (here ? '<span class="good">📍 Du bist dort</span>' : `Ort: ${G.esc(where)}`) : '';
  let sub = at, prog = '', act = '', mats = '';
  if (x.k === 'drop') sub = `Fundstück: ${G.esc(x.it)} · ${at}`;
  if (x.k === 'kill' || x.k === 'drop') prog = `${c.st.p}/${need}`;
  if (x.k === 'mats') {
    const have = G.sagaHave(x);
    sub = `Rohstoffe ab Stufe ${TIER_R[x.t - 1]}, auch aus dem Lager aller Helden`; prog = `${Math.min(have, need)}/${need}`;
    act = `<button class="sm pri" data-act="sagaGive" ${have >= need ? '' : 'disabled'}>Abgeben</button>`;
    // Je Art: Stand und woher sie kommt
    mats = Object.entries(x.g).map(([p, n]) => { const M = G.SAGA_MAT[p], h = Math.min(n, G.sagaHaveK(x, p)); return `<div class="srow sgmat"><span>${M[1]} ${M[0]}<br><span class="small muted">${M[2]}</span></span><b class="${h >= n ? 'good' : ''}">${h}/${n}</b></div>`; }).join('');
    if (have < need && ch.level >= G.DELVE.lvl) mats += '<div class="sgmat"><button class="linkbtn" data-act="goSub" data-v="map|dungeon">Zu den Tiefen Stollen ›</button></div>';
  } else if (x.k === 'foe' && here) {
    const coming = C.sagaFoe || (C.mob && C.mob.saga);
    act = coming ? '<span class="small gold">Kommt als Nächstes</span>' : '<button class="sm pri" data-act="sagaCall">⚔️ Herausfordern</button>';
    if (c.st.l) sub = `${c.st.l}× entkommen, jetzt −${G.sagaWeak(c.st.l)} % schwächer · ${at}`;
  } else if (x.k !== 'pick' && !here) act = `<button class="sm pri" data-act="sagaGo">${x.dg ? 'Zum Dungeon' : 'Hinreisen'}</button>`;
  const fill = prog ? `<div class="fill"><div style="width:${pct(x.k === 'mats' ? G.sagaHave(x) : c.st.p, need)}%"></div></div>` : '';
  const echo = x.echo ? `<div class="small gold sgecho">↩ ${G.esc(G.sagaEchoTxt(x.echo))}</div>` : '';
  return `<div class="sgtask">${line(SAGA_I[x.k], `<b>${G.esc(x.d)}</b>${prog ? ` <span class="muted">${prog}</span>` : ''}${sub ? `<br><span class="small muted">${sub}</span>` : ''}`, act)}${fill}${mats}${echo}</div>`;
}
const sagaRew = (S, path, got) => {
  const R = path ? [S.rw[path]] : [S.rw.a, S.rw.b];
  const P = path ? [path] : ['a', 'b'];
  return `<div class="kvh">Lohn</div>${R.map((r, i) => line('🔮', `<b class="q4">${G.esc(r.n)}</b> <span class="small muted">Relikt</span><br><span class="small">${G.fxDesc(r.fx)}</span>`, G.sagaGot(S.id, P[i]) ? '<span class="small muted">schon erhalten</span>' : got ? '<span class="small gold">neu</span>' : '')).join('')}
    ${path ? '' : '<div class="small muted">Welches Relikt du bekommst, hängt von deiner Entscheidung ab.</div>'}
    ${line('🌟', `<b>+${G.FAME.saga} Ruhm</b><br><span class="small">beim ersten Mal, +${G.FAME.path2} für den zweiten Weg</span>`, got ? '<span class="good">✓ erhalten</span>' : '<span class="small gold">beim ersten Mal</span>')}`;
};
function viewSaga(ch) {
  const A = G.sagaSt(ch), c = G.sagaCur(ch), AS = G.acc.saga || {};
  let cur = '';
  if (c) {
    const S = c.S, story = G.sagaStory(c);
    cur = `<div class="panel">${h3(`${S.i} ${G.esc(S.n)}`, `Kapitel ${c.i + 1} von ${c.n}`)}
      ${story ? `<div class="small lore sgstory">${G.esc(story)}</div>` : ''}
      ${sagaTask(ch, c)}
      ${c.x.k === 'pick' ? choices(c.x.o.map((o, i) => ['', o.t, `${o.d} · 🎁 ${G.esc(S.rw[o.v].n)}${G.sagaGot(S.id, o.v) ? ' (schon erhalten)' : AS[S.id] ? ' (neu)' : ''}`, 'sagaPick', i])) : ''}
      ${sagaRew(S, c.st.path, AS[S.id])}
      <div class="btns"><button class="linkbtn" data-act="sagaPause">Saga ruhen lassen</button></div></div>`;
  }
  const done = G.SAGAS.filter(S => A.done[S.id]).length;
  const card = S => {
    const st = A.s[S.id], on = A.on === S.id, lock = ch.level < S.lv, fin = A.done[S.id];
    const n = st ? G.sagaSteps(ch, S).length : 0;
    const state = fin ? '<span class="good">✓ In diesem Leben vollendet</span>' : on ? `<span class="gold">Läuft · Kapitel ${st.i + 1} von ${n}</span>` : st ? `Ruht · Kapitel ${st.i + 1} von ${n}` : lock ? `🔒 ab Stufe ${S.lv}` : `ab Stufe ${S.lv} · ${G.esc(G.sagaWhere(S.steps[0]))}`;
    const open2 = AS[S.id] && ['a', 'b'].find(p => !G.sagaGot(S.id, p)), gotN = ['a', 'b'].filter(p => G.sagaGot(S.id, p)).length;
    const ec = !st && !fin ? G.sagaEchoFor(S) : [];
    const bonus = `<span class="${AS[S.id] ? 'good' : 'gold'}">🌟 +${G.FAME.saga} Ruhm${AS[S.id] ? ' ✓' : ''}</span>${open2 && gotN ? `<br><span class="gold">🔮 Anderer Weg offen: ${G.esc(S.rw[open2].n)}</span>` : ''}${ec.length ? `<br><span class="gold">↩ ${ec.map(k => G.esc(G.SAGA_MAP[k.split(':')[0]].n)).join(', ')} wirkt hier nach</span>` : ''}`;
    const btn = fin || on || lock ? '' : `<button class="sm${st ? '' : ' pri'}" data-act="sagaStart" data-v="${S.id}">${st ? 'Fortsetzen' : 'Beginnen'}</button>`;
    return line(S.i, `<b>${G.esc(S.n)}</b><br><span class="small muted">${state}</span><br><span class="small">${bonus}</span>`, btn, lock ? 'locked' : on ? 'own' : '');
  };
  const all = `<div class="panel">${h3('Heldensagen', `${done} von ${G.SAGAS.length} vollendet`)}${G.SAGAS.map(card).join('')}
    <div class="small muted" style="margin-top:6px">Es läuft immer nur eine Saga. Ruht sie, bleibt dein Fortschritt erhalten.</div></div>`;
  const rl = G.relicList(), on = G.relicsOn(ch), slots = G.relicSlots();
  return secs('saga', [c && ['Laufende Saga', cur], ['Alle Sagen', all, c ? `${done} von ${G.SAGAS.length} vollendet` : ''],
    ['Relikte', relicPanel(ch), rl.length ? `${on.length} von ${slots} getragen` : 'noch keine'],
    ch.level >= G.MAX_LEVEL && Object.keys(AS).length && ['Epilog', epiPanel(ch), `${G.SAGAS.filter(G.sagaEpiOpen).length} offen`]
  ]) + help([
    ['Heldensagen', 'Lange Questreihen, ganz freiwillig. Du nimmst eine Saga an, reist zu ihren Orten, besiegst bestimmte Gegner, besorgst Rohstoffe und triffst Entscheidungen. Deine Wahl bestimmt den Lohn: ein Relikt mit besonderer Wirkung. Nach einer Wiedergeburt kannst du jede Saga erneut bestreiten und den anderen Weg gehen.'],
    ['Folgen', 'Was du in einer Saga entscheidest, wirkt in späteren Sagen nach: Manche Schritte werden leichter oder verlaufen anders. Es zählt jeweils deine letzte Wahl.'],
    ['Relikte', `Relikte haben keine Werte, nur ihre Wirkung. Sie gehören allen Helden und bleiben nach einer Wiedergeburt. Du trägst ${slots === 1 ? 'eines' : slots} zugleich, je Saga höchstens eines. Ruhm-Stufe 10 und 32 schalten weitere Plätze frei.`],
    ['Epilog', `Auf Stufe ${G.MAX_LEVEL} kehrt der Endgegner jeder vollendeten Saga zurück, jedes Mal stärker. Jeder Sieg hebt die Relikte dieser Saga um eine Stufe, bis Stufe ${G.RELIC_MAX}. Jede Stufe verstärkt ihre Wirkung um ${Math.round(G.RELIC_STEP * 100)} % und gibt +${G.FAME.relic} Ruhm.`]
  ]);
}

// Relikte: tragen und wechseln
function relicPanel(ch) {
  const rl = G.relicList(), on = G.relicsOn(ch), slots = G.relicSlots();
  if (!rl.length) return `<div class="panel">${h3('Relikte', `${slots} Platz`)}<div class="small muted">Jede vollendete Saga schenkt dir ein Relikt. Es wirkt ohne Werte, nur mit seiner besonderen Wirkung, und bleibt für alle Helden.</div></div>`;
  return `<div class="panel">${h3('Relikte', `${on.length} von ${slots} getragen`)}${rl.map(r => {
    const worn = on.includes(r.rid), same = on.find(x => x !== r.rid && x.split(':')[0] === r.id);
    const btn = worn ? `<button class="sm" data-act="relicToggle" data-v="${r.rid}">Ablegen</button>` : `<button class="sm ${on.length < slots || same ? 'pri' : ''}" data-act="relicToggle" data-v="${r.rid}" ${on.length >= slots && !same ? 'disabled' : ''}>${same ? 'Tauschen' : 'Tragen'}</button>`;
    return line(r.S.i, `<b class="q4">${G.esc(r.R.n)}</b> <span class="small muted">Stufe ${r.lv}/${G.RELIC_MAX}</span><br><span class="small ${worn ? 'good' : ''}">${G.fxDesc(G.relicFx(r.rid))}</span>`, btn, worn ? 'own' : '');
  }).join('')}${on.length >= slots && slots < 3 ? `<div class="small muted" style="margin-top:6px">Weitere Plätze ab Ruhm-Stufe ${slots === 1 ? 10 : 32}.</div>` : ''}</div>`;
}
// Epilog: die Endgegner vollendeter Sagen auf Stufe 60
function epiPanel(ch) {
  const C = G.C, list = G.SAGAS.filter(S => (G.acc.saga || {})[S.id]);
  return `<div class="panel">${h3('Epilog', 'stärkt die Relikte')}${list.map(S => {
    const f = G.sagaEpi(S), lv = G.relicLv(S.id), max = lv >= G.RELIC_MAX, here = ch.loc.type === 'zone' && ch.loc.id === f.z;
    const coming = C.sagaFoe && C.sagaFoe.epi && C.sagaFoe.id === S.id || C.mob && C.mob.epi && C.mob.saga === S.id;
    const btn = max ? '<span class="good">✓ höchste Stufe</span>' : coming ? '<span class="small gold">Kommt als Nächstes</span>' : here ? `<button class="sm pri" data-act="sagaEpi" data-v="${S.id}">⚔️ Herausfordern</button>` : `<button class="sm" data-act="sagaEpiGo" data-v="${S.id}">Hinreisen</button>`;
    return line(S.i, `<b>${G.esc(f.f)}</b><br><span class="small muted">${G.esc(G.ZONE_MAP[f.z].n)} · Relikt-Stufe ${lv}/${G.RELIC_MAX}${max ? '' : ` · Epilog ${lv}`}</span>`, btn, max ? 'own' : '');
  }).join('')}<div class="small muted" style="margin-top:6px">Jeder Epilog ist härter als der vorige. Ab Stufe 3 brauchst du meist Ausrüstung aus dem Schlachtzug.</div></div>`;
}

Object.assign(ACT, {
  relicToggle: v => { const e = G.relicToggle(G.char(), v); if (e) UI.toast(e); },
  sagaEpi: v => { const e = G.sagaEpiCall(G.char(), v); if (e) return UI.toast(e); UI.toast('Er stellt sich dir nach diesem Kampf.'); UI.tab = 'combat'; },
  sagaEpiGo: v => { const S = G.SAGA_MAP[v]; if (!S) return; const z = G.sagaEpi(S).z, ch = G.char(); ACT.travel('zone:' + z); if (ch.loc.id === z) ch.stay = z; },
  sagaStart: v => { const e = G.sagaStart(G.char(), v); if (e) UI.toast(e); },
  sagaPause: () => G.sagaPause(G.char()),
  sagaGo: () => {
    const ch = G.char(), c = G.sagaCur(ch); if (!c) return;
    const x = c.x;
    if (x.dg) { ACT.travel('dungeon:' + x.dg); return; }
    if (x.z) { ACT.travel('zone:' + x.z); if (ch.loc.id === x.z) ch.stay = x.z; }
  },
  sagaGive: () => { const e = G.sagaGive(G.char()); if (e) UI.toast(e); },
  sagaPick: v => { const e = G.sagaPick(G.char(), +v); if (e) UI.toast(e); },
  sagaCall: () => { const e = G.sagaCall(G.char()); if (e) return UI.toast(e); UI.toast('Er stellt sich dir nach diesem Kampf.'); UI.tab = 'combat'; }
});
