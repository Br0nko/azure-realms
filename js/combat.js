// Kampfsimulation, Rotation, Gegner
(function (G) {
  let C = null; // Kampfzustand (nicht gespeichert)
  G.quiet = false;

  // Log: auto/ab/mob = einzelne Treffer, min = Nebensächliches, imp = Wichtiges.
  // Wichtiges liegt in einer eigenen Liste, damit Treffer es nicht verdrängen. o.v = Wert rechts, o.item = Beute (steht schon beim Kampf)
  G.log = (m, cls, k, o) => {
    const C = G.C; if (G.quiet || !C) return;
    const kind = k || (cls === 'loot' || cls === 'lvl' || cls === 'sys' ? 'imp' : cls === 'kill' ? 'min' : 'ab');
    const list = kind === 'imp' ? C.logImp : C.log;
    list.push(Object.assign({ m, c: cls || '', k: kind, t: Date.now(), n: ++C.logN, f: C.lostF || (C.fight && C.phase === 'fight' ? C.fight.id : 0) }, o));
    if (list.length > (kind === 'imp' ? 80 : 160)) list.shift();
    if (k === 'imp') G.event(m, cls);
  };
  // Jeder Kampf wird zusammengefasst: Dauer, Schaden, Erfahrung, Gold und Beute
  function fightOpen(m) {
    if (G.quiet) return;
    fightClose('left');
    C.fight = { id: ++C.logN, n: m.n, L: m.L, boss: !!(m.boss || m.questBoss), rare: !!m.rare, elite: !!m.elite, more: C.pack.length - 1, dur: 0, out: 0, in: 0, xp: 0, gold: 0, items: [], side: {}, st: '' };
    C.fights.push(C.fight); if (C.fights.length > 40) C.fights.shift();
  }
  function fightClose(st, left) {
    const f = C.fight; if (!f) return;
    for (const n in f.side) G.log(n, '', 'ab', { v: f.side[n], add: 1, f: f.id });
    f.side = {}; f.st = st; f.left = left; C.fight = null; f.end = ++C.logN;
  }
  G.fightAdd = (k, v) => {
    const f = G.C && !G.quiet && G.C.phase === 'fight' && G.C.fight; if (!f) return;
    if (k === 'items') f.items.push(v); else f[k] += v;
    // Summe für das Abschlussfenster des Dungeons
    const s = G.C.run && G.C.run.sum;
    if (s && k in s) { if (k === 'items') s.items.push(v); else s[k] += v; }
  };
  // Ereignis-Verlauf: wichtige Meldungen bleiben erhalten (accountweit, die letzten 60)
  G.EVENT_MAX = 60;
  G.event = (m, cls) => {
    if (G.quiet || !G.acc) return;
    const ev = G.acc.events || (G.acc.events = []);
    const txt = String(m), now = Date.now(), last = ev[ev.length - 1];
    // gleiche Meldung kurz hintereinander (Log + Hinweis) nur einmal
    const plain = s => s.replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
    if (last && now - last.t < 3000 && (plain(last.m).includes(plain(txt)) || plain(txt).includes(plain(last.m)))) return;
    ev.push({ t: now, m: txt, c: cls || '', who: G.char() ? G.char().name : '' });
    if (ev.length > G.EVENT_MAX) ev.splice(0, ev.length - G.EVENT_MAX);
    G.acc.evUnread = (G.acc.evUnread || 0) + 1;
  };
  G.float = (v, kind, crit) => {
    if (G.quiet || !G.C) return;
    G.C.floats.push({ v, kind, crit });
    if (G.C.floats.length > 30) G.C.floats.shift();
  };
  G.dirty = () => { G.UI && (G.UI.dirtyFlag = true); };
  G.toast = m => { if (G.quiet) return; G.event && G.event(G.esc(m), 'sys'); G.UI && G.UI.toast(m); };

  G.resType = () => {
    const f = G.S && G.S.form;
    if (f === 'cat') return 'energy';
    if (f === 'bear') return 'rage';
    return G.CLASSES[G.char().cls].res;
  };
  G.maxRes = () => (G.resType() === 'mana' ? G.S.mana : 100);
  const startRes = () => (G.resType() === 'mana' ? G.S.mana : G.resType() === 'energy' ? 100 : 0);

  G.hasPet = ch => { const cls = G.CLASSES[ch.cls]; return !!(cls.pet && ch.level >= cls.petLvl); };
  G.petName = ch => { const p = G.petInfo(ch); return p ? p.n : G.CLASSES[ch.cls].pet; };

  G.resetCombat = () => {
    C = G.C = {
      phase: 'travel', t: 1, mob: null, pack: [], hp: 1, res: 0, combo: 0, swing: 0.3, swingOH: 0.8, gcd: 0, cast: null,
      cds: {}, buffs: {}, rdy: {}, want: null, petSwing: 1, potCd: 0, consT: 0, achT: 3, log: [], logImp: [], fights: [], fight: null, logN: 0, floats: [], run: null, abStats: {},
      pet: { hp: 1, max: 1, dead: 0 },
      ses: { t0: Date.now(), simT: 0, xp: 0, money: 0, kills: 0 }
    };
    const ch0 = G.char(); if (ch0) { C.ses.lvl0 = ch0.level; C.ses.para0 = ch0.para ? ch0.para.lvl : 0; }
    G.recalc();
    C.hp = G.S.hp; C.pet.hp = C.pet.max;
    C.res = startRes();
    const ch = G.char();
    if (ch.loc.type === 'dungeon' || ch.loc.type === 'raid') G.startRun(ch.loc.id, true);
  };

  G.recalc = () => {
    const ch = G.char(); if (!ch) return;
    const oldForm = G.S && G.S.form;
    G.S = G.calcStats(ch, C ? C.buffs : null);
    if (C) {
      if (G.S.form !== oldForm && oldForm !== undefined) C.res = startRes();
      C.hp = Math.min(C.hp, G.S.hp);
      C.res = Math.min(C.res, G.maxRes());
      const pi = G.petInfo(ch), pm = Math.round(G.S.hp * 0.4 * (pi ? pi.hp : 1) * G.petBonus(ch).hp * (G.petSk(ch, 'tough') ? 1.3 : 1));
      if (C.pet.max !== pm) { const p = C.pet.max ? C.pet.hp / C.pet.max : 1; C.pet.max = pm; C.pet.hp = Math.round(pm * p); }
    }
  };

  const mod = k => ((G.S.mod[k] || 0) / 100);
  // ---------- Legendäre Kräfte ----------
  // Werkzeuge für G.POWERS (data_power.js). Ihr Schaden löst nichts Weiteres aus
  const legSide = (x, name, v, kind) => { v = Math.round(v); if (!x || !(x.hp > 0) || !(v > 0)) return; x.hp -= v; trackSide(name, v); if (x === C.mob && kind !== 'side') G.float(v, kind === 'auto' ? 'auto' : 'leg', kind !== 'auto'); };
  const X = {
    now: () => C.clock || 0, hp: () => C.hp / G.S.hp, has: id => !!C.buffs[id], n: () => C.pack.filter(x => x.hp > 0).length, maxRes: () => G.maxRes(),
    // Schaden, den der Held in so vielen Sekunden anrichtet
    pow: sec => { const S = G.S; if (S.legDps === undefined) S.legDps = G.estDps(G.char(), S); return S.legDps * sec; },
    hit: (name, v, kind) => legSide(C.mob, name, v, kind),
    hitAll: (name, v) => { for (const x of C.pack) legSide(x, name, v); },
    others: (name, v) => { for (const x of C.pack) if (x !== C.mob) legSide(x, name, v); },
    heal: (p, name) => { if (C.hp <= 0) return; const v = Math.min(G.S.hp - C.hp, G.S.hp * p); if (v < 1) return; C.hp += v; G.log(name, 'heal', 'ab', { v: Math.round(v) }); G.float('+' + Math.round(v), 'heal', true); },
    buff: (id, n, t, mods) => { const b = C.buffs[id]; if (b && b.n === n) { b.t = t; return; } C.buffs[id] = { n, t, mods }; G.recalc(); },
    shield: (id, n, t, p) => { C.buffs[id] = { n, t, mods: {}, absorb: G.S.hp * p }; },
    off: id => { if (C.buffs[id]) { delete C.buffs[id]; G.recalc(); } },
    stun: (id, n, t) => { if (C.mob) C.mob.deb[id] = { n, t, mods: { stun: 1 } }; },
    res: v => { C.res = Math.min(G.maxRes(), C.res + v); }, combo: () => { C.combo = 5; }, potion: () => { C.potCd = 0; },
    cdr: s => { for (const id in C.cds) if (G.ABIL[id]) C.cds[id] = Math.max(0.01, C.cds[id] - s); },
    say: t => G.float(t, 'leg', true)
  };
  function leg(ev, x) { const l = G.S && G.S.leg; if (l) for (const p of l) if (p.on && p.on[ev]) p.on[ev](X, x || {}, (C.pw = C.pw || {})[p.id] || (C.pw[p.id] = {})); }
  G.legEv = leg;
  const debSum = k => { let s = 0; if (C.mob) for (const id in C.mob.deb) s += C.mob.deb[id].mods[k] || 0; return s; };
  const debHas = k => C.mob && Object.values(C.mob.deb).some(d => d.mods[k]);

  // Verfehlen-Chance (auch für die Anzeige im Held-Tab)
  G.missChance = (kind, diff, S) => (kind === 'spell' ? Math.max(1, 4 + diff * 2 - S.hit) : Math.max(0, 5 + diff * 1.5 - S.hit));

  function dmgMult(school, ab) {
    const ch = G.char(), side = ch && C && C.pet && !C.pet.dead && C.pet.hp > 0 && G.hasPet(ch) && G.petSk(ch, 'side') ? 0.05 : 0;
    const m = 1 + mod('dmgPct') + side + sitBonus() + (school === 'phys' ? mod('physPct') : mod('spellPct') + mod(school + 'Pct')) + (ab ? mod('ab_' + ab) : 0);
    // Gegner im Raid: gegen Zauber zäher, so wie Rüstung Waffenschaden mindert
    return m * (1 + debSum('dmgTakenPct') / 100) * (school !== 'phys' && C && C.mob && C.mob.resist ? 1 - C.mob.resist : 1);
  }
  // Talent-Bedingungen: Schaden je nach Lage (Hinrichtung, Eröffnung, Bosse, Gruppen, Steigerung im Kampf)
  function sitBonus() {
    if (!C || !G.S) return 0;
    let s = 0; const mb = C.mob;
    if (mb && mb.max) {
      const p = mb.hp / mb.max;
      if (p < 0.35) s += mod('execPct');
      if (p > 0.8) s += mod('freshPct');
      if (mb.boss || mb.elite) s += mod('bossPct');
      const w = mod('woundPct'); if (w && Object.keys(mb.dots).length) s += w;
      const r = mod('rampPct'); if (r) s += r * Math.min(5, Math.floor((mb.age || 0) / 3));
    }
    if (C.pack && C.pack.filter(x => x.hp > 0).length >= 2) s += mod('packPct');
    if (mb && mb.max) {
      const pd = mod('perDotPct'); if (pd) s += pd * Object.keys(mb.dots).length;
      const st = mod('stunPct'); if (st && debHas('stun')) s += st;
      const ec = mod('eclipsePct'); if (ec && Math.floor((mb.age || 0) / 8) % 2 === 0) s += ec;
    }
    const rd = mod('resDmgPct'); if (rd) s += rd * C.res / Math.max(1, G.maxRes());
    const sd = mod('shieldDmgPct'), ht = mod('hotPct');
    if (sd && Object.values(C.buffs).some(b => b.absorb > 0)) s += sd;
    if (ht && Object.values(C.buffs).some(b => b.hot)) s += ht;
    if (freeNow) s += mod('clearDmgPct');
    const lp = C.hp / G.S.hp;
    if (lp > 0.8) s += mod('highHpDmgPct');
    s += mod('lowHpDmgPct') * G.clamp(1 - lp, 0, 1);
    return s;
  }
  G.sitBonus = () => sitBonus();
  let freeNow = false; // gerade wirkt ein Freizauber
  // Kritische Trefferchance samt Talenten, die sie im Kampf verändern. Liefert, ob der Treffer kritisch ist
  function rollCrit(base) {
    const m = C.mob, S = G.S; let p = base;
    if (S.mod.critBuild) p += S.mod.critBuild * (C.noCrit || 0);
    if (S.mod.eclipsePct && Math.floor((m.age || 0) / 8) % 2 === 1) p += S.mod.eclipsePct;
    if (S.mod.openCrit && (m.age || 0) < S.mod.openCrit) p = 100;
    const crit = Math.random() * 100 < p;
    C.noCrit = crit ? 0 : (C.noCrit || 0) + 1;
    return crit;
  }
  // Schwankung je Treffer: jeder fünfte Treffer und reines Chaos
  function hitLuck() {
    let x = 1; const f = mod('fifthPct'), ch = mod('chaosPct');
    if (f) { C.hitN = (C.hitN || 0) + 1; if (C.hitN >= 5) { C.hitN = 0; x += f; } }
    if (ch) x += ch * Math.random();
    return x;
  }
  // Heilung, die dem Gegner schadet, und Überschuss, der zum Schild wird
  function healFx(amount, gained) {
    const hd = mod('healDmgPct'), os = mod('overShieldPct');
    if (hd > 0 && C.mob && C.mob.hp > 0) { const v = Math.max(1, Math.round(amount * hd)); C.mob.hp -= v; trackSide('Brennendes Licht', v); }
    if (os > 0 && amount > gained) { const b = C.buffs.t_over, v = Math.min(G.S.hp * 0.25, ((b && b.absorb) || 0) + (amount - gained) * os); if (v >= 1) C.buffs.t_over = { n: '🔰 Segensschild', t: 15, mods: {}, absorb: v }; }
  }
  function regain(amount) { const b = C.hp; C.hp = Math.min(G.S.hp, C.hp + amount); healFx(amount, C.hp - b); }
  // Kritische Treffer: Heilung, Brand, Abklingzeit zurücksetzen
  // Tempo-Schub durch Talente; läuft er schon, wird nur die Dauer erneuert
  function talHaste(id, n, t, k) {
    const v = G.S.mod[k] || 0; if (!(v > 0)) return;
    if (C.buffs[id]) { C.buffs[id].t = t; return; }
    C.buffs[id] = { n, t, mods: { hastePct: v } }; G.recalc();
  }
  function onCrit(dmg, ab) {
    G.sfx('crit');
    const S = G.S; if (S.leg) leg('crit');
    const rs = mod('critResPct'); if (rs > 0) C.res = Math.min(G.maxRes(), C.res + G.maxRes() * rs);
    talHaste('t_crit', '⚡ Rausch', 6, 'critHastePct');
    const h = mod('critHealPct'); if (h > 0 && C.hp > 0) regain(dmg * h);
    const ic = mod('instCritCh'); if (ic > 0 && !C.buffs.inst && Math.random() < ic) C.buffs.inst = { n: '⚡ Sofortzauber', t: 10, mods: {} };
    const ig = mod('ignitePct');
    if (ig > 0 && C.mob) {
      const o = C.mob.dots.ignite, add = dmg * ig;
      const rest = o ? o.per * o.t : 0;
      C.mob.dots.ignite = { n: 'Entzünden', per: (rest + add) / 4, t: 4, tick: 1, ls: 0 };
    }
    const cr = mod('cdResetCh');
    if (cr > 0 && ab && C.cds[ab] > 0 && Math.random() < cr) { C.cds[ab] = 0; G.log(`🔄 ${abName(ab)} ist sofort wieder bereit.`, 'sys', 'ab'); }
  }
  // Treffer durch eine Fähigkeit: Chance auf Freizauber
  function onAbilityHit(ab) {
    if (!ab || C.buffs.clear) return;
    const ch = mod('clearCh'); if (ch > 0 && Math.random() < ch) C.buffs.clear = { n: '✨ Freizauber', t: 10, mods: {} };
  }
  let extraLock = false, echoLock = false, castV = 0; // castV: Schaden der laufenden Fähigkeit
  // Kräfte, die den Treffer selbst verändern
  const legPre = (ab, shot) => { if (!G.S.leg || procLock) return 1; const x = { ab, shot, foe: C.mob, mul: 1 }; leg('pre', x); return x.mul; };
  function abName(ab) { return ab && G.ABIL[ab] ? G.ABIL[ab].n : 'Angriff'; }
  // Schadensstatistik der Sitzung (pro Fähigkeit bzw. Quelle)
  // Schaden ohne eigenen Treffer (über Zeit, Vergeltung …): im Log am Ende des Kampfes als Summe
  function trackSide(name, v) { track(name, v, false); if (!G.quiet && C.fight) C.fight.side[name] = (C.fight.side[name] || 0) + v; }
  function track(name, dmg, crit, miss) {
    if (G.quiet) return;
    if (dmg > 0) { G.fightAdd('out', dmg); G.statHit(name, dmg); }
    const s = C.abStats[name] || (C.abStats[name] = { n: 0, sum: 0, crit: 0, miss: 0, max: 0 });
    if (miss) { s.miss = (s.miss || 0) + 1; return; }
    s.n++; s.sum += dmg; if (crit) s.crit++;
    if (dmg > (s.max || 0)) s.max = dmg;
  }

  function deal(dmg, name, crit, school, cat) {
    const m = C.mob; if (!m) return;
    if (cx > 1 && !procLock && cat !== 'auto') { dmg = Math.round(dmg * cx); cxHit += dmg; }
    m.hp -= dmg; if (!procLock && cat !== 'auto') castV += dmg;
    track(name, dmg, crit);
    const ls = mod('leechPct'); if (ls > 0 && C.hp > 0) C.hp = Math.min(G.S.hp, C.hp + dmg * ls);
    // Talente: ein Teil des Schadens springt auf die anderen Gegner über
    const sp = mod('splashPct');
    if (sp > 0 && C.pack.length > 1) { const v = Math.max(1, Math.round(dmg * sp)); for (const x of C.pack) if (x !== m && x.hp > 0) { x.hp -= v; trackSide('Überspringender Schaden', v); } }
    G.log(name, crit ? 'crit' : '', cat, { v: dmg });
    G.float(dmg, cat === 'auto' ? 'auto' : 'dmg', crit);
  }

  // Waffen-Effekte: Chance pro gelandetem Treffer
  let procLock = false;
  function procs() {
    if (procLock || !C.mob) return;
    const list = G.procsOf(G.char()); if (!list.length) return;
    procLock = true;
    for (const p of list) {
      const P = G.PROCS[p.id]; if (!P || Math.random() >= P.ch) continue;
      if (p.id === 'fire') spellHit(P.dmg(p.v), 'fire', null, P.n);
      else if (p.id === 'leech') { const d = spellHit(P.dmg(p.v), 'shadow', null, P.n); if (d > 0) { C.hp = Math.min(G.S.hp, C.hp + d); G.float('+' + d, 'heal'); } }
      else if (p.id === 'frost') { spellHit(P.dmg(p.v), 'frost', null, P.n); if (C.mob) C.mob.deb.p_frost = { n: P.n, t: 6, mods: { mobDmgPct: -P.red(p.v) } }; }
      else if (p.id === 'haste') { C.buffs.p_haste = { n: P.n, t: 8, mods: { hastePct: P.pct(p.v) } }; G.recalc(); }
      if (!C.mob) break;
    }
    procLock = false;
  }

  // Sitzungsrückblick: Zähler der laufenden Sitzung (nicht offline, nicht in Simulationen)
  G.sesAdd = (k, n) => { if (!G.C || G.quiet) return; const s = G.C.ses; s[k] = (s[k] || 0) + n; };

  // Nachwirkung: ein Teil des Treffers als Schaden über 6 Sek., neue Treffer füllen ihn auf
  function linger(id, n, v) {
    if (!(v > 0) || !C.mob) return;
    const o = C.mob.dots[id], rest = o ? o.per * o.t : 0;
    C.mob.dots[id] = { n, per: (rest + v) / 6, t: 6, tick: o ? o.tick : 1, ls: 0 };
  }

  function physHit(dmg, ab, canDodge, label, cat) {
    const m = C.mob, S = G.S; if (!m) return 0;
    const diff = m.L - S.L;
    const miss = G.missChance('melee', diff, S), dodge = canDodge ? Math.max(0, 5 + diff * 0.5) : 0;
    const r = Math.random() * 100, name = label || abName(ab);
    if (r < miss) { track(name, 0, 0, 1); G.log(name, 'miss', cat, { v: 'verfehlt' }); G.float('Verfehlt', 'miss'); return 0; }
    if (r < miss + dodge) { track(name, 0, 0, 1); G.log(name, 'miss', cat, { v: 'ausgewichen' }); G.float('Ausgewichen', 'miss'); return 0; }
    const crit = rollCrit(S.crit);
    dmg *= dmgMult('phys', ab) * hitLuck();
    if (crit) dmg *= 2 + mod('critDmg');
    const A = m.armor * (1 - Math.min(0.9, mod('armorPen')));
    dmg *= 1 - Math.min(0.75, A / (A + 400 + 85 * S.L));
    dmg = Math.max(1, Math.round(dmg * legPre(ab, !canDodge)));
    deal(dmg, name, crit, 'phys', cat);
    if (G.S.leg && !procLock) leg('hit', { v: dmg, ab, shot: !canDodge });
    linger('venom', 'Klingengift', dmg * mod('venomPct'));
    if (crit) onCrit(dmg, ab);
    onAbilityHit(ab);
    procs();
    return dmg;
  }
  function spellHit(amount, school, ab, label) {
    const m = C.mob, S = G.S; if (!m) return 0;
    const miss = G.missChance('spell', m.L - S.L, S);
    const name = label || abName(ab);
    if (Math.random() * 100 < miss) { track(name, 0, 0, 1); G.log(name, 'miss', 'ab', { v: 'widerstanden' }); G.float('Widerstanden', 'miss'); return 0; }
    const crit = rollCrit(S.scrit);
    let dmg = amount * dmgMult(school, ab) * hitLuck();
    if (crit) dmg *= 1.5 + mod('critDmg');
    dmg = Math.max(1, Math.round(dmg * legPre(ab)));
    deal(dmg, name, crit, school);
    if (G.S.leg && !procLock) leg('hit', { v: dmg, ab });
    linger('after', 'Qual', dmg * mod('afterPct'));
    if (crit) onCrit(dmg, ab);
    onAbilityHit(ab);
    procs();
    // Echo: Zauber trifft ein zweites Mal mit halber Wirkung
    const ec = mod('echoCh');
    if (ec > 0 && !echoLock && C.mob && Math.random() < ec) { echoLock = true; spellHit(amount * 0.5 * (1 + mod('echoFull')), school, ab, name + ' (Echo)'); echoLock = false; }
    // Einfrieren durch Zauber
    const sh = mod('stunHitCh');
    if (sh > 0 && ab && C.mob && !(C.cds.freeze > 0) && Math.random() < sh) { C.cds.freeze = 12; C.mob.deb.freeze = { n: 'Eingefroren', t: 3, mods: { stun: 1 } }; G.log(`❄️ ${G.esc(C.mob.n)} ist eingefroren.`, 'sys', 'ab'); }
    return dmg;
  }
  function healSelf(amount, name) {
    amount *= 1 + mod('healPct');
    const crit = Math.random() * 100 < G.S.scrit;
    if (crit) amount *= 1.5;
    amount = Math.round(amount);
    const before = C.hp;
    C.hp = Math.min(G.S.hp, C.hp + amount);
    const v = Math.round(C.hp - before);
    healFx(amount, v);
    G.log(name, 'heal', 'ab', { v, crit: crit ? 1 : 0 });
    G.float('+' + v, 'heal', crit);
  }
  function weaponAttack(w, mult, flat, ranged, ab, label, offhand, cat) {
    const ap = ranged ? G.S.rap : G.S.ap;
    let dmg = G.rnd(w.min, w.max) + ap / 14 * w.spd;
    dmg = dmg * mult + (flat || 0);
    if (offhand) dmg *= 0.5 * (1 + mod('ohPct'));
    const d = physHit(dmg, ab, !ranged, label, cat);
    // Zusatzangriff (Talente): normaler Waffenschlag, löst keinen weiteren aus
    const ex = mod('extraAtkCh');
    if (d > 0 && ex > 0 && !extraLock && C.mob && Math.random() < ex) {
      extraLock = true;
      // Höchstens vier in Folge, wenn Zusatzangriffe weitere auslösen
      for (let i = 0; i < 4 && C.mob; i++) {
        weaponAttack(w, 1, 0, ranged, null, 'Zusatzangriff', false, 'auto');
        if (C.mob && Math.random() < mod('extraDouble')) weaponAttack(w, 1, 0, ranged, null, 'Zusatzangriff', false, 'auto');
        if (!G.S.mod.extraChain || Math.random() >= ex) break;
      }
      extraLock = false;
    }
    return d;
  }

  // ---------- Selbst einsetzen ----------
  // Starke Fähigkeiten (Abklingzeit ab 1 Min.) wirken um die Hälfte länger oder stärker, wenn der Spieler sie zündet
  G.HAND_X = 1.5;
  G.isStrong = id => { const a = G.ABIL[id]; return !!a && a.cd >= 60; };
  // Schutz: diese Fähigkeiten und jede Volksfähigkeit wehren selbst gezündet den Flächenschaden ab und bremsen den Wutanfall
  const GUARD = new Set(['swall', 'bubble', 'shield', 'hoj', 'evas', 'pws', 'barrier', 'mshield', 'nova', 'fear', 'roots', 'fregen', 'deter', 'feint', 'psup', 'scream', 'stoneskin', 'iceblock', 'pact', 'bark', 'bash']);
  G.isGuard = id => GUARD.has(id) || G.ABIL[id].cls === 'race';
  G.GUARD_SEC = 6; G.GUARD_WIN = 5; G.GUARD_DR = 0.8;
  // Diese Schübe hebt die Automatik erst eine Weile auf, damit der Spieler den Moment wählen kann
  const SHOW = new Set(['bw', 'cb', 'flurry', 'pi', 'em', 'mtide', 'ap', 'hoj', 'r_fury', 'r_berserk', 'r_stomp', 'r_resolve', 'r_bomb', 'reck', 'wings', 'rfire', 'dance', 'fiend', 'wolves', 'hero', 'mirror', 'combust', 'infernal', 'sfall']);
  G.HAND_WAIT = 20;
  // Gegenstoß: Nach einer gelungenen Abwehr wankt der Gegner. Der nächste selbst angetippte Angriff trifft ihn viel härter
  G.STAG_SEC = 6; G.STAG_X = 3.5;
  // Jedes Wanken hat eine Nummer (stagN) und lässt genau einen Gegenstoß zu
  const stagNow = m => (m && m.stag > 0 ? m.stagN : 0);
  let cx = 1, cxHit = 0;
  const hitCache = {};
  // Richtet diese Fähigkeit selbst Schaden an? (für das Leuchten, solange der Gegner wankt)
  G.isHit = (ch, id) => (id in hitCache ? hitCache[id] : hitCache[id] = G.abPreview(ch, G.ABIL[id]).lines.some(l => /^~.*schaden/i.test(l)));
  let hb = 1; // Verstärkung, während eine selbst gezündete starke Fähigkeit wirkt

  // Kontext für Fähigkeiten
  const c = G.ctx = {
    L: 1, ab: null,
    mod: k => mod(k),
    res: () => C.res, resP: () => C.res / Math.max(1, G.maxRes()), maxRes: () => G.maxRes(),
    hpP: () => C.hp / G.S.hp, maxHp: () => G.S.hp,
    mobP: () => (C.mob ? C.mob.hp / C.mob.max : 1),
    has: id => !!C.buffs[id], mobHas: id => !!(C.mob && (C.mob.dots[id] || C.mob.deb[id])),
    cp: () => C.combo, addCp: n => { C.combo = Math.min(5, C.combo + n); }, useCp: () => { const n = C.combo, k = mod('comboKeepCh'); C.combo = 0; if (k > 0) for (let i = 0; i < n; i++) if (Math.random() < k) C.combo++; return n; },
    ap: () => G.S.ap, rap: () => G.S.rap, sp: () => G.S.sp,
    spec: () => G.spec(G.char()),
    gain: n => { C.res = Math.min(G.maxRes(), C.res + n * hb); },
    loseHp: n => { C.hp = Math.max(1, C.hp - n); },
    weap: (mult, flat) => weaponAttack(G.mainWeapon(G.char(), G.S), mult, flat, false, c.ab),
    ranged: (mult, flat) => { const rw = G.rangedWeapon(G.char()); return weaponAttack(rw || G.mainWeapon(G.char(), G.S), mult, flat, !!rw, c.ab); },
    phys: amount => physHit(amount, c.ab, true),
    spell: (base, coef, school, label) => spellHit((base + G.S.sp * coef) * hb, school, c.ab, label),
    heal: (base, coef) => healSelf((base + G.S.sp * coef) * hb, abName(c.ab)),
    dot: (id, total, dur, school, o) => {
      if (!C.mob) return;
      total *= dmgMult(school, c.ab) * (1 + mod('dotPct')) * cx * hb; if (cx > 1) cxHit += Math.round(total); castV += total;
      C.mob.dots[id] = { n: abName(c.ab), per: total / dur, t: dur, tick: 1, ls: (o && o.ls) || 0 };
    },
    hot: (id, total, dur) => {
      total *= (1 + mod('healPct')) * (1 + mod('ab_' + id));
      C.buffs[id] = { n: abName(c.ab), t: dur, mods: {}, hot: total / dur * hb, tick: 1 };
    },
    buff: (id, dur, mods, name, extra) => {
      const b = C.buffs[id] = Object.assign({ n: name || abName(c.ab), t: dur * hb, mods: mods || {} }, extra || {});
      if (b.absorb) b.absorb *= hb * (id === 'pws' ? 1 : 1 + mod('ab_' + id));
      if (mods && Object.keys(mods).length) G.recalc();
    },
    debuff: (id, dur, mods, name) => { if (C.mob) C.mob.deb[id] = { n: name || abName(c.ab), t: dur * hb, mods: mods || {} }; },
    // Anzahl lebender Gegner & Wirkung auf alle Gegner
    n: () => C.pack.filter(m => m.hp > 0).length,
    all: f => {
      const t0 = C.mob;
      for (const m of C.pack.filter(x => x.hp > 0)) { C.mob = m; f(); }
      C.mob = t0;
    }
  };

  // Vorschau einer Fähigkeit mit den aktuellen Werten (für die Anzeige)
  G.abPreview = (ch, a) => {
    const out = [], S = G.S;
    const w = G.mainWeapon(ch, S), avgW = (wp, ap) => (wp.min + wp.max) / 2 + ap / 14 * wp.spd;
    let aoe = false;
    const p = {
      L: G.abL(ch, a), ab: a.id, mod: k => mod(k),
      res: () => 100, resP: () => 1, maxRes: () => G.maxRes(), hpP: () => 0.5, maxHp: () => S.hp, mobP: () => 1,
      has: () => false, mobHas: () => false, cp: () => 5, addCp: () => {}, useCp: () => 5,
      ap: () => S.ap, rap: () => S.rap, sp: () => S.sp, spec: () => G.spec(ch), n: () => 3,
      gain: n => out.push(`Erzeugt ${G.fmt(n)} ${{ mana: 'Mana', rage: 'Wut', energy: 'Energie' }[G.resType()]}`),
      loseHp: n => out.push(`Kostet ${G.fmt(n)} Gesundheit`),
      weap: (m, f) => { out.push(`~${G.fmt((avgW(w, S.ap) * m + (f || 0)) * dmgMult('phys', a.id))} körperlicher Schaden`); return 1; },
      ranged: (m, f) => { const rw = G.rangedWeapon(ch) || w; out.push(`~${G.fmt((avgW(rw, S.rap) * m + (f || 0)) * dmgMult('phys', a.id))} Distanzschaden`); return 1; },
      phys: v => { out.push(`~${G.fmt(v * dmgMult('phys', a.id))} körperlicher Schaden`); return 1; },
      spell: (b, co, sc) => { out.push(`~${G.fmt((b + S.sp * co) * dmgMult(sc, a.id))} Zauberschaden`); return 1; },
      heal: (b, co) => out.push(`~${G.fmt((b + S.sp * co) * (1 + mod('healPct')))} Heilung`),
      dot: (id, t, d, sc) => out.push(`~${G.fmt(t * dmgMult(sc, a.id) * (1 + mod('dotPct')))} Schaden über ${d} Sek.`),
      hot: (id, t, d) => out.push(`~${G.fmt(t * (1 + mod('healPct')) * (1 + mod('ab_' + id)))} Heilung über ${d} Sek.`),
      buff: (id, d, mods, n, ex) => { const fx = mods && Object.keys(mods).length ? G.fxDesc(mods) : ''; out.push(`${ex && ex.absorb ? `Absorbiert ${G.fmt(ex.absorb)} Schaden` : fx || 'Effekt'} (${d >= 60 ? Math.round(d / 60) + ' Min.' : d + ' Sek.'})`); },
      debuff: (id, d, mods) => out.push(`Gegner: ${mods.stun ? 'kampfunfähig' : G.fxDesc(mods)} (${d >= 60 ? Math.round(d / 60) + ' Min.' : d + ' Sek.'})`),
      all: f => { aoe = true; f(); }
    };
    try { a.fx(p); } catch (e) { out.push('–'); }
    return { lines: out, aoe, cost: G.abCost(a) };
  };

  // ---------- Formen & Rotation ----------
  const formOk = (a, form) => {
    if (!a.form) return true;
    if (a.form === 'caster') return !form;
    if (a.form === 'feral') return form === 'cat' || form === 'bear';
    return a.form === form;
  };
  G.learned = ch => {
    const cls = G.CLASSES[ch.cls], form = G.getForm(ch), grants = G.grants(ch);
    const ids = [];
    const race = G.RACES[ch.race]; if (race.act) ids.push(race.act);
    for (const id of cls.abil) {
      const a = G.ABIL[id];
      if (a.lvl > ch.level) continue;
      if (a.talent && !grants[id]) continue;
      if (!formOk(a, form)) continue;
      ids.push(id);
    }
    return ids;
  };
  // Alte Sortierung (vor dem Zauberbuch) – nur noch für die Übernahme alter Spielstände
  const legacyOrder = ch => {
    const ids = G.learned(ch);
    if (!ch.rot) return ids;
    const pos = id => { const i = ch.rot.indexOf(id); return i < 0 ? 1000 + ids.indexOf(id) : i; };
    return ids.slice().sort((a, b) => pos(a) - pos(b));
  };

  // ---------- Zauberbuch & Aktionsleiste ----------
  // Dauerbuffs (pre) und Rettungsfähigkeiten (save) laufen immer automatisch und belegen keinen Platz
  G.BAR_MAX = 5;
  G.isPassive = id => !!(G.ABIL[id].pre || G.ABIL[id].save);
  G.barKey = ch => G.getForm(ch) || 'base';
  G.bookIds = ch => G.learned(ch).filter(id => !G.isPassive(id) && G.ABIL[id].cls !== 'race');
  // Volksfähigkeit: eigener Platz, wird immer automatisch eingesetzt
  G.racial = ch => { const r = G.RACES[ch.race]; return r && r.act && G.ABIL[r.act] ? r.act : null; };
  // Empfohlene Belegung je Klasse (wichtigste zuerst); Druide für alle Gestalten in einer Liste
  G.BAR_REC = {
    warrior: ['bshout', 'hs', 'exec', 'ms', 'bt', 'slam', 'rend', 'bloodrage', 'ww', 'tclap'],
    paladin: ['hshock', 'crus', 'shield', 'judge', 'hl', 'cons', 'how', 'hoj', 'bubble'],
    hunter: ['bw', 'aimed', 'wbite', 'arcane', 'sting', 'multi', 'mark', 'raptor'],
    rogue: ['ss', 'evis', 'snd', 'hemo', 'cb', 'flurry', 'evas', 'rupt', 'fan', 'bstab'],
    priest: ['heal', 'smite', 'swp', 'mb', 'pws', 'mflay', 'pi', 'well', 'renew', 'hnova'],
    shaman: ['lb', 'wave', 'eshock', 'storm', 'em', 'mtide', 'fshock', 'chain', 'sear'],
    mage: ['fireball', 'evo', 'mshield', 'pyro', 'ap', 'barrier', 'fblast', 'frostbolt', 'nova', 'missiles', 'aex'],
    warlock: ['sbolt', 'corr', 'sdrink', 'confl', 'tap', 'immo', 'coa', 'drain', 'fear', 'rof'],
    druid: ['mangle', 'claw', 'rip', 'rake', 'bite', 'fregen', 'maul', 'swipe', 'demo', 'enrage', 'wrath', 'mf', 'hb', 'rejuv', 'swiftmend', 'hurri', 'roots']
  };
  // Beste Leiste je Talentbaum, gleich in Kampfreihenfolge (im Spiel nachgemessen); gilt, sobald alle fünf gelernt sind
  G.BAR_TREE = {
    warrior: ['bshout exec ms bloodrage hs', 'exec bt hs bloodrage bshout', 'bloodrage bshout exec slam hs'],
    paladin: ['hl raura hshock exor judge', 'hl shield raura judge cons', 'hl raura crus dstorm judge'],
    hunter: ['bw kcmd conc multi arcane', 'aimed arcane conc multi kcmd', 'conc sting arcane multi wbite'],
    priest: ['heal pi hnova mb smite', 'heal well hnova mb smite', 'heal swp hnova mb mflay'],
    shaman: ['wave em chain eshock lb', 'wave storm llash stoneskin eshock', 'wave mtide fshock eshock lb'],
    mage: ['mshield aex ap fblast missiles', 'combust mshield pyro fblast fireball', 'barrier nova aex fblast frostbolt'],
    warlock: ['sdrink coa corr immo sbolt', 'tap rof haunt drain sbolt', 'drain coil immo confl sbolt'],
    druid: ['hb sfall hurri mf starfire', null, null]
  };
  // Die 5 empfohlenen Fähigkeiten, in der Kampfpriorität der Klasse sortiert
  G.recBar = ch => {
    let rec = G.BAR_REC[ch.cls] || [], book = G.bookIds(ch);
    const top = ((G.BAR_TREE[ch.cls] || [])[G.spec(ch)] || '').split(' ');
    if (top.length > 1) {
      if (top.every(id => book.includes(id))) return top;
      // Noch nicht alles gelernt: die vorhandenen zuerst auswählen, den Rest ergänzen
      rec = top.concat(rec.filter(x => !top.includes(x)));
    }
    const prio = legacyOrder(ch);
    // Magier: Standardzauber hängt vom Talentbaum ab (Arkan/Feuer/Frost)
    if (ch.cls === 'mage') {
      const sp = G.spec(ch), fill = sp === 0 ? 'missiles' : sp === 1 ? 'fireball' : ch.level < 4 ? 'fireball' : 'frostbolt';
      const others = ['missiles', 'fireball', 'frostbolt'].filter(x => x !== fill);
      rec = [fill].concat(rec.filter(x => x !== fill));
      if (book.includes(fill)) book = book.filter(x => !others.includes(x));
    }
    // Priester: Schatten nutzt Gedankenschinden statt Göttlicher Pein
    if (ch.cls === 'priest' && G.spec(ch) === 2 && book.includes('mflay')) { book = book.filter(x => x !== 'smite'); rec = ['mflay'].concat(rec); }
    // Schamane: Verstärkung kämpft im Nahkampf
    if (ch.cls === 'shaman' && G.spec(ch) === 1 && ch.level >= 20) { book = book.filter(x => x !== 'lb'); rec = ['storm', 'eshock', 'fshock', 'sear', 'wave'].concat(rec); }
    const r = id => { const i = rec.indexOf(id); return i < 0 ? 100 : i; };
    return book.slice().sort((a, b) => r(a) - r(b)).slice(0, G.BAR_MAX).sort((a, b) => prio.indexOf(a) - prio.indexOf(b));
  };
  G.bar = ch => {
    if (!ch.bars) ch.bars = {};
    if (!ch.barSeen) ch.barSeen = {};
    const key = G.barKey(ch), book = G.bookIds(ch);
    let bar = ch.bars[key];
    // Automatisch: Empfehlung neu berechnen, sobald sich das Zauberbuch ändert
    if (ch.autoBar !== false) {
      const sig = key + ':' + book.join(',');
      if (!bar || ch.barSig !== sig) {
        const old = bar || [];
        bar = ch.bars[key] = G.recBar(ch); ch.barSig = sig;
        if (bar.length) book.forEach(id => {
          if (ch.barSeen[id]) return;
          ch.barSeen[id] = 1;
          if (old.length && !G.quiet) G.log(`📖 Neue Fähigkeit: ${G.ABIL[id].n}${bar.includes(id) ? '' : ' (im Zauberbuch)'}.`, 'sys');
        });
      }
      return bar;
    }
    if (!bar) {
      // Erstbelegung: mit der Empfehlung anfangen
      bar = G.recBar(ch);
      ch.bars[key] = bar;
      book.forEach(id => (ch.barSeen[id] = 1));
    }
    // Nicht mehr verfügbare Fähigkeiten entfernen (Talente zurückgesetzt, Gestalt gewechselt)
    if (bar.some(id => !book.includes(id))) { bar = ch.bars[key] = bar.filter(id => book.includes(id)); }
    // Neu gelernte Fähigkeiten: in freie Plätze, sonst nur ins Zauberbuch
    for (const id of book) {
      if (ch.barSeen[id]) continue;
      ch.barSeen[id] = 1;
      if (bar.length < G.BAR_MAX) { bar.push(id); G.quiet || G.log(`📖 Neue Fähigkeit: ${G.ABIL[id].n}.`, 'sys'); }
      else G.quiet || G.log(`📖 Neue Fähigkeit: ${G.ABIL[id].n} (im Zauberbuch, alle Plätze belegt).`, 'sys', 'imp');
    }
    return bar;
  };
  G.passives = ch => G.learned(ch).filter(G.isPassive);
  // Kampfreihenfolge: Dauerbuffs, dann die Leiste in ihrer Reihenfolge
  G.rotationOrder = ch => { const r = G.racial(ch); return G.passives(ch).concat(r ? [r] : [], G.bar(ch)); };
  // Manuelles Ändern schaltet die automatische Belegung aus
  G.setAutoBar = (ch, on) => { ch.autoBar = !!on; ch.barSig = null; if (on) G.bar(ch); G.dirty(); };
  G.barAdd = (ch, id, replace) => {
    ch.autoBar = false;
    const bar = G.bar(ch);
    if (bar.includes(id) || !G.bookIds(ch).includes(id)) return 'Nicht möglich.';
    if (replace) { const i = bar.indexOf(replace); if (i < 0) return 'Nicht möglich.'; bar[i] = id; }
    else if (bar.length >= G.BAR_MAX) return 'Leiste voll.';
    else bar.push(id);
    delete ch.off[id]; G.dirty(); return null;
  };
  G.barRemove = (ch, id) => { ch.autoBar = false; const bar = G.bar(ch), i = bar.indexOf(id); if (i >= 0) bar.splice(i, 1); G.dirty(); };
  G.barUp = (ch, id) => { ch.autoBar = false; const bar = G.bar(ch), i = bar.indexOf(id); if (i > 0) [bar[i - 1], bar[i]] = [bar[i], bar[i - 1]]; G.dirty(); };
  G.abCost = a => {
    if (C && C.buffs && C.buffs.clear && (a.m || a.r || a.e)) return 0; // Freizauber
    const rt = G.resType();
    const less = 1 - mod('costPct');
    if (rt === 'mana') return a.m ? Math.round(a.m * G.baseMana(G.char()) * less) : 0;
    return Math.round(((rt === 'rage' ? a.r : a.e) || 0) * less);
  };

  // ---------- Lehrer: Fähigkeitsränge ----------
  G.trainable = a => !a.talent && a.cls !== 'race';
  G.rankLevels = a => { const r = []; for (let l = a.lvl; l <= G.MAX_LEVEL; l += 6) r.push(l); return r; };
  G.trainCost = L => Math.round(L * L * 5);
  // Effektive Stufe einer Fähigkeit (trainierter Rang)
  G.abL = (ch, a) => {
    if (!G.trainable(a)) return ch.level;
    const t = ch.train[a.id] || a.lvl;
    return Math.min(ch.level, Math.max(a.lvl, t));
  };
  // Nächster trainierbarer Rang: {lvl, cost} oder null
  G.nextRank = (ch, a) => {
    if (!G.trainable(a) || a.lvl > ch.level) return null;
    const cur = ch.train[a.id] || a.lvl;
    const next = G.rankLevels(a).find(l => l > cur && l <= ch.level);
    return next ? { lvl: next, cost: G.trainCost(next) } : null;
  };
  G.rankOf = (ch, a) => { const cur = ch.train[a.id] || a.lvl; return G.rankLevels(a).filter(l => l <= cur).length; };
  G.trainAll = (ch, quiet) => {
    let spent = 0, n = 0;
    for (let guard = 0; guard < 200; guard++) {
      let best = null;
      for (const id of G.CLASSES[ch.cls].abil) {
        const a = G.ABIL[id], nr = G.nextRank(ch, a);
        if (nr && (!best || nr.cost < best.nr.cost)) best = { a, nr };
      }
      if (!best || G.acc.money < best.nr.cost) break;
      G.acc.money -= best.nr.cost; spent += best.nr.cost; n++;
      ch.train[best.a.id] = best.nr.lvl;
    }
    if (n && !quiet) G.log(`📚 Der Lehrer unterweist dich: ${n} ${n === 1 ? 'neuer Rang' : 'neue Ränge'} für ${G.money(spent)}`, 'sys');
    if (n) G.dirty();
    return { n, spent };
  };
  G.trainTotal = ch => {
    let cost = 0;
    for (const id of G.CLASSES[ch.cls].abil) {
      const a = G.ABIL[id]; if (!G.trainable(a) || a.lvl > ch.level) continue;
      const cur = ch.train[id] || a.lvl;
      G.rankLevels(a).forEach(l => { if (l > cur && l <= ch.level) cost += G.trainCost(l); });
    }
    return cost;
  };

  function reqOk(a, ch) {
    if (!a.req) return true;
    if (a.req === 'shield') return ch.eq.off && ch.eq.off.t === 'shield';
    if (a.req === 'dagger') return ch.eq.main && ch.eq.main.t === 'dagger';
    return true;
  }
  G.canCast = (a, ch, ignoreGcd) => {
    if (!ignoreGcd && a.gcd !== 0 && (C.gcd > 0 || C.cast)) return false;
    if (C.cds[a.id] > 0) return false;
    if (!reqOk(a, ch)) return false;
    if (a.cp && C.combo < a.cp) return false;
    if (C.res < G.abCost(a)) return false;
    c.L = G.abL(ch, a); c.ab = a.id;
    if (a.use && !a.use(c)) return false;
    return true;
  };
  function exec(a, hand, stag) {
    const ch = G.char(), strong = hand && G.isStrong(a.id), S = G.S;
    const cs = mod('castShieldPct'); if (cs > 0 && (a.m || a.r || a.e)) C.buffs.t_cast = { n: '🔰 Wortschild', t: 8, mods: {}, absorb: S.hp * cs };
    c.L = G.abL(ch, a); c.ab = a.id;
    // Abklingzeit zuerst setzen, damit ein kritischer Treffer sie zurücksetzen kann
    if (a.cd) C.cds[a.id] = a.cd * (1 - Math.min(0.5, mod('cdrPct')));
    hb = strong ? G.HAND_X : 1;
    const foe = C.mob, cs2 = hand && foe && (stagNow(foe) || (stag && stag === foe.stagN && !foe.stagUsed)); cx = cs2 ? G.STAG_X * (S.leg ? S.leg.reduce((x, p) => x * (p.stagX || 1), 1) : 1) : 1; cxHit = 0; castV = 0;
    const cp = a.cp ? C.combo : 0;
    try { a.fx(c); } finally { hb = 1; cx = 1; freeNow = false; }
    if (cs2 && cxHit > 0) { foe.stag = 0; foe.stagUsed = 1; G.sesAdd('counter', 1); G.stat('counter', 1); G.float('Gegenstoß!', 'heal', true); G.log(`💫 <b>Gegenstoß</b> mit ${a.n}: ${G.fmt(cxHit)} Schaden`, 'lvl', 'ab'); leg('counter'); }
    if (S.leg && !a.pre) { if (C.mob) leg('cast', { a, v: castV, cp }); if (G.isGuard(a.id)) leg('guard'); }
    if (S.mod.ohAbility && a.r && C.mob) { const ow = G.offWeapon(ch); if (ow) weaponAttack(ow, 1, 0, false, null, 'Nebenhand', true, 'auto'); }
    if (hand) {
      C.handAt = { id: a.id, n: (C.handAt ? C.handAt.n : 0) + 1 };
      G.sesAdd('hand', 1);
      if (G.isGuard(a.id)) { C.buffs.guard = { n: '🛡️ Abwehr', t: G.GUARD_SEC, mods: {} }; C.guardAb = a.id; }
    }
    if (strong) G.log(`✋ <b>${a.n}</b> – von dir entfesselt, um die Hälfte stärker!`, 'lvl', 'ab');
    else if (!a.cast && (a.pre || a.gcd === 0 || a.id.startsWith('r_'))) G.log(`Du wirkst ${a.n}.`, 'sys', 'ab');
  }
  // Feste Voraussetzungen, die auch beim Antippen gelten (die übrigen Bedingungen sind nur Regeln der Automatik)
  const low20 = [() => c.mobP() < 0.2, 'Erst unter 20 % Gesundheit des Gegners.'], low20x = [() => c.mobP() < 0.2 + c.mod('execAt'), 'Der Gegner hat noch zu viel Gesundheit.'];
  const HARD = {
    exec: low20x, how: low20, kshot: low20,
    sburn: [() => c.mobP() < 0.25, 'Erst unter 25 % Gesundheit des Gegners.'],
    lance: [() => c.mobHas('chill') || c.mobHas('nova') || c.mobHas('cone'), 'Der Gegner muss erst unterkühlt oder eingefroren sein.'],
    starfire: [() => c.mobHas('mf'), 'Auf dem Gegner muss erst Mondfeuer brennen.'],
    confl: [() => c.mobHas('immo'), 'Der Gegner muss erst brennen (Feuerbrand).'],
    judge: [() => c.has('seal'), 'Dein Siegel ist nicht aktiv.'],
    pws: [() => !c.has('ws'), 'Der Schild geht gleich wieder.']
  };
  // Ginge diese Fähigkeit gerade überhaupt? (feste Voraussetzungen und Combopunkte)
  G.tapOk = (ch, a) => reqOk(a, ch) && !(HARD[a.id] && !HARD[a.id][0]()) && !(a.cp && C.combo < a.cp);
  // Antippen: sofort einsetzen oder für den nächsten möglichen Moment vormerken. Liefert einen Hinweis, wenn es nicht geht
  const PAUSED = 'Das Spiel ist pausiert. Tippe oben auf ▶️.';
  G.useAb = (ch, id) => {
    if (G.paused) return PAUSED;
    const a = G.ABIL[id]; if (!C || !a || !G.learned(ch).includes(id)) return 'Nicht möglich.';
    if (C.want && C.want.id === id) { C.want = null; return null; }
    if (C.phase === 'dead') return 'Du musst erst wieder auf die Beine kommen.';
    if (C.cds[id] > 1.5) return `${a.n}: noch ${Math.ceil(C.cds[id])} Sek.`;
    if (!reqOk(a, ch)) return a.req === 'shield' ? 'Dafür brauchst du einen Schild.' : 'Dafür brauchst du einen Dolch.';
    if (C.phase === 'fight') {
      if (HARD[id] && !HARD[id][0]()) return HARD[id][1];
      if (a.cp && C.combo < a.cp) return a.cp > 1 ? `Dafür brauchst du ${a.cp} Combopunkte.` : 'Dafür brauchst du einen Combopunkt.';
    }
    // Beim Gegenstoß zählt der Moment des Antippens, auch wenn die Fähigkeit erst gleich zündet
    C.want = { id, t: 8, stag: C.phase === 'fight' ? stagNow(C.mob) : 0, foe: C.mob };
    // Für den Gegenstoß bricht ein automatischer Zauber sofort ab (Kosten zurück), damit der Tipp gleich zählt
    if (C.want.stag && C.cast && !C.cast.hand && G.isHit(ch, id)) {
      if (!C.cast.free) C.res = Math.min(G.maxRes(), C.res + G.abCost(C.cast.a));
      C.cast = null; C.gcd = 0;
    }
    if (C.phase === 'fight' && C.mob) { serveWant(ch); reap(ch); }
    return null;
  };
  // Vorgemerkte Fähigkeit wirken. true = die Automatik wartet so lange (Wut, Energie oder Mana sammeln)
  function serveWant(ch) {
    const w = C.want; if (!w) return false;
    const a = G.ABIL[w.id];
    if (a.gcd !== 0 && (C.gcd > 0 || C.cast)) return true;
    if (C.cds[w.id] > 0) return false;
    if ((HARD[w.id] && !HARD[w.id][0]()) || (a.cp && C.combo < a.cp)) { C.want = null; return false; }
    if (C.res < G.abCost(a)) return true;
    C.want = null; start(a, true, w.foe === C.mob ? w.stag : 0);
    return true;
  }
  // Kosten zahlen und wirken. true = die globale Abklingzeit läuft jetzt
  function start(a, hand, stag) {
    C.res -= G.abCost(a);
    const free = !!(C.buffs.clear && (a.m || a.r || a.e)); if (free) delete C.buffs.clear;
    const haste = 1 + G.S.haste / 100, inst = a.cast && C.buffs.inst; if (inst) delete C.buffs.inst;
    freeNow = free && (!a.cast || !!inst);
    if (a.cast && !inst) { const t = a.cast / haste; C.cast = { a, t, total: t, hand, free, stag: hand ? stag || stagNow(C.mob) : 0 }; C.gcd = 1.5 / haste; return true; }
    exec(a, hand, stag);
    if (a.gcd === 0) return false;
    C.gcd = (G.resType() === 'energy' ? 1.0 : 1.5) / haste; return true;
  }
  // Hebt die Automatik diese Fähigkeit noch für den Spieler auf?
  function saved(id) {
    const m = C.mob;
    if (G.ABIL[id].cls === 'race' && m && m.mech && m.mech.aoe && C.hp > G.S.hp * 0.35) return true;
    return SHOW.has(id) && (C.rdy[id] || 0) < G.HAND_WAIT;
  }
  // Eigene Bedingungen je Fähigkeit (zusätzlich zur eingebauten Logik)
  G.CONDS = {
    hand: { n: 'Nur wenn ich sie antippe', f: () => false },
    boss: { n: 'Nur gegen Bosse & Elite', f: () => !!(C.mob && (C.mob.boss || C.mob.elite)) },
    pack: { n: 'Nur ab 2 Gegnern', f: () => C.pack.filter(m => m.hp > 0).length >= 2 },
    single: { n: 'Nur gegen einen Gegner', f: () => C.pack.filter(m => m.hp > 0).length <= 1 },
    hp50: { n: 'Nur unter 50 % eigener Gesundheit', f: () => C.hp < G.S.hp * 0.5 },
    hp80: { n: 'Nur unter 80 % eigener Gesundheit', f: () => C.hp < G.S.hp * 0.8 },
    mob30: { n: 'Nur wenn der Gegner über 30 % Gesundheit hat', f: () => !!(C.mob && C.mob.hp > C.mob.max * 0.3) },
    exec: { n: 'Nur wenn der Gegner unter 20 % Gesundheit hat', f: () => !!(C.mob && C.mob.hp < C.mob.max * 0.2) }
  };
  G.condOk = (ch, id) => { const k = ch.cond && ch.cond[id]; return !k || !G.CONDS[k] || G.CONDS[k].f(); };
  function tryAbilities(ch) {
    if (C.want && serveWant(ch)) return;
    if (C.cast) return;
    for (const id of G.rotationOrder(ch)) {
      const a = G.ABIL[id];
      if (C.cds[id] > 0 || (C.gcd > 0 && a.gcd !== 0)) continue; // häufigster Fall zuerst
      if (ch.off[id] || !G.condOk(ch, id) || saved(id)) continue;
      if (G.canCast(a, ch) && start(a, false)) return;
    }
  }
  function preBuffs(ch) {
    for (const id of G.rotationOrder(ch)) {
      if (ch.off[id]) continue;
      const a = G.ABIL[id];
      if (!a.pre) continue;
      if (G.canCast(a, ch, true)) { C.res -= G.abCost(a); exec(a); }
    }
  }

  // ---------- Gegner ----------
  G.mobHp = L => 30 + L * 10 + L * L * 0.8;
  G.mobDmg = L => 3 + L * 1.1 + L * L * 0.04;
  // Goldwert einer Stufe: Maßstab für alle Preise (Händler, Werkstatt, Edelsteine)
  G.mobMoney = L => (L * L * 0.5 + L * 4 + 2);
  // Einnahmen (Kämpfe, Quests, Truhen, Verkauf): bis Stufe 10 voll, dann sinkend bis Stufe 30, damit Gold knapp genug bleibt,
  // um sich zu entscheiden. Preise bleiben am vollen Goldwert
  G.GOLD_LOW = 0.4;
  G.goldF = L => 1 - (1 - G.GOLD_LOW) * G.clamp((L - 10) / 20, 0, 1);
  G.mobGold = L => G.mobMoney(L) * G.goldF(L);
  const MAGIC_RE = /Magier|Hexe|Kultist|Schamane|Priester|Geist|Elementar|Rufer|Irrwisch|Gespenst|Alchemist|Prophet|Inquisitor|Mönch/;
  G.isMagic = n => MAGIC_RE.test(n);
  // Boss-Mechaniken (deterministisch je Boss)
  // Der letzte Boss setzt immer Flächenschaden ein: Ihn abzuwehren entscheidet den Kampf
  G.bossMechs = (d, idx) => {
    const last = idx === d.bosses.length - 1, f = G.clamp((d.lv[1] - 15) / 30, 0, 1);
    return {
      enrage: d.raid ? 180 : 90,
      aoe: last ? (d.raid ? G.BOSS.raidLast : G.BOSS.dunLast + G.BOSS.dunUp * f) : idx % 2 === 1 ? (d.raid ? G.BOSS.raid : G.BOSS.dun) : 0,
      up: d.raid ? G.BOSS.raidUp : 0, phase: last, hp: last && !d.raid ? 1.15 + 0.35 * f : 1
    };
  };
  // Flächenschaden in Anteilen der eigenen Gesundheit
  // Auf 60 so stark, dass Abwehren zählt; Aufwerten hilft, ersetzt es aber nicht bei jeder Klasse
  G.BOSS = { raid: 0.36, raidLast: 0.44, dun: 0.3, dunLast: 0.26, dunUp: 0.2, zone: 0.24, zoneUp: 0.14, /* je nicht abgewehrter Welle in Raids */ raidUp: 0.1 };
  // Stärke heroischer Gegner: steigt je Stufe etwas schneller als die Beute
  G.heroMul = N => 1 + 0.12 * N + 0.004 * N * N;
  // Lange Kämpfe: Gegner halten mehr aus, damit Zeit zum Eingreifen bleibt. a, b: Verlängerung nach Stufe; dun, boss: Anteil für Dungeon-Gruppen und -Bosse.
  // d, dunD, heroD, bossD: Schaden als Hochzahl (positiv = schwächer, negativ = stärker), je für Gebiete, Dungeon-Gruppen, heroische Gruppen und Bosse
  // Dafür zählt jeder mehr (longW): Erfahrung, Gold, Beute und Ruf je Kampf. Quests verlangen entsprechend weniger Gegner
  G.LONG = { a: 1.3, b: 1.7, leg: 0.8, w: 0.45, d: -0.8, dun: 1, hi: 0.3, heroH: 0.8, boss: 0.6, dunD: -1.2, heroD: 0.7, bossD: 0.3 };
  // Anteil der Verlängerung für Dungeon-Bosse: heroische Gegner halten schon von sich aus mehr aus
  G.longBoss = N => G.LONG.boss * Math.max(0, 1 - (N || 0) / 5);
  // leg: Ausgleich für die legendären Kräfte, die es ab etwa Stufe 20 gibt
  G.longF = L => G.LONG.a + G.LONG.b * G.clamp((L - 3) / 27, 0, 1) + G.LONG.leg * G.clamp((L - 20) / 15, 0, 1);
  // Dungeon-Gruppen: ab Stufe 45 zusätzlich zäher, weil Helden dort am schnellsten stärker werden
  G.dunHi = L => 1 + G.LONG.hi * G.clamp((L - 45) / 10, 0, 1);
  G.longW = L => Math.pow(G.longF(L), G.LONG.w);
  // o.long: Anteil der Verlängerung (1 = gewöhnlicher Gegner, Elite weniger, Bosse gar nicht)
  G.makeMob = (n, L, o) => {
    o = o || {};
    if (o.long) { const f = Math.pow(G.longF(L), o.long); o = Object.assign({}, o, { hp: (o.hp || 1) * f, dmg: (o.dmg || 1) / Math.pow(f, o.ld === undefined ? G.LONG.d : o.ld) }); }
    const w = o.long === 1 ? G.longW(L) : o.lw ? Math.pow(G.longW(L), o.long) : 1, tf = o.long ? Math.pow(G.longF(L), o.long) : 1; // tf: so viel mehr wirft der Held zurück
    const ch = G.char();
    const pr = G.prMult(ch) * (o.hero || 1) * G.trialFoe(ch), prD = G.prMult(ch, 'dmg') * (o.hero || 1) * G.trialFoe(ch, 'dmg');
    const hp = Math.round(G.mobHp(L) * (o.hp || 1) * pr);
    return {
      n, L, hp, max: hp, dmg: G.mobDmg(L) * (o.dmg || 1) * prD, spd: o.boss ? 2.2 : 2, swing: 1.2, armor: L * 25 * (o.arm || 1),
      dots: {}, deb: {}, elite: !!o.elite, boss: !!o.boss, rare: !!o.rare, xpm: (o.xp || 1) * w, mm: (o.money || 1) * w, w, tf, bossIdx: o.bossIdx, questBoss: !!o.questBoss, tower: o.tower || 0,
      magic: G.isMagic(n), mech: o.mech || null, age: 0, aoeT: 15
    };
  };
  function spawn(ch) {
    if (ch.loc.type === 'tower') {
      const f = G.tower(ch).f, fl = G.towerFloor(f);
      C.mob = G.makeMob(fl.n, 60 + Math.min(3, Math.floor(f / 10)), { boss: 1, elite: 1, hp: fl.hp, dmg: fl.dmg, xp: 3, money: 4, arm: 1.2, mech: G.towerMech(f), tower: f });
      C.pack = [C.mob];
      return;
    }
    if (ch.loc.type === 'delve') return G.delveSpawn(ch);
    if (ch.loc.type !== 'zone') {
      if (!C.run) G.startRun(ch.loc.id, true);
      const r = C.run, step = r.steps[r.i], d = r.d, hero = G.heroMul(r.N);
      const V = G.SOLO, P = d.pw || { hp: 1, dmg: 1 };
      if (step.type === 'boss') {
        const mech = G.bossMechs(d, step.b);
        C.mob = G.makeMob(d.bosses[step.b], r.L + (d.raid ? 3 : 1), { boss: 1, elite: 1, hp: d.raid ? (V.rBossHp + step.b * V.rBossHpStep) * P.hp : V.dBossHp * (r.N ? Math.min(1.2, mech.hp) : mech.hp), dmg: d.raid ? (V.rBossDmg + step.b * V.rBossDmgStep) * P.dmg : V.dBossDmg * (mech.phase && !r.N ? 1.15 : 1), xp: d.raid ? 10 : 5, money: (d.raid ? 15 : 6) * (1 + 0.1 * r.N), long: d.raid ? 0 : G.longBoss(r.N), ld: G.LONG.bossD, bossIdx: step.b, arm: 1.2, hero, mech });
        if (d.raid) C.mob.resist = G.RAID_RESIST;
        // Aus Niederlagen lernen: derselbe Boss wird je Niederlage 5 % schwächer (höchstens 30 %, nicht heroisch)
        const kn = G.bossKnow(step.b);
        if (kn) { C.mob.max = C.mob.hp = Math.round(C.mob.hp * (1 - kn / 100)); C.mob.dmg *= 1 - kn / 100; mech.aoe *= 1 - kn / 100; }
        C.pack = [C.mob];
      } else {
        // Trash kommt in Gruppen aus 2–3 Gegnern (Werte gelten für die ganze Gruppe)
        const n = d.raid ? 3 : G.ri(2, 3), hp = (d.raid ? V.rTrashHp * P.hp : V.dTrashHp) / n, dmg = (d.raid ? V.rTrashDmg * P.dmg : V.dTrashDmg) / n;
        C.pack = [];
        for (let i = 0; i < n; i++) {
          const mob = G.makeMob(G.pick(d.trash), r.L, { elite: 1, hp: hp * (d.raid || r.N ? 1 : G.dunHi(r.L)), dmg, xp: 1.9 / n, money: 1.9 / n * (1 + 0.1 * r.N), long: r.N ? G.LONG.heroH : G.LONG.dun, ld: r.N ? G.LONG.heroD : G.LONG.dunD, lw: 1, hero });
          mob.swing = 1.2 + i * 0.6;
          C.pack.push(mob);
        }
        C.mob = C.pack[0];
      }
      return;
    }
    const z = G.ZONE_MAP[ch.loc.id];
    const L = G.clamp(ch.level + G.ri(-1, 1), z.lv[0], z.lv[1]);
    const qs = ch.q[z.id] || { i: 0, p: 0 };
    const quests = G.zoneQuests(z);
    const q = quests[qs.i], hz = z.hard ? G.HARD : { hp: 1, dmg: 1, xp: 1, money: 1 };
    if (C.encFoe) { C.mob = G.makeMob(C.encFoe.n, L + 1, { elite: 1, long: 0.5, hp: 2.4 * hz.hp, dmg: 1.15 * hz.dmg, xp: 4 * hz.xp, money: 5 * hz.money }); C.mob.enc = C.encFoe; C.encFoe = null; return; }
    if (C.sagaFoe) { C.mob = G.sagaFoeMob(ch, z); return; }
    if (!C.qx && G.nemReady(ch) && G.chance(G.NEM.p)) { C.mob = G.nemMob(ch, L, hz); return; }
    if (q && q.type === 'boss' && (C.callBoss || (!(qs.w > 0) && !G.bossWaits(qs) && G.chance(0.25)))) {
      const b = G.zoneBoss(z); C.callBoss = 0;
      C.mob = G.makeMob(z.boss, G.clamp(ch.level + 1, z.lv[0], z.lv[1]), { elite: 1, hp: b.hp * hz.hp, dmg: b.dmg * hz.dmg, xp: 3 * hz.xp, money: 4 * hz.money, questBoss: 1, mech: b.mech }); return;
    }
    if (qs.w > 0) qs.w--;
    if (z.rare && G.chance(G.RARE_CHANCE * G.longW(L) * (1 + mod('dropPct')) * (G.bountyWanted && G.bountyWanted(ch, 'rare', z.id) ? G.BOUNTY_RARE_X : 1))) {
      C.mob = G.makeMob(z.rare, L + 1, { elite: 1, long: 0.5, rare: 1, hp: 2.6 * hz.hp, dmg: 1.2 * hz.dmg, xp: 4 * hz.xp, money: 8 * hz.money });
      G.log(`⭐ Ein seltener Gegner taucht auf: <b>${z.rare}</b>!`, 'lvl', 'imp');
      G.notify && G.notify('Seltener Gegner', z.rare);
      return;
    }
    const sm = G.sagaMob(ch), name = sm && G.chance(0.4) ? sm : q && q.mob && G.chance(0.5) ? q.mob : G.pick(z.mobs);
    C.mob = G.makeMob(name, L, z.hard ? { elite: 1, long: 1, hp: hz.hp, dmg: hz.dmg, xp: hz.xp, money: hz.money } : { long: 1 });
  }
  // Gebietsboss: im Startgebiet harmlos, danach ein Prüfstein für Talente, Ausrüstung und Abwehr
  G.zoneBoss = z => {
    const f = G.clamp((z.lv[1] - 10) / 15, 0, 1);
    // Schwere Gebiete haben schon stärkere Gegner, dort reicht ein kleinerer Aufschlag
    if (z.hard) return { hp: 3.6, dmg: 1.15, mech: { enrage: 60, aoe: 0.22, phase: false } };
    return { hp: 3.4 + 3.6 * f, dmg: 1.3 + 0.5 * f, mech: z.lv[1] <= 10 ? null : { enrage: 60, aoe: G.BOSS.zone + G.BOSS.zoneUp * f, phase: false } };
  };
  // Nach drei Niederlagen kommt er nicht mehr von selbst, sondern nur noch auf Wunsch
  G.bossWaits = st => (st.l || 0) >= 3;
  // Boss der aktuellen Quest auf Wunsch sofort stellen
  G.callBoss = ch => { const q = G.curQuest(ch); if (q && q.type === 'boss' && C && !(C.mob && C.mob.questBoss)) C.callBoss = 1; };
  function spawnAll(ch) {
    spawn(ch);
    if (!C.pack.length || !C.pack.includes(C.mob)) C.pack = [C.mob];
  }

  // Dungeons & Raids werden allein bewältigt.
  // Vielfache der normalen Gegnerwerte (Trash: für die ganze Gruppe aus 2–3 Gegnern)
  G.RAID_RESIST = 0.12;
  G.bossKnow = b => { const r = C.run; return r && !r.N && r.know ? Math.min(30, 5 * (r.know[b] || 0)) : 0; };
  G.SOLO = {
    dTrashHp: 1.6, dTrashDmg: 1.15, dBossHp: 5, dBossDmg: 1.5,
    rTrashHp: 2.3, rTrashDmg: 0.85, rBossHp: 14, rBossHpStep: 1.26, rBossDmg: 0.55, rBossDmgStep: 0.022
  };
  // Reittier: Faktor für Laufzeiten
  G.MOUNTS = [
    { n: 'Zu Fuß', lvl: 1, price: 0, f: 1 },
    { n: 'Reittier', lvl: 40, price: 900000, f: 0.6 },
    { n: 'Episches Reittier', lvl: 60, price: 9000000, f: 0.4 }
  ];
  G.travelF = ch => G.MOUNTS[ch.mount || 0].f * (1 - (((G.S && G.S.mod.travelPct) || 0) / 100));

  // ---------- Dungeons ----------
  G.heroTier = (ch, id) => (ch.level >= G.MAX_LEVEL ? (ch.htier[id] || 0) : 0);
  G.startRun = (id, silent) => {
    const d = G.DUNGEON_MAP[id], ch = G.char();
    const steps = [];
    d.bosses.forEach((b, i) => { for (let k = 0; k < d.packs; k++) steps.push({ type: 'trash' }); steps.push({ type: 'boss', b: i }); });
    const L = G.runLevel(ch, d);
    C.run = { d, steps, i: 0, L, N: G.heroTier(ch, id), sum: { xp: 0, gold: 0, dur: 0, items: [], t0: Date.now() } };
    if (!silent) G.log(`🏰 Du betrittst ${d.n}${C.run.N ? ` (Heroisch +${C.run.N})` : ''}.`, 'sys');
  };

  // ---------- Tod ----------
  function die(ch) {
    // Meldungen zur Niederlage gehören zum verlorenen Kampf
    const lf = C.fight ? C.fight.id : 0, fin = C.fight ? C.fight.in : 0;
    fightClose('lost', C.mob ? Math.max(1, Math.round(C.mob.hp / C.mob.max * 100)) : 0);
    C.phase = 'dead'; C.t = 6; C.cast = null; C.lostF = lf;
    G.sesAdd('deaths', 1);
    const fee = Math.round(ch.level * ch.level * 2 + 5);
    G.acc.money = Math.max(0, G.acc.money - fee);
    G.log(`💀 Du sinkst zu Boden. Der Schmied verlangt ${G.money(fee)} für die Reparatur.`, 'hurt', 'imp');
    const bm = C.mob;
    G.nemLost(ch, bm);
    if (bm && (bm.boss || bm.questBoss || bm.nem)) {
      const left = `${G.esc(bm.n)} hatte noch ${Math.max(1, Math.round(bm.hp / bm.max * 100))} % Gesundheit.`;
      const tip = G.talentPoints(ch) > 0 ? 'Verteile zuerst deine freien Talentpunkte.' : bm.enraged ? 'Der Wutanfall kam zu früh: Mehr Schaden hilft, oder zünde deine starken Fähigkeiten selbst.' : bm.mech && bm.mech.aoe ? 'Tippe kurz vor dem Flächenschaden eine Schutzfähigkeit an. Bessere Ausrüstung hilft auch.' : 'Bessere Ausrüstung oder andere Talente helfen.';
      G.log(`${left} ${tip}`, 'sys', 'imp');
      // Rückblick: was schiefging, als Zeile im Kampffenster zum Antippen
      const x = bm.mech || {};
      C.review = { t: Date.now(), n: bm.n, left: Math.max(1, Math.round(bm.hp / bm.max * 100)), age: Math.round(bm.age || 0), enrage: x.enrage || 0, enraged: !!bm.enraged, aoe: !!x.aoe,
        waves: bm.aoeN || 0, ok: bm.aoeOk || 0, aoeIn: bm.aoeIn || 0, fin, tp: G.talentPoints(ch), run: !!C.run && !C.run.N };
      if (bm.saga) G.sagaLost(ch, bm);
      if (bm.questBoss) { const s = ch.q[ch.loc.id]; if (s) { s.l = (s.l || 0) + 1; s.w = 15 * s.l; } G.UI && !G.quiet && G.UI.toast(`Besiegt. ${tip}`); }
    }
    C.want = null; C.callBoss = 0; leg('lost');
    if (C.qx) G.questFail(ch, 'Du wurdest besiegt.');
    C.mob = null; C.pack = [];
    G.sfx && G.sfx('death');
    if (ch.loc.type === 'tower') G.towerFail(ch);
    if (ch.loc.type === 'delve') G.delveFail(ch);
    G.trialDeath(ch);
    if (C.run) {
      // Weiter hinter dem letzten besiegten Boss; nach drei Niederlagen in Folge von vorn, damit es wieder Beute gibt
      C.run.deaths = (C.run.deaths || 0) + 1;
      const st = C.run.steps[C.run.i];
      if (st.type === 'boss' && !C.run.N) {
        const k = C.run.know = C.run.know || {}; k[st.b] = (k[st.b] || 0) + 1;
        G.log(`📖 Du kennst jetzt seine Schwächen: ${G.esc(C.run.d.bosses[st.b])} ist beim nächsten Mal um ${G.bossKnow(st.b)} % schwächer.`, 'sys', 'imp');
      }
      let back = C.run.i; while (back > 0 && C.run.steps[back - 1].type !== 'boss') back--;
      if ((C.failStreak || 0) >= 2) back = 0;
      C.run.i = back;
      G.log(back ? `Du machst nach ${G.esc(C.run.d.bosses[C.run.steps[back - 1].b])} weiter.` : 'Du beginnst wieder beim ersten Gegner.', 'sys');
      // Heroisch: nach 3 Toden ohne Abschluss eine Stufe zurück
      C.failStreak = (C.failStreak || 0) + 1;
      const id = C.run.d.id;
      if (!C.run.N && C.failStreak >= 3) C.failStreak = 0;
      if (C.run.N > 0 && C.failStreak >= 3) {
        ch.htier[id] = C.run.N - 1; C.failStreak = 0;
        G.startRun(id, true);
        G.log(`🤖 Drei Niederlagen ohne Abschluss: weiter auf ${ch.htier[id] ? 'Heroisch +' + ch.htier[id] : 'Normal'}.`, 'sys');
      }
    }
    C.lostF = 0; C.deaths = (C.deaths || 0) + 1;
    G.stat('deaths', 1);
  }

  // ---------- Tick ----------
  G.tick = dt => {
    const ch = G.char(); if (!ch || !C) return;
    // Vorgemerkter Wechsel der Spezialisierung, sobald der Kampf vorbei ist
    if (C.specNext >= 0 && C.specNext !== null && C.phase !== 'fight') G.specSwitch(ch, C.specNext);
    const S = G.S;
    const haste = 1 + S.haste / 100;
    // Spielzeit und Werte je Stunde zählen echte Zeit, auch bei doppeltem Tempo
    C.ses.simT += dt / (G.speed || 1);
    G.stat('time', dt / (G.speed || 1)); if (ch.lifeT >= 0) ch.lifeT += dt / (G.speed || 1);
    G.advTick(ch, dt);
    // Abklingzeiten
    for (const id in C.cds) { C.cds[id] -= dt; if (C.cds[id] <= 0) delete C.cds[id]; }
    if (C.gcd > 0) C.gcd -= dt;
    if (C.potCd > 0) C.potCd -= dt;
    if (C.bandCd > 0) C.bandCd -= dt;
    // Buffs
    let changed = false;
    for (const id in C.buffs) {
      const b = C.buffs[id];
      b.t -= dt;
      if (b.hot) { b.tick -= dt; if (b.tick <= 0) { b.tick += 1; regain(b.hot); } }
      if (b.t <= 0 || (b.absorb !== undefined && b.absorb <= 0)) { if (Object.keys(b.mods).length) changed = true; delete C.buffs[id]; }
    }
    if (changed) G.recalc();
    // Ressourcen
    const rt = G.resType();
    if (rt === 'energy') C.res = Math.min(100, C.res + 10 * dt * (1 + (G.S.mod.regenPct || 0) / 200));
    // Alle 5 Sek.: Ist ein Gericht oder Fläschchen aufgebraucht, Werte neu berechnen und Bescheid sagen
    C.consT -= dt;
    if (C.consT <= 0) {
      C.consT = 5;
      for (const k of ['food', 'elix']) if (ch[k] && ch[k].until <= Date.now()) { const n = ch[k].n; ch[k] = null; G.recalc(); G.log(`🍽️ ${n} wirkt nicht mehr.`, 'sys', 'imp'); G.toast(`${n} wirkt nicht mehr.`); }
    }
    C.achT -= dt;
    if (C.achT <= 0) { C.achT = 5; G.checkAch && G.checkAch(); G.autoRules && G.autoRules(ch); G.bountyFill && G.bountyFill(ch); G.legacyCheck(); G.traderCheck(ch); G.fameCheck && G.fameCheck(ch); }
    // Begleiter neu beschwören
    const petOn = G.hasPet(ch);
    if (petOn && C.pet.dead > 0 && C.phase !== 'fight') { C.pet.dead -= dt; if (C.pet.dead <= 0) { C.pet.dead = 0; C.pet.hp = C.pet.max; G.log(`${G.petName(ch)} kehrt an deine Seite zurück.`, 'sys', 'min'); } }

    if (C.phase === 'dead') {
      C.t -= dt;
      if (C.t <= 0) { C.hp = S.hp; C.pet.hp = C.pet.max; C.pet.dead = 0; if (rt === 'mana') C.res = S.mana; C.phase = 'travel'; C.t = 2; G.log('Du bist wieder auf den Beinen.', 'sys', 'min'); }
      return;
    }
    G.questTick(ch, dt);
    if (C.phase !== 'fight' && G.delveHold(ch, dt)) return; // wartet auf die Wahl eines Segens
    if (C.phase === 'travel' || C.phase === 'rest') {
      if (rt === 'rage') C.res = Math.max(0, C.res - 3 * dt);
      C.combo = 0;
      const restM = 1 + (S.mod.restPct || 0) / 100;
      const thr = ch.loc.type === 'zone' ? 0.6 : 0.92;
      const petLow = petOn && !C.pet.dead && C.pet.hp < C.pet.max * 0.5;
      const needRest = C.hp < S.hp * thr || (rt === 'mana' && C.res < S.mana * (thr - 0.15)) || petLow;
      if (C.phase === 'travel' && needRest) { C.phase = 'rest'; }
      if (C.phase === 'rest') {
        C.hp = Math.min(S.hp, C.hp + S.hp * 0.1 * restM * dt);
        if (!C.pet.dead) C.pet.hp = Math.min(C.pet.max, C.pet.hp + C.pet.max * 0.1 * restM * dt);
        if (rt === 'mana') C.res = Math.min(S.mana, C.res + S.mana * 0.1 * restM * dt);
        if (C.hp >= S.hp * 0.97 && (rt !== 'mana' || C.res >= S.mana * 0.97) && (!petOn || C.pet.dead || C.pet.hp >= C.pet.max * 0.97)) { C.phase = 'travel'; C.t = 0.8 * G.travelF(ch); }
        return;
      }
      preBuffs(ch);
      C.t -= dt;
      if (C.t <= 0) {
        spawnAll(ch);
        C.phase = 'fight'; C.swing = 0.2; C.swingOH = 0.6; C.petSwing = 1;
        const os = mod('openShieldPct'); if (os > 0) C.buffs.oshield = { n: '🛡️ Kampfschild', t: 30, mods: {}, absorb: S.hp * os };
        const m = C.mob;
        // Talente: Betäubung und Combopunkte zu Kampfbeginn, übergesprungener Schaden über Zeit
        const sn = G.S.mod.openStun; if (sn > 0) for (const x of C.pack) x.deb.open = { n: 'Überrumpelt', t: sn, mods: { stun: 1 } };
        C.combo = Math.min(5, G.S.mod.comboStart || 0); C.noCrit = 0;
        if (C.carry) { if (C.carry.L >= ch.level - 10) Object.assign(m.dots, C.carry.dots); C.carry = null; }
        // Vor einem Boss mit Flächenschaden ist die Volksfähigkeit immer bereit
        if (m.mech && m.mech.aoe && G.racial(ch)) delete C.cds[G.racial(ch)];
        fightOpen(m); leg('foe');
      }
      return;
    }

    // --- Kampf ---
    const m = C.mob;
    if (!m) { C.phase = 'travel'; C.t = 1; return; }
    m.age += dt; C.clock = (C.clock || 0) + dt; if (S.leg) leg('tick', { dt });
    // Nur was dieser Held wirklich einsetzt, die Liste gilt für den ganzen Kampf
    if (C.showM !== m) { C.showM = m; C.showL = G.rotationOrder(ch).filter(id => SHOW.has(id)); }
    for (const id of C.showL) C.rdy[id] = C.cds[id] > 0 ? 0 : (C.rdy[id] || 0) + dt;
    if (C.want && (C.want.t -= dt) <= 0) C.want = null;
    if (!G.quiet) { C.ses.fightT = (C.ses.fightT || 0) + dt; G.fightAdd('dur', dt); }
    if (rt === 'mana') C.res = Math.min(S.mana, C.res + S.regen * dt);
    C.hp = Math.min(S.hp, C.hp + S.hpRegen * dt);
    if (S.mod.hpRegPct > 0) { C.regT = (C.regT || 0) + dt; if (C.regT >= 5) { C.regT = 0; if (C.hp > 0) regain(S.hp * mod('hpRegPct') * (1 + mod('healPct'))); } }
    // Boss-Mechaniken
    if (m.stag > 0) m.stag -= dt;
    if (m.mech) {
      if (!m.enraged && m.age >= m.mech.enrage) { m.enraged = 1; G.log(`😡 ${G.esc(m.n)} bekommt einen Wutanfall!`, 'hurt', 'imp'); }
      if (m.mech.phase && !m.phase2 && m.hp < m.max * 0.5) { m.phase2 = 1; G.log(`⚠️ ${G.esc(m.n)} wird wütender: zweite Phase!`, 'hurt', 'imp'); }
      if (m.mech.aoe) {
        m.aoeT -= dt;
        if (m.aoeT <= 0) {
          m.aoeT = 15;
          let v = Math.round(S.hp * m.mech.aoe * (1 + Math.min(1, (m.mech.up || 0) * (m.aoeHit || 0))) * Math.max(0, 1 + (S.mod.dmgTakenPct || 0) / 100) * (1 - Math.min(0.5, mod('bossDrPct'))));
          // Rechtzeitig selbst geschützt: kaum Schaden, und der Schutz ist vor der nächsten Welle wieder bereit
          const par = !!C.buffs.guard, full = v; G.stat('waves', 1); if (par) G.stat('wavesOk', 1);
          if (par) { v *= 1 - G.GUARD_DR; delete C.buffs.guard; if (C.cds[C.guardAb] > 8) C.cds[C.guardAb] = 8; guardEnd(); G.sesAdd('parry', 1); G.stat('parry', 1); m.stag = G.STAG_SEC; m.stagN = (m.stagN || 0) + 1; m.stagUsed = 0; }
          v = Math.round(absorb(v));
          // Für den Rückblick nach einer Niederlage
          m.aoeN = (m.aoeN || 0) + 1; if (par) m.aoeOk = (m.aoeOk || 0) + 1; else m.aoeHit = (m.aoeHit || 0) + 1; m.aoeIn = (m.aoeIn || 0) + v;
          C.hp -= v; G.fightAdd('in', v);
          if (petOn && !C.pet.dead) C.pet.hp -= Math.round(C.pet.max * m.mech.aoe * (par ? 1 - G.GUARD_DR : 1));
          if (par) G.log(`🛡️ Flächenschaden abgewehrt (statt ${G.fmt(full)})`, 'heal', 'mob', { v: -v });
          else G.log('💥 Flächenschaden', v > 0 ? 'hurt' : 'miss', 'mob', { v: v > 0 ? v : 'absorbiert' });
          if (par) { G.float('Abgewehrt', 'heal', true); G.sfx('guard'); leg('parry'); }
          if (v > 0) G.float('-' + v, 'hurt'); else if (!par) G.float('Absorbiert', 'pmiss');
        }
      }
    }
    // DoTs & Debuffs auf allen Gegnern
    for (const x of C.pack) {
      for (const id in x.dots) {
        const d = x.dots[id];
        d.t -= dt; d.tick -= dt;
        if (d.tick <= 0) {
          d.tick += 1;
          const v = Math.max(1, Math.round(d.per * (Math.random() < mod('dotCritCh') ? 2 : 1)));
          x.hp -= v; trackSide(d.n, v);
          if (x === m) G.float(v, 'auto');
          if (d.ls) C.hp = Math.min(S.hp, C.hp + v * d.ls);
        }
        if (d.t <= 0) delete x.dots[id];
      }
      for (const id in x.deb) { x.deb[id].t -= dt; if (x.deb[id].t <= 0) delete x.deb[id]; }
    }
    if (reap(ch)) return;

    // Zauber wirken
    if (C.cast) {
      C.cast.t -= dt;
      if (C.cast.t <= 0) { const { a, hand, free, stag } = C.cast; C.cast = null; freeNow = !!free; exec(a, hand, stag); }
    } else {
      // Automatischer Angriff
      const rw = G.CLASSES[ch.cls].ranged ? G.rangedWeapon(ch) : null;
      const mw = rw || G.mainWeapon(ch, S);
      C.swing -= dt * haste;
      if (C.swing <= 0) {
        C.swing += mw.spd;
        const dmg = weaponAttack(mw, 1, 0, !!rw, null, rw ? 'Schuss' : 'Angriff', false, 'auto');
        if (dmg > 0 && !rw) {
          if (rt === 'rage') C.res = Math.min(100, C.res + G.clamp(dmg / (0.8 * S.L + 4) * 1.5, 3, 20));
          for (const id in C.buffs) if (C.buffs[id].onHit) { c.ab = id; c.L = ch.level; C.buffs[id].onHit(c); }
        }
      }
      const ow = G.offWeapon(ch);
      if (ow && !rw && !S.form) {
        C.swingOH -= dt * haste;
        if (C.swingOH <= 0) {
          C.swingOH += ow.spd;
          const dmg = weaponAttack(ow, 1, 0, false, null, 'Nebenhand', true, 'auto');
          if (dmg > 0 && rt === 'rage') C.res = Math.min(100, C.res + G.clamp(dmg / (0.8 * S.L + 4), 2, 10));
        }
      }
    }
    // Begleiter
    const pi = G.petInfo(ch);
    if (petOn && !C.pet.dead) {
      C.petSwing -= dt;
      if (C.petSwing <= 0) {
        C.petSwing += (pi ? pi.spd : 2) / (1 + mod('petHastePct'));
        let dmg = (3 + ch.level * 1.6) * ((pi ? pi.spd : 2) / 2) * (pi ? pi.dmg : 1) * G.rnd(0.85, 1.15) * (1 + mod('petPct')) * dmgMult(pi && pi.school ? pi.school : 'phys', null) * G.petBonus(ch).dmg;
        const crit = Math.random() < (pi ? pi.crit : 0) + G.petBonus(ch).crit; if (crit) dmg *= 2;
        deal(Math.round(dmg), G.petName(ch), crit, 'phys', 'auto');
        const tw = mod('petTwin'); if (tw > 0 && C.mob) deal(Math.round(dmg * tw), 'Zweiter Begleiter', crit, 'phys', 'auto');
        if (G.petSk(ch, 'leech') && C.hp > 0) C.hp = Math.min(S.hp, C.hp + Math.round(dmg) * 0.1);
      }
      if (G.petSk(ch, 'strike') && C.mob) {
        C.petStrike = (C.petStrike === undefined ? 3 : C.petStrike) - dt;
        if (C.petStrike <= 0) {
          C.petStrike = 6;
          const d2 = Math.round((3 + ch.level * 1.6) * 2 * (pi ? pi.dmg : 1) * (1 + mod('petPct')) * dmgMult(pi && pi.school ? pi.school : 'phys', null) * G.petBonus(ch).dmg);
          deal(d2, 'Wilder Angriff', false, 'phys');
          if (G.petSk(ch, 'leech') && C.hp > 0) C.hp = Math.min(S.hp, C.hp + d2 * 0.1);
        }
      }
    }
    // Begleiter-Schutzschild
    if (petOn && !C.pet.dead && G.petSk(ch, 'shield') && C.mob && C.hp > 0 && C.hp < S.hp * 0.4 && !(C.petShCd > 0)) {
      C.petShCd = 45;
      C.buffs.petsh = { n: '🛡️ Begleiterschild', t: 10, mods: {}, absorb: S.hp * 0.15 };
      G.log(`🛡️ ${G.petName(ch)} schützt dich mit einem Schild.`, 'heal');
    }
    if (C.petShCd > 0) C.petShCd -= dt;
    if (reap(ch)) return;
    tryAbilities(ch);
    if (reap(ch)) return;

    // Gegner greifen an
    for (const x of C.pack) {
      let stun = x.hp <= 0; if (!stun) for (const id in x.deb) if (x.deb[id].mods.stun) { stun = true; break; }
      if (stun) continue;
      x.swing -= dt;
      if (x.swing <= 0) { x.swing += x.spd; mobAttack(ch, x); }
    }
    // Erste Hilfe: alle Klassen, außerhalb der Fähigkeitenleiste – heilt 30 % über 6 Sek., alle 60 Sek.
    if (C.hp > 0 && !(C.bandCd > 0) && C.hp < S.hp * 0.35 && C.mob) {
      C.bandCd = 60;
      C.buffs.bandage = { n: '🩹 Verband', t: 6, mods: {}, hot: S.hp * 0.3 / 6 * (1 + mod('healPct')), tick: 1 };
      G.log('🩹 Erste Hilfe: Du legst einen Verband an.', 'heal');
    }
    if (C.hp <= 0 && !cheat()) die(ch);
  };
  // Starker Schutz (Gottesschild, Schildwall, Eisblock) ist nach der Abwehr bald wieder bereit und klingt deshalb gleich ab.
  // Sonst wäre der Held in jedem Bosskampf die halbe Zeit unverwundbar
  function guardEnd() { const b = C.buffs[C.guardAb]; if (b && b.mods.dmgTakenPct <= -60) b.t = Math.min(b.t, 2); }
  // Talente: statt zu sterben, einmal alle 3 Min. mit etwas Leben stehen bleiben
  function cheat() {
    if (G.S.leg) { const x = {}; leg('lethal', x); if (x.saved) { C.hp = Math.round(G.S.hp * x.saved); G.log('🐻 Du weigerst dich zu fallen.', 'heal', 'imp'); G.float('Unbeugsam!', 'heal', true); return true; } }
    const v = mod('cheatPct'); if (!(v > 0) || C.cds.cheat > 0) return false;
    C.cds.cheat = 180; C.hp = Math.round(G.S.hp * v);
    G.log('🕯️ Du entgehst knapp einer Niederlage.', 'heal', 'imp'); G.sesAdd('cheat', 1);
    return true;
  }

  function absorb(dmg) {
    const full = dmg;
    for (const id in C.buffs) {
      const b = C.buffs[id];
      if (b.absorb > 0 && dmg > 0) { const a = Math.min(b.absorb, dmg); b.absorb -= a; dmg -= a; }
    }
    if (full > dmg && G.S.leg) leg('absorb', { v: full - dmg });
    return dmg;
  }

  function mobAttack(ch, m) {
    const S = G.S;
    const petOn = G.hasPet(ch) && !C.pet.dead && C.pet.hp > 0;
    const pi = G.petInfo(ch);
    const onPet = petOn && Math.random() < Math.min(0.85, 0.5 * (pi ? pi.aggro : 1) * G.petBonus(ch).aggro * (G.petSk(ch, 'taunt') ? 1.5 : 1));
    if (C.qx && G.escortHit(ch, m)) return;
    const r = Math.random() * 100;
    const miss = Math.max(0, 5 + (S.L - m.L));
    const at = x => G.log(`${G.esc(m.n)} greift ${onPet ? G.petName(ch) : 'dich'} an`, 'miss', 'mob', { v: x, foe: m.n });
    if (r < miss) { at('verfehlt'); return; }
    if (!m.magic && !onPet && r < miss + S.dodge) { at('ausgewichen'); G.float('Ausgewichen', 'pmiss'); const dh = mod('dodgeHealPct'); if (dh > 0 && C.hp > 0) C.hp = Math.min(S.hp, C.hp + S.hp * dh); const dd = S.mod.dodgeDmgPct; if (dd > 0) { if (C.buffs.t_dodge) C.buffs.t_dodge.t = 6; else { C.buffs.t_dodge = { n: '💨 Aus dem Schatten', t: 6, mods: { dmgPct: dd } }; G.recalc(); } } return; }
    let dmg = m.dmg * G.rnd(0.85, 1.15);
    const crit = Math.random() < 0.05; if (crit) dmg *= 1.5;
    if (m.magic) dmg *= 0.85;
    else dmg *= 1 - Math.min(0.75, S.armor / (S.armor + 400 + 85 * m.L));
    let deb = 0; for (const id in m.deb) deb += m.deb[id].mods.mobDmgPct || 0;
    dmg *= Math.max(0, 1 + deb / 100);
    if (m.enraged) dmg *= C.buffs.guard ? 1 : 2.5;
    if (m.phase2) dmg *= 1.3;
    if (onPet) {
      dmg = Math.round(dmg);
      C.pet.hp -= dmg;
      G.log(`${G.esc(m.n)} trifft ${G.petName(ch)}`, 'pet', 'mob', { v: dmg, foe: m.n });
      if (C.pet.hp <= 0) { C.pet.hp = 0; C.pet.dead = G.petSk(ch, 'tough') ? 5 : 10; G.log(`💀 ${G.petName(ch)} wurde besiegt.`, 'hurt', 'imp'); }
      return;
    }
    dmg *= Math.max(0, 1 + (S.mod.dmgTakenPct || 0) / 100);
    if (C.hp < S.hp * 0.35) dmg *= 1 - Math.min(0.6, mod('lowHpDrPct'));
    if (m.magic) dmg *= 1 - Math.min(0.5, mod('magicDrPct'));
    if (m.boss || m.elite) dmg *= 1 - Math.min(0.5, mod('bossDrPct'));
    // Vergeltung: Teil des Nahkampfschadens zurückwerfen
    const th = mod('thornsPct') * (m.tf || 1);
    if (th > 0 && !m.magic && m.hp > 0) { const r = Math.max(1, Math.round(dmg * th)); m.hp -= r; trackSide('Vergeltung', r); }
    // Begleiter und Mana fangen einen Teil ab (dem Begleiter schadet davon nur ein Teil, sonst fällt er ständig aus)
    const ps = mod('petShare'), ms = mod('manaShieldPct');
    if (ps > 0 && petOn) { C.pet.hp -= Math.round(dmg * ps * 0.4); dmg *= 1 - ps; if (C.pet.hp <= 0) { C.pet.hp = 0; C.pet.dead = 10; G.log(`💀 ${G.petName(ch)} wurde besiegt.`, 'hurt', 'imp'); } }
    if (ms > 0 && G.resType() === 'mana') { const v = Math.min(C.res, dmg * ms); C.res -= v; dmg -= v; }
    const raw = Math.round(dmg);
    dmg = Math.round(absorb(raw));
    C.hp -= dmg; G.fightAdd('in', dmg);
    const sw = mod('secondWind');
    if (sw > 0 && C.hp > 0 && C.hp < S.hp * 0.3 && !(C.cds.wind > 0)) { C.cds.wind = 60; healSelf(S.hp * sw, 'Zweiter Atem'); }
    if (dmg <= 0) { at('absorbiert'); G.float('Absorbiert', 'pmiss'); }
    else { G.log(`${G.esc(m.n)} trifft dich${dmg < raw ? ` (${G.fmt(raw - dmg)} absorbiert)` : ''}`, 'hurt', 'mob', { v: dmg, crit: crit ? 1 : 0, foe: m.n }); G.float('-' + dmg, 'hurt', crit); }
    const gu = mod('guardCh'); if (gu > 0 && Math.random() < gu) C.buffs.t_guard = { n: '🔰 Schutzschild', t: 12, mods: {}, absorb: S.hp * 0.08 };
    if (G.resType() === 'rage') C.res = Math.min(100, C.res + Math.min(10, 3 + dmg / S.hp * 40));
    const cc = mod('counterCh'); if (cc > 0 && C.mob && C.hp > 0 && Math.random() < cc) weaponAttack(G.mainWeapon(ch, S), 1, 0, false, null, 'Gegenschlag', false, 'auto');
    for (const id in C.buffs) if (C.buffs[id].onTaken && C.mob) { c.ab = id; c.L = ch.level; C.buffs[id].onTaken(c); }
  }

  // Entfernt besiegte Gegner. true = mindestens einer ist gestorben (Tick endet)
  function reap(ch) {
    if (!C.pack.length && C.mob) C.pack = [C.mob];
    let any = false; for (const x of C.pack) if (x.hp <= 0) { any = true; break; }
    if (!any) return false;
    const dead = C.pack.filter(x => x.hp <= 0);
    C.pack = C.pack.filter(x => x.hp > 0);
    const loc = ch.loc.id;
    for (const m of dead) {
      if (C.fight && C.fight.more > 0) G.log(`${G.esc(m.n)} besiegt`, 'kill', 'min', { foe: m.n });
      // Talente: Heilung und Ressource nach jedem Sieg
      const sp = mod('dotSpread'), dn = Object.keys(m.dots);
      if (sp > 0 && dn.length && Math.random() < sp) {
        // Auf den nächsten lebenden Gegner, sonst in den nächsten Kampf mitnehmen (mit voller Restdauer, mindestens 6 Sek.)
        const dots = {}; for (const id of dn) dots[id] = Object.assign({}, m.dots[id], { t: Math.max(6, m.dots[id].t) });
        if (C.pack.length) { const x = C.pack[0]; for (const id in dots) if (!x.dots[id]) x.dots[id] = dots[id]; } else C.carry = { L: m.L, dots };
      }
      const kh = mod('killHealPct'); if (kh > 0 && C.hp > 0) C.hp = Math.min(G.S.hp, C.hp + G.S.hp * kh);
      talHaste('t_kill', '⚡ Siegesschwung', 8, 'killHastePct');
      const kr = mod('killResPct'); if (kr > 0) C.res = Math.min(G.maxRes(), C.res + G.maxRes() * kr);
      leg('kill', { m });
      G.onKill(ch, m);
      C.ses.kills++;
      if (ch.loc.id !== loc || C.phase !== 'fight') { fightClose(C.pack.length ? 'left' : 'won'); return true; } // weitergereist
    }
    if (C.pack.length) {
      if (!C.mob || C.mob.hp <= 0) { C.mob = C.pack[0]; C.combo = 0; leg('foe'); }
      return true;
    }
    endFight(ch);
    return true;
  }
  function endFight(ch) {
    fightClose('won');
    C.mob = null; C.cast = null; C.combo = 0;
    C.phase = 'travel'; C.t = (C.qx && C.qx.kind === 'defend' ? 0.4 : ch.loc.type === 'zone' ? 1.2 : 0.8) * G.travelF(ch);
    if (ch.loc.type === 'delve') G.delveNext(ch); else G.encRoll(ch);
    if (C.run) {
      C.run.i++;
      if (C.run.i >= C.run.steps.length) {
        const r = C.run;
        const bonus = Math.round(G.mobGold(r.L) * (r.d.raid ? 60 : 15) * (1 + 0.1 * r.N));
        G.acc.money += bonus; G.stat('gold', bonus);
        G.log(`🏆 ${r.d.n}${r.N ? ` (Heroisch +${r.N})` : ''} bezwungen! Bonus: ${G.money(bonus)}`, 'lvl');
        if (r.sum) C.lastRun = Object.assign({}, r.sum, { t: Date.now(), n: r.d.n, N: r.N, raid: !!r.d.raid, bonus, deaths: r.deaths || 0, real: (Date.now() - r.sum.t0) / 1000 });
        ch.clears = ch.clears || {}; ch.clears[r.d.id] = (ch.clears[r.d.id] || 0) + 1;
        G.firstClear(ch, r);
        G.dungeonChest(ch, r);
        C.failStreak = 0; ch.lifeN = Math.max(ch.lifeN || 0, r.N || 0);
        if (ch.level >= G.MAX_LEVEL && r.N >= (ch.hmax[r.d.id] || 0)) {
          ch.hmax[r.d.id] = r.N + 1;
          G.log(`☠️ Heroisch +${r.N + 1} steht dir offen!`, 'lvl');
        }
        // Regel: Heroisch automatisch steigern, wenn der Durchlauf ohne Niederlage war (auch unterhalb des eigenen Rekords)
        if (ch.level >= G.MAX_LEVEL && ch.auto && ch.auto.heroUp && !r.deaths && G.heroTier(ch, r.d.id) === r.N) { ch.htier[r.d.id] = r.N + 1; G.log(`🤖 Regel: weiter auf Heroisch +${r.N + 1}.`, 'sys'); }
        G.startRun(r.d.id, true);
        C.t = 3;
      }
    }
  }

  // Vorräte benutzt nur der Spieler. Alle Funktionen geben bei Erfolg null zurück, sonst den Grund
  G.FOOD_SEC = 1800; G.FOOD_LATE = 600;
  const left = b => Math.max(0, b ? (b.until - Date.now()) / 1000 : 0);
  G.foodOn = ch => left(ch.food) > 0;
  G.flaskOn = ch => left(ch.elix) > 0;
  const noUse = ch => (G.trialOn(ch, 'dry') ? 'Die Prüfung „Leere Flaschen“ verbietet Vorräte.' : C && C.phase === 'dead' ? 'Dein Held muss erst wieder aufstehen.' : null);
  // Gericht essen: ein anderes ersetzt das laufende, dasselbe verlängert in den letzten 10 Min.
  G.eat = (ch, id) => {
    const no = noUse(ch), s = G.STOCK_MAP[id]; if (no) return no;
    const rest = left(ch.food), same = rest > 0 && ch.food.k === id;
    if (same && rest > G.FOOD_LATE) return `Der ${s.n} reicht noch ${G.dur(rest)}`;
    if (!(G.mat(id) > 0)) return `Kein ${s.n} mehr im Beutel.`;
    G.acc.mats[id]--; ch.dish = id;
    ch.food = Object.assign({ k: id, n: s.n, i: s.i, until: Date.now() + (G.FOOD_SEC + (same ? rest : 0)) * 1000 }, G.dishFx(ch, id));
    G.log(`${s.i} Du isst: ${s.n}.`, 'sys', 'min'); G.recalc(); G.dirty(); return null;
  };
  G.drinkFlask = ch => {
    const no = noUse(ch); if (no) return no;
    if (ch.level < 55) return 'Erst ab Stufe 55.';
    if (G.flaskOn(ch)) return `Das Fläschchen wirkt noch ${G.dur(left(ch.elix))}`;
    if (!(G.mat('flask') > 0)) return 'Kein Fläschchen mehr im Beutel.';
    G.acc.mats.flask--;
    ch.elix = { n: G.MATS.flask.n, until: Date.now() + 120 * 60 * 1000, st: Object.assign({}, G.FLASK_ST) };
    G.log(`⚗️ Du trinkst ${ch.elix.n}.`, 'sys', 'min'); G.recalc(); G.dirty(); return null;
  };
  // Zauberer oder Kämpfer: welche Werte für den Helden zählen
  G.oilUser = ch => { const w = G.weights(ch); return (w.sp || 0) > (w.ap || 0) + (w.rap || 0); };
  // Tränke: nur im Kampf und nur von Hand. Beide teilen sich die Abklingzeit, also heilen oder zuschlagen
  G.POT_CD = 60; G.POT_LOW = 0.35;
  G.POT = { heal: 35, dmg: 20, sec: 15 };
  G.potion = (ch, id) => {
    const no = noUse(ch), s = G.STOCK_MAP[id]; if (no) return no;
    if (!(G.mat(id) > 0)) return `Kein ${s.n} mehr im Beutel.`;
    if (G.paused) return PAUSED;
    if (C.phase !== 'fight') return 'Tränke helfen nur im Kampf.';
    if (C.potCd > 0) return `Der nächste Trank ist in ${Math.ceil(C.potCd)} Sek. bereit.`;
    if (id === 'pkraft') {
      C.buffs.pkraft = { n: '💪 Krafttrank', t: G.POT.sec, mods: { dmgPct: G.POT.dmg } }; G.recalc();
      G.log(`💪 Krafttrank: ${G.POT.sec} Sek. lang +${G.POT.dmg} % Schaden`, 'sys');
    } else {
      const mana = G.resType() === 'mana';
      if (C.hp >= G.S.hp && !(mana && C.res < G.S.mana)) return 'Dein Held ist noch bei vollen Kräften.';
      const hp = Math.min(G.S.hp - C.hp, G.S.hp * G.POT.heal / 100), mp = mana ? Math.min(G.S.mana - C.res, G.S.mana * G.POT.heal / 100) : 0;
      C.hp += hp; C.res += mp; if (hp > 0) C.floats.push({ v: Math.round(hp), kind: 'heal' });
      G.log(`🧪 Heiltrank: +${G.fmt(hp)} Gesundheit${mp > 0 ? `, +${G.fmt(mp)} Mana` : ''}`, 'heal');
    }
    G.acc.mats[id]--; C.potCd = G.POT_CD; G.dirty(); return null;
  };
})(window.G);
