# Gruppenkonten

> **Für:** Einzelmitglieder · Teilnehmer:innen · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-11-06

Teilnehmer:innen für Projekte haben auf der SMASCH-Plattform nicht immer eigenes Konto. Sie können sich auch ein
[Gruppenkonto](../glossar.md#gruppenkonto) teilen: einen Namen und ein Passwort für eine ganze Arbeitsgruppe.
Diese Seite erklärt, was ein Gruppenkonto kann und was nicht.

## Für Nutzer:innen

### Was ein Gruppenkonto ist

> Ein Gruppenkonto gehört zu einem Partner der beiden Tandempartner.
> Alle Teilnehmer:innen der Gruppe melden sich mit demselben Namen und demselben Passwort an.

- In der Oberfläche heißt es **Gruppenaccount**.
- Es hat kein Profil.
- Es sieht nur das Projekt, an dem der Gruppenaccount beteiligt ist und die Profilseite des eigenen Partners.
- Was die Gruppe auf ein interaktives Board schreibt, steht unter dem Namen des Gruppenkontos. Man sieht nicht, wer Teilnehmer:innen der Gruppe sind oder welche Person aus der Gruppe geschrieben hat.

### Wer Gruppenkonten anlegt und ändert

_Für: Einzelmitglieder_

> Gruppenkonten legen [Projekt-Inhaber:innen](../glossar.md#projekt-inhaberin) an, beim Start des Projekts oder später.
> Nur sie können ein Gruppenkonto umbenennen, ihm ein neues Passwort geben oder es löschen.

- Beim Start: [Schritt 3: Gruppenkonten einrichten](../02-erstes-projekt/projekt-starten.md#schritt-3-gruppenkonten-einrichten)
- Später: [Gruppenkonten ändern](../02-erstes-projekt/teilnehmende-verwalten.md#gruppenkonten-ändern)
- Weitergeben: [Die Gruppenkonten weitergeben](../02-erstes-projekt/projekt-starten.md#die-gruppenkonten-weitergeben)

Inhaber:innen beider Tandempartner dürfen die Gruppenkonten beider Partner ändern.

### Das Passwort

> Das Passwort eines Gruppenkontos ändern nur Projekt-Inhaber:innen.
> Die Teilnehmer:innen können es nicht selbst ändern oder zurücksetzen.

So kann niemand aus der Gruppe die anderen aussperren. Hat die Gruppe ihr Passwort vergessen, vergibt eine Inhaber:in der Projektes dem Gruppenkonto ein neues. Wie das geht, steht unter
[Wenn Teilnehmer:innen ihr Passwort vergessen](../02-erstes-projekt/teilnehmende-verwalten.md#wenn-teilnehmerinnen-ihr-passwort-vergessen).

### Ein Gruppenkonto löschen

_Für: Einzelmitglieder_

> Verlässt eine Gruppe das Projekt, löschst du ihr Gruppenkonto. Danach kann sich niemand mehr
> damit anmelden.

- **Löschen ist endgültig.** Du kannst ein gelöschtes Gruppenkonto nicht wiederherstellen.
- **Die Einträge der Gruppe bleiben** auf den Boards stehen.
- **Das erste Gruppenkonto eines Partners** kannst du nicht löschen, da Arbeitsgruppen als fester Bestandteil von Projekten fungieren. Gib ihm stattdessen ein neues Passwort.
- **Löschst du das Projekt**, löscht die Plattform auch seine Gruppenkonten. Siehe
  [Ein Projekt löschen](../02-erstes-projekt/projekt-abschliessen.md#ein-projekt-löschen).

### Was Gruppenkonten nicht dürfen

> Mit einem Gruppenkonto arbeiten Personen gemeinschaftlich in den Projekten. Verwalten und Inhalte bestätigen dürfen nur Projekt-Inhaber:innen bzw -Leitung.

Ein Gruppenkonto kann nicht:

- ein Projekt anlegen, ändern oder abschließen,
- Einträge bestätigen oder die Einstellungen eines Boards ändern,
- Termine anlegen
- Profile sehen oder Einzelmitglieder kontaktieren,
- das eigene Passwort ändern.

Die ganze Übersicht für alle Rollen steht unter
[Rollen und Berechtigungen](rollen-und-berechtigungen.md).

## Für Entwickler:innen

> Ein Gruppenkonto ist ein normales Konto im Nutzer- & Berechtigungen-Plugin mit dem
> [Kontotyp](../glossar.md#kontotyp) `pupils_group`. Es hat keine eigene Relation zu seinem
> Projekt: Es steht in dessen `base.members`. Jede Regel, die Gruppenkonten anders behandelt,
> prüft im CMS `isPupilGroup` und in der Web-App `isPupilAccount`.

- **Die Zuständigkeit ist das Projekt, nicht der Partner.** Inhaber:innen beider Partner
  verwalten die Gruppenkonten beider Partner. Die Grenze ist `base.schools` des Projekts (siehe
  `can-manage-group-account`).
- **Das Passwort** setzt `PUT /group-account/:id`. `POST /auth/change-password` lehnt
  Gruppenkonten ab (`global::can-change-password`).
- **Was Gruppenkonten auf Boards dürfen** (eigene Einträge löschen, Freigabe) und wo der Code dazu
  liegt, steht unter
  [Rollen und Berechtigungen](rollen-und-berechtigungen.md#für-entwicklerinnen).

### Wo liegt der Code?

| Was                                          | Datei                                                                               | Symbol                   |
| -------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------ |
| Gruppenkonten anlegen, ändern, löschen (CMS) | `code/cms/src/api/pupil-group/controllers/pupil-group.js`                           | –                        |
| Wer Gruppenkonten verwaltet (CMS)            | `code/cms/src/api/pupil-group/policies/can-manage-group-account.js`                 | –                        |
| Passwortänderung sperren (CMS)               | `code/cms/src/policies/can-change-password.js`                                      | –                        |
| Kontotyp prüfen (CMS)                        | `code/cms/src/features/policies/user-visibility.js`                                 | `isPupilGroup`           |
| Gruppenkonten bearbeiten (Web)               | `code/web/src/screens/protopractice-details/member-list/EditGroupAccountsModal.tsx` | `EditGroupAccountsModal` |

## Siehe auch

- [Rollen und Berechtigungen](rollen-und-berechtigungen.md) — wer was sehen und ändern darf.
- [Teilnehmende und Gruppenkonten](../02-erstes-projekt/teilnehmende-verwalten.md) — die
  Schritte zum Ändern von Gruppenkonten.
