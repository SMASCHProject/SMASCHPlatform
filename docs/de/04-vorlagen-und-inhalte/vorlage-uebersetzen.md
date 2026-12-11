# Eine Projektvorlage übersetzen

> **Für:** Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Die SMASCH-Plattform gibt es auf Deutsch, Englisch und Polnisch. Jede [Projektvorlage](../glossar.md#projektvorlage) braucht
deshalb alle 3 Sprachen. Du baust sie nicht 3-mal von Hand. Du baust die deutsche Fassung fertig.
Dann kopiert eine Aktion im [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) die Struktur in
die anderen Sprachen. Danach übersetzt du nur noch die Texte. Diese Seite zeigt dir, wie das geht.

## Für Nutzer:innen

### Die wichtigste Regel: gleiche Bausteine in allen Sprachen

> Jede Sprache hat dieselben [Bausteine](../glossar.md#baustein) in derselben Reihenfolge. Sonst
> fehlen in einer Sprache Einträge, die in einer anderen stehen.

Schreibt eine Teilnehmergruppe ein Post-it, speichert die SMASCH-Plattform es in allen 3 Sprachen des Projekts.
Dafür sucht sie in jeder Sprache den passenden Baustein. Das klappt nur, wenn alle Sprachen
gleich aufgebaut sind. Deshalb gilt:

- **Übersetze nur.** Füge in einer einzelnen Sprache keine Bausteine hinzu, lösche keine und
  verschiebe keine.
- **Das gilt auch innerhalb eines Bausteins:** gleich viele [Container](../glossar.md#container),
  Abschnitte und Fragen, in derselben Reihenfolge.
- **Bau zuerst die deutsche Fassung ganz fertig.** Dann starten die anderen Sprachen mit der
  vollständigen Struktur.

<details>
<summary>Technische Details: Wie die SMASCH-Plattform die Sprachen zuordnet</summary>

Die Plattform sucht in jeder Sprache den n-ten Baustein derselben Art: das 2. **Post-it-Board** im Tab gehört zum 2. **Post-it-Board** in den anderen Sprachen. Innerhalb eines Bausteins zählt die
Position — der 1. Container zum 1. Container, die 2. Frage zur 2. Frage. Fehlt der passende
Baustein in einer Sprache, fehlt dort der neue Eintrag.

</details>

### Schritt 1: Die Struktur jedes Tabs kopieren

> Die Aktion **Copy structure to the other languages** legt die fehlenden Sprachen eines Tabs an.
> Sie übernimmt alle Bausteine und die deutschen Texte. Die Texte übersetzt du später.

**So geht's:**

1. Öffne im **Content Manager** unter **Tabs** einen Tab deiner Projektvorlage mit der Sprache
   **German (de)**.
2. Klicke rechts auf **Copy structure to the other languages**. Du findest die Aktion auch in der Liste der Tabs im Menü jeder Zeile.

    ![Tab „das-gartenprojekt-1-start" mit der Sprache German (de): rechts unter Eintrag der Knopf Copy structure to the other languages](../../images/04-vorlagen-und-inhalte/tab-bearbeiten.png)

3. Ein Fenster geht auf. Oben steht **Copy structure**. Klicke auf **Bestätigen**.

    ![Fenster „Copy structure": Die fehlenden Sprachen des Tabs und seiner Untertabs werden aus der gewählten Sprache angelegt, vorhandene bleiben unverändert. Unten die Knöpfe Abbrechen und Bestätigen](../../images/04-vorlagen-und-inhalte/tab-struktur-kopieren-dialog.png)

4. Oben erscheint eine Meldung. Unter **Created** steht jeder neu angelegte Tab mit seiner
   Sprache, z. B. `das-gartenprojekt-1-start:en`. Unter **Skipped** stehen die Tabs und Sprachen, die es
   schon gab. Klappt etwas nicht, steht es unter **Errors**.

    ![Grüne Meldung nach dem Kopieren: Created ist leer, unter Skipped stehen die englische und die polnische Fassung des Tabs](../../images/04-vorlagen-und-inhalte/tab-struktur-kopieren-meldung.png)

5. Wiederhole das für jeden Tab, der oben in der Projektvorlage steht.

Die Untertabs eines Tabs kopiert die Aktion gleich mit. Du kannst sie aber auch einzeln kopieren.

Die Aktion legt nur **fehlende** Sprachen an. Gibt es eine Sprache schon, lässt die Aktion sie in
Ruhe und meldet sie unter **Skipped**. Du kannst die Aktion also ohne Risiko noch einmal ausführen.
Deine Übersetzungen bleiben erhalten.

Woran du merkst, dass es geklappt hat: Stell oben rechts die Sprache auf **English (en)**. Der Tab
zeigt dieselben Bausteine wie auf Deutsch, mit den deutschen Texten.

### Schritt 2: Die Projektvorlage in den anderen Sprachen anlegen

> Die Projektvorlage braucht in jeder Sprache einen übersetzten Namen und ihre Tabs. Eine neue Sprache
> der Projektvorlage hat noch keine Tabs. Du verbindest sie von Hand — deshalb kopierst du die Tabs vorher
> in Schritt 1.

**So geht's:**

1. Öffne im **Content Manager** unter **Projektvorlagen** deine Projektvorlage.
2. Klicke oben rechts auf die Sprachauswahl und dann auf **Sprache English (en) erstellen**.

    ![Offene Sprachauswahl der Projektvorlage: German und English sind veröffentlicht, darunter „Sprache Polish (pl) erstellen"](../../images/04-vorlagen-und-inhalte/vorlage-sprachen.png)

3. Übersetze den `name`. Den `identifier` musst du nicht noch einmal eintragen.
4. Füge unter `tabs` dieselben Tabs hinzu wie auf Deutsch, in derselben Reihenfolge. Füge keine
   Untertabs hinzu.
5. Klicke auf **Speichern**.
6. Wiederhole die Schritte für **Polish (pl)**.

Fehlt ein Tab in der Auswahl unter `tabs`, gibt es ihn in dieser Sprache noch nicht. Kopiere ihn
dann zuerst wie in Schritt 1.

### Schritt 3: Die Texte übersetzen

> Jetzt übersetzt du jeden Tab in jeder Sprache. Du änderst nur Texte, nie die Struktur.

**So geht's:**

1. Öffne einen Tab und stell die Sprache auf **English (en)**.
2. Übersetze alle Texte, z. B. `tabLabel`, `subtabsTitle`, `blockTitle`, `blockDescription`,
   `containerTitle`, `sectionTitle` und `question`. Was jedes Feld bedeutet, steht in der
   [Felder und Eingabemasken im Strapi-Admin-Panel](felder.md).
3. Tausche Bilder oder Dateien aus, wenn es sie in dieser Sprache anders gibt.
4. Klicke auf **Speichern**.
5. Wiederhole das für alle Tabs und danach für **Polish (pl)**.

Zum Schluss veröffentlichst du die Projektvorlage in jeder Sprache, wie in
[Die Projektvorlage veröffentlichen](vorlage-erstellen.md#schritt-6-die-projektvorlage-veröffentlichen)
beschrieben.

Prüf danach, dass die Projektvorlage in allen 3 Sprachen vollständig und gleich aufgebaut ist: Starte in
der Web-App ein Projekt aus deiner Projektvorlage und wechsle dort die Sprache. Tabs, Bausteine und
Texte erscheinen dann in jeder Sprache — so, wie Einzelmitglieder und Teilnehmergruppen sie sehen.

### Später einen Baustein hinzufügen

> Die Aktion zum Kopieren hilft dir nur beim ersten Mal. Kommt später ein Baustein dazu, fügst du
> ihn in jeder Sprache von Hand hinzu.

**So geht's:**

1. Füge den Baustein auf Deutsch an der richtigen Stelle hinzu und klicke auf **Speichern**.
2. Stell die Sprache auf **English (en)**. Füge denselben Baustein an **derselben Stelle** hinzu,
   fülle ihn auf Englisch aus und klicke auf **Speichern**.
3. Mach dasselbe für **Polish (pl)**.
4. Prüf in allen 3 Sprachen, dass die Bausteine in derselben Reihenfolge stehen.

Beim Löschen gilt dasselbe: Lösch den Baustein in allen 3 Sprachen.

**Einen neuen Untertab anhängen:** Lege den Untertab auf Deutsch an und kopiere ihn wie in
Schritt 1. Verbinde ihn dann in jeder Sprache unter `subtabs` des übergeordneten Tabs.

## Für Entwickler:innen

> Die Aktion ist eine eigene Erweiterung des Strapi-Admin-Panels. Sie ruft eine Admin-Route im CMS
> auf. Diese legt für einen Tab und seine direkten Untertabs die fehlenden Sprachversionen an. Die
> Bausteine laufen dabei durch dasselbe Register wie beim Start eines Projekts.

Der Ablauf:

1. `CopyToLocalesAction` hängt sich als Document Action in den Content Manager. Sie erscheint nur
   bei `api::tab.tab` und nimmt die gerade gewählte Sprache als Quelle.
2. `POST /tab-copy/to-locales` ist eine Admin-Route, keine Content-API. Sie verlangt eine
   Anmeldung im Strapi-Admin-Panel und das Recht `explorer.update` auf `api::tab.tab`.
3. `copyTabToLocales` holt die Zielsprachen aus dem i18n-Plugin, kopiert zuerst die Untertabs und
   dann den Tab selbst. Die Bausteine bereinigt `blueprintOf` aus dem Baustein-Register. Antwort:
   `{ created, skipped, failed }`.

Die Zuordnung der Sprachen beim Schreiben auf Boards (n-ter Baustein seiner Art) steckt im
`code/cms/src/features/building-blocks/locate.js` und `mutateBlock.js`. Mehr dazu in
[Kopplung von Web-App und CMS](../09-entwicklung/cms-kopplung.md).

### Wo liegt der Code?

| Was                           | Datei                                                   | Symbol                       |
| ----------------------------- | ------------------------------------------------------- | ---------------------------- |
| Aktion im Strapi-Admin-Panel  | `code/cms/src/admin/extensions/CopyToLocalesAction.jsx` | `CopyToLocalesAction`        |
| Aktion registrieren           | `code/cms/src/admin/app.js`                             | `bootstrap`                  |
| Admin-Route und ihre Policies | `code/cms/src/index.js`                                 | Route `/tab-copy/to-locales` |
| Controller                    | `code/cms/src/api/tab/controllers/tab-copy.js`          | `copyToLocales`              |
| Kopierlogik                   | `code/cms/src/api/tab/helpers/copyTabToLocales.js`      | `copyTabToLocales`           |
| Sprachen des CMS              | `code/cms/src/bootstrap/setupLocale.js`                 | `setupLocale`                |

### Fallen

- **`Die Übersetzung eine Tabs wird geskippt, obwohl er aktualisiert werden soll** — Was passiert: Der Tab bekommt einen neuen Baustein und dieser soll nun per Klick auf "Copy structure to the other languages" auf alle Sprachen übernommen werden. Die anderen Sprachen werden aber als "Skipped" gemeldet und der Baustein nicht übernommen.
  Warum: Das automatische kopieren in andere Sprachen funktioniert nur, wenn der Tab in diesesn Sprachen noch gar nicht angelegt wurde. Ansonsten würden bereits übersetzte Texte oder gepostet Inhalte von Mitgliedern überschrieben werden.
  Was tun: Nachdem ein Tab auf einer Sprache angelegt wurde, müssen alle späteren Änderungen manuell gepflegt werden. Also wechselt man oben rechts die Sprache, in die übersetzt werdenn soll, und führt die gleiche Änderung auf allen Sprachversionen des Tabs aus. Dier Schritt ist EXTREM WICHTIG!
- **Untertab mit eigenen Untertabs (dritte Ebene)** — Was passiert: Seine Untertabs bekommen keine
  neuen Sprachen. Warum: `copyTabToLocales` lädt nur die direkten `subtabs` des Tabs. Was tun
  (ungetestet): Die Aktion auf dem Untertab selbst ausführen, oder höchstens 2 Ebenen bauen.
- **Aktion ist ausgegraut** — Was passiert: **Copy structure to the other languages** lässt sich
  nicht anklicken. Warum: Der Tab ist noch nicht gespeichert, oder in der Adresse fehlt die
  gewählte Sprache. Was tun: Tab speichern und die Sprache oben rechts einmal auswählen.

## Siehe auch

- [Eine Projektvorlage erstellen](vorlage-erstellen.md) — die deutsche Fassung bauen und
  veröffentlichen.
- [Felder und Eingabemasken im Strapi-Admin-Panel](felder.md) — jedes Feld, das du übersetzt, kurz zum Nachschlagen.
- [Im Projekt arbeiten: Die Sprache wechseln](../02-erstes-projekt/im-projekt-arbeiten.md#die-sprache-wechseln)
  — so sehen Einzelmitglieder und Teilnehmergruppen die Sprachen.
