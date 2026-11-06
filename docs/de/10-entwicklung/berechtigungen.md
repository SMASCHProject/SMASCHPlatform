# Berechtigungen

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Diese Seite ist das Nachschlagewerk zu den Rechten im CMS. Sie listet jede Aktion, die das CMS
freischaltet, und sagt, was sie absichert: eine Policy, ein eigener Controller oder ein Grund,
warum es keinen Schutz braucht. Wie Rollen, Permissions und Policies zusammenspielen, erklärt die
Seite [Rechte und Policies](sicherheit.md). Lies sie zuerst. Was die Regeln für die Nutzer:innen
bedeuten, zeigt [Rollen und Berechtigungen](../05-nutzer-rollen-berechtigungen/rollen-und-berechtigungen.md).

## Rolle `authenticated`

> Jede Aktion in dieser Tabelle steht in `REVIEWED_ACTIONS`. Der Start des CMS schaltet sie frei,
> aber aus einer eigenen Liste in `setupPermissions.js`. Ein Test hält beide Listen gleich. Eine
> neue Aktion braucht deshalb alle 4 Stellen im selben Merge Request: die Policy,
> `REVIEWED_ACTIONS`, `setupPermissions.js` und diese Tabelle.

| Inhaltstyp                               | Aktionen                                                                                                      | Absicherung                                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `api::protopractic`                      | find, findOne                                                                                                 | Controller, siehe [Projekte lesen](#projekte-lesen)                                                             |
|                                          | create                                                                                                        | `can-create`                                                                                                    |
|                                          | update                                                                                                        | `is-pp-owner` + `can-update`                                                                                    |
|                                          | delete                                                                                                        | `is-pp-owner`                                                                                                   |
| `api::tab`                               | find                                                                                                          | Controller, siehe [Tabs lesen](#tabs-lesen)                                                                     |
| `api::pp-template`                       | find, findOne                                                                                                 | keine: redaktionelle Inhalte ohne Personendaten                                                                 |
| `api::building-block`                    | postAnswer, postPostit, deletePostit, postPost, deletePost, postComment                                       | `can-edit-block-content`; Gruppenkonten löschen nur eigene Beiträge und Post-its und speichern neue unbestätigt |
|                                          | approvePost, approvePostit, addMeeting, updateMeeting, deleteMeeting, upload360Video, die 3 Settings-Aktionen | `can-moderate-block-content`: keine Gruppenkonten                                                               |
| `api::school`                            | find, findOne                                                                                                 | Controller, siehe [Partner lesen](#partner-lesen)                                                               |
|                                          | update                                                                                                        | `can-edit-school`                                                                                               |
| `api::pupil-group`                       | createAccounts                                                                                                | `can-create-group-accounts`                                                                                     |
|                                          | update, delete                                                                                                | `can-manage-group-account`                                                                                      |
|                                          | usernamesTaken                                                                                                | `can-check-usernames`                                                                                           |
| `api::filemover`                         | moveFilesToFolder                                                                                             | `can-move-files`                                                                                                |
| `api::language`, `api::subject`          | find, findOne                                                                                                 | keine: Stammdaten                                                                                               |
| `api::faq`, `api::contact`               | find, findOne                                                                                                 | keine: öffentliche Inhalte                                                                                      |
| `api::imprint-text`, `api::privacy-text` | find                                                                                                          | keine: öffentliche Inhalte                                                                                      |
| `plugin::upload`                         | upload                                                                                                        | `global::can-upload-file`                                                                                       |
|                                          | destroy                                                                                                       | `global::can-delete-file`                                                                                       |
| `plugin::users-permissions` auth         | changePassword                                                                                                | `global::can-change-password`: keine Gruppenkonten                                                              |
|                                          | emailConfirmation, forgotPassword, resetPassword, sendEmailConfirmation                                       | Standard von Strapi                                                                                             |
|                                          | getSessions, logout, revokeSession                                                                            | Standard von Strapi. Im JWT-Modus, in dem das CMS läuft, antworten sie mit 404                                  |
| `plugin::users-permissions` user         | find                                                                                                          | Die Route antwortet mit 403. Freigeschaltet, weil Strapi die Permission vor jedem Populieren prüft              |
|                                          | findOne, me                                                                                                   | Controller, siehe [Konten lesen](#konten-lesen)                                                                 |
|                                          | updateMe                                                                                                      | nur das eigene Konto (ID aus der Session), nur die Felder in `WRITABLE_FIELDS`, sonst 400                       |
|                                          | setSchoolEditRights                                                                                           | `global::can-set-school-edit-rights`; Body nur `{ schoolEditRights }`                                           |

Warum `user.find` freigeschaltet bleiben muss, steht unter den
[Fallen in Rechte und Policies](sicherheit.md#fallen) („400 beim Populieren von Personen").

## Nie ohne Policy freischalten

> Diese Aktionen bringt Strapi mit. Die meisten haben keine Policy: Ist der Haken gesetzt, darf
> jede angemeldete Person sie auf jedem Datensatz aufrufen. Bleibt der Haken im
> Strapi-Admin-Panel aus, sind sie gesperrt. `user.update`, `user.count` und `tab.findOne`
> antworten auch mit Haken mit 403, weil das CMS ihren Controller ersetzt.

| Aktion                                                             | Warum                                                                                       |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `users-permissions` `role.*`                                       | `updateRole` schreibt die Rechte jeder Rolle aus dem Body; `find` und `findOne` zeigen alle |
| `user.update`                                                      | Der Controller antwortet mit 403. Das Standard-`PUT /users/:id` hat keine Policy            |
| `user.create`, `user.destroy`                                      | legen ein Konto mit beliebiger Rolle an oder löschen jedes Konto                            |
| `user.count`                                                       | Der Controller antwortet mit 403. Die Web-App ruft `GET /users/count` nie auf               |
| `school.create`, `school.delete`                                   | keine Policy; für einen Partner, der noch nicht existiert, gibt es keinen „eigenen Partner" |
| `tab` create, update, delete; `pp-template` create, update, delete | keine Policies; Inhalte von Tabs schreiben nur die Routen der Bausteine                     |
| `tab.findOne`                                                      | Der Controller antwortet mit 403. Die Web-App liest nie einen einzelnen Tab                 |

## Admin-Routen

> Diese Routen meldet `code/cms/src/index.js` mit `type: 'admin'` an. Sie brauchen ein Token des
> Strapi-Admin-Panels, und es gelten die Rollen des Strapi-Admin-Panels.

| Route                         | Recht im Strapi-Admin-Panel (Content Manager)     |
| ----------------------------- | ------------------------------------------------- |
| `POST /pp-template/newLocale` | `explorer.create` auf `pp-template` und auf `tab` |
| `POST /tab-copy/to-locales`   | `explorer.update` auf `tab`                       |

In „Users & Permissions" tauchen `pp-template.newLocale` und `tab-copy.copyToLocales` nicht auf.
Strapi listet dort nur Aktionen, die eine Route in der Content-API haben.

## Lesende Routen

> Jeder lesende Endpunkt mit Scope ist ein eigener Controller um den von Strapi. Die Regeln stehen
> pro Inhaltstyp in `services/readScope.js`, für Konten in
> `code/cms/src/features/policies/user-visibility.js`.

Für alle gilt:

- Ein Datensatz, den die Person nicht sehen darf, antwortet mit **404, nicht 403**.
- Eine Anfrage ohne `ctx.state.user` (also mit dem API-Token) bekommt 403, außer es steht unten
  anders.
- Den Header `Strapi-Response-Format: v4` verwirft die Middleware
  `global::ignore-v4-response-format`. Im v4-Format liegen die Felder unter `attributes`, und die
  Scopes der Controller fänden nichts zu kürzen.
- `populate` ist eine Allowlist oder setzt der Controller selbst. `filters` und `sort` dürfen keine
  Spalte eines Kontos nennen außer `id` und `documentId` (sonst 400).
- Jede Zeile eines Kontos in der Antwort läuft durch `stripUsersInResponse`.

### Konten lesen

- `GET /users/:id` antwortet mit 404, wenn die `profileVisibility` des Kontos die Person nicht
  erreicht (eigener Partner, Tandempartner in beide Richtungen, alle). Gruppenkonten sehen keine
  Profile und haben keins.
- Ein fremdes Konto bekommt das Feld `canContact` (`true` oder `false`), außer es ist ein
  Gruppenkonto. `email` ist nur dabei, wenn `canContact` `true` ist. `schoolEditRights` gibt es nur
  innerhalb des eigenen Partners. Nie dabei sind
  `provider`, `confirmed`, `blocked`, `hasSeenWelcome`, `allowedToContact`, `profileVisibility` und
  `role`.
- `filters`, `fields` und `sort` fallen weg. Strapi verknüpft die ID per UND mit dem `where` der
  Anfrage. Ohne diese Regel antwortete die Route auf einen Filter wie
  `filters[email][$startsWith]=a` je nach Treffer mit 200 oder 404 — so ließe sich jede Spalte
  erraten.
- `GET /users` und `GET /users/count` antworten mit 403.

### Projekte lesen

- Inhaber:innen, Mitglieder und der Kontotyp `admin` lesen ein Projekt ganz. Andere
  Einzelmitglieder bekommen es nur in Listen, als Zusammenfassung (`isSummary: true`: Titel, Projektvorlage,
  Partner ohne Mitglieder). `findOne` antwortet ihnen mit 404. Gruppenkonten bekommen nur ihr
  eigenes.
- Gruppenkonten bekommen in `tabs` keine Tabs nur für Einzelmitglieder, keine Untertabs darunter und
  keine Untertabs mit eigenem Flag — auf jeder Ebene, die `PROTOPRACTICE_POPULATE` erreicht
  (`findTeachersOnlyTabIds`, `stripTabs`).
- `PUT /protopractics/:id` ignoriert die Query. So kann das Standard-`update` nicht an der
  Allowlist vorbei populieren.

### Tabs lesen

- `find` liefert die Tabs der Projekte, an denen die Person teilnimmt, und alle Tabs von
  Projektvorlagen. Für den Kontotyp `admin` gilt kein Scope.
- Gruppenkonten bekommen keine Tabs mit `isTeachersOnly` und keine Untertabs darunter. Ist das
  Flag in irgendeiner Sprachversion gesetzt, gilt es für alle.
- `populate` kommt immer aus dem Baustein-Register. Was die Anfrage schickt, ignoriert der
  Controller.
- Die Routen der Bausteine lehnen Gruppenkonten in solchen Tabs ebenfalls ab (`isTeachersOnlyTab`
  in `code/cms/src/api/tab/services/readScope.js`). Ihre Antworten laufen auch durch
  `stripUsersInResponse` (`code/cms/src/features/building-blocks/tabStore.js`).

### Partner lesen

- Einzelmitglieder lesen ihren eigenen Partner, Tandempartner (in beide Richtungen) mit
  `profileVisibility` `school_and_tandem` oder `everybody` und jeden Partner mit `everybody`. Der
  Kontotyp `admin` liest alle, Gruppenkonten nur den eigenen.
- Das API-Token darf nur `find` und bekommt nur `documentId` und `name` — für die Partnerliste der
  Registrierung.
- `PUT /schools/:id` ignoriert die Query, wie `PUT /protopractics/:id`.
- Ein Partner in der Antwort auf ein Konto (`school`, `school.tandemSchools`), den die Person
  nicht lesen darf, kommt gekürzt: nur `id`, `documentId`, `name` und `profileVisibility`.

## API-Token

> Das API-Token muss vom Typ **Benutzerdefiniert** sein. Es darf genau die Aktionen, die Seiten ohne Anmeldung
> brauchen — nicht mehr.

Warum ein Token mit vollem Zugriff gefährlich ist, steht unter
[Wer mit dem CMS spricht](sicherheit.md#wer-mit-dem-cms-spricht). Die Web-App holt das Token mit
`requireApiToken()` oder `getSessionOrApiToken()` (siehe
[Tokens im Server-Code holen](anmeldung-und-session.md#tokens-im-server-code-holen)).

| Aktion                                      | Aufrufer in der Web-App                                       |
| ------------------------------------------- | ------------------------------------------------------------- |
| `auth.callback`                             | `loginWithCredentials`                                        |
| `auth.register`                             | `createUser`                                                  |
| `auth.forgotPassword`, `auth.resetPassword` | `onUserForgotPassword`, `resetUserPassword` (`updateUser.ts`) |
| `auth.emailConfirmation`                    | `confirmEmailAddress`                                         |
| `auth.sendEmailConfirmation`                | `sendConfirmationEmail`; ohne Bestätigung kein Login          |
| `school.find`                               | `fetchSignupSchools`                                          |
| `imprint-text.find`                         | `fetchImprintText`                                            |
| `privacy-text.find`                         | `fetchPrivacyText`                                            |

## Rolle `public`

Die Rolle `public` ist leer. Jede Aktion, die dort freigeschaltet ist, ist ein Fehler.
`setupPermissions.js` verwaltet die Rolle nicht. Eine frische Datenbank bringt die Standard-Haken
von Strapi mit: `auth.callback`, `auth.register`, `auth.connect`, `auth.refresh`,
`auth.forgotPassword`, `auth.resetPassword`, `auth.emailConfirmation` und
`auth.sendEmailConfirmation`. Entferne sie im Strapi-Admin-Panel.

## Was die Tests absichern

> Die Tests prüfen, dass Rechte und Policies verdrahtet sind. Ob jede freigeschaltete Aktion
> abgesichert ist, prüft kein Test — dafür ist die Tabelle oben da.

| Test (unter `code/cms/tests/unit/`)                                 | Prüft                                                                                   |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `bootstrap/setupPermissions.test.js`                                | Die Liste in `setupPermissions.js` schaltet genau `REVIEWED_ACTIONS` frei               |
| `policies/api-token.test.js`                                        | Jede Policy (aus dem Dateisystem gesucht) lehnt eine Anfrage ohne `ctx.state.user` ab   |
| `extensions/users-permissions.test.js`, `extensions/upload.test.js` | Die Policies hängen an ihren Routen. Fehlt eine geschützte Route, startet das CMS nicht |
| `policies/can-upload-file.test.js`, `config/plugins.test.js`        | Erlaubte Upload-Typen und die Deny-Liste für SVG, HTML, XML und JS                      |
| `api/private-relations.test.js`                                     | Die privaten Rückwege von Relationen, gegen den echten Validator von Strapi             |
| `api/building-block/routes.test.js`                                 | Welche Route der Bausteine welche der 2 Policies trägt                                  |
| `api/building-block/pupil-group-entries.test.js`                    | Gruppenkonten löschen nur eigene Beiträge und Post-its und speichern neue unbestätigt   |
| `register.test.js`                                                  | Die Admin-Routen sind als `admin` angemeldet und haben ihre Policies                    |

## Wo liegt der Code?

| Was                                         | Datei                                                        | Symbol                 |
| ------------------------------------------- | ------------------------------------------------------------ | ---------------------- |
| Geprüfte Aktionen der Rolle `authenticated` | `code/cms/src/features/permissions/reviewedActions.js`       | `REVIEWED_ACTIONS`     |
| Freischalten beim Start                     | `code/cms/src/bootstrap/setupPermissions.js`                 | `bootstrapPermissions` |
| Admin-Routen                                | `code/cms/src/index.js`                                      | `register`             |
| Lese-Scopes                                 | `code/cms/src/api/<typ>/services/readScope.js`               | –                      |
| Lese-Scope für Konten                       | `code/cms/src/features/policies/user-visibility.js`          | –                      |
| Schreibwege für Konten                      | `code/cms/src/extensions/users-permissions/strapi-server.js` | `USER_WRITE_ROUTES`    |
| Erlaubte Upload-Typen                       | `code/cms/src/features/uploads/upload-types.js`              | –                      |

## Siehe auch

- [Rechte und Policies](sicherheit.md) — das Rollenmodell und wie du einen neuen Endpunkt
  absicherst.
- [Anmeldung und Session](anmeldung-und-session.md) — woher JWT und API-Token kommen.

## TODO

**Vor dem Release:**

- [ ] Die alte Datei `docs/permissions.md` im Repo `smasch-cms` durch einen Link auf diese Seite
      ersetzen.

**Zu prüfen:**

- [ ] „Rolle `authenticated`", getSessions, logout, revokeSession: antworten im JWT-Modus mit 404.
      Übernommen aus `smasch-cms/docs/permissions.md`; nicht in einem echten Request gesehen.
- [ ] „Rolle `public`": die Liste der Standard-Haken auf einer frischen Datenbank nachsehen.
