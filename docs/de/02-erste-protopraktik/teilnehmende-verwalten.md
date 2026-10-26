# Teilnehmende und Gruppenkonten

> **Für:** Lehrkräfte · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Während eine Protopraktik läuft, kannst du weitere Lehrkräfte einladen. Du kannst ändern, wer
Protopraktik-Inhaber:in ist. Und du kannst die Zugänge der Schüler:innen verwalten. Das alles
machst du in der Liste der Teilnehmenden auf dem ersten Tab der Protopraktik.

## Für Nutzer:innen

### Sehen, wer teilnimmt

_Für: Lehrkräfte_

Öffne den ersten Tab der Protopraktik. Neben dem Inhalt siehst du für jede Schule eine Karte. Jede
Karte zeigt:

- den Namen der Schule,
- unter **Teilnehmende** die Lehrkräfte. [Protopraktik-Inhaber:innen](../glossar.md#protopraktik-inhaberin)
  stehen oben und sind mit **Administrator** markiert,
- unter **Gruppenaccount** die [Gruppenkonten](../glossar.md#gruppenkonto) dieser Schule.

<!-- Screenshot: die 2 Karten der Schulen neben dem ersten Tab, teilnehmende-karten.png -->

### Lehrkräfte hinzufügen

_Für: Lehrkräfte_

> Protopraktik-Inhaber:innen können jederzeit Lehrkräfte von beiden Schulen hinzufügen.

**So geht's:**

1. Klicke auf der Karte der Schule auf **Teilnehmende hinzufügen**.
2. Wähle in der Liste 1 oder mehrere Lehrkräfte aus.
3. Klicke auf **Ok**.

Die Liste zeigt nur Lehrkräfte, die zu dieser Schule gehören und noch nicht teilnehmen. In der
Web-App kannst du keine Lehrkraft aus einer Protopraktik entfernen.

### Ändern, wer Protopraktik-Inhaber:in ist

_Für: Lehrkräfte_

> Protopraktik-Inhaber:innen können andere Lehrkräfte zu Protopraktik-Inhaber:innen machen. Sie
> können ihnen diese Rolle auch wieder nehmen.

**So geht's:**

1. Such auf der Karte der Schule die Lehrkraft.
2. Wähle in der Liste neben dem Namen **Administrator** oder **Editor**.

Jede Schule behält mindestens 1 Protopraktik-Inhaber:in. Ist eine Person die letzte Inhaber:in
ihrer Schule, kannst du ihre Einstellung nicht ändern.

### Gruppenkonten ändern

_Für: Lehrkräfte_

> Du kannst Gruppenkonten umbenennen, ein neues Passwort setzen, neue Konten anlegen und Konten
> löschen. Speichern können die Änderungen nur Protopraktik-Inhaber:innen.

**So geht's:**

1. Klicke auf der Karte der Schule auf **Gruppenaccounts bearbeiten**.
2. Ein Fenster geht auf. Oben steht **Gruppenaccounts**.
3. Ändere, was du brauchst:
    - Ein Konto umbenennen: Ändere das Feld **Gruppenname**.
    - Ein neues Passwort setzen: Gib es unter **Passwort** ein. Es braucht mindestens 9 Zeichen.
      Lässt du das Feld leer, bleibt das alte Passwort.
    - Ein Konto hinzufügen: Klicke auf **Gruppenaccount hinzufügen**.
    - Ein Konto löschen: Klicke auf das **X** daneben. Screenreader lesen es als **Gruppenkonto
      entfernen** vor. Das erste Konto einer Schule kannst du nicht löschen.
4. Klicke auf **Speichern**.

Gib den neuen Namen oder das neue Passwort an die Schüler:innen weiter. Wie das geht, steht unter
[Die Gruppenkonten weitergeben](protopraktik-starten.md#die-gruppenkonten-weitergeben).

### Wenn Schüler:innen ihr Passwort vergessen

_Für: Lehrkräfte_

Schüler:innen können ihr Passwort nicht selbst zurücksetzen. Auf der Anmeldeseite lesen sie **Fall
du dein Passwort vergessen hast, frage deinen SMASCH-Vertreter (Lehrer).** Setz für sie ein neues
Passwort, wie unter [Gruppenkonten ändern](#gruppenkonten-ändern) beschrieben.

## Für Entwickler:innen

> `MemberList` rendert auf dem ersten Tab und hält eine eigene Kopie der Mitglieder
> (`usePPMembers`). Lehrkräfte und Rollen ändern sich über `PUT /api/protopractics/:id`. Das CMS
> schützt die Route mit `is-pp-owner` und `can-update`. Gruppenkonten haben eigene Routen unter
> `/api/group-account`, geschützt durch `can-create-group-accounts` und `can-manage-group-account`.

### Wo liegt der Code?

| Was                            | Datei                                                                               | Symbol                                                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Liste der Teilnehmenden        | `code/web/src/screens/protopractice-details/member-list/MemberList.tsx`             | `MemberList`                                                                              |
| Lehrkräfte hinzufügen          | `code/web/src/screens/protopractice-details/member-list/AddMembersModal.tsx`        | `AddMembersModal`                                                                         |
| Gruppenkonten                  | `code/web/src/screens/protopractice-details/member-list/EditGroupAccountsModal.tsx` | `EditGroupAccountsModal`                                                                  |
| Update-Bodys                   | `code/web/src/types/Protopractice/mapping/mapUpdateProtopracticeForm.ts`            | `mapAddParticipantsUpdateToBody`, `mapMakeAdminUpdateToBody`, `mapMakeEditorUpdateToBody` |
| Actions für Gruppenkonten      | `code/web/src/api/users/updateGroupaccounts.ts`                                     | –                                                                                         |
| Update-Policy (CMS)            | `code/cms/src/api/protopractic/policies/can-update.js`                              | –                                                                                         |
| Routen für Gruppenkonten (CMS) | `code/cms/src/api/pupil-group/routes/pupil-group.js`                                | –                                                                                         |

### Fallen

- **Unvollständiges `base` in einem Update** — Was passiert: Das CMS antwortet mit 403. Warum:
  `can-update` nimmt ein `base` nur mit allen 3 Listen an — `schools`, `owners` und `members` —,
  jeweils als vollständigen Ersatz. Außerdem muss `schools` unverändert bleiben. Was tun: Jeden
  Update-Body mit einem der Mapper in `mapUpdateProtopracticeForm.ts` bauen.

## TODO

**Vor dem Release:**

- [ ] „Sehen, wer teilnimmt": den Screenshot `teilnehmende-karten.png` machen (Platzhalter im Text).
- [ ] „Gruppenkonten ändern": ein Issue anlegen — **Gruppenaccounts bearbeiten** erscheint für jede
      Lehrkraft (`user && !isPupilAccount(user)` in `MemberList`). Durch `can-manage-group-account`
      kommen aber nur Protopraktik-Inhaber:innen. Alle anderen bekommen ein 403, das
      `EditGroupAccountsModal` nur loggt. Das Issue in diesem Thema verlinken.
- [ ] Ein Issue anlegen — die Mapper für Rollen lesen `protopractice.members` und `owners` aus den
      Props der Seite. Die Liste zeigt aber den Stand aus `usePPMembers`. Prüfen, ob eine
      Rollenänderung direkt nach dem Hinzufügen die neu hinzugefügte Person wieder verliert.

**Zu prüfen:**

- [ ] „Gruppenkonten ändern": Wer ein Konto löscht, löscht den Zugang — nicht nur seinen Platz in
      der Protopraktik. Gelesen in `updateGroupaccounts.ts` und im Controller `pupil-group` im CMS;
      nicht geprüft, ob sich jemand danach noch mit dem alten Namen anmelden kann.
