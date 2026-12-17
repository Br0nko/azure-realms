// Abenteuer: Fenster für Begegnungen, Tiefe Stollen und Prüfungen
// Große Auswahlknöpfe: [Symbol, Titel, Erklärung, Aktion, Wert, gesperrt]
const choices = list => `<div class="choices">${list.map(([i, t, d, a, v, off, cls]) => `<button class="choice ${cls || ''}" data-act="${a}" data-v="${v}" ${off ? 'disabled' : ''}>${i ? `<i>${i}</i>` : ''}<span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></button>`).join('')}</div>`;
const modalOpen = () => !$('modal').classList.contains('hidden');
// Solange das Fenster einer Begegnung offen ist, läuft ihre Zeit nicht weiter
{
  const m = UI.modal, c = UI.close, off = () => { if (G.C && G.C.enc) G.C.enc.open = 0; };
  UI.modal = h => { off(); m(h); }; UI.close = () => { off(); c(); };
}
// Wirkung einer Begegnung als Symbol und im Info-Fenster des Helden
const encEf = ch => (ch.encB ? [{ i: ch.encB.i, n: ch.encB.n, t: ch.encB.t, c: 'buf', d: G.fxDesc(ch.encB.fx) }] : []);
const runEf = ch => { const r = G.delveRun(ch); return r ? Object.keys(r.bless).map(id => { const b = G.BLESS[id], n = r.bless[id]; return `<div class="srow"><span>${b.i} ${b.n}${n > 1 ? ` ×${n}` : ''}<br><span class="small muted">${b.d || G.fxDesc(b.fx, n)}</span></span></div>`; }).join('') : ''; };

