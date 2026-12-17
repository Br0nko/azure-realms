// Erholung: Rückkehr nach einer Pause und Anzeige des Vorrats
// Nach längerer Abwesenheit: wie viel Erholung dazukam
UI.offlineSummary = (secs, min) => {
  const ch = G.char(); if (!ch || secs < 600) return;
  UI.restView({ t: `Willkommen zurück, ${G.esc(ch.name)}!`, i: '🌙', sub: `Du warst ${G.dur(secs).replace(' 0 Min.', '')} weg`, min: Math.round(min), back: 1 });
};
// o: Kopf des Fensters (nach Rückkehr oder Expedition); ohne o nur der Vorrat
UI.restView = o => {
  const ch = G.char(); if (!ch) return;
  o = o || { t: 'Erholung', i: '💤', sub: 'Vorrat für die Zeit, in der du spielst' };
  const cap = G.restCap(), r = ch.rest || 0;
  // Nächste Schritte nach der Rückkehr
  const free = G.talentPoints(ch), pf = G.paraFree(ch), nUp = Object.keys(G.bagUpgrades(ch)).length, nc = G.acc.chests.length;
  const next = !o.back ? [] : [
    free > 0 ? ['hero|tal', `🌳 ${free} Talentpunkt${free > 1 ? 'e' : ''} verteilen`] : pf > 0 ? ['hero|tal', `⭐ ${pf} Paragon-Punkt${pf > 1 ? 'e' : ''} verteilen`] : null,
    nc ? ['bags|inv', `🧰 ${nc} ${nc === 1 ? 'Schatztruhe' : 'Schatztruhen'} öffnen`] : null,
    nUp ? ['hero|gear', `▲ ${nUp} Verbesserung${nUp > 1 ? 'en' : ''} ansehen`] : null
  ].filter(Boolean);
  UI.modal(`${mHead(o.i, o.t, o.sub, o.min > 0 ? `<b class="gold">+${o.min} Min.</b>` : '')}
    <div class="restbar">${bar('xp', r, cap, `💤 ${r >= 1 ? restMin(r) : r > 0 ? 'unter 1 Min.' : 'Keine'} Erholung · höchstens ${restMin(cap)}`)}</div>
    ${setRow('⏩', 'Doppeltes Spieltempo', r > 0 ? 'Kämpfe, Wege und Abklingzeiten laufen doppelt so schnell, bis die Erholung aufgebraucht ist.' : 'Gerade keine Erholung. Sie füllt sich, während du nicht spielst: 10 Min. je Stunde.', '')}
    <div class="small muted" style="margin-top:6px">Sie läuft nur ab, während du spielst. Bei Begegnungen und bei der Wahl eines Segens macht sie Pause.</div>
    ${next.length ? `<div class="offtodo">${next.map(([v, n]) => `<button class="sm" data-act="offGo" data-v="${v}">${n} ›</button>`).join('')}</div>` : ''}
    <div class="btns"><button class="pri" data-act="close">${o.back ? 'Weiterspielen' : 'Schließen'}</button></div>`);
};
