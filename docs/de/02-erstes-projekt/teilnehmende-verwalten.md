# Teilnehmende und Gruppenkonten

> **Für:** Einzelmitglieder · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-11-05

Während ein Projekt läuft, kannst du weitere Mitglieder einladen. Du kannst ändern, wer
Projekt-Inhaber:in ist. Und du kannst die Zugänge der Teilnehmer:innen verwalten. Das alles
machst du in der Liste der Teilnehmenden auf dem ersten Tab des Projekts.

## Für Nutzer:innen

### Sehen, wer teilnimmt

_Für: Einzelmitglieder_

Öffne den ersten Tab des Projekts. Neben dem Inhalt siehst du für jeden Partner eine Karte. Jede
Karte zeigt:

- den Namen des Partners,
- unter **Einzelmitglieder** die Personen mit eigenem Konto. [Projekt-Inhaber:innen](../glossar.md#projekt-inhaberin)
  stehen oben und sind mit **Administrator** markiert,
- unter **Gruppenaccount** die [Gruppenkonten](../glossar.md#gruppenkonto) dieses Partners.

<!-- Screenshot: die 2 Karten der Partner neben dem ersten Tab, teilnehmende-karten.png -->

### Einzelmitglieder hinzufügen

_Für: Einzelmitglieder_

> Projekt-Inhaber:innen können jederzeit Mitglieder von beiden Partnern hinzufügen.

**So geht's:**

1. Klicke auf der Karte des Partners auf **Einzelmitglieder hinzufügen**.
2. Wähle in der Liste ein oder mehrere Einzelmitglieder aus.
3. Klicke auf **Ok**.

Die Liste zeigt nur Einzelmitglieder, die zu diesem Partner gehören und noch nicht teilnehmen. In der
Web-App kannst du kein Einzelmitglied aus einem Projekt entfernen.

### Ändern, wer Projekt-Inhaber:in ist

_Für: Einzelmitglieder_

> Projekt-Inhaber:innen können andere Einzelmitglieder zu Projekt-Inhaber:innen machen. Sie
> können ihnen diese Rolle auch wieder nehmen.

**So geht's:**

1. Such auf der Karte des Partners das Einzelmitglied.
2. Wähle in der Liste neben dem Namen **Administrator** oder **Editor**.

Jeder Partner behält mindestens 1 Projekt-Inhaber:in. Ist eine Person die letzte Inhaber:in
ihres Partners, kannst du ihre Einstellung nicht ändern.

### Gruppenkonten ändern

_Für: Einzelmitglieder_

> Projekt-Inhaber:innen können Gruppenkonten umbenennen, ein neues Passwort setzen, neue Konten
> anlegen und Konten löschen. Nur sie sehen dafür den Button **Gruppenaccounts bearbeiten**.

**So geht's:**

1. Klicke auf der Karte des Partners auf **Gruppenaccounts bearbeiten**.
2. Ein Fenster geht auf. Oben steht **Gruppenaccounts**.
3. Ändere, was du brauchst:
    - Ein Konto umbenennen: Ändere das Feld **Gruppenname**.
    - Ein neues Passwort setzen: Gib es unter **Passwort** ein. Es braucht mindestens 9 Zeichen.
      Lässt du das Feld leer, bleibt das alte Passwort.
    - Ein Konto hinzufügen: Klicke auf **Gruppenaccount hinzufügen**.
    - Ein Konto löschen: Klicke auf das **X** daneben. Screenreader lesen es als **Gruppenkonto
      entfernen** vor. Das erste Konto eines Partners kannst du nicht löschen.
4. Klicke auf **Speichern**.

Gib den neuen Namen oder das neue Passwort an die Teilnehmer:innen weiter. Wie das geht, steht unter
[Die Gruppenkonten weitergeben](projekt-starten.md#die-gruppenkonten-weitergeben).

### Wenn Teilnehmer:innen ihr Passwort vergessen

_Für: Einzelmitglieder_

Teilnehmer:innen können ihr Passwort nicht selbst zurücksetzen. Auf der Anmeldeseite lesen sie
**Falls du dein Passwort vergessen hast, frage deinen SMASCH-Vertreter (Einzelmitglied).** Setz für sie
ein neues Passwort, wie unter [Gruppenkonten ändern](#gruppenkonten-ändern) beschrieben.

## Für Entwickler:innen

> `MemberList` rendert auf dem ersten Tab und hält eine eigene Kopie der Einzelmitglieder
> (`usePPMembers`). Einzelmitglieder und Rollen ändern sich über `PUT /api/protopractics/:id`. Das CMS
> schützt die Route mit `is-pp-owner` und `can-update`. Gruppenkonten haben eigene Routen unter
> `/api/group-account`, geschützt durch `can-create-group-accounts` und `can-manage-group-account`.

### Wo liegt der Code?

| Was                            | Datei                                                                               | Symbol                                                                                    |
| ------------------------------ | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Liste der Teilnehmenden        | `code/web/src/screens/protopractice-details/member-list/MemberList.tsx`             | `MemberList`                                                                              |
| Einzelmitglieder hinzufügen    | `code/web/src/screens/protopractice-details/member-list/AddMembersModal.tsx`        | `AddMembersModal`                                                                         |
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

- [ ] „Sehen, wer teilnimmt": den Screenshot `teilnehmende-karten.png` machen (Platzhalter im Text). (→ Birte/Milan)