// ---------- Stollen ----------
const bagLine = l => { const n = l.items.length, c = l.chests.length, m = Object.values(l.mats).reduce((a, b) => a + b, 0); return [G.money(l.gold), n && `${n} ${n === 1 ? 'Teil' : 'Teile'}`, m && `${m} Material`, c && `${c} ${c === 1 ? 'Truhe' : 'Truhen'}`].filter(Boolean).join(' · '); };
// Kurzform für eine einzige Zeile
const bagIcons = l => { const m = Object.values(l.mats).reduce((a, b) => a + b, 0); return [G.money(l.gold), l.items.length && `🛡️ ${l.items.length}`, m && `🧱 ${m}`, l.chests.length && `🎁 ${l.chests.length}`].filter(Boolean).join(' · '); };
// Oben im Kampffenster: Räume, Beutel und Ausgang
function delvePlace(ch) {
  const r = G.delveRun(ch); if (!r) return '';
  return `<div class="pips rooms">${r.rooms.map((k, i) => `<i class="boss${i < r.i ? ' done' : i === r.i ? ' cur' : ''}" title="${G.DELVE_ROOMS[k].n}">${i <= r.i + 1 || k === 'boss' ? G.DELVE_ROOMS[k].i : '?'}</i>`).join('')}</div>
    <div class="unit small pline bagl"><span title="${bagLine(r.loot).replace(/<[^>]+>/g, '')}">🎒 ${bagIcons(r.loot)}</span><button class="sm" data-act="delveExit">Verlassen</button></div>`;
}
UI.delvePick = () => {
  const ch = G.char(), r = G.delveRun(ch); if (!r || !r.pick) return UI.close();
  const nx = G.DELVE_ROOMS[r.rooms[r.i]];
  UI.modal(`${mHead('✨', 'Wähle einen Segen', `Raum ${r.i} von ${r.rooms.length} geschafft · gilt nur für diesen Lauf`)}
    ${choices(r.pick.map(id => { const b = G.BLESS[id], n = r.bless[id] || 0; return [b.i, `${b.n}${n ? ` <span class="pill">schon ${n}×</span>` : ''}`, G.blessDesc(b), 'delveBless', id]; }))}
    <div class="offnote">Als Nächstes: ${nx.i} <b>${nx.n}</b><br><span class="muted">Im Beutel: ${bagLine(r.loot)}</span></div>
    <div class="btns"><button data-act="delveExit">Mit der Beute gehen</button><button data-act="close">Später wählen</button></div>`);
};
UI.delveEnd = (kind, o, r) => {
  const T = { win: ['🏆', 'Stollen geschafft!'], leave: ['⛏️', 'Stollen verlassen'], fail: ['💀', 'In der Tiefe gefallen'] }[kind], ch = G.char();
  const mats = Object.entries(o.mats).map(([id, n]) => `${n}× ${G.MATS[id].n}`).join(', ');
  UI.modal(`${mHead(T[0], T[1], `Tiefe ${r.d} · ${Math.min(r.i, r.rooms.length)} von ${r.rooms.length} Räumen · ${G.dur(r.time)}`)}
    ${kind === 'fail' ? '<div class="offnote">Die Hälfte deiner Beute ist in der Tiefe geblieben. Gehst du rechtzeitig, behältst du alles.</div>' : ''}
    <div class="srow"><span>Gold</span><b>${G.money(o.gold)}</b></div><div class="srow"><span>Erfahrung</span><b>+${G.fmt(o.xp)}</b></div>
    ${mats ? `<div class="srow"><span>Material</span><span class="small" style="text-align:right">${mats}</span></div>` : ''}
    ${o.chests.length ? `<div class="srow"><span>Truhen</span><b>${o.chests.map(t => `${G.CHESTS[t].i} ${G.CHESTS[t].n}`).join(', ')}</b></div>` : ''}
    ${o.items.map(x => line(itemTile(x.it), `${qn(x.it)}<br><span class="small muted">${itemKind(x.it)}</span>`, `<span class="small muted">${x.s}</span>`)).join('')}
    ${o.first ? `<div class="offnote">Neue Tiefe geschafft! Du darfst dir eine Belohnung aussuchen, und Tiefe ${r.d + 1} ist offen.</div>` : ''}
    <div class="btns">${o.first && (ch.qrew || []).length ? '<button class="pri" data-act="rewOpen">Belohnung wählen</button>' : '<button class="pri" data-act="delveGo">Neuer Lauf</button>'}<button data-act="close">Schließen</button></div>`);
};
// Abschnitte und Erklärungen für den Reiter Dungeons
function delveSecs(ch) {
  const D = G.delve(ch), r = G.delveRun(ch), ok = ch.level >= G.DELVE.lvl, d = r ? r.d : G.clamp(D.d || 1, 1, D.best + 1), st = Math.round((G.delveMult(d, 0) - 1) * 100);
  const tw = ch.level >= G.MAX_LEVEL && ['Turm', towerPanel(ch), `Rekord: Etage ${G.tower(ch).best}`], L = ['Stollen', `<div class="panel">${h3('⛏️ Tiefe Stollen', !ok ? `ab Stufe ${G.DELVE.lvl}` : D.best ? `geschafft: Tiefe ${D.best}` : 'noch nicht geschafft')}
    <div class="small muted">Sieben zufällige Räume, im letzten wartet der Herr der Tiefe. Nach jedem Raum wählst du einen von drei Segen.</div>
    <div class="small gold">Rolle: Rohstoffe und Edelsteine. Jeder geschaffte Lauf bringt einen Edelstein, eine neue Tiefe zwei.</div>
    <div class="srow"><span>Tiefe</span>${r ? `<b>${d}</b>` : `<span class="hero"><button class="sm" data-act="delveDepth" data-v="-1" ${d <= 1 ? 'disabled' : ''} aria-label="Weniger tief">−</button><b class="${d > 1 ? 'gold' : ''}">${d}</b><button class="sm" data-act="delveDepth" data-v="1" ${d > D.best ? 'disabled' : ''} aria-label="Tiefer">+</button></span>`}</div>
    <div class="srow"><span>Gegner</span><b>${st ? `+${st} % Stärke` : 'normal'}</b></div>
    <div class="srow"><span>Beute</span><b>${d > 1 ? `+${Math.round(1.5 * (d - 1))} Gegenstandsstufen, +${10 * (d - 1)} % Gold` : 'normal'}</b></div>
    <div class="srow"><span>Erfahrung</span><b>${d > 1 ? `+${Math.round(100 * G.DELVE.xpUp * (d - 1))} %` : 'meist mehr als im Gebiet'}</b></div>
    <div class="srow"><span>Dauer</span><b>etwa 3 bis 9 Min.</b></div>
    ${d > D.best ? '<div class="offnote">🎁 Schaffst du diese Tiefe zum ersten Mal, wählst du eines von drei blauen Teilen.</div>' : ''}
    ${r ? `<div class="offnote">Du bist gerade in Raum ${r.i + 1} von ${r.rooms.length}. Im Beutel: ${bagLine(r.loot)}</div><div class="btns"><button class="pri" data-act="tab" data-v="combat">Zum Kampf</button><button data-act="delveExit">Verlassen</button></div>`
    : `<button class="pri wide" data-act="delveGo" ${ok ? '' : 'disabled'}>Hinabsteigen${ok ? '' : ` (ab Stufe ${G.DELVE.lvl})`}</button>`}
    <div class="kvh">Diese Räume gibt es</div>${Object.values(G.DELVE_ROOMS).map(x => `<div class="srow"><span>${x.i} ${x.n}</span><span class="small muted">${{ fight: 'drei Gruppen', elite: 'zwei starke Gegner, sicher Ausrüstung', horde: 'viele schwache Gegner', vault: 'bewacht, viel Gold und eine Truhe', spring: 'volle Heilung und ein weiterer Segen', boss: 'blaues Teil und eine Truhe' }[Object.keys(G.DELVE_ROOMS).find(k => G.DELVE_ROOMS[k] === x)]}</span></div>`).join('')}</div>`, !ok ? `ab Stufe ${G.DELVE.lvl}` : D.best ? `geschafft: ${D.best}` : 'noch offen'];
  return { list: [L, tw], help: [['Stollen', `Beute wandert erst in deinen Beutel. Geh, wann du willst, und behalte alles, fällst du, bleibt die Hälfte zurück. Segen gelten nur für diesen Lauf. Jede Tiefe macht die Gegner ${Math.round(G.DELVE.depth * 100)} % stärker und die Beute besser.`], tw && towerHelp()] };
}

