// Kern: Namespace, Zufall, Formatierung, Events, Speichern
window.G = window.G || {};
(function (G) {
  G.VERSION = 1;
  G.MAX_LEVEL = 60;
  G.rnd = (a, b) => a + Math.random() * (b - a);
  G.ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  G.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  G.chance = p => Math.random() < p;
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  G.pickW = obj => { // {key: weight}
    let sum = 0; for (const k in obj) sum += obj[k];
    let r = Math.random() * sum;
    for (const k in obj) { r -= obj[k]; if (r <= 0) return k; }
    return Object.keys(obj)[0];
  };

  // Geld: intern in Kupfer
  G.money = c => {
    c = Math.max(0, Math.floor(c));
    const g = Math.floor(c / 10000), s = Math.floor(c / 100) % 100, k = c % 100;
    let h = '';
    if (g) h += `<span class="g">${g.toLocaleString('de-DE')}</span> `;
    if (s) h += `<span class="s">${s}</span> `;
    if (k || !h) h += `<span class="k">${k}</span>`;
    return `<span class="money">${h.trim()}</span>`;
  };
  // Geld als reiner Text (für Hinweise ohne HTML)
  G.moneyTxt = c => {
    c = Math.max(0, Math.floor(c));
    const g = Math.floor(c / 10000), s = Math.floor(c / 100) % 100, k = c % 100;
    return [g ? g.toLocaleString('de-DE') + 'g' : '', s ? s + 's' : '', k || (!g && !s) ? k + 'k' : ''].filter(Boolean).join(' ');
  };
  G.fmt = n => {
    n = Math.round(n);
    if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2).replace('.', ',').replace('-', '−') + ' Mio.';
    return n.toLocaleString('de-DE').replace('-', '−');
  };
  // Dezimalzahl im deutschen Format: 13,5 statt 13.5
  G.dec = (v, d = 1) => (+v || 0).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
  G.dur = s => {
    s = Math.floor(s);
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return h ? `${h} Std. ${m} Min.` : m ? `${m} Min.` : `${s} Sek.`;
  };
  G.esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  // Events
  const L = {};
  G.on = (e, f) => (L[e] = L[e] || []).push(f);
  G.emit = (e, d) => (L[e] || []).forEach(f => f(d));

  // Account / Speichern
  G.SAVE_KEY = 'azure_realms_save_v1';
  G.newAccount = () => ({
    version: G.VERSION, money: 0, mats: {}, pp: 0, ppTotal: 0, ptree: {},
    chars: [], active: -1,
    settings: { sellQ: 1, sellUnusable: true, sellWorse: true, autoEquip: true, autoDE: false, useCons: true, autoZone: false, autoTrain: true, logFilter: 1, notify: false, bagView: 1, floats: true, anim: true, autoGem: true, sellWorseBlue: true, sound: false, volume: 50 },
    bank: [], bankSlots: 20, rep: {}, ach: {}, heir: {}, tut: 0, rares: {}, chests: [], trader: null, legacy: {}, trials: {}, qv: 3, top: 0, fresh: {}, hints: {},
    stats: { kills: 0, deaths: 0, time: 0, gold: 0, bosses: 0, loot: [0, 0, 0, 0, 0, 0], best: null },
    lastSaved: Date.now(), created: Date.now(), talV: G.TAL_VERSION || 0
  });
  G.char = () => (G.acc && G.acc.active >= 0 ? G.acc.chars[G.acc.active] : null) || null;
  G.save = () => {
    if (!G.acc) return;
    G.acc.lastSaved = Date.now();
    try { localStorage.setItem(G.SAVE_KEY, JSON.stringify(G.acc)); } catch (e) { console.warn('Speichern fehlgeschlagen', e); }
  };
  G.load = () => {
    try {
      const s = localStorage.getItem(G.SAVE_KEY);
      if (!s) return null;
      return G.migrate(JSON.parse(s));
    } catch (e) {
      console.warn('Laden fehlgeschlagen', e);
      // Unlesbaren Spielstand nicht überschreiben, sondern sichern
      try { const s = localStorage.getItem(G.SAVE_KEY); if (s) localStorage.setItem(G.SAVE_KEY + '_kaputt_' + Date.now(), s); } catch (e2) { /* voll */ }
      G.loadError = String(e && e.message || e);
      return null;
    }
  };
  // Reparatur: unmögliche Werte (NaN, falsche Typen, gelöschte Klassen) auf sichere Werte setzen
  G.repairs = [];
  G.repair = a => {
    const fix = (msg) => G.repairs.push(msg);
    const num = (o, k, dflt, min) => { if (typeof o[k] !== 'number' || !isFinite(o[k]) || (min !== undefined && o[k] < min)) { o[k] = dflt; fix(k); } };
    const obj = (o, k, dflt) => { if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k]) !== Array.isArray(dflt)) { o[k] = dflt; fix(k); } };
    num(a, 'money', 0, 0); num(a, 'pp', 0, 0); num(a, 'ppTotal', 0, 0); num(a, 'bankSlots', 20, 0);
    ['mats', 'ptree', 'rep', 'ach', 'heir', 'rares', 'settings', 'stats'].forEach(k => obj(a, k, {}));
    if (a.chests !== undefined) { obj(a, 'chests', []); a.chests = a.chests.filter(c => c && (!G.CHESTS || G.CHESTS[c.t]) && c.L > 0); }
    if (a.legacy !== undefined) obj(a, 'legacy', {});
    if (a.trader && !Array.isArray(a.trader.off)) a.trader = null;
    obj(a, 'bank', []); obj(a, 'chars', []);
    for (const k in a.mats) if (typeof a.mats[k] !== 'number' || !isFinite(a.mats[k]) || a.mats[k] < 0) { delete a.mats[k]; fix('mats.' + k); }
    if (Array.isArray(a.events)) a.events = a.events.filter(e => e && typeof e.m === 'string'); else if (a.events !== undefined) { delete a.events; fix('events'); }
    a.bank = a.bank.filter(it => it && typeof it === 'object');
    const before = a.chars.length;
    a.chars = a.chars.filter(ch => ch && typeof ch === 'object' && (!G.CLASSES || G.CLASSES[ch.cls]) && (!G.RACES || G.RACES[ch.race]));
    if (a.chars.length !== before) fix('chars');
    a.chars.forEach(ch => {
      num(ch, 'level', 1, 1); if (ch.level > (G.MAX_LEVEL || 60)) ch.level = G.MAX_LEVEL || 60;
      num(ch, 'xp', 0, 0); num(ch, 'kills', 0, 0); num(ch, 'prestige', 0, 0);
      if (ch.rest !== undefined) num(ch, 'rest', 0, 0);
      ['tal', 'q', 'prof', 'off', 'runBosses', 'bk', 'eq', 'htier', 'hmax'].forEach(k => obj(ch, k, {}));
      obj(ch, 'inv', []); obj(ch, 'bags', [null, null, null, null]);
      ch.inv = ch.inv.filter(it => it && typeof it === 'object');
      for (const s in ch.eq) if (ch.eq[s] && typeof ch.eq[s] !== 'object') { delete ch.eq[s]; fix('eq.' + s); }
      if (!ch.loc || typeof ch.loc !== 'object' || !ch.loc.type || (G.ZONE_MAP && ch.loc.type === 'zone' && !G.ZONE_MAP[ch.loc.id]) || (G.DUNGEON_MAP && (ch.loc.type === 'dungeon' || ch.loc.type === 'raid') && !G.DUNGEON_MAP[ch.loc.id])) {
        if (G.ZONES) { const z = G.ZONES.filter(z => z.lv[0] <= ch.level).pop() || G.ZONES[0]; ch.loc = { type: 'zone', id: z.id }; fix('loc'); }
      }
      // Begonnener Lauf in den Stollen: unvollständige Daten verwerfen
      if (ch.delve && ch.delve.run && !(Array.isArray(ch.delve.run.rooms) && ch.delve.run.loot && Array.isArray(ch.delve.run.loot.items))) { delete ch.delve.run; fix('delve'); }
      if (ch.bounty && (!Array.isArray(ch.bounty.list))) { delete ch.bounty; fix('bounty'); }
    });
    if (a.orders && !Array.isArray(a.orders.list)) { delete a.orders; fix('orders'); }
    if (typeof a.active !== 'number' || a.active >= a.chars.length || a.active < -1) { a.active = a.chars.length ? 0 : -1; fix('active'); }
    return a;
  };
  G.migrate = a => {
    const d = G.newAccount();
    if (!a || typeof a !== 'object') throw new Error('Spielstand ist leer oder kein Objekt');
    G.repair(a);
    if (a.tut === undefined && (a.chars || []).length) a.tut = 99; // bestehende Spieler: keine Einführung
    // Höchste je erreichte Stufe: öffnet die Fenster. Wer die Einführung schon kennt, behält alle
    if (a.top === undefined) a.top = a.tut >= 7 ? 60 : Math.max(0, ...(a.chars || []).map(c => c.maxLevel || c.level || 1));
    // Neue Questreihen (7 statt 5 Aufgaben): erledigte Quests bleiben erledigt
    if (!a.qv) (a.chars || []).forEach(ch => { for (const z in ch.q) { const s = ch.q[z]; if (s) ch.q[z] = { i: [0, 1, 3, 5, 6, 7][Math.min(5, s.i || 0)], p: s.p || 0 }; } });
    // Eigene Questfolgen je Gebiet (5 bis 8 statt immer 7): Anteil bleibt erhalten, Erledigtes bleibt erledigt, der Boss bleibt der Boss
    if ((a.qv || 0) < 3) (a.chars || []).forEach(ch => {
      for (const z in ch.q) {
        const s = ch.q[z], Z = G.ZONE_MAP && G.ZONE_MAP[z]; if (!s || !Z) continue;
        const n = G.zoneQuests(Z).length, i = s.i || 0;
        if (i >= 7) ch.q[z] = { i: n, p: 0 }; else if (i === 6) s.i = n - 1; else ch.q[z] = { i: Math.min(n - 2, Math.round(i * (n - 1) / 6)), p: 0 };
      }
    });
    a.qv = 3;
    // Wer schon spielt, kennt die Grundlagen: nur den Ton noch einmal anbieten
    if (a.hints === undefined) a.hints = (a.chars || []).length ? { taps: 1, gear: 1, guard: 1 } : {};
    for (const k in d) if (a[k] === undefined) a[k] = d[k];
    for (const k in d.settings) if (a.settings[k] === undefined) a.settings[k] = d.settings[k];
    for (const k in d.stats) if (a.stats[k] === undefined) a.stats[k] = d.stats[k];
    (a.bank || []).forEach(it => { if (it && (it.t === 'held' || it.t === 'shield') && it.slot === '1h') it.slot = 'off'; });
    (a.chars || []).forEach(ch => {
      const def = { inv: [], bags: [null, null, null, null], tal: {}, q: {}, prof: {}, off: {}, rot: null, prestige: 0, runBosses: {}, bk: {}, kills: 0, eq: {}, mount: 0, htier: {}, hmax: {}, feralForm: 'cat', petType: null, gsets: [null, null] };
      for (const k in def) if (ch[k] === undefined) ch[k] = def[k];
      // Erste Abschlüsse in diesem Leben: aus den besiegten Endbossen ableiten
      if (!ch.dfirst || typeof ch.dfirst !== 'object') { ch.dfirst = {}; (G.DUNGEONS || []).concat(G.RAIDS || []).forEach(x => { if (ch.runBosses[x.bosses[x.bosses.length - 1]]) ch.dfirst[x.id] = 1; }); }
      delete ch.role; delete ch.autoTal; // Gruppenrollen und automatische Talente gibt es nicht mehr
      // Schilde und Nebenhand-Teile aus Beutetabellen waren fälschlich Einhandwaffen
      const offFix = it => { if (it && (it.t === 'held' || it.t === 'shield') && it.slot === '1h') it.slot = 'off'; };
      ch.inv.forEach(offFix); (ch.buyback || []).forEach(offFix);
      if (ch.eq.main && (ch.eq.main.t === 'held' || ch.eq.main.t === 'shield')) { const it = ch.eq.main; offFix(it); ch.eq.main = null; if (!ch.eq.off) ch.eq.off = it; else ch.inv.push(it); }
      // Frühere Erholung (Bonus-EP) in Minuten umrechnen: 1,5 Stufen waren der volle Vorrat
      if (ch.rested !== undefined) {
        const need = ch.level >= G.MAX_LEVEL ? G.paraNeed((ch.para || {}).lvl || 0) : G.xpNeed(ch.level);
        if (ch.rested > 0) { ch.rest = Math.min(120, ch.rested / need / 1.5 * 120); }
        delete ch.rested;
      }
      delete ch.restK; // früher wählbare Wirkung der Erholung
      // Schreibfehler in alten Gegenstandsnamen
      const fixN = it => { if (it && it.n) it.n = it.n.replace(/^Einfache (Wams|Kettenhemd)$/, 'Einfaches $1').replace('Kraske Dornenkrone', 'Krasks Dornenkrone').replace('Kerkermeisters Schlüsselbund', 'Schlüsselbund des Kerkermeisters'); };
      ch.inv.forEach(fixN); Object.values(ch.eq).forEach(fixN);
      // Ältere Spielstände: Berufsrang passend zur vorhandenen Fertigkeit
      if (ch.profR === undefined) {
        ch.profR = {};
        for (const p in ch.prof) ch.profR[p] = [75, 150, 225, 300].findIndex(m => ch.prof[p] < m || m === 300);
      }
      // Ältere Spielstände: alle Rezepte bis zur aktuellen Fertigkeit gelten als bekannt
      if (ch.recipes === undefined) {
        ch.recipes = {};
        (G.RECIPES || []).forEach(r => { if (ch.prof[r.p] !== undefined && ch.prof[r.p] >= r.req) ch.recipes[r.id] = 1; });
      }
      // v1-Spielstände: Fähigkeiten gelten als voll trainiert
      if (ch.train === undefined) {
        ch.train = {};
        if (G.CLASSES) G.CLASSES[ch.cls].abil.forEach(id => { const a = G.ABIL[id]; if (a.lvl <= ch.level) ch.train[id] = ch.level; });
      }
    });
    // Neue Talentbäume: vergebene Punkte kostenlos zurückgeben
    if (G.TAL_VERSION && a.talV !== G.TAL_VERSION) {
      if (a.talV >= 2) a.chars.forEach(ch => { ch.tal = ch.tal || {}; if (G.talFresh(ch) > 0) ch.talReset = 1; });
      else a.chars.forEach(ch => { if (Object.keys(ch.tal || {}).length) { ch.tal = {}; ch.talReset = 1; } delete ch.builds; delete ch.specs; });
      a.talV = G.TAL_VERSION;
    }
    a.chars.forEach(ch => { if (ch.specs !== undefined && !Array.isArray(ch.specs)) delete ch.specs; G.specFromBuilds(ch); G.specs(ch); if (!(ch.specI >= 0 && ch.specI < G.SPEC_N)) ch.specI = 0; });
    a.version = G.VERSION;
    return a;
  };
  G.exportSave = () => btoa(unescape(encodeURIComponent(JSON.stringify(G.acc))));
  G.importSave = str => {
    const a = JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
    if (!a || !Array.isArray(a.chars)) throw new Error('Ungültiger Spielstand');
    return G.migrate(a);
  };
})(window.G);
