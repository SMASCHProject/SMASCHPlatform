# Gruppenkonten

> **Für:** Lehrkräfte · Schülergruppen · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Schüler:innen haben auf der SMASCH-Plattform kein eigenes Konto. Sie teilen sich ein
[Gruppenkonto](../glossar.md#gruppenkonto): einen Namen und ein Passwort für eine ganze Klasse oder
Gruppe. Diese Seite erklärt, was ein Gruppenkonto kann und was nicht. Und was passiert, wenn viele
Schüler:innen es gleichzeitig nutzen.

## Für Nutzer:innen

### Was ein Gruppenkonto ist

> Ein Gruppenkonto gehört zu genau einer Protopraktik und zu einer Schule. Alle Schüler:innen der
> Gruppe melden sich mit demselben Namen und demselben Passwort an.

- In der Oberfläche heißt es **Gruppenaccount**.
- Es hat kein Profil.
- Es sieht nur seine eigene Protopraktik und die Seite seiner Schule.
- Was die Gruppe auf ein Board schreibt, steht unter dem Namen des Gruppenkontos. Man sieht nicht,
  welche Person aus der Gruppe es geschrieben hat.

### Wer Gruppenkonten anlegt und ändert

_Für: Lehrkräfte_

> Gruppenkonten legen [Protopraktik-Inhaber:innen](../glossar.md#protopraktik-inhaberin) an — beim
> Start der Protopraktik oder später. Nur sie können ein Gruppenkonto umbenennen, ihm ein neues
> Passwort geben oder es löschen.

- Beim Start: [Schritt 3: Gruppenkonten einrichten](../02-erste-protopraktik/protopraktik-starten.md#schritt-3-gruppenkonten-einrichten)
- Später: [Gruppenkonten ändern](../02-erste-protopraktik/teilnehmende-verwalten.md#gruppenkonten-ändern)
- Weitergeben: [Die Gruppenkonten weitergeben](../02-erste-protopraktik/protopraktik-starten.md#die-gruppenkonten-weitergeben)

Inhaber:innen beider Schulen dürfen die Gruppenkonten beider Schulen ändern.

### Das Passwort

> Das Passwort eines Gruppenkontos ändern nur Protopraktik-Inhaber:innen. Die Schüler:innen können
> es nicht selbst ändern oder zurücksetzen.

So kann niemand aus der Gruppe die anderen aussperren. Hat die Gruppe ihr Passwort vergessen, gibt
eine Inhaber:in dem Gruppenkonto ein neues. Wie das geht, steht unter
[Wenn Schüler:innen ihr Passwort vergessen](../02-erste-protopraktik/teilnehmende-verwalten.md#wenn-schülerinnen-ihr-passwort-vergessen).

### Ein Gruppenkonto löschen

_Für: Lehrkräfte_

> Verlässt eine Gruppe die Protopraktik, löschst du ihr Gruppenkonto. Danach kann sich niemand mehr
> damit anmelden.

- **Löschen ist endgültig.** Du kannst ein gelöschtes Gruppenkonto nicht wiederherstellen.
- **Die Einträge der Gruppe bleiben** auf den Boards stehen.
- **Das erste Gruppenkonto einer Schule** kannst du nicht löschen. Gib ihm stattdessen ein neues
  Passwort.
- **Löschst du die Protopraktik**, löscht die Plattform auch ihre Gruppenkonten. Siehe
  [Eine Protopraktik löschen](../02-erste-protopraktik/protopraktik-abschliessen.md#eine-protopraktik-löschen).

### Mit vielen Geräten gleichzeitig arbeiten

_Für: Schülergruppen_

> Ihr könnt euch mit einem Gruppenkonto auf vielen Geräten gleichzeitig anmelden, z. B. auf jedem
> Tablet der Klasse.

- **Neue Einträge der anderen** seht ihr spätestens, wenn ihr die Seite neu ladet.
- **Ladet die Seite nach dem Speichern neu** und prüft, ob euer Eintrag noch da ist. Fehlt er,
  schreibt ihn noch einmal.
- **Eure Beiträge muss eine Lehrkraft bestätigen.** Bis dahin seht ihr an ihrer Stelle
  **Verborgen**. Bei Post-its ist das nur so, wenn die Lehrkraft die Bestätigung eingeschaltet
  hat.
- **Löschen könnt ihr nur eure eigenen Beiträge und Post-its,** und erst, wenn sie bestätigt
  sind. Weil alle das Konto teilen, sind das alle Einträge eurer Gruppe — auch die von anderen aus
  der Gruppe.

### Was Gruppenkonten nicht dürfen

> Ein Gruppenkonto schreibt auf Boards. Verwalten und bestätigen dürfen nur Lehrkräfte.

Ein Gruppenkonto kann nicht:

- eine Protopraktik anlegen, ändern oder abschließen,
- Einträge bestätigen oder die Einstellungen eines Boards ändern,
- Termine anlegen und 360°-Videos hochladen,
- Tabs nur für Lehrkräfte sehen,
- Profile sehen oder Lehrkräfte kontaktieren,
- sein Passwort ändern.

Die ganze Übersicht für alle Rollen steht unter
[Rollen und Berechtigungen](rollen-und-berechtigungen.md).

## Für Entwickler:innen

> Ein Gruppenkonto ist ein normales Konto im Nutzer- & Berechtigungen-Plugin mit dem
> [Kontotyp](../glossar.md#kontotyp) `pupils_group`. Es hat keine eigene Relation zu seiner
> Protopraktik: Es steht in deren `base.members`. Jede Regel, die Gruppenkonten anders behandelt,
> prüft im CMS `isPupilGroup` und in der Web-App `isPupilAccount`.

- **Die Zuständigkeit ist die Protopraktik, nicht die Schule.** Inhaber:innen beider Schulen
  verwalten die Gruppenkonten beider Schulen. Die Grenze ist `base.schools` der Protopraktik (siehe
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
- [Teilnehmende und Gruppenkonten](../02-erste-protopraktik/teilnehmende-verwalten.md) — die
  Schritte zum Ändern von Gruppenkonten.

## TODO

**Zu prüfen:**

- [ ] „Ein Gruppenkonto löschen": Die Einträge der Gruppe bleiben stehen. Gelesen im Schema
      (`author` ist eine Relation, kein Pflichtfeld); nicht mit einem echten Konto ausprobiert.
      (→ Birte/Milan)
- [ ] „Mit vielen Geräten gleichzeitig arbeiten": mit 2 Geräten im selben Gruppenkonto anmelden und
      auf dasselbe Board schreiben. (→ Birte/Milan)
- [ ] „Mit vielen Geräten gleichzeitig arbeiten", Bestätigung: als Gruppenkonto einen Beitrag
      schreiben, wenn die Bestätigung aus ist. Er muss als **Verborgen** erscheinen und darf keinen
      Button zum Löschen haben. Gelesen in `PostBoardPost.tsx`. (→ Birte/Milan)
- [ ] „Das Passwort": als Gruppenkonto `POST /auth/change-password` aufrufen, die Antwort muss 403
      sein. (→ Birte/Milan)
