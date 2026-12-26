// Item-Generator, Inventar, Händler, Auto-Ausrüsten
(function (G) {
  const Q_BUDGET = [0, 0, 1, 1.25, 1.6, 2.1];
  const Q_DPS = [0.75, 0.9, 1, 1.1, 1.25, 1.45];
  const Q_SELL = [0.5, 1, 2.5, 5, 10, 25];
  const CAT_W = { head: 6, shoulder: 5, chest: 6, wrist: 5, hands: 5, waist: 5, legs: 6, feet: 5, back: 4, neck: 3, ring: 4, trinket: 2, weapon: 8, off: 2 };

  G.bestArmor = (cls, L) => (L >= 40 && cls.armor40 ? cls.armor40 : cls.armor);

  function statWeights(cls, n) {
    // Wählt n Werte gewichtet nach Klasse, beim gespielten Charakter nach seiner Spezialisierung
    const pool = {}, me = G.acc && G.char && G.char(), cw = me && G.CLASSES[me.cls] === cls ? G.weights(me) : cls.w;
    for (const k of ['str', 'agi', 'sta', 'int', 'spi', 'ap', 'sp', 'crit', 'hit', 'haste']) {
      const v = cw[k] || 0;
      if (v > 0) pool[k] = k === 'crit' || k === 'hit' || k === 'haste' ? 0.4 : k === 'sta' ? 1.2 : v;
    }
    const w = {};
    // Episch und besser: der wichtigste Schadenswert ist immer dabei und fällt größer aus
    if (n >= 3) { const main = ['sp', 'str', 'agi'].reduce((a, b) => ((cw[b] || 0) > (cw[a] || 0) ? b : a)); w[main] = 1.5; delete pool[main]; n--; }
    for (let i = 0; i < n; i++) {
      const k = G.pickW(pool); w[k] = k === 'crit' || k === 'hit' || k === 'haste' ? 0.3 : 1; delete pool[k];
      if (!Object.keys(pool).length) break;
    }
    return w;
  }

  G.genItem = function (o) {
    const q = o.q, ilvl = Math.max(1, Math.round(o.ilvl));
    const cls = o.cls ? G.CLASSES[o.cls] : null;
    let cat = o.cat, t = o.t, k = 'armor';
    if (o.type) { // aus Beutetabelle
      if (G.WEAP[o.type] && G.WEAP[o.type].off) { t = o.type; cat = 'off'; } // Schild/Nebenhand aus Beutetabellen
      else if (G.WEAP[o.type]) { t = o.type; cat = 'weapon'; }
      else if (o.type.includes(':')) { [cat, t] = o.type.split(':'); }
      else cat = o.type;
    }
    if (!cat) cat = G.pickW(CAT_W);
    if (cat === 'shield' || cat === 'held') { t = cat; cat = 'off'; }
    if (cat === 'weapon') {
      if (!t) {
        const usable = cls ? cls.wpn.filter(x => !G.WEAP[x].off && (x !== 'wand' || cls.caster)) : [];
        t = usable.length && G.chance(0.75) ? G.pick(usable) : G.pick(Object.keys(G.WEAP).filter(x => !G.WEAP[x].off));
      }
      const W = G.WEAP[t];
      cat = W.ranged ? 'ranged' : W.hand === 2 ? '2h' : '1h';
      k = 'weapon';
    } else if (cat === 'off') {
      if (!t) t = cls && cls.wpn.includes('shield') ? 'shield' : cls && cls.wpn.includes('held') ? 'held' : G.pick(['shield', 'held']);
      k = 'weapon';
    } else if (G.ARMOR_SLOTS.includes(cat)) {
      if (!t) t = cls && G.chance(0.7) ? G.bestArmor(cls, ilvl) : G.pick(['cloth', 'leather', 'mail', 'plate']);
    } else { k = 'jewel'; }

    const it = { id: G.uid(), q, ilvl, req: Math.max(1, ilvl - (q >= 3 ? 5 : 3)), k, slot: cat, t: t || null, st: {} };
    if (o.req) it.req = o.req;
    it.req = Math.min(it.req, 60);

    // Basisname
    let base;
    if (k === 'weapon') base = G.pick(G.WEAP[t].n);
    else if (k === 'jewel') base = G.pick(G.JEWEL[cat]);
    else base = G.ARMOR_NAMES[t][cat];

    // Werte
    const slotKey = cat === 'off' ? 'off' : cat;
    let budget = ilvl * 0.6 * (G.SLOT_BUDGET[slotKey] || 0.6) * Q_BUDGET[q] + (q >= 2 ? 2 : 0);
    let weights = o.w, suffix = '';
    if (q === 2 && !weights) {
      let aff = G.pick(G.AFFIX);
      if (cls && G.chance(0.6)) { const good = G.AFFIX.filter(a => Object.keys(a.w).every(s => (cls.w[s] || 0) >= 0.8 || s === 'sta')); if (good.length) aff = G.pick(good); }
      weights = aff.w; suffix = ' ' + aff.n;
    } else if (q >= 3 && !weights) {
      weights = cls ? statWeights(cls, q >= 4 ? 3 : 2) : { sta: 1, str: 1 };
      suffix = ' ' + G.pick(G.EPIC_SUFFIX);
    }
    if (weights && budget > 0) {
      if (G.WEAP[t] && G.WEAP[t].caster && !weights.sp && q >= 2) weights = Object.assign({ sp: 0.5 }, weights);
      let sum = 0; for (const s in weights) sum += weights[s];
      for (const s in weights) {
        const v = Math.round(budget * weights[s] / sum / G.STAT_COST[s]);
        if (v > 0) it.st[s] = v;
      }
    }

    // Sockel: blau 1, episch 2, legendär 3 (keine Schmuckstücke)
    if (q >= 3 && cat !== 'trinket') it.sock = Array(q - 2).fill(null);
    // Stoff: zusätzliche Ausdauer als Ausgleich für die geringe Rüstung
    if (t === 'cloth' && q >= 1) it.st.sta = (it.st.sta || 0) + Math.max(1, Math.round(ilvl * 0.12 * (G.SLOT_BUDGET[cat] || 0.6)));
    // Rüstung / Waffenschaden
    if (G.ARMOR_SLOTS.includes(cat)) it.armor = Math.round(G.ARMOR_TYPE_M[t] * ilvl * G.ARMOR_SLOT_W[cat] * (1 + 0.05 * q) + 3);
    if (cat === 'back') it.armor = Math.round(ilvl * 1.2 + 3);
    if (t === 'shield') it.armor = Math.round(ilvl * 22 + 20);
    if (k === 'weapon' && G.WEAP[t].spd) {
      const W = G.WEAP[t];
      let dps = (1.5 + ilvl * 0.75) * Q_DPS[q];
      if (W.hand === 2) dps *= 1.35;
      if (W.ranged) dps *= 0.9;
      if (W.caster) dps *= 0.8;
      const spd = Math.round(G.rnd(W.spd[0], W.spd[1]) * 10) / 10;
      const avg = dps * spd;
      it.min = Math.max(1, Math.round(avg * 0.75)); it.max = Math.max(it.min + 1, Math.round(avg * 1.25)); it.spd = spd;
    }

    // Name
    if (o.name) it.n = o.name;
    else if (q === 0) it.n = base + ' (abgenutzt)';
    else it.n = base + suffix;
    it.sell = Math.round((ilvl * ilvl * 0.5 + ilvl * 3 + 3) * Q_SELL[q] * G.goldF(ilvl));
    rollProc(it);
    return it;
  };

  // ---------- Waffen-Effekte (Procs) ----------
  // v ≈ Gegenstandsstufe; Chance pro gelandetem Treffer (Angriffe, Fähigkeiten, Zauber)
  G.PROCS = {
    fire: { n: 'Feuerstoß', ch: 0.08, dmg: v => Math.round(10 + v * 2.6), d: v => `Chance bei Treffer: Feuerstoß für ${G.PROCS.fire.dmg(v)} Feuerschaden.` },
    leech: { n: 'Lebensentzug', ch: 0.08, dmg: v => Math.round(6 + v * 1.6), d: v => `Chance bei Treffer: entzieht ${G.PROCS.leech.dmg(v)} Gesundheit und heilt dich um denselben Wert.` },
    // Alle Effekte wachsen mit der Gegenstandsstufe (Stufe 60: +20 % Tempo, 15 % weniger Schaden)
    haste: { n: 'Raserei', ch: 0.05, pct: v => Math.max(5, Math.round(v / 3)), d: v => `Chance bei Treffer: +${G.PROCS.haste.pct(v)} % Tempo für 8 Sek.` },
    frost: { n: 'Frostbiss', ch: 0.07, dmg: v => Math.round(4 + v * 1.2), red: v => Math.max(4, Math.round(v / 4)), d: v => `Chance bei Treffer: ${G.PROCS.frost.dmg(v)} Frostschaden, das Ziel macht 6 Sek. lang ${G.PROCS.frost.red(v)} % weniger Schaden.` }
  };
  G.procDesc = p => (G.PROCS[p.id] ? G.PROCS[p.id].d(p.v) : '');
  G.procsOf = ch => {
    const out = [];
    for (const s of ['main', 'off', 'ranged']) { const it = ch.eq[s]; if (!it) continue; if (it.proc) out.push(it.proc); if (it.ench && it.ench.proc) out.push(it.ench.proc); }
    return out;
  };
  // Geschätzter Zusatzschaden pro Sekunde durch Procs (≈ 1,3 gelandete Treffer pro Sekunde)
  G.procDps = ch => G.procsOf(ch).reduce((s, p) => { const P = G.PROCS[p.id]; return s + (P && P.dmg ? P.ch * P.dmg(p.v) * 1.3 : 0); }, 0);
  function rollProc(it) {
    if (it.k !== 'weapon' || !G.WEAP[it.t] || !G.WEAP[it.t].spd || it.q < 3) return;
    if (G.chance([0, 0, 0, 0.3, 0.6, 1][it.q])) it.proc = { id: G.pick(Object.keys(G.PROCS)), v: it.ilvl };
  }



  G.genJunk = ilvl => ({ id: G.uid(), k: 'junk', q: 0, n: G.pick(G.JUNK), ilvl, sell: Math.max(1, Math.round((ilvl * ilvl * 0.35 + ilvl * 4 + 2) * G.goldF(ilvl))) });
  G.genBag = slots => { const b = G.BAG_SHOP.find(x => x.slots === slots) || G.BAG_SHOP[0]; return { id: G.uid(), k: 'bag', q: 1, n: b.n, slots, ilvl: slots * 3, sell: Math.round(b.price / 4) }; };

  // ---------- Nutzbarkeit & Slots ----------
  G.canUseType = (ch, it) => {
    const cls = G.CLASSES[ch.cls];
    if (it.k === 'junk' || it.k === 'bag') return false;
    if (it.k === 'armor' && G.ARMOR_SLOTS.includes(it.slot)) return G.ARMOR_RANK[it.t] <= G.ARMOR_RANK[G.bestArmor(cls, 60)];
    if (it.k === 'weapon') {
      if (!cls.wpn.includes(it.t)) return false;
      if (it.slot === '1h' || it.slot === '2h' || it.slot === 'ranged' || it.slot === 'off') return true;
    }
    return true;
  };
  G.canEquip = (ch, it) => {
    if (!G.canUseType(ch, it)) return false;
    if (it.req > ch.level || (it.q > 2 && G.trialOn(ch, 'plain'))) return false;
    const cls = G.CLASSES[ch.cls];
    if (it.k === 'armor' && G.ARMOR_SLOTS.includes(it.slot)) return G.ARMOR_RANK[it.t] <= G.ARMOR_RANK[G.bestArmor(cls, ch.level)];
    return true;
  };
  G.slotsFor = (ch, it) => {
    const cls = G.CLASSES[ch.cls];
    switch (it.slot) {
      case 'ring': return ['ring1', 'ring2'];
      case 'trinket': return ['trinket1', 'trinket2'];
      case '1h': return cls.dw ? ['main', 'off'] : ['main'];
      case '2h': return ['main'];
      case 'ranged': return ['ranged'];
      case 'off': return ['off'];
      default: return [it.slot];
    }
  };

  G.itemScore = (ch, it, slot) => {
    if (!it) return 0;
    const w = G.weights(ch);
    let s = 0;
    const st = Object.assign({}, it.st);
    if (it.ench) for (const k in it.ench.st) st[k] = (st[k] || 0) + it.ench.st[k];
    if (it.sock) it.sock.forEach(g => { if (g) for (const k in g.st) st[k] = (st[k] || 0) + g.st[k]; else s += 6; });
    for (const k in st) s += st[k] * (w[k] || 0);
    if (it.armor) s += it.armor * (w.armor || 0);
    if (it.min) {
      const dps = (it.min + it.max) / 2 / it.spd;
      const ranged = it.slot === 'ranged';
      s += dps * (ranged ? (w.rdps || 0) : (w.mdps || 0)) * (slot === 'off' ? 0.5 : 1) * (it.slot === '2h' ? 0.8 : 1);
    }
    if (it.set) s *= 1.15;
    if (it.leg) s *= 1.3;
    if (it.uniq) s *= 1.25; // einzigartige Wirkung aus einer Saga
    const pr = [it.proc, it.ench && it.ench.proc].filter(Boolean);
    if (pr.length && it.k === 'weapon') s += pr.length * it.ilvl * 0.35;
    return s + it.ilvl * 0.01;
  };

  // ---------- Was ist besser? ----------
  // Drei Werte je Ausrüstung: Angriff (Schaden je Sekunde), Verteidigung (wie viel Schaden der Held aushält, samt Heilung) und Gesamt.
  // Gerechnet wird mit allem, was am Teil hängt: Werte, Aufwertung, Verzauberung, Besatz, Edelsteine, Set-Boni, Effekte, dazu Klasse und Talente.
  G.STYLE = { warrior: ['2h', 0, 'shield'], paladin: [0, 'shield', '2h'], shaman: [0, '2h', 0] };
  // Wie stark Verteidigung im Gesamtwert zählt (Angriff zählt voll)
  G.DEF_W = { dmg: 0.2, heal: 0.25, tank: 0.45 };
  G.defRole = (ch, form) => { const info = (G.TREE_INFO[ch.cls] || [])[G.spec(ch)]; return form === 'bear' ? 'tank' : form === 'cat' ? 'dmg' : (info && info.r) || 'dmg'; };
  // Verteidigung: Gesundheit samt Heilung über einen langen Kampf, geteilt durch den Anteil, der vom Schaden ankommt
  G.DEF_T = 40;
  const HEALS = { paladin: 1, priest: 1, shaman: 1, druid: 1 };
  G.estDef = (ch, S, dps) => {
    const L = ch.level, cls = G.CLASSES[ch.cls], md = k => (S.mod[k] || 0) / 100;
    const arm = Math.min(0.75, S.armor / (S.armor + 400 + 85 * (L + 1))), avoid = Math.min(0.75, 0.04 + S.dodge / 100);
    // Zwei Drittel der Gegner schlagen zu (Rüstung und Ausweichen helfen), ein Drittel zaubert
    let taken = 0.67 * (1 - arm) * (1 - avoid) + 0.33 * 0.85 * 0.96 * (1 - Math.min(0.5, md('magicDrPct')));
    taken *= Math.max(0.2, 1 + md('dmgTakenPct')) * (1 - Math.min(0.5, md('bossDrPct')) * 0.4) * (1 - Math.min(0.6, md('lowHpDrPct')) * 0.3);
    if (G.hasPet(ch)) taken *= 1 - Math.min(0.6, md('petShare'));
    // Heilung je Sekunde: Lebensentzug, Regeneration, Ausweichen, Schutzschilde, eigene Heilzauber
    const hit = 0.5 * (1 - avoid), crit = (cls.caster && !S.form ? S.scrit : S.crit) / 100;
    let heal = dps * (md('leechPct') + md('critHealPct') * crit) + S.hp * (md('hpRegPct') / 5 + md('dodgeHealPct') * 0.5 * S.dodge / 100 + md('guardCh') * 0.08 * hit + md('killHealPct') / 20);
    if (HEALS[ch.cls] && !S.form) heal += (L * 1.2 + S.sp * 0.25) / 5 * (1 + md('healPct'));
    G.procsOf(ch).forEach(p => { const P = G.PROCS[p.id]; if (p.id === 'leech') heal += P.ch * P.dmg(p.v) * 1.3; else if (p.id === 'frost') taken *= 1 - P.red(p.v) / 100 * 0.4; });
    // Tränke und Verband kommen als fester Betrag dazu
    const pool = L * 20 + S.hp * (1 + md('openShieldPct') + md('secondWind') * 0.6 + md('cheatPct') * 0.4) + heal * G.DEF_T;
    return Math.max(1, pool / Math.max(0.05, taken));
  };
  G.gearVals = (ch, eq) => {
    const c2 = eq ? Object.assign({}, ch, { eq }) : ch, S = G.calcStats(c2, null), sp = G.spec(ch), L = ch.level;
    const LW = G.legWorth(c2), off = G.estDps(c2, S) * LW[0];
    // Waffenart der Spielweise (G.STYLE): zählt nur im Gesamtwert, der gemessene Schaden steckt schon in off
    const st = L >= G.TAL_LVL && sp >= 0 && (G.STYLE[ch.cls] || [])[sp], mw = c2.eq.main, ow = c2.eq.off;
    const wrong = st === '2h' ? !(mw && mw.slot === '2h') : st === 'shield' ? !(ow && ow.t === 'shield') : false;
    const def = G.estDef(c2, S, off) * LW[1];
    // Was nur im Gesamtwert zählt: freie Sockel, angefangene eigene Sets, Gold und Ähnliches
    let more = wrong ? (st === '2h' ? 0.95 : 0.85) : 1;
    for (const s of G.SLOTS) {
      const it = c2.eq[s]; if (!it) continue;
      if (it.sock) more *= 1 + 0.004 * it.sock.filter(g => !g).length;
      if (it.set && it.set.startsWith(ch.cls + '_')) more *= 1.015;
      if (it.fx) more *= 1 + G.fxWorth(it.fx);
    }
    return { off, def, more, wrong: wrong ? st : '', S, all: off * Math.pow(def, G.DEF_W[G.defRole(ch, S.form)] || 0.2) * more };
  };
  G.gearPower = (ch, eq) => G.gearVals(ch, eq).all;
  // Veränderung in Prozent: { off, def, all, more }
  G.gearDiff = (a, b) => { const p = k => (b[k] / Math.max(1e-9, a[k]) - 1) * 100; return { off: p('off'), def: p('def'), all: p('all'), more: p('more') }; };
  // Wirkungen, die weder Angriff noch Verteidigung sind, als Anteil je Punkt
  const FX_W = { goldPct: 0.002, travelPct: 0.002, dropPct: 0.003 };
  G.fxWorth = fx => { let w = 0; for (const k in fx) w += (FX_W[k] || 0) * fx[k]; return w; };
  // Ausrüstung nach dem Anlegen: Zweihänder und Nebenhand schließen sich aus
  G.eqWith = (ch, it, s) => {
    const eq = Object.assign({}, ch.eq, { [s]: it }), m = ch.eq.main;
    if (s === 'main' && it.slot === '2h') eq.off = null;
    if (s === 'off' && m && m.slot === '2h') eq.main = null;
    return eq;
  };
  // Veränderung in Prozent, wenn der Held das Teil an diesem Platz trägt
  G.gearGain = (ch, it, s, p0) => (G.gearPower(ch, G.eqWith(ch, it, s)) / (p0 || G.gearPower(ch)) - 1) * 100;
  // Anzeige einer Veränderung: +3,2 % grün, −1 % rot, ±0 blass
  G.pctTxt = v => (Math.abs(v) < 0.05 ? '±0' : `${v > 0 ? '+' : '−'}${G.dec(Math.abs(v), Math.abs(v) < 10 ? 1 : 0)} %`);
  G.pctCls = v => (Math.abs(v) < 0.05 ? 'muted' : v > 0 ? 'good' : 'bad');
  // Kleinste Veränderung, die als besser gilt (Prozent)
  G.UP_MIN = 0.2;
  const openSlots = (ch, it) => { const m = ch.eq.main; return G.slotsFor(ch, it).filter(s => s !== 'off' || ((!m || m.slot !== '2h') && (it.slot !== '1h' || (m && m.slot === '1h')))).filter(s => !G.legFull(ch, it, s)); };
  // Gibt [Platz, Verbesserung in Prozent] zurück, wenn das Teil den Helden stärker macht
  G.upgradeSlot = (ch, it) => {
    if (!G.canEquip(ch, it)) return null;
    const p0 = G.gearPower(ch); let best = null, top = G.UP_MIN;
    for (const s of openSlots(ch, it)) { const g = G.gearGain(ch, it, s, p0); if (g > top) { top = g; best = s; } }
    // Zweihänder angelegt: Einhand- und Nebenhandteil als Paar mit dem besten Partner aus den Taschen vergleichen
    let partner = null; const m = ch.eq.main;
    if (m && m.slot === '2h' && (it.slot === '1h' || it.slot === 'off')) {
      const fits = (x, s) => (s === 'off' ? x.slot === 'off' || x.slot === '1h' : x.slot === '1h') && G.slotsFor(ch, x).includes(s);
      for (const s of ['main', 'off']) {
        if (!fits(it, s)) continue;
        const o = s === 'main' ? 'off' : 'main';
        for (const x of ch.inv) {
          if (x === it || x.k === 'junk' || !fits(x, o) || !G.canEquip(ch, x)) continue;
          const g = (G.gearPower(ch, Object.assign({}, ch.eq, { [s]: it, [o]: x })) / p0 - 1) * 100;
          if (g > top) { top = g; best = s; partner = x; }
        }
      }
    }
    if (!best) return null;
    const up = partner ? [best, top, partner] : [best, top], eq = G.eqWith(ch, it, best);
    if (partner) eq[best === 'main' ? 'off' : 'main'] = partner;
    up.d = G.gearDiff(G.gearVals(ch), G.gearVals(ch, eq));
    return up;
  };
  // Teil anlegen, bei einem Paar (Einhand + Nebenhand statt Zweihänder) den Partner gleich mit
  G.equipUp = (ch, it, up, quiet) => {
    const p = up[2]; G.stat('ups', 1);
    G.equip(ch, it, up[0], quiet);
    if (p && ch.inv.includes(p)) G.equip(ch, p, up[0] === 'main' ? 'off' : 'main', quiet);
  };

  // ---------- Inventar ----------
  G.capacity = ch => 16 + ch.bags.reduce((a, b) => a + (b ? b.slots : 0), 0) + ((G.acc.ptree.bags || 0) + (G.acc.ptree.bags2 || 0)) * 4 + (G.fameBags ? G.fameBags() : 0);
  G.removeInv = (ch, id) => { const i = ch.inv.findIndex(x => x.id === id); return i >= 0 ? ch.inv.splice(i, 1)[0] : null; };

  G.equip = (ch, it, slot, quiet) => {
    G.removeInv(ch, it.id);
    slot = slot || G.slotsFor(ch, it)[0];
    const back = [];
    if (ch.eq[slot]) back.push(ch.eq[slot]);
    if (slot === 'main' && it.slot === '2h' && ch.eq.off) { back.push(ch.eq.off); ch.eq.off = null; }
    if (slot === 'off' && ch.eq.main && ch.eq.main.slot === '2h') { back.push(ch.eq.main); ch.eq.main = null; }
    ch.eq[slot] = it;
    back.forEach(b => G.stash(ch, b, true));
    if (!quiet) G.log(`${G.itemIcon ? G.itemIcon(it) : '🛡️'} Angelegt: <span class="q${it.q}">${G.esc(it.n)}</span>`, 'loot');
    G.recalc(); G.dirty();
  };
  G.unequip = (ch, slot) => {
    const it = ch.eq[slot]; if (!it) return;
    ch.eq[slot] = null; ch.inv.push(it); G.recalc(); G.dirty();
  };
  // Ins Inventar legen (ohne Regeln)
  G.stash = (ch, it, force) => {
    if (ch.inv.length >= G.capacity(ch) && !force) return false;
    ch.inv.push(it); return true;
  };

  // Rückkauf: die letzten 10 verkauften Gegenstände (ohne Plunder) pro Charakter
  G.BUYBACK_MAX = 10;
  G.toBuyback = (ch, it) => {
    if (!it || it.k === 'junk' || it.q < 1 || G.quiet) return;
    ch.buyback = ch.buyback || [];
    ch.buyback.unshift(it);
    if (ch.buyback.length > G.BUYBACK_MAX) ch.buyback.length = G.BUYBACK_MAX;
  };
  G.buyBack = (ch, id) => {
    const i = (ch.buyback || []).findIndex(x => x.id === id); if (i < 0) return 'Nicht mehr verfügbar.';
    const it = ch.buyback[i];
    if (G.acc.money < it.sell) return 'Nicht genug Gold.';
    if (ch.inv.length >= G.capacity(ch)) return 'Taschen sind voll.';
    G.acc.money -= it.sell; G.stat('sold', -it.sell); ch.buyback.splice(i, 1); ch.inv.push(it); G.dirty(); return null;
  };
  G.sellItem = (ch, it, quiet) => {
    if (it.lock) return;
    G.removeInv(ch, it.id);
    G.toBuyback(ch, it);
    G.acc.money += it.sell; G.stat('sold', it.sell);
    if (!quiet) G.log(`Verkauft: <span class="q${it.q}">${G.esc(it.n)}</span> für ${G.money(it.sell)}`, 'loot', 'min');
    G.dirty();
  };

  G.shouldAutoSell = (ch, it) => {
    const set = G.acc.settings;
    if (it.lock) return false; // geschützt
    if (it.k === 'junk') return set.sellQ >= 0;
    if (it.k === 'bag') return false;
    if (it.set && it.set.startsWith(ch.cls + '_')) return false; // eigene Set-Teile behalten
    if (it.set && it.set.startsWith('i_') && G.instKeep(ch, it)) return false; // Instanz-Set: neue oder bessere Teile behalten
    if (G.inGearSet(ch, it.id)) return false; // gespeicherte Ausrüstung behalten
    // Verbesserungen bleiben liegen, bis der Spieler sie anlegt. Nur bis Grün und nur, wenn schon Besseres bereitliegt, gehen sie weg
    const up = G.upgradeSlot(ch, it);
    if (up) return it.q <= 2 && (set.sellWorse || it.q <= set.sellQ) && G.bagBetter(ch, it, up);
    if (it.q <= set.sellQ) return true;
    // Blaue Teile ohne höhere Gegenstandsstufe als das Angelegte verkaufen
    if (set.sellWorseBlue && it.q === 3 && it.req <= ch.level && G.canUseType(ch, it)) {
      const cur = G.slotsFor(ch, it).map(s => (ch.eq[s] ? ch.eq[s].ilvl : 0));
      if (it.ilvl <= Math.min(...cur)) return true;
    }
    if (set.sellUnusable && !G.canUseType(ch, it)) return it.q <= 2;
    // Schlechter als die aktuelle Ausrüstung (kein Upgrade, bereits tragbar)
    if (set.sellWorse && it.q <= 2 && it.req <= ch.level) return true;
    return false;
  };
  // Beste Verbesserung je Platz aus den Taschen: { slot: { it, gain } }
  G.bagUpgrades = ch => {
    const out = {};
    for (const it of ch.inv) {
      if (it.k === 'junk' || it.k === 'bag') continue;
      const up = G.upgradeSlot(ch, it);
      if (up && (!out[up[0]] || up[1] > out[up[0]].gain)) out[up[0]] = { it, gain: up[1], up };
    }
    return out;
  };
  // Alle Verbesserungen aus den Taschen anlegen ; gibt die Anzahl zurück
  G.equipAllUpgrades = ch => {
    let n = 0;
    for (let guard = 0; guard < 20; guard++) {
      const ups = G.bagUpgrades(ch), s = Object.keys(ups)[0];
      if (!s) break;
      G.equipUp(ch, ups[s].it, ups[s].up); n++;
    }
    return n;
  };
  // Liegt für denselben Platz schon etwas Besseres in den Taschen? (Ringe, Talismane und Waffen haben mehrere Plätze und zählen nicht)
  G.bagBetter = (ch, it, up) => G.slotsFor(ch, it).length === 1 && ch.inv.some(x => {
    if (x === it || x.k === 'junk' || x.k === 'bag' || x.slot !== it.slot) return false;
    const u = G.upgradeSlot(ch, x); return !!u && u[1] >= up[1];
  });

  // Zentrale Beuteaufnahme. sum: optionale Zusammenfassung (offline)
  G.gainItem = (ch, it, sum) => {
    const set = G.acc.settings;
    G.statLoot(it); // zählt jedes gefundene Teil, auch wenn es gleich verkauft oder zerlegt wird
    const qs = `${G.itemIcon(it)} <span class="q${it.q}">${G.esc(it.n)}</span>`;
    // Grüne und bessere Funde sind wichtig, alles andere steht nur unter „Treffer“
    const got = (how, k) => { const big = k === 'imp0' || (!k && it.q >= 2); if (big) G.fightAdd('items', qs + how); G.log(qs + how, 'loot', big ? '' : 'min', { item: !!(big && G.C && G.C.fight) }); };
    if (sum) sum.items++;
    if (!sum && it.k !== 'bag') { G.sesAdd('q' + it.q, 1); if (it.q >= 3 && G.C && !G.quiet) { const b = G.C.ses.best || (G.C.ses.best = []); b.push({ n: it.n, q: it.q, i: G.itemIcon(it) }); if (b.length > 8) { b.sort((x, y) => y.q - x.q); b.length = 8; } } }
    if (it.q >= 4) { G.notify(it.q >= 5 ? 'Legendäre Beute!' : 'Epische Beute!', it.n); G.sfx('epic'); } else if (!sum && it.q >= 2 && it.k !== 'junk') G.sfx(it.q === 3 ? 'blue' : 'loot');
    if (it.k === 'bag') {
      const idx = ch.bags.findIndex(b => !b);
      const worst = ch.bags.reduce((m, b, i) => (b && (m < 0 || b.slots < ch.bags[m].slots) ? i : m), -1);
      if (idx >= 0) { ch.bags[idx] = it; G.log(`Neue Tasche: ${qs} (${it.slots} Plätze)`, 'loot'); G.dirty(); return; }
      if (worst >= 0 && ch.bags[worst].slots < it.slots) { G.acc.money += ch.bags[worst].sell; ch.bags[worst] = it; G.log(`Tasche ersetzt: ${qs}`, 'loot'); G.dirty(); return; }
      G.acc.money += it.sell; G.stat('sold', it.sell); if (sum) sum.sold++; return;
    }
    if (G.shouldAutoSell(ch, it)) {
      if (set.autoDE && G.canSalvage(it) && it.q <= 4) { G.salvage(ch, it, !!sum); if (sum) sum.de++; return; }
      if (it.q >= 2) G.toBuyback(ch, it);
      G.acc.money += it.sell; G.stat('sold', it.sell); if (sum) sum.sold++;
      else if (it.k !== 'junk') got(` <small>verkauft für</small> ${G.money(it.sell)}`, 'min');
      G.dirty(); return;
    }
    const up = it.k !== 'junk' && G.upgradeSlot(ch, it), mark = up ? ' <small>▲ besser als deins</small>' : '';
    if (ch.inv.length < G.capacity(ch)) { ch.inv.push(it); if (sum) sum.kept++; else got(mark, up ? 'imp0' : ''); G.dirty(); return; }
    // Taschen voll: Entbehrliches weicht. Für eine Verbesserung immer, sonst nur, wenn das Neue mehr wert ist
    const cheapest = ch.inv.filter(x => !x.lock && (x.k === 'junk' || G.shouldAutoSell(ch, x) || (x.k !== 'bag' && x.q <= 1 && !G.upgradeSlot(ch, x)))).sort((a, b) => a.sell - b.sell)[0];
    if (cheapest && (up || cheapest.sell < it.sell)) { G.sellItem(ch, cheapest, true); ch.inv.push(it); if (sum) sum.kept++; else got(`${mark} <small>Taschen voll, Entbehrliches verkauft</small>`, up ? 'imp0' : ''); G.dirty(); return; }
    if (it.q >= 2) G.toBuyback(ch, it);
    G.acc.money += it.sell; G.stat('sold', it.sell); if (sum) sum.sold++; else G.log(`Taschen voll! ${qs} verkauft.`, 'sys');
    if (!ch._fullWarn || Date.now() - ch._fullWarn > 600000) { ch._fullWarn = Date.now(); G.notify('Taschen voll', 'Neue Beute wird verkauft.'); }
  };

  // ---------- Mehrfachauswahl ----------
  G.sellMany = (ch, ids) => {
    let total = 0, n = 0;
    ids.forEach(id => { const it = ch.inv.find(x => x.id === id); if (it && !it.lock) { G.removeInv(ch, id); G.toBuyback(ch, it); total += it.sell; n++; } });
    G.acc.money += total; G.stat('sold', total); G.dirty();
    return { n, total };
  };
  G.deMany = (ch, ids) => {
    let n = 0;
    ids.forEach(id => { const it = ch.inv.find(x => x.id === id); if (G.canSalvage(it)) { G.salvage(ch, it, true); n++; } });
    return n;
  };

  // ---------- Bank (accountweit) ----------
  G.BANK_UP = [100000, 500000, 2000000, 10000000];
  G.toBank = (ch, id) => {
    if (G.acc.bank.length >= G.acc.bankSlots) return 'Die Bank ist voll.';
    const it = G.removeInv(ch, id); if (!it) return 'Gegenstand nicht gefunden.';
    G.acc.bank.push(it); G.dirty(); return null;
  };
  G.fromBank = (ch, id) => {
    if (ch.inv.length >= G.capacity(ch)) return 'Taschen sind voll.';
    const i = G.acc.bank.findIndex(x => x.id === id); if (i < 0) return 'Gegenstand nicht gefunden.';
    ch.inv.push(G.acc.bank.splice(i, 1)[0]); G.dirty(); return null;
  };
  G.bankUpCost = () => G.BANK_UP[(G.acc.bankSlots - 20) / 10];
  G.bankUp = () => {
    const c = G.bankUpCost();
    if (c === undefined) return 'Maximale Größe erreicht.';
    if (G.acc.money < c) return 'Nicht genug Gold.';
    G.acc.money -= c; G.acc.bankSlots += 10; G.dirty(); return null;
  };

  // ---------- Reittiere ----------
  G.buyMount = (ch, i) => {
    const m = G.MOUNTS[i];
    if ((ch.mount || 0) >= i) return 'Bereits vorhanden.';
    if (ch.level < m.lvl) return `Benötigt Stufe ${m.lvl}.`;
    if ((ch.mount || 0) < i - 1) return 'Benötigt zuerst das vorherige Reittier.';
    if (G.acc.money < m.price) return 'Nicht genug Gold.';
    G.acc.money -= m.price; ch.mount = i;
    G.log(`🐎 Dein neues Reittier: ${m.n}!`, 'lvl'); G.dirty(); return null;
  };

  G.sellJunk = ch => {
    let total = 0;
    ch.inv.filter(x => !x.lock && (x.k === 'junk' || x.q === 0)).forEach(x => { total += x.sell; G.removeInv(ch, x.id); });
    G.acc.money += total; G.stat('sold', total); G.dirty();
    return total;
  };
  G.buyBag = (ch, i) => {
    const b = G.BAG_SHOP[i];
    if (G.acc.money < b.price) return 'Nicht genug Gold.';
    const bag = G.genBag(b.slots);
    const idx = ch.bags.findIndex(x => !x);
    const worst = ch.bags.reduce((m, x, j) => (x && (m < 0 || x.slots < ch.bags[m].slots) ? j : m), -1);
    if (idx < 0 && (worst < 0 || ch.bags[worst].slots >= b.slots)) return 'Keine bessere Taschenposition frei.';
    G.acc.money -= b.price;
    if (idx >= 0) ch.bags[idx] = bag; else { G.acc.money += ch.bags[worst].sell; ch.bags[worst] = bag; }
    G.dirty();
    return null;
  };

  // ---------- Gegenstandsfenster ----------
  // Immer gleicher Aufbau: Kopf, Wirkung beim Anlegen, Werteliste, Besonderheiten. Alles Seltene liegt unter „Verbessern“.
  const isGear = it => it.k !== 'junk' && it.k !== 'bag', cap = t => t[0].toUpperCase() + t.slice(1);
  const itemHead = G.itemHead = (ch, it) => {
    const gear = isGear(it), kind = it.k === 'junk' ? 'Plunder' : it.k === 'bag' ? 'Tasche' : [G.SLOT_N[it.slot] || it.slot, it.k === 'weapon' ? G.WEAP[it.t].tn : it.k === 'armor' && G.ARMOR_SLOTS.includes(it.slot) ? G.ARMOR_N[it.t] : '', it.req > 1 ? `<span class="nw${it.req > ch.level ? ' bad' : ''}">ab Stufe ${it.req}</span>` : ''].filter(Boolean).join(' · ');
    return G.UI.mHead(G.itemIcon(it), G.esc(it.n), kind, gear && it.ilvl ? `<span class="eqlv"><b>${it.ilvl}</b><span class="small muted">iLvl</span></span>` : '', { ic: `qb${it.q}`, tc: `q${it.q}` });
  };
  // Alle Werte eines Teils: [Name, Zahl, Anzeige, wichtig für die Klasse]
  const PCT = { crit: 1, hit: 1, haste: 1 }, statName = k => (G.STAT_N[k] || k).replace(/^%\s/, '');
  const STAT_ORDER = ['str', 'agi', 'sta', 'int', 'spi', 'ap', 'rap', 'sp', 'crit', 'hit', 'haste', 'hp'];
  const vals = (it, w) => {
    const L = {}, st = it.st || {}, add = (k, n, v, t, hi) => { if (v) L[k] = { n, v, t, hi }; };
    if (it.min) { add('dps', 'Waffenschaden/Sek.', (it.min + it.max) / 2 / it.spd, itemDps(it), 1); add('spd', 'Angriffstempo', it.spd, G.dec(it.spd, 1) + ' Sek.'); }
    const a = (it.armor || 0) + (st.armor || 0); add('armor', 'Rüstung', a, G.fmt(a));
    STAT_ORDER.concat(Object.keys(st).filter(k => !STAT_ORDER.includes(k) && k !== 'armor')).forEach(k => add(k, cap(statName(k)), st[k], PCT[k] ? G.dec(st[k], st[k] % 1 ? 1 : 0) + ' %' : G.fmt(st[k] || 0), (w[k] || 0) >= 1.5));
    return L;
  };
  // Wert, der der Klasse nichts bringt (etwa Zaubermacht beim Schurken)
  const idleStat = (k, w) => STAT_ORDER.includes(k) && k !== 'hp' && !(w[k] > 0) && !(k === 'rap' && (w.rdps || 0) >= 2);
  const perkList = p => (p.length ? `<div class="iperks">${p.map(x => `<div>${x}</div>`).join('')}</div>` : '');
  const setBox = (ch, it) => (it.set && G.SET_MAP[it.set] ? `<details class="hint"><summary>Set-Boni: ${G.SET_MAP[it.set].n}</summary>${G.setTooltip(ch, it).replace('<hr>', '')}</details>` : '');
  G.itemTooltip = (ch, it) => {
    const L = [itemHead(ch, it)];
    if (it.k === 'junk') L.push('<div class="small lore">Für Helden wertlos, doch ein Händler zahlt ein paar Münzen.</div>');
    else if (it.k === 'bag') L.push(`<div class="small">Tasche mit ${it.slots} Plätzen</div>`);
    else {
      if (!G.canUseType(ch, it)) L.push(`<div class="offnote bad">✕ ${G.esc(G.CLASSES[ch.cls].n)} kann das nicht tragen</div>`);
      const w = G.weights(ch), use = G.canUseType(ch, it), V = Object.entries(vals(it, w)), nIdle = use ? V.filter(([k]) => idleStat(k, w)).length : 0;
      L.push(`<div class="ictab one">${V.map(([k, x]) => { const c = use && idleStat(k, w) ? 'muted' : x.hi ? 'gold' : ''; return `<span class="${c === 'muted' ? c : ''}">${x.n}</span><b class="${c}">${x.t}</b>`; }).join('')}</div>${nIdle ? '<div class="small muted ictn">Blasse Werte nutzen deinem Helden nicht.</div>' : ''}`, perkList(perks(it, ch)), setBox(ch, it), it.q >= 5 ? '<div class="small lore mt6">Ein Stück, von dem man noch lange in den Tavernen erzählen wird.</div>' : '');
    }
    return `<div class="tt">${L.join('')}</div>`;
  };

  // ---------- Vergleich: angelegtes Teil neben dem angetippten ----------
  // Besonderheiten eines Teils in Kurzform; mit ch ausführlich für die Einzelansicht (Set-Boni stehen dort eigens)
  const perks = (it, ch) => {
    const L = [], lp = it.leg && G.POWER_MAP[it.leg];
    if (lp) L.push(`<span class="q5">🌠 ${lp.d}</span>${ch ? `<div class="small lore">„${lp.lore}“</div>${G.legFull(ch, it, G.slotsFor(ch, it).find(s => ch.eq[s] === it) || G.slotsFor(ch, it)[0]) ? `<div class="small bad">Du trägst schon ${G.LEG_MAX} legendäre Kräfte.</div>` : ''}` : ''}`);
    if (it.proc) L.push(`⚡ ${G.procDesc(it.proc)}`);
    if (it.ench) L.push(`✦ ${G.esc(it.ench.n)}${it.ench.proc ? ': ' + G.procDesc(it.ench.proc) : ch && G.enchDesc ? ': ' + G.enchDesc(it.ench.st) : ''}`);
    if (it.kit) L.push(`🧵 ${G.esc(it.kit.n)}${ch && G.enchDesc ? ': ' + G.enchDesc(it.kit.st) : ''}`);
    if (it.mw && ch) L.push(`<span class="gold">🥇 Meisterwerk${it.mw > 1 ? ` ×${it.mw}` : ''}</span>`);
    const free = (it.sock || []).filter(g => !g).length;
    (it.sock || []).filter(Boolean).forEach(g => L.push(G.isMeta(g.id) ? `👁️ ${G.esc(G.MATS[g.id].n)}: ${G.fxDesc(G.META[g.id].fx)}${metaNote(ch, it)}` : `● ${ch ? G.esc(G.MATS[g.id].n) + ': ' : ''}${Object.entries(g.st).map(([k, v]) => `+${PCT[k] ? G.dec(v, v % 1 ? 1 : 0) + ' %' : v} ${statName(k)}`).join(', ')}`));
    if (free) L.push(`<span class="muted">○ ${free > 1 ? free + ' leere' : 'Leerer'} Sockel</span>`);
    if (it.uniq && G.SAGA_MAP && G.SAGA_MAP[it.uniq]) L.push(`<span class="gold">📖 Einzigartig${ch ? `: Lohn der Saga „${G.esc(G.SAGA_MAP[it.uniq].n)}“` : ''}</span>`);
    if (it.fx) L.push(G.fxDesc(it.fx));
    if (it.up) L.push(`<span class="gold">Aufgewertet +${it.up}</span>`);
    if (it.lock) L.push(`<span class="gold">🔒 Geschützt${ch ? ' vor Verkaufen und Zerlegen' : ''}</span>`);
    return L;
  };
  // Meister-Edelstein, der noch nicht wirkt
  const metaNote = (ch, it) => { if (!ch) return ''; const ms = G.metaState(ch); return ms && ms.active && ch.eq.head === it ? '' : ` <span class="muted">(benötigt ${G.META_NEED} weitere gesockelte Edelsteine${ms ? `, aktuell ${ms.n}` : ''})</span>`; };
  const is2h = it => !!it && it.slot === '2h';
  G.slotName = (ch, it, s) => G.SLOT_N[s] + (/^(ring|trinket)/.test(s) ? ' ' + s.slice(-1) : '');
  // Vorausgewählter Platz: dort, wo das Teil am meisten bringt
  G.cmpSlot = (ch, it) => { const l = openSlots(ch, it); if (l.length < 2) return l[0] || G.slotsFor(ch, it)[0]; const p0 = G.gearPower(ch), g = l.map(s => G.gearGain(ch, it, s, p0)); return l[g.indexOf(Math.max(...g))]; };
  // Das angetippte Teil oben, darunter das angelegte (bei zwei Plätzen beide, antippen wechselt den Vergleich)
  G.itemCompare = (ch, it, s) => {
    const two = is2h(ch.eq.main), at = x => (x === 'off' && two ? ch.eq.main : ch.eq[x]), cur = at(s), swap2h = s === 'off' && two, drop = is2h(it) && ch.eq.off, slots = G.slotsFor(ch, it), w = G.weights(ch);
    const worn = slots.map(x => {
      const c = at(x), p = c ? perks(c) : [], many = slots.length > 1;
      return `<div class="iworn${x === s ? ' on' : ''}"${many ? ` data-act="cmpSlot" data-v="${it.id}|${x}" role="button" aria-pressed="${x === s}"` : ''}>${c ? itemTile(c) : '<span class="eqic itile free">＋</span>'}<span class="eqtx"><span class="small muted">${many ? `${G.slotName(ch, it, x)} · ` : ''}${c ? (many ? 'angelegt' : 'Zurzeit angelegt') : many ? 'frei' : 'Noch nichts angelegt'}</span><br>${c ? `<b class="q${c.q}">${G.esc(c.n)}</b>` : '<b class="muted">Platz ist leer</b>'}${p.length && x === s ? `<span class="small muted iwp2">${p.map(t => `<span>${t}</span>`).join('')}</span>` : ''}</span></div>`;
    }).join('');
    // Wirkung auf den Charakter
    let sum = '';
    try {
      const eq2 = G.eqWith(ch, it, s), v0 = G.gearVals(ch), v1 = G.gearVals(ch, eq2), D = G.gearDiff(v0, v1), S0 = v0.S, S1 = v1.S;
      const f = (v, n) => `<div><b class="${G.pctCls(v)}">${G.pctTxt(v)}</b><span>${n}</span></div>`;
      // Woraus sich Angriff und Verteidigung ergeben: nur, was sich ändert
      const part = (l, n, a, b, F, u) => { const d = b - a; if (Math.abs(d) >= (u ? 0.05 : 0.5)) l.push(`<span class="nw">${n} <b class="${d > 0 ? 'good' : 'bad'}">${d > 0 ? '+' : '−'}${F(Math.abs(d))}${u || ''}</b></span>`); };
      const P = part, d1 = v => G.dec(v, 1), cast = G.CLASSES[ch.cls].caster && !S0.form && !(ch.cls === 'shaman' && G.spec(ch) === 1), M = k => [S0.mod[k] || 0, S1.mod[k] || 0], A = [], V = [];
      P(A, 'DPS', v0.off, v1.off, d1);
      if (cast) P(A, 'Zaubermacht', S0.sp, S1.sp, G.fmt); else if (G.CLASSES[ch.cls].ranged) P(A, 'Angriffskraft', S0.rap, S1.rap, G.fmt); else P(A, 'Angriffskraft', S0.ap, S1.ap, G.fmt);
      P(A, 'Kritisch', cast ? S0.scrit : S0.crit, cast ? S1.scrit : S1.crit, d1, ' %'); P(A, 'Treffer', S0.hit, S1.hit, d1, ' %'); P(A, 'Tempo', S0.haste, S1.haste, d1, ' %');
      P(V, 'Gesundheit', S0.hp, S1.hp, G.fmt); P(V, 'Rüstung', S0.armor, S1.armor, G.fmt); P(V, 'Ausweichen', S0.dodge, S1.dodge, d1, ' %'); P(V, 'Lebensentzug', ...M('leechPct'), d1, ' %');
      const extra = [];
      // Waffenart getrennt vom Rest, damit jeder Hinweis nur einmal erscheint
      const wk = v => (v.wrong === '2h' ? 0.95 : v.wrong ? 0.85 : 1), rest = ((v1.more / wk(v1)) / (v0.more / wk(v0)) - 1) * 100;
      if (v1.wrong !== v0.wrong) { const w1 = v1.wrong || v0.wrong; extra.push(`Deine Spielweise ist auf ${w1 === '2h' ? 'eine Zweihandwaffe' : 'einen Schild'} ausgelegt: ${G.pctTxt((wk(v1) / wk(v0) - 1) * 100)} im Gesamtwert.`); }
      if (Math.abs(rest) >= 0.05) extra.push(`Set-Teile, freie Sockel und Boni wie Erfahrung oder Gold: ${G.pctTxt(rest)} im Gesamtwert.`);
      sum = `<div class="keystats n3 icsum">${f(D.off, '⚔️ Angriff')}${f(D.def, '🛡️ Verteidigung')}${f(D.all, 'Gesamt')}</div>
        <div class="small icwhy">${A.length ? `<div>⚔️ ${A.join(' · ')}</div>` : ''}${V.length ? `<div>🛡️ ${V.join(' · ')}</div>` : ''}${extra.map(x => `<div class="muted">${x}</div>`).join('')}</div>`;
    } catch (e) { /* Vorschau optional */ }
    // Werteliste: alt blass, neu farbig mit Pfeil
    const a = cur ? vals(cur, w) : {}, b = vals(it, w), keys = ['dps', 'spd', 'armor'].concat(STAT_ORDER), all = keys.concat(Object.keys(Object.assign({}, a, b)).filter(k => !keys.includes(k))).filter(k => a[k] || b[k]);
    // Werte, die der Klasse nichts bringen (etwa Zaubermacht beim Schurken), stehen blass und ohne Pfeil
    const idle = k => idleStat(k, w), nIdle = all.filter(idle).length;
    const tab = (!cur ? `<div class="ictab one">${all.map(k => `<span class="${idle(k) ? 'muted' : ''}">${b[k].n}</span><b class="${idle(k) ? 'muted' : ''}">${b[k].t}</b>`).join('')}</div>`
      : `<div class="ictab"><i>Werte</i><i>Angelegt</i><i>Neu</i>${all.map(k => { const d = (b[k] ? b[k].v : 0) - (a[k] ? a[k].v : 0), c = idle(k) ? 'muted' : k === 'spd' || Math.abs(d) < 0.05 ? '' : d > 0 ? 'good' : 'bad'; return `<span class="${idle(k) ? 'muted' : ''}">${(a[k] || b[k]).n}</span><span class="muted">${a[k] ? a[k].t : '–'}</span><b class="${c}">${c && c !== 'muted' ? `<small>${d > 0 ? '▲' : '▼'}</small>` : ''}${b[k] ? b[k].t : '–'}</b>`; }).join('')}</div>`)
      + (nIdle ? `<div class="small muted ictn">Blasse Werte nutzen deinem Helden nicht.</div>` : '');
    return `<div class="tt">${itemHead(ch, it)}<div class="iworns">${worn}</div>${sum}${tab}${perkList(perks(it))}
      ${drop ? `<div class="offnote">Dabei wird auch <b class="q${drop.q}">${G.esc(drop.n)}</b> aus der Nebenhand abgelegt.</div>` : swap2h ? '<div class="offnote">Deine Zweihandwaffe wird dabei abgelegt.</div>' : ''}${setBox(ch, it)}</div>`;
  };

  // Startausrüstung
  G.STARTER_CHEST = { cloth: 'Einfache Robe', leather: 'Einfaches Wams', mail: 'Einfaches Kettenhemd', plate: 'Einfache Brustplatte' };
  G.starterGear = ch => {
    const cls = G.CLASSES[ch.cls];
    const wt = { warrior: 'sword1h', paladin: 'mace2h', hunter: 'axe1h', rogue: 'dagger', priest: 'mace1h', shaman: 'mace1h', mage: 'staff', warlock: 'dagger', druid: 'staff' }[ch.cls];
    const w = G.genItem({ ilvl: 2, q: 1, type: wt }); w.n = 'Abgenutzte Startwaffe'; w.req = 1;
    ch.eq.main = w;
    const chest = G.genItem({ ilvl: 1, q: 1, type: 'chest:' + cls.armor }); chest.n = G.STARTER_CHEST[cls.armor]; chest.req = 1;
    ch.eq.chest = chest;
    if (ch.cls === 'hunter') { const b = G.genItem({ ilvl: 2, q: 1, type: 'bow' }); b.n = 'Alter Jagdbogen'; b.req = 1; ch.eq.ranged = b; }
    if (ch.cls === 'rogue') { const d = G.genItem({ ilvl: 2, q: 1, type: 'dagger' }); d.n = 'Rostiger Dolch'; d.req = 1; ch.eq.off = d; }
  };
})(window.G);
