# Eine Protopraktik-Vorlage erstellen

> **Für:** Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Jede [Protopraktik](../glossar.md#protopraktik) beginnt als Kopie einer
[Vorlage](../glossar.md#vorlage). Die Vorlage legt fest, welche [Tabs](../glossar.md#tab) und
[Bausteine](../glossar.md#baustein) eine neue Protopraktik hat. Du baust sie einmal im
[Strapi-Admin-Panel](../glossar.md#strapi-admin-panel). Danach können Lehrkräfte damit beliebig
viele Protopraktiken starten. Diese Seite zeigt dir, wie du eine Vorlage anlegst, füllst und
veröffentlichst.

## Für Nutzer:innen

### Wie eine Vorlage aufgebaut ist

> Eine Vorlage besteht aus 3 Ebenen: der Vorlage selbst, ihren Tabs und den Bausteinen in den Tabs.
> Jede Ebene legst du im Strapi-Admin-Panel an.

- **Die Vorlage** ist ein Eintrag in **-> PP Template**. Sie hat einen Code, einen Namen und eine
  Liste von Tabs.
- **Ein Tab** ist ein Eintrag in **-> Tab**. Schüler:innen klicken sich in der Protopraktik durch
  die Tabs. Ein Tab kann Untertabs haben. Ein Untertab ist ein ganz normaler Tab, den du unter einen
  anderen Tab hängst.
- **Ein Baustein** ist ein Stück Inhalt in einem Tab, z. B. ein Text oder ein Video. Es gibt 2
  Arten:
    - **Redaktionelle Bausteine** füllst du ganz aus: Texte, Bilder, Dateien, Videos.
    - **Boards** füllen später die Schüler:innen und Lehrkräfte, z. B. mit Beiträgen oder
      Post-its. In der Vorlage legst du nur die leere Struktur an.

Jede Vorlage gibt es auf Deutsch, Englisch und Polnisch. Bau zuerst die deutsche Fassung ganz
fertig. Wie du sie danach übersetzt, steht in
[Eine Protopraktik-Vorlage übersetzen](vorlage-uebersetzen.md).

### Bevor du anfängst

> Du brauchst ein Konto im Strapi-Admin-Panel und einen Plan, wie deine Vorlage aussehen soll.

1. **Du hast ein Konto im Strapi-Admin-Panel.** Es braucht Rechte für **-> PP Template** und
   **-> Tab**. Wie du ein Konto bekommst, steht in
   [Konten im Strapi-Admin-Panel](../05-nutzer-rollen-berechtigungen/strapi-konten.md).
2. **Du kennst dich im Strapi-Admin-Panel aus.** Eine Einführung steht in
   [Das Strapi-Admin-Panel](strapi-admin-panel.md).
3. **Du hast einen Plan.** Schreib auf, welche Tabs es gibt, in welcher Reihenfolge, und welche
   Bausteine in jedem Tab stehen.
4. **Du hast einen Code für die Vorlage.** Sprich ihn mit deinem Team ab, z. B. `co-design`.

> **Achtung:** In **-> Tab** stehen auch die Tabs aller laufenden Protopraktiken. Ihr `identifier`
> beginnt mit dem Titel der Protopraktik. Ändere nur die Tabs deiner Vorlage.

### Schritt 1: Die Vorlage anlegen

> Zuerst legst du den Eintrag für die Vorlage an. Die Tabs verbindest du in Schritt 4.

**So geht's:**

1. Öffne im Strapi-Admin-Panel den **Inhalts-Manager**.
2. Klicke unter **Sammlungen** auf **-> PP Template**.
3. Klicke oben rechts auf **Neuer Eintrag**.
4. Stell oben rechts die Sprache auf **German (de)**.
5. Gib unter `identifier` den Code der Vorlage ein, z. B. `co-design`. Nimm kleine Buchstaben und
   Bindestriche. Den Code gibt es nur einmal, er gilt für alle Sprachen.
6. Gib unter `name` den Titel ein, den Lehrkräfte sehen.
7. Klicke auf **Speichern**. Veröffentliche die Vorlage noch nicht.

<details>
<summary>Technische Details: Wofür die Web-App den Code nutzt</summary>

Der `identifier` steht in der Adresse der Vorschau: `/previews/co-design`. Außerdem wählt die
Web-App damit das Bild auf der Karte der Vorlage. Die Codes `ai`, `co-design`, `sound` und
`vr-plus` haben ein eigenes Bild. Jeder andere Code bekommt ein neutrales Muster. Eine Vorlage ohne
Code zeigt die Web-App gar nicht an.

</details>

### Schritt 2: Tabs anlegen

> Jeder Tab ist ein eigener Eintrag. Lege zuerst alle Tabs und Untertabs an. Danach füllst du sie
> mit Bausteinen.

**So geht's:**

1. Klicke im **Inhalts-Manager** unter **Sammlungen** auf **-> Tab**.
2. Klicke auf **Neuer Eintrag** und stell die Sprache auf **German (de)**.
3. Fülle die Felder aus:

    | Feld             | Was du einträgst                                                                                                                   |
    | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
    | `identifier`     | Ein Code für den Tab. Pflichtfeld, jeden Code gibt es nur einmal. Beginne ihn mit dem Code der Vorlage, z. B. `co-design-1-start`. |
    | `tabLabel`       | Der Name des Tabs, den alle sehen.                                                                                                 |
    | `isTeachersOnly` | Schalte das ein, wenn nur Lehrkräfte den Tab sehen sollen. Gilt auch für seine Untertabs.                                          |
    | `subtabsTitle`   | Eine Überschrift über den Untertabs. Nur nötig, wenn der Tab Untertabs hat.                                                        |

4. Klicke auf **Speichern**.
5. Wiederhole die Schritte für jeden Tab und jeden Untertab.

**Untertabs verbinden:** Öffne den übergeordneten Tab. Füge unter `subtabs` seine Untertabs hinzu
und klicke auf **Speichern**. Untertabs haben selbst keine Untertabs. Eine dritte Ebene kopiert
SMASCH nicht in neue Protopraktiken.

> **Achtung:** Tabs haben keinen Entwurf. Was du speicherst, gilt sofort. Ist die Vorlage schon
> veröffentlicht, sehen Lehrkräfte die Änderung gleich in der Vorschau.

### Schritt 3: Bausteine in einen Tab setzen

> Die Bausteine stehen im Feld `content` eines Tabs. Ihre Reihenfolge dort ist die Reihenfolge in
> der Protopraktik.

**So geht's:**

1. Öffne den Tab mit der Sprache **German (de)**.
2. Klicke unter `content` auf den Knopf zum Hinzufügen und wähle einen Baustein, z. B.
   **BB Text**.
3. Fülle seine Felder aus. Fast alle Bausteine haben diese 3 Felder:
    - `blockTitle` — eine Überschrift über dem Baustein. Du kannst sie leer lassen.
    - `blockDescription` — ein Text unter der Überschrift.
    - `showQrCode` — zeigt einen QR-Code, über den man den Baustein auf dem Handy öffnet.
4. Füge alle Bausteine hinzu, die der Tab braucht. Mit den Pfeilen änderst du die Reihenfolge.
5. Klicke auf **Speichern**.

**Redaktionelle Bausteine** — du schreibst den ganzen Inhalt:

| Baustein                | Was er zeigt                                   | Was du ausfüllst                                                        |
| ----------------------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| **BB Text**             | einen Text                                     | `blockDescription`                                                      |
| **BB Media**            | ein Bild, Video oder Audio mit Unterschrift    | `media`, `subtitle`                                                     |
| **BB DocumentDownload** | eine Datei zum Herunterladen, z. B. ein PDF    | `media`                                                                 |
| **BB Accordion**        | Einträge zum Auf- und Zuklappen                | je Eintrag unter `accordions`: `accordionTitle`, `accordionText`        |
| **BB Timeline**         | eine Zeitleiste                                | je Punkt unter `timelinePoint`: `textLeft`, `textRight`                 |
| **BB 360 Video**        | ein Video, in dem man sich rundum umsieht      | `video` (Pflicht), `poster`, `initialPitch`, `initialYaw`, `autoRotate` |
| **BB H5P**              | einen eingebetteten H5P-Inhalt, z. B. ein Quiz | `content`, `subtitle`                                                   |

**Boards** — du legst nur die Struktur an, die Inhalte kommen später:

| Baustein                   | Was er zeigt                                       | Was du anlegst                                                                                      |
| -------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **BB PostBoard**           | Beiträge mit Text, Bildern und Links               | 1 oder 2 Einträge unter `postContainer`, je mit `settings` und Abschnitten unter `postSections`     |
| **BB PostItBoard**         | eine Wand mit Post-its                             | 1 oder 2 Einträge unter `postItContainer`, je mit `settings` und Abschnitten unter `postItSections` |
| **BB MeetingBoard**        | Ankündigungen von [Terminen](../glossar.md#termin) | 1 oder 2 Einträge unter `meetingContainer`                                                          |
| **BB Reflection Question** | Fragen, die Schüler:innen beantworten              | 1 oder 2 Einträge unter `questionsContainer`, je mit `settings` und Fragen unter `questions`        |

Jeder Abschnitt hat einen `sectionTitle`. Jede Frage steht im Feld `question`. Lass Beiträge,
Post-its, Termine und Antworten in der Vorlage leer.

### Ein Board für beide Schulen oder eines pro Schule

> Ein Board hat 1 oder 2 [Container](../glossar.md#container). Mit 1 Container teilen sich beide
> Schulen ein Board. Mit 2 Containern stehen 2 Boards nebeneinander, eines pro Schule.

Entscheide für jedes Board: Sollen die Schulen zusammen an einem Board arbeiten oder jede für sich?

- **Zusammen:** Lege 1 Container an. Beide Schulen sehen alle Einträge.
- **Getrennt:** Lege 2 Container an. Mit `settings` legst du fest, welche Schule welchen Container
  sieht und darin schreibt.

Jeder Container hat einen `containerTitle` und — außer bei **BB Reflection Question** — eine
`containerDescription`. Die Einstellungen unter `settings` sind am Anfang alle passend gesetzt:
Beide Schulen sehen und schreiben, niemand muss etwas bestätigen.

| Feld unter `settings`                     | Was es bewirkt                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------ |
| `isVisibleSchool1` / `isVisibleSchool2`   | Ist es aus, sehen die Schüler:innen dieser Schule den Container nicht.               |
| `isEditableSchool1` / `isEditableSchool2` | Ist es aus, können die Schüler:innen dieser Schule nicht in den Container schreiben. |
| `isAdminConfirm`                          | Ist es an, muss eine Lehrkraft neue Post-its bestätigen. Erst dann sehen andere sie. |

Lehrkräfte können diese Einstellungen später in ihrer Protopraktik ändern. Wie das geht, steht in
[Festlegen, wer ein Board sieht und darauf schreibt](../02-erste-protopraktik/in-der-protopraktik-arbeiten.md#festlegen-wer-ein-board-sieht-und-darauf-schreibt).

<details>
<summary>Technische Details: Das Feld isTogether</summary>

Die Boards haben auch ein Feld `isTogether`. Du musst es nicht setzen. Startet eine Lehrkraft eine
Protopraktik, zählt SMASCH die Container. Bei 1 Container schaltet SMASCH `isTogether` ein, sonst
aus. Was du in der Vorlage einträgst, spielt keine Rolle.

</details>

### Schritt 4: Tabs mit der Vorlage verbinden

> Erst wenn die Tabs mit der Vorlage verbunden sind, gehören sie zu ihr.

**So geht's:**

1. Öffne im **Inhalts-Manager** unter **-> PP Template** deine Vorlage mit der Sprache
   **German (de)**.
2. Füge unter `tabs` die Tabs hinzu, die oben in der Protopraktik stehen sollen. Füge **keine**
   Untertabs hinzu. Die hängen schon an ihrem übergeordneten Tab.
3. Bring die Tabs in die Reihenfolge, in der sie erscheinen sollen.
4. Klicke auf **Speichern**.

### Schritt 5: Die Vorlage übersetzen

Jetzt ist die deutsche Fassung fertig. Lege die englische und die polnische Fassung an, wie in
[Eine Protopraktik-Vorlage übersetzen](vorlage-uebersetzen.md) beschrieben. Komm danach hierher
zurück.

### Schritt 6: Die Vorlage veröffentlichen

> Eine Vorlage ist am Anfang ein Entwurf. Lehrkräfte sehen sie erst, wenn du sie veröffentlichst —
> und zwar in jeder Sprache einzeln.

**So geht's:**

1. Öffne im **Inhalts-Manager** unter **-> PP Template** deine Vorlage.
2. Stell oben rechts die Sprache ein, z. B. **German (de)**.
3. Klicke auf **Veröffentlichen**.
4. Wiederhole das für **English (en)** und **Polish (pl)**.

Tabs musst du nicht veröffentlichen.

Woran du merkst, dass es geklappt hat: Melde dich in der Web-App an und klicke auf **Protopraxis
Vorschau**. Deine Vorlage steht in der Liste. Beim Start einer Protopraktik steht sie unter
**Protopraxis Typ** — aber nur, wenn sie in der Sprache der Lehrkraft veröffentlicht ist und
mindestens 1 Tab hat.

### Eine Vorlage später ändern

> Änderungen an einer Vorlage gelten nur für Protopraktiken, die danach starten. Laufende
> Protopraktiken haben ihre eigene Kopie und bleiben, wie sie sind.

- **Texte ändern:** Öffne den Tab, ändere den Text und klicke auf **Speichern**. Mach das in jeder
  Sprache.
- **Einen Baustein hinzufügen oder löschen:** Mach das in allen 3 Sprachen an derselben Stelle.
  Mehr dazu in
  [Später einen Baustein hinzufügen](vorlage-uebersetzen.md#später-einen-baustein-hinzufügen).
- **Eine Vorlage nicht mehr anbieten:** Nimm die Veröffentlichung in jeder Sprache zurück. Lösche
  die Vorlage nicht. Laufende Protopraktiken sind mit ihr verbunden.

## Für Entwickler:innen

> Eine Vorlage ist ein `pp-template` mit Entwurf und Veröffentlichung, in 3 Sprachen. Ihre Tabs sind
> `tab`-Einträge ohne Entwurf. Startet eine Lehrkraft eine Protopraktik, kopiert
> `createProtopractice` jeden Tab der Vorlage samt Sprachversionen. Dabei bereinigt das
> Baustein-Register jeden Baustein.

Den ganzen Ablauf beim Start einer Protopraktik beschreibt
[Eine Protopraktik starten](../02-erste-protopraktik/protopraktik-starten.md#für-entwicklerinnen).
Für Vorlagen zählt daraus:

- **Die deutsche Fassung bestimmt die Tabs.** `resolveTemplate` lädt die Vorlage in der
  Standardsprache (`de`), nur wenn es sie dort nicht gibt, in `en`, dann `pl`. Die Tabs kommen aus
  `tabs` dieser Fassung, ihre Übersetzungen aus `localizations` jedes Tabs.
- **Die Kopie bereinigt.** `blueprintOf` aus dem Baustein-Register entfernt die `id`s, lässt leere
  Einträge von Nutzer:innen weg und setzt `isTogether` aus der Zahl der Container. Einträge mit
  Inhalt bleiben drin — sie landen in jeder neuen Protopraktik.
- **Neue Tab-Codes:** Jede Kopie bekommt den `identifier` `<Titel>_<Tab-Code>_<3 Zeichen>`. Daran
  erkennt man Tabs von Protopraktiken in **-> Tab**.
- **Was das Register nicht kennt, fehlt in der Kopie.** Ein neues Feld in einem Baustein muss ins
  Register, sonst geht es beim Kopieren verloren. Siehe
  [Kopplung von Web-App und CMS](../10-entwicklung/cms-kopplung.md).

### Wo liegt der Code?

| Was                              | Datei                                                                     | Symbol                                   |
| -------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------- |
| Schema der Vorlage               | `code/cms/src/api/pp-template/content-types/pp-template/schema.json`      | –                                        |
| Schema des Tabs                  | `code/cms/src/api/tab/content-types/tab/schema.json`                      | –                                        |
| Vorlage laden und Tabs kopieren  | `code/cms/src/api/protopractic/services/createProtopractice.js`           | `resolveTemplate`, `createProtopractice` |
| Tabs verschachteln und kopieren  | `code/cms/src/api/tab/helpers/makeBlueprint.js`, `createCopyTab.js`       | `makeBlueprint`, `createTabCopy`         |
| Regeln je Baustein beim Kopieren | `code/cms/src/features/building-blocks/registry.js`                       | `blueprintOf`                            |
| Vorlagen lesen (Web-App)         | `code/web/src/api/protopractice-templates/fetchProtopracticeTemplates.ts` | `fetchProtopracticeTemplate(s)`          |
| Bild je Vorlagen-Code (Web-App)  | `code/web/src/components/svgs/templatePattern.tsx`                        | `getTemplatePattern`                     |

### Rezept: Eigenes Bild für eine neue Vorlage

1. Web-App: Lege unter `code/web/src/components/svgs/` eine Komponente `PPTemplate<Kürzel>.tsx` an.
   Vorbild: `PPTemplateCD.tsx`.
2. Web-App: Ergänze in `getTemplatePattern` einen `case` mit dem `identifier` der Vorlage.
3. Prüfen: Öffne in der Web-App **Protopraxis Vorschau**. Die Karte der Vorlage zeigt das neue Bild.

### Fallen

- **Vorlage ohne `identifier`** — Was passiert: Die Vorlage fehlt in der Vorschau und in der
  Auswahl, im Log steht `Protopractice template has no identifier`. Warum: Das Schema verlangt den
  Code nicht, aber `mapProtopracticeTemplate` verwirft Vorlagen ohne ihn. Was tun: Den
  `identifier` in der Vorlage eintragen.
- **Vorlage ohne Tabs** — Was passiert: Der Start einer Protopraktik scheitert mit 500. Warum und
  was tun: siehe [Fallen beim Start einer Protopraktik](../02-erste-protopraktik/protopraktik-starten.md#fallen).
- **Untertab mit eigenen Untertabs** — Was passiert: Die dritte Ebene fehlt in neuen
  Protopraktiken. Warum: `createProtopractice` kopiert Untertabs ohne deren `subtabs`. Was tun:
  Höchstens 2 Ebenen bauen.
- **Inhalt in einem Board der Vorlage** — Was passiert: Ein Post-it oder Beitrag aus der Vorlage
  steht in jeder neuen Protopraktik. Warum: `dropEmptyOnCopy` lässt nur leere
  Einträge weg. Was tun: Boards in der Vorlage leer lassen.

### KI-Prompts

```text
Lies zuerst docs/de/04-vorlagen-und-inhalte/vorlage-erstellen.md (Sektion
„Für Entwickler:innen"). Gib der Vorlage mit dem identifier <identifier> ein eigenes Bild.
Folge dem Rezept „Eigenes Bild für eine neue Vorlage". Das Bild liegt als SVG unter <pfad>.
```

## Siehe auch

- [Eine Protopraktik-Vorlage übersetzen](vorlage-uebersetzen.md) — die Vorlage auf Englisch und
  Polnisch anlegen.
- [Das Strapi-Admin-Panel](strapi-admin-panel.md) — Anmelden und Aufbau der Oberfläche.
- [Vorschau auf Protopraktiken](../02-erste-protopraktik/protopraktik-vorschau.md) — so sehen
  Lehrkräfte deine Vorlage.

## TODO

**Vor dem Release:**

- [ ] „Schritt 3": Die Tabellen der Bausteine auf die Seiten in Kapitel 03 verlinken, sobald es sie
      gibt.
- [ ] „Schritt 3": den Screenshot `vorlage-baustein-hinzufuegen.png` machen — ein Tab mit dem
      Feld `content` und der Auswahl der Bausteine.

**Zu prüfen:**

- [ ] „Schritt 3": genaue Beschriftung des Knopfs unter `content` im deutschen Strapi-Admin-Panel
      (laut Übersetzungsdatei „Füge content eine Komponente hinzu").
- [ ] „Ein Board für beide Schulen oder eines pro Schule": Welcher der 2 Container gehört zu
      Schule 1? Gelesen in `BuildingBlockContainer.tsx` (erster Container links, zweiter rechts);
      nicht in einer laufenden Protopraktik gesehen.
- [ ] „Schritt 4": Bestimmt die Reihenfolge unter `tabs` die Reihenfolge in der Protopraktik?
      Nicht im Code belegt.
- [ ] „Eine Vorlage später ändern": Was passiert mit laufenden Protopraktiken, wenn jemand die
      Vorlage löscht? Nicht ausprobiert; die Empfehlung „nicht löschen" ist vorsichtig gewählt.
- [ ] „Schritt 2": `isTeachersOnly` gilt auch für Untertabs. Gelesen in der Policy
      `can-edit-block-content` (`isTeachersOnlyTab`); nicht in der Web-App gesehen.
