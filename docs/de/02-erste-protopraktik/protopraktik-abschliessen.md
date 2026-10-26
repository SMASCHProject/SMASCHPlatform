# Eine Protopraktik abschließen und löschen

> **Für:** Lehrkräfte · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Ist das Projekt vorbei, schließt du die Protopraktik ab. Alle können sie dann noch lesen. Aber
niemand kann mehr etwas hinzufügen. Brauchst du sie noch einmal, kannst du sie wieder öffnen. Wenn
du die Protopraktik löschst, ist sie für immer weg.

## Für Nutzer:innen

### Die Optionen öffnen

_Für: Lehrkräfte_

Nur [Protopraktik-Inhaber:innen](../glossar.md#protopraktik-inhaberin) sehen die Optionen. Sie
liegen hinter dem Button mit den 3 Punkten oben rechts in der Protopraktik. Screenreader lesen ihn
als **Optionen für diese Protopractice** vor. Das Menü hat 3 Einträge: **Protopraxis bearbeiten**,
**Protopraxis abschließen** und **Protopraxis löschen**. Ist die Protopraktik abgeschlossen, steht
statt **Protopraxis abschließen** der Eintrag **Protopraxis weiter bearbeiten** im Menü.

<!-- Screenshot: das offene Menü mit den Optionen einer Protopraktik, protopraktik-optionen.png -->

### Den Titel ändern

_Für: Lehrkräfte_

> Du kannst den Titel einer laufenden Protopraktik ändern. Alles andere bleibt, wie es ist. Eine
> abgeschlossene Protopraktik musst du dafür zuerst wieder öffnen.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis bearbeiten**.
2. Gib unter **Protopraxis Titel** den neuen Titel ein.
3. Klicke auf **Speichern**.

### Eine Protopraktik abschließen

_Für: Lehrkräfte_

> Eine abgeschlossene Protopraktik können alle nur noch lesen. Auf der Seite **Meine
> Protopraktiken** wandert sie von **Aktuelle Protopraktiken** zu **Abgeschlossene
> Protopraktiken**.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis abschließen**.
2. Ein Fenster geht auf. Darin steht **Wenn die Protopraxis abgeschlossen wird, kann sie nicht
   weiter bearbeitet werden.**
3. Klicke auf **Protopraxis abschließen**.

Danach kann niemand mehr Beiträge, Post-its, Antworten oder Termine schreiben. Du kannst auch keine
Teilnehmenden mehr hinzufügen. Gruppenkonten kommen über **Meine Protopraktiken** nicht mehr zur
Protopraktik.

### Eine Protopraktik wieder öffnen

_Für: Lehrkräfte_

> Du kannst eine abgeschlossene Protopraktik wieder zu einer laufenden machen.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis weiter bearbeiten**.
2. Klicke auf **Status ändern**.

Die Protopraktik steht wieder unter **Aktuelle Protopraktiken**. Alle können wieder schreiben.

### Eine Protopraktik löschen

_Für: Lehrkräfte_

> Löschst du die Protopraktik, entfernt SMASCH sie und die Gruppenkonten beider Schulen. Danach
> kann niemand sie mehr öffnen.

> **Achtung:** Das kannst du nicht rückgängig machen.

**So geht's:**

1. Öffne die Optionen und klicke auf **Protopraxis löschen**.
2. Lies den Text im Fenster.
3. Klicke auf **Protopraxis löschen**.

SMASCH bringt dich zurück zu **Meine Protopraktiken**.

Nimmt ein Gruppenkonto auch an einer anderen Protopraktik teil, löscht SMASCH es nicht. Die Konten
der Lehrkräfte löscht SMASCH nie.

## Für Entwickler:innen

> Alle 4 Aktionen sind `PUT`- oder `DELETE`-Requests auf `/api/protopractics/:id`, geschützt durch
> `is-pp-owner`. Abschließen setzt `isFinished`. Die Web-App zeigt die Protopraktik dann im
> schreibgeschützten `ProtopracticePOV.Preview`, und das CMS lehnt Schreibzugriffe auf ihre
> Bausteine ab. Löschen entfernt zuerst die Gruppenkonten der Protopraktik
> (`deleteGroupAccounts`) und danach den Eintrag selbst.

### Wo liegt der Code?

| Was                                      | Datei                                                                          | Symbol                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------- |
| Optionsmenü und Dialoge                  | `code/web/src/screens/protopractice-details/edit-pp/ProtopracticeEditMenu.tsx` | `ProtopracticeEditMenu`                |
| POV für abgeschlossene Protopraktiken    | `code/web/src/utils/protopractices.ts`                                         | `getProtopracticePOV`, `userIsPPAdmin` |
| Controller zum Löschen (CMS)             | `code/cms/src/api/protopractic/controllers/protopractic.js`                    | `delete`                               |
| Gruppenkonten aufräumen (CMS)            | `code/cms/src/api/protopractic/services/deleteGroupAccounts.js`                | `deleteGroupAccounts`                  |
| Schreibsperre nach dem Abschließen (CMS) | `code/cms/src/features/policies/block-content-access.js`                       | `authorizeBlockWrite`                  |

### Fallen

- **„Abgeschlossen" gilt nur für Bausteine** — Was passiert: Bei einer abgeschlossenen
  Protopraktik nimmt die API weiter einen neuen Titel, neue Mitglieder, Änderungen an Gruppenkonten
  und das Löschen an. Warum: Nur `authorizeBlockWrite` prüft `isFinished`, `is-pp-owner` und
  `can-update` prüfen es nicht. Was tun: Muss eine neue Funktion „abgeschlossen" beachten, auch in
  ihrer Policy `isFinished` prüfen.

## TODO

**Vor dem Release:**

- [ ] „Die Optionen öffnen": den Screenshot `protopraktik-optionen.png` machen (Platzhalter im
      Text).
- [ ] Ein Issue anlegen — `ProtopracticeEditMenu` ignoriert das Ergebnis von `finishProtopractice`,
      `continueProtopractice` und `deleteProtopractice`. Bei einem Fehler schließt der Dialog
      trotzdem, und die Seite lädt neu oder navigiert weiter, als hätte alles geklappt.
- [ ] Den Tippfehler „protopractic" in `pp.pp_continue_title` und `pp.pp_delete_info` in `en.ts`
      korrigieren. Danach die englische Übersetzung dieser Seite anpassen.

**Zu prüfen:**

- [ ] „Eine Protopraktik abschließen": Gruppenkonten kommen über **Meine Protopraktiken** nicht
      mehr dorthin. Gelesen in `ProtopracticesOverviewScreen` (leitet nur zu einer aktuellen
      Protopraktik weiter); nicht mit dem Login eines Gruppenkontos ausprobiert.
- [ ] „Eine Protopraktik löschen": Ein Gruppenkonto, das auch zu einer anderen Protopraktik gehört,
      bleibt erhalten. Gelesen in `deleteGroupAccounts`; zum Ausprobieren braucht es ein
      Gruppenkonto in 2 Protopraktiken.
