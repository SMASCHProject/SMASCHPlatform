# Anmeldung und Session

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Wer die Plattform nutzen will, meldet sich zuerst an. Die Web-App prüft dann bei jeder Seite,
ob du angemeldet bist. Dafür merkt sie sich deine Anmeldung in einem Cookie, einer kleinen Datei
im Browser. Diese Seite zeigt den Ablauf zwischen Web-App und CMS sowie die Seiten ohne Anmeldung.
Was angemeldete Personen dürfen, steht auf der Seite [Rechte und Policies](sicherheit.md).

## Der Weg einer Anmeldung

> Die Web-App prüft kein Passwort selbst. Sie reicht die Zugangsdaten an das CMS weiter und
> speichert, was das CMS zurückgibt, in einem verschlüsselten Cookie.

```mermaid
sequenceDiagram
  participant B as Browser (LoginScreen)
  participant A as Auth.js (Web-App)
  participant C as CMS
  B->>A: signIn('email-login' | 'username-login')
  A->>C: POST /api/auth/local mit API-Token
  C-->>A: { jwt, user }
  A->>A: jwtCallback: id + Strapi-JWT ins Cookie
  A-->>B: Session-Cookie (verschlüsselt)
  B->>B: router.replace(from oder Startseite)
```

Das Diagramm zeigt die Anmeldung: Der Browser ruft Auth.js auf, Auth.js meldet die Person mit dem
[API-Token](../glossar.md#api-token) am CMS an und legt das Ergebnis im [Session](../glossar.md#session)-Cookie ab.

- **Auth.js** ist das Paket `next-auth` in Version 5. Es läuft in der Web-App auf dem Server, die
  Routen dafür liegen unter `/api/auth/*`.
- **2 Credentials-Provider**, die sich nur im Feldnamen unterscheiden: `email-login` für
  Einzelmitglieder (Kachel **Partnermitglied**) und `username-login` für
  [Gruppenkonten](../glossar.md#gruppenkonto) (Kachel **Gruppenaccount**). Strapi nimmt beides
  als `identifier` an.
- **Der Login selbst läuft mit dem API-Token**, nicht anonym. Die Rolle `public` im CMS ist leer
  (siehe [Rechte und Policies](sicherheit.md#wer-mit-dem-cms-spricht)).
- **Nicht bestätigte E-Mail:** Antwortet das CMS mit „email is not confirmed", erzeugt der Provider
  den Fehler `UnconfirmedError`. Der `LoginScreen` erkennt den Fall am Code `LoginError.Unconfirmed` und zeigt
  einen eigenen Hinweis.
- **Nach dem Login** leitet der `LoginScreen` auf die Seite im Parameter `from` weiter. Fehlt er,
  landen Einzelmitglieder auf der Startseite und Gruppenkonten auf **Projekte**.

## Zwei Tokens, ein Cookie

> Im Spiel sind 2 verschiedene [JWTs](../glossar.md#jwt): das Session-Cookie von Auth.js und das JWT des CMS. Das
> zweite steckt im ersten. Der Browser bekommt keines davon zu lesen.

| Was                      | Wer stellt es aus | Lebensdauer                                    | Wer liest es                                              |
| ------------------------ | ----------------- | ---------------------------------------------- | --------------------------------------------------------- |
| Session-Cookie (Auth.js) | Web-App           | 1 Tag, verlängert sich bei jedem Session-Abruf | nur der Server der Web-App (verschlüsselt mit `SECRET`)   |
| Strapi-JWT               | CMS               | 25 Stunden, fest (`jwt.expiresIn`)             | das CMS, bei jeder Anfrage im `Authorization`-Header      |
| Client-Session           | Web-App           | wie das Cookie                                 | Browser über `/api/auth/session`, enthält nur die User-ID |

- `jwtCallback` legt beim Login `{ id, jwt }` in das Cookie. `sessionCallback` baut daraus die
  Client-Session und gibt **nur die User-ID** heraus. Die Typen dafür stehen in
  `code/web/src/types/next-auth.d.ts`.
- Server-Code liest das Strapi-JWT über `getToken()` in `authSession.ts`. `getToken()` umgeht den
  `sessionCallback` und sieht deshalb das ganze Cookie.
- `authSession.ts` und `requestToCMS.ts` importieren `server-only`. Ein Import aus einer Client
  Component bricht den Build.
- **Der Cookie-Name hängt an `NEXTAUTH_URL`:** bei `https://` heißt das Cookie
  `__Secure-authjs.session-token`, sonst `authjs.session-token`. Der Name ist zugleich das Salz der
  Verschlüsselung. Deshalb legt `sessionCookie.ts` ihn einmal fest, für Schreiben und Lesen.

<details>
<summary>Technische Details: Was passiert, wenn das Strapi-JWT zuerst abläuft</summary>

Auth.js verlängert das Session-Cookie bei jedem Abruf von `/api/auth/session` um einen weiteren
Tag. Das Strapi-JWT im Cookie verlängert sich dabei nicht. Wer die SMASCH-Plattform länger als 25 Stunden ohne
neue Anmeldung offen hat, hat also eine gültige Session mit einem abgelaufenen Strapi-JWT.

Das fängt `useCurrentUser` ab: `fetchCurrentUser` bekommt von `GET /users/me` eine 401 und meldet
`sessionExpired`. Der Hook ruft dann `logout()` auf. Danach leitet der Proxy auf den Login weiter.

</details>

## Tokens im Server-Code holen

> Jede Anfrage an das CMS braucht ein Token. Welches, hängt davon ab, ob die Anfrage auch ohne
> Anmeldung funktionieren muss. Die Tabelle unten zeigt, welcher der 4 Helfer bei fehlender
> Anmeldung einen Fehler wirft.

| Helfer                      | Datei            | Wann                                                                                               |
| --------------------------- | ---------------- | -------------------------------------------------------------------------------------------------- |
| `requireCurrentUserToken()` | `authSession.ts` | Server Actions, die nur angemeldet Sinn ergeben. Erzeugt den Fehler `NotAuthenticatedError`        |
| `getCurrentUserToken()`     | `authSession.ts` | Wenn „nicht angemeldet" ein normaler Fall ist, z. B. `fetchCurrentUser`                            |
| `getSessionOrApiToken()`    | `authSession.ts` | Seiten, die mit und ohne Anmeldung laufen (Impressum, Datenschutz, E-Mail-Bestätigung)             |
| `requireApiToken()`         | `apiToken.ts`    | Anfragen ohne Session: Login, Registrierung, Passwort zurücksetzen, Partnerliste der Registrierung |

Ein leeres Token (`Authorization: Bearer `) liefe im CMS als Rolle `public`. Die ist leer, und das
CMS antwortet mit einem Fehler, der nicht auf die Ursache zeigt.

Die User-ID der angemeldeten Person liefert `getCurrentUserId()` auf dem Server und `useUserId()`
im Client. Alles Weitere über die Person (Name, Partner, Kontotyp) kommt aus dem CMS über
`useCurrentUser` bzw. `fetchCurrentUser` — die Session kennt es nicht.

## Geschützte Seiten: `proxy.ts`

> Jede Seitenanfrage läuft durch `proxy.ts`. Dort entscheidet die Web-App 2 Dinge: Darf die Person
> die Seite ohne Anmeldung sehen? Und in welcher Sprache erscheint sie?

```mermaid
flowchart LR
  A[Anfrage] --> M{matcher:<br/>/api, /_next, Datei?}
  M -->|ja| X[kein Proxy]
  M -->|nein| P{öffentliche Seite?}
  P -->|ja| I[withI18n]
  P -->|nein| S{Session mit User-ID<br/>und nicht abgelaufen?}
  S -->|ja| I
  S -->|nein| L[Weiterleitung /login?from=…]
```

Das Diagramm zeigt die Prüfungen im Proxy: Dateien und API-Routen überspringt er, öffentliche
Seiten lässt er durch, alle anderen brauchen eine gültige Session.

- `proxy.ts` ist die Middleware. Next 16 hat die Datei-Konvention von `middleware.ts` in `proxy.ts`
  umbenannt. Die Logik steckt in `code/web/src/middlewares/`.
- **Öffentliche Seiten** stehen in `publicPages` in `withAuthorization.ts`: Registrierung, Login,
  E-Mail-Bestätigung, Passwort zurücksetzen, Datenschutz und Impressum. Der Abgleich gilt mit und
  ohne Sprachpräfix (`/login`, `/en/login`).
- **Die Sprache** setzt `withI18n` (die Middleware von `next-intl`). Sie läuft erst, wenn die
  Anmeldung geprüft ist.
- **Nach der Anmeldung zurück:** Der Proxy hängt Pfad und Query als `from` an `/login`. So öffnet
  ein QR-Code (`?tab=<documentId>&subtab=<documentId>`) nach der Anmeldung den richtigen Tab. Den
  Anker (`#…`) bekommt der Server nie zu sehen, er geht verloren. `LoginScreen` leitet nur auf ein
  Ziel derselben Origin weiter (`toSafeRedirect` in `code/web/src/utils/redirect.ts`). Sonst wäre
  `/login?from=https://…` ein Open Redirect.
- **Der Proxy prüft nur, ob jemand angemeldet ist.** Ob die Person einen bestimmten Datensatz sehen
  oder ändern darf, entscheidet das CMS. Das steht auf der Seite
  [Rechte und Policies](sicherheit.md).

## Abmelden

> `logout()` ruft `signOut` von Auth.js auf. Auth.js löscht das Session-Cookie. Beim CMS gibt es
> nichts abzumelden — das Strapi-JWT verfällt nach seiner Lebensdauer.

Die Web-App meldet an 4 Stellen ab:

- im `ProfileMenu` auf Klick,
- im `ProfileMenu` automatisch, wenn `useCurrentUser` den Status `unauthenticated` meldet,
- in `useCurrentUser` selbst, wenn das Strapi-JWT abgelaufen ist (siehe oben),
- im `LinearStepper` (die Schritt-Dialoge über `ModalStepper`): Ist die Session abgelaufen, meldet
  er beim Klick auf Weiter oder Absenden ab, statt den Schritt auszuführen
  (`useIsSessionExpired`).

## Konfiguration

> 3 Umgebungsvariablen steuern die Anmeldung. Fehlt eine, scheitert der Login oder jede Session ist
> sofort ungültig.

| Variable           | Wofür                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| `SECRET`           | Verschlüsselt das Session-Cookie. Ändert sich der Wert, sind alle Sessions ungültig               |
| `NEXTAUTH_URL`     | Die öffentliche Adresse der Web-App. Entscheidet über den Cookie-Namen (`https://` → `__Secure-`) |
| `STRAPI_API_TOKEN` | Das API-Token für Anfragen ohne Session. Muss im CMS ein Token vom Typ **Benutzerdefiniert** sein |

Warum das API-Token vom Typ **Benutzerdefiniert** sein muss, steht unter
[Wer mit dem CMS spricht](sicherheit.md#wer-mit-dem-cms-spricht). Die Vorlage für alle Variablen
liegt in `code/web/.env.example`. Wie du sie lokal setzt und das API-Token anlegst, steht in
[CMS lokal einrichten](cms-einrichten.md#api-token-für-die-web-app).

## Wo liegt der Code?

| Was                                    | Datei                                             | Symbol                                       |
| -------------------------------------- | ------------------------------------------------- | -------------------------------------------- |
| Auth.js-Konfiguration und Provider     | `code/web/src/auth/auth.config.ts`                | `auth`, `signIn`, `credentialsLogin`         |
| Login am CMS                           | `code/web/src/auth/loginWithCredentials.ts`       | `loginWithCredentials`                       |
| Was ins Cookie und in die Session geht | `code/web/src/auth/authCallbacks.ts`              | `jwtCallback`, `sessionCallback`             |
| Tokens im Server-Code                  | `code/web/src/auth/authSession.ts`, `apiToken.ts` | `requireCurrentUserToken`, `requireApiToken` |
| Öffentliche Seiten und Weiterleitung   | `code/web/src/middlewares/withAuthorization.ts`   | `publicPages`, `withAuthorization`           |
| Login-Oberfläche                       | `code/web/src/screens/login/LoginScreen.tsx`      | `LoginScreen`                                |
| Abgelaufenes Strapi-JWT erkennen       | `code/web/src/hooks/useUser.ts`                   | `useCurrentUser`                             |
| Lebensdauer des Strapi-JWT (CMS)       | `code/cms/config/plugins.js`                      | `jwt.expiresIn`                              |

## Rezept: Eine neue öffentliche Seite

1. Trag die Route in `ROUTES` in `code/web/constants.ts` ein.
2. Nimm sie in `publicPages` in `code/web/src/middlewares/withAuthorization.ts` auf.
3. Ergänze den Fall in `code/web/src/middlewares/withAuthorization.test.ts`.
4. Lädt die Seite Daten aus dem CMS, hol das Token in der Funktion unter `code/web/src/api/` mit
   `getSessionOrApiToken()`.
5. Schalte die Aktion im CMS für das API-Token frei: im Strapi-Admin-Panel unter **Einstellungen** →
   **API-Tokens** → das Token der Web-App.
6. Trag die Aktion in die Tabelle [API-Token](berechtigungen.md#api-token) ein.
7. Prüfen: Öffne die Seite in einem privaten Browserfenster. Sie lädt ohne Weiterleitung zum Login
   und zeigt die Daten.

## Fallen

- **`JWTSessionError` beim Start oder nach einem Update** — Was passiert: Im Log der Web-App steht
  `[auth][error] JWTSessionError` mit der Ursache `no matching decryption secret`, und die Person
  landet beim Login. Warum: Das Cookie im Browser wurde mit einem anderen Schlüssel verschlüsselt —
  ein anderer `SECRET`, ein anderer Cookie-Name oder eine ältere Version von `@auth/core` (beim
  Update von 0.37 auf 0.41 ist das einmal passiert). Auth.js löscht das Cookie dann selbst. Was tun:
  Nichts, der Fall ist unkritisch. Lokal kannst du die Cookies für `localhost` löschen, damit die
  Meldung verschwindet. Nach einem Deploy mit so einer Änderung melden sich alle Nutzer:innen
  einmal neu an.
- **`useSession()` liefert keinen Namen und keine E-Mail** — Was passiert: `session.user` hat nur
  `id`. Warum: `sessionCallback` gibt absichtlich nichts anderes heraus. Was tun: Die Person über
  `useCurrentUser` aus dem CMS laden. Das Strapi-JWT nie in die Client-Session aufnehmen.
- **Server Action ohne Session schickt trotzdem eine Anfrage** — Was passiert: Das CMS antwortet
  mit 401 oder 403, und die Meldung passt nicht zum Fehler. Warum: Ein leeres Token läuft als Rolle
  `public`. Was tun: `requireCurrentUserToken()` nehmen und `NotAuthenticatedError` im Aufrufer
  behandeln.
- **Session im Server-Code immer `null`** — Was passiert: `getToken()` findet kein Cookie, obwohl
  der Browser eines hat. Warum: `NEXTAUTH_URL` passt nicht zum Protokoll, unter dem die App läuft,
  und der Cookie-Name stimmt nicht. Was tun: `NEXTAUTH_URL` auf die echte Adresse setzen, mit
  `https://` hinter einem TLS-Proxy.
- **`auth.config.ts` lässt sich nicht in Jest laden** — Was passiert: `Unexpected token 'export'`
  aus `next-auth`. Warum: Das Paket ist ESM-only. Was tun: Logik, die einen Test braucht, in eine
  eigene Datei ohne `next-auth`-Import legen — so wie `loginWithCredentials.ts`, `authError.ts`
  und `authCallbacks.ts`.

## KI-Prompts

```text
Lies zuerst docs/de/10-entwicklung/anmeldung-und-session.md und
docs/de/10-entwicklung/sicherheit.md. Mach die Seite <route> ohne Anmeldung erreichbar.
Folge dem Rezept „Eine neue öffentliche Seite". Die Seite lädt <daten> aus dem CMS über
<funktion in code/web/src/api/>. Nenne mir am Ende die CMS-Aktion, die ich für das API-Token
freischalten muss.
```

## Siehe auch

- [Rechte und Policies](sicherheit.md) — was eine angemeldete Person sehen und ändern darf.
- [Architektur](architektur.md) — wo Proxy, Auth.js und `src/api` im Gesamtbild sitzen.

## TODO

**Vor dem Release:**

- [ ] „Konfiguration": auf `07-betreiben/` verlinken, sobald das Kapitel existiert — dort stehen
      die Umgebungsvariablen für den Server.
- [ ] „Der Weg einer Anmeldung": Registrierung, E-Mail-Bestätigung und Passwort zurücksetzen auf
      einer Seite `05-nutzer-rollen-berechtigungen/konten.md` beschreiben und hier verlinken.
- [ ] „Fallen": `JWTSessionError` auch in `08-fehlerbehebung/anmelden.md` aufnehmen (Problem aus
      Sicht der Nutzer:innen: „Ich bin plötzlich abgemeldet"), sobald es die Seite gibt.

**Zu prüfen:**

- [ ] „Zwei Tokens, ein Cookie": Das Session-Cookie verlängert sich bei jedem Abruf von
      `/api/auth/session`, das Strapi-JWT nicht. Gelesen in `@auth/core/lib/actions/session.js`
      (`newExpires`) und `config/plugins.js`; nicht über 25 Stunden in der App beobachtet.
- [ ] „Was passiert, wenn das Strapi-JWT zuerst abläuft": `GET /users/me` antwortet mit 401 und
      `useCurrentUser` meldet ab. Gelesen in `fetchCurrentUser` und `useCurrentUser`; nicht mit
      einem abgelaufenen Token ausprobiert.
- [ ] „Fallen", `JWTSessionError`: Auth.js löscht das kaputte Cookie und die Person landet beim
      Login. Gelesen im `catch` von `session.js` in `@auth/core`; nicht mit einem alten Cookie
      ausprobiert.
- [ ] „Rezept: Eine neue öffentliche Seite", Schritt 5: Menüpfad im Strapi-Admin-Panel auf Deutsch
      abschreiben.
