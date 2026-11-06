# Ein Projekt ändern, abschließen und löschen

> **Für:** Einzelmitglieder · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-11-05

Ist das Projekt vorbei, schließt du es ab. Die Einzelmitglieder des Projekts können es dann noch
lesen, aber niemand kann mehr bearbeiten. Teilnehmer:innen finden es danach nicht mehr. Brauchst du
es noch einmal, kannst du es wieder öffnen. Wenn du das Projekt löschst, ist es für immer weg.

## Für Nutzer:innen

### Die Optionen öffnen

_Für: Einzelmitglieder_

Nur [Projekt-Inhaber:innen](../glossar.md#projekt-inhaberin) sehen die Optionen. Sie liegen hinter dem Button mit den 3 Punkten oben rechts im Projekt. Das Menü hat 3 Einträge: **Projekt bearbeiten**,
**Projekt abschließen** und **Projekt löschen**. Ist das Projekt abgeschlossen, steht
statt **Projekt abschließen** der Eintrag **Projekt weiter bearbeiten** im Menü.

<!-- Screenshot: das offene Menü mit den Optionen eines Projekts, projekt-optionen.png -->

### Den Titel ändern

_Für: Einzelmitglieder_

> Du kannst den Titel eines laufenden Projekts ändern. Alles andere bleibt, wie es ist. Ein
> abgeschlossenes Projekt musst du dafür zuerst wieder öffnen.

**So geht's:**

1. Öffne die Optionen und klicke auf **Projekt bearbeiten**.
2. Gib unter **Projekttitel** den neuen Titel ein.
3. Klicke auf **Speichern**.

### Ein Projekt abschließen

_Für: Einzelmitglieder_

> Ein abgeschlossenes Projekt können die Einzelmitglieder nur noch lesen. Auf der Seite **Meine
> Projekte** wandert es von **Aktuelle Projekte** zu **Abgeschlossene
> Projekte**.

**So geht's:**

1. Öffne die Optionen und klicke auf **Projekt abschließen**.
2. Ein Fenster geht auf. Darin steht **Wenn das Projekt abgeschlossen wird, kann es nicht
   weiter bearbeitet werden.**
3. Klicke auf **Projekt abschließen**.

Danach kann niemand mehr Beiträge, Post-its, Antworten oder Termine schreiben. Du kannst auch keine
Mitglieder mehr hinzufügen. Gruppenkonten kommen über **Meine Projekte** nicht mehr zum Projekt.

### Ein Projekt wieder öffnen

_Für: Einzelmitglieder_

> Du kannst ein abgeschlossenes Projekt wieder aktivieren.

**So geht's:**

1. Öffne die Optionen und klicke auf **Projekt weiter bearbeiten**.
2. Klicke auf **Status ändern**.

Das Projekt steht wieder unter **Aktuelle Projekte**. Alle können wieder schreiben.

### Ein Projekt löschen

_Für: Einzelmitglieder_

> Löschst du das Projekt, entfernt die SMASCH-Plattform das Projekt und seine Gruppenkonten. Danach
> kann niemand es mehr öffnen.

> **Achtung:** Das kannst du nicht rückgängig machen.

**So geht's:**

1. Öffne die Optionen und klicke auf **Projekt löschen**.
2. Lies den Text im Fenster.
3. Klicke auf **Projekt löschen**.

Nimmt ein Gruppenkonto auch an einem anderen Projekt teil, löscht die SMASCH-Plattform es nicht. Die
Konten der Einzelmitglieder löscht sie nie.

## Für Entwickler:innen

> Alle 4 Aktionen sind `PUT`- oder `DELETE`-Requests auf `/api/protopractics/:id`, geschützt durch
> `is-pp-owner`. Abschließen setzt `isFinished`. Die Web-App zeigt das Projekt dann im
> schreibgeschützten `ProtopracticePOV.Preview`, und das CMS lehnt Schreibzugriffe auf ihre
> Bausteine ab. Löschen entfernt zuerst die Gruppenkonten des Projekts
> (`deleteGroupAccounts`) und danach den Eintrag selbst.

### Wo liegt der Code?

| Was                                      | Datei                                                                          | Symbol                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------- |
| Optionsmenü und Dialoge                  | `code/web/src/screens/protopractice-details/edit-pp/ProtopracticeEditMenu.tsx` | `ProtopracticeEditMenu`                |
| POV für abgeschlossene Projekte          | `code/web/src/utils/protopractices.ts`                                         | `getProtopracticePOV`, `userIsPPAdmin` |
| Controller zum Löschen (CMS)             | `code/cms/src/api/protopractic/controllers/protopractic.js`                    | `delete`                               |
| Gruppenkonten aufräumen (CMS)            | `code/cms/src/api/protopractic/services/deleteGroupAccounts.js`                | `deleteGroupAccounts`                  |
| Schreibsperre nach dem Abschließen (CMS) | `code/cms/src/features/policies/block-content-access.js`                       | `authorizeBlockWrite`                  |

## TODO

**Vor dem Release:**

- [ ] „Die Optionen öffnen": den Screenshot `projekt-optionen.png` machen (Platzhalter im
      Text). (→ Aliena)
