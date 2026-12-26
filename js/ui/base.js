// Grundgerüst: gemeinsame Bausteine, Start, Hauptrender, Kopfzeile
// Die Dateien in js/ui teilen sich einen gemeinsamen Namensraum: Funktionen und Konstanten gelten in allen Fenstern.
const $ = id => document.getElementById(id);
const UI = G.UI = { tab: 'combat', more: 'shop', tree: 0, dirtyFlag: true, cc: { f: 'crown' }, creating: false, lastFull: 0, logN: -1, bagF: 'all', bagS: 'q', sel: null };

const pct = (a, b) => (b > 0 ? G.clamp(a / b * 100, 0, 100) : 0);
const bar = (cls, cur, max, text, id) => `<div class="bar ${cls}"${id ? ` id="${id}"` : ''}><div style="width:${pct(cur, max)}%"></div><span>${text}</span></div>`;
const qn = it => `<span class="q${it.q}">${G.esc(it.n)}</span>`;
// ---------- Gegenstände: überall gleich dargestellt ----------
// Werte eines Teils nach Wichtigkeit für die Klasse: [Zahl, Name, wichtig]
const itemStats = (it, wgt) => Object.entries(it.st || {}).filter(([, v]) => v > 0)
  .sort((a, b) => b[1] * (wgt[b[0]] || 0.1) - a[1] * (wgt[a[0]] || 0.1))
  .map(([k, v]) => { const n = G.STAT_N[k] || k, p = /^%\s/.test(n); return [`+${p ? G.dec(v, v % 1 ? 1 : 0) + ' %' : G.fmt(v)}`, p ? n.slice(2).replace('kritische Trefferchance', 'krit. Treffer') : n, (wgt[k] || 0) >= 1.5]; });
const itemDps = it => G.dec((it.min + it.max) / 2 / it.spd, 1);
// Wertezeile: was nicht mehr ganz hineinpasst, fällt weg (o.all zeigt alles); Gold = wichtig für die Klasse
const itemStatLine = (it, wgt, all) => {
  const l = itemStats(it, wgt);
  if (it.min) l.unshift([itemDps(it), 'DPS']); else if (it.armor) l.unshift([G.fmt(it.armor), 'Rüstung']);
  return l.length ? `<span class="ist${all ? ' all' : ''}">${l.map(([v, n, hi]) => `<span${hi ? ' class="hi"' : ''}><b>${v}</b> ${n}</span>`).join('')}</span>` : '';
};
// Symbol mit Qualitätsfarbe, Gegenstandsstufe und ▲ für Verbesserungen
const itemLv = it => (it.ilvl && it.k !== 'junk' && it.k !== 'bag' ? `<i class="il">${it.ilvl}</i>` : '');
const itemTile = (it, up) => `<span class="eqic itile qb${it.q}">${G.itemIcon(it)}${itemLv(it)}${up ? '<i class="iu">▲</i>' : ''}</span>`;
// Kurzzeichen: Set, Effekt, Verzauberung, Sockel, Aufwertung, Schutz
const itemMarks = it => {
  const m = [it.leg ? '<i class="q5" title="Legendäre Kraft">🌠</i>' : '', it.set ? '<i class="gold" title="Set-Teil">◆</i>' : '', it.up ? `<i class="gold" title="Aufgewertet">+${it.up}</i>` : '',
    it.proc || (it.ench && it.ench.proc) ? '<i title="Besonderer Effekt">⚡</i>' : '', it.ench ? '<i class="good" title="Verzaubert">✦</i>' : '',
    it.sock ? `<i title="Sockel">${it.sock.map(g => (g ? '●' : '○')).join('')}</i>` : '', it.lock ? '<i title="Geschützt">🔒</i>' : ''].join('');
  return m ? `<span class="imk">${m}</span>` : '';
};
// Kennzeichen „besser“ mit der Verbesserung in Prozent (u aus G.upgradeSlot)
const upTag = u => (u ? `<span class="iup">▲ ${G.dec(u[1], u[1] < 10 ? 1 : 0)} % besser${u[2] ? (u[0] === 'main' ? ' mit Nebenhand' : ' mit Waffe') : ''}</span>` : '');
// Zweite Zeile dazu: Angriff und Verteidigung einzeln
const upParts = u => (u && u.d ? `<span class="itl iup2"><span class="${G.pctCls(u.d.off)}">⚔️ Angriff ${G.pctTxt(u.d.off)}</span><span class="${G.pctCls(u.d.def)}">🛡️ Verteidigung ${G.pctTxt(u.d.def)}</span></span>` : '');
// Textteil einer Zeile: Name, Art mit Hinweisen, Werte. o: r = rechts neben dem Namen, up = besser, no = nicht tragbar, all = alle Werte
const itemText = (ch, it, wgt, o = {}) => `<span class="eqtx itx"><span class="itl"><span class="itn q${it.q}">${G.esc(it.n)}</span>${o.r || ''}</span>
  <span class="itl"><span class="itk">${o.no ? '<span class="bad">✕ Nicht tragbar</span> · ' : it.req > ch.level ? `<span class="bad">Ab Stufe ${it.req}</span> · ` : ''}${itemKind(it)}</span>${itemMarks(it)}${upTag(o.up)}</span>${upParts(o.up)}${it.k === 'junk' || it.k === 'bag' ? '' : itemStatLine(it, wgt, o.all)}</span>`;
