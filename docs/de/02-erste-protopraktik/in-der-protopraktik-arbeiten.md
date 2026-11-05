# In der Protopraktik arbeiten

> **Für:** Lehrkräfte · Schülergruppen · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-26

Eine Protopraktik ist in [Tabs](../glossar.md#tab) aufgeteilt, so wie ein Buch in Kapitel. Jeder
Tab enthält [Bausteine](../glossar.md#baustein): Texte, Videos und interaktive Boards. In den interaktiven Teilen arbeiten
die Schüler:innen beider Schulen parallel. Diese Seite erklärt, wie du dich zurechtfindest und zeigt,
wie Lehrkräfte festlegen können, wer ein Board sieht und darauf schreibt.

## Für Nutzer:innen

### Zwischen Tabs wechseln

Die Tabs stehen oben in der Protopraktik. Klicke auf einen Tab, um ihn zu öffnen. Manche Tabs haben
Untertabs. Sie erscheinen innerhalb des übergeordneten Tabs. Manche Tabs sind nur für Lehrkräfte
einsehbar, Schüler:innenkonten sehen diese Tabs dann nicht.

Der erste Tab zeigt außerdem die Teilnehmenden beider Schulen. Mehr dazu steht unter
[Teilnehmende und Gruppenkonten](teilnehmende-verwalten.md).

### Auf einem interaktiven Board arbeiten

Boards sind die Bausteine, auf denen Schüler:innen und Lehrkräfte schreiben: Beiträge, Post-its,
Fragen/Antworten und Terminboard. Jede Art von Board funktioniert ein wenig anders. Was du auf
welchem Board tun kannst, erklären die Seiten in Kapitel 03 „Bausteine".

### Festlegen, wer ein Board sieht und darauf schreibt

_Für: Lehrkräfte_

> Jedes Board hat eigene Einstellungen. Sie legen fest, ob die Schüler:innen einer Schule das Board
> sehen und darauf schreiben dürfen. [Protopraktik-Inhaber:innen](../glossar.md#protopraktik-inhaberin)
> können die Einstellungen ändern. Andere Lehrkräfte können sie nur ansehen.

**So geht's:**

1. Klicke am Board auf **Einstellungen**.
2. Schalte die Einstellungen ein oder aus.
3. Klicke auf **Speichern**.

| Einstellung                                                                                 | Was sie bewirkt                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sichtbar für Schule 1** / **Sichtbar für Schule 2**                                       | Ist der Schalter aus, sehen die Schüler:innen dieser Schule **Verborgen** statt des Inhalts.                                                                                                                                                                                                                |
| **Beiträge der Schule 1 sind möglich** / **Beiträge der Schule 2 sind möglich**             | Ist der Schalter aus, können die Schüler:innen dieser Schule nicht auf das Board schreiben.                                                                                                                                                                                                                 |
| **Neue Beiträge müssen von einem Administrator bestätigt werden, bevor sie sichtbar sind.** | Auf Post-it-Boards muss eine Lehrkraft auf **Bestätigen** klicken. Erst dann sehen andere das Post-it. Bestätigen kann jede Lehrkraft der Protopraktik, auch wenn die Einstellung „Administrator“ sagt. Beiträge von Gruppenkonten muss eine Lehrkraft immer bestätigen, auch wenn die Einstellung aus ist. |

Am Anfang sehen und schreiben beide Schulen überall. Nur Beiträge von Gruppenkonten muss eine
Lehrkraft bestätigen. Schule 1 ist die
Schule, die die Protopraktik angelegt hat. Schule 2 ist die Tandemschule. Die Einstellungen gelten nur
für Gruppenkonten. Lehrkräfte sehen und schreiben immer alles.

### Einen Baustein per QR-Code teilen

Manche Bausteine haben den Button **QR Code für diesen Abschnitt anzeigen**. Die Schüler:innen
scannen den Code mit einem Tablet oder Handy.

- **Sind sie schon angemeldet,** landen sie direkt bei diesem Baustein.
- **Sind sie nicht angemeldet,** melden sie sich zuerst mit ihrem Gruppenkonto an. Danach öffnet
  sich der richtige Tab. Den Baustein suchen sie dort selbst.

Die Seite öffnet sich in der Sprache, in der du den QR-Code geöffnet hast. Die Schüler:innen
können sie danach im Menü oben wechseln. Ein QR-Code umgeht keine Rechte: Wer den Tab nicht sehen
darf, sieht ihn auch über den Code nicht.

### Die Sprache wechseln

Die Sprache wählst du im Menü oben. Jede Person sieht die Protopraktik in ihrer eigenen Sprache. So
lesen die Schüler:innen beider Schulen sie jeweils in ihrer Sprache. Texte, die Schüler:innen
schreiben, bleiben in ihrer Originalsprache. Klicke darunter auf **Übersetzen**. Dann liest du sie
in deiner Sprache. Dafür geht der Text an den Übersetzungsdienst [DeepL](../glossar.md#deepl).

## Für Entwickler:innen

> Die Detailseite lädt die Protopraktik und ihre Tabs in der aktuellen Locale. Für jeden Tab rendert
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

### Fallen

- **Populate-Pfade außerhalb der Allowlist verschwinden** — Was passiert: Ein Feld, das du dem
  Populate der Protopraktik hinzugefügt hast, fehlt in der Antwort, ohne Fehlermeldung. Warum: Das
  CMS kürzt jedes `populate` auf `PROTOPRACTICE_POPULATE` in
  `code/cms/src/api/protopractic/services/readScope.js`. Was tun: Den Pfad auch dort eintragen.

## TODO

**Vor dem Release:**

- [ ] „Festlegen, wer ein Board sieht und darauf schreibt": einen Screenshot vom Fenster mit den
      Einstellungen ergänzen, `board-einstellungen.png`. (→ Aliena)
- [ ] „Auf einem Board schreiben": den Satz zu Kapitel 03 durch Links auf die Board-Seiten in
      `03-bausteine/` ersetzen, sobald es sie gibt. (→ Birte/Milan)
