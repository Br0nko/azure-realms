// Erzfeind und Ahnenhalle: Geschichten, die aus dem eigenen Spiel entstehen
(function (G) {
  // ---------- Erzfeind ----------
  // Wer dich besiegt, merkt sich dich. Bosse gehen nicht selbst auf die Jagd, sie schicken einen Handlanger.
  // Höchstens ein Erzfeind je Held; er lauert in den Gebieten und bleibt auch über eine Wiedergeburt hinweg.
  G.NEM = { lv: 5, wait: 300, again: 600, p: 0.05, hp: 3.2, dmg: 1.25, aoe: 0.2, up: 0.1, max: 3 };
  const NAMES = ['Blutzahn', 'Narbe', 'Heldenschreck', 'Knochenbrecher', 'Grabesgruß', 'Schattenfuß', 'Rabenaas', 'Eisenklaue', 'Kaltherz', 'Nachtmahr', 'Aschenauge', 'Witwenmacher'];
  const HELLO = ['„Da bist du ja. Ich habe auf dich gewartet.“', '„Du lebst noch? Das lässt sich ändern.“', '„Diesmal steht niemand auf, um dich zu holen.“', '„Dein Name war schnell vergessen. Dein Gesicht nicht.“'];
  const TRIUMPH = ['„Bleib liegen. Das steht dir.“', '„Erzähl ihnen, wer das war.“', '„Beim nächsten Mal strengst du dich an, ja?“'];
  const FALL = ['„Nicht … du …“', '„Dann sind wir wohl quitt.“', '„Gut. Endlich ein würdiges Ende.“'];
  const now = () => G.acc.stats.time || 0;
  // Nach einer Niederlage: neuer Erzfeind oder der alte triumphiert
  G.nemLost = (ch, m) => {
    if (!m || ch.level < G.NEM.lv) return;
    if (m.nem) {
      const N = ch.nem; if (!N) return;
      N.w++; N.t = now() + G.NEM.again;
      G.log(`👿 <b>${N.n}</b>: <span class="lore">${G.pick(TRIUMPH)}</span>`, 'hurt', 'imp');
      return;
    }
    if (ch.nem || m.tower || m.delve || m.saga || m.enc) return;
    const boss = m.boss || m.questBoss, Z = G.ZONE_MAP[ch.loc.id], pool = !boss ? [m.n] : C().run ? C().run.d.trash : Z ? Z.mobs : null;
    if (!pool || !pool.length) return;
    ch.nem = { n: G.pick(NAMES), of: G.pick(pool), by: boss ? m.n : '', w: 1, t: now() + G.NEM.wait };
    G.log(boss ? `👿 ${G.esc(m.n)} schickt dir jemanden nach: <b>${ch.nem.n}</b>, ${G.esc(ch.nem.of)}. Er wird dich finden.` : `👿 ${G.esc(m.n)} merkt sich dein Gesicht und nennt sich nun <b>${ch.nem.n}</b>. Ihr seht euch wieder.`, 'hurt', 'imp');
  };
  const C = () => G.C;
  // Lauert er jetzt? Nur in Gebieten und erst nach etwas Spielzeit
  G.nemReady = ch => !!ch.nem && ch.level >= G.NEM.lv && now() >= ch.nem.t;
  G.nemMob = (ch, L, hz) => {
    const N = ch.nem, V = G.NEM, x = 1 + V.up * Math.min(V.max, N.w - 1);
    const m = G.makeMob(N.n, L, { elite: 1, long: 0.5, hp: V.hp * x * hz.hp, dmg: V.dmg * x * hz.dmg, xp: 5 * hz.xp, money: 10 * hz.money, mech: { enrage: 90, aoe: V.aoe, phase: false } });
    m.nem = 1; m.of = N.of; m.magic = G.isMagic(N.of);
    G.log(`👿 <b>${N.n}</b> stellt sich dir in den Weg: <span class="lore">${G.pick(HELLO)}</span>`, 'lvl', 'imp');
    G.notify && G.notify('Dein Erzfeind ist da', N.n);
    return m;
  };
  // Revanche geglückt: das beste von drei Teilen, mindestens blau (auf 60 mit Glück episch)
  G.nemWin = ch => {
    const N = ch.nem; if (!N) return;
    const L = ch.level, max = L >= G.MAX_LEVEL, q = L < 10 ? 2 : max && G.chance(0.25) ? 4 : 3, il = L + 3 + 2 * (ch.prestige || 0);
    const l = [0, 1, 2].map(() => G.genItem({ ilvl: il, q, cls: ch.cls })).sort((a, b) => G.itemScore(ch, b) - G.itemScore(ch, a));
    ch.nem = null; ch.nemN = (ch.nemN || 0) + 1; G.stat('nem', 1);
    G.log(`👿 <b>${N.n}</b> ist besiegt: <span class="lore">${G.pick(FALL)}</span> Du nimmst dir, was dir zusteht.`, 'lvl', 'imp');
    G.gainItem(ch, l[0]);
    if (!G.quiet && G.UI && G.UI.toast) G.UI.toast(`Revanche! ${N.n} ist besiegt.`);
  };

  // ---------- Ahnenhalle ----------
  // Jede Wiedergeburt hinterlässt ein Bild des früheren Lebens. Reine Erinnerung, ohne Bonus.
  G.HALL_MAX = 60;
  const deed = ch => {
    const F = ch.dfirst || {}, r = G.RAIDS.filter(d => F[d.id]).pop(), d = G.DUNGEONS.filter(x => F[x.id]).pop();
    if (ch.lifeN > 0) return `Heroisch +${ch.lifeN} bezwungen`;
    if (r) return `${r.bosses[r.bosses.length - 1]} besiegt`;
    if (d) return `${d.n} bezwungen`;
    return `Stufe ${G.MAX_LEVEL} erreicht`;
  };
  const bestItem = ch => {
    const l = Object.values(ch.eq).filter(Boolean).sort((a, b) => b.q - a.q || b.ilvl - a.ilvl)[0];
    return l ? { n: l.n, q: l.q, il: l.ilvl } : null;
  };
  // Vor dem Zurücksetzen aufrufen. Leben, die vor v101 begannen, haben keine eigene Zählung (Spielzeit und bei Wiedergeborenen die Siege fehlen dann)
  G.hallAdd = ch => {
    const H = G.acc.hall || (G.acc.hall = []), done = Object.keys((ch.saga && ch.saga.done) || {});
    H.push({
      n: ch.name, c: ch.cls, r: ch.race, no: (ch.prestige || 0) + 1, t: Date.now(), dur: Math.round(ch.lifeT || 0), k: ch.lifeK >= 0 ? (ch.kills || 0) - ch.lifeK : ch.prestige ? -1 : ch.kills || 0,
      d: deed(ch), it: bestItem(ch), s: done.map(id => id + ':' + ((G.acc.sagaLast || {})[id] || 'a')), nem: ch.nemN || 0
    });
    if (H.length > G.HALL_MAX) H.splice(0, H.length - G.HALL_MAX);
    ch.lifeT = 0; ch.lifeK = ch.kills || 0; ch.lifeN = 0; ch.nemN = 0;
  };
  // Saga-Entscheidung eines Bildes als Text
  G.hallSaga = k => {
    const [id, p] = k.split(':'), S = G.SAGA_MAP[id], x = S && S.steps.find(s => s.k === 'pick'), o = x && x.o.find(y => y.v === p);
    return S ? { i: S.i, n: S.n, t: o ? o.t : '' } : null;
  };
})(window.G);