// Art eines Gegenstands in Worten, z. B. „Kopf · Platte“ oder „Zweihändig · Schwert“
const itemKind = it => {
  if (it.k === 'junk') return 'Plunder';
  if (it.k === 'bag') return `Tasche · ${it.slots} Plätze`;
  const w = it.t && G.WEAP[it.t], a = it.t && G.ARMOR_N[it.t];
  return [w && /^Zweihand/.test(w.tn) ? '' : G.SLOT_N[it.slot] || '', w ? w.tn : a || ''].filter(Boolean).join(' · ');
};
// Füllstand als Balken: grün, ab 75 % gelb, ab 90 % rot
const fillBar = (n, cap) => { const p = Math.min(100, n / Math.max(1, cap) * 100); return `<div class="fill cap ${p >= 90 ? 'hi' : p >= 75 ? 'mid' : ''}"><div style="width:${p}%"></div></div>`; };
const RES_N = { mana: 'Mana', rage: 'Wut', energy: 'Energie' };
// Unterreiter je Hauptreiter (gemerkt pro Sitzung)
UI.sub = { hero: 'gear', bags: 'inv', map: null, shop: 'buy', fame: 'glory', combat: 'log', settings: 'play' };
// ab 5 Einträgen: Symbol über dem Text, damit alles ohne Scrollen passt
const subTabs = (tab, list) => { const many = true; /* einheitlich: Symbol über Text, gleiche Höhe in jedem Reiter */ return `<div class="subtabs${many ? ' many' : ''}">${list.map(([k, n]) => { const s = String(n), i = s.indexOf(' '), lab = many && i > 0 && !s.startsWith('<') ? `<i>${s.slice(0, i)}</i><span>${s.slice(i + 1)}</span>` : s; return `<button class="${UI.sub[tab] === k ? 'on' : ''}" data-act="sub" data-v="${tab}|${k}">${lab}</button>`; }).join('')}</div>`; };
// Einklappbare Erklärung statt dauerhaft sichtbarer Fließtexte
const progBar = bar; // Alias, falls „bar“ in einer Ansicht lokal verdeckt ist
const info = txt => `<details class="hint"><summary>📖 Wissen</summary><div class="small muted">${txt}</div></details>`;
// ---------- Gemeinsame Bausteine: alle Fenster bauen darauf auf ----------
// Überschrift: Titel links, Zusatz rechts
const h3 = (t, sub) => `<h3>${t}${sub ? `<span class="grow"></span><span class="h3sub">${sub}</span>` : ''}</h3>`;
// Kennzahlen: [Wert, Bezeichnung, Zusatz]
const tiles = (list, cls = '') => `<div class="keystats n${list.length} ${cls}">${list.map(([v, n, s]) => `<div><b>${v}</b><span>${n}</span>${s || ''}</div>`).join('')}</div>`;
// Zeile: Symbol, Text, rechts Wert oder Knopf
const line = (i, txt, right, cls = '') => `<div class="shoprow ${cls}">${!i ? '' : i.startsWith('<span class="eqic') ? i : `<span class="eqic">${i}</span>`}<span class="eqtx">${txt}</span>${right ? `<span class="eqlv">${right}</span>` : ''}</div>`;
// Hinweis ganz oben, wenn etwas zu tun ist
const todo = (txt, btn) => `<div class="panel teach"><div class="unit"><span>${txt}</span>${btn}</div></div>`;
// Auswahl aus wenigen Möglichkeiten: [gewählt, Aktion, Wert, Text]
const pick = (t, d, opts, cls = '') => `<div class="setblock ${cls}"><b>${t}</b>${d ? `<div class="small muted">${d}</div>` : ''}<div class="seg setseg">${opts.map(([on, a, v, n]) => `<button class="${on ? 'on' : ''}" data-act="${a}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
// Eine Erklärung je Fenster, immer ganz unten; öffnet ein kleines Fenster: [Titel, Text]
const help = list => `<div class="helpb" data-act="help">📖 Wissen<div class="hidden">${list.filter(Boolean).map(([t, x]) => `<div class="srow helpx"><div>${t ? `<b>${t}</b><br>` : ''}<span class="small muted">${x}</span></div></div>`).join('')}</div></div>`;
// Abschnitte eines Fensters: [Name, Inhalt (ein Kasten), Kurzinfo]. Ohne Kurzinfo steht der Kasten offen auf der Seite,
// mit Kurzinfo wird er zu einem kleinen Feld oben, das sich in einem Fenster über der Seite öffnet (UI.layout)
const secs = (key, list, o = {}) => `<div class="secs" data-k="${key}" data-cols="${o.cols || 3}"${o.scroll ? ' data-scroll="1"' : ''}${o.q ? ` data-qlist="${o.q}"` : ''}>${list.filter(x => x && x[1]).map(([t, h, f]) => `<div class="sec" data-t="${t}"${f ? ` data-f="${G.esc(String(f))}"` : ''}>${h}</div>`).join('')}</div>`;
// Kopf der kleinen Fenster: Symbol, Titel, Untertitel, rechts Zusatz
const mHead = UI.mHead = (i, t, sub, right, o = {}) => `<div class="rephead mhead"><span class="eqic ${o.ic || ''}"${o.c ? ` style="border-color:${o.c}"` : ''}>${i}</span><span class="eqtx"><b class="mt ${o.tc || ''}"${o.c ? ` style="color:${o.c}"` : ''}>${t}</b>${sub ? `<br><span class="small muted">${sub}</span>` : ''}</span>${right || ''}</div>`;

