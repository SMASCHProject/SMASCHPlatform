# Felder und Eingabemasken im Strapi-Admin-Panel

> **Für:** Admins & Redaktion
>
> **Zuletzt geprüft:** 2026-11-11

Diese Seite erklärt jedes Feld, das du im [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) ausfüllst, wenn du einen [Partner](../glossar.md#partner) anlegst, eine [Projektvorlage](../glossar.md#projektvorlage) baust oder einen Text wie das Impressum pflegst. Sie ist als Nachschlagewerk gedacht. Wie du eine Projektvorlage Schritt für Schritt anlegst, steht in [Eine Projektvorlage erstellen](vorlage-erstellen.md).

Ein Feld in `diesem Format` heißt im Strapi-Admin-Panel genauso. Es wird außerdem beschrieben, ob das Feld ein Pflichtfeld ist. Felder, die von der Plattform (automatisch) gefüllt werden (Beiträge, Post-its, Termine), sind hier nicht erklärt. Sie sind nicht zum händischen bearbeiten gedacht.

## Projektvorlagen

> Im Strapi-Admin-Panel heißt die Sammlung **-> Projektvorlagen**.

| Feld         | Was du einträgst                                                                                                                                                                                                                                                                                                     |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `identifier` | Pflichtfeld. Der Code der Projektvorlage, z. B. `das-gartenprojekt`. Du kannst ihn automatisch aus dem Namen der Vorlage generieren. Er gilt als eindeutig Kennung (ID) für einen Projekttyp und wird auch in der URL verwendet.                                                                                     |
| `name`       | Der Titel deines Projekttyps/der Vorlage, der auf der Plattform sichtbar ist, z. B. „Das Gartenprojekt".                                                                                                                                                                                                             |
| `tabs`       | Die [Tabs](../glossar.md#tab) sind die Inhalte der Projektvorlage. Du legst sie unter **-> Tab** an (siehe [Tab](#tab)). Wenn du sie angelegt hast, bündelst du sie an dieser Stelle in der richtigen Reihenfolge(!) zu einer Projektvorlage. Untertabs hängen du an ihrem Muttertab und werden hier nicht verlinkt. |

## Tab

> Ein [Tab](../glossar.md#tab) ist ein Teil einer Projektvorlage. Im Strapi-Admin-Panel heißt die Sammlung **-> Tab**.

| Feld             | Was du einträgst                                                                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `identifier`     | Pflichtfeld. Ein Code für den Tab, nur einmal vergeben. Beginne ihn mit dem Code der Projektvorlage. Über dieses Feld findest du den Tab, wenn du ihn in der Projektvorlage einbaust. |
| `tabLabel`       | Wichtig, Der Name des Tabs. Er steht später auch auf dem Reiter innerhalb des Projekts.                                                                                               |
| `content`        | Wichtig. Der dynamische Bereich für die Inhalte(Bausteine) des Tabs, in der Reihenfolge, in der sie erscheinen. Siehe [Bausteine](#bausteine).                                        |
| `subtabsTitle`   | Optional. Eine Überschrift über den Untertabs. Nur nötig, wenn der Tab Untertabs hat.                                                                                                 |
| `subtabs`        | Optional. Die Untertabs, die unter diesem Tab hängen. Ein Untertab ist selbst auch ein Tab und muss vor dem Verlinken angelegt werden.                                                |
| `isTeachersOnly` | Optional. Setze den Wert auf `TRUE`, wenn nur Einzelaccounts den Tab sehen sollen. Gilt auch für seine Untertabs. Standard: `FALSE`.                                                  |

## Bausteine

> Ein [Baustein](../glossar.md#baustein) ist ein Inhalt/ein Abschnitt in einem Tab.
> Du fügst ihn im Feld `content` eines Tabs hinzu und wählst seinen Typ.
> Jeder Typ hat im Menü einen eigenen Namen, z. B. **Text** oder **360°-Video**.

### Felder, die fast jeder Baustein hat

| Feld               | Was du einträgst                                                                        |
| ------------------ | --------------------------------------------------------------------------------------- |
| `blockTitle`       | Eine Überschrift über dem Baustein. Darf leer sein.                                     |
| `blockDescription` | Ein Text unter der Überschrift.                                                         |
| `showQrCode`       | Zeigt einen QR-Code, über den man den Baustein auf dem Handy öffnet. Standard: `FALSE`. |

Der Baustein **Text** (`bb-markdown`) hat nur diese Felder. Alle anderen Bausteine haben individuelle, weitere Inhalte:

### Medien (`bb-media`)

| Feld       | Was du einträgst                                                                    |
| ---------- | ----------------------------------------------------------------------------------- |
| `media`    | Wichtig. Ein oder mehrere Medien, die angezeigt werden sollen (Bilder oder Videos). |
| `subtitle` | Eine Unterschrift unter den Medien.                                                 |

### 360°-Video (`bb-360-video`)

| Feld           | Was du einträgst                                                                      |
| -------------- | ------------------------------------------------------------------------------------- |
| `video`        | Pflichtfeld. Das 360-Grad-Video (ein Rundum-Video).                                   |
| `poster`       | Ein Standbild, das vor dem Abspielen zu sehen ist.                                    |
| `initialPitch` | Der Blickwinkel hoch oder runter beim Start, in Grad. 0 heißt geradeaus. Standard: 0. |
| `initialYaw`   | Der Blickwinkel nach links oder rechts beim Start, in Grad. Standard: 0.              |
| `autoRotate`   | Ob sich die die Ansicht langsam von selbst drehen soll. Standard: `FALSE`.            |

### H5P (`bb-h5-p`)

| Feld       | Was du einträgst                               |
| ---------- | ---------------------------------------------- |
| `content`  | Der H5P-Inhalt (ein interaktives Lernelement). |
| `subtitle` | Ein Untertitel unter dem Baustein.             |

### Download (`bb-document-download`)

| Feld    | Was du einträgst                                                        |
| ------- | ----------------------------------------------------------------------- |
| `media` | Ein oder mehrere Dateien zum Herunterladen, z. B. ein PDFs oder Bilder. |

### Aufklappbereich/Akkordeon (`bb-accordion`)

> Ein Aufklappbereich zeigt mehrere auf- und zuklappbare Abschnitte.

| Feld             | Was du einträgst                                            |
| ---------------- | ----------------------------------------------------------- |
| `accordions`     | Die Abschnitte des Aufklappbereichs. Jeder hat zwei Felder: |
| `accordionTitle` | Die Überschrift, auf die man zum Aufklappen tippt.          |
| `accordionText`  | Der Text, der beim Aufklappen erscheint.                    |

### Zeitstrahl (`bb-timeline`)

> Ein Zeitstrahl zeigt Punkte mit Text links und rechts.

| Feld            | Was du einträgst                                   |
| --------------- | -------------------------------------------------- |
| `timelinePoint` | Die Punkte des Zeitstrahls. Jeder hat zwei Felder: |
| `textLeft`      | Der Text links vom Punkt.                          |
| `textRight`     | Der Text rechts vom Punkt.                         |

### Die Board-Bausteine

> Vier Bausteine sind interaktive Bereiche, in denen gearbeitet werden kann/soll:
> **Beitragsboard**, **Post-It-Board**, **Terminboard** und **Fragebereich**.
> In der Projektvorlage legst du nur die leere Struktur an:
> einen oder zwei [Container](../glossar.md#container) und ggf versch. Kapitel(`section`) darin.
> Die Beiträge, Post-its und Termine füllen später die Teilnehmer:innen im Projekt.

Welches Board einen oder zwei Container braucht, erklärt [Ein Board für beide Partner oder eines pro Partner](vorlage-erstellen.md#ein-board-für-beide-partner-oder-eines-pro-partner).

| Feld                                                                            | Was du einträgst                                                                                                                   |
| ------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `isTogether`                                                                    | Optional. Beim Start eines Projekts zählt die Plattform die Container: 1 heißt zusammen, 2 heißt getrennt.                         |
| `postContainer` · `postItContainer` · `meetingContainer` · `questionsContainer` | Der eine oder die zwei Container des Boards. Damit ein Board funktioniert, muss es mind. 1 Container haben, aber nicht mehr als 2. |

Container haben diese Felder:

| Feld                   | Was du einträgst                                                        |
| ---------------------- | ----------------------------------------------------------------------- |
| `containerTitle`       | Die Überschrift des Containers.                                         |
| `containerDescription` | Ein Text unter der Überschrift. **Fragebereich** hat dieses Feld nicht. |

### Post-Board (`bb-post-board`)

> EIn Baustein für verschiedene Arten von Beiträgen: Lange Texte oder Medien können auf diesem Board verfasst und bearbeitet werden.
> Hier heißen die Container `postContainer`.

| Feld           | Was du einträgst                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| `postSections` | Wichtig. Eine oder mehrere Sections/Kapitel, in die das Board aufgeteilt werden kann. Darin wieder zwei Felder:    |
| `sectionTitle` | Die Überschrift eines Abschnitts im Container                                                                      |
| `posts`        | NICHT BEARBEITEN. Hier werden später die Posts/Beiträge liegen, die Teilnehmer:innen über die Plattform eintragen. |

### Post-It-Board (`bb-post-it-board`)

> Hier heißen die Container `postItContainer`

| Feld             | Was du einträgst                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `postItSections` | Wichtig. Eine oder mehrere Sections/Kapitel, in die das Board aufgeteilt werden kann. Darin wieder zwei Felder:            |
| `sectionTitle`   | Die Überschrift eines Abschnitts im Container                                                                              |
| `post_its`       | NICHT BEARBEITEN. Hier werden später die Post-It Inhalte zu sehen sein, die Teilnehmer:innen über die Plattform eintragen. |

### Fragebereich (`bb-reflection-question`)

> Hier heißen die Container `questionsContainer`

| Feld        | Was du einträgst                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------------- |
| `questions` | Eine oder mehrere Fragen. Darin wieder zwei Felder:                                                              |
| `question`  | Der Fragetext                                                                                                    |
| `answers`   | NICHT BEARBEITEN. Hier werden später Antworten zu sehen sein, die Teilnehmer:innen über die Plattform eintragen. |

### Terminboard (`bb-meeting`)

> Hier heißen die Container `meetingContainer`.

| Feld       | Was du einträgst                                                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| `meetings` | NICHT BEARBEITEN. Hier werden später Termine liegen, die Projektverantwortliche über die Plattform eintragen. |

Die Einstellungen stehen in den Containern im Feld `settings`. Am Anfang haben sie passende Standartwerde: Beide Partner
dürfen die Blöcke sehen und bearbeiten, keine neuen Inhalte müssen bestätigt werden. Die EInstellungen können per `TRUE` und `FALSE` bearbeitet werden.
Hinweis: **Terminboard** hat keine `settings`.

| Feld unter `settings`                     | Was es bewirkt                                                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `isVisibleSchool1` / `isVisibleSchool2`   | `FALSE`: Partner1/Partner2 sieht den Container nicht. Standard: `TRUE`.                                        |
| `isEditableSchool1` / `isEditableSchool2` | `FALSE`: Partner1/Partner2 darf in dem Container nichtsb bearbeiten. Standard: `TRUE`.                         |
| `isAdminConfirm`                          | `FALSE`: EInzelaccounts müssen EInträge von Gruppenaccounts freigeben, bevor alle sie sehen. Standard: `FALSE` |

## Partner

> Ein [Partner](../glossar.md#partner) ist das Profil einer teilnehmenden Einrichtung (z. B. einer Schule).
> Die meisten Felder füllen die Mitglieder selbst in der Web-App.
> Das Anlegen eines Partnerprofils muss allerdings im Strapi-Admin-Panel erfolgen.
> Die Sammlung heißt **Partner**.

| Feld                                                 | Was du einträgst                                                                                                                                                                                           |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`                                               | Pflichtfeld. Der Name des Partners, z. B. der Schulname. Nur einmal vergeben.                                                                                                                              |
| `city`                                               | Pflichtfeld. Ort der Einrichtung.                                                                                                                                                                          |
| `country`                                            | Pflichtfeld. Land der Einrichtung.                                                                                                                                                                         |
| ⚠️                                                   | **Alle weiteren Felder werden beschrieben, sollen aber idealerweise vom Partner selbst auf der Plattform ausgefüllt werden.**                                                                              |
| `website`                                            | Optional. Eine Webseite des Partners.                                                                                                                                                                      |
| `pupilCount`                                         | Optional und Relikt aus der alten Schulplattform. Zeigt die Größte/Mitgliederzahl des Partners an. Die Auswahlmöglichkeiten zeigen jeweils Bereiche an, als Bereich `p_1-50` entspricht 1-50 Mitgliedern`. |
| `pupilMinAge`                                        | Optional und Relikt aus der alten Schulplattform. Das jüngste Alter der Partnermitglieder, in Jahren.                                                                                                      |
| `pupilMaxAge`                                        | Optional und Relikt aus der alten Schulplattform. Das älteste Alter der Partnermitglieder, in Jahren.                                                                                                      |
| `spokenLanguages`                                    | Optional. Die Sprachen, die gesprochen werden. Verweist auf die Sammlung **Sprachen** (siehe [Sprache](#sprache)).                                                                                         |
| `profileVisibility`                                  | Pflichtfeld. Wer das Partnerprofil sehen darf: `school` (nur der eigenen Partnermitlgieder), `school_and_tandem` (eigener und Tandempartner) oder `everybody` (alle). Standard: `school_and_tandem`.       |
| `galleryImages`                                      | Eine Fotogalerie, die den Partner allgemein beschreiben (ein oder besser mehrere Bilder).                                                                                                                  |
| `interests`                                          | Soll über die Plattform bearbeitet werden .Ein Textabschnitt „Interessen" des Profils. (Feld `lang` wird automatisch gesetzt/ist ohne DeepL unwichtig)                                                     |
| `vision`                                             | Soll über die Plattform bearbeitet werden .Ein Textabschnitt „Vision" des Profils. (Feld `lang` wird automatisch gesetzt/ist ohne DeepL unwichtig)                                                         |
| `motivation`                                         | Soll über die Plattform bearbeitet werden .Ein Textabschnitt „Motivation" des Profils. (Feld `lang` wird automatisch gesetzt/ist ohne DeepL unwichtig)                                                     |
| `interestsMedia` · `visionMedia` · `motivationMedia` | Optional. Je ein Bild oder Video zum jeweiligen Abschnitt.                                                                                                                                                 |
| `tandemSchools`                                      | Der oder die zugeordneten Tandempartner.                                                                                                                                                                   |
| `members`                                            | Die Konten, die zu diesem Partner gehören. Entsteht, wenn sich Mitglieder registrieren und den Partner angeben.                                                                                            |

## Projekt-unabhängige Inhalte

### FAQ

> Häufig gestellte Fragen und ihre Antworten auf der Hilfe-Seite der Plattform.

| Im Strapi-Admin-Panel                                                                                                                                                                   | In der Web-App                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![FAQ-Eintrag „Dürfen wir Fotos aus dem Garten hochladen?": title mit der Frage, description mit der Antwort, category „privacy"](../../images/04-vorlagen-und-inhalte/faq-eintrag.png) | ![Seite Hilfe, Bereich FAQ: dieselbe Frage in der Rubrik Datenschutz, aufgeklappt mit der Antwort](../../images/04-vorlagen-und-inhalte/hilfe-faq.png) |

| Feld          | Was du einträgst                                                                                                                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`       | Pflichtfeld. Die Frage.                                                                                                                                                             |
| `description` | Pflichtfeld. Die Antwort.                                                                                                                                                           |
| `category`    | Die Rubrik der Frage: `platform` (auf der Oberfläche "Plattform"), `school`(auf der Oberfläche "Mein Partner und Tandempartner") oder `privacy` (auf der Oberfläche "Datenschutz"). |

### Kontakt

> Eine Ansprechperson, die auf der Plattform im FAQ/Hilfe-Bereich zu sehen ist.

| Feld        | Was du einträgst                                 |
| ----------- | ------------------------------------------------ |
| `firstname` | Pflichtfeld. Der Vorname der Person.             |
| `lastname`  | Pflichtfeld. Der Nachname der Person.            |
| `email`     | Pflichtfeld. Die E-Mail-Adresse.                 |
| `city`      | Pflichtfeld. Der Ort.                            |
| `country`   | Pflichtfeld. Das Land. Standard: „Deutschland".  |
| `website`   | Eine Webseite der Person oder ihrer Einrichtung. |

### Fachgebiete

> Ein Fachgebiet, das Einzelmitglieder in ihrem eigenen Profil unter **Interessengebiete** wählen.

| Feld       | Was du einträgst                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------ |
| `name`     | Pflichtfeld. Der Name des Fachs.                                                                                   |
| `category` | Die Rubrik des Fachs: `languages`, `natural_sciences`, `society_politics`, `art`, `sports_health` oder `combined`. |

| Im Strapi-Admin-Panel                                                                                                                                                                           | In der Web-App                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Liste der Fachgebiete im Content Manager mit Name und category, z. B. Alltag & Umwelt (combined) und Biologie (natural_sciences)](../../images/04-vorlagen-und-inhalte/fachgebiete-liste.png) | ![Profil bearbeiten in der Web-App: unter Interessengebiete sind Biologie und Alltag & Umwelt gewählt, darüber die Sprachen Deutsch und Englisch](../../images/04-vorlagen-und-inhalte/profil-interessengebiete.png) |

### Sprache

> Eine Sprache, die man im Profil eines Partners oder Mitglieds wählen kann.

| Feld   | Was du einträgst                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------ |
| `name` | Pflichtfeld. Der Name der Sprache, z. B. „Deutsch". In jeder der 3 Plattform-Sprachen eintragen. |

### Impressum und Datenschutz (Einzeleinträge)

> Je ein Text für die ganze Plattform.

| Feld   | Was du einträgst                                                                                                    |
| ------ | ------------------------------------------------------------------------------------------------------------------- |
| `text` | Der Text des Impressums (**Impressum**) oder der Datenschutzerklärung (**Datenschutzerklärung**) in Markdown-Format |

![Seite Impressum in der Web-App mit dem Platzhaltertext aus den Beispieldaten](../../images/04-vorlagen-und-inhalte/impressum-seite.png)

### Projekte

> Hier liegen alle über die Plattform instanziierten Projekte.

Sie wurden aus einer Vorlage kopiert und in ihnen wird gearbeitet. Das Anlegen und Bearbeiten der Projekte erfolgt nicht im Strapi-Admin-Panel, sndern über die Plattform-Oberfläche. Daher sind die Felder hier nicht beschrieben.

## Siehe auch

- [Eine Projektvorlage erstellen](vorlage-erstellen.md) — wie du mit diesen Feldern eine
  Projektvorlage baust, füllst und veröffentlichst.
- [Das Strapi-Admin-Panel](strapi-admin-panel.md) — Anmelden und Aufbau der Oberfläche.
- [Glossar](../glossar.md) — die Begriffe hinter den Feldern: Tab, Baustein, Container, Partner.
