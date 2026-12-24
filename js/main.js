// Start, Spielschleife, Speichern
(function (G) {
  let last = Date.now(), acc = 0;

  // Rückkehr nach einer Pause: kein Kampf und keine Beute nachholen, nur Erholung
  const welcome = secs => { const ch = G.char(), min = G.restReturn(ch, secs); G.recalc(); G.UI.offlineSummary(secs, min); G.dirty(); };

  // Pause: Kampf und Erholung stehen still. Was nach der Uhr läuft (Gericht, Fläschchen, Laufzeit eines Dungeons), rückt mit
  const hold = ms => {
    const ch = G.char(), r = G.C.run;
    for (const k of ['food', 'elix']) if (ch[k] && ch[k].until > last - ms) ch[k].until += ms;
    if (r && r.sum && r.sum.t0) r.sum.t0 += ms;
  };
  G.paused = false;
  G.setPause = on => { if (on !== G.paused) G.loop(); G.paused = !!on; if (on) { acc = 0; G.save(); } };

  G.loop = () => {
    const now = Date.now();
    const dt = now - last; last = now;
    if (!G.char() || !G.C) return;
    if (dt > 2 * 60 * 1000) { // Spiel stand still (Handy gesperrt, Rechner im Schlaf): zählt als Pause, nicht als Spielzeit
      if (G.paused) hold(dt);
      acc = 0; welcome(dt / 1000);
      return;
    }
    if (G.paused) { hold(dt); return; }
    acc += dt;
    let n = 0;
    try {
      while (acc >= 100 && n < 3000) {
        // Erholung: längere Spielschritte je echter Zehntelsekunde, bis der Vorrat leer ist
        const ch = G.char(), k = G.restOn(ch) ? G.REST_SPEED : 1;
        G.speed = k;
        G.tick(0.1 * k);
        if (k > 1) G.restTick(ch, 0.1);
        acc -= 100; n++;
      }
    } catch (e) {
      // Fehler im Kampf: Kampf zurücksetzen statt das Spiel einfrieren zu lassen
      acc = 0; console.error(e);
      G.errN = (G.errN || 0) + 1;
      G.event && G.event('⚠️ Im Kampf ist ein Fehler aufgetreten. Er wurde neu gestartet.', 'sys');
      if (G.errN < 20) { try { G.resetCombat(); } catch (e2) { /* nichts */ } }
    }
    G.speed = 1;
    if (n >= 3000) acc = 0;
  };

  // (Neu-)Start nach Laden/Import
  G.boot2 = () => {
    G.C = null; G.S = null; G.paused = false;
    if (G.acc.active >= G.acc.chars.length) G.acc.active = G.acc.chars.length - 1;
    if (G.acc.chars.length && G.acc.active < 0) G.acc.active = 0;
    if (G.char()) {
      const away = (Date.now() - (G.acc.lastSaved || Date.now())) / 1000;
      G.resetCombat();
      // Ruhm-Stufe aus dem Spielstand berechnen (ohne Meldung beim Laden)
      if (G.fameCheck) { const q = G.quiet; G.quiet = true; const lv0 = G.acc.fameLv; G.fameCheck(G.char()); G.quiet = q; if (lv0 === undefined && G.acc.fameLv) G.log(`🌟 Neu: Ruhm-Stufe ${G.acc.fameLv}. Sagen, Sammlung, Erfolge und mehr geben jetzt Ruhm für alle Helden.`, 'lvl', 'imp'); }
      // Nicht aktive Charaktere ruhen seit dem letzten Speichern
      G.acc.chars.forEach(c => { if (c !== G.char() && !c.leftAt) c.leftAt = G.acc.lastSaved || Date.now(); });
      if (away > 0) welcome(away);
      G.log('Willkommen zurück in Azure Realms!', 'sys', 'min');
    } else G.UI.creating = true;
    last = Date.now();
    G.UI.dirtyFlag = true; G.UI.shell = null;
  };

  G.boot = () => {
    G.acc = G.load() || G.newAccount();
    G.UI.init();
    G.boot2();
    if (G.loadError) G.UI.modal(`${G.UI.mHead('⚠️', 'Spielstand konnte nicht geladen werden')}<p class="small">Der gespeicherte Spielstand war beschädigt. Er wurde als Sicherung aufbewahrt, und es beginnt ein neuer Spielstand.</p><p class="small muted">${G.backups().length ? `Es gibt eine automatische Sicherung vom ${new Date(G.backups()[0].t).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })}.` : 'Hast du einen Spielstand-Code? Dann tippe auf „Spielstand einfügen“.'}</p><div class="btns">${G.backups().length ? '<button class="pri" data-act="bakLoad" data-v="0">Sicherung laden …</button>' : ''}<button data-act="close">Schließen</button></div>`);
    const reset = G.acc.chars.filter(c => c.talReset);
    if (reset.length) {
      const act = G.char();
      reset.forEach(c => { delete c.talReset; });
      if (act) G.recalc();
      G.UI.modal(`${G.UI.mHead('🌳', 'Neue Talentbäume')}<p class="small">Jeder Baum hat jetzt seine eigene Spielweise, Entweder-oder-Entscheidungen und ganz unten ein einziges, mächtiges Endtalent. Punkte gibt es ab Stufe ${G.TAL_LVL}.</p><p class="small">Deine Talentpunkte sind <b>kostenlos wieder frei</b>, auch in deinen anderen Spezialisierungen. Namen und Ausrüstung bleiben. Unter „Spezialisierungen“ kannst du sie mit einem Tipp wieder in deinem bisherigen Baum verteilen.</p><div class="btns"><button class="pri" data-act="talNews">Zu den Talenten</button><button data-act="close">Später</button></div>`);
      G.UI.sub.hero = 'tal';
    }
    else if (G.repairs.length) G.event('🔧 Spielstand repariert: ' + G.repairs.length + ' fehlerhafte Werte korrigiert.', 'sys');
    setInterval(G.loop, 100);
    setInterval(G.save, 15000);
    document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });
    window.addEventListener('beforeunload', G.save);
    window.addEventListener('pagehide', G.save);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  };

  window.addEventListener('DOMContentLoaded', G.boot);
})(window.G);