UI.toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(UI._tt); UI._tt = setTimeout(() => t.classList.remove('show'), 1800); };
UI.modal = html => { const B = document.querySelector('#modal .mbox'); if (UI.mOwn === 'sheet') UI.sheetSt = B.scrollTop; UI.mOwn = 'own'; B.innerHTML = html; $('modal').classList.remove('hidden'); };
UI.close = () => { if (UI.mOwn === 'sheet') UI.sheet = null; UI.mOwn = null; $('modal').classList.add('hidden'); };

// ---------- Aufbau eines Fensters ----------
// Feste Regel: Hauptkästen stehen immer offen und immer am selben Platz (der Reihe nach auf die Spalten verteilt).
// Abschnitte mit Kurzinfo stehen darüber als kleine Felder und öffnen sich in einem Fenster über der Seite. Die Seite selbst verändert sich dabei nie.
UI.layout = v => {
  const S = v.querySelector('.secs'); UI.subEl = {}; if (!S) return;
  const W = S.clientWidth, all = [...S.children], subs = all.filter(s => s.dataset.f !== undefined), main = all.filter(s => !subs.includes(s));
  const n = Math.max(1, Math.min(+S.dataset.cols, W >= 1000 ? 3 : W >= 700 ? 2 : 1, main.length));
  const P = document.createElement('div'), cols = Array.from({ length: n }, () => document.createElement('div')), N = document.createElement('div');
  P.className = 'pgrid'; P.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`; P.append(...cols);
  main.forEach((s, i) => cols[i % n].append(s));
  // Besteht ein Abschnitt aus mehreren Kästen (Ruf, Erfolge, Erzfeind mit Kopfgeldern), gehören alle ins Fenster
  subs.forEach(s => { let e = s.firstElementChild; if (s.children.length > 1) { e = document.createElement('div'); e.append(...s.children); } UI.subEl[s.dataset.t] = e; });
  if (subs.length) {
    N.className = `more n${subs.length}`;
    N.innerHTML = subs.map(s => `<button data-act="sheet" data-v="${s.dataset.t}"><span><b>${s.dataset.t}</b><small${s.dataset.f.startsWith('●') ? ' class="new"' : ''}>${s.dataset.f}</small></span><i>›</i></button>`).join('');
  }
  S.replaceChildren(...(subs.length ? [N] : []), P);
  if (UI.jump && UI.subEl[UI.jump]) { ACT.sheet(UI.jump); UI.jump = null; }
  // Der Talentbaum füllt den Rest des Bildschirms und scrollt in sich
  const tree = P.querySelector('.ttree'); if (!tree) return;
  const cs = getComputedStyle(v);
  const rest = [...v.children, N].reduce((h, e) => { if (e === S || (e === N && !subs.length)) return h; const m = getComputedStyle(e); return h + e.offsetHeight + (e.classList.contains('helpb') ? 0 : parseFloat(m.marginTop) || 0) + (parseFloat(m.marginBottom) || 0); }, 0);
  tree.style.height = Math.max(300, v.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - rest - 9) + 'px';
};
// Zu einem Abschnitt blättern, falls er nicht ganz zu sehen ist
UI.jumpTo = v => {
  const j = UI.jump, el = j && v.querySelector(`[data-t="${j}"]`); UI.jump = null;
  // Ziel liegt in einem Feld oben: das Feld gleich öffnen
  if (!el) { if (j && v.querySelector(`[data-act="sheet"][data-v="${j}"]`)) ACT.sheet(j); return; }
  const a = el.getBoundingClientRect(), b = v.getBoundingClientRect();
  if (a.top < b.top || a.bottom > b.bottom) v.scrollTop += a.top - b.top - 6;
};
// Abschnitt im Fenster über der Seite. Es bleibt nach einem Knopfdruck darin offen und frisch. Öffnet sich daraus
// ein weiteres kleines Fenster, kommt man nach dessen Schließen hierher zurück. UI.mOwn: was gerade im kleinen Fenster steht
const here = () => `${UI.tab}|${UI.sub[UI.tab] || ''}`;
UI.sheetOff = () => { UI.sheet = null; if (UI.mOwn === 'sheet') { UI.mOwn = null; $('modal').classList.add('hidden'); } };
UI.sheetDraw = () => {
  if (!UI.sheet) return;
  const p = UI.subEl[UI.sheet], M = $('modal'), B = M.querySelector('.mbox'), vis = !M.classList.contains('hidden');
  if (!p) return UI.sheetOff();
  if (vis && UI.mOwn !== 'sheet') return;
  const st = vis ? B.scrollTop : UI.sheetSt || 0, open = vis ? [...B.querySelectorAll('details[open] > summary')].map(s => s.textContent) : [];
  B.innerHTML = '<div class="inmod sheet"></div><div class="btns"><button data-act="close">Schließen</button></div>';
  B.firstElementChild.append(p);
  B.querySelectorAll('details > summary').forEach(s => { if (open.includes(s.textContent)) s.parentElement.open = true; });
  UI.mOwn = 'sheet'; UI.sheetSt = 0; M.classList.remove('hidden'); B.scrollTop = st;
};
// Frühere Unterfenster, die jetzt Abschnitte sind: [Reiter, Abschnitt]
const GO = { 'hero|stats': ['gear', 'Werte'], 'bags|bank': ['store', 'Bank'], 'bags|mat': ['store', 'Material'], 'map|raid': ['dungeon', 'Raids'], 'map|delve': ['dungeon', 'Stollen'], 'map|tower': ['dungeon', 'Turm'], 'map|bounty': ['zone', 'Kopfgelder'], 'fame|rep': ['glory', 'Ruf'], 'fame|ach': ['glory', 'Erfolge'], 'fame|ms': ['glory', 'Meilensteine'], 'settings|auto': ['play', 'Erledigen'], 'settings|loot': ['play'] };
UI.go = v => { const [t, k] = v.split('|'), a = GO[v] || [k]; UI.sheetOff(); UI.tab = t; if (k) UI.sub[t] = a[0]; UI.jump = a[1] || null; UI.sel = null; };

UI.init = () => {
  // Beim Tippen nicht neu zeichnen: Die Handytastatur verkleinert das Bild, das Feld verlöre sonst den Fokus
  let rs; const typing = () => { const a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/checkbox|range/.test(a.type))); };
  window.addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (!typing()) UI.render(true); }, 120); });
  // Während gescrollt wird, zeichnet das Spiel das Fenster nicht neu
  ['scroll', 'touchmove'].forEach(t => document.addEventListener(t, () => { UI.scrollAt = Date.now(); }, { capture: true, passive: true }));
  // Fähigkeiten im Kampf: Tippen setzt sie ein, gedrückt halten (oder Rechtsklick) erklärt sie
  let lpT = 0, lpAt = 0;
  const lpOff = () => clearTimeout(lpT), lpGo = el => { if (Date.now() - lpAt < 900) return; lpAt = Date.now(); ACT.abInfo(el.dataset.v); };
  document.addEventListener('pointerdown', e => { const el = e.target.closest('.abar .ab, .belt button'); lpOff(); if (el && e.button === 0) lpT = setTimeout(() => lpGo(el), 450); });
  ['pointerup', 'pointercancel', 'scroll'].forEach(t => document.addEventListener(t, lpOff, { capture: true, passive: true }));
  document.addEventListener('contextmenu', e => { const el = e.target.closest('.abar .ab, .belt button'); if (!el) return; e.preventDefault(); lpOff(); lpGo(el); });
  document.addEventListener('click', e => {
    // Das Loslassen nach dem Halten ist kein Tippen
    if (Date.now() - lpAt < 700) { if (e.target.id === 'modal' || e.target.closest('.abar .ab, .belt button')) return; }
    if (e.target.id === 'modal') { if (UI.chestGo && document.querySelector('#modal .chstage')) return UI.chestGo(); UI.close(); if (UI.sheet) UI.render(true); return; }
    const el = e.target.closest('[data-act]');
    if (e.target.closest('.secs summary')) return;
    if (!el || el.disabled) return;
    const f = ACT[el.dataset.act];
    if (!f) return;
    f(el.dataset.v, el);
    if (UI.keepView) { UI.keepView = false; return; }
    UI.dirtyFlag = true; UI.render(true);
  });
  // Live-Suche: blendet Einträge aus, ohne die Ansicht neu zu zeichnen (Tastatur bleibt offen)
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ccname') { ACT.create(); if (UI.keepView) UI.keepView = false; else UI.render(true); } });
  document.addEventListener('input', e => {
    if (e.target.id === 'ccname') { UI.cc.name = e.target.value; return; }
    if (e.target.id === 'spname') { const s = G.specs(G.char())[+e.target.dataset.spec], n = e.target.value.trim(); if (n) s.n = n; else delete s.n; G.dirty(); return; }
    if (e.target.dataset && e.target.dataset.vol) { $('volt').textContent = e.target.value + ' %'; return; }
    const k = e.target.dataset && e.target.dataset.q; if (!k) return;
    UI[k] = e.target.value;
    const words = UI[k].toLowerCase().split(/\s+/).filter(Boolean).map(G.esc);

    document.querySelectorAll(`[data-qlist="${k}"] [data-n]`).forEach(el => { el.style.display = words.every(w => el.dataset.n.includes(w)) ? '' : 'none'; });
  });
  document.addEventListener('change', e => {
    const ac = e.target.closest('[data-act-change]');
    if (ac) { const f = ACT[ac.dataset.actChange]; if (f) { f(ac.value, ac); UI.dirtyFlag = true; UI.render(true); } return; }
    const el = e.target.closest('[data-set]');
    if (!el) return;
    const k = el.dataset.set;
    G.acc.settings[k] = el.type === 'checkbox' ? el.checked : +el.value;
    if (k === 'notify' && el.checked) {
      if (!('Notification' in window)) { UI.toast('Dein Browser unterstützt keine Benachrichtigungen.'); G.acc.settings.notify = false; el.checked = false; }
      else if (Notification.permission !== 'granted') Notification.requestPermission().then(p => { if (p !== 'granted') { G.acc.settings.notify = false; el.checked = false; UI.toast('Benachrichtigungen wurden nicht erlaubt.'); } else UI.toast('Benachrichtigungen aktiv.'); G.save(); });
    }
    if (k === 'logFilter') UI.logN = -1;
    if (k === 'sound' && el.checked) { G.audioInit(); G.sfx('ach'); }
    G.save();
    if (UI.tab === 'settings') UI.render(true);
  });
  let last = 0;
  const frame = ts => {
    // Im laufenden Kampf alle 150 ms, sonst (Reisen, Rast, andere Fenster) nur alle 400 ms: spart Akku
    const busy = UI.tab === 'combat' && G.C && G.C.phase === 'fight';
    if (ts - last > (busy ? 150 : 400)) { last = ts; UI.render(false); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  UI.render(true);
};

// ---------- Hauptrender ----------
UI.render = force => {
  const ch = G.char();
  if (UI.tab !== 'hero' || UI.sub.hero !== 'tal') UI.treeBig = false;
  if (UI.tab === 'combat') UI.jump = null;
  if (UI.sheet && (UI.sheetAt !== here() || UI.creating)) UI.sheetOff();
  renderTop(ch);
  // Hauptreiter: Hervorhebung + Hinweis-Punkte (Held: Talentpunkte/Training, Ruhm: Wiedergeburt möglich, Händler: neue Ware)
  if (!G.tabOpen(UI.tab)) UI.tab = 'combat';
  const tabOn = UI.tab === 'chars' || UI.tab === 'settings' ? null : UI.tab;
  const dots = ch && !UI.creating ? {
    combat: !!(G.C && G.C.enc) || !!(G.delveRun(ch) || {}).pick,
    map: !!G.zoneAdvice(ch),
    hero: G.talentPoints(ch) > 0 || G.trainTotal(ch) > 0 || G.paraFree(ch) > 0,
    bags: G.acc.chests.length > 0 || (ch.qrew || []).length > 0,
    fame: G.fameChOpen() > 0 || (ch.level >= G.MAX_LEVEL && G.endGoals(ch).rec.id === 'reb'),
    shop: !G.trader(ch).seen
  } : {};
  document.querySelectorAll('#tabs button').forEach(b => { b.classList.toggle('on', b.dataset.v === tabOn); const t = b.dataset.v, open = G.tabOpen(t), lab = b.lastElementChild; b.classList.toggle('dot', open && (!!dots[t] || !!(ch && G.acc.fresh[t]))); b.classList.toggle('locked', !open);
    if (!b.dataset.n) b.dataset.n = lab.textContent; const n = open ? b.dataset.n : 'Stufe ' + G.UNLOCK[t]; if (lab.textContent !== n) lab.textContent = n; });
  document.querySelectorAll('#top [data-v="settings"]').forEach(b => b.classList.toggle('on', UI.tab === 'settings'));
  if (!ch || UI.creating) {
    if (force || UI.shell !== 'create') { const v = $('view'), st = UI.shell === 'create' ? v.scrollTop : 0; v.innerHTML = viewCreate(); UI.layout(v); v.scrollTop = st; UI.dirtyFlag = false; UI.shell = 'create'; }
    return;
  }
  if (UI.tab === 'combat') {
    if (UI.shell !== 'combat') { $('view').innerHTML = combatShell(); UI.shell = 'combat'; UI.logN = -1; }
    try { updateCombat(ch); UI.combatErr = 0; }
    catch (e) { if (!UI.combatErr++) { console.error(e); G.event && G.event('⚠️ Anzeigefehler im Kampf: ' + G.esc(e.message), 'sys'); } }
    return;
  }
  const now = Date.now();
  const ae = document.activeElement;
  const busy = ae && /^(SELECT|INPUT|TEXTAREA)$/.test(ae.tagName) && ae.type !== 'checkbox';
  const key = [UI.tab, UI.sub.hero, UI.sub.bags, UI.sub.map, UI.sub.shop, UI.sub.fame, UI.sub.settings, UI.tree].join('|');
  if (force || (UI.dirtyFlag && !busy && now - UI.lastFull > 1500 && now - (UI.scrollAt || 0) > 1200) || UI.shell !== key) {
    const v = $('view'), st = v.scrollTop;
    // offene Erklärungen beim Neuzeichnen offen lassen
    const same = UI.shell === key, open = same ? [...v.querySelectorAll('details[open] > summary')].map(s => s.textContent) : [];
    const ts = same && v.querySelector('.tscroll'), tst = ts ? ts.scrollTop : 0;

    let html;
    try { html = { hero: viewHero, bags: viewBags, map: viewMap, shop: viewShop, fame: viewFame, chars: viewChars, settings: viewSave }[UI.tab](ch); }
    catch (e) { html = viewError(e); }
    v.innerHTML = html;
    v.querySelectorAll('details > summary').forEach(s => { if (open.includes(s.textContent)) s.parentElement.open = true; });
    try { UI.layout(v); } catch (e) { console.error(e); v.innerHTML = html; }
    v.scrollTop = same ? st : 0;
    if (tst) { const n = v.querySelector('.tscroll'); if (n) n.scrollTop = tst; }
    if (UI.jump) UI.jumpTo(v);
    UI.sheetDraw();
    UI.shell = key; UI.dirtyFlag = false; UI.lastFull = now;
  }
};

// Fehler in einer Ansicht: Meldung statt leerem Bildschirm, Spiel läuft weiter
function viewError(e) {
  console.error(e);
  const where = String(e && e.stack || '').split('\n').slice(0, 3).join('\n');
  return `<div class="panel"><h3>⚠️ Diese Ansicht konnte nicht angezeigt werden</h3>
    <p class="small">Das Spiel läuft im Hintergrund normal weiter, dein Fortschritt ist sicher. Wechsle den Reiter oder lade die Seite neu.</p>
    <p class="small muted">Wenn der Fehler bleibt, hilft diese Angabe bei der Suche:</p>
    <pre class="small muted" style="white-space:pre-wrap;word-break:break-word;max-height:140px;overflow:auto">${G.esc((e && e.message) || e)}\n${G.esc(where)}</pre>
    <div class="btns"><button data-act="tab" data-v="combat">⚔️ Zum Kampf</button><button data-act="reload">↻ Neu laden</button></div></div>`;
}
// Ereignis-Verlauf
// Wichtige Ereignisse (bleiben über Sitzungen erhalten): im Fenster „Ereignisse“ und im Log unter „Wichtiges“
const eventRows = () => {
  const ev = (G.acc.events || []).slice().reverse();
  const day = t => { const d = new Date(t), n = new Date(); return d.toDateString() === n.toDateString() ? 'Heute' : new Date(n - 864e5).toDateString() === d.toDateString() ? 'Gestern' : d.toLocaleDateString('de-DE'); };
  let last = '';
  return ev.map(e => {
    const d = day(e.t), head = d !== last ? `<div class="kvh">${d}</div>` : ''; last = d;
    return head + `<div class="evrow"><span class="muted small">${new Date(e.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span><span class="small ${e.c === 'loot' ? '' : e.c}">${e.m}${e.who && G.acc.chars.length > 1 ? ` <span class="muted">· ${G.esc(e.who)}</span>` : ''}</span></div>`;
  }).join('');
};
// Knopf 🗒️ oben: eigenes Fenster, damit Reiter und Log-Filter bleiben, wie sie sind
const NO_EV = 'Hier landen große Funde, Stufenaufstiege, Erfolge und Niederlagen. Sie bleiben auch nach dem Schließen erhalten.';
UI.events = () => {
  G.acc.evUnread = 0;
  UI.modal(`${mHead('🗒️', 'Ereignisse')}<div class="evlist">${eventRows() || `<div class="muted small">${NO_EV}</div>`}</div><div class="btns"><button data-act="close">Schließen</button></div>`);
};
const restTxt = ch => (ch.rest >= 1 ? ` · ⏩ ${restMin(ch.rest)}` : '');
function renderTop(ch) {
  $('top').classList.toggle('nochar', !ch);
  if (!ch) { $('cname').textContent = 'Azure Realms'; $('clvl').textContent = ''; $('money').innerHTML = G.acc ? G.money(G.acc.money) : ''; $('xpfill').style.width = '0'; $('xptext').textContent = ''; return; }
  const cls = G.CLASSES[ch.cls];
  $('cname').textContent = ch.name; $('cname').style.color = cls.c;
  $('clvl').innerHTML = `Stufe ${ch.level} <i class="race">${G.RACES[ch.race].n} </i>${cls.n}${ch.prestige ? ' · ✦' + ch.prestige : ''}`;
  $('money').innerHTML = G.money(G.acc.money);
  const pb = $('pausebtn'), pz = !!G.paused;
  if (pb && pb.classList.contains('on') !== pz) { pb.classList.toggle('on', pz); pb.textContent = pz ? '▶️' : '⏸️'; pb.title = pz ? 'Weiterspielen' : 'Pause'; pb.setAttribute('aria-label', pb.title); }
  const eb = $('evbtn'); if (eb) eb.classList.toggle('dot', (G.acc.evUnread || 0) > 0);
  const sw = document.querySelector('#top .swap');
  if (sw) { sw.textContent = '⇄'; sw.classList.remove('gold'); }
  // Auf 60 zählt der Ruhm (Balken in Gold); Paragon steht als Zahl daneben, sein Balken im Reiter Talente
  const max = ch.level >= G.MAX_LEVEL; $('xpfill').classList.toggle('fame', max);
  if (max) { const per = G.FAME.per, now = Date.now(); if (!UI.fameP || now - UI.fameT > 3000) { UI.fameP = { v: G.famePts() }; UI.fameT = now; } const lv = Math.floor(UI.fameP.v / per), into = UI.fameP.v - lv * per; $('xpfill').style.width = pct(into, per) + '%'; $('xptext').textContent = `🌟 Ruhm-Stufe ${lv}: ${into} / ${per} · 🔷 Paragon ${G.para(ch).lvl}` + restTxt(ch); }
  else { const need = G.xpNeed(ch.level); $('xpfill').style.width = pct(ch.xp, need) + '%'; $('xptext').textContent = `EP ${G.fmt(ch.xp)} / ${G.fmt(need)} (${G.dec(pct(ch.xp, need), 1)} %)` + restTxt(ch); }
}

// ---------- Einstellungen ----------
// Zeile mit Symbol, Text und Bedienelement; Schalter; Auswahlknöpfe
const setRow = (i, t, d, ctl, lab, off) => `<${lab ? 'label' : 'div'} class="setrow ${off ? 'dim' : ''}"><span class="si">${i}</span><span class="eqtx"><b>${t}</b>${d ? `<br><span class="small muted">${d}</span>` : ''}</span>${ctl}</${lab ? 'label' : 'div'}>`;
const setSw = (k, i, t, d) => setRow(i, t, d, `<input type="checkbox" class="sw" data-set="${k}" ${G.acc.settings[k] ? 'checked' : ''}>`, 1);
const setSeg = (k, opts) => `<div class="seg setseg">${opts.map(([v, n, c]) => `<button class="${G.acc.settings[k] === v ? 'on' : ''}" data-act="setVal" data-v="${k}|${v}"><span class="${c || ''}">${n}</span></button>`).join('')}</div>`;
// Schalter, die auch im passenden Fenster stehen: überall derselbe Text
const swTrain = () => setSw('autoTrain', '🎓', 'Fähigkeiten automatisch lernen', 'Kauft neue Ränge beim Stufenaufstieg, solange das Gold reicht.');
const swZone = () => (G.autoTravel() ? setSw('autoZone', '🧭', 'Automatisch weiterziehen', 'Zieht ins empfohlene Gebiet, sobald das jetzige nichts mehr bietet.') : setRow('🧭', 'Automatisch weiterziehen', 'Zieht ins empfohlene Gebiet, sobald das jetzige nichts mehr bietet.', '🔒', 0, 1));
const AP_ICON = { train: '🎓', stock: '🧪', skill: '📈', ench: '✨' };
const LOOT_KEYS = ['sellQ', 'sellUnusable', 'sellWorse', 'sellWorseBlue', 'autoDE'];
