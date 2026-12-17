// Heldensagen: lange, freiwillige Questreihen über mehrere Orte, mit Entscheidungen und einzigartigem Lohn
(function (G) {
  const mod = k => (((G.S && G.S.mod[k]) || 0) / 100);

  // Schritte: go (hinreisen), kill (Gegner besiegen), drop (Fundstücke sammeln), dun (Boss in einem Dungeon),
  // mats (Rohstoffe abgeben), pick (Entscheidung), foe (eigener Gegner, erscheint auf Wunsch).
  // p: Schritt gilt nur auf diesem Weg. x: Erzählung zu Beginn des Schritts
  G.SAGAS = [
    { id: 'karawane', n: 'Die verschwundene Karawane', i: '🐪', lv: 14, L: 20, slot: 'back',
      rw: { a: { n: 'Mantel der Karawanenmeisterin', fx: { goldPct: 12, travelPct: 15 } }, b: { n: 'Rotkralles Jagdumhang', fx: { bossPct: 10, killHealPct: 4 } } },
      steps: [
        { k: 'go', z: 'kupfer', d: 'Reise in die Kupferhügel', x: 'Händlerin Elsa wartet in den Kupferhügeln auf ihre Karawane. Seit drei Tagen fehlt von ihr jede Spur.' },
        { k: 'drop', z: 'kupfer', m: 'Banditen-Späher', it: 'Zerrissener Frachtbrief', n: 12, q: 0.4, d: 'Nimm den Banditen-Spähern die Frachtbriefe ab', x: 'Elsa erkennt die Zeichen am Wegrand: Banditen. Ihre Späher tragen die Frachtbriefe bei sich.' },
        { k: 'kill', z: 'kupfer', m: 'Gnoll-Krieger', n: 50, d: 'Treibe die Gnoll-Krieger von der Handelsstraße', x: 'Die Briefe verraten, dass die Banditen Gnolle bezahlen, um Spuren zu verwischen.',
          alt: { 'krone:b': { n: 35, x: 'Die Briefe verraten, dass die Banditen Gnolle bezahlen. Doch der Ruf der entfesselten Frostkrone eilt dir voraus, und viele Gnolle zögern.' } } },
        { k: 'pick', d: 'Wohin folgst du der Spur?', x: 'Die Spur teilt sich. Wagenräder führen in den Dämmerforst, Blut in die Kohleschächte.', o: [
          { t: 'Den Wagen folgen', d: 'Die Händler lebend finden', v: 'a', x: 'Du folgst den Rädern. Vielleicht lebt noch jemand.' },
          { t: 'Dem Blut folgen', d: 'Die Bande zur Rechenschaft ziehen', v: 'b', x: 'Wer das getan hat, soll dafür büßen.' }] },
        { k: 'go', z: 'daemmer', p: 'a', d: 'Folge den Wagenspuren in den Dämmerforst' },
        { k: 'kill', z: 'daemmer', m: 'Worg', n: 50, p: 'a', d: 'Halte die Worge vom Versteck der Händler fern', x: 'Im Unterholz kauern Elsas Leute, verletzt, aber am Leben. Worge kreisen um das Versteck.' },
        { k: 'mats', t: 2, g: { cloth: 12, herb: 8 }, p: 'a', d: 'Bringe Stoff und Heilkräuter für Verbände', x: 'Die Verletzten brauchen Verbände und Kräuter gegen das Wundfieber.' },
        { k: 'dun', dg: 'kohle', b: 0, p: 'b', d: 'Stelle Vorarbeiter Grimmbart in den Kohleschächten', x: 'Die Blutspur endet an den Kohleschächten. Der Vorarbeiter dort steckt mit der Bande unter einer Decke.' },
        { k: 'dun', dg: 'kohle', b: 2, p: 'b', d: 'Bezwinge Kapitän Kohlenherz, den Hehler der Bande', x: 'Grimmbart verrät, wer die Ware weiterverkauft: Kapitän Kohlenherz, tief in den Schächten.' },
        { k: 'go', z: 'daemmer', p: 'b', d: 'Folge dem Anführer in den Dämmerforst', x: 'Kohlenherz gesteht: Der Anführer versteckt sich mit dem Rest der Beute im Dämmerforst.' },
        { k: 'foe', z: 'daemmer', f: 'Bandenführer Rotkralle', d: 'Stelle Bandenführer Rotkralle', x: 'Rotkralle hat dich kommen sehen. Er wartet auf einer Lichtung, die Klinge schon gezogen.' },
        { k: 'go', z: 'kupfer', d: 'Kehre zu Elsa in die Kupferhügel zurück', x: 'Die Bande ist zerschlagen. Elsa wartet auf Nachricht.' }
      ] },
    { id: 'sirene', n: 'Das Lied der Sirene', i: '🐚', lv: 24, L: 32, slot: 'neck',
      rw: { a: { n: 'Gezeitenamulett', fx: { secondWind: 20, hpPct: 4 } }, b: { n: 'Träne der Sirene', fx: { critHastePct: 12, critAdd: 2 } } },
      steps: [
        { k: 'go', z: 'sturm', d: 'Reise zur Sturmküste', x: 'An der Sturmküste verschwinden Fischer. Nachts hört man ein Lied über dem Wasser, und am Morgen fehlt wieder ein Boot.' },
        { k: 'kill', z: 'sturm', m: 'Piraten-Matrose', n: 50, d: 'Befrage die Piraten auf deine Art', x: 'Die Piraten wissen mehr, als sie zugeben. Vielleicht reden sie, wenn genug von ihnen am Boden liegen.',
          alt: { 'karawane:b': { n: 30, x: 'Rotkralles Ende hat sich bis an die Küste herumgesprochen. Viele Piraten reden schon, bevor du die Klinge ziehst.' } } },
        { k: 'drop', z: 'sturm', m: 'Sirene der Tiefe', it: 'Perlmuttschuppe', n: 12, q: 0.4, d: 'Sammle Perlmuttschuppen der Sirenen', x: 'Ein Pirat verrät: Die Sirenen der Tiefe singen für eine Königin. Ihre Schuppen tragen noch einen Rest ihres Zaubers.' },
        { k: 'go', z: 'klagen', d: 'Bring die Schuppen in den Sumpf der Klagen', x: 'Nur eine Kräuterkundige im Sumpf der Klagen weiß, wie man sich gegen den Gesang schützt.' },
        { k: 'drop', z: 'klagen', m: 'Giftlurch', it: 'Giftdrüse', n: 10, q: 0.45, d: 'Sammle Giftdrüsen für einen Trank gegen den Gesang' },
        { k: 'pick', d: 'Wie trittst du der Sirenenkönigin entgegen?', x: 'Der Trank ist fertig. Er macht taub für das Lied, aber auch für die Rufe der Gefangenen in der Bucht.', o: [
          { t: 'Den Trank trinken', d: 'Sicher vor dem Lied', v: 'a', x: 'Stille legt sich über dich. Kein Lied wird dich mehr rufen.' },
          { t: 'Mit offenen Ohren gehen', d: 'Die Gefangenen hören und befreien', v: 'b', x: 'Du gießt den Trank in den Sand. Du willst hören, wer um Hilfe ruft.' }] },
        { k: 'kill', z: 'sturm', m: 'Schlangenkrieger', n: 50, p: 'a', d: 'Kämpfe dich durch die Schlangenkrieger zur Bucht', x: 'Taub für alles stürmst du die Küste. Die Schlangenkrieger bewachen den Weg zur Bucht.' },
        { k: 'dun', dg: 'klingen', b: 2, p: 'b', d: 'Bezwinge Aufseher Kalgor im Klingenverlies', x: 'Die Rufe führen dich ins Klingenverlies. Dort verkauft Aufseher Kalgor die Gefangenen an die Sirenen.' },
        { k: 'mats', t: 3, g: { ore: 10, cloth: 15 }, d: 'Bringe Erz und Stoff für Nägel und Segel', x: 'Ein alter Fischer leiht dir sein Boot, doch es braucht neue Nägel und ein Segel.',
          alt: { 'karawane:a': { g: { ore: 5, cloth: 8 }, x: 'Händlerin Elsa hat von deiner Reise gehört. Ihre Karawane bringt die Hälfte der Nägel und des Segeltuchs.' } } },
        { k: 'foe', z: 'sturm', f: 'Die Sirenenkönigin', d: 'Stelle die Sirenenkönigin in ihrer Bucht', x: 'Das Boot gleitet in die Bucht. Auf einem Felsen erhebt sich die Königin und beginnt zu singen.' }
      ] },
    { id: 'eid', n: 'Asche und Eid', i: '🔥', lv: 33, L: 42, slot: 'ring', epi: { k: 'foe', z: 'schwarz', f: 'Der wiedergekehrte Aschenprophet' },
      rw: { a: { n: 'Eidring der Gnade', fx: { lowHpDrPct: 15, guardCh: 8 } }, b: { n: 'Aschenring des Urteils', fx: { ignitePct: 15, woundPct: 8 } } },
      steps: [
        { k: 'go', z: 'schwarz', d: 'Reise in die Schwarzfels-Öde', x: 'Ein sterbender Paladin drückt dir sein Schwert in die Hand. Er hat geschworen, das Kloster der Asche zu Fall zu bringen. Nun ist es dein Eid.' },
        { k: 'kill', z: 'schwarz', m: 'Schwarzfels-Kultist', n: 55, d: 'Zerschlage die Kultisten, die das Kloster versorgen',
          alt: { 'sirene:b': { n: 35, x: 'Die Gefangenen, die du aus der Bucht der Sirene befreit hast, kämpfen jetzt an deiner Seite.' } } },
        { k: 'drop', z: 'schwarz', m: 'Glutelementar', it: 'Glühender Kern', n: 12, q: 0.4, d: 'Sammle glühende Kerne für das Siegel des Ordens', x: 'Die Tore des Klosters öffnen sich nur dem Siegel des Ordens. Es wird aus der Glut der Elementare geschmiedet.',
          alt: { 'sirene:a': { n: 8, x: 'Die Tore öffnen sich nur dem Siegel des Ordens. Ein Rest des Tranks gegen den Sirenengesang schützt dich vor der Glut, so kommst du näher an die Elementare heran.' } } },
        { k: 'dun', dg: 'kloster', b: 1, d: 'Bezwinge Hochinquisitorin Ilsa im Kloster der Asche' },
        { k: 'pick', d: 'Was geschieht mit Ilsa?', x: 'Ilsa fleht um Gnade. Sie kennt den Weg zum Propheten, doch sie hat viele Unschuldige brennen lassen.', o: [
          { t: 'Gnade gewähren', d: 'Ein Eid schützt, wer sich ergibt', v: 'a', x: 'Du senkst die Klinge. Ilsa soll büßen, nicht sterben.' },
          { t: 'Das Urteil vollstrecken', d: 'Asche zu Asche', v: 'b', x: 'Das Schwert des Paladins fällt. Den Weg zum Propheten findest du auch allein.' }] },
        { k: 'mats', t: 3, g: { meat: 12, herb: 10, cloth: 10 }, p: 'a', d: 'Versorge das Lager der Büßer mit Essen, Kräutern und Decken', x: 'Ilsa führt ihre früheren Anhänger in ein Büßerlager. Sie brauchen Vorräte, um den Winter zu überstehen.' },
        { k: 'kill', z: 'schwarz', m: 'Ogerschläger', n: 50, p: 'a', d: 'Schütze das Büßerlager vor den Ogerschlägern' },
        { k: 'kill', z: 'schwarz', m: 'Steinwächter', n: 55, p: 'b', d: 'Brich durch die Steinwächter zum Geheimgang', x: 'Ohne Ilsa bleibt nur der alte Geheimgang. Steinwächter versperren den Weg.' },
        { k: 'drop', z: 'schwarz', m: 'Basiliskenjäger', it: 'Aschenschlüssel', n: 10, q: 0.4, p: 'b', d: 'Nimm den Basiliskenjägern die Aschenschlüssel ab' },
        { k: 'dun', dg: 'kloster', b: 3, d: 'Bezwinge den Aschenpropheten', x: 'Der Weg ist frei. Im tiefsten Saal des Klosters wartet der Aschenprophet.' },
        { k: 'go', z: 'schwarz', d: 'Bring das Schwert zum Grab des Paladins', x: 'Der Eid ist erfüllt. Das Schwert gehört an das Grab seines Herrn.' }
      ] },
    { id: 'titan', n: 'Das Herz des Titanen', i: '🗿', lv: 42, L: 50, slot: 'trinket',
      rw: { a: { n: 'Versiegeltes Titanenherz', fx: { openShieldPct: 15, armorPct: 10 } }, b: { n: 'Splitter des Titanenherzens', fx: { splashPct: 15, packPct: 8 } } },
      steps: [
        { k: 'go', z: 'smaragd', d: 'Reise in die Smaragdwildnis', x: 'Forscherin Ysolde hat in der Wildnis eine Steintafel gefunden. Sie spricht von einem Herz, das unter den Ruinen von Uldarin schlägt.' },
        { k: 'drop', z: 'smaragd', m: 'Dschungeltroll', it: 'Tafelbruchstück', n: 12, q: 0.4, d: 'Nimm den Dschungeltrollen die Bruchstücke der Tafel ab', x: 'Die Trolle haben die Tafel zerschlagen und die Stücke als Talismane verteilt.',
          alt: { 'eid:a': { n: 6, x: 'Die Trolle haben die Tafel zerschlagen. Ilsa, die du verschont hast, kennt ihre Stämme und verrät dir, wer die meisten Bruchstücke trägt.' } } },
        { k: 'kill', z: 'smaragd', m: 'Raptor-Alpha', n: 50, d: 'Sichere das Lager der Forscher vor den Raptoren' },
        { k: 'go', z: 'wueste', d: 'Folge der Karte in die Sengende Wüste', x: 'Zusammengesetzt zeigt die Tafel eine Karte. Der Eingang liegt unter dem Sand der Sengenden Wüste.' },
        { k: 'kill', z: 'wueste', m: 'Staubteufel', n: 55, d: 'Bändige die Staubteufel, die den Eingang verwehen',
          alt: { 'eid:b': { n: 40, x: 'Die Wüstenvölker haben vom Urteil über Ilsa gehört. Sie fürchten dich und helfen dir, den Eingang freizulegen.' } } },
        { k: 'dun', dg: 'uldarin', b: 2, d: 'Bezwinge Titanenwächter Orrun in den Ruinen von Uldarin', x: 'Der Eingang ist frei. Tief in Uldarin bewacht Titanenwächter Orrun die letzte Tür.' },
        { k: 'pick', d: 'Was wird aus dem Herz des Titanen?', x: 'Vor dir schlägt das Herz des Titanen. Ysolde will seine Kraft bewahren, die Wüstenvölker wollen es für immer zerstören.', o: [
          { t: 'Das Herz versiegeln', d: 'Seine Kraft soll schützen', v: 'a', x: 'Ihr legt das Herz in Ketten aus Runen. Es schlägt ruhiger.' },
          { t: 'Das Herz zerschlagen', d: 'Seine Splitter sollen kämpfen', v: 'b', x: 'Ein Schlag, und das Herz zerspringt. Die Splitter glühen noch lange.' }] },
        { k: 'mats', t: 4, g: { ore: 16, herb: 10 }, d: 'Bringe Erz und Kräuter für die Arbeit am Herzen', x: 'Ysolde braucht Metall für die Fassung und Kräuter für die Tinktur, die das Herz beruhigt.' },
        { k: 'foe', z: 'wueste', f: 'Erwachter Sandkoloss', d: 'Stelle den erwachten Sandkoloss', x: 'Die Wüste bebt. Etwas Altes hat bemerkt, was mit dem Herzen geschehen ist.' }
      ] },
    { id: 'pakt', n: 'Der Seuchenpakt', i: '☣️', lv: 50, L: 58, slot: 'ring',
      rw: { a: { n: 'Siegelring des Überläufers', fx: { killHealPct: 6, hpRegPct: 1 } }, b: { n: 'Ring des Pestbrechers', fx: { woundPct: 10, leechPct: 3 } } },
      steps: [
        { k: 'go', z: 'asche', d: 'Reise in die Aschenlande', x: 'Ein Kultist läuft zu dir über. Er schwört, dass Dämonen und Seuchenfürsten einen Pakt geschlossen haben.' },
        { k: 'kill', z: 'asche', m: 'Dämonenkultist', n: 55, d: 'Lichte die Reihen der Dämonenkultisten' },
        { k: 'drop', z: 'asche', m: 'Teufelswache', it: 'Siegel des Paktes', n: 12, q: 0.4, d: 'Erbeute die Siegel der Teufelswachen', x: 'Jede Teufelswache trägt ein Siegel des Paktes. Mit genug davon lässt sich der Pakt brechen.' },
        { k: 'pick', d: 'Wie dringst du in die Verseuchten Lande ein?', x: 'Der Überläufer will dich als Kultist verkleidet einschleusen. Oder du gehst mit offenem Visier.', o: [
          { t: 'Sich einschleusen lassen', d: 'List und Geduld', v: 'a', x: 'Du ziehst die Kutte über. Sie riecht nach Asche und Fäulnis.' },
          { t: 'Offen angreifen', d: 'Feuer und Stahl', v: 'b', x: 'Du verbrennst die Kutte. Sie sollen sehen, wer kommt.' }] },
        { k: 'mats', t: 5, g: { herb: 12, meat: 10 }, p: 'a', d: 'Besorge Kräuter und Fleisch als Opfergaben', x: 'Wer zum Kult gehört, bringt Gaben. Ohne sie fällt die Tarnung sofort auf.',
          alt: { 'titan:a': { g: { herb: 6, meat: 5 }, x: 'Wer zum Kult gehört, bringt Gaben. Ysolde schickt dir ein Amulett aus dem versiegelten Titanenherz, es lässt dich unauffällig wirken. Du brauchst nur halb so viele Gaben.' } } },
        { k: 'go', z: 'seuche', p: 'a', d: 'Schleiche dich in die Verseuchten Lande' },
        { k: 'drop', z: 'seuche', m: 'Kultist der Verdammten', it: 'Geheime Weisung', n: 10, q: 0.4, p: 'a', d: 'Stiehl die geheimen Weisungen der Kultisten' },
        { k: 'go', z: 'seuche', p: 'b', d: 'Marschiere in die Verseuchten Lande' },
        { k: 'kill', z: 'seuche', m: 'Leichenkoloss', n: 55, p: 'b', d: 'Brich die Wacht der Leichenkolosse',
          alt: { 'titan:b': { n: 35, x: 'Ein Splitter des Titanenherzens glüht in deiner Hand. Die Leichenkolosse weichen vor ihm zurück.' } } },
        { k: 'dun', dg: 'tempel', b: 1, d: 'Entreiße Hohepriester Zhal den zweiten Paktbrief', x: 'Der Pakt hat zwei Hälften. Die zweite hütet Hohepriester Zhal im Versunkenen Tempel.' },
        { k: 'foe', z: 'seuche', f: 'Seuchenfürst Morvath', d: 'Stelle Seuchenfürst Morvath', x: 'Mit beiden Hälften des Paktes in der Hand forderst du den Seuchenfürsten heraus.' }
      ] },
    { id: 'krone', n: 'Die Krone der Frostkönigin', i: '👑', lv: 60, L: 66, slot: 'head',
      rw: { a: { n: 'Frostkrone der Gnade', fx: { bossDrPct: 10, magicDrPct: 10 } }, b: { n: 'Frostkrone des Zorns', fx: { bossPct: 12, cdrPct: 8 } } },
      steps: [
        { k: 'go', z: 'winter', d: 'Reise zum Winterhauch-Gipfel', x: 'Die Frostkönigin ist gefallen, doch ihre Krone ist verschwunden. Wer sie trägt, gebietet dem ewigen Winter.' },
        { k: 'kill', z: 'winter', m: 'Frostriese', n: 60, d: 'Brich die Wacht der Frostriesen',
          alt: { 'pakt:a': { n: 40, x: 'Der Überläufer, der dich in den Seuchenkult geschleust hat, kennt auch die Wachwechsel der Frostriesen.' } } },
        { k: 'drop', z: 'winter', m: 'Eiselementar', it: 'Splitter ewigen Eises', n: 14, q: 0.35, d: 'Sammle Splitter ewigen Eises', x: 'Die Splitter zeigen dir, wohin die Krone gebracht wurde: in die Nekropole Frostweh.',
          alt: { 'pakt:b': { n: 9, x: 'Seit du den Seuchenpakt offen gebrochen hast, zerfallen die Eiselementare schneller. Ihre Splitter zeigen dir den Weg nach Frostweh.' } } },
        { k: 'dun', dg: 'frostweh', b: 2, d: 'Bezwinge Erzlich Valgorath in der Nekropole Frostweh', x: 'Erzlich Valgorath will mit der Krone ein Heer aus Eis und Knochen erschaffen.' },
        { k: 'pick', d: 'Was tust du mit der Krone?', x: 'Die Krone liegt vor dir, kalt wie der Tod. Du kannst ihre Macht bändigen oder entfesseln.', o: [
          { t: 'Die Macht bändigen', d: 'Schutz vor Zauber und Bossen', v: 'a', x: 'Du legst die Hand auf das Eis und zwingst die Kälte zur Ruhe.' },
          { t: 'Die Macht entfesseln', d: 'Zorn gegen Bosse', v: 'b', x: 'Du lässt die Kälte frei. Sie gehorcht, aber sie ist hungrig.' }] },
        { k: 'dun', dg: 'schwarzspitze', b: 3, d: 'Hole Drachenglut: Bezwinge Oberanführer Skarg', x: 'Nur Drachenglut kann die Krone neu schmieden. Oberanführer Skarg hütet sie in der Schwarzfelsspitze.' },
        { k: 'mats', t: 5, g: { ore: 20, cloth: 12 }, d: 'Bringe Erz und Stoff für die Schmiede', x: 'Der Schmied braucht Thorium für die Krone und Runenstoff, um sie zu bergen.' },
        { k: 'foe', z: 'winter', f: 'Geist der Frostkönigin', d: 'Stelle den Geist der Frostkönigin', x: 'Als die Krone im Feuer liegt, heult der Wind auf. Die Königin will zurück, was ihr gehört.' }
      ] }
  ];
  G.SAGA_MAP = {}; G.SAGAS.forEach(S => { G.SAGA_MAP[S.id] = S; });
  G.SAGA_RAW = ['ore', 'herb', 'cloth', 'meat', 'fish'];

  // Zustand: je Charakter und Leben; der dauerhafte Bonus gilt für alle Helden
  G.sagaSt = ch => ch.saga || (ch.saga = { on: null, s: {}, done: {} });
  const sOf = (ch, id) => { const A = G.sagaSt(ch); return A.s[id] || (A.s[id] = { i: 0, p: 0 }); };
  // Echos: frühere Entscheidungen verändern einzelne Schritte. Festgehalten beim Beginn der Saga
  const list = (S, path, e) => S.steps.filter(x => !x.p || x.p === path).map(x => {
    const k = x.alt && e && e.find(k => x.alt[k]);
    return k ? Object.assign({}, x, x.alt[k], { echo: k }) : x;
  });
  G.sagaEchoes = () => Object.entries((G.acc && G.acc.sagaLast) || {}).map(([id, p]) => id + ':' + p);
  // Text zu einem Echo: welche Wahl in welcher Saga hier nachwirkt
  G.sagaEchoTxt = k => { const [id, p] = k.split(':'), S = G.SAGA_MAP[id], o = S && S.steps.find(x => x.k === 'pick').o.find(o => o.v === p); return S && o ? `Folge deiner Wahl in „${S.n}“: ${o.t}` : ''; };
  // Echos, die eine noch nicht begonnene Saga beeinflussen würden
  G.sagaEchoFor = S => { const e = G.sagaEchoes(); return [...new Set(S.steps.filter(x => x.alt).flatMap(x => Object.keys(x.alt)).filter(k => e.includes(k)))]; };
  G.sagaSteps = (ch, S) => { const st = G.sagaSt(ch).s[S.id] || {}; return list(S, st.path || 'a', st.e); };
  G.sagaCur = ch => {
    const A = G.sagaSt(ch), S = A.on && G.SAGA_MAP[A.on]; if (!S) return null;
    const st = sOf(ch, S.id), L = list(S, st.path || 'a', st.e), x = L[st.i];
    return x ? { S, st, x, i: st.i, n: L.length } : null;
  };
  // Erzählung zum aktuellen Schritt: die jüngste bis hierher
  G.sagaStory = c => { const L = list(c.S, c.st.path || 'a', c.st.e); for (let i = c.i; i >= 0; i--) if (L[i].x) return L[i].x; return ''; };
  G.sagaNeed = x => (x.k === 'kill' || x.k === 'drop' ? x.n : x.k === 'mats' ? Object.values(x.g).reduce((a, b) => a + b, 0) : 1);
  // Rohstoffe für eine Abgabe: bestimmte Arten ab der verlangten Stufe. Woher sie kommen, steht dabei
  G.SAGA_MAT = { ore: ['Erz', '⛏️', 'Bergbau, Tiefe Stollen, Begegnungen'], herb: ['Kräuter', '🌿', 'Kräuterkunde, Tiefe Stollen, Begegnungen'], cloth: ['Stoff', '🧵', 'Humanoide Gegner, Tiefe Stollen'], meat: ['Fleisch', '🍖', 'Tiere, Tiefe Stollen'] };
  G.sagaHaveK = (x, p) => { let n = 0; for (let t = x.t; t <= 5; t++) n += G.acc.mats[p + t] || 0; return n; };
  G.sagaHave = x => Object.entries(x.g).reduce((a, [p, k]) => a + Math.min(k, G.sagaHaveK(x, p)), 0);
  // Welche Wege einer Saga schon vollendet wurden (über alle Leben)
  G.sagaGot = (id, p) => !!((G.acc.sagaPath || {})[id] || {})[p];
  G.sagaDone = (ch, id) => !!G.sagaSt(ch).done[id];
  
  G.sagaStart = (ch, id) => {
    const S = G.SAGA_MAP[id], A = G.sagaSt(ch); if (!S) return 'Unbekannte Saga.';
    if (ch.level < S.lv) return `Ab Stufe ${S.lv}.`;
    if (A.done[id]) return 'In diesem Leben schon vollendet.';
    const was = A.on && A.on !== id && G.SAGA_MAP[A.on];
    if (!A.s[id]) sOf(ch, id).e = G.sagaEchoes();
    A.on = id; const c = G.sagaCur(ch), fresh = c.i === 0 && !c.st.p;
    G.log(`📖 <b>${S.n}</b>${fresh ? ' beginnt' : ' geht weiter'}. ${G.esc(G.sagaStory(c))}`, 'lvl', 'imp');
    if (was) G.log(`📖 ${was.n} ruht, dein Fortschritt bleibt.`, 'sys', 'min');
    G.sagaArrive(ch); G.save(); G.dirty(); return null;
  };
  G.sagaPause = ch => { const A = G.sagaSt(ch); if (A.on) G.log(`📖 ${G.SAGA_MAP[A.on].n} ruht. Dein Fortschritt bleibt.`, 'sys', 'min'); A.on = null; G.C && (G.C.sagaFoe = null); G.save(); G.dirty(); };

  // Lohn je Schritt: etwa so viel wie sechs passende Siege
  const stepPay = (ch, x) => {
    if (x.k === 'go' || x.k === 'pick') return '';
    const xp = Math.round(G.mobXp(ch.level, ch.level) * 6 * (1 + mod('xpPct'))), gold = Math.round(G.mobMoney(ch.level) * 8 * (1 + mod('goldPct')));
    G.acc.money += gold; G.stat('gold', gold); if (G.C) G.C.ses.money += gold;
    if (xp > 0) G.gainXp(ch, xp);
    return ` +${G.money(gold)}${xp > 0 ? `, +${G.fmt(xp)} EP` : ''}`;
  };
  const advance = (ch, c) => {
    const pay = stepPay(ch, c.x);
    c.st.i++; c.st.p = 0;
    const nx = G.sagaCur(ch);
    if (!nx) return finish(ch, c.S, c.st);
    G.log(`📖 ${c.S.n}: ${c.x.k === 'go' ? 'angekommen.' : 'Schritt geschafft.'}${pay}${nx.x.x ? ` ${G.esc(nx.x.x)}` : ''} <b>Nächstes Ziel: ${G.esc(nx.x.d)}.</b>`, 'lvl', 'imp');
    if (!G.quiet && G.UI && G.UI.toast) G.UI.toast(`📖 ${nx.x.d}`);
    G.sagaArrive(ch); G.save(); G.dirty();
  };
  function finish(ch, S, st) {
    const A = G.sagaSt(ch), path = st.path || 'a';
    A.done[S.id] = 1; A.on = null; delete A.s[S.id];
    const xp = ch.level < G.MAX_LEVEL ? Math.round(G.xpNeed(ch.level) * 0.3 * (1 + mod('xpPct'))) : Math.round(G.mobXp(60, 60) * 40);
    const gold = Math.round(G.mobMoney(ch.level) * 60 * (1 + mod('goldPct')));
    G.acc.money += gold; G.stat('gold', gold); if (G.C) G.C.ses.money += gold;
    G.gainRep(G.repFor(ch), 1000);
    const AS = G.acc.saga || (G.acc.saga = {}), first = !AS[S.id];
    AS[S.id] = (AS[S.id] || 0) + 1;
    const AP = G.acc.sagaPath || (G.acc.sagaPath = {}), other = path === 'a' ? 'b' : 'a', R = S.rw[path], fresh = !(AP[S.id] || {})[path];
    (AP[S.id] = AP[S.id] || {})[path] = 1;
    (G.acc.sagaLast = G.acc.sagaLast || {})[S.id] = path;
    const worn = fresh && G.relicGain(ch, S.id + ':' + path);
    G.log(`📖 <b>${S.n}</b> ist vollendet! ${fresh ? `Neues Relikt: <span class="q4">${G.esc(R.n)}</span> (${worn ? 'angelegt' : 'liegt in deiner Reliktsammlung'})` : `Das Relikt <span class="q4">${G.esc(R.n)}</span> besitzt du schon`}. Dazu ${G.money(gold)} und +1.000 Ruf.`, 'lvl', 'imp');
    if (first) G.log(`🌟 Erste Vollendung: +${G.FAME.saga} Ruhm. Auf Stufe ${G.MAX_LEVEL} wartet der Epilog, er stärkt das Relikt.`, 'lvl', 'imp');
    else if (fresh) G.log(`🌟 Zweiter Weg gegangen: +${G.FAME.path2} Ruhm.`, 'lvl', 'imp');
    if (!AP[S.id][other]) G.log(`📖 Der andere Weg bleibt offen: Nach einer Wiedergeburt wartet dort das Relikt <span class="q4">${G.esc(S.rw[other].n)}</span>.`, 'sys');
    G.recalc();
    G.gainXp(ch, xp);
    G.sfx && G.sfx('boss');
    if (!G.quiet && G.UI && G.UI.toast) G.UI.toast(`📖 ${S.n} vollendet!`);
    G.notify && G.notify('Saga vollendet', S.n);
    G.save(); G.dirty();
  }

  // Ankunft am Ziel
  G.sagaArrive = ch => { const c = G.sagaCur(ch); if (c && c.x.k === 'go' && ch.loc.type === 'zone' && ch.loc.id === c.x.z) advance(ch, c); };
  // Nach jedem Sieg
  G.sagaKill = (ch, m) => {
    if (m.saga && m.epi) { G.sagaEpiWin(ch, m); return; }
    const c = G.sagaCur(ch); if (!c) return;
    const x = c.x, here = ch.loc.type === 'zone' && ch.loc.id === x.z;
    let hit = false;
    if (x.k === 'kill' && here && m.n === x.m) hit = true;
    else if (x.k === 'drop' && here && m.n === x.m && G.chance(x.q * (1 + mod('dropPct')))) { hit = true; G.log(`📖 ${G.esc(x.it)} (${c.st.p + 1}/${x.n})`, 'loot'); }
    else if (x.k === 'dun' && G.C.run && G.C.run.d.id === x.dg && m.boss && m.bossIdx === x.b) hit = true;
    else if (x.k === 'foe' && m.saga === c.S.id) hit = true;
    if (!hit) return;
    c.st.p++;
    if (c.st.p >= G.sagaNeed(x)) advance(ch, c); else G.dirty();
  };
  G.sagaGive = ch => {
    const c = G.sagaCur(ch); if (!c || c.x.k !== 'mats') return 'Gerade nichts abzugeben.';
    if (G.sagaHave(c.x) < G.sagaNeed(c.x)) return 'Noch nicht genug Rohstoffe.';
    // Zuerst die niedrigste erlaubte Stufe, damit Wertvolles bleibt
    for (const [p, n] of Object.entries(c.x.g)) { let need = n; for (let t = c.x.t; t <= 5 && need > 0; t++) { const id = p + t, k = Math.min(need, G.acc.mats[id] || 0); if (k > 0) { G.acc.mats[id] -= k; need -= k; } } }
    c.st.p = G.sagaNeed(c.x); advance(ch, c); return null;
  };
  G.sagaPick = (ch, i) => {
    const c = G.sagaCur(ch), o = c && c.x.k === 'pick' && c.x.o[i]; if (!o) return 'Gerade keine Entscheidung.';
    c.st.path = o.v; G.log(`📖 ${G.esc(o.x)}`, 'sys', 'imp'); advance(ch, c); return null;
  };
  // Eigener Gegner: kommt nur, wenn der Spieler ihn ruft
  G.sagaCall = ch => {
    const c = G.sagaCur(ch), C = G.C; if (!c || c.x.k !== 'foe') return 'Gerade kein Gegner zu stellen.';
    if (ch.loc.type !== 'zone' || ch.loc.id !== c.x.z) return `Er wartet in ${G.ZONE_MAP[c.x.z].n}.`;
    if (C.sagaFoe || (C.mob && C.mob.saga)) return 'Er kommt schon.';
    C.sagaFoe = { n: c.x.f, id: c.S.id, l: c.st.l || 0 }; G.dirty(); return null;
  };
  // Jede Niederlage schwächt ihn um 8 % (höchstens 40 %)
  G.sagaWeak = l => Math.min(40, 8 * (l || 0));
  G.sagaFoeMob = (ch, z) => {
    const f = G.C.sagaFoe; G.C.sagaFoe = null;
    if (f.epi) {
      // Gleich stark, egal in welchem Gebiet: Grundwerte wie der Boss eines späten Gebiets
      const b = G.SAGA_EPI.base, k = f.epi - 1, E = G.SAGA_EPI;
      const m = G.makeMob(`${f.n} (Epilog)`, G.MAX_LEVEL + 1, { boss: 1, elite: 1, hp: b.hp * E.hp * (1 + E.hpN * k), dmg: b.dmg * E.dmg * (1 + E.dmgN * k), xp: 6, money: 12, arm: 1.2, mech: { enrage: 90, aoe: 0.24, phase: true } });
      m.saga = f.id; m.epi = f.epi;
      G.log(`📖 <b>${G.esc(f.n)}</b> kehrt zurück, stärker als je zuvor (Epilog ${f.epi}).`, 'lvl', 'imp');
      return m;
    }
    const b = G.zoneBoss(z), L = G.clamp(ch.level + 1, z.lv[0], z.lv[1] + 2), w = 1 - G.sagaWeak(f.l) / 100;
    const m = G.makeMob(f.n, L, { boss: 1, elite: 1, hp: b.hp * 1.15 * w, dmg: b.dmg * w, xp: 5, money: 8, arm: 1.1, mech: { enrage: 80, aoe: ((b.mech && b.mech.aoe) || 0.22) * w, phase: true } });
    m.saga = f.id; G.log(`📖 <b>${G.esc(f.n)}</b> stellt sich dir!${f.l ? ` Er ist von euren Kämpfen noch geschwächt (−${G.sagaWeak(f.l)} %).` : ''}`, 'lvl', 'imp');
    return m;
  };
  G.sagaLost = (ch, m) => { if (m.epi) { G.log(`📖 ${G.esc(m.n)} behauptet sich. Stärke dich und fordere ihn erneut heraus.`, 'sys', 'imp'); return; } const c = G.sagaCur(ch); if (c && c.x.k === 'foe' && m.saga === c.S.id) { c.st.l = (c.st.l || 0) + 1; G.log(`📖 ${G.esc(m.n)} entkommt. Beim nächsten Mal ist er schwächer (−${G.sagaWeak(c.st.l)} %).`, 'sys', 'imp'); } };
  // Gesuchte Gegner zeigen sich am Ort der Saga öfter
  G.sagaMob = ch => { const c = G.sagaCur(ch); return c && (c.x.k === 'kill' || c.x.k === 'drop') && ch.loc.type === 'zone' && ch.loc.id === c.x.z ? c.x.m : null; };
  // Etwas wartet auf den Spieler (Entscheidung, Abgabe, Gegner am Ort)
  G.sagaReady = ch => {
    const c = G.sagaCur(ch); if (!c) return null; const x = c.x;
    if (x.k === 'pick') return 'Entscheidung treffen';
    if (x.k === 'mats' && G.sagaHave(x) >= G.sagaNeed(x)) return 'Rohstoffe abgeben';
    if (x.k === 'foe' && ch.loc.type === 'zone' && ch.loc.id === x.z && !G.C.sagaFoe && !(G.C.mob && G.C.mob.saga)) return `${x.f} stellen`;
    return null;
  };
  // ---------- Epilog: auf Stufe 60 kehrt der Endgegner einer vollendeten Saga zurück und stärkt ihr Relikt ----------
  G.SAGA_EPI = { base: { hp: 7, dmg: 1.8 }, hp: 2.2, hpN: 0.35, dmg: 1.15, dmgN: 0.1 };
  G.sagaEpi = S => S.epi || S.steps.find(x => x.k === 'foe');
  G.sagaEpiOpen = S => !!(G.acc.saga || {})[S.id] && G.relicLv(S.id) < G.RELIC_MAX;
  G.sagaEpiCall = (ch, id) => {
    const S = G.SAGA_MAP[id], C = G.C; if (!S) return 'Unbekannte Saga.';
    if (ch.level < G.MAX_LEVEL) return `Der Epilog öffnet sich auf Stufe ${G.MAX_LEVEL}.`;
    if (!(G.acc.saga || {})[id]) return 'Vollende zuerst die Saga.';
    if (G.relicLv(id) >= G.RELIC_MAX) return 'Das Relikt hat schon die höchste Stufe.';
    const f = G.sagaEpi(S); if (ch.loc.type !== 'zone' || ch.loc.id !== f.z) return `Er wartet in ${G.ZONE_MAP[f.z].n}.`;
    if (C.sagaFoe || (C.mob && C.mob.saga)) return 'Er kommt schon.';
    C.sagaFoe = { n: f.f, id, epi: G.relicLv(id) }; G.dirty(); return null;
  };
  G.sagaEpiWin = (ch, m) => {
    const S = G.SAGA_MAP[m.saga]; if (!S) return;
    const A = G.acc.relicLv || (G.acc.relicLv = {}), lv = Math.min(G.RELIC_MAX, Math.max(G.relicLv(S.id), m.epi) + 1);
    A[S.id] = lv;
    const gold = Math.round(G.mobMoney(ch.level) * 40 * (1 + mod('goldPct')));
    G.acc.money += gold; G.stat('gold', gold); if (G.C) G.C.ses.money += gold;
    const names = ['a', 'b'].filter(p => G.sagaGot(S.id, p)).map(p => S.rw[p].n).join(' und ');
    G.log(`📖 Epilog von <b>${S.n}</b> bestanden! ${names ? `<span class="q4">${G.esc(names)}</span>: Relikt-Stufe ${lv}` : `Relikt-Stufe ${lv}`} (+${G.FAME.relic} Ruhm), dazu ${G.money(gold)}.`, 'lvl', 'imp');
    G.sfx && G.sfx('boss'); if (!G.quiet && G.UI && G.UI.toast) G.UI.toast(`🔮 Relikt-Stufe ${lv}`);
    G.recalc(); G.save(); G.dirty();
  };
  // Wo der aktuelle Schritt spielt
  G.sagaWhere = x => (x.z ? G.ZONE_MAP[x.z].n : x.dg ? G.DUNGEON_MAP[x.dg].n : '');
  G.sagaHere = (ch, x) => (x.z ? ch.loc.type === 'zone' && ch.loc.id === x.z : x.dg ? ch.loc.id === x.dg : true);
})(window.G);
