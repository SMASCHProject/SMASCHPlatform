# So ist eine Seite aufgebaut

Diese Datei legt fest, wie eine einzelne Seite unter `docs/de/` und `docs/en/` aufgebaut ist und
wie sie klingt: Kopf, Sektionen, die Teile eines Themas, Sprache, Links und Bilder. Wie die Doku
als Ganzes organisiert ist — Kapitel, Zielgruppen, Sprachen, Pflege, Prüfungen —, steht in
[So schreiben wir die Doku](write_doc.md). Lies diese Datei zuerst.

Wenn du nur eine Sache mitnimmst: **Jede Seite muss für Jugendliche ab 14 verständlich anfangen.**
Tiefe kommt danach und lässt sich überspringen.

Die Regeln hier sind eine Richtschnur, kein Gesetz. Passt eine Regel an einer Stelle nicht, weich
ab und schreib im Merge Request kurz, warum. Offene Entscheidungen stehen unter [TODO](#todo) am
Ende dieser Datei. Für eine neue Seite kopierst du die
[Vorlage](#10-vorlage-zum-kopieren-themenseite).

**Zwei Wörter, zwei Bedeutungen:** Eine **Sektion** ist ein `##`-Teil einer Doku-Seite, z. B.
`## Für Nutzer:innen` oder `## Siehe auch`. Ein **Abschnitt** ist ein nummerierter Teil dieser
beiden Leitfäden, z. B. „Abschnitt 2.1".

---

## 1. Kopf einer Seite

Jede Seite — Themenseite und Kapitel-README — beginnt mit Titel, Kopf und einer Einführung für
alle:

```markdown
# Konten

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-14

Worum geht's? 3–5 Sätze, die jede Person versteht. Was ist das Thema, und warum ist es wichtig?
```

- **Die leere `>`-Zeile zwischen den Kopfzeilen ist nötig.** Ohne sie zeigen GitLab und GitHub
  beide Zeilen als eine an.
- **Für:** die Rollen und Gruppen aus den [Zielgruppen](write_doc.md#2-zielgruppen), für die die
  Seite Inhalt hat. Bei Nutzer:innen nennst du die **Rolle**, nicht „Nutzer:innen".
- **Zuletzt geprüft:** das Datum, an dem ein Mensch die Seite zuletzt **geprüft** hat. Bei
  Inhalten für Entwickler:innen heißt das: gegen den Code. Bei Schritten in den Sektionen für
  Nutzer:innen und Betreiber:innen heißt das: **in der laufenden App ausprobiert** — den Code zu
  lesen reicht nicht. Änderst du Inhalt, prüfst du die geänderten Stellen und setzt das Datum neu —
  so merken auch die Übersetzungen, dass sich etwas geändert hat. Kein Commit-Hash — der
  verschwindet beim Squash-Merge.
- **Noch nicht geprüft?** Ein Entwurf, den noch niemand geprüft hat, trägt
  `**Zuletzt geprüft:** noch nicht geprüft`. Seiten, die eine KI geschrieben hat, beginnen immer
  so. Die Prüfungen warnen, bis jemand ein Datum einträgt.

### In einer Übersetzung

Die Bezeichnung der Übersetzung (Englisch: **Translated from:**) ersetzt **Zuletzt geprüft:**. Sie
verlinkt die deutsche Quelle und nennt deren Datum bei `Zuletzt geprüft`, von dem übersetzt wurde:

```markdown
> **For:** Teachers · Pupil groups · Admins & editors · Developers
>
> **Translated from:** [de/05-nutzer-rollen-berechtigungen/konten.md](../../de/05-nutzer-rollen-berechtigungen/konten.md), as of 2026-10-14
```

---

## 2. Aufbau einer Themenseite

Nach dem Kopf folgen die Sektionen der Zielgruppen, **in dieser Reihenfolge**:

1. `## Für Nutzer:innen`
2. `## Für Betreiber:innen`
3. `## Für Entwickler:innen`

Eine Sektion ohne Inhalt lässt du weg — keine leere Überschrift.

Am Ende darf `## Siehe auch` stehen: Links auf verwandte Seiten, jeweils mit einem halben Satz,
warum man dort hinschauen sollte. So finden Leser:innen den Weg zu Themen, die in einem anderen
Kapitel stehen.

Ganz am Schluss darf `## TODO` stehen — die offenen Punkte der Seite (siehe
[Abschnitt 2.3](#23-die-todo-sektion)).

### 2.1 Ein Thema für Nutzer:innen und Betreiber:innen

Jedes Thema in der Nutzer:innen- und der Betreiber:innen-Sektion ist eine `###`-Überschrift. Es
hat diese Teile:

| Teil                   | Form                        | Inhalt                                                                    |
| ---------------------- | --------------------------- | ------------------------------------------------------------------------- |
| **Kurzeinleitung**     | Zitat, 1–3 Sätze            | Was ist das, wozu brauche ich es?                                         |
| **Erklärung**          | Schritte, Text oder Tabelle | Das eigentliche Wissen. Schritt-Anleitungen beginnen mit `**So geht's:**` |
| **Technische Details** | `<details>`-Block, optional | Hintergrund für Neugierige. Darf übersprungen werden.                     |

**Die Kurzeinleitung** ist ein Zitatblock (`> …`) ohne Bezeichnung. Leser:innen erkennen sie auf
einen Blick und können danach aufhören zu lesen. Bei einem kurzen Thema ist sie optional — besteht
das ganze Thema aus 2 Sätzen, ist es schon die Kurzeinleitung. **Bei einem langen Thema ist sie
Pflicht**, z. B. wenn es nicht auf einen Bildschirm passt oder Schritte plus einen `<details>`-Block
hat. Ein Hinweis wie `> **Achtung:**` behält seine fette Bezeichnung, damit man beides
unterscheiden kann.

Endet ein Ablauf mit einem sichtbaren Ergebnis, sag am Schluss, **woran man merkt, dass es
geklappt hat**: „Dein Post-it erscheint mit deinem Namen auf dem Board." Das ist eine Empfehlung,
keine Pflicht.

**Gilt ein Thema nicht für alle Nutzer:innen-Rollen** im Seitenkopf, steht direkt unter der
Überschrift eine Rollenzeile: `_Für: Lehrkräfte_`. Ohne Rollenzeile gilt das Thema für alle
Nutzer:innen-Rollen der Seite.

**Admins & Redaktion arbeiten an 2 Orten.** Ihre Schritte machen klar, ob sie im Strapi-Admin-Panel
oder in der Web-App passieren, z. B. „Öffne im Strapi-Admin-Panel den **Content Manager**" (siehe
[Zielgruppen](write_doc.md#2-zielgruppen)).

```markdown
### Ein Konto anlegen

_Für: Lehrkräfte_

> Mit einem Konto kannst du dich anmelden und an Protopraktiken mitarbeiten.

**So geht's:**

1. Klicke oben rechts auf **Jetzt registrieren**.
2. Gib deine E-Mail-Adresse und ein Passwort ein.
3. Öffne die E-Mail, die du bekommst, und klicke auf den Link darin.

![Das Registrierungsformular mit den Feldern E-Mail und Passwort](../../images/05-nutzer-rollen-berechtigungen/registrieren.png)

<details>
<summary>Technische Details</summary>

Das Konto liegt im CMS (Strapi) im Plugin „Users & Permissions". …

</details>
```

Regeln für den `<details>`-Block:

- Die Zusammenfassung beginnt mit **„Technische Details"**. Auf Seiten mit mehreren Blöcken hängst
  du an, worum es geht: „Technische Details: Wie das Konto gespeichert wird". So unterscheiden auch
  Screenreader-Nutzer:innen die Blöcke.
- **Nach `</summary>` steht eine Leerzeile.** Sonst zeigen GitLab und GitHub das Markdown darin als
  Rohtext. Vor `</details>` ist eine Leerzeile üblich, aber nicht nötig.
- **Nichts außerhalb des Blocks darf vom Block abhängen.** Wer ihn zugeklappt lässt, versteht
  trotzdem alles.
- Keine Überschriften und keine weiteren `<details>` im Block. Zwischentitel schreibst du fett.
- Wird ein Block länger als etwa eine Bildschirmseite, gehört der Inhalt auf eine eigene Seite.

### 2.2 Die Entwickler:innen-Sektion

Diese Sektion ist technisch. Sie beginnt mit einer Kurzeinleitung als Zitat, wie in
[Abschnitt 2.1](#21-ein-thema-für-nutzerinnen-und-betreiberinnen). Danach darfst du frei erklären —
als Text oder mit eigenen `###`-Themen. Am Ende stehen die festen Blöcke, die zum Thema passen:

```markdown
## Für Entwickler:innen

> 2–4 Sätze: Wie hängt dieser Bereich technisch zusammen?

Freie Erklärung, optional mit Mermaid-Diagramm oder eigenen ###-Themen.

### Wo liegt der Code?

### Rezept: \<Aufgabe>

### Fallen

### KI-Prompts
```

Die ganze Sektion ist schon der technische Teil. `<details>`-Blöcke sind hier optional — für
Wissen, das man zum Arbeiten nicht braucht, aber gut kennen sollte.

**Schreib, was der Code nicht verrät.** Wer eine Datei liest, sieht, was der Code tut. Die Doku
erklärt, was man dort nicht sieht: warum es so gebaut ist, die Verträge zwischen Web-App und CMS,
die Reihenfolge über Systeme hinweg und was bricht, wenn man es ändert. Erzähl keine Funktion
Schritt für Schritt nach und kopiere keine Feldlisten — das veraltet mit der nächsten Änderung.
Verlinke stattdessen die Datei.

#### Wo liegt der Code?

Eine Tabelle mit **echten Pfaden und Symbolnamen**, damit Menschen und KI-Agenten direkt
hinspringen können. Pfade sind relativ zur Wurzel des Monorepos (`code/web/…`, `code/cms/…`).
Nenne die **Einstiegspunkte und die Dateien, die man für typische Aufgaben ändern muss** — nicht
jede beteiligte Datei. Faustregel: höchstens etwa 8 Zeilen.

```markdown
| Was                         | Datei                                             | Symbol            |
| --------------------------- | ------------------------------------------------- | ----------------- |
| Erlaubte Profilfelder (CMS) | `code/cms/src/features/users/updateOwnProfile.js` | `WRITABLE_FIELDS` |
| Body-Typ (Frontend)         | `code/web/src/types/User/remote/user.ts`          | `ROwnProfileBody` |
```

Betrifft ein Thema **Frontend und CMS**, stehen beide Seiten in der Tabelle. Es gibt keinen
geteilten Typvertrag — wer nur eine Seite ändert, baut einen Fehler.

- **Keine Zeilennummern** — sie stimmen nach dem nächsten Commit nicht mehr. Nenne Datei und
  Symbol.
- **Code-Ausschnitte kurz halten** (Richtwert: 20 Zeilen) und nur zeigen, wenn der genaue Text
  zählt, z. B. eine Signatur. Sonst reichen Pfad und Symbol.

#### Rezept: \<Aufgabe>

Eine nummerierte Checkliste für eine typische Erweiterung, z. B. „Rezept: Neues Profilfeld".

- Jeder Schritt ist **eine** Handlung an **einer** Datei.
- Reihenfolge so, wie man es wirklich tun muss (meist: CMS zuerst, dann Frontend).
- Am Ende steht, **wie man prüft, dass es geklappt hat** (Befehl, Seite im Browser, Test).

#### Fallen

Bekannte Stolpersteine. Jede Falle hat 3 Teile: was passiert, warum, was tun. Gibt es eine
Fehlermeldung, steht sie **wörtlich** drin — nach genau diesem Text suchen Menschen und
KI-Assistenten.

```markdown
- **Skalare Felder in `populate`** — Was passiert: Strapi antwortet mit 400
  `Invalid key … at content.…`, die Meldung nennt den falschen Pfad. Warum: Seit Strapi 5.51
  prüft der Query-Validator strenger. Was tun: Nur Relationen und Komponenten populaten, nie
  Text- oder Zahlfelder.
```

Eine Falle beschreibt, wie man einen Fehler **vermeidet**. Ein bekannter Bug ist keine Falle, eine
offene Sicherheitslücke auch nicht — siehe
[Sicherheit und Vertrauliches](write_doc.md#6-sicherheit-und-vertrauliches).

#### KI-Prompts

Fertige Prompts, die man in Claude, Copilot & Co. einfügen kann. **Nur auf Seiten mit einem
Rezept** — dort lohnt es sich. Ein Prompt

- steht in einem ` ```text `-Block,
- beginnt mit **„Lies zuerst …"** und nennt die Doku-Seiten, die der Agent kennen muss. `AGENTS.md`
  nennst du nicht — die liest jeder Agent von selbst,
- nennt das Ziel in einem Satz und die konkreten Dateien aus „Wo liegt der Code?",
- ist kurz (Richtwert: 15 Zeilen) — der Agent soll die Doku lesen, der Prompt wiederholt sie nicht,
- hat Platzhalter in spitzen Klammern: `<feldname>`,
- enthält keine Regeln unseres Teams (z. B. „committe nichts") — die gelten nicht für alle.

````markdown
```text
Lies zuerst docs/de/05-nutzer-rollen-berechtigungen/konten.md (Sektion
„Für Entwickler:innen"). Füge dem eigenen Profil das Feld <feldname> vom Typ <typ> hinzu.
Folge dem Rezept „Neues Profilfeld" und ändere CMS und Frontend gemeinsam.
```
````

### 2.3 Die TODO-Sektion

Manches lässt sich nicht erledigen, während eine Seite entsteht: Die Seite, auf die ein Link zeigen
soll, gibt es noch nicht, ein Bug braucht erst ein Issue, ein Screenshot fehlt. Und manche Aussagen
lassen sich nicht ganz belegen — ein KI-Agent kann den Code lesen, aber nicht zusehen, wie die App
eine E-Mail verschickt. Jede Seite sammelt diese offenen Punkte in einer Sektion `## TODO`.
**Vor dem Open-Source-Release müssen alle TODO-Sektionen verschwunden sein.**

```markdown
## TODO

**Vor dem Release:**

- [ ] „Tandemschulen verbinden": den Satz zu Kapitel 05 durch einen Link ersetzen, sobald die Seite
      zu Tandemschulen existiert. (→ Birte/Milan)
- [ ] „Den Assistenten öffnen": den Screenshot `protopraktik-anlegen-schritte.png` machen
      (Platzhalter im Text). (→ Birte/Milan)

**Zu prüfen:**

- [ ] „Passwort zurücksetzen bei Gruppenkonten": Die E-Mail zum Zurücksetzen geht an eine Person,
      der die Protopraktik gehört. Gelesen in `resolveRecoveryEmails`; nicht mit einer echten
      E-Mail ausprobiert. (→ Aliena/Testperson)
```

- **Position:** immer die letzte Sektion einer Seite — Themenseite, Kapitel-README oder
  `10`-Seite —, nach `## Siehe auch`. Die Überschrift ist wortgleich `## TODO`, damit
  `grep -rn "^## TODO" docs/de` jede Seite mit offenen Punkten auflistet.
- **2 Gruppen,** jede eine fette Bezeichnung mit einer Checkbox-Liste darunter. Eine leere Gruppe
  lässt du weg.
    - **Vor dem Release:** Arbeit, die noch zu tun ist — Links auf Seiten, die es noch nicht gibt,
      Screenshots, Glossar-Einträge.
    - **Zu prüfen:** Aussagen auf der Seite, die sich beim Schreiben nur teilweise belegen ließen.
      Sag, was geprüft wurde und was fehlt: „Gelesen in `can-create.js`; nicht in einem echten
      Request gesehen."
- **Ein Punkt, eine Aufgabe.** Beginne mit dem Namen des Themas in Anführungszeichen, damit man die
  Stelle findet. Schreib so, dass jemand anderes die Aufgabe ohne Rückfrage erledigen kann.
- **Jeder Punkt nennt am Ende, wer ihn übernimmt** — in Klammern mit Pfeil, direkt hinter dem letzten
  Satz: `(→ Birte/Milan)`. Mehrere Namen trennt ein `/`. So ist klar, bei wem der offene Punkt liegt.
- **Erledigt heißt gelöscht.** Hak die Box nicht ab — lösch den Punkt. Sind beide Gruppen leer,
  löschst du die Sektion.
- **Platzhalter bleiben im Text.** Ein Screenshot-Platzhalter oder ein Satz wie „Die vollständigen
  Schritte folgen in Kapitel 04" markiert die Stelle, der Punkt macht sie auffindbar. Behebe beides
  zusammen.
- **Zu prüfen blockiert das Datum.** Wer die Seite prüft, arbeitet **Zu prüfen** ab: Stimmt eine
  Aussage, lösch den Punkt; stimmt sie nicht, korrigiere die Seite. `Zuletzt geprüft` bekommt erst
  ein Datum, wenn **Zu prüfen** leer ist. Punkte unter **Vor dem Release** dürfen bleiben.
- **Routineprüfungen bleiben kurz.** Die Schritte in der laufenden App auszuprobieren gehört
  ohnehin zur Prüfung. Nenne diese Schritte als kurze Punkte — Thema und was auszuprobieren ist,
  mehr nicht: `- [ ] „Schritt 3": mit einem Gruppennamen speichern, den es schon gibt.` Die
  ausführliche Form (was geprüft wurde, was fehlt) ist für Aussagen, die beim Review sonst
  durchrutschen würden.
- **Keine Sicherheitslücken.** Die Sektion ist öffentlich wie der Rest der Seite.
  Sicherheitsprobleme gehen den Weg, den
  [Sicherheit und Vertrauliches](write_doc.md#6-sicherheit-und-vertrauliches) beschreibt — auch
  nicht als „Issue anlegen für …".
- **Wird nicht übersetzt.** Die Sektion gibt es nur in `de/`. Ändert ein Punkt später die deutsche
  Seite, zieht die Übersetzung nach wie bei jeder anderen Änderung.

### 2.4 Einladen zum Mitwirken und Nachnutzen

Die SMASCH-Plattform ist Open Source. Die Doku darf zeigen, dass das Weiterverwenden der Inhalte und
das Mitwirken am Projekt erwünscht sind — **dezent und an der passenden Stelle**, nicht als Daueraufruf (siehe
[Ansprache](#ansprache)). Ein solcher Hinweis ist ein **Kann**, keine Pflicht.

Form: ein Zitatblock mit fetter Bezeichnung, wie ein Hinweis. So ist er auf einen Blick erkennbar
und überspringbar. Es gibt zwei:

- **Weiterverwenden** (englisch: **Reuse**) — für Leser:innen, die Code-Inhalte übernehmen. Gerne auch Möglichkeiten aufzeigen,
  wie Teile des Codes anderweitig wiederverwendbar wären.
- **Mitwirken** (englisch: **Get involved**) — für Beiträge zu Code und Doku. Am Ende einer
  Zielgruppen-Sektion (meist der für Entwickler:innen) oder als Block in `## Siehe auch`.

```markdown
> **Weiterverwenden:** Diese Anleitung steht unter CC BY 4.0. Kopiere und passe sie für deine Schule
> an. Nenne dieses Projekt als Quelle.

> **Mitwirken:** Fehlt etwas oder stimmt etwas nicht mehr? Beiträge sind willkommen. Der Leitfaden
> dazu (`CONTRIBUTING.md`) folgt.
```

Regeln, damit es nicht aufdringlich wird:

- **Höchstens einer je Sektion**, und nur, wo er sich anbietet.
- **Übersetzungen** zitieren die Bezeichnung in ihrer Sprache (**Reuse:**, **Get involved:**), wie
  jede andere Beschriftung auch.

---

## 3. Kapitel-README

`README.md` ist die Startseite eines Kapitels. Sie **zeigt den Weg** durch das Kapitel. Inhalt, der
für das ganze Kapitel gilt, darf auch hier stehen — z. B. das Rezept „Neuen Baustein anlegen" in
`03-bausteine/README.md`.

```markdown
# 05 Nutzer, Rollen und Berechtigungen

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Betreiber:innen · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-14

Worum geht's? 3–5 Sätze für alle.

## Seiten in diesem Kapitel

| Seite                                                     | Worum geht's?                          | Für                            |
| --------------------------------------------------------- | -------------------------------------- | ------------------------------ |
| [Konten](konten.md)                                       | Konto anlegen, ändern, löschen         | Lehrkräfte, Admins & Redaktion |
| [Gruppenkonten](gruppenkonten.md)                         | Ein Konto für eine ganze Schülergruppe | Lehrkräfte, Schülergruppen     |
| [Rollen und Berechtigungen](rollen-und-berechtigungen.md) | Wer darf was sehen und ändern?         | alle                           |

## Hier anfangen

- **Lehrkräfte:** [Ein Konto anlegen](konten.md#ein-konto-anlegen)
- **Admins & Redaktion:** [Rollen vergeben](rollen-und-berechtigungen.md#rollen-vergeben)
- **Entwickler:innen:** [Wo liegt der Code?](rollen-und-berechtigungen.md#wo-liegt-der-code)
```

Hat das Kapitel nur ein Thema, entfallen „Seiten in diesem Kapitel" und „Hier anfangen", und die
README folgt dem Aufbau einer Themenseite.

---

## 4. Sonderformen

### 4.1 Baustein-Seite (`03-bausteine/<baustein>.md`)

Baustein-Seiten folgen diesem Aufbau, damit man Bausteine leicht vergleichen kann:

```markdown
# Post-it-Board

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-14

Worum geht's? 2–3 Sätze: Was macht dieser Baustein?

![Ein Post-it-Board mit drei bunten Zetteln](../../images/03-bausteine/post-it-board.png)

## Für Nutzer:innen

### Wofür nutze ich ihn?

Kurzeinleitung + typische Einsätze im Unterricht.

### So legst du ihn in einer Vorlage an

_Für: Admins & Redaktion_ — Kurzeinleitung / So geht's / `<details>`-Block „Technische Details"

### So arbeitest du damit

_Für: Lehrkräfte, Schülergruppen_ — Kurzeinleitung / So geht's

### Einstellungen

Kurzeinleitung + Tabelle: Einstellung | Was sie bewirkt.

## Für Entwickler:innen

> …

### Wo liegt der Code?

CMS-Component-JSON, UID in `BuildingBlockType`, Mapper-Case in `mapBuildingBlocks.ts`,
`populate`-Pfade (CMS-Registry und `fetchTabs.ts`), React-Komponente.

### Fallen
```

`03-bausteine/README.md` ist eine Tabelle aller Bausteine (Name, ein Satz, Link) plus das Rezept
„Neuen Baustein anlegen" — einmal zentral, nicht auf jeder Baustein-Seite.

### 4.2 Fehlerbehebung (`08-fehlerbehebung/`)

Eine Seite pro Bereich, z. B. `anmelden.md`, `hochladen.md`, `server.md`. Auf der Seite ist ein
Thema ein **Problem**:

```markdown
### Ich bekomme keine Bestätigungs-E-Mail

_Für: Lehrkräfte_

> Meistens liegt die E-Mail im Spam-Ordner.

**So löst du es:**

1. Schau im Spam-Ordner nach.
2. …

<details>
<summary>Technische Details</summary>

Ursache auf Server-Seite, Logzeilen, Konfiguration …

</details>
```

Die Überschrift beschreibt das Problem so, wie die betroffene Person es erlebt — nicht die
technische Ursache.

### 4.3 Datenschutz (`09-datenschutz/`)

Jede Seite in `09` beginnt nach dem Kopf mit diesem Hinweis:

```markdown
> **Hinweis:** Diese Seite beschreibt, wie die SMASCH-Plattform mit Daten umgeht. Sie ist keine
> Rechtsberatung. Verantwortlich für den Datenschutz ist, wer die Plattform betreibt.
```

### 4.4 Entwicklungsseite (`10-entwicklung/`)

Welches Wissen nach `10` gehört, steht unter
[Das Entwicklungskapitel](write_doc.md#das-entwicklungskapitel). Eine `10`-Seite ist nur für
Entwickler:innen. Deshalb gibt es keine Zielgruppen-Sektionen:

- Kopf wie in [Abschnitt 1](#1-kopf-einer-seite), mit `**Für:** Entwickler:innen`.
- Jedes Thema ist eine `##`-Überschrift. Die Kurzeinleitung als Zitat folgt den Regeln aus
  [Abschnitt 2.1](#21-ein-thema-für-nutzerinnen-und-betreiberinnen). `<details>`-Blöcke sind
  erlaubt wie in [Abschnitt 2.2](#22-die-entwicklerinnen-sektion).
- Danach dürfen `## Wo liegt der Code?`, `## Rezept: <Aufgabe>`, `## Fallen` und `## KI-Prompts`
  folgen — mit denselben Regeln wie in [Abschnitt 2.2](#22-die-entwicklerinnen-sektion).
- `## Siehe auch` und `## TODO` dürfen die Seite abschließen, wie auf jeder Seite.
- Beispiel: [`de/10-entwicklung/barrierefreiheit.md`](de/10-entwicklung/barrierefreiheit.md).

### 4.5 Glossar (`de/glossar.md`)

- Ein Eintrag pro Begriff, alphabetisch, jeder als `##`-Überschrift — so ist er per Anker
  verlinkbar (`glossar.md#protopraktik`).
- Jeder Eintrag: **ein Satz in Einfacher Sprache**, danach optional ein Beispiel.
- Heißt der Begriff **in der Oberfläche** anders, steht das im Eintrag:
  „Gruppenkonto — in der Oberfläche: **Gruppenaccount**".
- Heißt der Begriff **im Code** anders, steht auch das im Eintrag:
  „Schülergruppe — im Code: `pupils_group`".
- **Synonyme und Übersetzungen der Produktbegriffe** stehen im Eintrag, damit man den Begriff unter
  jedem Wort findet: „Protopraktik — auch: Protopraxis; englisch: protopractice". Das übersetzte
  Glossar nennt umgekehrt das deutsche Wort: "Protopractice — German: Protopraktik".
- Kommt ein neuer Begriff in eine Seite, kommt er im selben Merge Request ins Glossar.
- **Bevor du einen Begriff prägst, prüf das Glossar und die Rollennamen**
  ([Zielgruppen](write_doc.md#2-zielgruppen)). Ein neuer Begriff darf mit keinem bestehenden
  kollidieren — „Protopraktik-Admin" neben der Rolle „Admins & Redaktion" lässt „Admin" zwei Dinge
  bedeuten. Nimm lieber das Wort, das die Oberfläche verwendet.

---

## 5. Sprachregeln

Wie einfach die Sprache sein muss, hängt davon ab, wer liest:

| Wo                                                         | Ziel                                                                                            |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| „Worum geht's?", jede Kurzeinleitung, Nutzer:innen-Sektion | **Einfache Sprache**, verständlich ab 14 Jahren                                                 |
| Betreiber:innen-Sektion, `<details>`-Blöcke                | Einfach, aber Fachbegriffe sind erlaubt, wenn sie erklärt oder ins Glossar verlinkt sind        |
| Entwickler:innen-Sektion, `10`-Seiten                      | Klar und kurz. **Genauigkeit geht vor** — lieber ein Fachbegriff als eine ungenaue Umschreibung |

Einfache Sprache ist nicht Leichte Sprache: Wir schreiben für Jugendliche und Erwachsene ohne
Fachwissen, nicht nach dem Regelwerk der Leichten Sprache.

### Sätze

- **Kurze Sätze.** In Einfacher Sprache: Richtwert höchstens 15 Wörter.
- **Eine Aussage pro Satz.** Lieber 2 Sätze als ein Nebensatz. Verschachtle keine Nebensätze.
- **Das Verb früh, die Satzklammer kurz.** Steht zwischen den Teilen eines Verbs viel Text, geht der
  Sinn verloren: „Lade das Bild hoch, das du verwenden willst", nicht „Lade das Bild, das du für das
  Board deiner Klasse verwenden willst, hoch".
- **Aktiv statt passiv:** „Klicke auf **Speichern**", nicht „Es muss gespeichert werden".
- **Verben statt Nomen.** Vermeide den Nominalstil: „wenn du das Bild hochlädst", nicht „beim
  Hochladen des Bildes" oder „nach erfolgtem Upload".
- **Indikativ statt Konjunktiv:** „Das Board zeigt alle Post-its", nicht „Das Board würde alle
  Post-its zeigen".
- **Keine doppelte Verneinung:** „Du kannst das ändern", nicht „Das ist nicht unmöglich".
- **Lange Wörter gliedern.** Hat ein zusammengesetztes Wort mehr als 3 Teile, setz einen
  Bindestrich: „Protopraktik-Vorlage", „Upload-Berechtigung".
- **Zahlen als Ziffern:** „3 Schritte", nicht „drei Schritte".

Beispiele für Einfache Sprache:

| Statt                                                                    | Besser                                                                      |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| „Nachdem du das Board angelegt hast, das auch die Tandemschule sieht, …" | „Lege das Board an. Die Tandemschule sieht es auch. Dann …"                 |
| „Das Post-it wird gespeichert."                                          | „Die SMASCH-Plattform speichert dein Post-it."                              |
| „Es stehen verschiedene Sichtbarkeitsoptionen zur Verfügung."            | „Du kannst wählen, wer dein Profil sieht: niemand, deine Schule oder alle." |
| „Nach erfolgter Freigabe durch die Redaktion …"                          | „Die Redaktion gibt die Vorlage frei. Danach …"                             |
| „Vergiss nicht, vorher zu speichern."                                    | „Speichere zuerst. Dann …"                                                  |
| „Der Dialog erscheint."                                                  | „Ein Fenster geht auf. Oben steht **Neues Post-it**."                       |

**Test:** Lies den Absatz laut. Wenn du stolperst, stolpern Leser:innen auch.

### Ansprache

- Wir sprechen Leser:innen mit **du** an, kleingeschrieben: „du", „dein".
- **Geschlechtergerecht:** Nimm zuerst eine neutrale Form, wenn es eine gibt: „Lehrkräfte",
  „alle, die …", „wer …". Sonst gendern wir mit **Doppelpunkt**: Nutzer:innen, Entwickler:innen
  (siehe [TODO](#todo)).
- Keine Wörter, die Leser:innen klein machen: **„einfach", „natürlich", „offensichtlich",
  „selbstverständlich"** streichen, ebenso „nur" im Sinn von „das ist nur ein Klick". Was für dich
  einfach ist, ist es für andere vielleicht nicht.
- **Einladend, nicht drängend.** Die SMASCH-Plattform ist Open Source — die Doku darf zeigen, dass
  Nachnutzen und Mitwirken erwünscht sind. Tu das dezent: ein freundlicher Hinweis an der passenden Stelle, kein
  Daueraufruf. Wie und wo ein solcher Hinweis steht, beschreibt
  [Abschnitt 2.4](#24-einladen-zum-mitwirken-und-nachnutzen).

### Begriffe

- **Ein Wort pro Sache.** Was im Glossar „Protopraktik" heißt, heißt in der Doku überall so — nicht
  mal „Projekt", mal „Praxis". Das Glossar nennt Synonyme, z. B. „Protopraxis" für Protopraktik —
  benutzt wird in der Doku trotzdem nur ein Wort.
- **SMASCH oder SMASCH-Plattform?** „SMASCH" ist das Projekt und seine Idee, die
  „SMASCH-Plattform" die Software. Geht es um die Software, schreib immer „SMASCH-Plattform",
  nie nur „SMASCH". Nach der ersten Nennung im Absatz genügt „die Plattform" oder „sie". Zitierte
  Beschriftungen der Oberfläche und Titel fremder Dokumente bleiben, wie sie sind. Siehe
  [Glossar](de/glossar.md#smasch-plattform).
- **Fachbegriffe beim ersten Vorkommen auf der Seite erklären** und ins Glossar verlinken:
  „Das [CMS](../glossar.md#cms) — das Programm, in dem alle Inhalte gespeichert sind — …".
- **Deutsche Wörter vor Anglizismen**, wenn es ein gängiges gibt: „hochladen" statt „uploaden",
  „Einstellungen" statt „Settings". Eingeführte Wörter wie Browser, Link oder Server bleiben. Nennt
  die Oberfläche etwas anders, gilt ihr Wort.
- **Beschriftungen der Oberfläche fett und wortgleich**, z. B. **Profil bearbeiten**. Schreib sie
  ab, nicht aus dem Gedächtnis. Es gibt 2 Quellen:
    - **Web-App:** das Wörterbuch `code/web/src/dictionaries/de.ts`.
    - **Strapi-Admin-Panel:** Menüs und Knöpfe übersetzt Strapi selbst — stell die Sprache des
      Strapi-Admin-Panels auf Deutsch. Namen von Inhaltstypen und Bausteinen kommen aus dem Feld
      `displayName` der Schema-Dateien in `code/cms/src/` und sind **englisch**, z. B.
      **BB PostBoard**. Du übernimmst sie unverändert.
- **Nennt die Oberfläche etwas anders als die Doku**, gilt in Klick-Anleitungen die Beschriftung
  der Oberfläche. Der Glossar-Eintrag nennt beide Wörter (siehe
  [Abschnitt 4.5](#45-glossar-deglossarmd)).
- Code, Dateinamen, Befehle und Feldnamen in `Backticks`.

### Aufbau und Zeichen

- Abläufe als **nummerierte Liste**, Aufzählungen ohne Reihenfolge als Punkte.
- Tabellen nur, wenn wirklich verglichen wird.
- Hinweise, die man nicht verpassen darf, als Zitatblock mit fetter Bezeichnung:
  `> **Achtung:** Gelöschte Protopraktiken lassen sich nicht wiederherstellen.` Ein Zitat ohne
  Bezeichnung ist die Kurzeinleitung eines Themas.
- Jeder Code-Block hat eine Sprachangabe (` ```bash `, ` ```ts `, ` ```text `).
- **Deutsche Anführungszeichen** im Fließtext: „so". In Code, Pfaden und Befehlen gelten die
  Zeichen, die der Code verlangt.

---

## 6. Links

- Immer **relative Links**: `[Glossar](../glossar.md)`,
  `[Bild](../../images/05-nutzer-rollen-berechtigungen/registrieren.png)`.
- Keine absoluten URLs auf das eigene Repo. Die brechen bei Forks und Spiegeln.

### Links in übersetzten Seiten

- Links in `en/` zeigen auf `en/`. Gibt es die Zielseite auf Englisch noch nicht, zeigt der Link
  auf die deutsche Seite (`../../de/…`).
- **Anker ändern sich beim Übersetzen.** Aus `#ein-konto-anlegen` wird `#creating-an-account`.
  Beim Übersetzen jeden Link mit `#` anpassen — die Prüfungen melden vergessene.

---

## 7. Bilder und Diagramme

### Screenshots

- Aufgenommen in der **deutschen Oberfläche** — im Strapi-Admin-Panel auf Deutsch. Alle
  Sprachen nutzen dieselben Bilder.
- Ablage: `docs/images/<kapitelordner>/<name>.png`, Name in kebab-case nach den Regeln für
  Dateinamen, z. B. `images/05-nutzer-rollen-berechtigungen/registrieren.png`.
- **Nur Testdaten**, am besten aus `example-protopractice/`. **Keine echten Namen, Gesichter,
  E-Mail-Adressen oder Schulnamen** — siehe Kapitel 09 Datenschutz. Erfundene Namen sollen als
  erfunden erkennbar sein („Musterschule Nord").
- Heller Modus, Browser-Zoom 100 %, ohne Browser-Rahmen, Fensterbreite 1440 px — so sehen alle
  Bilder gleich aus. Speichere als PNG und komprimiere die Datei: Bilder bleiben für immer in der
  Git-Geschichte.
- **Alt-Text ist Pflicht**, in der Sprache der Seite. Er beschreibt, was auf dem Bild wichtig ist —
  nicht „Screenshot".
- Ein Screenshot nur, wenn er beim Verstehen hilft. Jeder Screenshot veraltet mit der nächsten
  Design-Änderung.
- **Fremde Bilder nur unter CC0 oder CC BY** — im Zweifel weglassen. Quelle und Lizenz stehen
  direkt unter dem Bild (siehe [Lizenz](write_doc.md#7-lizenz)).

### Diagramme

- Diagramme als **Mermaid-Codeblock** (` ```mermaid `), nicht als Bilddatei. GitLab und GitHub
  stellen sie dar, und sie lassen sich bearbeiten und übersetzen.
- Klein halten: Richtwert höchstens 10 Knoten.
- **Direkt danach ein Satz, der sagt, was das Diagramm zeigt.** Screenreader lesen Mermaid nicht
  sinnvoll vor.

---

## 8. Übersetzte Seiten

Wann und was übersetzt wird, steht unter [Sprachen](write_doc.md#3-sprachen). Auf der Seite selbst
gilt:

- **Übersetze die ganze Seite und ändere keinen Inhalt.**
- **Der Kopf** nennt die deutsche Quelle und ihr Datum (siehe
  [Abschnitt 1](#in-einer-übersetzung)).
- **Pfade bleiben deutsch.** Die Übersetzung liegt unter demselben Namen wie die Quelle, z. B.
  `en/05-nutzer-rollen-berechtigungen/konten.md`.
- **Übersetzungen zitieren Beschriftungen der Oberfläche in ihrer eigenen Sprache**, aus dem
  Wörterbuch dieser Sprache (z. B. `en.ts`) — Leser:innen sehen ihre eigene Oberfläche: "Click
  **Save**". Screenshots bleiben deutsch. Direkt neben einem Screenshot steht die deutsche
  Beschriftung in Klammern, damit man sie im Bild findet: "Click **Save** (Speichern)".
- **Links und Anker** folgen [Abschnitt 6](#links-in-übersetzten-seiten).
- **KI-Prompts** zeigen auf die übersetzte Seite und stehen in der Sprache der Übersetzung.
- **Keine TODO-Sektion** — die gibt es nur in `de/` (siehe [Abschnitt 2.3](#23-die-todo-sektion)).
- **Bezeichnungen für den Aufbau** kommen aus der Spalte der Sprache in den
  [festen Bezeichnungen](#9-feste-bezeichnungen).

### Englisch

Die englische Übersetzung folgt denselben [Sprachregeln](#5-sprachregeln), angepasst an Englisch:

- **Plain language** an denselben Stellen, an denen Deutsch Einfache Sprache verwendet. Richtwert
  15–20 Wörter pro Satz.
- Leser:innen werden mit **you** angesprochen.
- Geschlechtergerecht: "they" für eine einzelne Person, "teachers" statt "he or she".
- Der Produktbegriff ist **protopractice** (Plural: protopractices).
- Die Software heißt **SMASCH platform** (klein geschrieben), das Projekt **SMASCH** — wie im
  Deutschen.
- Lass **"simply", "just", "obviously", "of course"** weg.
- Beschriftungen der Oberfläche kommen aus `code/web/src/dictionaries/en.ts`; im Strapi-Admin-Panel
  stellst du die Sprache auf Englisch. Die `displayName`s von Inhaltstypen und Bausteinen bleiben
  unverändert.
- Englische Anführungszeichen: "so".

---

## 9. Feste Bezeichnungen

Diese Bezeichnungen sind **wortgleich** zu verwenden. Einen Teil davon nutzen die
[automatischen Prüfungen](write_doc.md#8-automatische-prüfungen), um die Struktur zu erkennen. Die
englische Spalte nennt die Bezeichnungen auf englischen Seiten — sie sind nicht immer eine
Übersetzung der deutschen Bezeichnung in derselben Zeile. Eine neue Sprache braucht eine eigene
Spalte.

| Deutsch                   | Englisch                          |
| ------------------------- | --------------------------------- |
| `**Für:**`                | `**For:**`                        |
| `**Zuletzt geprüft:**`    | `**Translated from:**`            |
| `noch nicht geprüft`      | –                                 |
| `## Für Nutzer:innen`     | `## For users`                    |
| `## Für Betreiber:innen`  | `## For operators`                |
| `## Für Entwickler:innen` | `## For developers`               |
| Lehrkräfte                | Teachers                          |
| Schülergruppen            | Pupil groups                      |
| Admins & Redaktion        | Admins & editors                  |
| Betreiber:innen           | Operators                         |
| Entwickler:innen          | Developers                        |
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

Die Bezeichnungen, die die Prüfungen kennen, stehen in `eslint-rules/docs/shared.mjs`. Wer an
dieser Tabelle etwas ändert, prüft, ob die Datei mitgeändert werden muss.

---

## 10. Vorlage zum Kopieren: Themenseite

````markdown
# <Titel>

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Betreiber:innen · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Worum geht's? 3–5 Sätze für alle.

## Für Nutzer:innen

### <Thema>

_Für: <Rolle>_

> …

**So geht's:**

1. …

<details>
<summary>Technische Details</summary>

…

</details>

## Für Betreiber:innen

### <Thema>

> …

**So geht's:**

1. …

## Für Entwickler:innen

> …

### Wo liegt der Code?

| Was | Datei | Symbol |
| --- | ----- | ------ |
|     |       |        |

### Rezept: <Aufgabe>

1. …
2. Prüfen: …

### Fallen

- **<Falle>** — Was passiert: … Warum: … Was tun: …

### KI-Prompts

```text
Lies zuerst docs/de/NN-kapitel/<seite>.md (Sektion „Für Entwickler:innen"). …
```

## TODO

**Vor dem Release:**

- [ ] „<Thema>": … (→ <Name>)

**Zu prüfen:**

- [ ] „<Thema>": <Aussage>. Geprüft: … Nicht geprüft: … (→ <Name>)
````

---

## 11. Bewusste Entscheidungen

Diese Entscheidungen haben wir mit Absicht getroffen. Wer eine ändern will, bespricht das vorher.
Die Entscheidungen zur Doku als Ganzes stehen in
[So schreiben wir die Doku](write_doc.md#12-bewusste-entscheidungen).

| Entscheidung                                                             | Warum                                                                                                      |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| Technische Tiefe in `<details>`, nicht auf eigenen Seiten                | GitLab und GitHub zeigen die Blöcke ohne Werkzeug an, und sie stehen beim Kontext.                         |
| `Zuletzt geprüft` ist ein Datum, kein Commit-Hash                        | Der Hash verschwindet beim Squash-Merge.                                                                   |
| Offene Punkte stehen auf der Seite, in der TODO-Sektion                  | Sie bleiben nach dem Merge bei ihrem Text. Eine Suche zeigt, was noch fehlt.                               |
| Screenshots nur in der deutschen Oberfläche                              | Ein Bildsatz statt einer pro Sprache. Bilder veralten schneller als Text.                                  |
| Übersetzungen zitieren Beschriftungen der Oberfläche in ihrer Sprache    | Leser:innen sehen ihre eigene Oberfläche. Die Wörterbücher passen 1:1 über die Keys.                       |
| Diagramme mit Mermaid                                                    | Lassen sich bearbeiten und übersetzen.                                                                     |
| „nur" steht nicht auf der Liste der Wörter, die Leser:innen klein machen | Meist heißt es „ausschließlich" und ist richtig.                                                           |
| Geschlechtergerecht zuerst neutral, sonst mit Doppelpunkt                | Neutrale Formen lesen sich am flüssigsten; der Doppelpunkt ist kürzer als Doppelnennungen.                 |
| Einladen zum Mitwirken/Nachnutzen ist ein „Kann", als Hinweis-Block      | Dezent statt aufdringlich; die fette Bezeichnung macht ihn überspringbar, eine Pflicht würde ihn abnutzen. |

---

## TODO

Offene Entscheidungen. Wer eine davon klärt, trägt das Ergebnis in den passenden Abschnitt ein und
löscht den Punkt hier.

- [ ] **Gendern mit Doppelpunkt bestätigen.** Einige Bundesländer untersagen Genderzeichen an
      Schulen, und für Screenreader ist das Zeichen umstritten. Da Schulen die Doku nachnutzen und
      Deutsch die Quelle ist, betrifft das jede Seite — die Entscheidung bewusst treffen.
