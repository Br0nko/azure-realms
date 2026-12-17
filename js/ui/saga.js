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
  return `<div class="sgtask">${line(SAGA_I[x.k], `<b>${G.esc(x.d)}</b>${prog ? ` <span class="muted">${prog}</span>` : ''}${sub ? `<br><span class="small muted">${sub}</span>` : ''}`, act)}${fill}${mats}</div>`;
}
const sagaRew = (S, path, got) => {
  const R = path ? [S.rw[path]] : [S.rw.a, S.rw.b];
  return `<div class="kvh">Lohn</div>${R.map(r => line('🎁', `<b class="q4">${G.esc(r.n)}</b><br><span class="small">${G.fxDesc(r.fx)}</span>`, '')).join('')}
    ${path ? '' : '<div class="small muted">Welches Teil du bekommst, hängt von deiner Entscheidung ab.</div>'}
    ${line('✦', `<b>${G.esc(S.acc.n)}</b><br><span class="small">${G.fxDesc(S.acc.fx)} für alle Helden, für immer</span>`, got ? '<span class="good">✓ erhalten</span>' : '<span class="small gold">beim ersten Mal</span>')}`;
};
function viewSaga(ch) {
  const A = G.sagaSt(ch), c = G.sagaCur(ch), AS = G.acc.saga || {};
  let cur = '';
  if (c) {
    const S = c.S, story = G.sagaStory(c);
    cur = `<div class="panel">${h3(`${S.i} ${G.esc(S.n)}`, `Kapitel ${c.i + 1} von ${c.n}`)}
      ${story ? `<div class="small lore sgstory">${G.esc(story)}</div>` : ''}
      ${sagaTask(ch, c)}
      ${c.x.k === 'pick' ? choices(c.x.o.map((o, i) => ['', o.t, `${o.d} · 🎁 ${G.esc(S.rw[o.v].n)}`, 'sagaPick', i])) : ''}
      ${sagaRew(S, c.st.path, AS[S.id])}
      <div class="btns"><button class="linkbtn" data-act="sagaPause">Saga ruhen lassen</button></div></div>`;
  }
  const done = G.SAGAS.filter(S => A.done[S.id]).length;
  const card = S => {
    const st = A.s[S.id], on = A.on === S.id, lock = ch.level < S.lv, fin = A.done[S.id];
    const n = st ? G.sagaSteps(ch, S).length : 0;
    const state = fin ? '<span class="good">✓ In diesem Leben vollendet</span>' : on ? `<span class="gold">Läuft · Kapitel ${st.i + 1} von ${n}</span>` : st ? `Ruht · Kapitel ${st.i + 1} von ${n}` : lock ? `🔒 ab Stufe ${S.lv}` : `ab Stufe ${S.lv} · ${G.esc(G.sagaWhere(S.steps[0]))}`;
    const bonus = `<span class="${AS[S.id] ? 'good' : 'gold'}">✦ ${G.fxDesc(S.acc.fx)}${AS[S.id] ? ' ✓' : ''}</span>`;
    const btn = fin || on || lock ? '' : `<button class="sm${st ? '' : ' pri'}" data-act="sagaStart" data-v="${S.id}">${st ? 'Fortsetzen' : 'Beginnen'}</button>`;
    return line(S.i, `<b>${G.esc(S.n)}</b><br><span class="small muted">${state}</span><br><span class="small">${bonus}</span>`, btn, lock ? 'locked' : on ? 'own' : '');
  };
  const all = `<div class="panel">${h3('Heldensagen', `${done} von ${G.SAGAS.length} vollendet`)}${G.SAGAS.map(card).join('')}
    <div class="small muted" style="margin-top:6px">Es läuft immer nur eine Saga. Ruht sie, bleibt dein Fortschritt erhalten.</div></div>`;
  return secs('saga', [c && ['Laufende Saga', cur], ['Alle Sagen', all, c ? `${done} von ${G.SAGAS.length} vollendet` : '']]) + help([['Heldensagen', 'Lange Questreihen, ganz freiwillig. Du nimmst eine Saga an, reist zu ihren Orten, besiegst bestimmte Gegner, besorgst Rohstoffe und triffst Entscheidungen. Deine Wahl bestimmt den Lohn: einen einzigartigen Gegenstand mit besonderer Wirkung, den es nirgends sonst gibt. Die erste Vollendung jeder Saga stärkt alle deine Helden für immer. Nach einer Wiedergeburt kannst du jede Saga erneut bestreiten.']]);
}

Object.assign(ACT, {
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
