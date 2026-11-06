# So schreiben wir die Doku

Diese Datei legt fest, wie die Doku zur SMASCH-Plattform unter `docs/` organisiert ist und wie wir daran
arbeiten: Kapitel, Zielgruppen, Sprachen, Pflege und Prüfungen. Sie gilt für alle, die an der Doku
schreiben — Menschen und KI-Assistenten.

Wie eine **einzelne Seite** aufgebaut ist und wie sie klingt — Kopf, Sektionen, Themen, Sprache,
Bilder —, steht in [So ist eine Seite aufgebaut](write_page.md). Lies beide Dateien, bevor du deine
erste Seite schreibst.

Wenn du nur eine Sache mitnimmst: **Jede Seite muss für Jugendliche ab 14 verständlich anfangen.**
Tiefe kommt danach und lässt sich überspringen.

Die Regeln hier sind eine Richtschnur, kein Gesetz. Passt eine Regel an einer Stelle nicht, weich
ab und schreib im Merge Request kurz, warum. Offene Entscheidungen stehen unter [TODO](#todo) am
Ende dieser Datei.

---

## Code und Doku im Monorepo

Diese Doku lebt im Monorepo `smasch/`, direkt unter `docs/` — auch die Seiten über das CMS. Der
Code steht daneben unter `code/web/` (Frontend) und `code/cms/` (Strapi-CMS) und wird aus den
beiden Arbeits-Repos dorthin gespiegelt; die Doku schreibst und änderst du hier.

- **Pfade zeigen auf `code/web/…` und `code/cms/…`** — die Stelle im Code, die eine Seite meint.
- **Noch nicht vorhanden:** `SECURITY.md`, `example-protopractice/` und die
  `LICENSE`-Dateien. Du darfst sie erwähnen, aber es gibt noch nichts zu verlinken.
- **`make`:** Die Dev-Ziele (`make all`, `make cms`, `make web`, `make logs`, `make down`,
  `make install`) stehen im `Makefile`. `make demo` und `make backup` gibt es noch nicht, statt
  ihrer nennst du die heutigen Befehle (`./localUp.sh`).
- **Veröffentlicht wird auf GitHub.** Ein „Merge Request" heißt dort „Pull Request".

---

## 1. Ordnerstruktur

```text
docs/
├── README.md                     Inhaltsverzeichnis für alle Sprachen
├── LICENSE                       CC BY 4.0 — gilt für alles unter docs/
├── write_doc.md                  diese Datei
├── write_page.md                 so ist eine einzelne Seite aufgebaut
├── images/                       alle Bilder, von allen Sprachen genutzt
│   └── <kapitel>/<name>.png
├── de/                           Quelle — hier wird zuerst geschrieben
│   ├── 00-ueberblick/
│   ├── 01-schnellstart/
│   ├── 02-erstes-projekt/
│   ├── 03-bausteine/
│   ├── 04-vorlagen-und-inhalte/
│   ├── 05-nutzer-rollen-berechtigungen/
│   ├── 06-uploads-und-bilder/
│   ├── 07-betreiben/
│   ├── 08-fehlerbehebung/
│   ├── 09-datenschutz/
│   ├── 10-entwicklung/
│   └── glossar.md
└── en/                           Übersetzung, gleiche Ordner- und Dateinamen wie de/
```

**Jedes Kapitel ist ein Ordner** — auch wenn es heute nur eine Seite hat. Wird aus einer Datei
später ein Ordner, brechen alle Links darauf. Ein Ordner enthält:

- `README.md` — die **Startseite des Kapitels** (siehe
  [Kapitel-README](write_page.md#3-kapitel-readme)). GitLab und GitHub zeigen sie automatisch,
  wenn man den Ordner öffnet.
- `<thema>.md` — eine **Themenseite** pro Thema (siehe
  [Aufbau einer Themenseite](write_page.md#2-aufbau-einer-themenseite)).

Hat ein Kapitel nur ein Thema, steht der Inhalt direkt in `README.md`. Wird es länger, wandert er
in Themenseiten, und `README.md` wird zur Übersicht.

### Die Kapitel

Jedes Kapitel beantwortet eine Leitfrage:

| Ordner                             | Leitfrage                                                                       | Vor allem für                        |
| ---------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------ |
| `00-ueberblick/`                   | Was ist die SMASCH-Plattform, und wie hängt alles zusammen?                     | alle                                 |
| `01-schnellstart/`                 | Wie fange ich an — erste Anmeldung, erste Demo?                                 | alle                                 |
| `02-erstes-projekt/`               | Wie führe ich ein Projekt von Anfang bis Ende durch?                            | Einzelmitglieder, Teilnehmer:innen   |
| `03-bausteine/`                    | Was kann jeder Baustein, und wie benutze ich ihn?                               | Einzelmitglieder, Admins & Redaktion |
| `04-vorlagen-und-inhalte/`         | Wie baue, übersetze und veröffentliche ich Projektvorlagen?                     | Admins & Redaktion                   |
| `05-nutzer-rollen-berechtigungen/` | Wer darf was sehen und ändern, und wie entstehen Konten?                        | alle                                 |
| `06-uploads-und-bilder/`           | Welche Dateien darf ich hochladen, und wer darf sie löschen?                    | alle                                 |
| `07-betreiben/`                    | Wie installiere, aktualisiere und sichere ich die SMASCH-Plattform?             | Betreiber:innen                      |
| `08-fehlerbehebung/`               | Etwas geht nicht — was nun?                                                     | alle                                 |
| `09-datenschutz/`                  | Welche Daten speichert die SMASCH-Plattform, wer sieht sie, wie lösche ich sie? | alle                                 |
| `10-entwicklung/`                  | Was muss ich wissen, um den Code zu erweitern?                                  | Entwickler:innen                     |

Manche Kapitel haben Seiten mit eigenem Aufbau — Bausteine, Fehlerbehebung, Datenschutz,
Entwicklung und das Glossar. Sie stehen unter [Sonderformen](write_page.md#4-sonderformen).

**Wer startet die SMASCH-Plattform wo?** 3 Kapitel beschreiben, wie man die Plattform startet. Damit sich nichts
doppelt:

- `01-schnellstart/` — die Demo mit einem Befehl und die erste Anmeldung. Keine Konfiguration.
- `07-betreiben/` — die Plattform auf einem Server einrichten und konfigurieren.
- `10-entwicklung/cms-einrichten.md` und `10-entwicklung/web-app-einrichten.md` — die Umgebung zum
  Entwickeln, getrennt nach CMS und Web-App. Für den ersten Start verlinken sie auf `01`.

**Faustregel:** Ordne eine Seite nach der Frage ein, mit der jemand sie sucht. „Warum kann die
Gruppe mein Post-it nicht löschen?" ist eine Rollenfrage (`05`), auch wenn die Antwort im
Code des Bausteins steckt. Die Baustein-Seite verlinkt dann dorthin.

**Eine Seite, eine Frage.** Jedes Thema auf einer Seite hilft, die Frage der Seite zu beantworten.
Gehört eine Voraussetzung in ein anderes Kapitel, bekommt sie einen Satz und einen Link dorthin —
kein eigenes Thema. Solange die Zielseite noch fehlt, darf ein kurzes Thema sie vertreten. Zieh es
um, sobald die Zielseite existiert.

### Kein eigenes Kapitel für das CMS

Wir ordnen die Doku nach **Themen, nicht nach Repos**. Das CMS (Strapi) bekommt kein eigenes
Kapitel. Jedes Thema beschreibt Web-App und CMS zusammen, getrennt nach Zielgruppe. Beispiel
„Rollen und Berechtigungen":

- **Einzelmitglieder:** Wer kann mein Projekt sehen und ändern?
- **Admins & Redaktion:** Wie vergebe ich Rollen im Strapi-Admin-Panel?
- **Entwickler:innen:** `setupPermissions.js`, Policies, `upload-ownership.js`.

Nur CMS-Wissen, das **kein** einzelnes Thema hat und übergreifend gilt (Inhaltsmodell,
Baustein-Register, Blueprints, Abgleich der Sprachversionen), kommt nach `10-entwicklung/`.

### Das Entwicklungskapitel

| Wissen                                                                                | Ort                                          |
| ------------------------------------------------------------------------------------- | -------------------------------------------- |
| Gilt für **ein** Thema (Konten, Uploads, ein Baustein …)                              | Entwickler:innen-Sektion der passenden Seite |
| Gilt **übergreifend** (Architektur, Einrichtung, Testen, Konventionen, Inhaltsmodell) | eine Seite in `10-entwicklung/`              |

Faustregel: Würde der Text auf mehr als einer Seite stehen müssen, gehört er nach `10`. Die Seiten
verlinken dann dorthin, statt ihn zu wiederholen.

Startliste für `10-entwicklung/` (darf wachsen):

| Datei                       | Inhalt                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| `README.md`                 | Übersicht, „Wo fange ich an?", Link auf `AGENTS.md`                                         |
| `architektur.md`            | Wie Web-App und CMS zusammenspielen (mit Mermaid-Diagramm)                                  |
| `werkzeuge-installieren.md` | Node, Git, Podman, Editor installieren (macOS und Windows)                                  |
| `cms-einrichten.md`         | CMS lokal: Container starten, Ports, Admin-Account, Rolle `public`, API-Token, Grunddaten   |
| `web-app-einrichten.md`     | Web-App lokal: Repo klonen, `.env`, `make`-Befehle, typische Probleme beim Einrichten       |
| `inhaltsmodell.md`          | Projekt, Projektvorlage, Tab, Baustein, Blueprint, Abgleich der Sprachversionen — technisch |
| `cms-kopplung.md`           | Die Listen, die in Web-App und CMS gemeinsam gepflegt werden müssen                         |
| `mehrsprachigkeit.md`       | Wörterbücher, Sprache im Pfad, Sprachversionen im CMS, Übersetzung mit DeepL                |
| `testen.md`                 | Teststrategie, Test-Kit, die 2 Ebenen der Barrierefreiheitstests                            |
| `barrierefreiheit.md`       | WCAG-Regeln, Überschriftenebenen, Bausteine für Barrierefreiheit                            |
| `sicherheit.md`             | Wie Policies, API-Rechte und Upload-Rechte funktionieren                                    |
| `berechtigungen.md`         | Jede freigeschaltete Aktion im CMS mit ihrer Absicherung, Rechte des API-Tokens             |
| `konventionen.md`           | Sprache im Code, Logging, Fehlerbehandlung in der Mapping-Schicht                           |

Wie eine `10`-Seite aufgebaut ist, steht unter
[Entwicklungsseite](write_page.md#44-entwicklungsseite-10-entwicklung).

### Ordnernamen und Dateinamen

- **Ordner auf oberster Ebene sind englisch** (`docs/images/`, `example-protopractice/`).
  Kapitel und Seiten unter `de/` und `en/` sind deutsch.
- **Nummer + kebab-case, nur ASCII:** `05-nutzer-rollen-berechtigungen/`, `konten.md`. Umlaute
  werden ersetzt: ä → ae, ö → oe, ü → ue, ß → ss. Nur Kapitelordner tragen eine Nummer.
- **Jede Sprache nutzt dieselben Ordner- und Dateinamen wie `de/`** — auch wenn sie deutsch sind.
  So bleiben die Dateipfade zwischen den Sprachen gleich.
- Baustein-Seiten heißen wie die CMS-Komponente des Bausteins, ohne das Präfix `bb-`: aus
  `bb-post-it-board.json` wird `03-bausteine/post-it-board.md`. Die Oberfläche hat keine festen
  Namen für Bausteine — die Redaktion gibt jedem einen eigenen Titel.

### Die 2 READMEs außerhalb der Kapitel

| Datei                     | Inhalt                                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `README.md` (Repo-Wurzel) | Was ist die SMASCH-Plattform (3–5 Sätze), die 3 `make`-Befehle, je ein Link „Hier anfangen" pro Zielgruppe |
| `docs/README.md`          | Inhaltsverzeichnis aller Kapitel und Seiten, alle Sprachen                                                 |

Steht etwas schon in einem Kapitel, verlinken die READMEs darauf, statt es zu wiederholen.

---

## 2. Zielgruppen

Wir schreiben für 3 Gruppen. Die **Nutzer:innen** teilen sich in Rollen auf, weil die SMASCH-Plattform
ihnen unterschiedliche Dinge erlaubt.

| Gruppe               | Rolle                  | Wer ist das?                                                                                        | Anmeldung                      |
| -------------------- | ---------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------ |
| **Nutzer:innen**     | **Einzelmitglieder**   | Leiten ein Projekt bei ihrem Partner                                                                | Web-App                        |
|                      | **Teilnehmer:innen**   | Eine Klasse oder Gruppe, die sich **ein** Konto teilt — meist zusammen mit dem Einzelmitglied       | Web-App                        |
|                      | **Admins & Redaktion** | Bauen Projektvorlagen, verwalten Konten, moderieren Inhalte. Auch Personen außerhalb des Kernteams. | Web-App und Strapi-Admin-Panel |
| **Betreiber:innen**  | –                      | z. B. die IT einer Schule oder Uni — installieren und pflegen die SMASCH-Plattform                  | Server                         |
| **Entwickler:innen** | –                      | Erweitern den Code, oft mit Hilfe von KI                                                            | Code                           |

Was jede Gruppe braucht:

- **Nutzer:innen:** klicken, ausfüllen, verstehen. **Kein** Code, keine Befehle.
- **Betreiber:innen:** installieren, aktualisieren, sichern. Etwas Technik, Befehle zum Kopieren.
- **Entwickler:innen:** Dateien, Zusammenhänge, Rezepte, Fallen.

Jede Seite bedient die Gruppen in einer eigenen Sektion, in fester Reihenfolge (siehe
[Aufbau einer Themenseite](write_page.md#2-aufbau-einer-themenseite)). Regeln für die Rollen:

- **Admins & Redaktion sind eine Gruppe von Menschen mit 2 Anmeldungen:** das Strapi-Admin-Panel
  (eigenes Konto, eigene Rollen), wo sie Projektvorlagen bauen und Inhalte pflegen, und die Web-App (ein
  Konto mit Kontotyp „Admin"), wo sie alle Projekte und Partner sehen. Den Großteil ihrer
  Arbeit erledigen sie im Strapi-Admin-Panel. Die Schritte eines Themas machen klar, wo sie passieren,
  z. B. „Öffne im Strapi-Admin-Panel den **Inhalts-Manager**".
- **Nicht diese Rolle:** Einzelmitglieder mit Bearbeitungsrechten auf der Seite ihres Partners (`editor` /
  `admin`) und Einzelmitglieder, denen ein Projekt gehört. Sie fallen unter die Rolle Einzelmitglieder.
- Faustregel: Wer nach der Nutzer:innen-Sektion aufhört zu lesen, hat trotzdem alles, was es für
  die Arbeit in der Oberfläche braucht — auch im Strapi-Admin-Panel.

---

## 3. Sprachen

- **`de/` ist die Quelle.** Neue Inhalte und Änderungen entstehen immer zuerst dort.
- **`en/` (und jede spätere Sprache) spiegelt `de/`** und darf hinterherhinken. Jede übersetzte
  Datei sagt im Kopf, von welchem deutschen Stand sie übersetzt ist (siehe
  [Kopf einer Seite](write_page.md#in-einer-übersetzung)).
- Wurde die deutsche Seite später geprüft, als die Übersetzung angibt, ist die Übersetzung veraltet.
- Fehlt eine übersetzte Seite noch, verlinkt `docs/README.md` an der Stelle auf die deutsche.
- **Übersetzt wird erst, wenn die deutsche Seite geprüft ist** (`Zuletzt geprüft` ist ein Datum).
- **Beim Übersetzen ändert sich kein Inhalt.** Fällt dabei ein Fehler auf, korrigierst du ihn
  zuerst in `de/` und übersetzt dann.
- **Eine neue Sprache** braucht eine eigene Spalte in den
  [festen Bezeichnungen](write_page.md#9-feste-bezeichnungen) und ihre Bezeichnungen in
  `eslint-rules/docs/shared.mjs` (siehe [Abschnitt 8](#8-automatische-prüfungen)).

Wie eine übersetzte Seite geschrieben wird — Beschriftungen der Oberfläche, Links, Regeln für
Englisch —, steht unter [Übersetzte Seiten](write_page.md#8-übersetzte-seiten).

---

## 4. Bestehende Dokumente übernehmen

Beide Repos haben schon Doku. Sie wird **umgeschrieben, nicht kopiert**: Aufbau und Sprache nach
[So ist eine Seite aufgebaut](write_page.md), keine Projektgeschichte („früher war …") — außer sie
erklärt eine Falle.

**An der alten Stelle ersetzt du den Text durch einen Link auf die neue Seite.** Erst löschen, wenn
niemand mehr die alte Stelle braucht. So gibt es nie 2 Wahrheiten, und KI-Agenten verlieren in der
Übergangszeit kein Wissen.

| Heute                                                        | Ziel                                                                                                                                   |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| web: `docs/testing.md`, `docs/testing_advanced.md`           | `10-entwicklung/testen.md`                                                                                                             |
| web: `docs/security.md`                                      | `10-entwicklung/sicherheit.md` — **ohne Schwachstellen und akzeptierte Risiken**, siehe [Abschnitt 6](#6-sicherheit-und-vertrauliches) |
| cms: `docs/creating-a-protopractice-template.md`             | `04-vorlagen-und-inhalte/`                                                                                                             |
| cms: `docs/permissions.md`                                   | `10-entwicklung/berechtigungen.md`                                                                                                     |
| cms: `CONTEXT.md`                                            | `glossar.md` (einfach) + `10-entwicklung/inhaltsmodell.md` (technisch)                                                                 |
| cms: `docs/strapi_doku.md`                                   | **Erst prüfen** — stammt aus „Project Marketplace". Nur Geprüftes nach `04` und `05`.                                                  |
| cms: `docs/locale-drift-audit.md`, `docs/refactor_batch2.md` | **Keine Doku.** Interne Audits und Tickets — als Issues anlegen, nicht veröffentlichen.                                                |
| web + cms: `CLEANUP.md`                                      | siehe unten                                                                                                                            |

---

## 5. Pflege

- **Wer Code ändert, den eine Seite beschreibt, ändert die Seite im selben Merge Request** und
  setzt `Zuletzt geprüft` neu.
- Pfade und Symbole unter „Wo liegt der Code?" müssen existieren. Beim Prüfen jede Zeile einmal
  öffnen.
- Übersetzungen dürfen nachgezogen werden. Bis dahin zeigt ihr Datum bei `Translated from`, dass
  sie hinterherhängen.
- Eine neue Seite kommt im selben Merge Request in die Kapitel-README und in `docs/README.md`.
- Markdown wird mit Prettier formatiert: `npx prettier --write docs`.

---

## 6. Sicherheit und Vertrauliches

Die Doku ist öffentlich. Was hier steht, liest auch jemand, der die SMASCH-Plattform angreifen will.

- **Offene Sicherheitslücken kommen nie in die Doku** — auch nicht als Falle, als „bekanntes
  Problem" oder als Punkt in der TODO-Sektion. Wer eine findet, meldet sie über den Weg in
  `SECURITY.md`.
- Erst wenn eine Lücke behoben ist, darf die Doku beschreiben, wie es jetzt funktioniert.
- **Auch bewusst in Kauf genommene Risiken bleiben intern.** Sie stehen nicht in der Doku, auch
  nicht für Betreiber:innen.
- **Keine Zugangsdaten, Tokens, internen Hostnamen oder echten Personendaten** — auch nicht in
  Beispielen. Nimm Platzhalter wie `<dein-token>` oder `cms.example.org`.
- Die Doku beschreibt, **wie** Rechte funktionieren (Rollen, Policies, wer was darf). Das hilft
  Betreiber:innen und schadet nicht.

**Bekannte Bugs** (die keine Sicherheitsprobleme sind) kommen in ein Issue, nicht in die Doku.
Brauchen Leser:innen bis zur Behebung einen Workaround, darf die Doku ihn kurz beschreiben und auf
das Issue verlinken. Ist der Bug behoben, verschwindet der Workaround.

---

## 7. Lizenz

- Alles unter `docs/` steht unter **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de)** (Datei `docs/LICENSE`).
  Dritte dürfen die Texte und Bilder frei weiterverwenden und anpassen — sie müssen SMASCH als Quelle nennen.
- Der Code hat seine eigene Lizenz (`LICENSE` in der Repo-Wurzel). Code-Beispiele in der Doku
  dürfen zusätzlich unter der Code-Lizenz genutzt werden.
- Wer zur Doku beiträgt, stimmt zu, dass der Beitrag unter CC BY 4.0 steht.
- **Zeig, dass beides erwünscht ist.** Die Doku darf dezent zum Weiterverwenden und Mitwirken einladen.
  Call-to-actions an passender Stelle, nicht aufdringlich. Wie ein solcher Hinweis aussieht und wo er steht,
  beschreibt [So ist eine Seite aufgebaut](write_page.md#24-einladen-zum-mitwirken-und-nachnutzen).
- **Fremde Bilder nur unter CC0 oder CC BY** — im Zweifel weglassen. Quelle und Lizenz stehen
  direkt unter dem Bild.

---

## 8. Automatische Prüfungen

`npm run lint:docs` prüft alles unter `docs/`. `npm run lint` prüft Code und Doku zusammen und
läuft in der CI bei jedem Merge Request. Ein Fehler blockiert den Merge, eine Warnung nicht.

| Regel                      | Stufe   | Prüft                                                                                                         |
| -------------------------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `markdown/recommended`     | Fehler  | Alt-Text, Sprache an Code-Blöcken, Überschriftenebenen, Anker in derselben Datei                              |
| `docs/page-header`         | Fehler  | h1 + Kopf mit **Für:** / **Zuletzt geprüft:** (Übersetzungen: **Translated from:**), gültige Rollen und Datum |
| `docs/audience-sections`   | Fehler  | Zielgruppen-Sektionen: bekannt, richtige Reihenfolge, nicht leer                                              |
| `docs/topic-parts`         | Fehler  | Die Rollenzeile nennt nur Rollen aus dem Kopf                                                                 |
| `docs/details-block`       | Fehler  | `<summary>` hat eine Beschriftung, Leerzeile nach `</summary>`                                                |
| `docs/no-broken-links`     | Fehler  | Relative Links und Anker in anderen Dateien existieren                                                        |
| `docs/stale-page`          | Warnung | `Zuletzt geprüft` älter als 365 Tage oder „noch nicht geprüft"; Übersetzung älter als ihre Quelle             |
| `docs/no-belittling-words` | Warnung | „einfach", „natürlich", „offensichtlich" … (Englisch: "simply", "just", "obviously", "of course")             |

Die `docs/…`-Regeln wirken in `docs/de/` und `docs/en/`. Sie liegen in `eslint-rules/docs/`. Die
Bezeichnungen, die sie kennen, stehen in `eslint-rules/docs/shared.mjs` — eine neue Sprache braucht
dort ihre Bezeichnungen, bis dahin überspringen die Regeln ihren Ordner. Wer in der Tabelle
[Feste Bezeichnungen](write_page.md#9-feste-bezeichnungen) etwas ändert, prüft, ob die Datei
mitgeändert werden muss.

Was die Prüfungen **nicht** können: verständliche Sprache, richtige Inhalte, passende Bilder, ob
Pfade unter „Wo liegt der Code?" existieren, absolute Links auf das eigene Repo. Dafür ist die
[Checkliste](#11-checkliste-vor-dem-merge) da.

---

## 9. Wenn du ein KI-Agent bist

Für dich gilt alles in dieser Datei und in [So ist eine Seite aufgebaut](write_page.md) — und
zusätzlich:

1. **Lies zuerst** beide Leitfäden, die README des Kapitels und das Glossar. Schau dir die
   Nachbarseiten an, damit du nichts doppelt schreibst.
2. **Lies den Code, bevor du schreibst.** Jede Aussage über die Software hat eine Quelle: eine
   Datei, ein Symbol, ein Schema oder die laufende App. Kannst du sie nur teilweise belegen — du
   hast den Code gelesen, das Verhalten aber nicht gesehen —, schreib sie und leg einen Punkt unter
   **Zu prüfen** an ([Die TODO-Sektion](write_page.md#23-die-todo-sektion)), der sagt, was du
   geprüft hast. Kannst du sie gar nicht belegen, kommt sie nicht in die Seite. Nenne sie dann als
   offene Frage im Merge Request.
3. **Altes Wissen ist ein Hinweis, keine Quelle.** Was in
   alter Doku steht,prüfst du gegen den Code, bevor du es übernimmst.
4. **Schreib immer `Zuletzt geprüft: noch nicht geprüft`.** Auch wenn du jeden Pfad geöffnet und
   jedes Symbol gefunden hast: Du hast die Schritte nicht in der laufenden App ausprobiert. Ein
   Mensch setzt das Datum, nachdem er die Seite geprüft hat.
5. **Erfinde keine Beschriftungen.** Texte der Oberfläche kommen aus dem Wörterbuch der
   Seitensprache, z. B. `code/web/src/dictionaries/de.ts`.
6. **Mach keine Screenshots**, wenn du dafür nicht eingerichtet bist. Setz an die Stelle einen
   Platzhalter: `<!-- Screenshot: Board nach dem ersten Post-it, post-it-board-erstes-post-it.png -->`,
   und leg dafür einen Punkt unter **Vor dem Release** an.
7. **Beim Übersetzen** übersetzt du die ganze Seite und änderst keinen Inhalt.
8. **Alles, was noch offen ist, kommt in die TODO-Sektion** — Links, die du nicht setzen konntest,
   Issues, die angelegt werden müssen, Aussagen, die zu prüfen sind. Lass es nicht in einem
   Kommentar oder nur im Merge Request stehen.
9. **Fasse am Ende zusammen:** welche Seiten du angelegt oder geändert hast, welche Aussagen du
   gegen welche Dateien geprüft hast und welche Seiten eine TODO-Sektion haben. Das kommt in den
   Merge Request.

---

## 10. Die Doku reviewen

Wenn du fertige Doku reviewst, halte dich an diese Vorgaben:

Kontext: Die SMASCH-Plattform ist eine Web-App (Next.js) für Projektpartnerschaften über ein Strapi-CMS.
Die Doku wird als Open Source veröffentlicht. Eine Seite mit „Zuletzt geprüft: noch nicht geprüft" und einer
TODO-Sektion ist in diesem Stadium erwartet — melde das nicht als Befund.

Schwerpunkt des Reviews: Ist das eine gute, lesbare, knappe und sauber aufgebaute Doku? **Kein**
tiefes Review der Richtigkeit. Du darfst die wichtigsten Aussagen stichprobenartig am Code prüfen
(Web-App in `code/web/src`, CMS in `code/cms/src`, Beschriftungen der Oberfläche in
`code/web/src/dictionaries/de.ts`), aber halte das knapp.

Dimensionen des Reviews:

1. Lesbarkeit und Einfache Sprache für die Zielgruppe jeder Sektion (Einzelmitglieder sind keine
   Technikleute; Satzlänge, Fachwörter, erklärte Begriffe, Ansprache).
2. Knappheit: Füllwörter, Sektionen, die wegfallen oder zusammengelegt werden können.
3. Aufbau und Fluss: Beantwortet das Kapitel die Fragen, die man erwarten würde? Ist die
   Reihenfolge der Seiten in der README sinnvoll? Sind die Überschriften aufgabenorientiert und
   gleich gebaut? Stimmt die Aufteilung auf die Seiten (steht etwas auf der falschen Seite)?
4. Einhaltung von [So ist eine Seite aufgebaut](write_page.md): Kopf, Rollenzeilen,
   Kurzeinleitungen (bei langen Themen da, bei kurzen weggelassen), „So geht's:", `<details>`,
   Blöcke für Entwickler:innen (Tabellen unter „Wo liegt der Code?", Fallen in der Form „Was
   passiert / Warum / Was tun"), TODO-Regeln, feste Bezeichnungen, Beschriftungen der Oberfläche
   fett und wortgleich.
5. Einheitlichkeit über die Seiten: Begriffe (ein Wort pro Sache, wie im Glossar), Detailtiefe, wie
   Elemente der Oberfläche benannt werden, Linkstil.
6. Nutzen für jede Zielgruppe: Kommt ein Einzelmitglied allein mit der Nutzer:innen-Sektion zurecht?
   Findet jemand, der neu im Code ist, schnell die richtigen Dateien? Fehlen naheliegende Fragen?
7. Barrierefreiheit der Doku selbst: Linktexte, die ohne Zusammenhang verständlich sind, Tabellen
   oder Listen, Überschriftenebenen, Screenshot-Platzhalter, die später Alt-Text brauchen.
8. Alles, was dem Projekt in einem öffentlichen Open-Source-Repo peinlich wäre (Ton, interner
   Jargon, durchgesickerte interne Details, allzu offene Beschreibungen von Bugs).
9. Einladung zum Mitwirken und Nachnutzen: Nutzt die Seite, wo es sich anbietet, einen dezenten
   Hinweis zum Weiterverwenden oder Mitwirken? Ist er ein „Kann", höchstens einer je Sektion, und
   nicht aufdringlich? Verlinkt er keine noch fehlenden Dateien (`CONTRIBUTING.md`)?

Ausgabeformat: eine nummerierte Liste von Befunden, die wichtigsten zuerst. Für jeden Befund: Datei

- Überschrift (oder „ganzes Kapitel"), Schwere (hoch / mittel / niedrig), das Problem in 1–2 Sätzen
  und ein konkreter Vorschlag (wo sinnvoll mit umformuliertem Text). Fass nichts zu vagen Themen
  zusammen — jeder Befund muss umsetzbar sein. Schließe mit 3–5 Sätzen Gesamteindruck.

---

## 11. Checkliste vor dem Merge

Mit ⚙ markierte Punkte prüft `npm run lint:docs` mit.

**Inhalt und Ablauf**

- [ ] `Zuletzt geprüft` ist ein Datum, an dem die Seite zuletzt händisch geprüft/gegengelesen wurde
      (Nutzer:innen-Sektionen: in der App ausprobiert), und **Zu prüfen** ist leer — sonst „noch
      nicht geprüft"
- [ ] Alles, was noch offen ist, steht als Punkt in der TODO-Sektion, der letzten Sektion der Seite
      — dort keine Sicherheitslücken
- [ ] Die Seite beantwortet eine Frage; Voraussetzungen aus anderen Kapiteln sind ein Satz und ein
      Link
- [ ] Keine offenen Sicherheitslücken, Zugangsdaten oder echten Personendaten
- [ ] Neue Seite in Kapitel-README und `docs/README.md` eingetragen
- [ ] Neue übersetzte Seite: Links in dieser Sprache, die bisher auf die deutsche Fassung zeigten,
      umgehängt
- [ ] Übernommenes Wissen an der alten Stelle/alte Doku durch einen Link ersetzt
- [ ] `npx prettier --write docs` ausgeführt

**Die Seite selbst** ([So ist eine Seite aufgebaut](write_page.md))

- [ ] ⚙ Kopf mit **Für:** (Rollen, nicht „Nutzer:innen") und **Zuletzt geprüft:** (Übersetzungen:
      **Translated from:**)
- [ ] „Worum geht's?" ist für Jugendliche ab 14 verständlich
- [ ] ⚙ Sektionen in der Reihenfolge Nutzer:innen → Betreiber:innen → Entwickler:innen, keine leer
- [ ] Themen, die nicht für alle Rollen gelten, haben eine `_Für: …_`-Zeile
- [ ] Schritte für Admins & Redaktion machen klar, ob sie im Strapi-Admin-Panel oder in der Web-App
      passieren
- [ ] Lange Themen beginnen mit einer Kurzeinleitung als Zitat; `<details>` nur, wenn nötig
- [ ] Entwickler:innen-Sektion: echte Pfade, beide Seiten (CMS + Web-App), wo nötig
- [ ] Sprache passt zur Sektion ([Sprachregeln](write_page.md#5-sprachregeln)); du-Form; ⚙ kein
      „einfach", „natürlich", „offensichtlich"
- [ ] Beschriftungen der Oberfläche aus dem Wörterbuch der Seitensprache (`de.ts`, `en.ts`) oder
      aus dem Strapi-Admin-Panel übernommen
- [ ] Neue Fachbegriffe im Glossar und beim ersten Vorkommen verlinkt
- [ ] Bilder: Testdaten, ⚙ Alt-Text, richtiger Ordner, fremde Bilder mit Quelle und Lizenz
- [ ] ⚙ Relative Links funktionieren; keine absoluten Links auf das eigene Repo
- [ ] Wo es sich anbietet, lädt ein dezenter Hinweis zum Weiterverwenden (CC BY) oder Mitwirken ein —
      höchstens einer je Sektion, als „Kann"; Links auf noch fehlende Dateien stehen in der
      TODO-Sektion

---

## 12. Bewusste Entscheidungen

Diese Entscheidungen haben wir mit Absicht getroffen. Wer eine ändern will, bespricht das vorher.
Die Entscheidungen zum Format einer Seite stehen in
[So ist eine Seite aufgebaut](write_page.md#11-bewusste-entscheidungen).

| Entscheidung                                                   | Warum                                                                                             |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Deutsch ist die Quelle, Übersetzungen folgen                   | Das Kernteam und die Personen, die die SMASCH-Plattform zuerst nutzen, arbeiten auf Deutsch.      |
| Ordner auf oberster Ebene englisch, Kapitel und Seiten deutsch | Die Struktur ist international lesbar, der Inhalt entsteht auf Deutsch.                           |
| Alle Sprachen nutzen die Ordner- und Dateinamen von `de/`      | Übersetzungspaare sind leicht zu finden, Dateipfade bleiben gleich.                               |
| Nach Themen ordnen, nicht nach Repos                           | Leser:innen suchen mit einer Frage, nicht nach Web-App oder CMS.                                  |
| Eine Datei pro Thema für alle Zielgruppen                      | Ein Datum bei `Zuletzt geprüft` statt drei. Wer liest, sieht, dass es tiefer geht.                |
| Jedes Kapitel ist ein Ordner                                   | Wächst ein Kapitel, brechen keine Links.                                                          |
| Admins & Redaktion sind eine Nutzer:innen-Rolle                | Das Strapi-Admin-Panel ist eine Oberfläche, kein Code. Auch Menschen ohne Technik nutzen es.      |
| Doku unter CC BY 4.0                                           | Alle dürfen sie frei nachnutzen. Passt zu jeder Code-Lizenz.                                      |
| Die Prüfungen testen die Struktur, nicht alles                 | Sprache und Inhalt beurteilen Menschen besser. Zu strenge Regeln bremsen das Schreiben.           |
| Sicherheitslücken und akzeptierte Risiken bleiben intern       | Die Doku ist öffentlich.                                                                          |
| Seiten von einer KI beginnen als „noch nicht geprüft"          | Nur ein Mensch kann die Schritte in der laufenden App ausprobieren.                               |
| Bekannte Bugs kommen in Issues, nicht in die Doku              | Die Doku beschreibt, wie es funktionieren soll. Nach dem Bugfix bliebe eine falsche Seite zurück. |
| Doku lädt dezent zum Mitwirken und Nachnutzen ein              | Open Source lebt von Beiträgen und Nachnutzung; ein aufdringlicher Daueraufruf nutzt sich ab.     |

---

## TODO

Offene Entscheidungen. Wer eine davon klärt, trägt das Ergebnis in den passenden Abschnitt ein und
löscht den Punkt hier. Offene Entscheidungen zum Format einer Seite stehen in
[So ist eine Seite aufgebaut](write_page.md#todo).

- [ ] **Code-Lizenz festlegen.** Keines der beiden Repos hat bisher eine. Die Entscheidung liegt
      bei der Projektleitung (Förderbedingungen, Copyleft ja oder nein). Bis dahin ist `LICENSE`
      in der Repo-Wurzel ein Platzhalter. Die Doku-Lizenz (CC BY 4.0) passt zu jeder Code-Lizenz.
- [ ] **Beiträge rechtlich absichern.** Der Satz in [Abschnitt 7](#7-lizenz) („Wer zur Doku
      beiträgt, stimmt zu …") braucht ein `CONTRIBUTING.md`, ggf. mit DCO (Developer Certificate
      of Origin).
- [ ] **`SECURITY.md` anlegen.** Ein öffentliches Repo braucht ab dem ersten Tag einen Weg, um
      Sicherheitslücken vertraulich zu melden. [Abschnitt 6](#6-sicherheit-und-vertrauliches)
      verweist darauf. (→ Milan)
- [ ] **Die `make`-Befehle für Demo und Betrieb festlegen:** Die Dev-Ziele (`make all`, `make cms`,
      `make web`, `make logs`, `make down`, `make install`) gibt es im `Makefile` und
      `10-entwicklung` beschreibt sie. Offen bleiben `make demo` (01-schnellstart, braucht die
      Web-App im Compose) und `make backup` (07-betreiben, Sichern/Wiederherstellen). (→ Birte/Milan)
