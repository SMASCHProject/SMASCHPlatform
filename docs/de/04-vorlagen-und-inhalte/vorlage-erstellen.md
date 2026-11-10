# Eine Projektvorlage erstellen

> **Für:** Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Jedes [Projekt](../glossar.md#projekt) beginnt als Kopie einer
[Projektvorlage](../glossar.md#projektvorlage). Die Projektvorlage legt fest, welche [Tabs](../glossar.md#tab) und
[Bausteine](../glossar.md#baustein) ein neues Projekt hat. Du baust sie einmal im
[Strapi-Admin-Panel](../glossar.md#strapi-admin-panel). Danach können Einzelmitglieder damit beliebig
viele Projekte starten. Diese Seite zeigt dir, wie du eine Projektvorlage anlegst, füllst und
veröffentlichst.

## Für Nutzer:innen

### Wie eine Projektvorlage aufgebaut ist

> Eine Projektvorlage besteht aus 3 Ebenen: der Projektvorlage selbst, ihren Tabs und den Bausteinen in den Tabs.
> Jede Ebene legst du im Strapi-Admin-Panel an.

- **Die Projektvorlage** ist ein Eintrag in **-> PP Template**. Sie hat einen Code, einen Namen und eine
  Liste von Tabs.
- **Ein Tab** ist ein Eintrag in **-> Tab**. Teilnehmer:innen klicken sich im Projekt durch
  die Tabs. Ein Tab kann Untertabs haben. Ein Untertab ist ein ganz normaler Tab, den du unter einen
  anderen Tab hängst.
- **Ein Baustein** ist ein Stück Inhalt in einem Tab, z. B. ein Text oder ein Video. Es gibt 2
  Arten:
    - **Redaktionelle Bausteine** füllst du ganz aus: Texte, Bilder, Dateien, Videos.
    - **Boards** füllen später die Teilnehmer:innen und Einzelmitglieder, z. B. mit Beiträgen oder
      Post-its. In der Projektvorlage legst du nur die leere Struktur an.

Jede Projektvorlage gibt es auf Deutsch, Englisch und Polnisch. Bau zuerst die deutsche Fassung ganz
fertig. Wie du sie danach übersetzt, steht in
[Eine Projektvorlage übersetzen](vorlage-uebersetzen.md).

### Bevor du anfängst

> Du brauchst ein Konto im Strapi-Admin-Panel und einen Plan, wie deine Projektvorlage aussehen soll.

1. **Du hast ein Konto im Strapi-Admin-Panel.** Es braucht Rechte für **-> PP Template** und
   **-> Tab**. Wie du ein Konto bekommst, steht in
   [Konten im Strapi-Admin-Panel](../05-nutzer-rollen-berechtigungen/strapi-konten.md).
2. **Du kennst dich im Strapi-Admin-Panel aus.** Eine Einführung steht in
   [Das Strapi-Admin-Panel](strapi-admin-panel.md).
3. **Du hast einen Plan.** Schreib auf, welche Tabs es gibt, in welcher Reihenfolge, und welche
   Bausteine in jedem Tab stehen.
4. **Du hast einen Code für die Projektvorlage.** Sprich ihn mit deinem Team ab, z. B. `co-design`.

> **Achtung:** In **-> Tab** stehen auch die Tabs aller laufenden Projekte. Ihr `identifier`
> beginnt mit dem Titel des Projekts. Ändere nur die Tabs deiner Projektvorlage.

### Schritt 1: Die Projektvorlage anlegen

> Zuerst legst du den Eintrag für die Projektvorlage an. Die Tabs verbindest du in Schritt 4.

**So geht's:**

1. Öffne im Strapi-Admin-Panel den **Content Manager**.
2. Klicke unter **Sammlungen** auf **-> PP Template**.
3. Klicke oben rechts auf **Neuer Eintrag**.
4. Stell oben rechts die Sprache auf **German (de)**.
5. Gib unter `identifier` den Code der Projektvorlage ein, z. B. `co-design`. Nimm kleine Buchstaben und
   Bindestriche. Den Code gibt es nur einmal, er gilt für alle Sprachen.
6. Gib unter `name` den Titel ein, den Einzelmitglieder sehen.
7. Klicke auf **Speichern**. Veröffentliche die Projektvorlage noch nicht.

<details>
<summary>Technische Details: Wofür die Web-App den Code nutzt</summary>

Der `identifier` steht in der Adresse der Vorschau, z. B. `/de/previews/co-design`. Außerdem wählt die
Web-App damit das Bild auf der Karte der Projektvorlage. Die Codes `ai`, `co-design`, `sound` und
`vr-plus` haben ein eigenes Bild. Jeder andere Code bekommt ein neutrales Muster. Eine Projektvorlage ohne
Code zeigt die Web-App gar nicht an.

</details>

### Schritt 2: Tabs anlegen

> Jeder Tab ist ein eigener Eintrag. Lege zuerst alle Tabs und Untertabs an. Danach füllst du sie
> mit Bausteinen.

**So geht's:**

1. Klicke im **Content Manager** unter **Sammlungen** auf **-> Tab**.
2. Klicke auf **Neuer Eintrag** und stell die Sprache auf **German (de)**.
3. Fülle die Felder aus:

    | Feld             | Was du einträgst                                                                                                                          |
    | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
    | `identifier`     | Ein Code für den Tab. Pflichtfeld, jeden Code gibt es nur einmal. Beginne ihn mit dem Code der Projektvorlage, z. B. `co-design-1-start`. |
    | `tabLabel`       | Der Name des Tabs, den alle sehen.                                                                                                        |
    | `isTeachersOnly` | Schalte das ein, wenn nur Einzelmitglieder den Tab sehen sollen. Gilt auch für seine Untertabs.                                           |
    | `subtabsTitle`   | Eine Überschrift über den Untertabs. Nur nötig, wenn der Tab Untertabs hat.                                                               |

4. Klicke auf **Speichern**.
5. Wiederhole die Schritte für jeden Tab und jeden Untertab.

**Untertabs verbinden:** Öffne den übergeordneten Tab. Füge unter `subtabs` seine Untertabs hinzu
und klicke auf **Speichern**. Untertabs haben selbst keine Untertabs. Eine dritte Ebene kopiert
die SMASCH-Plattform nicht in neue Projekte.

> **Achtung:** Tabs haben keinen Entwurf. Was du speicherst, gilt sofort. Ist die Projektvorlage schon
> veröffentlicht, sehen Einzelmitglieder die Änderung gleich in der Vorschau.

### Schritt 3: Bausteine in einen Tab setzen

> Die Bausteine stehen im Feld `content` eines Tabs. Ihre Reihenfolge dort ist die Reihenfolge im
> Projekt.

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

Bild dient als Beispiel @Birte bitte Feedback - Text ggf. löschen.

<img width="1600" height="1230" alt="SMASCH_Strapi_Building_Blocks" src="https://github.com/user-attachments/assets/dd1c5197-41df-4dc7-ad73-51bb469e97c8" />


| Baustein                | Was er zeigt                                   | Was du ausfüllst                                                        |
| ----------------------- | ---------------------------------------------- | ----------------------------------------------------------------------- |
| **BB Text**             | einen Text                                     | `blockDescription`                                                      |
| **BB Media**            | Bilder, Videos oder Audios mit Unterschrift    | `media`, `subtitle`                                                     |
| **BB DocumentDownload** | Dateien zum Herunterladen, z. B. PDFs          | `media`                                                                 |
| **BB Accordion**        | Einträge zum Auf- und Zuklappen                | je Eintrag unter `accordions`: `accordionTitle`, `accordionText`        |
| **BB Timeline**         | eine Zeitleiste                                | je Punkt unter `timelinePoint`: `textLeft`, `textRight`                 |
| **BB 360 Video**        | ein Video, in dem man sich rundum umsieht      | `video` (Pflicht), `poster`, `initialPitch`, `initialYaw`, `autoRotate` |
| **BB H5P**              | einen eingebetteten H5P-Inhalt, z. B. ein Quiz | `content`, `subtitle`                                                   |

**Boards** — du legst nur die Struktur an, die Inhalte kommen später:

| Baustein                   | Was er zeigt                                       | Was du anlegst                                                                                      |
| -------------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **BB PostBoard**           | Beiträge mit Text, Bildern und Links               | 1 oder 2 Einträge unter `postContainer`, je mit `settings` und Abschnitten unter `postSections`     |
| **BB PostItBoard**         | eine Wand mit Post-its                             | 1 oder 2 Einträge unter `postItContainer`, je mit `settings` und Abschnitten unter `postItSections` |
| **BB MeetingBoard**        | Ankündigungen von [Terminen](../glossar.md#termin) | 1 oder 2 Einträge unter `meetingContainer`, ohne `settings`                                         |
| **BB Reflection Question** | Fragen, die Teilnehmer:innen beantworten           | 1 oder 2 Einträge unter `questionsContainer`, je mit `settings` und Fragen unter `questions`        |

Jeder Abschnitt hat einen `sectionTitle`. Jede Frage steht im Feld `question`. Lass Beiträge,
Post-its, Termine und Antworten in der Projektvorlage leer.

### Ein Board für beide Partner oder eines pro Partner

> Ein Board hat 1 oder 2 [Container](../glossar.md#container). Mit 1 Container teilen sich beide
> Partner ein Board. Mit 2 Containern stehen 2 Boards nebeneinander, eines pro Partner.

Entscheide für jedes Board: Sollen die Partner zusammen an einem Board arbeiten oder jeder für sich?

- **Zusammen:** Lege 1 Container an. Beide Partner sehen alle Einträge.
- **Getrennt:** Lege 2 Container an. Mit `settings` legst du fest, welcher Partner welchen Container
  sieht und darin schreibt.

Lege nie mehr als 2 Container an. Beim **BB PostItBoard** lässt das Strapi-Admin-Panel zwar mehr
zu, aber die Einstellungen kennen nur 2 Partner.

Jeder Container hat einen `containerTitle` und — außer bei **BB Reflection Question** — eine
`containerDescription`. **BB MeetingBoard** hat keine `settings`: Beide Partner sehen alle Termine.
Bei den anderen Boards sind die Einstellungen unter `settings` am Anfang alle passend gesetzt:
Beide Partner sehen und schreiben, niemand muss etwas bestätigen.

| Feld unter `settings`                     | Was es bewirkt                                                                            |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- |
| `isVisibleSchool1` / `isVisibleSchool2`   | Ist es aus, sehen die Teilnehmer:innen dieses Partners den Container nicht.               |
| `isEditableSchool1` / `isEditableSchool2` | Ist es aus, können die Teilnehmer:innen dieses Partners nicht in den Container schreiben. |
| `isAdminConfirm`                          | Ist es an, muss ein Einzelmitglied neue Post-its bestätigen. Erst dann sehen andere sie.  |

Einzelmitglieder können diese Einstellungen später in ihrem Projekt ändern. Wie das geht, steht in
[Festlegen, wer ein Board sieht und darauf schreibt](../02-erstes-projekt/im-projekt-arbeiten.md#festlegen-wer-ein-board-sieht-und-darauf-schreibt).

<details>
<summary>Technische Details: Das Feld isTogether</summary>

Die Boards haben auch ein Feld `isTogether`. Du musst es nicht setzen. Startet ein Einzelmitglied ein
Projekt, zählt die SMASCH-Plattform die Container. Bei 1 Container schaltet sie `isTogether` ein, sonst
aus. Was du in der Projektvorlage einträgst, spielt keine Rolle.

</details>

### Schritt 4: Tabs mit der Projektvorlage verbinden

> Erst wenn die Tabs mit der Projektvorlage verbunden sind, gehören sie zu ihr.

**So geht's:**

1. Öffne im **Content Manager** unter **-> PP Template** deine Projektvorlage mit der Sprache
   **German (de)**.
2. Füge unter `tabs` die Tabs hinzu, die oben im Projekt stehen sollen. Füge **keine**
   Untertabs hinzu. Die hängen schon an ihrem übergeordneten Tab.
3. Bring die Tabs in die Reihenfolge, in der sie erscheinen sollen.
4. Klicke auf **Speichern**.

### Schritt 5: Die Projektvorlage übersetzen

Jetzt ist die deutsche Fassung fertig. Lege die englische und die polnische Fassung an, wie in
[Eine Projektvorlage übersetzen](vorlage-uebersetzen.md) beschrieben. Komm danach hierher
zurück.

### Schritt 6: Die Projektvorlage veröffentlichen

> Eine Projektvorlage ist am Anfang ein Entwurf. Einzelmitglieder sehen sie erst, wenn du sie veröffentlichst —
> und zwar in jeder Sprache einzeln.

**So geht's:**

1. Öffne im **Content Manager** unter **-> PP Template** deine Projektvorlage.
2. Stell oben rechts die Sprache ein, z. B. **German (de)**.
3. Klicke auf **Veröffentlichen**.
4. Wiederhole das für **English (en)** und **Polish (pl)**.

Tabs musst du nicht veröffentlichen.

Woran du merkst, dass es geklappt hat: Melde dich in der Web-App an und klicke auf **Projektvorschau**.
Deine Projektvorlage steht in der Liste. Beim Start eines Projekts steht sie unter
**Projekttyp** — aber nur, wenn sie in der Sprache des Einzelmitglieds veröffentlicht ist. Hat
die Projektvorlage keine Tabs, steht sie trotzdem in der Liste. Der Start des Projekts scheitert dann
aber.

### Eine Projektvorlage später ändern

> Änderungen an einer Projektvorlage gelten nur für Projekte, die danach starten. Laufende
> Projekte haben ihre eigene Kopie und bleiben, wie sie sind.

Ändern sich die `tabs` der Projektvorlage, musst du die Projektvorlage neu veröffentlichen. Neue Projekte
bekommen die Tabs der veröffentlichten Fassung. Änderungen in einem Tab selbst gelten sofort, denn
Tabs haben keinen Entwurf.

- **Texte ändern:** Öffne den Tab, ändere den Text und klicke auf **Speichern**. Mach das in jeder
  Sprache.
- **Einen Baustein hinzufügen oder löschen:** Mach das in allen 3 Sprachen an derselben Stelle.
  Mehr dazu in
  [Später einen Baustein hinzufügen](vorlage-uebersetzen.md#später-einen-baustein-hinzufügen).
- **Eine Projektvorlage nicht mehr anbieten:** Nimm die Veröffentlichung in jeder Sprache zurück. Lösche
  die Projektvorlage nicht. Laufende Projekte sind mit ihr verbunden.

## Für Entwickler:innen

> Eine Projektvorlage ist ein `pp-template` mit Entwurf und Veröffentlichung, in 3 Sprachen. Ihre Tabs sind
> `tab`-Einträge ohne Entwurf. Startet ein Einzelmitglied ein Projekt, kopiert
> `createProtopractice` jeden Tab der Projektvorlage samt Sprachversionen. Dabei bereinigt das
> Baustein-Register jeden Baustein.

Den ganzen Ablauf beim Start eines Projekts beschreibt
[Ein Projekt starten](../02-erstes-projekt/projekt-starten.md#für-entwicklerinnen).
Für Projektvorlagen zählt daraus:

- **Die veröffentlichte deutsche Fassung bestimmt die Tabs.** `resolveTemplate` lädt die
  veröffentlichte Projektvorlage in der Standardsprache (`de`), nur wenn es sie dort nicht gibt, in `en`,
  dann `pl`. Die Tabs kommen aus
  `tabs` dieser Fassung, ihre Übersetzungen aus `localizations` jedes Tabs.
- **Die Kopie bereinigt.** `blueprintOf` aus dem Baustein-Register entfernt die `id`s, lässt leere
  Einträge von Nutzer:innen weg und setzt `isTogether` aus der Zahl der Container. Einträge mit
  Inhalt bleiben drin — sie landen in jedem neuen Projekt.
- **Neue Tab-Codes:** Jede Kopie bekommt den `identifier` `<Titel>_<Tab-Code>_<3 Zeichen>`. Daran
  erkennt man Tabs von Projekten in **-> Tab**.
- **Was das Register nicht kennt, fehlt in der Kopie.** Ein neues Feld in einem Baustein muss ins
  Register, sonst geht es beim Kopieren verloren. Siehe
  [Kopplung von Web-App und CMS](../10-entwicklung/cms-kopplung.md).

### Wo liegt der Code?

| Was                                    | Datei                                                                     | Symbol                                   |
| -------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------- |
| Schema der Projektvorlage              | `code/cms/src/api/pp-template/content-types/pp-template/schema.json`      | –                                        |
| Schema des Tabs                        | `code/cms/src/api/tab/content-types/tab/schema.json`                      | –                                        |
| Projektvorlage laden und Tabs kopieren | `code/cms/src/api/protopractic/services/createProtopractice.js`           | `resolveTemplate`, `createProtopractice` |
| Tabs verschachteln und kopieren        | `code/cms/src/api/tab/helpers/makeBlueprint.js`, `createCopyTab.js`       | `makeBlueprint`, `createTabCopy`         |
| Regeln je Baustein beim Kopieren       | `code/cms/src/features/building-blocks/registry.js`                       | `blueprintOf`                            |
| Projektvorlagen lesen (Web-App)        | `code/web/src/api/protopractice-templates/fetchProtopracticeTemplates.ts` | `fetchProtopracticeTemplate(s)`          |
| Bild je Projektvorlagen-Code (Web-App) | `code/web/src/components/svgs/templatePattern.tsx`                        | `getTemplatePattern`                     |

### Rezept: Eigenes Bild für eine neue Projektvorlage

1. Web-App: Lege unter `code/web/src/components/svgs/` eine Komponente `PPTemplate<Kürzel>.tsx` an.
   Vorbild: `PPTemplateCD.tsx`.
2. Web-App: Ergänze in `getTemplatePattern` einen `case` mit dem `identifier` der Projektvorlage.
3. Prüfen: Öffne in der Web-App **Projektvorschau**. Die Karte der Projektvorlage zeigt das neue Bild.

### Fallen

- **Projektvorlage ohne `identifier`** — Was passiert: Die Projektvorlage fehlt in der Vorschau und in der
  Auswahl, im Log steht `Protopractice template has no identifier`. Warum: Das Schema verlangt den
  Code nicht, aber `mapProtopracticeTemplate` verwirft Projektvorlagen ohne ihn. Was tun: Den
  `identifier` in der Projektvorlage eintragen.
- **Projektvorlage ohne Tabs** — Was passiert: Der Start eines Projekts scheitert mit 500. Warum und
  was tun: siehe [Fallen beim Start eines Projekts](../02-erstes-projekt/projekt-starten.md#fallen).
- **Untertab mit eigenen Untertabs** — Was passiert: Die dritte Ebene fehlt in neuen
  Projekten. Warum: `createProtopractice` kopiert Untertabs ohne deren `subtabs`. Was tun:
  Höchstens 2 Ebenen bauen.
- **Inhalt in einem Board der Projektvorlage** — Was passiert: Ein Post-it oder Beitrag aus der Projektvorlage
  steht in jedem neuen Projekt. Warum: `dropEmptyOnCopy` lässt nur leere
  Einträge weg. Was tun: Boards in der Projektvorlage leer lassen.

### KI-Prompts

```text
Lies zuerst docs/de/04-vorlagen-und-inhalte/vorlage-erstellen.md (Sektion
„Für Entwickler:innen"). Gib der Projektvorlage mit dem identifier <identifier> ein eigenes Bild.
Folge dem Rezept „Eigenes Bild für eine neue Projektvorlage". Das Bild liegt als SVG unter <pfad>.
```

## Siehe auch

- [Eine Projektvorlage übersetzen](vorlage-uebersetzen.md) — die Projektvorlage auf Englisch und
  Polnisch anlegen.
- [Das Strapi-Admin-Panel](strapi-admin-panel.md) — Anmelden und Aufbau der Oberfläche.
- [Vorschau auf Projekte](../02-erstes-projekt/projekt-vorschau.md) — so sehen
  Einzelmitglieder deine Projektvorlage.

## TODO

**Vor dem Release:**

- [ ] „Schritt 3": Die Tabellen der Bausteine auf die Seiten in Kapitel 03 verlinken, sobald es sie
      gibt.
- [ ] „Schritt 3": den Screenshot `vorlage-baustein-hinzufuegen.png` machen — ein Tab mit dem
      Feld `content` und der Auswahl der Bausteine.
