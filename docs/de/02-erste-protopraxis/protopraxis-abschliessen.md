# Eine Protopraxis abschließen und löschen

> **Für:** Lehrkräfte · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-29

Ist das Projekt vorbei, schließt du die Protopraxis ab. Alle können sie dann noch lesen, aber
niemand kann mehr bearbeiten. Brauchst du sie noch einmal, kannst du sie wieder öffnen. Wenn
du die Protopraxis löschst, ist sie für immer weg.

## Für Nutzer:innen

### Die Optionen öffnen

_Für: Lehrkräfte_

Nur [Protopraxis-Inhaber:innen](../glossar.md#protopraxis-inhaberin) sehen die Optionen. Sie liegen hinter dem Button mit den 3 Punkten oben rechts in der Protopraxis. Das Menü hat 3 Einträge: **Protopraxis bearbeiten**,
**Protopraxis abschließen** und **Protopraxis löschen**. Ist die Protopraxis abgeschlossen, steht
statt **Protopraxis abschließen** der Eintrag **Protopraxis weiter bearbeiten** im Menü.

<!-- Screenshot: das offene Menü mit den Optionen einer Protopraxis, protopraxis-optionen.png -->

### Den Titel ändern

_Für: Lehrkräfte_

> Du kannst den Titel einer laufenden Protopraxis ändern. Alles andere bleibt, wie es ist. Eine
> abgeschlossene Protopraxis musst du dafür zuerst wieder öffnen.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis bearbeiten**.
2. Gib unter **Protopraxis Titel** den neuen Titel ein.
3. Klicke auf **Speichern**.

### Eine Protopraxis abschließen

_Für: Lehrkräfte_

> Eine abgeschlossene Protopraxis können alle nur noch lesen. Auf der Seite **Meine
> Protopraktiken** wandert sie von **Aktuelle Protopraktiken** zu **Abgeschlossene
> Protopraktiken**.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis abschließen**.
2. Ein Fenster geht auf. Darin steht **Wenn die Protopraxis abgeschlossen wird, kann sie nicht
   weiter bearbeitet werden.**
3. Klicke auf **Protopraxis abschließen**.

Danach kann niemand mehr Beiträge, Post-its, Antworten oder Termine schreiben. Du kannst auch keine
Teilnehmenden mehr hinzufügen. Gruppenkonten kommen über **Meine Protopraktiken** nicht mehr zur
Protopraxis.

### Eine Protopraxis wieder öffnen

_Für: Lehrkräfte_

> Du kannst eine abgeschlossene Protopraxis wieder aktivieren.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis weiter bearbeiten**.
2. Klicke auf **Status ändern**.

Die Protopraxis steht wieder unter **Aktuelle Protopraktiken**. Alle können wieder schreiben.

### Eine Protopraxis löschen

_Für: Lehrkräfte_

> Löschst du die Protopraxis, entfernt die SMASCH-Plattform sie und die Gruppenkonten beider Schulen. Danach
> kann niemand sie mehr öffnen.

> **Achtung:** Das kannst du nicht rückgängig machen.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis löschen**.
2. Lies den Text im Fenster.
3. Klicke auf **Protopraxis löschen**.

Nimmt ein Gruppenkonto auch an einer anderen Protopraxis teil, wird es nicht gelöscht. Die Konten der Lehrkräfte löscht die SMASCH-Plattform nie.

## Für Entwickler:innen

> Alle 4 Aktionen sind `PUT`- oder `DELETE`-Requests auf `/api/protopractics/:id`, geschützt durch
> `is-pp-owner`. Abschließen setzt `isFinished`. Die Web-App zeigt die Protopraxis dann im
> schreibgeschützten `ProtopracticePOV.Preview`, und das CMS lehnt Schreibzugriffe auf ihre
> Bausteine ab. Löschen entfernt zuerst die Gruppenkonten der Protopraxis
> (`deleteGroupAccounts`) und danach den Eintrag selbst.

### Wo liegt der Code?

| Was                                      | Datei                                                                          | Symbol                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------- |
| Optionsmenü und Dialoge                  | `code/web/src/screens/protopractice-details/edit-pp/ProtopracticeEditMenu.tsx` | `ProtopracticeEditMenu`                |
| POV für abgeschlossene Protopraktiken    | `code/web/src/utils/protopractices.ts`                                         | `getProtopracticePOV`, `userIsPPAdmin` |
| Controller zum Löschen (CMS)             | `code/cms/src/api/protopractic/controllers/protopractic.js`                    | `delete`                               |
| Gruppenkonten aufräumen (CMS)            | `code/cms/src/api/protopractic/services/deleteGroupAccounts.js`                | `deleteGroupAccounts`                  |
| Schreibsperre nach dem Abschließen (CMS) | `code/cms/src/features/policies/block-content-access.js`                       | `authorizeBlockWrite`                  |

## TODO

**Vor dem Release:**

- [ ] „Die Optionen öffnen": den Screenshot `protopraxis-optionen.png` machen (Platzhalter im
      Text).
