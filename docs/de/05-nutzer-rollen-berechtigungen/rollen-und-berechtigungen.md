# Rollen und Berechtigungen

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-12-03

Wer darf auf der SMASCH-Plattform was sehen und ändern? Das hängt von 3 Dingen ab: von der Art des
Kontos, von deinen Rechten an deinem Partner und davon, ob du an einem Projekt teilnimmst. Diese
Seite zeigt für jeden Bereich der Plattform, wer etwas sehen, erstellen, bearbeiten oder löschen
darf. Und wer die Einstellungen ändern darf.

## Für Nutzer:innen

### Welche Rolle habe ich?

> Deine Rolle ist kein einzelner Schalter. Sie ergibt sich daraus, wie du angemeldet bist und wo du
> mitmachst. In einem Projekt kannst du eine andere Rolle haben als auf deiner Partnerseite.

| Rolle                                                 | Wer ist das?                                                                                                                            |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [Projekt-Inhaber:in](../glossar.md#projekt-inhaberin) | Ein Einzelmitglied, das ein Projekt verwaltet. In der Oberfläche steht bei ihm **Administrator**.                                       |
| Einzelmitglied                                        | Ein Einzelaccount, das an einem Projekt teilnimmt, aber es nicht verwaltet.                                                             |
| [Gruppenkonto](../glossar.md#gruppenkonto)            | Ein Zugang, den sich eine Gruppe von Teilnehmer:innen teilt. Auch: **Gruppenaccount**.                                                  |
| Plattform-Admin-Konto                                 | Ein Konto, das alle Projekte und Partner sehen kann. Es darf allerdings nur auf Boards/in Projekten arbeiten, in dem es auch teilnimmt. |
| Nicht angemeldet                                      | Eine Person ohne Anmeldung, z. B. wer einen Link geschickt bekommen hat.                                                                |

**Im Beispiel** „Unser Gartenprojekt" aus den [Beispieldaten](../01-schnellstart/README.md#schritt-5-sich-umsehen):
Mira hat das Projekt angelegt und Hanne als Erste vom Tandempartner gewählt, darum sind beide
Projekt-Inhaberinnen. Tobias und Jonas sind Einzelmitglieder, **Beetbande** und **Sonnenkinder**
sind Gruppenkonten.

Auf deiner Partnerseite zählt dazu dein [Partnerrecht](../glossar.md#partnerrecht): **kann lesen**,
**kann editieren** oder **Admin**. Wie man ein Admin-Konto bekommt, steht unter
[Ein Admin-Konto für die Web-App bekommen](strapi-konten.md#ein-admin-konto-für-die-web-app-bekommen).

### Projekt

> Projekte anlegen, umbenennen, löschen.
> **Projekteinstellungen**: Mitglieder hinzufügen, Inhaber:innen festlegen, Gruppenkonten verwalten
> oder das Projekt abschließen oder wieder öffnen.

| Rolle              | Sehen          | Erstellen | Bearbeiten (Titel) | Löschen | Projekteinstellungen |
| ------------------ | -------------- | --------- | ------------------ | ------- | -------------------- |
| Projekt-Inhaber:in | ja             | ja        | ja                 | ja      | ja                   |
| Einzelaccount      | ja             | ja        | nein               | nein    | nein                 |
| Gruppenaccount     | nur das eigene | nein      | nein               | nein    | nein                 |
| Plattform-Admin    | ja, alle       | ja        | nein               | nein    | nein                 |
| Nicht angemeldet   | nein           | nein      | nein               | nein    | nein                 |

„Erstellen" heißt: ein **neues** Projekt anlegen. Wer es anlegt, wird seine Inhaber:in.
Wie das geht, steht unter [Ein Projekt starten](../02-erstes-projekt/projekt-starten.md).

### Tabs und Boards

> Hier geht es um die Inhalte eines Projekts. Die Tabs und Bausteine kommen aus der [Projektvorlage](../glossar.md#projektvorlage).
> Was Einzel- und Gruppenaccounts erstellen, sind [Board-Einträge](../glossar.md#board-eintrag):
> Beiträge/Posts, Post-its, Antworten, Kommentare und Termine.
> **Adminfunktionen** heißt hier: die Sichtbarkeitseinstellungen eines Boards, Einträge feischalten, Termine einstellen.

| Rolle              | Sehen | Erstellen                                      | Bearbeiten  | Löschen                          | Adminfunktionen |
| ------------------ | ----- | ---------------------------------------------- | ----------- | -------------------------------- | --------------- |
| Projekt-Inhaber:in | ja    | ja                                             | nur Termine | alle Beiträge, Post-its, Termine | ja              |
| Einzelaccount      | ja    | ja                                             | nur Termine | alle Beiträge, Post-its, Termine | nein            |
| Gruppenaccount     | ja ¹  | Beiträge, Post-its, Antworten und Kommentare ¹ | nein        | nur eigene Beiträge und Post-its | nein            |

| Plattform-Admin-Konto | ja | nein | nein | nein | nein |
| Nicht angemeldet | nein | nein | nein | nein | nein |

¹ Nur, wenn die Sicherbarkeitseinstellungen des Boards es erlauben. Einen neuen Beitrag eines
Gruppenkontos muss, auch je nach Einstellung, ein Einzelmitglied bestätigen. Bis dahin sehen ihn nur die Einzelmitglieder
des Projekts. Alle anderen sehen **Verborgen**, auch die Gruppe selbst.

### Tabs nur für Einzelmitglieder

> Ein Tab kann in der Projektvorlage als „nur für Einzelmitglieder" markiert werden, z.B. für organisatorische Inhalte.
> Dann gilt alles aus [Tabs und Boards](#tabs-und-boards), mit einer Ausnahme: Gruppenkonten sehen den Tab **gar nicht**.

Gruppenkonten sehen weder den Tab noch seinen Namen noch seine Untertabs. Sie können dort nichts
schreiben. Das gilt auch, wenn sie einen Link auf den Tab bekommen. Dann öffnet sich der erste Tab, den sie sehen dürfen.

| Als Einzelmitglied                                                                                                                                           | Als Gruppenkonto                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Vorschau „Alle Bausteine" als Einzelmitglied: 7 Tabs, der letzte heißt „Nur für Einzelmitglieder"](../../images/04-vorlagen-und-inhalte/untertabs-web.png) | ![Projekt „Bausteine ausprobieren" als Gruppenkonto: nur 6 Tabs, der Tab „Nur für Einzelmitglieder" fehlt](../../images/05-nutzer-rollen-berechtigungen/projekt-als-gruppenkonto.png) |

### Partnerseite

> Jeder Partner hat eine Seite. Wie viel du dort darfst, hängt von deinem Partnerrecht ab.
> **Admineinstellungen** heißt hier: die Partnerrechte der Kolleg:innen ändern.

| Rolle                                   | Sehen                         | Erstellen | Bearbeiten | Löschen | Admineinstellungen |
| --------------------------------------- | ----------------------------- | --------- | ---------- | ------- | ------------------ |
| Einzelmitglied des Partners             | ja                            | nein      | nein       | nein    | nein               |
| Einzelmitglied des Partners, **Editor** | ja                            | nein      | ja         | nein    | nein               |
| Einzelmitglied des Partners, **Admin**  | ja                            | nein      | ja         | nein    | ja                 |
| Einzelmitglied des Tandempartners       | wenn der Partner es erlaubt ² | nein      | nein       | nein    | nein               |
| Gruppenkonto                            | nur den eigenen Partner       | nein      | nein       | nein    | nein               |
| Plattform-Admin-Konto                   | ja, alle                      | nein      | nein       | nein    | nein               |
| Nicht angemeldet                        | nein                          | nein      | nein       | nein    | nein               |
| Admins & Redaktion                      | ja                            | ja        | ja         | ja      | ja                 |

² Wer die Partnerseite bearbeiten darf, wählt unter **Partnerprofil ist sichtbar für**: nur die
Mitglieder des Partners, auch die Mitglieder des Tandempartners, oder alle.

![Fenster „Partnerseite bearbeiten", Schritt Allgemein: unten unter „Partnerprofil ist sichtbar für" die 3 Möglichkeiten, gewählt ist „die Mitglieder deines Partners und die Mitglieder des Tandempartners"](../../images/05-nutzer-rollen-berechtigungen/partnerseite-bearbeiten.png)

- **Bearbeiten** heißt: Texte, Bilder und Sichtbarkeit der Partnerseite ändern.
- **Einen Partner anlegen oder löschen** geht nicht über dei Plattfrm. Das machen Admins & Redaktion im
  [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel).
- **Ein Admin-Konto** hat an seinem eigenen Partner die Rechte seines Partnerrechts, wie jedes
  Einzelmitglied.
- **Jeder Partner behält mindestens 1 Admin.** Den letzten Admin eines Partners kann niemand
  herabstufen.

### Profile

_Für: Einzelmitglieder_

> Jedes Einzelmitglied hat ein persönliche Profil. Gruppenkonten haben keins.

| Rolle                             | Sehen                        | Erstellen             | Bearbeiten | Löschen | Darf kontaktieren            |
| --------------------------------- | ---------------------------- | --------------------- | ---------- | ------- | ---------------------------- |
| Du selbst                         | ja                           | ja, beim Registrieren | ja         | nein ³  | (ja)                         |
| Einzelmitglied deines Partners    | wenn du es erlaubst          | nein                  | nein       | nein    | wenn du es erlaubst          |
| Einzelmitglied des Tandempartners | wenn du es erlaubst          | nein                  | nein       | nein    | wenn du es erlaubst          |
| Anderes Einzelmitglied            | wenn du es für alle erlaubst | nein                  | nein       | nein    | wenn du es für alle erlaubst |
| Gruppenkonto                      | nein                         | nein                  | nein       | nein    | nein                         |
| Plattform-Admin-Konto             | wie jedes Einzelmitglied     | nein                  | nein       | nein    | wie jedes Einzelmitglied     |
| Nicht angemeldet                  | nein                         | nein                  | nein       | nein    | nein                         |

³ Ein Konto löschen Admins & Redaktion im Strapi-Admin-Panel.

Deine E-Mail-Adresse sehen nur Personen, die dich kontaktieren dürfen.
Wer dein Profil sieht und wer dich kontaktieren darf, stellst du unter **Profil bearbeiten** ein.

### Projektvorlagen

> Projektvorlagen sind die Muster für neue Projekte.
> Jedes angemeldete Einzelmitglied kann sie sich als Vorschau ansehen.
> Ändern können sie nur Admins & Redaktion.

| Rolle              | Sehen | Erstellen | Bearbeiten | Löschen | Einstellungen |
| ------------------ | ----- | --------- | ---------- | ------- | ------------- |
| Einzelmitglied     | ja    | nein      | nein       | nein    | nein          |
| Gruppenkonto       | nein  | nein      | nein       | nein    | nein          |
| Admins & Redaktion | ja    | ja ⁵      | ja ⁵       | ja ⁵    | ja ⁵          |
| Nicht angemeldet   | nein  | nein      | nein       | nein    | nein          |

⁵ Im Strapi-Admin-Panel, je nach Rolle dort. Siehe
[Konten im Strapi-Admin-Panel](strapi-konten.md#rollen-im-strapi-admin-panel).

### Dateien

> Dateien sind Bilder, Videos und Dokumente, die jemand hochlädt:
> für ein Profil, eine Partnerseite oder einen Board-Eintrag.

| Rolle                                             | Sehen                          | Hochladen                       | Löschen                         |
| ------------------------------------------------- | ------------------------------ | ------------------------------- | ------------------------------- |
| Teilnehmende eines Projekts                       | ja                             | in Board-Einträge               | Dateien dieses Projekts         |
| Einzelmitglied                                    | ja                             | eigenes Profilbild              | eigenes Profilbild              |
| Einzelmitglied, **kann editieren** oder **Admin** | ja                             | Bilder der eigenen Partnerseite | Bilder der eigenen Partnerseite |
| Nicht angemeldet                                  | ja, wenn sie den Link bekommen | nein                            | nein                            |

Teilnehmende sind Inhaber:innen, Einzelmitglieder und Gruppenkonten.

### Direkte Links und QR-Codes

> Ein Link oder QR-Code führt zu einer Seite der Plattform. Er umgeht keine Rechte: Die Plattform
> prüft bei jedem Aufruf, wer du bist und was du sehen darfst.

- **Nicht angemeldet:** Die Plattform zeigt zuerst die Anmeldung. Danach öffnet sie die Seite aus
  dem Link.
- **Angemeldet, aber ohne Recht:** Du siehst **Seite nicht gefunden** oder **Nicht autorisiert**.
  Bei Projekten und Partnerseiten verrät die Plattform nicht, ob es die Seite gibt.
- **Ein QR-Code** enthält nur den Link zu einem Baustein, keine Zugangsdaten. Wie du einen QR-Code
  zeigst, steht unter
  [Einen Baustein per QR-Code teilen](../02-erstes-projekt/im-projekt-arbeiten.md#einen-baustein-per-qr-code-teilen).
- **Dateien** gehören zum CMS und verhalten sich anders, siehe [Dateien](#dateien).

## Für Betreiber:innen

### Hinweis: Hochgeladene Dateien sind öffentlich erreichbar

> Das CMS liefert jede hochgeladene Datei unter einer festen Adresse aus.
> Diese Adresse fragt keine Anmeldung ab, das ist das Standardverhalten von Strapi.

## Für Entwickler:innen

> Diese Seite beschreibt die Rechte aus Sicht der Oberfläche. Wie Web-App und CMS sie prüfen und wie
> Rollen, Permissions und Policies zusammenspielen, steht unter [Rechte und Policies](../09-entwicklung/sicherheit.md).
> Die Liste jeder freigeschalteten Aktion mit ihrer Absicherung steht unter [Berechtigungen](../09-entwicklung/berechtigungen.md).

### Wo liegt der Code?

| Was                                          | Datei                                                    | Symbol                                                        |
| -------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------- |
| Rolle in einem Projekt (Web)                 | `code/web/src/utils/protopractices.ts`                   | `getProtopracticePOV`, `getUserContainerPermissions`          |
| Board-Einträge löschen (Web)                 | `code/web/src/utils/protopractices.ts`                   | `canRemoveEntry`                                              |
| Schreiben, Moderieren, eigene Einträge (CMS) | `code/cms/src/features/policies/block-content-access.js` | `authorizeBlockWrite`, `mayRemoveEntry`, `mayApproveOwnEntry` |
| Lese-Scopes (CMS)                            | `code/cms/src/api/<typ>/services/readScope.js`           | –                                                             |
| Profile sehen (CMS)                          | `code/cms/src/features/policies/user-visibility.js`      | `canViewUser`                                                 |
| Dateirechte (CMS)                            | `code/cms/src/features/policies/upload-ownership.js`     | –                                                             |

## Siehe auch

- [Gruppenkonten](gruppenkonten.md) — was ein Gruppenkonto ist und was es nicht kann.
- [Teilnehmende und Gruppenkonten](../02-erstes-projekt/teilnehmende-verwalten.md) — Einzelmitglieder
  hinzufügen und Gruppenkonten ändern.
- [Konten im Strapi-Admin-Panel](strapi-konten.md) — die Rollen von Admins & Redaktion.
