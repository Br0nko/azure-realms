// Einstellungen
// Beute: Regeln und was daraus für jede Qualität folgt
function setLoot(ch) {
  const s = G.acc.settings, a = G.autoCfg(ch), def = G.newAccount().settings, de = s.autoDE && ch.prof.ench !== undefined;
  const weg = q => (de && q >= 2 ? 'entzaubert' : 'verkauft');
  const fate = q => {
    if (q <= s.sellQ) return `<span class="bad">wird ${weg(q)}</span>`;
    if (q > 0 && q <= 2) {
      const w = [s.sellUnusable ? 'nicht tragbar' : '', s.sellWorse ? 'schlechter' : ''].filter(Boolean);
      return w.length ? `${weg(q)}, wenn ${w.join(' oder ')}` : '<span class="good">bleibt in der Tasche</span>';
    }
    if (q === 3 && s.sellWorseBlue) return `${weg(q)}, wenn nicht höherstufig`;
    return '<span class="good">bleibt in der Tasche</span>';
  };
  const warn = !s.autoEquip && s.sellQ >= 1 ? `<div class="offnote">⚠️ Bessere Ausrüstung wird nicht automatisch angelegt. Ist sie ${['', 'weiß', 'weiß oder grün', 'weiß, grün oder blau'][s.sellQ]}, wird sie deshalb mit ${de && s.sellQ >= 2 ? 'verkauft oder entzaubert' : 'verkauft'}.</div>` : '';
  const qN = ['Grau', 'Weiß', 'Grün', 'Blau'][s.sellQ], resTxt = qN ? `bis ${qN} ${de && s.sellQ >= 2 ? 'entzaubert' : 'verkauft'}` : 'nichts pauschal verkauft';
  return [['Verkaufen', `<div class="panel">${h3('Verkaufen', 'für alle Helden')}
      <div class="setblock"><b>Immer verkaufen bis Qualität</b>${setSeg('sellQ', [[-1, 'Nichts'], [0, 'Grau', 'q0'], [1, 'Weiß', 'q1'], [2, 'Grün', 'q2'], [3, 'Blau', 'q3']])}</div>
      ${setSw('sellUnusable', '🚫', 'Nicht tragbare Ausrüstung', 'Verkauft bis Grün, was deine Klasse nicht nutzen kann.')}
      ${setSw('sellWorse', '📉', 'Schlechtere Ausrüstung', 'Verkauft bis Grün, was keine Verbesserung ist.')}
      ${setSw('sellWorseBlue', '🔷', 'Überholte blaue Teile', 'Verkauft Blaues, das nicht höherstufig ist als deins.')}
      ${setSw('autoDE', '🔮', 'Entzaubern statt verkaufen', ch.prof.ench !== undefined ? 'Für Grünes bis Episches, bringt Verzauberstoffe.' : 'Wirkt nur mit dem Beruf Verzauberkunst.')}
      ${setRow('🎒', 'Bei vollen Taschen aufräumen', `Nur ${G.esc(ch.name)}: verkauft dann Plunder und Ausrüstung bis Grün, die dir nichts bringt.`, `<input type="checkbox" class="sw" data-act-change="autoSet" data-v="bagSell" ${a.bagSell ? 'checked' : ''}>`, 1)}
    </div>`], ['Ergebnis', `<div class="panel"><h3>Das passiert mit neuer Beute</h3>
      ${s.autoEquip ? '<div class="srow"><span>Verbesserungen</span><b class="good">werden angelegt</b></div>' : ''}
      ${[['Grau', 0], ['Weiß', 1], ['Grün', 2], ['Blau', 3], ['Episch und besser', 4]].map(([n, q]) => `<div class="srow fate"><span class="q${q}">${n}</span><span>${fate(q)}</span></div>`).join('')}
      ${warn}
      <div class="small muted" style="margin-top:8px">Eigene Set-Teile, Erbstücke und gespeicherte Ausrüstung bleiben immer erhalten. Verkauftes ab Grün kannst du beim Händler zurückkaufen (die letzten ${G.BUYBACK_MAX}).</div></div>`, resTxt], ['Anlegen', `<div class="panel">${h3('Anlegen und benutzen', 'für alle Helden')}
      ${setSw('autoEquip', '⬆️', 'Bessere Ausrüstung anlegen', '')}
      ${setSw('autoGem', '💎', 'Edelsteine einsetzen', 'Füllt leere Sockel mit deinem besten Stein.')}
      ${setSw('useCons', '🧪', 'Tränke und Elixiere nutzen', 'Auch Wetzsteine, Zauberöl und Essen.')}
    ${LOOT_KEYS.some(k => s[k] !== def[k]) ? '<button class="sm wide" data-act="lootDef">Beute-Regeln auf Standard zurücksetzen</button>' : ''}</div>`, `${['autoEquip', 'autoGem', 'useCons'].filter(k => s[k]).length} von 3 an`]];
}
// Automatik: für alle Helden und nur für den aktiven
function setAuto(ch) {
  const a = G.autoCfg(ch), done = a.done || {}, M = G.MAX_LEVEL;
  const cb = (k, i, t, d) => setRow(i, t, d, `<input type="checkbox" class="sw" data-act-change="autoSet" data-v="${k}" ${a[k] ? 'checked' : ''}>`, 1);
  const sel = (act, cur, list) => `<select data-act-change="${act}">${list.map(([v, n]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  const used = [done.d60 && a.d60 ? 'Dungeon ab Stufe ' + M : '', (done.set0 || done.set1) && a.setRaid ? 'Schlachtzug mit vollem Set' : ''].filter(Boolean);
  const apK = Object.keys(G.AUTOPROF), apN = apK.filter(k => G.apOn(ch, k)).length, m60 = ['heroUp', 'setRaid'].filter(k => a[k]).length + (a.d60 ? 1 : 0);
  // Erledigen (Hauptkasten), Reisen, Berufe und Stufe 60 als Felder oben
  return [['Erledigen', `<div class="panel">${h3('Automatisch erledigen', `nur ${G.esc(ch.name)}`)}
      ${swTrain()}
      ${cb('chest', '🧰', 'Truhen öffnen', 'Öffnet gefundene Truhen nach dem Kampf, solange Platz ist.')}
      ${cb('order', '📦', 'Aufträge abliefern', 'Liefert ab, sobald die Waren da sind.')}
      ${cb('rew', '🎁', 'Questbelohnung wählen', 'Nimmt nach einer Minute Bedenkzeit das beste Teil.')}
      <div class="small muted" style="margin-top:6px">Was hier aus ist, erledigt der Knopf „🧹 Dinge erledigen“ im Kampffenster mit einem Tipp.</div></div>`],
    ['Reisen', `<div class="panel">${h3('Reisen', 'Weiterziehen gilt für alle Helden')}
      ${swZone()}
      ${cb('dFirst', '🏰', 'Neue Dungeons mitnehmen', `Nur ${G.esc(ch.name)}, bis Stufe ${M - 1}: bezwingt jeden neuen Dungeon einmal und kehrt zurück. Nach 45 Min. ohne Erfolg geht es weiter.`)}</div>`,
      [G.acc.settings.autoZone && 'weiterziehen', a.dFirst && 'Dungeons'].filter(Boolean).join(' · ') || 'aus'],
    Object.keys(ch.prof).length && ['Berufe', `<div class="panel">${h3('Berufe', `nur ${G.esc(ch.name)}`)}${Object.entries(G.AUTOPROF).map(([k, x]) => setRow(AP_ICON[k] || '⚒️', x.n, x.d, `<input type="checkbox" class="sw" data-act-change="autoProf" value="${k}" ${G.apOn(ch, k) ? 'checked' : ''}>`, 1)).join('')}</div>`, `${apN} von ${apK.length} an`],
    ['Stufe ' + M, `<div class="panel">${h3('Ab Stufe ' + M, `nur ${G.esc(ch.name)}`)}
      ${setRow('🏰', 'Dungeon auf Stufe 60', ch.level >= M ? 'Reist nach der Auswahl einmal dorthin.' : `Reist beim Erreichen von Stufe ${M} einmal dorthin.`, sel('autoD60', a.d60 || '', [['', 'Aus']].concat(G.DUNGEONS.filter(d => d.lv[1] >= 55).map(d => [d.id, d.n]))))}
      ${cb('setRaid', '🐉', 'Mit vollem Set in den Schlachtzug', `Mit 6 Teilen des ersten Klassen-Sets einmal nach ${G.DUNGEON_MAP.flammenherz.n}, mit dem zweiten nach ${G.DUNGEON_MAP.sturmthron.n}.`)}
      ${cb('heroUp', '🔥', 'Heroisch steigern', 'Nach einem Sieg ohne Niederlage eine Stufe höher. Nach drei Niederlagen geht es von selbst eine tiefer.')}
      ${used.length ? `<div class="offnote unit"><span>Schon ausgeführt: ${used.join(', ')}</span><button class="sm" data-act="autoReset">Wieder aktivieren</button></div>` : ''}</div>`, m60 ? `${m60} an` : 'aus']].filter(Boolean);
}
// Anzeige, Ton und Hinweise
function setShow() {
  const s = G.acc.settings, perm = 'Notification' in window ? Notification.permission : 'none';
  const nd = perm === 'none' ? 'Dein Browser unterstützt keine Benachrichtigungen.' : perm === 'denied' ? '<span class="bad">Im Browser blockiert. Erlaube sie dort für diese Seite.</span>' : 'Nur wenn das Spiel im Hintergrund läuft: Stufenaufstieg, epische Beute, volle Taschen, Erfolge, Expeditionen.';
  return [['Anzeige', `<div class="panel">${h3('Anzeige und Ton')}
      ${setSw('floats', '💥', 'Schwebende Schadenszahlen', 'Zeigt Treffer und Heilung über den Kämpfern.')}
      ${setSw('anim', '🤺', 'Bewegungen im Kampf', 'Kleine Stöße bei Treffern, Aufblitzen bei kritischen Treffern, Auftritt der Bosse.')}
      ${setSw('sound', '🔊', 'Soundeffekte', 'Kritische Treffer, Siege, Beute, Bosse, Stufenaufstieg.')}
      ${setRow('🎚️', 'Lautstärke', `<span id="volt">${s.volume} %</span>`, `<input type="range" min="0" max="100" step="10" value="${s.volume}" data-act-change="volume" data-vol="1" aria-label="Lautstärke" ${s.sound ? '' : 'disabled'}>`, 0, !s.sound)}</div>`],
    ['Hinweise', `<div class="panel">${h3('Hinweise und Hilfe')}
      ${setSw('notify', '🔔', 'Benachrichtigungen', nd)}
      ${setRow('📖', 'Einführung', 'Kurze Erklärung aller Fenster.', '<button class="sm" data-act="tutReset">Ansehen</button>')}</div>`]];
}
// Spielstand
const ago = t => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 5 ? 'gerade eben' : 'vor ' + G.dur(s); };
const charLine = c => `<div class="srow"><span><b style="color:${G.CLASSES[c.cls].c}">${G.esc(c.name)}</b> <span class="small muted">${G.RACES[c.race].n} ${G.CLASSES[c.cls].n}</span></span><span>Stufe ${c.level}${c.prestige ? ` <span class="muted">✦${c.prestige}</span>` : ''}</span></div>`;
function setSave() {
  const A = G.acc;
  return [['Spielstand', `<div class="panel"><h3>Dein Spielstand</h3>
      ${A.chars.map(charLine).join('')}
      <div class="srow"><span>Spielzeit</span><b>${G.dur(A.stats.time || 0)}</b></div>
      ${A.created ? `<div class="srow"><span>Begonnen am</span><b>${new Date(A.created).toLocaleDateString('de-DE')}</b></div>` : ''}
      <div class="srow"><span>Zuletzt gespeichert</span><b>${ago(A.lastSaved)}</b></div>
      <button class="sm wide" data-act="saveNow">Jetzt speichern</button>
      <div class="small muted" style="margin-top:8px">Das Spiel speichert alle 15 Sek. und beim Schließen, aber nur in diesem Browser. Löschst du die Browserdaten, ist der Spielstand weg.</div>
      <div class="kvh">Sichern und übertragen</div>
      ${setRow('📤', 'Code erstellen', 'Als Sicherung oder für ein anderes Gerät.', '<button class="sm pri" data-act="export">Erstellen</button>')}
      ${setRow('📥', 'Code einfügen', 'Vor dem Laden siehst du, was darin steckt.', '<button class="sm" data-act="import">Einfügen</button>')}
      <div class="kvh">Automatische Sicherung</div>
      ${G.backups().map((b, i) => setRow('🛟', new Date(b.t).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' }), G.esc(b.c || ''), `<button class="sm" data-act="bakLoad" data-v="${i}">Laden …</button>`)).join('') || '<div class="small muted">Die erste Sicherung entsteht beim nächsten Speichern.</div>'}
      <div class="small muted">Einmal am Tag und vor dem Laden eines anderen Spielstands legt das Spiel eine Kopie in diesem Browser ab. Die zwei jüngsten bleiben.</div>
      <div class="kvh">Neu anfangen</div>
      ${setRow('🗑️', 'Alles löschen', 'Alle Helden und der gesamte Fortschritt.', '<button class="sm danger" data-act="wipe">Löschen …</button>')}</div>`]];
}
function viewSave(ch) {
  const app = UI.sub.settings === 'app';
  return subTabs('settings', [['play', '🎒 Beute & Automatik'], ['app', '💾 Allgemein']]) + (app ? secs('app', [...setShow(), ...setSave()]) + '<div class="small muted" style="text-align:center;margin-top:auto;padding:4px 8px">Azure Realms, ein Idle-RPG im Stil klassischer Online-Rollenspiele.<br>Eigene Welt, eigene Namen.</div>'
    : secs('play', [...setLoot(ch), ...setAuto(ch)]));
}
