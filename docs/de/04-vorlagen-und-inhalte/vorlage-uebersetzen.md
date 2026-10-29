# Eine Protopraktik-Vorlage übersetzen

> **Für:** Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

SMASCH gibt es auf Deutsch, Englisch und Polnisch. Jede [Vorlage](../glossar.md#vorlage) braucht
deshalb alle 3 Sprachen. Du baust sie nicht 3-mal von Hand. Du baust die deutsche Fassung fertig.
Dann kopiert eine Aktion im [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) die Struktur in
die anderen Sprachen. Danach übersetzt du nur noch die Texte. Diese Seite zeigt dir, wie das geht.

## Für Nutzer:innen

### Die wichtigste Regel: gleiche Bausteine in allen Sprachen

> Jede Sprache hat dieselben [Bausteine](../glossar.md#baustein) in derselben Reihenfolge. Sonst
> fehlen in einer Sprache Einträge, die in einer anderen stehen.

Schreibt eine Schülergruppe ein Post-it, speichert SMASCH es in allen 3 Sprachen der Protopraktik.
Dafür sucht SMASCH in jeder Sprache den passenden Baustein. Das klappt nur, wenn alle Sprachen
gleich aufgebaut sind. Deshalb gilt:

- **Übersetze nur.** Füge in einer einzelnen Sprache keine Bausteine hinzu, lösche keine und
  verschiebe keine.
- **Das gilt auch innerhalb eines Bausteins:** gleich viele [Container](../glossar.md#container),
  Abschnitte und Fragen, in derselben Reihenfolge.
- **Bau zuerst die deutsche Fassung ganz fertig.** Dann starten die anderen Sprachen mit der
  vollständigen Struktur.

<details>
<summary>Technische Details: Wie SMASCH die Sprachen zuordnet</summary>

SMASCH sucht in jeder Sprache den n-ten Baustein derselben Art: das 2. **BB PostItBoard** im Tab
gehört zum 2. **BB PostItBoard** in den anderen Sprachen. Innerhalb eines Bausteins zählt die
Position — der 1. Container zum 1. Container, die 2. Frage zur 2. Frage. Fehlt der passende
Baustein in einer Sprache, fehlt dort der neue Eintrag.

</details>

### Schritt 1: Die Vorlage in den anderen Sprachen anlegen

> Die Vorlage selbst braucht in jeder Sprache einen übersetzten Namen. Der Code gilt für alle
> Sprachen.

**So geht's:**

1. Öffne im **Inhalts-Manager** unter **-> PP Template** deine Vorlage.
2. Stell oben rechts die Sprache auf **English (en)**. Strapi bietet an, die Sprache zu erstellen.
   Bestätige das.
3. Übersetze den `name`. Den `identifier` musst du nicht noch einmal eintragen.
4. Prüf unter `tabs`, ob dort dieselben Tabs stehen wie auf Deutsch. Fehlt einer, füge ihn hinzu.
5. Klicke auf **Speichern**.
6. Wiederhole die Schritte für **Polish (pl)**.

### Schritt 2: Die Struktur jedes Tabs kopieren

> Die Aktion **Copy structure to the other languages** legt die fehlenden Sprachen eines Tabs an.
> Sie übernimmt alle Bausteine und die deutschen Texte. Die Texte übersetzt du danach.

**So geht's:**

1. Öffne im **Inhalts-Manager** unter **-> Tab** einen Tab deiner Vorlage mit der Sprache
   **German (de)**.
2. Klicke rechts auf **Copy structure to the other languages**. Du findest die Aktion auch im Menü
   **Weitere Aktionen** und in der Liste der Tabs im Menü jeder Zeile.
3. Ein Fenster geht auf. Oben steht **Copy structure**. Bestätige.
4. Unten erscheint eine Meldung. Sie nennt unter **Created** die neuen Sprachen und unter
   **Skipped** die Sprachen, die es schon gab.
5. Wiederhole das für jeden Tab, der oben in der Vorlage steht.

Die Untertabs eines Tabs kopiert die Aktion gleich mit. Du kannst sie aber auch einzeln kopieren.

Die Aktion legt nur **fehlende** Sprachen an. Gibt es eine Sprache schon, lässt sie sie in Ruhe und
meldet sie unter **Skipped**. Du kannst die Aktion also ohne Risiko noch einmal ausführen. Deine
Übersetzungen bleiben erhalten.

Woran du merkst, dass es geklappt hat: Stell oben rechts die Sprache auf **English (en)**. Der Tab
zeigt dieselben Bausteine wie auf Deutsch, mit den deutschen Texten.

### Schritt 3: Die Texte übersetzen

> Jetzt übersetzt du jeden Tab in jeder Sprache. Du änderst nur Texte, nie die Struktur.

**So geht's:**

1. Öffne einen Tab und stell die Sprache auf **English (en)**.
2. Übersetze alle Texte, z. B. `tabLabel`, `subtabsTitle`, `blockTitle`, `blockDescription`,
   `containerTitle`, `sectionTitle` und `question`.
3. Tausche Bilder oder Dateien aus, wenn es sie in dieser Sprache anders gibt.
4. Klicke auf **Speichern**.
5. Wiederhole das für alle Tabs und danach für **Polish (pl)**.

Zum Schluss veröffentlichst du die Vorlage in jeder Sprache, wie in
[Die Vorlage veröffentlichen](vorlage-erstellen.md#schritt-6-die-vorlage-veröffentlichen)
beschrieben.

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

## Für Entwickler:innen

> Die Aktion ist eine eigene Erweiterung des Strapi-Admin-Panels. Sie ruft eine Admin-Route im CMS
> auf. Diese legt für einen Tab und seine direkten Untertabs die fehlenden Sprachversionen an. Die
> Bausteine laufen dabei durch dasselbe Register wie beim Start einer Protopraktik.

Der Ablauf:

1. `CopyToLocalesAction` hängt sich als Document Action in den Inhalts-Manager. Sie erscheint nur
   bei `api::tab.tab` und nimmt die gerade gewählte Sprache als Quelle.
2. `POST /tab-copy/to-locales` ist eine Admin-Route, keine Content-API. Sie verlangt eine
   Anmeldung im Strapi-Admin-Panel und das Recht `explorer.update` auf `api::tab.tab`.
3. `copyTabToLocales` holt die Zielsprachen aus dem i18n-Plugin, kopiert zuerst die Untertabs und
   dann den Tab selbst. Die Bausteine bereinigt `blueprintOf` aus dem Baustein-Register. Antwort:
   `{ created, skipped, failed }`.

Die Zuordnung der Sprachen beim Schreiben auf Boards (n-ter Baustein seiner Art) steckt im
`code/cms/src/features/building-blocks/locate.js` und `mutateBlock.js`. Mehr dazu in
[Kopplung von Web-App und CMS](../10-entwicklung/cms-kopplung.md).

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

- **`subtabs: { set: [] }` beim Schreiben eines Tabs** — Was passiert: Der Tab verliert seine
  Untertabs in allen Sprachen, auch in der Quelle. Warum: `subtabs` ist eine gemeinsame Relation
  aller Sprachversionen. Was tun: `subtabs` nur schreiben, wenn es etwas zu setzen gibt — wie
  `copyTabToLocales` es tut.
- **Untertabs zweiter Ebene** — Was passiert: Sie bekommen keine neuen Sprachen. Warum:
  `copyTabToLocales` lädt nur die direkten `subtabs` des Tabs. Was tun: Die Aktion auf dem Untertab
  selbst ausführen, oder höchstens 2 Ebenen bauen.
- **Aktion ist ausgegraut** — Was passiert: **Copy structure to the other languages** lässt sich
  nicht anklicken. Warum: Der Tab ist noch nicht gespeichert, oder in der Adresse fehlt die
  gewählte Sprache. Was tun: Tab speichern und die Sprache oben rechts einmal auswählen.

## Siehe auch

- [Eine Protopraktik-Vorlage erstellen](vorlage-erstellen.md) — die deutsche Fassung bauen und
  veröffentlichen.
- [In der Protopraktik arbeiten: Die Sprache wechseln](../02-erste-protopraktik/in-der-protopraktik-arbeiten.md#die-sprache-wechseln)
  — so sehen Lehrkräfte und Schülergruppen die Sprachen.

## TODO

**Vor dem Release:**

- [ ] „Schritt 2": den Screenshot `tab-struktur-kopieren.png` machen — das Menü mit der Aktion
      **Copy structure to the other languages**.
- [ ] „Schritt 2": Die Aktion ist im Code nur auf Englisch beschriftet. Entscheiden, ob sie eine
      deutsche Beschriftung bekommt; dann die Seite anpassen.

**Zu prüfen:**

- [ ] „Schritt 1": Übernimmt Strapi beim Anlegen einer neuen Sprache die Tabs unter `tabs`, oder
      muss man sie von Hand hinzufügen? Nicht ausprobiert.
- [ ] „Schritt 1": genaue Beschriftung, wenn Strapi anbietet, eine Sprache zu erstellen (laut
      Übersetzungsdatei „Sprache … erstellen").
- [ ] „Schritt 2": Wo genau die Aktion im deutschen Strapi-Admin-Panel steht (rechte Spalte, Menü
      **Weitere Aktionen**, Zeilenmenü). Gelesen in `CopyToLocalesAction.jsx` (`position`);
      nicht im Browser gesehen.
- [ ] „Die wichtigste Regel": Post-its und andere Einträge werden in alle Sprachen geschrieben.
      Gelesen in `mutateBlock.js` und `locate.js`; nicht in einer laufenden Protopraktik gesehen.
- [ ] „Fallen: Untertabs zweiter Ebene": Klappt die Aktion auf einem Untertab mit eigenen
      Untertabs? Nicht ausprobiert.
