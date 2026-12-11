# So schreiben wir die Doku

Dieser Leitfaden gilt für alle, die an der Doku zur SMASCH-Plattform unter `docs/` schreiben —
Menschen und KI-Assistenten. Er legt Grundsätze fest, keine starre Form. Wie eine Seite aufgebaut
ist, entscheidest du nach ihrem Inhalt.

Wenn du nur drei Dinge mitnimmst:

1. **Eine Seite beantwortet eine Frage.** Die Frage, mit der jemand sucht.
2. **Jede Seite fängt verständlich an** — auch für Menschen ohne Technikkenntnisse. Tiefe kommt
   danach und lässt sich überspringen.
3. **Verlinken statt doppeln.** Was schon an einer Stelle steht, wird verlinkt.

Die Regeln hier sind eine Richtschnur, kein Gesetz. Passt eine Regel an einer Stelle nicht, weich
ab und schreib im Pull Request kurz, warum.

---

## 1. Code und Doku im Monorepo

Die Doku lebt im Monorepo direkt unter `docs/` — auch die Seiten über das CMS. Der Code steht
daneben unter `code/web/` (Web-App) und `code/cms/` (Strapi-CMS).

- **Pfade zeigen auf `code/web/…` und `code/cms/…`**, relativ zur Wurzel des Monorepos.
- **`make`:** Die Dev-Ziele (`make all`, `make cms`, `make web`, `make logs`, `make down`,
  `make install`) stehen im `Makefile`. `make demo` und `make backup` gibt es noch nicht.
- **`CONTRIBUTING.md` und `SECURITY.md`** liegen im Repo-Root; du darfst sie erwähnen und verlinken.
- **Beispieldaten** für Screenshots und Beispiele stehen in `example-protopractice/` (`make example`).
  Nimm in der Doku diese Namen, z. B. „Das Gartenprojekt" oder die Gartenwerkstatt Wurzelwerk.
- **Veröffentlicht wird auf GitHub.** Änderungen kommen als Pull Request.

---

## 2. Zielgruppen

Wir schreiben für 4 Zielgruppen. Jede liest mit einer anderen Absicht.

| Zielgruppe             | Wer ist das?                                                                                         | Braucht                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **Einzelmitglieder**   | Leiten ein Projekt bei ihrem Partner, meist mit Gruppen von Teilnehmer:innen                         | Klicken, ausfüllen, verstehen. Kein Code.           |
| **Admins & Redaktion** | Bauen Projektvorlagen, verwalten Konten und Partner, moderieren Inhalte. Auch Menschen ohne Technik. | Wie oben, im Strapi-Admin-Panel und in der Web-App. |
| **Betreiber:innen**    | Die IT einer Einrichtung oder ein Dienstleister — installieren, sichern und aktualisieren            | Etwas Technik, Befehle zum Kopieren.                |
| **Entwickler:innen**   | Passen den Code an, erweitern ihn oder übernehmen Teile davon, oft mit Hilfe von KI                  | Dateien, Zusammenhänge, Rezepte, Fallen.            |

Dazu kommen Menschen, die erst **einschätzen** wollen, ob die SMASCH-Plattform zu ihnen passt —
Projektleitungen, Leitungen von Einrichtungen, NGOs. Für sie gibt es keine eigenen Sektionen,
sondern Einstiegsseiten im Kapitel 00, z. B.
[Vom Server zum ersten Projekt](de/00-ueberblick/vom-server-zum-ersten-projekt.md).

- **Teilnehmer:innen sind keine Zielgruppe der Doku.** Sie arbeiten auf der Plattform mit einem
  Gruppenkonto, lesen aber keine Doku auf GitHub. Was sie sehen und tun, schreibst du für
  Einzelmitglieder: „Deine Teilnehmer:innen scannen den QR-Code …" statt „Scanne den QR-Code …".
