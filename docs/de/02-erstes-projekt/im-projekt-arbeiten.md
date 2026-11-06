# Im Projekt arbeiten

> **Für:** Einzelmitglieder · Teilnehmer:innen · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-26

Ein Projekt ist in [Tabs](../glossar.md#tab) aufgeteilt, so wie ein Buch in Kapitel. Jeder
Tab enthält [Bausteine](../glossar.md#baustein): Texte, Videos und interaktive Boards. In den interaktiven Teilen arbeiten
die Teilnehmer:innen beider Partner parallel. Diese Seite erklärt, wie du dich zurechtfindest und zeigt,
was Projektverantworliche einstellen können, wer ein Board sieht und bearbeitet.

## Für Nutzer:innen

### Zwischen Tabs wechseln

Die Tabs stehen oben im Projekt. Klicke auf einen Tab, um ihn zu öffnen. Manche Tabs haben
Untertabs. Sie erscheinen innerhalb ihres Muttertabs. Manche Tabs sind nur für Einzelmitglieder einsehbar, Gruppenkonten sehen diese Tabs dann nicht.

Der erste Tab zeigt außerdem die Teilnehmenden beider Partner. Mehr dazu steht unter
[Teilnehmende und Gruppenkonten](teilnehmende-verwalten.md).

### Auf einem interaktiven Board arbeiten

Boards sind die Bausteine, auf denen Teilnehmer:innen und Einzelmitglieder schreiben: Beiträge, Post-its,
Fragen/Antworten und Terminboard. Jede Art von Board funktioniert ein wenig anders. Was du auf
welchem Board tun kannst, erklären die Seiten in Kapitel 03 „Bausteine".

### Festlegen, wer ein Board sieht und darauf schreibt

_Für: Einzelmitglieder_

> Jedes Board hat eigene Einstellungen. Sie legen fest, ob die Teilnehmer:innen eines Partners das Board
> sehen und darauf schreiben dürfen. [Projekt-Inhaber:innen](../glossar.md#projekt-inhaberin)
> können die Einstellungen ändern. Andere Einzelmitglieder können sie nur ansehen.

**So geht's:**

1. Klicke am Board auf **Einstellungen**.
2. Schalte die Einstellungen ein oder aus.
3. Klicke auf **Speichern**.

| Einstellung                                                                                 | Was sie bewirkt                                                                                             |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Sichtbar für Partner 1** / **Sichtbar für Partner 2**                                     | Ist der Schalter aus, sehen die Teilnehmer:innen dieses Partners **Verborgen** statt des Inhalts.           |
| **Beiträge von Partner 1 sind möglich** / **Beiträge von Partner 2 sind möglich**           | Ist der Schalter aus, können die Teilnehmer:innen dieses Partners nicht auf das Board schreiben.            |
| **Neue Beiträge müssen von einem Administrator bestätigt werden, bevor sie sichtbar sind.** | Auf Post-it-Boards: Ein Einzelmitglied muss auf **Bestätigen** klicken. Erst dann sehen andere das Post-it. |

Am Anfang sehen und schreiben beide Partner überall. Niemand muss etwas bestätigen. Partner 1 und
Partner 2 sind die 2 Partner aus der Liste der Teilnehmenden. Die Einstellungen gelten nur für
Gruppenkonten. Einzelmitglieder sehen und schreiben immer alles.

### Einen Baustein per QR-Code teilen

Manche Bausteine haben den Button **QR Code für diesen Abschnitt anzeigen**. Die Teilnehmer:innen
scannen den Code mit einem Tablet oder Handy. Dann landen sie direkt bei diesem Baustein. Vorher
müssen sie sich mit ihrem Gruppenkonto anmelden.

### Die Sprache wechseln

Die Sprache wählst du im Menü oben. Jede Person sieht das Projekt in ihrer eigenen Sprache. So
lesen die Teilnehmer:innen beider Partner es jeweils in ihrer Sprache. Texte, die Teilnehmer:innen
schreiben, bleiben in ihrer Originalsprache. Klicke darunter auf **Übersetzen**. Dann liest du sie
in deiner Sprache.

## Für Entwickler:innen

> Die Detailseite lädt das Projekt und seine Tabs in der aktuellen Locale. Für jeden Tab rendert
> sie einen `ProtopracticeTab`. Was jemand auf einem Board darf, ergibt sich aus dem POV der Person
> (`getProtopracticePOV`) und den Container-Einstellungen (`getUserContainerPermissions`).
> Änderungen an den Einstellungen gehen an `PUT /settings/…`. Das CMS überträgt sie auf jede
> Sprachversion des Bausteins.

### Wo liegt der Code?

| Was                                | Datei                                                                              | Symbol                                                                 |
| ---------------------------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Detailansicht                      | `code/web/src/screens/protopractice-details/ProtopracticeDetailScreen.tsx`         | `ProtopracticeDetailsScreen`                                           |
| Ein Tab mit seinen Bausteinen      | `code/web/src/screens/protopractice-details/building-blocks/ProtopracticeTab.tsx`  | `ProtopracticeTab`                                                     |
| Button und Modal für Einstellungen | `code/web/src/screens/protopractice-details/building-blocks/components/container/` | `BuildingBlockContainerContent`, `BuildingBlockContainerSettingsModal` |
| POV und Rechte auf Boards          | `code/web/src/utils/protopractices.ts`                                             | `getProtopracticePOV`, `getUserContainerPermissions`                   |
| Einstellungen schreiben (CMS)      | `code/cms/src/api/building-block/services/container-settings.js`                   | –                                                                      |
| Baustein-Register (CMS)            | `code/cms/src/features/building-blocks/registry.js`                                | –                                                                      |

## TODO

**Vor dem Release:**

- [ ] „Festlegen, wer ein Board sieht und darauf schreibt": einen Screenshot vom Fenster mit den
      Einstellungen ergänzen, `board-einstellungen.png`. (→ Aliena)
- [ ] „Auf einem Board schreiben": den Satz zu Kapitel 03 durch Links auf die Board-Seiten in
      `03-bausteine/` ersetzen, sobald es sie gibt. (→ Birte/Milan)