// ---------- Prüfungen ----------
const trialName = id => `${G.TRIALS[id].i} ${G.TRIALS[id].n}`;
// Auswahl im Fenster der Wiedergeburt
function trialPick() {
  const T = G.acc.trials || {}, open = Object.keys(G.TRIALS).filter(id => !T[id]); if (!open.length) { UI.trial = ''; return ''; }
  if (T[UI.trial]) UI.trial = '';
  const c = G.TRIALS[UI.trial];
  return `<div class="kvh">Prüfung (freiwillig)</div><select class="wide" data-act-change="trialSel" aria-label="Prüfung wählen"><option value="">Ohne Prüfung</option>${open.map(id => `<option value="${id}" ${UI.trial === id ? 'selected' : ''}>${trialName(id)}</option>`).join('')}</select>
    <div class="small trialtx">${c ? `${c.d}<br><span class="gold">Auf Stufe 60: +${G.FAME.trial} Ruhm für alle Helden.</span>` : `<span class="muted">Mit einer Erschwernis bis Stufe 60 spielen und dafür +${G.FAME.trial} Ruhm bekommen. Abbrechen geht jederzeit.</span>`}</div>`;
}
// Übersicht unter Ruhm → Wiedergeburt
function trialPanel(ch) {
  const T = G.acc.trials || {}, ids = Object.keys(G.TRIALS), n = ids.filter(id => T[id]).length, cur = ch.trial;
  return `<div class="panel">${h3('Prüfungen', `${n}/${ids.length} · für alle Helden`)}
    ${ids.map(id => { const t = G.TRIALS[id], on = cur && cur.id === id; return line(t.i, `<b>${t.n}</b><br><span class="small muted">${t.d}</span><br><span class="small gold">${T[id] ? '' : '🎁 '}🌟 +${G.FAME.trial} Ruhm</span>${on ? `<div class="small gold">Läuft: Stufe ${ch.level}/${G.MAX_LEVEL}${id === 'life' ? ` · ${cur.deaths || 0} von ${G.TRIAL_DEATHS} Niederlagen` : ''}</div>` : ''}`, T[id] ? '<span class="good">✓ aktiv</span>' : on ? '<button class="sm danger" data-act="trialStop">Abbrechen</button>' : '', T[id] ? 'own' : ''); }).join('')}
    <div class="small muted" style="margin-top:6px">Du wählst eine Prüfung bei der Wiedergeburt.</div></div>`;
}

