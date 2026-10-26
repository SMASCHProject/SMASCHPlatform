# In der Protopraktik arbeiten

> **Für:** Lehrkräfte · Schülergruppen · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Eine Protopraktik ist in [Tabs](../glossar.md#tab) aufgeteilt, so wie ein Buch in Kapitel. Jeder
Tab enthält [Bausteine](../glossar.md#baustein): Texte, Videos und Boards. Auf den Boards schreiben
die Schüler:innen beider Schulen. Diese Seite erklärt, wie du dich zurechtfindest. Und sie zeigt,
wie Lehrkräfte festlegen, wer ein Board sieht und darauf schreibt.

## Für Nutzer:innen

### Zwischen Tabs wechseln

Die Tabs stehen oben in der Protopraktik. Klicke auf einen Tab, um ihn zu öffnen. Manche Tabs haben
Untertabs. Sie erscheinen unter dem Tab. Manche Tabs sind nur für Lehrkräfte gedacht.
Gruppenkonten sehen diese Tabs nicht.

Der erste Tab zeigt außerdem die Teilnehmenden beider Schulen. Mehr dazu steht unter
[Teilnehmende und Gruppenkonten](teilnehmende-verwalten.md).

### Auf einem Board schreiben

Boards sind die Bausteine, auf denen Schüler:innen und Lehrkräfte schreiben: Beiträge, Post-its,
Antworten auf Fragen und Termine. Jede Art von Board funktioniert ein wenig anders. Was du auf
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

| Einstellung                                                                                 | Was sie bewirkt                                                                                         |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Sichtbar für Schule 1** / **Sichtbar für Schule 2**                                       | Ist der Schalter aus, sehen die Schüler:innen dieser Schule **Verborgen** statt des Inhalts.            |
| **Beiträge der Schule 1 sind möglich** / **Beiträge der Schule 2 sind möglich**             | Ist der Schalter aus, können die Schüler:innen dieser Schule nicht auf das Board schreiben.             |
| **Neue Beiträge müssen von einem Administrator bestätigt werden, bevor sie sichtbar sind.** | Auf Post-it-Boards: Eine Lehrkraft muss auf **Bestätigen** klicken. Erst dann sehen andere das Post-it. |

Am Anfang sehen und schreiben beide Schulen überall. Niemand muss etwas bestätigen. Schule 1 und
Schule 2 sind die 2 Schulen aus der Liste der Teilnehmenden. Die Einstellungen gelten nur für
Gruppenkonten. Lehrkräfte sehen und schreiben immer alles.

### Einen Baustein per QR-Code teilen

Manche Bausteine haben den Button **QR Code für diesen Abschnitt anzeigen**. Die Schüler:innen
scannen den Code mit einem Tablet oder Handy. Dann landen sie direkt bei diesem Baustein. Vorher
müssen sie sich mit ihrem Gruppenkonto anmelden.

### Die Sprache wechseln

Die Sprache wählst du im Menü oben. Jede Person sieht die Protopraktik in ihrer eigenen Sprache. So
lesen die Schüler:innen beider Schulen sie jeweils in ihrer Sprache. Texte, die Schüler:innen
schreiben, bleiben in ihrer Originalsprache. Klicke darunter auf **Übersetzen**. Dann liest du sie
in deiner Sprache.

## Für Entwickler:innen

> Die Detailseite lädt die Protopraktik und ihre Tabs in der aktuellen Locale. Für jeden Tab rendert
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

### Fallen

- **Populate-Pfade außerhalb der Allowlist verschwinden** — Was passiert: Ein Feld, das du dem
  Populate der Protopraktik hinzugefügt hast, fehlt in der Antwort, ohne Fehlermeldung. Warum: Das
  CMS kürzt jedes `populate` auf `PROTOPRACTICE_POPULATE` in
  `code/cms/src/api/protopractic/services/readScope.js`. Was tun: Den Pfad auch dort eintragen.
- **`?tab=` ist eine Position, keine ID** — Was passiert: Nach einem Sprachwechsel kann dieselbe URL
  einen anderen Tab zeigen. Warum: Der Index zählt die Tabs, die es in der aktuellen Locale gibt und
  die die Person sehen darf. Was tun: Links, die einen Sprachwechsel überstehen müssen, nicht allein
  auf den Index bauen.

## TODO

**Vor dem Release:**

- [ ] „Festlegen, wer ein Board sieht und darauf schreibt": einen Screenshot vom Fenster mit den
      Einstellungen ergänzen, `board-einstellungen.png`.
- [ ] Ein Issue anlegen — das Beitrags-Board zeigt den Schalter **Neue Beiträge müssen von einem
      Administrator bestätigt werden, bevor sie sichtbar sind.**, aber `PostBoardContainerContent`
      liest `isAdminConfirm` nie.
- [ ] Ein Issue anlegen — ein Link aus einem QR-Code verliert seinen Teil `?tab=`, `?subtab=` und
      `#…`, wenn die Person abgemeldet ist. Der Grund: `withAuthorization` behält in `from` nur den
      Pfad.
- [ ] „Auf einem Board schreiben": den Satz zu Kapitel 03 durch Links auf die Board-Seiten in
      `03-bausteine/` ersetzen, sobald es sie gibt.

**Zu prüfen:**

- [ ] „Festlegen, wer ein Board sieht und darauf schreibt": Schule 1 und Schule 2 in den
      Einstellungen sind dieselben wie in der Liste der Teilnehmenden. Beide lesen
      `protopractice.schools` nach Position; nicht in der App ausprobiert.
