// Werteberechnung: Basis + Volk + Klasse + Ausrüstung + Talente + Prestige + Buffs
(function (G) {
  // Katzengestalt: zusätzliche Rüstung und Stärke der Pranken (Vielfaches)
  G.CAT_ARMOR = 1.8; G.CAT_CLAW = 2;
  G.PRIMS = ['str', 'agi', 'sta', 'int', 'spi'];

  G.treePoints = ch => {
    const r = [0, 0, 0];
    for (const id in ch.tal) { const t = G.TAL[id]; if (t) r[t.tree] += ch.tal[id]; }
    return r;
  };
  G.spec = ch => {
    const pts = G.treePoints(ch); let best = -1, bv = 0;
    pts.forEach((p, i) => { if (p > bv) { bv = p; best = i; } });
    return best;
  };
  G.grants = ch => {
    const s = {};
    for (const id in ch.tal) { const t = G.TAL[id]; if (t && t.fx.grant && ch.tal[id] > 0) s[t.fx.grant] = 1; }
    return s;
  };
  G.getForm = ch => (ch.cls === 'druid' && ch.level >= 20 && G.spec(ch) === 1 ? (ch.feralForm === 'bear' ? 'bear' : 'cat') : null);
  G.baseMana = ch => (G.CLASSES[ch.cls].mana ? 20 + ch.level * 18 : 0);

  // Aktive Vorräte (Proviant, Fläschchen) als Werte
  G.consumableStats = ch => {
    const st = {}, now = Date.now();
    for (const b of [ch.elix, ch.food]) if (b && b.until > now) for (const k in b.st) st[k] = (st[k] || 0) + b.st[k];
    return st;
  };

  // Zauberklassen: Zaubermacht je Punkt Intelligenz über 20
  G.INT_SP = 0.25;
  G.calcStats = function (ch, buffs) {
    const cls = G.CLASSES[ch.cls], race = G.RACES[ch.race], L = ch.level;
    const flat = { str: 0, agi: 0, sta: 0, int: 0, spi: 0, ap: 0, rap: 0, sp: 0, crit: 0, hit: 0, haste: 0, armor: 0, hp: 0 };
    const mod = {};
    const add = (fx, m) => {
      for (const k in fx) {
        if (k === 'grant') continue;
        if (k in flat) flat[k] += fx[k] * m; else mod[k] = (mod[k] || 0) + fx[k] * m;
      }
    };
    add(race.fx || {}, 1);
    const fe = 1 + (mod.enchPct || 0) / 100, fg = 1 + (mod.gemPct || 0) / 100;
    for (const id in ch.tal) { const t = G.TAL[id]; if (t) add(t.fx, ch.tal[id]); }
    for (const id in G.acc.ptree) { const p = G.PTREE_MAP[id]; if (p) add(p.fx, G.acc.ptree[id]); }
    if (ch.para && G.PARA) for (const k in ch.para.pts) { const p = G.PARA[k]; if (p) add(p.fx, ch.para.pts[k]); }
    // Waffenkunde (früher Waffenfertigkeit zum Hochzählen) gehört jetzt zum Grundwert jedes Helden
    add({ hitAdd: 2, dmgPct: 4 }, 1);
    if (G.advFx) add(G.advFx(ch), 1);
    for (const s of G.SLOTS) {
      const it = ch.eq[s]; if (!it) continue;
      for (const k in it.st) flat[k] = (flat[k] || 0) + it.st[k];
      if (it.armor) flat.armor += it.armor;
      const rd = (k, v) => (G.PCT_ST[k] ? Math.round(v * 10) / 10 : Math.round(v));
      if (it.ench) for (const k in it.ench.st) flat[k] = (flat[k] || 0) + rd(k, it.ench.st[k] * fe);
      if (it.kit) for (const k in it.kit.st) flat[k] = (flat[k] || 0) + it.kit.st[k];
      if (it.sock) it.sock.forEach(g => { if (g) for (const k in g.st) flat[k] = (flat[k] || 0) + rd(k, g.st[k] * fg); });
      if (it.fx) add(it.fx, 1);
    }
    // Meta-Edelstein
    const meta = G.metaState ? G.metaState(ch) : null;
    if (meta && meta.active) add(G.META[meta.id].fx, 1);
    // Set-Boni
    const sets = G.setCounts ? G.setCounts(ch) : {};
    for (const sid in sets) { const st = G.SET_MAP[sid]; if (!st || (G.setOn && !G.setOn(ch, st))) continue; st.bonus.forEach(b => { if (sets[sid] >= b.n) add(b.fx, 1); }); }
    // Ruf- und Erfolgsboni (accountweit)
    if (G.repFx) add(G.repFx(), 1);
    // Ruhm-Stufe und getragene Relikte
    if (G.fameFx) add(G.fameFx(), 1);
    if (G.relicAllFx) add(G.relicAllFx(ch), 1);
    const cons = G.consumableStats(ch, mod);
    for (const k in cons) flat[k] = (flat[k] || 0) + cons[k];
    if (ch.food && ch.food.fx && ch.food.until > Date.now()) add(ch.food.fx, 1);
    if (buffs) for (const id in buffs) if (buffs[id].mods) add(buffs[id].mods, 1);
    // Legendäre Kräfte (höchstens zwei); feste Werte sofort, alles andere im Kampf
    let leg = G.legOf ? G.legOf(ch) : null; if (leg && !leg.length) leg = null;
    if (leg) for (const p of leg) if (p.fx) add(p.fx, 1);

    // Talente, die an der Bewaffnung hängen
    const mainW = ch.eq.main, offW = ch.eq.off;
    if (mod.twoHPct && mainW && mainW.slot === '2h') mod.physPct = (mod.physPct || 0) + mod.twoHPct;
    if (mod.dualPct && G.offWeapon(ch)) mod.physPct = (mod.physPct || 0) + mod.dualPct;
    if (mod.shieldHPct && offW && offW.t === 'shield') mod.dmgPct = (mod.dmgPct || 0) + mod.shieldHPct;
    const allP = mod.allPct || 0;
    const prim = {};
    for (const k of G.PRIMS) {
      const base = race.base[k] + cls.add[k] + cls.grow[k] * (L - 1);
      prim[k] = Math.round((base + flat[k]) * (1 + ((mod[k + 'Pct'] || 0) + allP) / 100));
    }
    const form = G.getForm(ch);
    let ap;
    if (form === 'cat' || form === 'bear') ap = prim.str * 2 + prim.agi + L * 2;
    else if (cls.apf === 'str') ap = prim.str * 2 + L * 2;
    else if (cls.apf === 'agi') ap = prim.str + prim.agi + L * 2;
    else ap = prim.str;
    const apM = 1 + (mod.apPct || 0) / 100;
    const armor = Math.round((flat.armor + prim.agi * 2) * (1 + (mod.armorPct || 0) / 100 + (form === 'bear' ? 1.8 : form === 'cat' ? G.CAT_ARMOR : 0)));
    ap = Math.round((ap + flat.ap + armor * (mod.armorAp || 0) / 100) * apM);
    const rap = Math.round((prim.agi * 2 + L * 2 + flat.ap + flat.rap) * apM);
    const sta = prim.sta, int = prim.int;
    const hp = Math.round((20 + L * cls.hp + Math.min(sta, 20) + Math.max(0, sta - 20) * 10 + flat.hp) * (1 + (mod.hpPct || 0) / 100 + (form === 'bear' ? 0.25 : 0)));
    const mana = cls.mana ? Math.round((G.baseMana(ch) + Math.min(int, 20) + Math.max(0, int - 20) * 15) * (1 + (mod.manaPct || 0) / 100)) : 0;
    const crit = 5 + prim.agi / 20 + flat.crit + (mod.critAdd || 0);
    const scrit = 1 + int / 60 + flat.crit + (mod.critAdd || 0) + (mod.spellCritAdd || 0);
    const dodge = 3 + prim.agi / 20 + (mod.dodgeAdd || 0) + (ch.cls === 'rogue' ? 6 : 0);
    const regen = (2 + prim.spi / 6) * (1 + (mod.regenPct || 0) / 100);
    const hpRegen = (prim.spi / 15) * (1 + (mod.regenPct || 0) / 100);
    return {
      L, prim, ap, rap, hp, mana, crit, scrit, dodge, armor, sp: Math.round(flat.sp + prim.spi * (mod.spiSp || 0) / 100 + hp * (mod.hpSp || 0) / 100 + (cls.caster && !form ? Math.max(0, int - 20) * G.INT_SP : 0)), hit: flat.hit + (mod.hitAdd || 0),
      haste: flat.haste + (mod.hastePct || 0), hasteGear: flat.haste, regen, hpRegen, mod, form, leg
    };
  };

  // Waffen
  G.FIST = { min: 1, max: 2, spd: 2.0, n: 'Faust' };
  G.mainWeapon = (ch, S) => {
    if (S && (S.form === 'cat' || S.form === 'bear')) { const k = S.form === 'cat' ? G.CAT_CLAW : 1; return { min: (1 + ch.level * 0.85) * k, max: (2 + ch.level * 1.25) * k, spd: 1.0, n: 'Pranke' }; }
    const w = ch.eq.main;
    return w && w.min ? w : G.FIST;
  };
  G.offWeapon = ch => {
    const w = ch.eq.off; const cls = G.CLASSES[ch.cls];
    return cls.dw && w && w.min && w.k === 'weapon' ? w : null;
  };
  G.rangedWeapon = ch => {
    const w = ch.eq.ranged;
    return w && w.min && (w.t === 'bow' || w.t === 'gun') ? w : null;
  };

  // Zauberschule je Baum und fester Anteil der Fähigkeiten, der nicht mit der Ausrüstung wächst
  G.SCHOOL = { priest: ['holy', 'holy', 'shadow'], shaman: ['nature', 'nature', 'nature'], mage: ['arcane', 'fire', 'frost'], warlock: ['shadow', 'shadow', 'fire'], druid: ['nature', 'nature', 'nature'], paladin: ['holy', 'holy', 'holy'] };
  G.FLAT_P = 0.3;
  // Im Kampf nachgemessen (_sim/wert.js): Paladine schaden viel mit Zaubern, die nicht mit der Waffe wachsen; Zaubermacht wirkt je Baum verschieden stark
  G.FLAT = { paladin: [1.6, 3.5, 0.6] };
  G.SP_K = { warlock: [1.6, 0.8, 1.1], druid: [1, 1, 0.5], shaman: [1.1, 1, 0.75] };
  // Geschätzter Schaden pro Sekunde (für Anzeige und Vergleiche)
  G.estDps = (ch, S) => {
    const cls = G.CLASSES[ch.cls], L = ch.level;
    const m0 = k => (S.mod[k] || 0) / 100, sp = G.spec(ch), enh = ch.cls === 'shaman' && sp === 1;
    const dmgM = 1 + m0('dmgPct'), spellcaster = cls.caster && !S.form && !enh;
    // Kritische Treffer: Waffen doppelt, Zauber anderthalbfach, dazu der Bonus auf kritischen Schaden
    const critM = 1 + Math.min(1, S.crit / 100) * (1 + m0('critDmg')), scritM = 1 + Math.min(1, S.scrit / 100) * (0.5 + m0('critDmg'));
    const phys = 1 + m0('physPct'), haste = 1 + S.haste / 100, hasteW = 1 + S.haste * 0.7 / 100, hitP = 1 - G.missChance('melee', 2, S) / 100, hitS = 1 - G.missChance('spell', 2, S) / 100;
    // Schaden der eigenen Zauberschule (Bonus auf Feuerschaden hilft dem Feuermagier, nicht dem Frostmagier)
    const sch = (G.SCHOOL[ch.cls] || [])[Math.max(0, sp)] || 'holy', magic = 1 + m0('spellPct') + m0(sch + 'Pct');
    const mw = G.mainWeapon(ch, S);
    let melee = ((mw.min + mw.max) / 2 / mw.spd + S.ap / 14 + L * G.FLAT_P) * 1.4;
    const ow = G.offWeapon(ch);
    if (ow) melee += ((ow.min + ow.max) / 2 / ow.spd + S.ap / 14) * 0.5 * (1 + m0('ohPct'));
    melee = melee * critM * hasteW * phys * hitP + L * ((G.FLAT[ch.cls] || [])[sp] || 0) * magic;
    // Zauberanteil der Mischklassen
    if (ch.cls === 'paladin') melee += S.sp * (sp === 0 ? 0.22 : 0.1) * magic * hitS;
    else if (enh) melee += S.sp * 0.05 * magic * hitS;
    let dps = melee;
    if (cls.ranged) {
      const rw = G.rangedWeapon(ch);
      if (rw) dps = ((rw.min + rw.max) / 2 / rw.spd + S.rap / 14 + L * G.FLAT_P) * 1.45 * critM * hasteW * phys * hitP;
    }
    if (spellcaster) {
      const spell = (6 + 7.6 * L + S.sp * 0.85 * ((G.SP_K[ch.cls] || [])[sp] || 1)) / 2.6 * 1.15 * scritM * magic * haste * hitS;
      dps = cls.melee ? Math.max(dps, spell) : spell;
    }
    if (cls.mana && !S.form) dps *= Math.pow((S.mana + S.regen * 45) / (G.baseMana(ch) + 100), spellcaster ? 0.08 : 0.03);
    if (cls.pet && L >= cls.petLvl) {
      const pi = G.petInfo(ch); const pb = G.petBonus(ch), pm = 0.6 * pb.dmg * (1 + (S.mod.petPct || 0) / 100) * (pi ? pi.dmg : 1);
      dps += (3 + L * 1.6) / 2 * (pi ? 1 + pi.crit + pb.crit : 1) * pm * (1 + (S.mod.petHastePct || 0) / 100) * (1 + (S.mod.petTwin || 0) / 100);
      if (G.petSk && G.petSk(ch, 'strike')) dps += (3 + L * 1.6) * 2 / 6 * pm; // Wilder Angriff
      if (G.petSk && G.petSk(ch, 'side')) dps *= 1.05; // Seite an Seite
    }
    if (G.procDps) dps += G.procDps(ch);
    if (G.procsOf) G.procsOf(ch).forEach(p => { if (p.id === 'haste') dps *= 1 + 0.003 * G.PROCS.haste.pct(p.v); });
    // Mechanik-Talente im Mittel (Anteil der Kampfzeit, in dem sie greifen)
    const md = k => (S.mod[k] || 0) / 100, cr = (spellcaster ? S.scrit : S.crit) / 100;
    const mech = md('execPct') * 0.3 + md('freshPct') * 0.2 + md('bossPct') * 0.1 + md('packPct') * 0.25 + md('rampPct') * 3
      + md('extraAtkCh') * (spellcaster ? 0 : 0.8) + md('ignitePct') * cr + md('echoCh') * 0.4 + md('clearCh') * 0.3
      + md('splashPct') * 0.25 + md('woundPct') * 0.5 + md('highHpDmgPct') * 0.55 + md('lowHpDmgPct') * 0.18 + md('killHastePct') * 0.4 + md('critHastePct') * Math.min(0.8, cr * 2) + md('dotCritCh') * 0.14 + md('cdrPct') * 0.2
      + md('fifthPct') * 0.18 + md('chaosPct') * 0.5 + md('resDmgPct') * 0.6 + md('perDotPct') * 1.5 + md('shieldDmgPct') * 0.5 + md('stunPct') * 0.2 + md('clearDmgPct') * 0.12 + md('eclipsePct') * 0.4 + md('hotPct') * 0.6 + md('dodgeDmgPct') * 0.35
      + md('critBuild') * 1.2 + (md('venomPct') + md('afterPct')) * 0.7 + md('counterCh') * 0.25 + md('instCritCh') * cr * 0.5 + md('openCrit') * 4 + md('extraDouble') * md('extraAtkCh') * 0.7 + (S.mod.extraChain ? md('extraAtkCh') * 0.3 : 0) + (S.mod.ohAbility ? 0.1 : 0)
      + md('echoFull') * md('echoCh') * 0.9 + md('dotSpread') * 0.06 + md('comboKeepCh') * 0.2 + md('comboStart') * 1.5 + md('healDmgPct') * 0.05;
    return dps * dmgM * (1 + mech);
  };

  // Tempo als Ausrüstungswert: etwas weniger wert als kritische Treffer (gemessen mit G.estDps)
  Object.values(G.CLASSES).forEach(c => [c.w, c.wCat].forEach(w => { if (w && w.crit && w.haste == null) w.haste = Math.round(w.crit * 0.8); }));
  // Gewichtung für Item-Vergleich
  G.weights = ch => {
    const cls = G.CLASSES[ch.cls];
    if (ch.cls === 'druid' && G.getForm(ch)) return Object.assign({ mdps: 0 }, cls.wCat);
    if (ch.cls === 'shaman' && G.spec(ch) === 1) return Object.assign({}, cls.w, { str: 1.8, agi: 1.2, ap: 1, mdps: 12, sp: 0.5, int: 0.6 });
    if (ch.cls === 'paladin' && G.spec(ch) === 0) return Object.assign({}, cls.w, { int: 1.4, sp: 1.6, str: 1, mdps: 6 });
    return cls.w;
  };
})(window.G);