- **Admins & Redaktion arbeiten an 2 Orten:** im Strapi-Admin-Panel (Projektvorlagen, Inhalte,
  Konten) und in der Web-App (Konto mit Kontotyp „Admin"). Die Schritte sagen, wo sie passieren:
  „Öffne im Strapi-Admin-Panel den **Inhalts-Manager**."
- **Keine eigene Rolle:** Einzelmitglieder mit Bearbeitungsrechten auf der Partnerseite oder mit
  einem eigenen Projekt bleiben Einzelmitglieder.

---

## 3. Ordner und Kapitel

```text
docs/
├── README.md        Inhaltsverzeichnis für alle Sprachen
├── LICENSE          CC BY 4.0 — gilt für alles unter docs/
├── write_doc.md     dieser Leitfaden
├── images/          alle Bilder, von allen Sprachen genutzt: <kapitel>/<name>.png
├── de/              Quelle — hier wird zuerst geschrieben
│   ├── 00-ueberblick/ … 09-entwicklung/
│   └── glossar.md
└── en/              Übersetzung, gleiche Ordner- und Dateinamen wie de/
```

**Jedes Kapitel ist ein Ordner** mit einer `README.md` als Startseite und einer Datei pro Thema.
Hat ein Kapitel nur ein Thema, steht der Inhalt direkt in der `README.md`.

### Die Kapitel

| Ordner                             | Leitfrage                                                                                   | Vor allem für                                         |
| ---------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `00-ueberblick/`                   | Was ist die SMASCH-Plattform, passt sie zu uns, und wie hängt alles zusammen?               | alle                                                  |
| `01-schnellstart/`                 | Wie probiere ich die SMASCH-Plattform mit Testdaten auf meinem Rechner aus?                 | alle                                                  |
| `02-erstes-projekt/`               | Wie führe ich ein Projekt von Anfang bis Ende durch?                                        | Einzelmitglieder                                      |
| `03-bausteine/`                    | Was kann jeder Baustein, und wie benutze ich ihn?                                           | Einzelmitglieder, Admins & Redaktion                  |
| `04-vorlagen-und-inhalte/`         | Wie baue, übersetze und veröffentliche ich Projektvorlagen?                                 | Admins & Redaktion                                    |
| `05-nutzer-rollen-berechtigungen/` | Wer darf was sehen und ändern, wie entstehen Konten, und welche Dateien darf ich hochladen? | alle                                                  |
| `06-betreiben/`                    | Wie installiere, aktualisiere und sichere ich die SMASCH-Plattform?                         | Betreiber:innen                                       |
| `07-fehlerbehebung/`               | Etwas geht nicht — was nun?                                                                 | Admins & Redaktion, Betreiber:innen, Entwickler:innen |
| `08-datenschutz/`                  | Welche Daten speichert die SMASCH-Plattform, wer sieht sie, wie lösche ich sie?             | alle                                                  |
| `09-entwicklung/`                  | Was muss ich wissen, um den Code zu erweitern?                                              | Entwickler:innen                                      |

- **Ordne eine Seite nach der Frage ein, mit der jemand sie sucht.** „Warum kann die Gruppe mein
  Post-it nicht löschen?" ist eine Rollenfrage (`05`), auch wenn die Antwort im Code eines
  Bausteins steckt.
- **Nach Themen, nicht nach Repos.** Das CMS bekommt kein eigenes Kapitel. Jedes Thema beschreibt
  Web-App und CMS zusammen.
- **Was nach `09` gehört:** Wissen für Entwickler:innen, das auf mehr als einer Seite stehen
  müsste (Architektur, Einrichtung, Testen, Inhaltsmodell). Wissen zu **einem** Thema steht bei
  diesem Thema.
- **Wer startet die Plattform wo?** `01` — zum Ausprobieren mit Testdaten, der häufigste Fall. `06` — auf einem
  Server. `09` — die Umgebung zum Entwickeln.

### Datei- und Ordnernamen

- Kapitelordner: Nummer + kebab-case. Seiten: kebab-case. Nur ASCII: ä → ae, ö → oe, ü → ue,
  ß → ss.
- Ordner auf oberster Ebene sind englisch (`docs/images/`), Kapitel und Seiten deutsch — auch in
  `en/`, damit die Pfade zwischen den Sprachen gleich bleiben.
- Baustein-Seiten heißen wie die CMS-Komponente ohne `bb-`: aus `bb-post-it-board.json` wird
  `03-bausteine/post-it-board.md`.

### Die 2 READMEs außerhalb der Kapitel

- **`README.md` im Repo:** Was ist die SMASCH-Plattform, was man vor dem Start wissen muss, ein
  Schnellstart für Entwickler:innen und „Hier anfangen" nach Absicht: einschätzen, betreiben,
  entwickeln, nutzen, Inhalte pflegen.
- **`docs/README.md`:** das Inhaltsverzeichnis aller Kapitel und Seiten.

---

## 4. Eine Seite schreiben

### Kopf und Einleitung

Jede Seite beginnt mit Titel, Kopf und einer Einleitung für alle:

```markdown
# Gruppenkonten

> **Für:** Einzelmitglieder · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-11-06

Worum geht's? 3–5 Sätze, die jede Person versteht. Was ist das Thema, und warum ist es wichtig?
```

- **Für:** die Zielgruppen, die auf der Seite etwas finden — so wenige wie möglich. Für Seiten,
  die sich an alle richten: `Alle Zielgruppen`.
- **Zuletzt geprüft:** das Datum, an dem ein Mensch die Seite zuletzt geprüft hat — Schritte für
  Nutzer:innen und Betreiber:innen **in der laufenden App ausprobiert**, Inhalte für
  Entwickler:innen gegen den Code. Ungeprüfte Entwürfe tragen `noch nicht geprüft`.
- **Aufwand (geschätzt):** optional, nur auf Schritt-für-Schritt-Seiten: wie lange es ungefähr
  dauert und welche Vorkenntnisse nötig sind, z. B.
  `> **Aufwand (geschätzt):** etwa 10 Minuten · **Vorkenntnisse:** keine`.
- **Ein klares Ende:** Am Schluss eines Ablaufs darf eine `> [!TIP]`-Box mit **Geschafft!** stehen,
  die sagt, was jetzt erreicht ist, und auf den nächsten Schritt verlinkt.
- **Die leere `>`-Zeile ist nötig**, sonst zeigt GitHub beide Zeilen als eine.
- **In einer Übersetzung** ersetzt `**Translated from:**` das Datum und verlinkt die Quelle:
  `> **Translated from:** [de/…/gruppenkonten.md](../../de/…/gruppenkonten.md), as of 2026-11-06`

### Den Aufbau wählen

Nach der Einleitung ist der Aufbau frei. Wähl die Form, die zum Inhalt passt. Diese Muster haben
sich bewährt:

| Muster                             | Wann                                                            | Beispiel                                                                           |
| ---------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Themenseite mit Zielgruppen**    | Ein Thema, das mehrere Zielgruppen getrennt betrifft            | [Gruppenkonten](de/05-nutzer-rollen-berechtigungen/gruppenkonten.md)               |
| **Ablauf**                         | Ein Weg mit mehreren Beteiligten, bei dem die Reihenfolge zählt | [Vom Server zum ersten Projekt](de/00-ueberblick/vom-server-zum-ersten-projekt.md) |
| **Schritt für Schritt**            | Eine Zielgruppe, ein durchgehender Weg                          | [Installieren und einrichten](de/06-betreiben/installieren.md)                     |
| **Entwicklungsseite**              | Übergreifendes Wissen für Entwickler:innen                      | [Barrierefreiheit](de/09-entwicklung/barrierefreiheit.md)                          |
| **Entscheidungshilfe / Überblick** | Wer einschätzen will, ob und wie die Plattform passt            | [Die Plattform auf einen Blick](de/00-ueberblick/was-ist-smasch.md)                |

Wichtig ist nicht das Muster, sondern dass Leser:innen ihren Teil schnell finden und nicht durch
Inhalte für andere müssen. Vorlagen stehen unter [Vorlagen zum Kopieren](#13-vorlagen-zum-kopieren).

**Zielgruppen-Sektionen.** Trennst du eine Seite nach Zielgruppen, heißen die Sektionen
`## Für Nutzer:innen`, `## Für Betreiber:innen` und `## Für Entwickler:innen`, möglichst in dieser
Reihenfolge. Eine leere Sektion lässt du weg. Gilt ein Thema darin nur für eine Rolle, darf direkt
unter der Überschrift eine Rollenzeile stehen: `_Für: Einzelmitglieder_`.

**Bausteine eines Themas**, die sich bewährt haben — nutze sie, wo sie helfen:

- **Kurzeinleitung** als Zitat ohne Bezeichnung, 1–3 Sätze: Was ist das, wozu brauche ich es? Bei
  langen Themen hilft sie sehr, bei kurzen ist das ganze Thema schon die Einleitung.
- **`**So geht's:**`** vor einer nummerierten Schrittfolge.
- **Woran man merkt, dass es geklappt hat** am Ende eines Ablaufs.
- **`<details>`-Block „Technische Details"** für Hintergrund, den man überspringen darf. Nach
  `</summary>` steht eine Leerzeile, sonst zeigt GitHub den Inhalt nicht richtig an.

### Inhalte für Entwickler:innen

**Schreib, was der Code nicht verrät:** warum es so gebaut ist, die Verträge zwischen Web-App und
CMS, die Reihenfolge über Systeme hinweg und was bricht, wenn man es ändert. Erzähl keine
Funktion nach und kopiere keine Feldlisten. Verlinke die Datei.

- **Wo liegt der Code?** Eine Tabelle mit echten Pfaden und Symbolen (`Was | Datei | Symbol`),
  höchstens etwa 8 Zeilen, keine Zeilennummern. Betrifft ein Thema Web-App und CMS, stehen beide
  Seiten drin — es gibt keinen geteilten Typvertrag.
- **Rezept: \<Aufgabe>** — nummerierte Checkliste, ein Schritt pro Datei, in der echten
  Reihenfolge (meist CMS zuerst), am Ende: wie man prüft, dass es geklappt hat.
- **Fallen** — je Falle: Was passiert / Warum / Was tun. Fehlermeldungen wörtlich, danach suchen
  Menschen und KI-Assistenten. Ein bekannter Bug oder eine Sicherheitslücke ist keine Falle.
- **KI-Prompts** — nur auf Seiten mit Rezept: ein ` ```text `-Block, der mit „Lies zuerst …" und
  den Doku-Seiten beginnt, das Ziel in einem Satz nennt, höchstens etwa 15 Zeilen lang ist und
  Platzhalter in spitzen Klammern hat. Keine Regeln unseres Teams darin. Eine Aufsetz- oder
  Installationsanleitung darf denselben Block auch am Anfang tragen, als Einstieg, der durch das
  Aufsetzen führt.
- Code-Ausschnitte kurz (Richtwert 20 Zeilen) und nur, wenn der genaue Text zählt.

### Besondere Seiten

- **Fehlerbehebung (`07`):** Ein Thema ist ein Problem, so formuliert, wie die Person es erlebt
  („Ich bekomme keine Bestätigungs-E-Mail"), danach `**So löst du es:**`.
- **Datenschutz (`08`):** Jede Seite beginnt nach dem Kopf mit:
  `> [!NOTE]` mit dem Text „Diese Seite beschreibt, wie die SMASCH-Plattform mit Daten umgeht. Sie ist keine Rechtsberatung. Verantwortlich für den Datenschutz ist, wer die Plattform betreibt.“
- **Glossar:** ein Eintrag pro Begriff als `##`-Überschrift, alphabetisch, ein Satz in Einfacher
  Sprache. Der Eintrag nennt, wie der Begriff in der Oberfläche, im Code und früher hieß. Neue
  Begriffe kommen im selben Pull Request ins Glossar. Prüf vorher, ob ein neuer Begriff mit einem
  bestehenden kollidiert.

### Kapitel-README

Die `README.md` eines Kapitels zeigt den Weg: Einleitung, eine Tabelle `## Seiten in diesem
Kapitel` (Seite | Worum geht's? | Für) und `## Hier anfangen` mit einem Einstieg je Zielgruppe
oder Absicht.

### Siehe auch, Mitwirken, TODO

- **`## Siehe auch`** darf am Ende stehen: Links auf verwandte Seiten mit einem halben Satz, warum.
- **Einladen zum Mitwirken und Nachnutzen** ist erwünscht, aber dezent: höchstens ein Hinweis je
  Sektion, als Zitat mit `**Weiterverwenden:**` (Doku unter CC BY 4.0, Teile des Codes
  wiederverwenden) oder `**Mitwirken:**` (Fehler melden, Beiträge).
- **`## TODO`** ist immer die letzte Sektion. Sie sammelt, was bis zum Release offen ist:
    - zwei Gruppen, `**Vor dem Release:**` (noch zu tun) und `**Zu prüfen:**` (nur teilweise
      belegte Aussagen: was geprüft wurde, was fehlt);
    - ein Punkt, eine Aufgabe, beginnt mit dem Thema in Anführungszeichen und endet mit
      `(→ Name)`;
    - erledigt heißt gelöscht, nicht abgehakt; leere Gruppen und Sektionen fallen weg;
    - `Zuletzt geprüft` bekommt erst ein Datum, wenn **Zu prüfen** leer ist;
    - keine Sicherheitslücken; nur in `de/`, wird nicht übersetzt.

    **Vor dem Open-Source-Release sind alle TODO-Sektionen verschwunden.**

---

## 5. Sprache

| Wo                                                 | Ziel                                                                                            |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Einleitung, Kurzeinleitungen, Inhalte für Nutzende | **Einfache Sprache**, verständlich ohne Technikkenntnisse                                       |
| Inhalte für Betreiber:innen, `<details>`-Blöcke    | Einfach, Fachbegriffe erlaubt, wenn sie erklärt oder ins Glossar verlinkt sind                  |
| Inhalte für Entwickler:innen                       | Klar und kurz. **Genauigkeit geht vor** — lieber ein Fachbegriff als eine ungenaue Umschreibung |

Einfache Sprache ist nicht Leichte Sprache: Wir schreiben für Erwachsene ohne Fachwissen.

**Sätze**

- Kurz (Richtwert höchstens 15 Wörter), eine Aussage pro Satz, keine verschachtelten Nebensätze.
- Aktiv statt passiv, Verben statt Nomen, Indikativ statt Konjunktiv, keine doppelte Verneinung:
  „Die SMASCH-Plattform speichert dein Post-it", nicht „Nach erfolgter Speicherung …".
- Das Verb früh: „Lade das Bild hoch, das du verwenden willst."
- Zahlen als Ziffern, lange Komposita mit Bindestrich: „Upload-Berechtigung".
- **Test:** Lies den Absatz laut. Wenn du stolperst, stolpern Leser:innen auch.

**Ansprache**

- **du**, kleingeschrieben.
- Geschlechtergerecht: zuerst neutral („Einzelmitglieder", „wer …"), sonst mit Doppelpunkt:
  Entwickler:innen.
- Keine Wörter, die Leser:innen klein machen: „einfach", „natürlich", „offensichtlich",
  „selbstverständlich".

**Begriffe**

- **Ein Wort pro Sache**, wie im [Glossar](de/glossar.md).
- **„SMASCH" ist das Forschungsprojekt, die „SMASCH-Plattform" die Software.** Geht es um die
  Software, schreib „SMASCH-Plattform", danach „die Plattform".
- Fachbegriffe beim ersten Vorkommen erklären und ins Glossar verlinken.
- Deutsche Wörter vor Anglizismen („hochladen"), außer bei eingeführten Wörtern wie Browser oder
  Link.
- **Beschriftungen der Oberfläche fett und wortgleich**, abgeschrieben, nicht aus dem Gedächtnis:
  Web-App aus `code/web/src/dictionaries/de.ts`; Strapi-Admin-Panel auf Deutsch gestellt; Namen
  von Inhaltstypen und Bausteinen aus `displayName` in `code/cms/src/`, unverändert englisch.
- Code, Dateinamen, Befehle und Feldnamen in `Backticks`.

**Zeichen**

- Abläufe als nummerierte Liste, Aufzählungen als Punkte, Tabellen nur zum Vergleichen.
- Hinweise als GitHub-Hinweisbox: Erste Zeile `> [!TIP]`, `> [!NOTE]`, `> [!IMPORTANT]`,
  `> [!WARNING]` oder `> [!CAUTION]`, darunter der Text. **TIP** für Abkürzungen und Hilfen,
  **NOTE** für Hintergrund, **IMPORTANT** für das, was man nicht überlesen darf, **WARNING** für
  Fallen mit Folgen, **CAUTION** nur für Unumkehrbares und Sicherheitsrisiken. Sparsam einsetzen.
  In Listen (eingerückt) zeigt GitHub keine Boxen an: Dort bleibt `> **Tipp:** …`.
- Jeder Code-Block hat eine Sprachangabe. Deutsche Anführungszeichen im Fließtext: „so".

---

## 6. Links, Bilder und Diagramme

- **Immer relative Links**, keine absoluten URLs auf das eigene Repo — sie brechen bei Forks.
- **Screenshots:** deutsche Oberfläche, heller Modus, Zoom 100 %, ohne Browser-Rahmen, 1440 px
  breit, als komprimiertes PNG unter `docs/images/<kapitel>/<name>.png`. **Nur die Beispieldaten** aus `example-protopractice/`, keine echten Namen oder Gesichter. Nur, wenn sie
  beim Verstehen helfen — jeder Screenshot veraltet.
- **Alt-Text ist Pflicht**, in der Sprache der Seite. Er beschreibt, was wichtig ist.
- **Fremde Bilder nur unter CC0 oder CC BY**, Quelle und Lizenz direkt darunter.
- **Diagramme als Mermaid-Codeblock**, höchstens etwa 10 Knoten, direkt danach ein Satz, was das
  Diagramm zeigt — Screenreader lesen Mermaid nicht sinnvoll vor.

---

## 7. Sprachen und Übersetzungen

- **Zurzeit gibt es nur die deutsche Fassung.** Übersetzungen sind willkommen; die Regeln unten
  und die Prüfungen für `en/` stehen dafür bereit.
- **`de/` ist die Quelle.** Neue Inhalte und Änderungen entstehen zuerst dort. Eine Übersetzung
  folgt und darf hinterherhinken. Fehlt eine Übersetzung, verlinkt `docs/README.md` die deutsche Seite.
- **Übersetzt wird erst, wenn die deutsche Seite geprüft ist.** Beim Übersetzen ändert sich kein
  Inhalt. Fällt ein Fehler auf, korrigierst du ihn zuerst in `de/`.
- **Vorrang beim Übersetzen:** README, `00`, `06` und `09` — wer ohne Deutschkenntnisse kommt, ist
  meist Betreiber:in oder Entwickler:in.
- **Beschriftungen der Oberfläche** zitiert eine Übersetzung in ihrer Sprache (`en.ts`). Neben
  einem Screenshot steht die deutsche in Klammern: "Click **Save** (Speichern)".
- **Links** in `en/` zeigen auf `en/`, sonst auf `../../de/…`. Anker ändern sich beim Übersetzen
  — die Prüfungen melden vergessene.
- **Englisch:** Plain language, **you**, "they" für eine Person, **SMASCH platform** für die
  Software, kein "simply", "just", "obviously", "of course".
- **Eine neue Sprache** braucht eine Spalte in den [festen Bezeichnungen](#12-feste-bezeichnungen)
  und ihre Bezeichnungen in `eslint-rules/docs/shared.mjs`.

---

## 8. Pflege

- **Wer Code ändert, den eine Seite beschreibt, ändert die Seite im selben Pull Request** und
  setzt `Zuletzt geprüft` neu.
- Eine neue Seite kommt im selben Pull Request in die Kapitel-README und in `docs/README.md`.
- Markdown wird mit Prettier formatiert: `npx prettier --write docs`.
- **Bestehende Doku aus den Arbeits-Repos wird umgeschrieben, nicht kopiert.** An der alten Stelle
  steht danach ein Link auf die neue Seite. Interne Audits und Tickets werden Issues, keine Doku.

---

## 9. Sicherheit und Lizenz

Die Doku ist öffentlich. Was hier steht, liest auch jemand, der die SMASCH-Plattform angreifen will.

- **Offene Sicherheitslücken und bewusst in Kauf genommene Risiken kommen nie in die Doku** —
  auch nicht als Falle oder TODO. Gemeldet wird über `SECURITY.md`. Ist eine Lücke behoben, darf
  die Doku beschreiben, wie es jetzt funktioniert.
- **Keine Zugangsdaten, Tokens, internen Hostnamen oder echten Personendaten**, auch nicht in
  Beispielen: `<dein-token>`, `cms.example.org`.
- **Bekannte Bugs** kommen in ein Issue. Ein Workaround darf kurz in der Doku stehen, mit Link auf
  das Issue, und verschwindet nach dem Fix.
- **Lizenz:** Alles unter `docs/` steht unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de),
  der Code unter EUPL-1.2. Code-Beispiele in der Doku dürfen zusätzlich unter der Code-Lizenz
  genutzt werden. Wer beiträgt, stimmt zu, dass der Beitrag unter dieser Lizenz steht.

---

## 10. Automatische Prüfungen

`npm run lint:docs` prüft alles unter `docs/`. Die Prüfungen testen nur, was Leser:innen direkt
schadet, wenn es kaputt ist. Ein Fehler blockiert den Merge, eine Warnung nicht.

| Regel                      | Stufe   | Prüft                                                                                                    |
| -------------------------- | ------- | -------------------------------------------------------------------------------------------------------- |
| `markdown/recommended`     | Fehler  | Alt-Text, Sprache an Code-Blöcken, Überschriftenebenen, Anker in derselben Datei                         |
| `docs/page-header`         | Fehler  | Titel und Kopf mit **Für:** / **Zuletzt geprüft:** (Übersetzungen: **Translated from:**), gültige Rollen |
| `docs/details-block`       | Fehler  | `<summary>` hat eine Beschriftung, Leerzeile nach `</summary>`                                           |
| `docs/no-broken-links`     | Fehler  | Relative Links und Anker in anderen Dateien existieren                                                   |
| `docs/topic-parts`         | Fehler  | Eine Rollenzeile nennt nur Rollen aus dem Kopf                                                           |
| `docs/audience-sections`   | Warnung | Zielgruppen-Sektionen, wenn es sie gibt: bekannter Name, nicht leer                                      |
| `docs/stale-page`          | Warnung | `Zuletzt geprüft` älter als 365 Tage oder „noch nicht geprüft"; Übersetzung älter als ihre Quelle        |
| `docs/no-belittling-words` | Warnung | „einfach", „natürlich", „offensichtlich" … (Englisch: "simply", "just", "obviously", "of course")        |

Die Regeln liegen in `eslint-rules/docs/`, die Bezeichnungen, die sie kennen, in
`eslint-rules/docs/shared.mjs`. Was sie nicht prüfen können — verständliche Sprache, richtige
Inhalte, passende Bilder —, prüfen Menschen beim Review.

---

## 11. KI-Agenten und Reviews

**Wenn du ein KI-Agent bist**, gilt dieser Leitfaden und zusätzlich:

1. Lies zuerst die README des Kapitels, die Nachbarseiten und das Glossar.
2. **Lies den Code, bevor du schreibst.** Jede Aussage hat eine Quelle: Datei, Symbol, Schema oder
   laufende App. Nur teilweise belegt → Punkt unter **Zu prüfen**. Gar nicht belegt → nicht auf die
   Seite, sondern als Frage in den Pull Request.
3. Alte Doku ist ein Hinweis, keine Quelle.
4. **Schreib immer `Zuletzt geprüft: noch nicht geprüft`.** Ein Mensch setzt das Datum.
5. Erfinde keine Beschriftungen, mach keine Screenshots ohne Einrichtung — setz einen Platzhalter
   `<!-- Screenshot: …, name.png -->` und einen TODO-Punkt.
6. Alles Offene kommt in die TODO-Sektion, nicht nur in den Pull Request.
7. Fass am Ende zusammen, welche Seiten du geändert und welche Aussagen du gegen welche Dateien
   geprüft hast.

**Wenn du die Doku reviewst**, achte vor allem auf Lesbarkeit und Knappheit, nicht auf tiefe
Richtigkeit: Ist die Sprache für die Zielgruppe verständlich? Findet jede Zielgruppe ihren Teil
schnell? Passt der Aufbau zum Inhalt? Sind Begriffe einheitlich? Wäre etwas in einem öffentlichen
Repo peinlich (Ton, interner Jargon, Details zu Bugs)? „Noch nicht geprüft" und eine TODO-Sektion
sind vor dem Release normal. Befunde als nummerierte Liste, wichtigste zuerst: Datei und
Überschrift, Schwere, Problem in 1–2 Sätzen, konkreter Vorschlag.

### Checkliste vor dem Merge

- [ ] Die Seite beantwortet eine Frage und fängt verständlich an
- [ ] Der Aufbau passt zum Inhalt; jede Zielgruppe findet ihren Teil schnell
- [ ] Kopf mit **Für:** und **Zuletzt geprüft:** — Datum nur, wenn ausprobiert und **Zu prüfen** leer
- [ ] Beschriftungen der Oberfläche fett und wortgleich, Begriffe wie im Glossar
- [ ] Keine Sicherheitslücken, Zugangsdaten oder echten Personendaten
- [ ] Neue Seite in Kapitel-README und `docs/README.md` eingetragen
- [ ] `npx prettier --write docs` und `npm run lint:docs` ausgeführt

---

## 12. Feste Bezeichnungen

Diese Bezeichnungen sind wortgleich zu verwenden. Einen Teil davon nutzen die Prüfungen.

| Deutsch                   | Englisch                          |
| ------------------------- | --------------------------------- |
| `**Für:**`                | `**For:**`                        |
| `**Zuletzt geprüft:**`    | `**Translated from:**`            |
| `noch nicht geprüft`      | –                                 |
| `## Für Nutzer:innen`     | `## For users`                    |
| `## Für Betreiber:innen`  | `## For operators`                |
| `## Für Entwickler:innen` | `## For developers`               |
| Einzelmitglieder          | Members                           |
| Admins & Redaktion        | Admins & editors                  |
| Betreiber:innen           | Operators                         |
| Entwickler:innen          | Developers                        |
| Alle Zielgruppen          | All audiences                     |
| `**So geht's:**`          | `**How to:**`                     |
| `**So löst du es:**`      | `**How to fix it:**`              |
| Technische Details        | Technical details                 |
| Wo liegt der Code?        | Where is the code?                |
| Rezept: …                 | Recipe: …                         |
| Fallen                    | Pitfalls                          |
| KI-Prompts                | AI prompts                        |
| Seiten in diesem Kapitel  | Pages in this chapter             |
| Hier anfangen             | Start here                        |
| Siehe auch                | See also                          |
| `## TODO`                 | –                                 |
| `**Vor dem Release:**`    | –                                 |
| `**Zu prüfen:**`          | –                                 |
| –                         | `as of` (in **Translated from:**) |

---

## 13. Vorlagen zum Kopieren

### Themenseite mit Zielgruppen

Nimm nur die Teile, die du brauchst.

```markdown
# <Titel>

> **Für:** Einzelmitglieder · Betreiber:innen · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Worum geht's? 3–5 Sätze für alle.

## Für Nutzer:innen

### <Thema>

> Kurzeinleitung: Was ist das, wozu brauche ich es?

**So geht's:**

1. …

Es hat geklappt, wenn …

## Für Betreiber:innen

### <Thema>

…

## Für Entwickler:innen

> Wie hängt dieser Bereich technisch zusammen?

### Wo liegt der Code?

| Was | Datei | Symbol |
| --- | ----- | ------ |
|     |       |        |

### Fallen

- **<Falle>** — Was passiert: … Warum: … Was tun: …

## Siehe auch

- [<Seite>](link) – warum man dort hinschaut.

## TODO

**Vor dem Release:**

- [ ] „<Thema>": … (→ <Name>)
```

### Ablauf

Für Wege, an denen mehrere Zielgruppen nacheinander beteiligt sind. Der Ablauf bleibt am Stück,
statt auf Sektionen verteilt zu werden.

```markdown
# <Titel>

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** noch nicht geprüft

Worum geht's? Wer ist beteiligt, und was steht am Ende?

## Der Weg in <n> Schritten

| Schritt      | Was passiert? | Wer?         | Wo steht es?    |
| ------------ | ------------- | ------------ | --------------- |
| 1. <Schritt> | …             | <Zielgruppe> | [<Seite>](link) |

## Was einmal anfällt und was immer wieder

- **Einmal:** …
- **Laufend:** …

## Siehe auch
```

---

## 14. Bewusste Entscheidungen

Wer eine davon ändern will, bespricht das vorher.

| Entscheidung                                                      | Warum                                                                                                                       |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Grundsätze fest, Aufbau einer Seite frei                          | Abläufe über mehrere Zielgruppen ließen sich in festen Sektionen nicht am Stück zeigen.                                     |
| Ein Leitfaden statt zwei                                          | Wer nach Projektende beiträgt, soll schnell anfangen können.                                                                |
| Teilnehmer:innen sind keine Zielgruppe der Doku                   | Sie lesen keine Doku auf GitHub; Einzelmitglieder geben weiter, was sie wissen müssen.                                      |
| Deutsch ist die Quelle, Übersetzungen folgen                      | Das Kernteam und die ersten Nutzenden arbeiten auf Deutsch.                                                                 |
| Alle Sprachen nutzen die Ordner- und Dateinamen von `de/`         | Übersetzungspaare sind leicht zu finden.                                                                                    |
| Nach Themen ordnen, nicht nach Repos                              | Leser:innen suchen mit einer Frage, nicht nach Web-App oder CMS.                                                            |
| Jedes Kapitel ist ein Ordner                                      | Wächst ein Kapitel, brechen keine Links.                                                                                    |
| Uploads leben als Seite in Kapitel 05, nicht als eigenes Kapitel  | Die Frage „welche Dateien, wer löscht" ist eine Rechte-Frage für alle; eine Seite genügt, ein eigenes Kapitel wäre zu dünn. |
| `Zuletzt geprüft` ist ein Datum, kein Commit-Hash                 | Der Hash verschwindet beim Squash-Merge.                                                                                    |
| Seiten von einer KI beginnen als „noch nicht geprüft"             | Nur ein Mensch kann die Schritte in der laufenden App ausprobieren.                                                         |
| Offene Punkte stehen auf der Seite, in der TODO-Sektion           | Sie bleiben bei ihrem Text; eine Suche zeigt, was noch fehlt.                                                               |
| Die Prüfungen testen nur, was Leser:innen direkt schadet          | Sprache und Inhalt beurteilen Menschen besser. Zu strenge Regeln bremsen das Schreiben.                                     |
| Sicherheitslücken, akzeptierte Risiken und Bugs nicht in die Doku | Die Doku ist öffentlich und beschreibt, wie es funktionieren soll.                                                          |
| Screenshots nur in der deutschen Oberfläche, Diagramme in Mermaid | Ein Bildsatz statt einer pro Sprache; Diagramme lassen sich bearbeiten und übersetzen.                                      |
| Doku unter CC BY 4.0, Einladen zum Mitwirken dezent               | Alle dürfen nachnutzen; ein aufdringlicher Daueraufruf nutzt sich ab.                                                       |

---
