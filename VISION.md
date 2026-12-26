# Azure Realms – Vision und Gestaltungsmuster

Freigegeben am 21.12.2026 (Variante A „Abenteuer zum Mitspielen“), ergänzt am 22., 24. und 26.12.2026.

## Vision

**Kernidee:** Ein klassisches Fantasy-Rollenspiel für die Hosentasche. Der Held kämpft von selbst, wird aber nur richtig stark, wenn man sich um ihn kümmert: an Bossen eingreifen, Wege wählen, Ausrüstung und Talente pflegen.

**Kern-Spielablauf:** Kämpfen und Quests (läuft) → eingreifen, wenn es zählt (Boss-Abwehr, Begegnungen, Saga-Entscheidungen) → Beute, Held verbessern, weiterziehen → auf 60: Dungeons, Raids, Epiloge → Wiedergeburt.

**Spielgefühl:** „Mein Held wird stärker, weil ich mich um ihn kümmere.“ Ruhiges Vorankommen mit kurzen Spitzen von Spannung, Entscheidung und Freude.

**Zielgruppe:** Erwachsene mit Erinnerung an klassische Online-Rollenspiele; Handy, Runden von 5–30 Min. oder nebenbei; Motivation über Wochen.

### Design-Grundsätze
1. **Dabei sein zählt.** Fortschritt nur in aktiver Spielzeit; Eingreifen wird belohnt. Bosse ab Stufe 60 verlangen Abwehr oder bessere Ausrüstung. In Raids macht jede nicht abgewehrte Welle die nächste stärker. Auf eine Abwehr folgt der Gegenstoß. Auch gewöhnliche Kämpfe kosten spürbar Gesundheit, Dungeon-Bosse dauern deutlich länger als Gebietskämpfe. Ausrüstung anlegen, Edelsteine einsetzen, Truhen öffnen, Belohnungen wählen, Gerichte essen und Tränke trinken macht nur der Spieler; von selbst reisen kann der Held erst nach der ersten Wiedergeburt.
2. **Ein Blick, ein nächster Schritt.** Jeder Bildschirm beantwortet „Was mache ich jetzt?“.
3. **Belohnungen, die man spürt.** Lieber selten und deutlich als oft und kaum merklich. Herzstück ist die Jagd nach legendären Kräften: Gegenstände, die die Spielweise ändern, jeder bei einem festen Boss. Jeder Sieg ohne Fund erhöht die Chance, höchstens zwei Kräfte wirken zugleich, und das Buch der Legenden bleibt für immer. Gefundenes fällt wieder, mit anderen Nebenwerten und höherem Itemlevel aus schweren Kämpfen; ein Fund macht nie etwas schlechter.
4. **Alles zahlt auf den Helden ein.** Kein System steht allein.
5. **Eine Welt, keine Tabelle.** Orte, Namen und kurze Erzähltexte vorn, Zahlen dienen der Entscheidung. Niederlagen und vergangene Leben werden zu Geschichten (Erzfeind, Ahnenhalle).

### Bewusst nicht
Kein Idle zum Wegsehen, kein Mehrspieler (Handel, Auktionshaus, Gilde, Gruppen), keine Tages-/Wochenpflichten, kein Action-Reaktionsspiel, kein Zahlen-Simulator, kein Echtgeld. Keine Berufe mit Fertigkeit und Rezepten (seit v100): Handwerk gibt es als Werkstatt beim Händler, für jeden Helden gleich.

## Gestaltungsmuster

### Farben (jede Farbe genau eine Bedeutung)
| Farbe | Bedeutung | Variable |
|---|---|---|
| Gold #d4af37 | Fortschritt, Belohnung, Hauptknopf, Ruhm, Ruf-Ränge | `--gold`, `--gold-hi`, `--gold-lo`, `--gold-bg` |
| Grün #3ddc4a | gut, erfüllt, besser; Qualität „Ungewöhnlich“ | `--good` = `--q2` |
| Rot #ff5a4a | Gefahr, schlechter, Niederlage, Problem | `--bad` |
| Blau #6ab4ff | nur „jetzt abwehren“ (nicht das Blau der Seltenheit) | `--guard` |
| Gegnerstufe | grau leicht, gelb passend, lachsrot schwer (klar anders als das Orange der Legendären) | `--lv-low`, `--lv-mid`, `--lv-high` |
| Klassen und Münzen | nur für Klassennamen und Gold/Silber/Kupfer | |
| Lila #b99cff | nur Erfahrung (Balken `--xp`) | `--xpc` |
| Türkis #4fc3c8 | Talente, die die Spielweise ändern | `--mech` |
| Orange | nur Schaden (Text) | `--dmgc` |
| Qualitäten q0–q5 | nur Seltenheit von Gegenständen und Relikten; Orange (q5) auch für alles rund um legendäre Kräfte | `--q0`…`--q5` |
| Grau `--muted` | Nebentext, gesperrt, nutzlos | |
| Ressourcen | Gesundheit/Mana/Wut/Energie nur in Balken | `--hp` usw. |

