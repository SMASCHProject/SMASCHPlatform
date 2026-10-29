# Lokale Umgebung

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Um an der SMASCH-Plattform zu arbeiten, startest du 2 Programme auf deinem Rechner: das CMS mit seiner Datenbank
und die Web-App. Diese Seite zeigt, was du dafür brauchst, wie du beides startest und welche
Einstellungen die beiden verbinden. Wie die Teile zusammenspielen, steht in
[Architektur](architektur.md).

## Was du brauchst

> Node 24, npm und Podman mit `podman-compose`. Das CMS und die Datenbank laufen in Containern, die
> Web-App direkt auf deinem Rechner.

- **Node 24** — die Version steht in `code/web/.nvmrc`.
- **Podman** und **`podman-compose`** — nicht `podman compose` (siehe [Fallen](#fallen)).
- Ein **DeepL-API-Key**, wenn du die Übersetzung ausprobieren willst. Ohne Key läuft alles andere.

## Die Ports

| Port | Was                                                         |
| ---- | ----------------------------------------------------------- |
| 3001 | Web-App (`npm run dev`)                                     |
| 1339 | CMS, Strapi-Admin-Panel unter `http://localhost:1339/admin` |
| 3307 | MySQL                                                       |
| 5173 | Live-Neuladen des Strapi-Admin-Panels (Vite)                |

## Das CMS starten

> Das CMS startest du zuerst. Die Web-App braucht ein API-Token, das du im Strapi-Admin-Panel
> anlegst.

1. Kopiere `code/cms/.env.example` nach `code/cms/.env`.
2. Füll die Schlüssel von Strapi (`APP_KEYS`, `API_TOKEN_SALT`, `TRANSFER_TOKEN_SALT`,
   `JWT_SECRET`) und die Zugangsdaten der Datenbank (`DATABASE_USERNAME`, `DATABASE_PASSWORD`)
   aus. Lokal darfst du dir die Werte ausdenken.
3. Füll `ADMIN_USER_*` aus. Mit diesen Daten legt der Start ein Konto im Strapi-Admin-Panel an.
   Fehlt ein Wert, legt er keins an.
4. Starte das CMS aus `code/cms/` mit `./localUp.sh`. Das Skript baut das Image, fährt alte
   Container herunter, startet CMS und Datenbank neu und zeigt danach das Log.
5. Prüfen: `http://localhost:1339/admin` zeigt die Anmeldung. Melde dich mit `ADMIN_USER_MAIL` und
   `ADMIN_USER_PASSWORD` an.

Was der erste Start in die leere Datenbank schreibt:

- Sprachen, Fächer, Schulen, Kontakte, Impressum und Datenschutz aus `code/cms/src/seed/static/`.
- Mit `ADD_MOCK_DATA=true` in der `.env` zusätzlich FAQ und Testkonten aus
  `code/cms/src/seed/mock/`.
- Die Rechte der Rolle `authenticated` (siehe [Berechtigungen](berechtigungen.md)).

Der Container bindet `code/cms/src` ein. Änderst du ein Schema, synct Strapi es im
Entwicklungsmodus sofort in deine lokale Datenbank. Migrationsdateien gibt es nicht — die
committeten `schema.json`-Dateien sind die Versionierung.

<details>
<summary>Technische Details: Das CMS ohne Container starten</summary>

`npm run develop` in `code/cms/` startet Strapi direkt auf deinem Rechner. Die Datenbank muss dann
trotzdem laufen; `DATABASE_HOST=localhost` und `DATABASE_PORT=3307` aus `.env.example` zeigen auf
den MySQL-Container.

</details>

## Die Rolle `public` leeren

Eine frische Datenbank bringt für die Rolle `public` die Standard-Haken von Strapi mit. Die SMASCH-Plattform
braucht dort keinen einzigen. Entferne sie im Strapi-Admin-Panel unter **Einstellungen** →
**Users & Permissions plugin** → **Rollen** → **Public**. Welche das sind, steht unter
[Berechtigungen: Rolle `public`](berechtigungen.md#rolle-public).

## Das API-Token anlegen

> Die Web-App braucht ein API-Token vom Typ **Custom** für alle Anfragen ohne Anmeldung: Login,
> Registrierung, Impressum und ein paar mehr.

1. Öffne im Strapi-Admin-Panel **Einstellungen** → **API-Tokens** und leg ein neues Token an.
2. Wähle als Typ **Custom**. Ein Token mit vollem Zugriff umgeht die Rechte (siehe
   [Wer mit dem CMS spricht](sicherheit.md#wer-mit-dem-cms-spricht)).
3. Schalte genau die Aktionen aus der Tabelle [API-Token](berechtigungen.md#api-token) frei.
4. Kopiere das Token. Strapi zeigt es nur einmal.

## Die Web-App starten

1. Kopiere `code/web/.env.example` nach `code/web/.env`.
2. Füll die Variablen aus (siehe [Umgebungsvariablen der Web-App](#umgebungsvariablen-der-web-app)).
3. Installiere die Pakete in `code/web/` mit `npm install`.
4. Starte die Web-App mit `npm run dev`.
5. Prüfen: `http://localhost:3001` leitet auf den Login weiter, und die Kacheln **Schulmitglied**
   und **Gruppenaccount** erscheinen.

## Umgebungsvariablen der Web-App

| Variable                                             | Lokal                                                                                                    |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `APP_ENV`                                            | `development`. Dann baut die Web-App Datei-URLs aus `STRAPI_BASE_URL`, sonst aus `STRAPI_PRODUCTION_URL` |
| `SECRET`                                             | ein beliebiger langer Zufallswert. Verschlüsselt das Session-Cookie                                      |
| `NEXTAUTH_URL`                                       | `http://localhost:3001`                                                                                  |
| `STRAPI_BASE_URL`                                    | `http://localhost:1339`                                                                                  |
| `STRAPI_API_TOKEN`                                   | das Token aus [Das API-Token anlegen](#das-api-token-anlegen)                                            |
| `DEEPL_API_KEY`                                      | dein DeepL-Key, siehe [DeepL-Key und Tarif](mehrsprachigkeit.md#deepl-key-und-tarif)                     |
| `DEEPL_API_URL_TRANSLATE`, `DEEPL_API_URL_LANGUAGES` | aus `.env.example` übernehmen                                                                            |
| `NODEMAILER_*`                                       | lokal nicht nötig                                                                                        |

Was `SECRET`, `NEXTAUTH_URL` und `STRAPI_API_TOKEN` für die Anmeldung bedeuten, steht unter
[Anmeldung und Session: Konfiguration](anmeldung-und-session.md#konfiguration).

## Wichtige Befehle

| Wo          | Befehl                   | Was                                          |
| ----------- | ------------------------ | -------------------------------------------- |
| `code/web/` | `npm run dev`            | Web-App mit Turbopack auf Port 3001          |
| `code/web/` | `npm run build`          | Produktions-Build — die verlässliche Prüfung |
| `code/web/` | `npm run check`          | `tsc --noEmit` und Lint                      |
| `code/web/` | `npm test`               | Unit-Tests (siehe [Testen](testen.md))       |
| `code/web/` | `npm run test:a11y`      | Seiten-Audit mit Playwright und axe          |
| `code/cms/` | `./localUp.sh`           | CMS und Datenbank (neu) starten              |
| `code/cms/` | `npm test`               | Unit-Tests des CMS                           |
| `code/cms/` | `npm run generate-types` | `types/generated/*` neu erzeugen             |
| Wurzel      | `npm run lint:docs`      | Doku prüfen                                  |

## Fallen

- **`podman compose` statt `podman-compose`** — Was passiert: Der Start bricht ab, weil der
  Container-Socket nicht erreichbar ist. Warum: `podman compose` reicht an `docker-compose`
  weiter. Was tun: `podman-compose` benutzen — `./localUp.sh` tut das.
- **Neues Image, alter Container** — Was passiert: Nach einer Änderung an Dockerfile oder
  Paketen läuft das CMS mit dem alten Stand. Warum: Gestoppte Container behalten ihre alten
  Schichten, `stop` und `start` reichen nicht. Was tun: `./localUp.sh` erneut ausführen — es
  ruft `down` auf.
- **`Cannot find module '../../../../public/images/pattern_black.svg' or its corresponding type declarations.`**
  — Was passiert: `npm run check` bricht in einem frischen Checkout mit diesem Fehler ab. Warum:
  Die Typen für Importe von Bildern wie `*.svg` kommen aus `next-env.d.ts`. Next erzeugt die
  Datei erst beim ersten `npm run dev` oder `npm run build`, und sie steht in `.gitignore`. Was
  tun: Einmal `npm run dev` oder `npm run build` in `code/web/` ausführen, danach
  `npm run check`.
- **Web-App hängt nach Änderung an `next.config.js`** — Was passiert: Der Dev-Server meldet
  „Ready", antwortet aber nicht und reagiert nicht auf Strg+C. Warum: Turbopack hält einen alten
  Stand im Ordner `.next`. Was tun: Den Prozess beenden, `.next` löschen und neu starten.
- **`JWTSessionError` im Log** — Was passiert: Du landest nach dem Start beim Login. Warum: Das
  Cookie im Browser wurde mit einem anderen Schlüssel verschlüsselt. Was tun: siehe
  [Anmeldung und Session: Fallen](anmeldung-und-session.md#fallen).

## Siehe auch

- [Architektur](architektur.md) — wie Web-App und CMS zusammenspielen.
- [Berechtigungen](berechtigungen.md) — welche Rechte Rollen und API-Token brauchen.
- [Testen](testen.md) — die Tests beider Pakete.
- [Mehrsprachigkeit](mehrsprachigkeit.md#fallen) — was tun, wenn das Übersetzen mit DeepL scheitert.

## TODO

**Vor dem Release:**

- [ ] Auf `01-schnellstart/` verlinken, sobald es existiert. Dort steht der erste Start mit einem
      Befehl.
- [ ] Die Befehle auf `make` umstellen, sobald das `Makefile` steht (siehe `docs/write_doc.md`,
      TODO „Die 3 `make`-Befehle festlegen").
- [ ] Die alte Anleitung in `code/cms/README.md` durch einen Link auf diese Seite ersetzen.

**Zu prüfen:**

- [ ] Die ganze Seite einmal auf einem frischen Rechner mit leerer Datenbank durchgehen.
- [ ] „Die Rolle `public` leeren" und „Das API-Token anlegen": Menüpfade im Strapi-Admin-Panel auf
      Deutsch abschreiben.
- [ ] „Das CMS starten", Schritt 5: Anmeldung mit `ADMIN_USER_MAIL`. Gelesen in
      `setupAdminUser.js`; nicht ausprobiert.
