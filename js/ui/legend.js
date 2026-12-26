// Buch der Legenden und das Aufdecken legendärer Funde
const legSlot = p => G.SLOT_N[p.slot];
// Zeile einer Kraft: gefunden mit Wirkung, sonst mit Fundort und Chance
const legRow = (ch, p, other) => {
  const b = G.legBook(), wait = b.find.some(f => f.id === p.id), got = b.got[p.id] && !wait, s = G.legSrc(p), on = !other && G.legOf(ch).some(x => x.id === p.id);
  const where = `📍 ${G.esc(s.d.n)}<br>${G.esc(s.boss)}`;
  return `<div class="curow" data-act="legInfo" data-v="${p.id}">${line(got ? p.i : '🌠', `<b class="${got ? 'q5' : ''}">${G.esc(p.n)}</b> <span class="small muted">${legSlot(p)}</span><br><span class="small ${got ? '' : 'muted'}">${wait ? '<span class="gold">wartet darauf, aufgedeckt zu werden</span>' : got ? p.d : where}</span>`, `${on ? '<span class="good small">✓ wirkt</span>' : wait ? '' : `<b class="${got ? 'muted' : 'q5'}">${Math.round(G.legChance(p) * 100)}\u00a0%</b>`}<span class="chev">›</span>`, on || (other && got) ? 'own' : '')}</div>`;
};
// Kräfte, die dieser Held besitzt (Held → Kräfte)
const legHas = ch => G.legFor(ch.cls).some(p => G.legBook().got[p.id]);
function legWorn(ch) {
  const l = G.legFor(ch.cls).filter(p => G.legBook().got[p.id]), n = G.legOf(ch).length;
  return `<div class="panel legl">${h3('Legendäre Kräfte', `${n} von ${G.LEG_MAX} aktiv`)}${l.length ? l.map(p => legRow(ch, p)).join('') : `<div class="small muted">Noch keine gefunden. Jede gehört zu einem bestimmten Boss, das Buch der Legenden zeigt dir, zu welchem.</div>`}
    <div class="btns"><button class="sm" data-act="offGo" data-v="fame|curio">Buch der Legenden</button></div></div>`;
}
function legPanel(ch) {
  const l = G.legFor(ch.cls), got = G.legBook().got, n = l.filter(p => got[p.id]).length, all = G.POWERS.filter(p => got[p.id]).length;
  const open = l.filter(p => !got[p.id] || G.legBook().find.some(f => f.id === p.id)), mine = l.filter(p => !open.includes(p));
  const part = (t, sub, x) => x.length ? `<div class="kvh legh"><span>${t}</span><span>${sub}</span></div>${x.map(p => legRow(ch, p)).join('')}` : '';
  return `<div class="panel legl">${h3('🌠 Buch der Legenden', `${n} von ${l.length}`)}
    ${G.legWait(ch) ? '<button class="pri wide" data-act="legOpen">Fund aufdecken</button>' : ''}
    ${part('Gefunden', `${G.legOf(ch).length} von ${G.LEG_MAX} aktiv`, mine)}${part('Noch zu finden', 'Chance je Sieg', open)}
    <div class="btns"><button class="sm" data-act="legAll">Andere Klassen (${all}/${G.POWERS.length})</button></div></div>`;
}
Object.assign(ACT, {
  legAll: () => {
    const ch = G.char();
    UI.modal(`${mHead('🌠', 'Buch der Legenden', 'Kräfte der anderen Klassen')}${Object.keys(G.CLASSES).filter(c => c !== ch.cls).map(c => `<div class="kvh" style="color:${G.CLASSES[c].c}">${G.CLASSES[c].n}</div>${G.POWERS.filter(p => p.cls === c).map(p => legRow(ch, p, 1)).join('')}`).join('')}
      <div class="btns"><button data-act="close">Schließen</button></div>`);
  },
  legInfo: v => {
    const ch = G.char(), p = G.POWER_MAP[v], b = G.legBook(), s = G.legSrc(p), mine = !p.cls || p.cls === ch.cls, wait = b.find.some(f => f.id === v), got = b.got[v] && !wait, best = G.legBest(ch, v);
    if (wait && mine) return ACT.legOpen();
    const bank = mine && !G.legOwn(ch, v) && G.legBank(v), it = mine && G.legOwn(ch, v), worn = it && !ch.inv.includes(it), il = G.legIlvl(ch, best.plus), old = it && G.legStale(ch, it), c = G.legForgeCost(ch, it);
    const btn = [];
    if (got && mine && it && !worn) btn.push(`<button class="${old ? '' : 'pri'}" data-act="item" data-v="${it.id}">Ansehen</button>`);
    if (bank) btn.push(`<button class="pri" data-act="offGo" data-v="bags|store">Zur Bank</button>`);
    else if (got && mine && (!it || old)) btn.push(ch.level < G.LEG_LVL ? `<button disabled>🔒 ab Stufe ${G.LEG_LVL}</button>` : `<button class="pri" data-act="legForge" data-v="${v}" ${G.canPay(c) ? '' : 'disabled'}>${it ? 'Anpassen' : 'Schmieden'}</button>`);
    if (mine && ch.level >= s.d.lv[0] - 2 && ch.loc.id !== s.d.id) btn.push(`<button class="${btn.length ? '' : 'pri'}" data-act="legGo" data-v="${v}">Hinreisen</button>`);
    UI.modal(`${mHead(p.i, G.esc(p.n), `${legSlot(p)} · ${p.cls ? G.CLASSES[p.cls].n : 'alle Klassen'}`, '', { ic: got ? 'qb5' : '', tc: got ? 'q5' : '' })}
      <div class="mt6 mb6 ${got ? 'q5' : ''}">${p.d}</div><div class="small lore">„${p.lore}“</div>
      <div class="srow"><span>Fundort</span><span class="tar">${G.esc(s.boss)}<br><span class="small muted">${G.esc(s.d.n)}, Stufe ${s.d.lv[0]}${s.d.lv[1] > s.d.lv[0] ? '–' + s.d.lv[1] : ''}</span></span></div>
      ${!mine ? '' : `<div class="srow"><span>${got ? 'Chance auf eine neue Fassung' : 'Chance beim nächsten Sieg'}</span><b class="q5">${Math.round(G.legChance(p) * 100)}\u00a0%</b></div>`}
      ${got && mine ? `<div class="srow"><span>Nebenwerte</span><span class="tar">${G.legSec(best.sec)}${best.plus ? `<br><span class="small gold">+${best.plus} iLvl auf Stufe ${G.MAX_LEVEL}</span>` : ''}</span></div><div class="srow"><span>${it ? (worn ? 'Du trägst es' : 'Liegt in den Taschen') : bank ? 'Liegt in der Bank' : 'Dieser Held besitzt es nicht'}</span><span>${it || bank ? `iLvl ${(it || bank).ilvl}` : ''}</span></div>${(it && !old) || bank ? '' : `<div class="srow"><span>${it ? 'Auf deinen Stand bringen' : 'Neu schmieden'}<br><span class="small muted">iLvl ${il}${it ? ', Verbesserungen bleiben' : ''}</span></span><span class="small">${costLine(c)}</span></div>`}` : ''}
      ${mine || got ? '' : `<div class="small muted">Nur ein Held der Klasse ${G.CLASSES[p.cls].n} kann es finden.</div>`}
      <div class="btns">${btn.join('')}<button data-act="close">Schließen</button></div>`);
  },
  legGo: v => { const d = G.legSrc(G.POWER_MAP[v]).d; UI.close(); ACT.travel(`${d.raid ? 'raid' : 'dungeon'}:${d.id}`); },
  legForge: v => { const e = G.legForge(G.char(), v); if (e) return UI.toast(e); G.sfx('epic'); UI.toast('🌠 Geschmiedet!'); ACT.legInfo(v); },
  legKeep: v => { const it = G.legTake(G.char(), v === '1'); UI.close(); if (it) UI.toast(v === '1' ? 'Bisherige Werte behalten.' : '🌠 Neue Werte übernommen!'); },
  // Aufdecken in drei Schritten: Licht, Name, Kraft
  legOpen: () => {
    const f = G.legWait(G.char()); if (!f) return;
    UI.modal(`<div class="legrev s0" data-act="legStep" data-v="1" role="button"><div class="beam"></div><div class="lgi">❔</div><div class="lgt">Ein Lichtstrahl aus Gold und Glut</div><div class="small muted">Antippen, um hineinzugreifen</div></div>`);
  },
  legStep: v => {
    const ch = G.char();
    if (v === '1') {
      const f = G.legWait(ch); if (!f) return UI.close();
      const p = G.POWER_MAP[f.id]; G.sfx('blue');
      return UI.modal(`<div class="legrev s1" data-act="legStep" data-v="2" role="button"><div class="beam"></div><div class="lgi qb5">${G.itemIcon({ k: 'armor', slot: p.slot })}</div><div class="lgt q5">Legendär</div><div class="small">${legSlot(p)}${p.cls ? ` · ${G.CLASSES[p.cls].n}` : ''}</div><div class="small muted">Antippen, um es aufzudecken</div></div>`);
    }
    // Schon einmal gefunden: alte oder neue Nebenwerte wählen
    const K = G.legPeek(ch); if (!K) return UI.close();
    if (K.a) {
      const p = G.POWER_MAP[K.f.id], up = ch.level >= G.MAX_LEVEL && K.plus > K.was, st = it => Object.entries(it.st).map(([k, x]) => `${G.STAT_N[k].startsWith('%') ? `+${x}\u00a0%${G.STAT_N[k].slice(1)}` : `+${G.fmt(x)} ${G.STAT_N[k]}`}`).join('<br>');
      const val = (v, n) => `<div><b class="${G.pctCls(v)}">${G.pctTxt(v)}</b><span>${n}</span></div>`;
      G.sfx('epic');
      return UI.modal(`<div class="legrev s2 re"><div class="beam"></div><div class="lgi qb5">${p.i}</div><div class="lgt q5">${G.esc(p.n)}</div>${up ? `<div class="small gold">Höheres Itemlevel: +${K.plus - K.was}. Das behältst du in jedem Fall.</div>` : '<div class="small muted">Eine neue Fassung. Welche Werte soll es tragen?</div>'}
        <div class="lgc"><div><b>Bisher</b><span class="small">${st(K.a)}</span></div><div class="on"><b class="q5">Neu</b><span class="small">${st(K.b)}</span></div></div></div>
        <div class="kvh">Mit den neuen Werten</div><div class="keystats n3">${val(K.d.off, 'Angriff')}${val(K.d.def, 'Verteidigung')}${val(K.d.all, 'Gesamt')}</div>
        <div class="btns"><button class="${K.d.all > 0 ? 'pri' : ''}" data-act="legKeep" data-v="0">Neue Werte</button><button class="${K.d.all > 0 ? '' : 'pri'}" data-act="legKeep" data-v="1">Bisherige behalten</button></div>`);
    }
    const it = G.legTake(ch); if (!it) return UI.close();
    const p = G.POWER_MAP[it.leg], s = G.legSrc(p), can = G.canEquip(ch, it), sl = G.cmpSlot(ch, it), full = G.legFull(ch, it, sl);
    G.sfx('epic');
    UI.modal(`<div class="legrev s2"><div class="beam"></div><div class="lgi qb5">${p.i}</div><div class="lgt q5">${G.esc(p.n)}</div><div class="small muted">${legSlot(p)} · iLvl ${it.ilvl} · von ${G.esc(s.boss)}</div>
      <div class="lgd">${p.d}</div><div class="small lore">„${p.lore}“</div>${full ? `<div class="small muted">Es wirken schon ${G.LEG_MAX} Kräfte. Lege eine ab, um diese zu tragen.</div>` : ''}</div>
      <div class="btns">${can && !full ? `<button class="pri" data-act="equip" data-v="${it.id}|${sl}">Anlegen</button>` : ''}<button data-act="item" data-v="${it.id}">Vergleichen</button><button data-act="close">Einstecken</button></div>`);
  }
});
// Truhe öffnen: Sie landet, wackelt, der Deckel springt auf, das Licht verrät die beste Beute. Antippen überspringt.
// Die Beute ist da schon verbucht: Wer das Fenster vorher schließt, verliert nichts (gone zeigt nur noch die Meldungen)
function chestStage(t, n, light, show, gone) {
  clearTimeout(UI.chestT); if (UI.chestGo) UI.chestGo = null;
  if (!fxOn()) return show();
  const c = G.CHESTS[t] || G.CHESTS.wood;
  UI.modal(`<div class="chstage" data-act="chestSkip" role="button" style="--cl:${light}"><div class="chx ${t}"><i class="chray"></i><i class="chin"></i>${[-52, -30, -10, 14, 34, 54].map((x, i) => `<i class="chsp" style="--x:${x}px;--y:${-(58 + (i * 37) % 34)}px"></i>`).join('')}<i class="chbody"></i><i class="chlid"></i><i class="chlock"></i></div><b class="q${c.q}">${n > 1 ? `${n} Truhen` : c.n}</b></div>`);
  G.sfx('chest');
  const el = document.querySelector('#modal .chstage');
  const go = UI.chestGo = () => { clearTimeout(UI.chestT); UI.chestGo = null; if (el.isConnected && !$('modal').classList.contains('hidden')) show(); else gone(); };
  UI.chestT = setTimeout(go, 1500);
}
