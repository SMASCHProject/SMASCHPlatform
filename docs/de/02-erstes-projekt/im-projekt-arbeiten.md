# Im Projekt arbeiten

> **Für:** Einzelmitglieder · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-12-03

Ein Projekt ist in [Tabs](../glossar.md#tab) aufgeteilt, so wie ein Buch in Kapitel. Jeder
Tab enthält [Bausteine](../glossar.md#baustein): Texte, Videos und interaktive Boards. In den interaktiven Teilen arbeiten
die Teilnehmer:innen beider Partner parallel. Diese Seite erklärt, wie du dich zurechtfindest und zeigt,
wie Einzelmitglieder festlegen können, wer ein Board sieht und darauf schreibt.

## Für Nutzer:innen

### Zwischen Tabs wechseln

Die Tabs stehen oben im Projekt. Klicke auf einen Tab, um ihn zu öffnen. Manche Tabs haben
Untertabs. Sie erscheinen innerhalb des übergeordneten Tabs. Manche Tabs sind nur für Einzelmitglieder
einsehbar, Gruppenkonten sehen diese Tabs dann nicht.

Der erste Tab zeigt außerdem die Teilnehmenden beider Partner. Mehr dazu steht unter
[Teilnehmende und Gruppenkonten](teilnehmende-verwalten.md).

### Auf einem interaktiven Board arbeiten

Boards sind die Bausteine, auf denen Teilnehmer:innen und Einzelmitglieder schreiben. Jede Art
funktioniert ein wenig anders — was du auf welchem tun kannst, erklären die Seiten in Kapitel 03
„Bausteine": [Beitragsboard](../03-bausteine/beitragsboard.md),
[Post-it-Board](../03-bausteine/post-it-board.md),
[Fragebereich](../03-bausteine/fragebereich.md) und
[Terminboard](../03-bausteine/terminboard.md).

### Festlegen, wer ein Board sieht und darauf schreibt

_Für: Einzelmitglieder_

> Jedes Board hat eigene Einstellungen. Sie legen fest, ob die Teilnehmer:innen eines Partners das Board
> sehen und darauf schreiben dürfen. [Projekt-Inhaber:innen](../glossar.md#projekt-inhaberin)
> können die Einstellungen ändern. Andere Einzelmitglieder können sie nur ansehen.

**So geht's:**

1. Klicke am Board auf **Einstellungen**.
2. Schalte die Einstellungen ein oder aus.
3. Klicke auf **Speichern**.

![Fenster Einstellungen eines Boards: Sichtbar für Partner 1 und 2 und Beiträge von Partner 1 und 2 sind möglich sind eingeschaltet, die Bestätigung durch einen Administrator ist aus](../../images/02-erstes-projekt/board-einstellungen.png)

| Einstellung                                                                                 | Was sie bewirkt                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sichtbar für Partner 1** / **Sichtbar für Partner 2**                                     | Ist der Schalter aus, sehen die Teilnehmer:innen dieses Partners **Verborgen** statt des Inhalts.                                                                                                                                                                                                                     |
| **Beiträge von Partner 1 sind möglich** / **Beiträge von Partner 2 sind möglich**           | Ist der Schalter aus, können die Teilnehmer:innen dieses Partners nicht auf das Board schreiben.                                                                                                                                                                                                                      |
| **Neue Beiträge müssen von einem Administrator bestätigt werden, bevor sie sichtbar sind.** | Auf Post-it-Boards muss ein Einzelmitglied auf **Bestätigen** klicken. Erst dann sehen andere das Post-it. Bestätigen kann jedes Einzelmitglied des Projekts, auch wenn die Einstellung „Administrator“ sagt. Beiträge von Gruppenkonten muss ein Einzelmitglied immer bestätigen, auch wenn die Einstellung aus ist. |

Bis ein Einzelmitglied ein Post-it bestätigt, sehen Gruppenkonten an seiner Stelle **Verborgen**.

| Als Einzelmitglied                                                                                                                              | Als Gruppenkonto                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| ![Post-it-Board „Woche 1": das Post-it „Beitrag einer Gruppe" mit dem Knopf Bestätigen](../../images/02-erstes-projekt/post-it-bestaetigen.png) | ![Dasselbe Board als Gruppenkonto: an der Stelle des Post-its steht Verborgen](../../images/02-erstes-projekt/post-it-verborgen.png) |

Am Anfang sehen und schreiben beide Partner überall. Nur Beiträge von Gruppenkonten muss ein
Einzelmitglied bestätigen. Partner 1 ist der Partner, der das Projekt angelegt hat. Partner 2 ist der gewählte
Tandempartner. Die Einstellungen gelten nur für Gruppenkonten. Einzelmitglieder sehen und schreiben
immer alles.

```mermaid
flowchart LR
    G["Gruppenkonto schreibt<br/>ein Post-it"] --> W{"Bestätigt?"}
    W -->|"noch nicht"| H["Gruppenkonten sehen<br/>Verborgen"]
    W -->|"Einzelmitglied klickt<br/>Bestätigen"| B{"Board sichtbar<br/>für den Partner?"}
    B -->|"ja"| S["Gruppenkonten des Partners<br/>sehen das Post-it"]
    B -->|"nein"| V["Gruppenkonten des Partners<br/>sehen Verborgen"]
```

Das Diagramm zeigt, wann Gruppenkonten das Post-it einer Gruppe sehen: erst nach der Bestätigung
durch ein Einzelmitglied, und nur, wenn das Board für ihren Partner sichtbar ist.
Einzelmitglieder sehen das Post-it immer.

### Einen Baustein per QR-Code teilen

Manche Bausteine haben den Button **QR Code für diesen Abschnitt anzeigen**. Die Teilnehmer:innen
scannen den Code mit einem Tablet oder Handy.

- **Sind sie schon angemeldet,** landen sie direkt bei diesem Baustein.
- **Sind sie nicht angemeldet,** melden sie sich zuerst mit ihrem Gruppenkonto an. Danach öffnet
  sich der richtige Tab. Den Baustein suchen sie dort selbst.

Die Seite öffnet sich in der Sprache, in der du den QR-Code geöffnet hast. Die Teilnehmer:innen
können sie danach im Menü oben wechseln. Ein QR-Code umgeht keine Rechte: Wer den Tab nicht sehen
darf, sieht ihn auch über den Code nicht.

### Die Sprache wechseln

Die Sprache wählst du im Menü oben. Jede Person sieht das Projekt in ihrer eigenen Sprache. So
lesen die Teilnehmer:innen beider Partner es jeweils in ihrer Sprache. Texte, die Teilnehmer:innen
schreiben, bleiben in ihrer Originalsprache. Klicke darunter auf **Übersetzen**. Dann liest du sie
in deiner Sprache. Dafür geht der Text an den Übersetzungsdienst [DeepL](../glossar.md#deepl).

## Für Entwickler:innen

> Die Detailseite lädt das Projekt und seine Tabs in der aktuellen Locale. Für jeden Tab rendert
> sie einen `ProtopracticeTab`. Was jemand auf einem Board darf, ergibt sich aus dem POV der Person
> (`getProtopracticePOV`) und den Container-Einstellungen (`getUserContainerPermissions`).
> Änderungen an den Einstellungen gehen an `PUT /settings/…`. Das CMS überträgt sie auf jede
> Sprachversion des Bausteins.

### Wo liegt der Code?

| Was                                | Datei                                                                              | Symbol                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Detailansicht                      | `code/web/src/screens/protopractice-details/ProtopracticeDetailScreen.tsx`         | `ProtopracticeDetailsScreen`                              |
| Ein Tab mit seinen Bausteinen      | `code/web/src/screens/protopractice-details/building-blocks/ProtopracticeTab.tsx`  | `ProtopracticeTab`                                        |
| Button und Modal für Einstellungen | `code/web/src/screens/protopractice-details/building-blocks/components/container/` | `BuildingBlockContainerContent`, `ContainerSettingsModal` |
| POV und Rechte auf Boards          | `code/web/src/utils/protopractices.ts`                                             | `getProtopracticePOV`, `getUserContainerPermissions`      |
| Einstellungen schreiben (CMS)      | `code/cms/src/api/building-block/services/container-settings.js`                   | –                                                         |
| Baustein-Register (CMS)            | `code/cms/src/features/building-blocks/registry.js`                                | –                                                         |