### Schrift und Text
- Titel in Serifenschrift (`--title`), sonst Systemschrift.
- Textgrößen 10 (nur in festen Leisten) / 11 / 12 / 13 / 14 / 16 px; größere nur für Zahlen und Symbole (18–24, Schriftzüge größer).
- Zahlen über `G.fmt`/`G.dec`, NBSP vor %; Wortwahl: Held, Gesundheit, Niederlage, DPS, Raid, Itemlevel (iLvl), Tank, Heiler, Wiedergeburt, Ahnenpunkte, Proviant, Zerlegen, Sek./Min.
- Erklärungen kurz und erzählend, nur über „📖 Wissen“.

### Abstände, Formen, Rahmen
- Feine Abstände von 1–3 px nur innerhalb kleiner Bausteine (Balken, Marken, Symbole), sonst keine Zwischenwerte wie 5, 7 oder 10 px.
- Abstände 4 / 6 / 8 / 12 px, als Klassen `.mt4` … `.mb8` statt `style="margin…"`.
- Ecken: 3 px (Balken), 6 px (Knöpfe, Felder), 8 px (Kästen), 10–12 px (Fenster), rund (Punkte).
- Knöpfe mindestens 32 px hoch.
- Rahmen 1 px `--line`; Gold-Rahmen nur für „empfohlen/aktiv/hier“. Orange Rahmen nur für legendäre Funde, die auf den Spieler warten oder gerade aufgedeckt werden. 2 px nur für „jetzt antippen“ und große Symbole.

### Symbole
- Ein Symbol = ein Begriff: 🌟 Ruhm, ✦ Wiedergeburt, ⭐ Seltener Gegner, 🔷 Paragon, 💠 alle Attribute, ★ Empfohlen, 🏅 Erfolg, 🏺 Sammlung, 🔮 Relikt, 🌠 Legendäre Kraft, 🎯 Kopfgeld/Ziel, 👿 Erzfeind, 💫 Gegner wankt, 📖 Wissen/Sagen, 👁️ Meister-Edelstein, 🍲 Proviant (Gerichte: 🍲 Schaden, 🍖 Aushalten, 🥧 Beute), 🧪 Heiltrank, 💪 Krafttrank, ⚗️ Fläschchen, ⛏️ Rohstoffe, ✨ Essenz, 🔥 Glutkern, 🧰 Truhen, 🧹 Dinge erledigen, ⏸️ Pause, ▶️ Weiter, ⏩ Erholung (Vorrat 💤), 🏵️ Prüfung, 🎁 Belohnung, ☠️ Heroisch, 🥇 Meisterwerk, 📜 Quest, 🗒️ Log und Ereignisse, 🏞️ Gebiete, 🎒 Taschen, 🤖 Automatik. Eigene Symbole von Fähigkeiten, Talenten, Gegnern und Sammelstücken zählen nicht dazu.
- Symbol immer mit Wort, außer in festen Leisten mit Erklärung bei langem Druck.

### Effekte
- Bewegung nur bei Ereignissen: Schadenszahlen, Stufenaufstieg, Toast, Lichtstrahl eines legendären Funds, Öffnen einer Truhe (höchstens 1,5 Sek., Antippen überspringt). Legendäres deckt der Spieler selbst auf: Licht, Seltenheit, Name und Kraft. Keine Dauer-Animationen; Ausnahme bei Gefahr: Rand bei wenig Gesundheit und Leuchten am Boss. Auch „jetzt antippen“ darf pulsieren, solange das Zeitfenster offen ist.
- Leuchten nur für „jetzt antippen“: Blau heißt abwehren, Gold heißt zuschlagen (Gegenstoß, starke Fähigkeit bereit), Grün heißt Trank nehmen.

### Wiederkehrende Bausteine (js/ui/base.js)
- Offen auf der Seite steht, was der Spieler gerade verfolgt; Nachschlagen und Seltenes liegt in Feldern. Höchstens 4 Felder je Seite, im Held-Fenster mit Begleiter oder Gestalt 5.
- Jeder Hinweispunkt an einem Hauptreiter steht auch am Unterreiter, der gemeint ist.
- Hauptfenster: höchstens 3 Reiter, Kästen `secs`, Nebensächliches als Feld mit Kurzinfo.
- Fenster (`.mbox`): Kopf `mHead`, Inhalt, Knopfleiste unten (sticky), höchstens 4 gleich große Knöpfe.
- Knöpfe: `pri` (Gold) für die eine Hauptaktion, höchstens einer je Kasten, in Listen keiner, `danger` nur für Unumkehrbares, sonst normal; Preis auf dem Knopf.
- Meldungen: Log für Verlauf, Toast für „gerade passiert“, Punkt am Reiter: Gold heißt „wartet auf dich“, Rot nur „Problem“.
- Gürtel: drei feste Knöpfe unter den Fähigkeiten (Gericht, Heiltrank, Krafttrank), immer am selben Platz, leer oder gesperrt nur blasser.
- Kosten in Listen: eine graue Zeile in Worten (`costLine`), nur Fehlendes rot. Auswahl mit vielen Symbolen: grau, nur das Gewählte farbig.
- Gesperrtes: immer 🔒 mit Bedingung. Leere Bereiche: ein Satz, der sagt, wie man sie füllt.
