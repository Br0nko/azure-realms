# Azure Realms – Vision und Gestaltungsmuster

Freigegeben am 21.12.2026 (Variante A „Abenteuer zum Mitspielen“).

## Vision

**Kernidee:** Ein klassisches Fantasy-Rollenspiel für die Hosentasche. Der Held kämpft von selbst, wird aber nur richtig stark, wenn man sich um ihn kümmert: an Bossen eingreifen, Wege wählen, Ausrüstung und Talente pflegen.

**Kern-Spielablauf:** Kämpfen und Quests (läuft) → eingreifen, wenn es zählt (Boss-Abwehr, Begegnungen, Saga-Entscheidungen) → Beute, Held verbessern, weiterziehen → auf 60: Dungeons, Schlachtzüge, Epiloge → Wiedergeburt.

**Spielgefühl:** „Mein Held wird stärker, weil ich mich um ihn kümmere.“ Ruhiges Vorankommen mit kurzen Spitzen von Spannung, Entscheidung und Freude.

**Zielgruppe:** Erwachsene mit Erinnerung an klassische Online-Rollenspiele; Handy, Runden von 5–30 Min. oder nebenbei; Motivation über Wochen.

### Design-Grundsätze
1. **Dabei sein zählt.** Fortschritt nur in aktiver Spielzeit; Eingreifen wird belohnt.
2. **Ein Blick, ein nächster Schritt.** Jeder Bildschirm beantwortet „Was mache ich jetzt?“.
3. **Belohnungen, die man spürt.** Lieber selten und deutlich als oft und kaum merklich.
4. **Alles zahlt auf den Helden ein.** Kein System steht allein.
5. **Eine Welt, keine Tabelle.** Orte, Namen und kurze Erzähltexte vorn, Zahlen dienen der Entscheidung.

### Bewusst nicht
Kein Idle zum Wegsehen, kein Mehrspieler (Handel, Auktionshaus, Gilde, Gruppen), keine Tages-/Wochenpflichten, kein Action-Reaktionsspiel, kein Zahlen-Simulator, kein Echtgeld.

## Gestaltungsmuster

### Farben (jede Farbe genau eine Bedeutung)
| Farbe | Bedeutung | Variable |
|---|---|---|
| Gold #d4af37 | Fortschritt, Belohnung, Hauptknopf, Ruhm, Ruf-Ränge | `--gold`, `--gold-hi`, `--gold-lo`, `--gold-bg` |
| Grün #3ddc4a | gut, erfüllt, besser; Qualität „Ungewöhnlich“ | `--good` = `--q2` |
| Rot #ff5a4a | Gefahr, schlechter, Niederlage, Warnpunkt | `--bad` |
| Lila #b99cff | nur Erfahrung (Balken `--xp`) | `--xpc` |
| Türkis #4fc3c8 | Talente, die die Spielweise ändern | `--mech` |
| Orange | nur Schaden (Text) | `--dmgc` |
| Qualitäten q0–q5 | nur Seltenheit von Gegenständen und Relikten | `--q0`…`--q5` |
| Grau `--muted` | Nebentext, gesperrt, nutzlos | |
| Ressourcen | Gesundheit/Mana/Wut/Energie nur in Balken | `--hp` usw. |

### Schrift und Text
- Titel in Serifenschrift (`--title`), sonst Systemschrift.
- Textgrößen 10 (nur in festen Leisten) / 11 / 12 / 13 / 14 / 16 px; größere nur für Zahlen und Symbole (18–24, Schriftzüge größer).
- Zahlen über `G.fmt`/`G.dec`, NBSP vor %; Wortwahl: Held, Gesundheit, Niederlage, Schlachtzug, Sek./Min.
- Erklärungen kurz und erzählend, nur über „📖 Wissen“.

### Abstände, Formen, Rahmen
- Abstände 4 / 6 / 8 / 12 px, als Klassen `.mt4` … `.mb8` statt `style="margin…"`.
- Ecken: 3 px (Balken), 6 px (Knöpfe, Felder), 8 px (Kästen), 10–12 px (Fenster), rund (Punkte).
- Rahmen 1 px `--line`; Gold-Rahmen nur für „empfohlen/aktiv/hier“.

### Symbole
- Ein Symbol = ein Begriff: 🌟 Ruhm, ✦ Wiedergeburt, ⭐ Seltener Gegner, 🔷 Paragon, 💠 alle Attribute, ★ Empfohlen, 🏅 Erfolg, 🏺 Sammlung, 🔮 Relikt, 🎯 Kopfgeld/Ziel, 📖 Wissen/Sagen.
- Symbol immer mit Wort, außer in festen Leisten mit Erklärung bei langem Druck.

### Effekte
- Bewegung nur bei Ereignissen: Schadenszahlen, Stufenaufstieg, Toast. Keine Dauer-Animationen.
- Leuchten nur für „jetzt antippen“ (Boss-Abwehr).

### Wiederkehrende Bausteine (js/ui/base.js)
- Hauptfenster: höchstens 3 Reiter, Kästen `secs`, Nebensächliches als Feld mit Kurzinfo.
- Fenster (`.mbox`): Kopf `mHead`, Inhalt, Knopfleiste unten (sticky), höchstens 4 gleich große Knöpfe.
- Knöpfe: `pri` (Gold) für die eine Hauptaktion, `danger` nur für Unumkehrbares, sonst normal; Preis auf dem Knopf.
- Meldungen: Log für Verlauf, Toast für „gerade passiert“, Warnpunkt für „wartet auf dich“.