Object.assign(ACT, {
  encOpen: () => {
    const e = G.C && G.C.enc; if (!e) return UI.toast('Die Begegnung ist vorbei.');
    UI.modal(`${mHead(e.i, e.n, 'Begegnung am Wegesrand')}<div class="small enctx">${e.x}</div>
      ${choices(e.o.map((o, i) => { const w = o.need, hv = w ? G.encHave(w) : 0; return ['', o.t, `${o.d}${o.cost ? `${o.d ? ' · ' : ''}kostet ${G.money(o.cost)}` : ''}${w ? ` · ${w.n} ${G.MSPEC_N[w.p]} ab ${['I', 'II', 'III', 'IV', 'V'][w.t - 1]} (du hast ${G.fmt(hv)})` : ''}`, 'encGo', i, (o.cost && G.acc.money < o.cost) || (w && hv < w.n)]; }))}
      <div class="btns"><button data-act="close">Später</button></div>`);
    e.open = 1;
  },
  encGo: v => {
    const r = G.encAnswer(G.char(), +v); if (!r) return UI.close(); if (r.err) return UI.toast(r.err);
    UI.modal(`${mHead(r.i, r.n)}<div class="small enctx">${r.txt}</div><div class="btns"><button class="pri" data-act="close">Weiter</button></div>`);
  },
  delveGo: () => { G.delveGo(G.char()); UI.close(); if (G.delveRun(G.char())) UI.tab = 'combat'; },
  delveDepth: v => G.delveDepth(G.char(), +v),
  delveOpen: () => UI.delvePick(),
  delveBless: v => { const ch = G.char(); G.delveBless(ch, v); const r = G.delveRun(ch); if (r && r.pick) UI.delvePick(); else UI.close(); },
  delveExit: () => {
    const r = G.delveRun(G.char()); if (!r) return UI.close();
    UI.modal(`${mHead('⛏️', 'Stollen verlassen?', `Raum ${Math.min(r.i + 1, r.rooms.length)} von ${r.rooms.length}`)}<div class="small">Du behältst alles aus deinem Beutel: <b>${bagLine(r.loot)}</b>. Der Lauf ist damit vorbei.</div>
      <div class="btns"><button class="pri" data-act="delveExitOk">Verlassen</button><button data-act="close">Weiterkämpfen</button></div>`);
  },
  delveExitOk: () => { UI.close(); G.delveLeave(G.char()); },
  trialSel: v => { UI.trial = v; ACT.rebirth(); },
  trialStop: () => { const ch = G.char(); if (!ch.trial) return; UI.modal(`${mHead('🏵️', 'Prüfung abbrechen?', trialName(ch.trial.id))}<div class="small">Du spielst normal weiter, bekommst den Bonus aber nicht. Bei der nächsten Wiedergeburt kannst du es erneut versuchen.</div><div class="btns"><button class="danger" data-act="trialStopOk">Prüfung abbrechen</button><button data-act="close">Weitermachen</button></div>`); },
  trialStopOk: () => { G.trialStop(G.char()); UI.close(); }
});
