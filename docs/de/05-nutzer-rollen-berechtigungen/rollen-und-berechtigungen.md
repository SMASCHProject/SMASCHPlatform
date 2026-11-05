# Rollen und Berechtigungen

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Betreiber:innen · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Wer darf auf der SMASCH-Plattform was sehen und ändern? Das hängt von 3 Dingen ab: von der Art des
Kontos, von deinen Rechten an deiner Schule und davon, ob du an einer Protopraktik teilnimmst. Diese
Seite zeigt für jeden Bereich der Plattform, wer etwas sehen, erstellen, bearbeiten oder löschen
darf. Und wer die Einstellungen ändern darf.

## Für Nutzer:innen

### Welche Rolle habe ich?

> Deine Rolle ist kein einzelner Schalter. Sie ergibt sich daraus, wie du angemeldet bist und wo du
> mitmachst. In einer Protopraktik kannst du eine andere Rolle haben als auf deiner Schulseite.

| Rolle                                                           | Wer ist das?                                                                                                                           |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [Protopraktik-Inhaber:in](../glossar.md#protopraktik-inhaberin) | Eine Lehrkraft, die eine Protopraktik verwaltet. In der Oberfläche steht bei ihr **Administrator**.                                    |
| Mitglied                                                        | Eine Lehrkraft, die an einer Protopraktik teilnimmt, aber sie nicht verwaltet. In der Oberfläche: **Editor**.                          |
| [Gruppenkonto](../glossar.md#gruppenkonto)                      | Ein Zugang, den sich eine Gruppe von Schüler:innen teilt. In der Oberfläche: **Gruppenaccount**.                                       |
| Andere Lehrkraft                                                | Eine Lehrkraft, die an dieser Protopraktik nicht teilnimmt — auch eine Lehrkraft der Tandemschule.                                     |
| Admin-Konto der Web-App                                         | Ein Konto, das alle Protopraktiken und Schulen sehen kann. Es schreibt auf keinem Board einer Protopraktik, an der es nicht teilnimmt. |
| Nicht angemeldet                                                | Eine Person ohne Anmeldung, z. B. wer einen Link geschickt bekommen hat.                                                               |

Auf deiner Schulseite zählt dazu dein [Schulrecht](../glossar.md#schulrecht): **kann lesen**,
**kann editieren** oder **Admin**. Wie man ein Admin-Konto bekommt, steht unter
[Ein Admin-Konto für die Web-App bekommen](strapi-konten.md#ein-admin-konto-für-die-web-app-bekommen).

### Es gibt keinen Bereich nur für eine Schule

_Für: Lehrkräfte_

> Eine Protopraktik ist immer ein gemeinsamer Bereich der beiden Tandemschulen. Einen Bereich, den
> nur die Lehrkräfte oder Schüler:innen einer Schule sehen, gibt es nicht.

Du kannst trotzdem steuern, wer was sieht:

- **Tabs nur für Lehrkräfte:** Gruppenkonten sehen sie nicht. Die Lehrkräfte beider Schulen sehen
  sie.
- **Einstellungen eines Boards:** Du legst fest, ob die Schüler:innen einer Schule ein Board sehen
  und darauf schreiben. Wie das geht, steht unter
  [Festlegen, wer ein Board sieht und darauf schreibt](../02-erste-protopraktik/in-der-protopraktik-arbeiten.md#festlegen-wer-ein-board-sieht-und-darauf-schreibt).
- **Die Schulseite:** Sie gehört einer Schule. Wer sie sehen darf, stellt die Schule ein.

### Protopraktik

> Hier geht es um die Protopraktik als Ganzes: anlegen, umbenennen, löschen. **Einstellungen**
> heißt hier: Lehrkräfte hinzufügen, Inhaber:innen festlegen, Gruppenkonten verwalten und die
> Protopraktik abschließen oder wieder öffnen.

| Rolle                   | Sehen                                                    | Erstellen | Bearbeiten (Titel) | Löschen | Einstellungen |
| ----------------------- | -------------------------------------------------------- | --------- | ------------------ | ------- | ------------- |
| Protopraktik-Inhaber:in | ja                                                       | ja        | ja                 | ja      | ja            |
| Mitglied                | ja                                                       | ja        | nein               | nein    | nein          |
| Gruppenkonto            | nur die eigene                                           | nein      | nein               | nein    | nein          |
| Andere Lehrkraft        | nur Titel, Vorlage und Schulen, z. B. auf der Schulseite | ja        | nein               | nein    | nein          |
| Admin-Konto der Web-App | ja, alle                                                 | ja        | nein               | nein    | nein          |
| Nicht angemeldet        | nein                                                     | nein      | nein               | nein    | nein          |

„Erstellen" heißt: eine **neue** Protopraktik anlegen. Wer sie anlegt, wird ihre Inhaber:in. Wie
das geht, steht unter [Eine Protopraktik starten](../02-erste-protopraktik/protopraktik-starten.md).

### Tabs und Boards

> Hier geht es um die Inhalte einer Protopraktik. Die Tabs und Bausteine kommen aus der
> [Vorlage](../glossar.md#vorlage). Was Lehrkräfte und Schüler:innen erstellen, sind
> [Board-Einträge](../glossar.md#board-eintrag): Beiträge, Post-its, Antworten, Kommentare und
> Termine. **Einstellungen** heißt hier: die Einstellungen eines Boards, Einträge bestätigen,
> Termine und 360°-Videos.

| Rolle                   | Sehen | Erstellen                                      | Bearbeiten  | Löschen                          | Einstellungen                       |
| ----------------------- | ----- | ---------------------------------------------- | ----------- | -------------------------------- | ----------------------------------- |
| Protopraktik-Inhaber:in | ja    | ja                                             | nur Termine | alle Beiträge, Post-its, Termine | ja                                  |
| Mitglied                | ja    | ja                                             | nur Termine | alle Beiträge, Post-its, Termine | ja, Board-Einstellungen nur ansehen |
| Gruppenkonto            | ja ¹  | Beiträge, Post-its, Antworten und Kommentare ¹ | nein        | nur eigene Beiträge und Post-its | nein                                |
| Andere Lehrkraft        | nein  | nein                                           | nein        | nein                             | nein                                |
| Admin-Konto der Web-App | ja    | nein                                           | nein        | nein                             | nein                                |
| Nicht angemeldet        | nein  | nein                                           | nein        | nein                             | nein                                |

¹ Nur, wenn die Einstellungen des Boards es für ihre Schule erlauben. Einen neuen Beitrag eines
Gruppenkontos muss immer eine Lehrkraft bestätigen. Bis dahin sehen ihn nur die Lehrkräfte der
Protopraktik. Alle anderen sehen **Verborgen**, auch die Gruppe selbst. Für Post-its gilt das nur,
wenn die Bestätigung eingeschaltet ist.

- **Eigene Einträge eines Gruppenkontos** sind alle Einträge, die mit diesem Gruppenkonto
  geschrieben wurden. Alle Schüler:innen einer Gruppe teilen sich das Konto. Darum kann jede von
  ihnen jeden Beitrag und jedes Post-it der Gruppe löschen. Einen Eintrag, der noch auf die
  Bestätigung wartet, kann die Gruppe nicht löschen.
- **Antworten und Kommentare** lassen sich nicht ändern und nicht löschen, auch nicht von
  Lehrkräften.
- **Eine abgeschlossene Protopraktik** können alle nur noch lesen. Niemand kann dort schreiben,
  löschen oder Einstellungen ändern, bis eine Inhaber:in sie wieder öffnet.

### Tabs nur für Lehrkräfte

> Ein Tab kann in der Vorlage als „nur für Lehrkräfte" markiert sein. Dann gilt alles aus
> [Tabs und Boards](#tabs-und-boards), mit einer Ausnahme: Gruppenkonten sehen den Tab gar nicht.

Gruppenkonten sehen weder den Tab noch seinen Namen noch seine Untertabs. Sie können dort nichts
schreiben. Das gilt auch, wenn sie einen Link auf den Tab bekommen. Dann öffnet sich der erste
Tab, den sie sehen dürfen.

### Schulseite

> Jede Schule hat eine Seite. Wie viel du dort darfst, hängt von deinem Schulrecht ab. **Einstellungen**
> heißt hier: die Schulrechte der Kolleg:innen ändern.

| Rolle                                    | Sehen                                          | Erstellen | Bearbeiten | Löschen | Einstellungen |
| ---------------------------------------- | ---------------------------------------------- | --------- | ---------- | ------- | ------------- |
| Lehrkraft der Schule, **kann lesen**     | ja                                             | nein      | nein       | nein    | nein          |
| Lehrkraft der Schule, **kann editieren** | ja                                             | nein      | ja         | nein    | nein          |
| Lehrkraft der Schule, **Admin**          | ja                                             | nein      | ja         | nein    | ja            |
| Lehrkraft der Tandemschule               | wenn die Schule es erlaubt ²                   | nein      | nein       | nein    | nein          |
| Andere Lehrkraft                         | wenn die Schule es für alle erlaubt ²          | nein      | nein       | nein    | nein          |
| Gruppenkonto                             | nur die eigene Schule, ohne die Protopraktiken | nein      | nein       | nein    | nein          |
| Admin-Konto der Web-App                  | ja, alle                                       | nein      | nein       | nein    | nein          |
| Nicht angemeldet                         | nein                                           | nein      | nein       | nein    | nein          |

² Wer die Schulseite bearbeiten darf, wählt unter **Schulprofil ist sichtbar für**: nur die
Mitglieder der Schule, auch die Mitglieder der Tandemschule, oder alle.

- **Bearbeiten** heißt: Texte, Bilder und Sichtbarkeit der Schulseite ändern.
- **Eine Schule anlegen oder löschen** geht nicht in der Web-App. Das machen Admins & Redaktion im
  [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel).
- **Ein Admin-Konto** hat an seiner eigenen Schule die Rechte seines Schulrechts, wie jede
  Lehrkraft.
- **Jede Schule behält mindestens 1 Admin.** Den letzten Admin einer Schule kann niemand
  herabstufen.

### Profile

_Für: Lehrkräfte_

> Jede Lehrkraft hat ein Profil. Gruppenkonten haben keins. **Einstellungen** heißt hier: wer dein
> Profil sieht und wer dich kontaktieren darf.

| Rolle                      | Sehen                        | Erstellen             | Bearbeiten | Löschen | Einstellungen |
| -------------------------- | ---------------------------- | --------------------- | ---------- | ------- | ------------- |
| Du selbst                  | ja                           | ja, beim Registrieren | ja         | nein ³  | ja            |
| Lehrkraft deiner Schule    | wenn du es erlaubst          | nein                  | nein       | nein    | nein          |
| Lehrkraft der Tandemschule | wenn du es erlaubst          | nein                  | nein       | nein    | nein          |
| Andere Lehrkraft           | wenn du es für alle erlaubst | nein                  | nein       | nein    | nein          |
| Gruppenkonto               | nein                         | nein                  | nein       | nein    | nein          |
| Admin-Konto der Web-App    | wie jede Lehrkraft           | nein                  | nein       | nein    | nein          |
| Nicht angemeldet           | nein                         | nein                  | nein       | nein    | nein          |

³ Ein Konto löschen Admins & Redaktion im Strapi-Admin-Panel.

Deine E-Mail-Adresse sehen nur Personen, die dich kontaktieren dürfen. Wer dein Profil sieht und wer
dich kontaktieren darf, stellst du unter **Profil bearbeiten** ein.

### Vorlagen

> Vorlagen sind die Muster für neue Protopraktiken. Jede angemeldete Lehrkraft kann sie sich in der
> Vorschau ansehen. Ändern können sie nur Admins & Redaktion.

| Rolle              | Sehen  | Erstellen | Bearbeiten | Löschen | Einstellungen |
| ------------------ | ------ | --------- | ---------- | ------- | ------------- |
| Lehrkraft          | ja     | nein      | nein       | nein    | nein          |
| Gruppenkonto       | nein ⁴ | nein      | nein       | nein    | nein          |
| Admins & Redaktion | ja     | ja ⁵      | ja ⁵       | ja ⁵    | ja ⁵          |
| Nicht angemeldet   | nein   | nein      | nein       | nein    | nein          |

⁴ Die Web-App blendet die Vorschau für Gruppenkonten aus.

⁵ Im Strapi-Admin-Panel, je nach Rolle dort. Siehe
[Konten im Strapi-Admin-Panel](strapi-konten.md#rollen-im-strapi-admin-panel).

### Dateien

> Dateien sind Bilder, Videos und Dokumente, die jemand hochlädt: für ein Profil, eine Schulseite
> oder einen Board-Eintrag.

> **Achtung:** Wer den Link zu einer Datei kennt, kann sie öffnen — auch ohne Anmeldung. Lade
> deshalb keine Dateien hoch, die nur wenige sehen dürfen, z. B. Zeugnisse oder Fotos, auf denen
> Schüler:innen gut zu erkennen sind.

| Rolle                                        | Sehen                       | Hochladen                     | Löschen                       |
| -------------------------------------------- | --------------------------- | ----------------------------- | ----------------------------- |
| Teilnehmende einer Protopraktik              | ja                          | in Board-Einträge             | Dateien dieser Protopraktik   |
| Lehrkraft                                    | ja                          | eigenes Profilbild            | eigenes Profilbild            |
| Lehrkraft, **kann editieren** oder **Admin** | ja                          | Bilder der eigenen Schulseite | Bilder der eigenen Schulseite |
| Nicht angemeldet                             | ja, wenn sie den Link kennt | nein                          | nein                          |

Teilnehmende sind Inhaber:innen, Mitglieder und Gruppenkonten.

### Direkte Links und QR-Codes

> Ein Link oder QR-Code führt zu einer Seite der Plattform. Er umgeht keine Rechte: Die Plattform
> prüft bei jedem Aufruf, wer du bist und was du sehen darfst.

- **Nicht angemeldet:** Die Plattform zeigt zuerst die Anmeldung. Danach öffnet sie die Seite aus
  dem Link.
- **Angemeldet, aber ohne Recht:** Du siehst **Seite nicht gefunden** oder **Nicht autorisiert**.
  Bei Protopraktiken und Schulseiten verrät die Plattform nicht, ob es die Seite gibt.
- **Ein QR-Code** enthält nur den Link zu einem Baustein, keine Zugangsdaten. Wie du einen QR-Code
  zeigst, steht unter
  [Einen Baustein per QR-Code teilen](../02-erste-protopraktik/in-der-protopraktik-arbeiten.md#einen-baustein-per-qr-code-teilen).
- **Dateien** sind die Ausnahme, siehe [Dateien](#dateien).

## Für Betreiber:innen

### Hochgeladene Dateien sind öffentlich erreichbar

> Das CMS liefert jede hochgeladene Datei unter einer festen Adresse aus. Diese Adresse fragt keine
> Anmeldung ab. Das ist das Standardverhalten von Strapi.

Die Adresse sieht so aus: `https://cms.example.org/uploads/<dateiname>_<zufall>.<endung>`. Der
Zufallsteil hat 10 Zeichen. Man kann Adressen also nicht durchprobieren. Wer eine Adresse aber
einmal hat, kann die Datei öffnen — auch nach dem Abmelden und auch, wenn die Person nicht mehr an
der Protopraktik teilnimmt. Eine Adresse gelangt z. B. so nach außen: Jemand kopiert sie aus dem
Browser oder leitet sie weiter.

Uploads können personenbezogene Daten enthalten. Sag das den Schulen, bevor sie die Plattform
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
| Rolle in einer Protopraktik (Web)            | `code/web/src/utils/protopractices.ts`                   | `getProtopracticePOV`, `getUserContainerPermissions`          |
| Board-Einträge löschen (Web)                 | `code/web/src/utils/protopractices.ts`                   | `canRemoveEntry`                                              |
| Schreiben, Moderieren, eigene Einträge (CMS) | `code/cms/src/features/policies/block-content-access.js` | `authorizeBlockWrite`, `mayRemoveEntry`, `mayApproveOwnEntry` |
| Lese-Scopes (CMS)                            | `code/cms/src/api/<typ>/services/readScope.js`           | –                                                             |
| Profile sehen (CMS)                          | `code/cms/src/features/policies/user-visibility.js`      | `canViewUser`                                                 |
| Dateirechte (CMS)                            | `code/cms/src/features/policies/upload-ownership.js`     | –                                                             |

## Siehe auch

- [Gruppenkonten](gruppenkonten.md) — was ein Gruppenkonto ist und was es nicht kann.
- [Teilnehmende und Gruppenkonten](../02-erste-protopraktik/teilnehmende-verwalten.md) — Lehrkräfte
  hinzufügen und Gruppenkonten ändern.
- [Konten im Strapi-Admin-Panel](strapi-konten.md) — die Rollen von Admins & Redaktion.

## TODO

**Zu prüfen:**

- [ ] „Protopraktik", Admin-Konto: Das CMS lässt das Admin-Konto Protopraktiken anlegen. Gelesen in
      `can-create.js`; nicht geprüft, ob die Web-App ihm das Anlegen anbietet.
      (→ Birte/Milan)
- [ ] „Schulseite", Gruppenkonto: Gruppenkonten sehen ihre Schulseite ohne den Bereich der
      Protopraktiken. Gelesen in `SchoolDetailScreen.tsx`; nicht in der laufenden App gesehen.
      (→ Birte/Milan)
- [ ] „Direkte Links und QR-Codes": abgemeldet einen QR-Code scannen, anmelden und prüfen, dass der
      richtige Tab aufgeht. Als Gruppenkonto einen Link auf einen Tab nur für Lehrkräfte öffnen.
      (→ Birte/Milan)
- [ ] „Dateien": Die Rechte zum Löschen gelesen in `upload-ownership.js`; nicht in der laufenden App
      ausprobiert. (→ Birte/Milan)
