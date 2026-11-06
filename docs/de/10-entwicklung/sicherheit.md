# Rechte und Policies

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Nicht jede Person darf auf der SMASCH-Plattform alles: Eine Teilnehmergruppe darf Post-its schreiben,
aber kein Projekt löschen. Ein Einzelmitglied mit Partnerrecht `editor` oder `admin` darf das eigene
Partnerprofil ändern. Das CMS prüft diese Regeln bei jeder Anfrage; die Web-App blendet nur aus, was
eine Person nicht darf. Diese Seite zeigt, welche Rollen es gibt, was jede darf und wie du eine neue
Regel einbaust. Wie die Anmeldung selbst funktioniert, steht auf der Seite
[Anmeldung und Session](anmeldung-und-session.md).

## Die Grenze ist das CMS

> Jede Regel, wer was darf, gilt im CMS. Die Prüfungen in der Web-App sind nur für die Oberfläche da.

Die Web-App schickt das Strapi-JWT nie an den Browser (siehe [Zwei Tokens, ein Cookie](anmeldung-und-session.md#zwei-tokens-ein-cookie)). Einen direkten Aufruf des CMS mit dem eigenen JWT sieht die SMASCH-Plattform nicht vor und unterstützt ihn nicht. Möglich ist er
trotzdem: Wer an ein gültiges JWT kommt, kann das CMS ohne die Web-App aufrufen. Dazu kommt, dass jede Server Action ein eigener Endpunkt ist, den man auch ohne die Oberfläche auslösen kann. Eine Regel, die nur in der Web-App gilt, schützt deshalb nichts.

Im CMS entscheiden zwei Ebenen nacheinander:

1. **[Permission](../glossar.md#permission):** Darf die Rolle diese Aktion überhaupt aufrufen? Das ist ein Haken pro Aktion im
   Plugin „Users & Permissions".
2. **[Policy](../glossar.md#policy) oder Controller:** Darf **diese Person** die Aktion auf **diesem Datensatz** ausführen?
   Schreibende Routen prüfen das in einer Policy, lesende Routen in einem eigenen Controller.

Ein Datensatz, den die Person nicht sehen darf, antwortet mit **404, nicht 403**. So verrät die Antwort nicht, dass es ihn gibt.

## Wer mit dem CMS spricht

> Drei Arten von Aufrufern erreichen das CMS. Jede bekommt ihre Rechte auf einem anderen Weg.

| Aufrufer                                 | Wie er sich ausweist                                                    | Rechte                                                  |
| ---------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| Angemeldete Person in der Web-App        | Strapi-JWT aus dem Login                                                | Rolle `authenticated` plus Policies und Controller      |
| Server-Code der Web-App ohne Session     | `STRAPI_API_TOKEN`                                                      | der Umfang des Tokens (Typ **Benutzerdefiniert**)       |
| Admins & Redaktion im Strapi-Admin-Panel | eigenes Konto im [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) | Rollen des Strapi-Admin-Panels, getrennt von allem oben |

- **Alle Konten der Web-App haben dieselbe Strapi-Rolle:** `authenticated`. Einzelmitglied,
  Gruppe und [Kontotyp](../glossar.md#kontotyp) Admin unterscheiden sich nicht in der Rolle, sondern in Feldern am
  Konto (siehe [Das Rollenmodell](#das-rollenmodell)).
- **Die Rolle `public` ist leer.** Alles, was ohne Anmeldung laufen muss (Login, Registrierung,
  Impressum …), geht über das API-Token. Welche Aktionen das Token braucht, steht unter
  [Berechtigungen: API-Token](berechtigungen.md#api-token).
- **Das API-Token muss vom Typ Custom sein.** Ein Token mit vollem Zugriff umgeht die Permissions
  ganz. Die Policies lehnen dann zwar weiter ab, weil sie keine Person sehen — aber jede Aktion
  ohne Policy steht offen.
- **Das Strapi-Admin-Panel** geht an den Permissions der Content-API vorbei. Eigene Routen dafür meldet
  das CMS in `code/cms/src/index.js` mit `type: 'admin'` an.

## Das Rollenmodell

> Eine Rolle auf der SMASCH-Plattform ist kein einzelnes Feld. Sie ergibt sich aus drei Dingen: dem Kontotyp, den Rechten am eigenen Partner und der Teilnahme an einem Projekt.

**1. Kontotyp** — Feld `accountType` am Konto:

| Wert           | Wer                                                                | Wie entsteht das Konto                                                                                    |
| -------------- | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `teacher`      | Einzelmitglieder (Standardwert)                                    | Registrierung in der Web-App                                                                              |
| `pupils_group` | [Gruppenkonten](../glossar.md#gruppenkonto) eines Projekts         | Ein Einzelmitglied legt sie mit dem Projekt an (`POST /protopractics`), spätere mit `POST /group-account` |
| `admin`        | Admins & Redaktion in der Web-App: sehen alle Projekte und Partner | wird im Strapi-Admin-Panel gesetzt                                                                        |

Die Registrierung nimmt `accountType` nicht an (`register.allowedFields` in `code/cms/config/plugins.js`), und `PUT /users/me` kann das Feld nicht schreiben.
Den Kontotyp `admin` gibt es also nur über das Strapi-Admin-Panel.

**2. [Partnerrecht](../glossar.md#partnerrecht)** — Feld `schoolEditRights`, gilt nur für den eigenen Partner:

| Wert     | In der Oberfläche  | Darf                                                 |
| -------- | ------------------ | ---------------------------------------------------- |
| `member` | **kann lesen**     | den eigenen Partner sehen (Standardwert)             |
| `editor` | **kann editieren** | zusätzlich das Partnerprofil ändern                  |
| `admin`  | **Admin**          | zusätzlich die Partnerrechte der Kolleg:innen ändern |

Achtung: Das Partnerrecht `admin` und der Kontotyp `admin` sind 2 verschiedene Dinge. Ein Einzelmitglied
mit Partnerrecht `admin` sieht keine fremden Projekte.

**3. Teilnahme an einem Projekt** — Listen `base.owners` und `base.members` des [Projekts](../glossar.md#projekt):

- **Inhaber:innen** (`owners`, siehe [Projekt-Inhaber:in](../glossar.md#projekt-inhaberin)) verwalten das Projekt. Es handelt sich immer um Einzelaccounts.
- **Teilnehmer:innen** (`members`) arbeiten im Projekt. Teilnehmer:innen sind entweder Einzelaccounts oder Gruppenaccounts.

## Was welche Rolle darf

> Die Tabelle zeigt die wichtigsten Regeln. Die vollständige Liste pro Aktion steht auf der Seite
> [Berechtigungen](berechtigungen.md). Dieselben Regeln in Einfacher Sprache, pro Bereich und Rolle,
> stehen unter [Rollen und Berechtigungen](../05-nutzer-rollen-berechtigungen/rollen-und-berechtigungen.md).

| Aktion                                                                           | Wer darf                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Projekt ganz lesen                                                               | Inhaber:innen, Einzelmitglieder und Kontotyp `admin`. Andere Einzelmitglieder sehen es nur in Listen, als Zusammenfassung ohne Personen und Tabs. Gruppenkonten bekommen keine Tabs nur für Einzelmitglieder                                                    |
| Projekt anlegen                                                                  | Einzelmitglieder; wer anlegt, wird Inhaber:in. Gruppenkonten nie                                                                                                                                                                                                |
| Projekt ändern, löschen, Gruppenkonten verwalten                                 | nur Inhaber:innen — auch der Kontotyp `admin` nicht                                                                                                                                                                                                             |
| Board-Einträge schreiben und löschen (Antworten, Post-its, Beiträge, Kommentare) | Inhaber:innen und Einzelmitglieder, auch Gruppenkonten. Nicht in einem abgeschlossenen Projekt. Gruppenkonten nicht in Tabs nur für Einzelmitglieder, und sie löschen nur eigene Beiträge und Post-its. Ihre neuen Beiträge und Post-its sind immer unbestätigt |
| Moderieren: freigeben, Container-Einstellungen, Termine, 360-Video               | Inhaber:innen und Einzelmitglieder, **keine** Gruppenkonten                                                                                                                                                                                                     |
| Partner lesen                                                                    | eigener Partner; Tandempartner und alle anderen je nach Sichtbarkeit des Partners; Kontotyp `admin` alle; Gruppenkonten nur den eigenen                                                                                                                         |
| Partnerprofil ändern                                                             | eigener Partner mit Partnerrecht `editor` oder `admin`                                                                                                                                                                                                          |
| Partnerrechte ändern                                                             | Partnerrecht `admin` des Partners; der letzte Admin eines Partners lässt sich nicht herabstufen                                                                                                                                                                 |
| Fremdes Profil lesen                                                             | je nach `profileVisibility` der Person: eigener Partner, Tandempartner oder alle. Gruppenkonten sehen keine Profile                                                                                                                                             |
| Eigenes Profil ändern                                                            | jede Person, nur die Felder in `WRITABLE_FIELDS`                                                                                                                                                                                                                |
| Projektvorlagen lesen                                                            | jedes Konto                                                                                                                                                                                                                                                     |

Projektvorlagen ([Projektvorlage](../glossar.md#projektvorlage)) und alle Inhalte darin ändern nur Admins & Redaktion im Strapi-Admin-Panel.

## Permissions: Was der Start freischaltet

> Beim Start schaltet das CMS für die Rolle `authenticated` genau die Aktionen frei, die geprüft sind.
> Es schaltet nie etwas ab.

- `code/cms/src/bootstrap/setupPermissions.js` setzt bei jedem Start `enabled = true` für eine
  eigene, fest eingetragene Liste von Aktionen. Welche Aktionen geprüft sind, steht ein zweites
  Mal in `REVIEWED_ACTIONS` (`code/cms/src/features/permissions/reviewedActions.js`). Die
  Warnung unten und der Test vergleichen mit dieser zweiten Liste.
- **Es schaltet nie ab.** Ein Haken, den jemand im Strapi-Admin-Panel gesetzt hat, bleibt über jeden
  Neustart. Dafür schreibt der Start für jede freigeschaltete Aktion außerhalb von
  `REVIEWED_ACTIONS` eine Warnung ins Log: `UNREVIEWED PERMISSIONS ENABLED ON THE AUTHENTICATED ROLE`.
- **Die Rolle `public` verwaltet der Start nicht.** Eine frische Datenbank bringt dort die
  Standard-Haken von Strapi mit (`auth.callback`, `auth.register` …). Entferne sie im Strapi-Admin-Panel.
- Ein Test (`code/cms/tests/unit/bootstrap/setupPermissions.test.js`) prüft, dass die Liste in
  `setupPermissions.js` genau `REVIEWED_ACTIONS` freischaltet. Steht eine neue Aktion nur in einer
  der beiden Listen, schlägt er fehl. Ob jede Aktion eine Policy hat, prüft er nicht — dafür ist
  die Tabelle unter [Berechtigungen](berechtigungen.md#rolle-authenticated) da.

## Policies: Freischalten heißt nicht absichern

> Strapi legt von sich aus keine Policy an eine Route. Eine freigeschaltete Aktion ohne Policy darf jede angemeldete Person aufrufen.

- `createCoreRouter` setzt keine Policies. Custom-Routen mit `policies: []` auch nicht. Jede
  schreibende Route bekommt deshalb eine Policy, z. B. in
  `code/cms/src/api/protopractic/routes/protopractic.js`.
- **Eine Policy lehnt mit `return false` ab.** Das ergibt 403. Ein `throw` in einer Policy kommt als
  500 heraus.
- **Die Bausteine für Policies** liegen in `code/cms/src/features/policies/`.
  `protopractic-checks.js` kennt 2 verschiedene Regeln, und der Unterschied zählt:
    - **Verwalten** (ändern, löschen, Gruppenkonten): nur `base.owners` (`isProtopracticeOwner`).
    - **Inhalte schreiben** (Boards): `base.owners` **oder** `base.members`
      (`isProtopracticeParticipant`). Eine Regel nur für Inhaber:innen würde Gruppen von den
      Boards aussperren.
- **Kein Sonderrecht für den Kontotyp `admin`.** Er darf lesen, aber in fremden Projekten
  nichts schreiben — wie in der Web-App (`ProtopracticePOV.GuestSuperAdmin`). Support läuft über
  das Strapi-Admin-Panel.
- **Bei Konten zählt auch das Feld.** Das eigene Profil und die Partnerrechte ändern nur 2 Routen, jede
  mit Allowlist: `PUT /users/me` (`WRITABLE_FIELDS`) und `PUT /users/:id/school-edit-rights` (nur
  `{ schoolEditRights }`). Ein anderes Feld antwortet mit 400 und nennt das Feld. Gruppenkonten laufen
  über `/group-account` (siehe [Berechtigungen](berechtigungen.md#rolle-authenticated)).
- **Die Person kommt aus `ctx.state.user`, nie aus dem Body.** `POST /group-account` setzt z. B. die
  E-Mail des neuen Kontos auf die des aufrufenden Einzelmitglieds.
- **Ein Tab kennt sein Projekt nicht.** Die Baustein-Policies suchen es über
  `findProtopracticeForTab` (Tabs und Untertabs). Ein Tab einer Projektvorlage findet kein Projekt
  und ist damit gesperrt.

## Lesen: Scopes in den Controllern

> Lesende Routen haben keine Policy, sondern einen eigenen Controller. Er filtert, was die Person sehen darf, und kürzt, welche Felder sie bekommt.

- Die Regeln stehen pro Inhaltstyp in `services/readScope.js` (Projekt, Partner, Tab) und für
  Konten in `code/cms/src/features/policies/user-visibility.js`.
- **`populate` ist eine Allowlist** oder setzt der Controller selbst. Was nicht auf der Liste steht,
  fällt still weg. Für Projekte muss deshalb jeder neue Pfad in `fullProtopracticePopulate`
  (Web-App) auch in `PROTOPRACTICE_POPULATE` (CMS) stehen. Alle Listen dieser Art stehen in
  [Kopplung von Web-App und CMS](cms-kopplung.md).
- **Fremde Konten kommen gekürzt.** Jede Nutzerzeile einer Antwort läuft durch
  `stripUsersInResponse`: `email` nur mit Kontaktrecht (dazu `canContact`), keine
  Privatsphäre-Einstellungen.
- **Fremde Projekte in Listen** kommen als Zusammenfassung mit `isSummary: true`.
  `mapProtopractice` macht daraus leere Listen für Inhaber:innen, Einzelmitglieder und Tabs.
- Eine neue Relation von einem Inhaltstyp ohne Scope (z. B. `pp-template`, `language`) zu einem mit
  Scope braucht `"private": true` am Rückweg oder einen eigenen Controller. Sonst liefert Strapi die
  Daten über die Relation mit — am Scope vorbei.

## Zusammenspiel Web-App und CMS

> Die Web-App spiegelt die Regeln des CMS, um Knöpfe und Menüs auszublenden. Gilt eine Regel nur in der Web-App, gilt sie nicht.

| Regel in der Web-App                                            | Gegenstück im CMS                                   |
| --------------------------------------------------------------- | --------------------------------------------------- |
| `userIsPPAdmin` → `ProtopracticePOV.Admin`                      | `is-pp-owner`, `can-manage-group-account`           |
| `getUserContainerPermissions` (Admin, Member dürfen schreiben)  | `can-edit-block-content`                            |
| `canRemoveEntry` (Gruppenkonten löschen nur eigene Einträge)    | `mayRemoveEntry` in `block-content-access.js`       |
| Moderation nur für `Admin`- und `Member`-POV                    | `can-moderate-block-content`                        |
| `ProtopracticePOV.Preview` bei `isFinished` und Projektvorlagen | Baustein-Policies lehnen ab (`authorizeBlockWrite`) |
| `hasEditRights` und eigener Partner                             | `can-edit-school`                                   |
| `userCanViewSchool`                                             | `services/readScope.js` des Partners                |

Regeln für den Code der Web-App:

- **Server Actions prüfen keine Rechte vorab.** Die Session kennt nur die User-ID. Eine
  Vorab-Prüfung kostet eine zusätzliche Anfrage an `GET /users/me`. Das CMS lehnt die Anfrage ohnehin
  ab, und die Regel stünde doppelt da. Deshalb prüft die Web-App vorab nichts.
- **Server Actions, die schreiben, brauchen eine Session.** Sie holen das Token mit
  `requireCurrentUserToken()` (siehe [Tokens im Server-Code holen](anmeldung-und-session.md#tokens-im-server-code-holen)).
- **Die Identität kommt aus der Session, nie aus dem Formular.** `sendEmail` nimmt z. B. die
  absendende Person aus der Session und die empfangende als ID. Die E-Mail-Adresse löst das CMS auf.
  Darum braucht eine Kontaktanfrage auch das Recht, das Profil zu sehen: Antwortet
  `GET /users/:id` mit 404, geht keine E-Mail raus — auch wenn `allowedToContact` sie erlauben
  würde.
- **Keine Server Action gibt ein Token an den Browser.** Strapi antwortet auf Registrierung und
  neues Passwort mit `{ jwt, user }`. `createUser` und `resetUserPassword` melden nur, ob es
  geklappt hat.
- **Auch Übersetzen braucht eine Session.** Die Actions in `code/web/src/utils/translate.ts`, die
  DeepL aufrufen (`translateText`, `fetchAndTranslateLanguages`), lehnen ohne Anmeldung ab, damit
  niemand das DeepL-Kontingent ohne Konto aufbraucht. `setLanguageForUGC` und `getLanguageOfUGC`
  erkennen nur die Sprache eines Texts in der Web-App und rufen DeepL nicht auf.
- **Rechne mit fehlenden Feldern.** Fremde Konten haben oft keine `email`, Zusammenfassungen keine
  Personen. Die Domänentypen in `code/web/src/types/` markieren diese Felder als optional.
- **404 heißt oft „nicht erlaubt".** Die Detailseiten zeigen dann „nicht gefunden". Das ist so
  gewollt (siehe [Die Grenze ist das CMS](#die-grenze-ist-das-cms)).

## Uploads

> Wer eine Datei löschen oder verschieben darf, hängt am Ordner, in dem sie liegt. Der Name des Unterordners ist die Zuordnung.

Die Ordner heißen `profilePictures/<numerische userId>`, `schoolPictures/<documentId des Partnereintrags>`
und `protopracticesImages/<documentId des Projekts>` — nie nach einem Titel.
`code/cms/src/features/policies/upload-ownership.js` leitet daraus die Rechte ab. Hochladen prüft
`global::can-upload-file`, Löschen `global::can-delete-file`, Verschieben `can-move-files`.

**Lesen prüft niemand.** Die Policies regeln nur Hochladen, Löschen und Verschieben. Den Inhalt
einer Datei liefert das Upload-Plugin von Strapi mit dem lokalen Provider unter `GET /uploads/…`
ohne Anmeldung aus (`auth: false`). Die Web-App bindet diese Adressen direkt ein: Bilder über
`next/image` (`/_next/image` läuft nicht durch `proxy.ts`), Videos und Dokumente als rohe
CMS-Adresse. Die Adresse enthält den Dateinamen und 10 zufällige Hex-Zeichen. Sie lässt sich nicht
erraten, gilt aber für jede Person, die sie kennt. Was das für den Betrieb heißt, steht unter
[Hochgeladene Dateien sind öffentlich erreichbar](../05-nutzer-rollen-berechtigungen/rollen-und-berechtigungen.md#hochgeladene-dateien-sind-öffentlich-erreichbar).

## Wo liegt der Code?

| Was                                         | Datei                                                                | Symbol                                                                |
| ------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Geprüfte Aktionen der Rolle `authenticated` | `code/cms/src/features/permissions/reviewedActions.js`               | `REVIEWED_ACTIONS`                                                    |
| Freischalten beim Start                     | `code/cms/src/bootstrap/setupPermissions.js`                         | `bootstrapPermissions`                                                |
| Bausteine für Policies                      | `code/cms/src/features/policies/protopractic-checks.js`              | `isProtopracticeOwner`, `isProtopracticeParticipant`                  |
| Regel der Baustein-Policies                 | `code/cms/src/features/policies/block-content-access.js`             | `authorizeBlockWrite`                                                 |
| Schreibwege für Konten                      | `code/cms/src/extensions/users-permissions/strapi-server.js`         | `USER_WRITE_ROUTES`                                                   |
| v4-Antwortformat abschalten                 | `code/cms/src/middlewares/ignore-v4-response-format.js`              | –                                                                     |
| Jede Aktion mit ihrer Absicherung           | [Berechtigungen](berechtigungen.md)                                  | –                                                                     |
| Rollen in der Web-App                       | `code/web/src/utils/protopractices.ts`, `code/web/src/utils/user.ts` | `getProtopracticePOV`, `getUserContainerPermissions`, `hasEditRights` |
| Kontotyp und Partnerrecht (Web-App)         | `code/web/src/types/User/domain/user.ts`                             | `AccountType`, `SchoolEditRights`                                     |

## Rezept: Neuer Endpunkt im CMS

1. Leg die Route an und trag die Policy ein, z. B. `policies: ['api::<typ>.<policy>']` in
   `code/cms/src/api/<typ>/routes/<typ>.js`.
2. Schreib die Policy unter `code/cms/src/api/<typ>/policies/`. Nutze die Funktionen aus
   `protopractic-checks.js`, lehne mit `return false` ab und schreib bei Ablehnung eine Logzeile
   mit der ID.
3. Schreib einen Unit-Test für die Policy unter `code/cms/tests/unit/api/<typ>/`. Fall ohne
   `ctx.state.user` nicht vergessen.
4. Trag die Aktion in `REVIEWED_ACTIONS` ein.
5. Schalte sie in `code/cms/src/bootstrap/setupPermissions.js` frei. Ohne diesen Schritt schlägt
   `setupPermissions.test.js` fehl.
6. Trag sie mit ihrer Policy in die Tabelle auf der Seite
   [Berechtigungen](berechtigungen.md#rolle-authenticated) ein.
7. Trag den Endpunkt in `enum Endpoint` in `code/web/constants.ts` ein.
8. Ergänze in derselben Datei den `case` in `getStrapiEndpoint`. Fehlt er, meldet `tsc` einen
   Fehler (`assertUnreachable`).
9. Schreib die Funktion unter `code/web/src/api/<entity>/`. Hol das Token mit
   `requireCurrentUserToken()`.
10. Blende Bedienelemente in der Web-App mit derselben Regel aus, die die Policy prüft.
11. Prüfen: `npm test` im CMS. Starte das CMS neu — im Log steht keine Warnung zu
    `UNREVIEWED PERMISSIONS`. Ruf den Endpunkt einmal als Person auf, die ihn darf (2xx), und
    einmal als Person, die ihn nicht darf (403).

## Fallen

- **Aktion freigeschaltet, aber ohne Policy** — Was passiert: Jede angemeldete Person kann die
  Aktion aufrufen, auf jedem Datensatz. Kein Test schlägt fehl. Warum: `createCoreRouter` und
  `policies: []` prüfen nichts. Was tun: Erst die Policy, dann freischalten — siehe
  [Rezept](#rezept-neuer-endpunkt-im-cms).
- **`throw` in einer Policy** — Was passiert: Das CMS antwortet mit 500 statt 403. Warum: Strapi
  wertet nur den Rückgabewert als Ablehnung. Was tun: `return false`.
- **IDs mit `===` vergleichen** — Was passiert: Die Policy lehnt immer ab. Warum: Die ID aus der
  Datenbank ist eine Zahl, die aus der URL ein String. Was tun: Beide Seiten vorher in Strings
  umwandeln.
- **400 beim Populieren von Personen** — Was passiert: Jede Anfrage, die `owners`, `members` oder
  Autor:innen populiert oder danach filtert, scheitert mit 400. Warum: Strapi prüft vor dem Populieren einer
  Relation zu Konten die Permission `user.find`. Was tun: `user.find` freigeschaltet lassen. Die
  Route `GET /users` selbst antwortet trotzdem mit 403.
- **Stock-`update` nimmt `populate` aus der Query** — Was passiert: Die Antwort enthält Daten am
  Scope vorbei. Warum: Der Core-Controller wertet die Query auch beim Schreiben aus. Was tun: Wie in
  den Controllern von Projekt und Partner `ctx.query = {}` setzen, bevor `super.update` läuft.
- **Filter über `ctx.query` setzen** — Was passiert: Eine Liste mit mehr als 100 Einträgen oder eine
  leere Liste fällt weg, der Read läuft ohne Scope. Warum: Strapi parst die Query mit
  `arrayLimit: 100`. Was tun: Scopes über `findWithScope`
  (`code/cms/src/features/queries/findWithScope.js`) anhängen.
- **Haken im Strapi-Admin-Panel gesetzt** — Was passiert: Die Aktion bleibt nach jedem Neustart frei,
  auch wenn sie in keiner der beiden Listen steht. Warum: Der Start schaltet nur an, nie ab. Was
  tun: Auf die Warnung `UNREVIEWED PERMISSIONS ENABLED ON THE AUTHENTICATED ROLE` im Log achten und
  den Haken entfernen.
- **Admin-Route unter `src/api/*/routes/`** — Was passiert: Die Route läuft als Content-API, nicht
  als Admin-Route. Warum: Strapi macht jede Route aus diesen Dateien zur Content-API, egal was dort
  steht. Was tun: Admin-Routen in `code/cms/src/index.js` mit `type: 'admin'` anmelden.

## KI-Prompts

```text
Lies zuerst docs/de/10-entwicklung/sicherheit.md und docs/de/10-entwicklung/berechtigungen.md.
Lege im CMS den Endpunkt <METHOD> <pfad> für <zweck> an. Erlaubt ist er für <regel, z. B.
Einzelmitglieder des Projekts ohne Gruppenkonten>. Folge dem Rezept „Neuer Endpunkt im CMS":
Policy mit Test, REVIEWED_ACTIONS, setupPermissions.js, berechtigungen.md, dann Endpoint und
Server Action in der Web-App.
```

## Siehe auch

- [Anmeldung und Session](anmeldung-und-session.md) — wie das JWT entsteht, das das CMS hier prüft.
- [Architektur](architektur.md) — wie Anfragen von der Web-App ins CMS laufen.
- [Domänenmodell](../00-ueberblick/domaenenmodell.md) — Projekt, Partner, Tab und ihre
  Relationen.

## TODO

**Vor dem Release:**

- [ ] „Uploads": nach `06-uploads-und-bilder/` umziehen, sobald es das Kapitel gibt, und hier nur
      einen Satz mit Link lassen.
- [ ] Die alte Datei `docs/security.md` im Repo `smasch-fe` durch einen Link auf diese Seite
      ersetzen. Die akzeptierten Risiken dort bleiben intern und kommen nicht in die Doku.

**Zu prüfen:**

- [ ] „Zusammenspiel Web-App und CMS", Übersetzen braucht eine Session: Der Grund
      (DeepL-Kontingent) ist abgeleitet, nicht belegt. Gelesen in `translate.ts`
      (`getCurrentUserToken`).
