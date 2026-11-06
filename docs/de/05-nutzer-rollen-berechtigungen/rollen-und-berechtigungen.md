# Rollen und Berechtigungen

> **Für:** Einzelmitglieder · Teilnehmer:innen · Admins & Redaktion · Betreiber:innen · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Wer darf auf der SMASCH-Plattform was sehen und ändern? Das hängt von 3 Dingen ab: von der Art des
Kontos, von deinen Rechten an deinem Partner und davon, ob du an einem Projekt teilnimmst. Diese
Seite zeigt für jeden Bereich der Plattform, wer etwas sehen, erstellen, bearbeiten oder löschen
darf. Und wer die Einstellungen ändern darf.

## Für Nutzer:innen

### Welche Rolle habe ich?

> Deine Rolle ist kein einzelner Schalter. Sie ergibt sich daraus, wie du angemeldet bist und wo du
> mitmachst. In einem Projekt kannst du eine andere Rolle haben als auf deiner Partnerseite.

| Rolle                                                 | Wer ist das?                                                                                                                 |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Projekt-Inhaber:in](../glossar.md#projekt-inhaberin) | Ein Einzelmitglied, das ein Projekt verwaltet. In der Oberfläche steht bei ihm **Administrator**.                            |
| Mitglied                                              | Ein Einzelmitglied, das an einem Projekt teilnimmt, aber es nicht verwaltet. In der Oberfläche: **Editor**.                  |
| [Gruppenkonto](../glossar.md#gruppenkonto)            | Ein Zugang, den sich eine Gruppe von Teilnehmer:innen teilt. In der Oberfläche: **Gruppenaccount**.                          |
| Anderes Einzelmitglied                                | Ein Einzelmitglied, das an diesem Projekt nicht teilnimmt — auch ein Einzelmitglied des Tandempartners.                      |
| Admin-Konto der Web-App                               | Ein Konto, das alle Projekte und Partner sehen kann. Es schreibt auf keinem Board eines Projekts, an dem es nicht teilnimmt. |
| Nicht angemeldet                                      | Eine Person ohne Anmeldung, z. B. wer einen Link geschickt bekommen hat.                                                     |

Auf deiner Partnerseite zählt dazu dein [Partnerrecht](../glossar.md#partnerrecht): **kann lesen**,
**kann editieren** oder **Admin**. Wie man ein Admin-Konto bekommt, steht unter
[Ein Admin-Konto für die Web-App bekommen](strapi-konten.md#ein-admin-konto-für-die-web-app-bekommen).

### Es gibt keinen Bereich nur für einen Partner

_Für: Einzelmitglieder_

> Ein Projekt ist immer ein gemeinsamer Bereich der beiden Tandempartner. Einen Bereich, den
> nur die Einzelmitglieder oder Teilnehmer:innen eines Partners sehen, gibt es nicht.

Du kannst trotzdem steuern, wer was sieht:

- **Tabs nur für Einzelmitglieder:** Gruppenkonten sehen sie nicht. Die Einzelmitglieder beider
  Partner sehen sie.
- **Einstellungen eines Boards:** Du legst fest, ob die Teilnehmer:innen eines Partners ein Board
  sehen und darauf schreiben. Wie das geht, steht unter
  [Festlegen, wer ein Board sieht und darauf schreibt](../02-erstes-projekt/im-projekt-arbeiten.md#festlegen-wer-ein-board-sieht-und-darauf-schreibt).
- **Die Partnerseite:** Sie gehört einem Partner. Wer sie sehen darf, stellt der Partner ein.

### Projekt

> Hier geht es um das Projekt als Ganzes: anlegen, umbenennen, löschen. **Einstellungen**
> heißt hier: Einzelmitglieder hinzufügen, Inhaber:innen festlegen, Gruppenkonten verwalten und das
> Projekt abschließen oder wieder öffnen.

| Rolle                   | Sehen                                                             | Erstellen | Bearbeiten (Titel) | Löschen | Einstellungen |
| ----------------------- | ----------------------------------------------------------------- | --------- | ------------------ | ------- | ------------- |
| Projekt-Inhaber:in      | ja                                                                | ja        | ja                 | ja      | ja            |
| Mitglied                | ja                                                                | ja        | nein               | nein    | nein          |
| Gruppenkonto            | nur das eigene                                                    | nein      | nein               | nein    | nein          |
| Anderes Einzelmitglied  | nur Titel, Projektvorlage und Partner, z. B. auf der Partnerseite | ja        | nein               | nein    | nein          |
| Admin-Konto der Web-App | ja, alle                                                          | ja        | nein               | nein    | nein          |
| Nicht angemeldet        | nein                                                              | nein      | nein               | nein    | nein          |

„Erstellen" heißt: ein **neues** Projekt anlegen. Wer es anlegt, wird seine Inhaber:in. Wie
das geht, steht unter [Ein Projekt starten](../02-erstes-projekt/projekt-starten.md).

### Tabs und Boards

> Hier geht es um die Inhalte eines Projekts. Die Tabs und Bausteine kommen aus der
> [Projektvorlage](../glossar.md#projektvorlage). Was Einzelmitglieder und Teilnehmer:innen erstellen, sind
> [Board-Einträge](../glossar.md#board-eintrag): Beiträge, Post-its, Antworten, Kommentare und
> Termine. **Einstellungen** heißt hier: die Einstellungen eines Boards, Einträge bestätigen,
> Termine und 360°-Videos.

| Rolle                   | Sehen | Erstellen                                      | Bearbeiten  | Löschen                          | Einstellungen                       |
| ----------------------- | ----- | ---------------------------------------------- | ----------- | -------------------------------- | ----------------------------------- |
| Projekt-Inhaber:in      | ja    | ja                                             | nur Termine | alle Beiträge, Post-its, Termine | ja                                  |
| Mitglied                | ja    | ja                                             | nur Termine | alle Beiträge, Post-its, Termine | ja, Board-Einstellungen nur ansehen |
| Gruppenkonto            | ja ¹  | Beiträge, Post-its, Antworten und Kommentare ¹ | nein        | nur eigene Beiträge und Post-its | nein                                |
| Anderes Einzelmitglied  | nein  | nein                                           | nein        | nein                             | nein                                |
| Admin-Konto der Web-App | ja    | nein                                           | nein        | nein                             | nein                                |
| Nicht angemeldet        | nein  | nein                                           | nein        | nein                             | nein                                |

¹ Nur, wenn die Einstellungen des Boards es für ihren Partner erlauben. Einen neuen Beitrag eines
Gruppenkontos muss immer ein Einzelmitglied bestätigen. Bis dahin sehen ihn nur die Einzelmitglieder
des Projekts. Alle anderen sehen **Verborgen**, auch die Gruppe selbst. Für Post-its gilt das nur,
wenn die Bestätigung eingeschaltet ist.

- **Eigene Einträge eines Gruppenkontos** sind alle Einträge, die mit diesem Gruppenkonto
  geschrieben wurden. Alle Teilnehmer:innen einer Gruppe teilen sich das Konto. Darum kann jede von
  ihnen jeden Beitrag und jedes Post-it der Gruppe löschen. Einen Eintrag, der noch auf die
  Bestätigung wartet, kann die Gruppe nicht löschen.
- **Antworten und Kommentare** lassen sich nicht ändern und nicht löschen, auch nicht von
  Einzelmitgliedern.
- **Ein abgeschlossenes Projekt** können alle nur noch lesen. Niemand kann dort schreiben,
  löschen oder Einstellungen ändern, bis eine Inhaber:in es wieder öffnet.

### Tabs nur für Einzelmitglieder

> Ein Tab kann in der Projektvorlage als „nur für Einzelmitglieder" markiert sein. Dann gilt alles aus
> [Tabs und Boards](#tabs-und-boards), mit einer Ausnahme: Gruppenkonten sehen den Tab gar nicht.

Gruppenkonten sehen weder den Tab noch seinen Namen noch seine Untertabs. Sie können dort nichts
schreiben. Das gilt auch, wenn sie einen Link auf den Tab bekommen. Dann öffnet sich der erste
Tab, den sie sehen dürfen.

### Partnerseite

> Jeder Partner hat eine Seite. Wie viel du dort darfst, hängt von deinem Partnerrecht ab. **Einstellungen**
> heißt hier: die Partnerrechte der Kolleg:innen ändern.

| Rolle                                           | Sehen                                      | Erstellen | Bearbeiten | Löschen | Einstellungen |
| ----------------------------------------------- | ------------------------------------------ | --------- | ---------- | ------- | ------------- |
| Einzelmitglied des Partners, **kann lesen**     | ja                                         | nein      | nein       | nein    | nein          |
| Einzelmitglied des Partners, **kann editieren** | ja                                         | nein      | ja         | nein    | nein          |
| Einzelmitglied des Partners, **Admin**          | ja                                         | nein      | ja         | nein    | ja            |
| Einzelmitglied des Tandempartners               | wenn der Partner es erlaubt ²              | nein      | nein       | nein    | nein          |
| Anderes Einzelmitglied                          | wenn der Partner es für alle erlaubt ²     | nein      | nein       | nein    | nein          |
| Gruppenkonto                                    | nur den eigenen Partner, ohne die Projekte | nein      | nein       | nein    | nein          |
| Admin-Konto der Web-App                         | ja, alle                                   | nein      | nein       | nein    | nein          |
| Nicht angemeldet                                | nein                                       | nein      | nein       | nein    | nein          |

² Wer die Partnerseite bearbeiten darf, wählt unter **Partnerprofil ist sichtbar für**: nur die
Mitglieder des Partners, auch die Mitglieder des Tandempartners, oder alle.

- **Bearbeiten** heißt: Texte, Bilder und Sichtbarkeit der Partnerseite ändern.
- **Einen Partner anlegen oder löschen** geht nicht in der Web-App. Das machen Admins & Redaktion im
  [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel).
- **Ein Admin-Konto** hat an seinem eigenen Partner die Rechte seines Partnerrechts, wie jedes
  Einzelmitglied.
- **Jeder Partner behält mindestens 1 Admin.** Den letzten Admin eines Partners kann niemand
  herabstufen.

### Profile

_Für: Einzelmitglieder_

> Jedes Einzelmitglied hat ein Profil. Gruppenkonten haben keins. **Einstellungen** heißt hier: wer dein
> Profil sieht und wer dich kontaktieren darf.

| Rolle                             | Sehen                        | Erstellen             | Bearbeiten | Löschen | Einstellungen |
| --------------------------------- | ---------------------------- | --------------------- | ---------- | ------- | ------------- |
| Du selbst                         | ja                           | ja, beim Registrieren | ja         | nein ³  | ja            |
| Einzelmitglied deines Partners    | wenn du es erlaubst          | nein                  | nein       | nein    | nein          |
| Einzelmitglied des Tandempartners | wenn du es erlaubst          | nein                  | nein       | nein    | nein          |
| Anderes Einzelmitglied            | wenn du es für alle erlaubst | nein                  | nein       | nein    | nein          |
| Gruppenkonto                      | nein                         | nein                  | nein       | nein    | nein          |
| Admin-Konto der Web-App           | wie jedes Einzelmitglied     | nein                  | nein       | nein    | nein          |
| Nicht angemeldet                  | nein                         | nein                  | nein       | nein    | nein          |

³ Ein Konto löschen Admins & Redaktion im Strapi-Admin-Panel.

Deine E-Mail-Adresse sehen nur Personen, die dich kontaktieren dürfen. Wer dein Profil sieht und wer
dich kontaktieren darf, stellst du unter **Profil bearbeiten** ein.

### Projektvorlagen

> Projektvorlagen sind die Muster für neue Projekte. Jedes angemeldete Einzelmitglied kann sie sich in der
> Vorschau ansehen. Ändern können sie nur Admins & Redaktion.

| Rolle              | Sehen  | Erstellen | Bearbeiten | Löschen | Einstellungen |
| ------------------ | ------ | --------- | ---------- | ------- | ------------- |
| Einzelmitglied     | ja     | nein      | nein       | nein    | nein          |
| Gruppenkonto       | nein ⁴ | nein      | nein       | nein    | nein          |
| Admins & Redaktion | ja     | ja ⁵      | ja ⁵       | ja ⁵    | ja ⁵          |
| Nicht angemeldet   | nein   | nein      | nein       | nein    | nein          |

⁴ Die Web-App blendet die Vorschau für Gruppenkonten aus.

⁵ Im Strapi-Admin-Panel, je nach Rolle dort. Siehe
[Konten im Strapi-Admin-Panel](strapi-konten.md#rollen-im-strapi-admin-panel).

### Dateien

> Dateien sind Bilder, Videos und Dokumente, die jemand hochlädt: für ein Profil, eine Partnerseite
> oder einen Board-Eintrag.

> **Achtung:** Wer den Link zu einer Datei kennt, kann sie öffnen — auch ohne Anmeldung. Lade
> deshalb keine Dateien hoch, die nur wenige sehen dürfen, z. B. Zeugnisse oder Fotos, auf denen
> Teilnehmer:innen gut zu erkennen sind.

| Rolle                                             | Sehen                       | Hochladen                       | Löschen                         |
| ------------------------------------------------- | --------------------------- | ------------------------------- | ------------------------------- |
| Teilnehmende eines Projekts                       | ja                          | in Board-Einträge               | Dateien dieses Projekts         |
| Einzelmitglied                                    | ja                          | eigenes Profilbild              | eigenes Profilbild              |
| Einzelmitglied, **kann editieren** oder **Admin** | ja                          | Bilder der eigenen Partnerseite | Bilder der eigenen Partnerseite |
| Nicht angemeldet                                  | ja, wenn sie den Link kennt | nein                            | nein                            |

Teilnehmende sind Inhaber:innen, Mitglieder und Gruppenkonten.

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
- **Dateien** sind die Ausnahme, siehe [Dateien](#dateien).

## Für Betreiber:innen

### Hochgeladene Dateien sind öffentlich erreichbar

> Das CMS liefert jede hochgeladene Datei unter einer festen Adresse aus. Diese Adresse fragt keine
> Anmeldung ab. Das ist das Standardverhalten von Strapi.

Die Adresse sieht so aus: `https://cms.example.org/uploads/<dateiname>_<zufall>.<endung>`. Der
Zufallsteil hat 10 Zeichen. Man kann Adressen also nicht durchprobieren. Wer eine Adresse aber
einmal hat, kann die Datei öffnen — auch nach dem Abmelden und auch, wenn die Person nicht mehr an
dem Projekt teilnimmt. Eine Adresse gelangt z. B. so nach außen: Jemand kopiert sie aus dem
Browser oder leitet sie weiter.

Uploads können personenbezogene Daten enthalten. Sag das den Partnern, bevor sie die Plattform
nutzen. Prüfe außerdem, ob dein Datenschutzkonzept öffentliche Dateiadressen erlaubt.

<details>
<summary>Technische Details</summary>

Die Plattform nutzt den lokalen Upload-Provider von Strapi. Er legt die Dateien unter
`public/uploads` ab, und das Upload-Plugin liefert sie über `GET /uploads/…` ohne Prüfung aus. Die
Web-App bindet die Adressen direkt ein, Bilder auch über `/_next/image`. Mehr dazu unter
[Uploads in Rechte und Policies](../10-entwicklung/sicherheit.md#uploads).

</details>

## Für Entwickler:innen

> Diese Seite beschreibt die Rechte aus Sicht der Oberfläche. Wie Web-App und CMS sie prüfen und wie
> Rollen, Permissions und Policies zusammenspielen, steht unter
> [Rechte und Policies](../10-entwicklung/sicherheit.md). Die Liste jeder freigeschalteten
> Aktion mit ihrer Absicherung steht unter [Berechtigungen](../10-entwicklung/berechtigungen.md).

Ändert sich eine Regel, ändern sich mehrere Stellen zusammen: die Policy oder der Lese-Scope im
CMS, das Gegenstück in der Web-App (meist `code/web/src/utils/protopractices.ts`), diese Seite und
die Tabellen in [Rechte und Policies](../10-entwicklung/sicherheit.md) und
[Berechtigungen](../10-entwicklung/berechtigungen.md). Die Regeln für Gruppenkonten stehen nur hier,
[Gruppenkonten](gruppenkonten.md) verweist darauf.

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

## TODO

**Zu prüfen:**

- [ ] „Projekt", Admin-Konto: Das CMS lässt das Admin-Konto Projekte anlegen. Gelesen in
      `can-create.js`; nicht geprüft, ob die Web-App ihm das Anlegen anbietet.
      (→ Birte/Milan)
- [ ] „Partnerseite", Gruppenkonto: Gruppenkonten sehen ihre Partnerseite ohne den Bereich der
      Projekte. Gelesen in `SchoolDetailScreen.tsx`; nicht in der laufenden App gesehen.
      (→ Birte/Milan)
- [ ] „Direkte Links und QR-Codes": abgemeldet einen QR-Code scannen, anmelden und prüfen, dass der
      richtige Tab aufgeht. Als Gruppenkonto einen Link auf einen Tab nur für Einzelmitglieder öffnen.
      (→ Birte/Milan)
- [ ] „Dateien": Die Rechte zum Löschen gelesen in `upload-ownership.js`; nicht in der laufenden App
      ausprobiert. (→ Birte/Milan)
