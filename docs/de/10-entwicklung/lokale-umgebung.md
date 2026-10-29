# Lokale Umgebung

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Diese Seite zeigt dir, wie du die Web-App von SMASCH lokal zum Laufen bringst. Die Web-App liegt im
Monorepo unter `code/web`. Sie braucht ein laufendes **CMS** — das Programm, in dem alle Inhalte
liegen; das CMS liegt unter `code/cms`. Du holst das Repository, installierst die Pakete, füllst die
Datei `.env` aus und startest den Dev-Server. Für den ersten Start ohne Konfiguration ist später das
Kapitel „01 Schnellstart" gedacht.

## Voraussetzungen

> Du brauchst wenige Werkzeuge und ein laufendes CMS, bevor die Web-App startet.

- **Node 24** und **npm** (npm kommt mit Node).
- **Git**, um das Repository zu holen.
- Ein **laufendes CMS** (Strapi). Du startest es unter `code/cms` mit `./localUp.sh`; es läuft dann
  auf <http://localhost:1339>. Aus dem CMS brauchst du die Adresse und ein API-Token für die `.env`
  (siehe [Umgebungsvariablen](#umgebungsvariablen-env)). Die Schritte zum CMS stehen auf der
  CMS-Setup-Seite (siehe [TODO](#todo)).

## Repository einrichten

**So geht's:**

1. Repository klonen. `<repo-url>` ist die Adresse dieses Repositorys.

    ```bash
    git clone <repo-url>
    cd smasch/code/web
    ```

2. Pakete installieren.

    ```bash
    npm install
    ```

    Nach der Installation läuft `postinstall` automatisch (`patch-package`) und spielt lokale
    Patches aus `patches/` ein.

## Umgebungsvariablen (.env)

> Die App liest ihre Konfiguration aus einer Datei `.env` in `code/web`. Du legst sie aus der
> Vorlage an und füllst die Werte ein.

**So geht's:**

1. Vorlage kopieren (in `code/web`).

    ```bash
    cp .env.example .env
    ```

2. Die Werte in `.env` eintragen. Diese Tabelle erklärt jede Variable:

| Variable                  | Zweck                                                                | Lokal nötig?                  | Beispiel / Platzhalter                    |
| ------------------------- | -------------------------------------------------------------------- | ----------------------------- | ----------------------------------------- |
| `APP_ENV`                 | Schaltet das Entwicklungs-Verhalten (dev-Pfade, Debug-Logs)          | Ja                            | `development`                             |
| `SECRET`                  | Signiert die Session (NextAuth)                                      | Ja                            | `<zufaelliger-string>`                    |
| `LOG_LEVEL`               | Wie viel geloggt wird (Pino)                                         | Nein (Standard reicht)        | `info`                                    |
| `NEXTAUTH_URL`            | Basis-URL der App; daraus leitet sich Name und Schutz des Cookies ab | Ja                            | `http://localhost:3001`                   |
| `STRAPI_BASE_URL`         | Adresse des lokalen CMS (im dev-Modus)                               | Ja                            | `http://localhost:1339`                   |
| `STRAPI_API_TOKEN`        | Token für den Zugriff der Web-App auf das CMS                        | Ja                            | `<strapi-api-token>`                      |
| `STRAPI_PRODUCTION_URL`   | CMS-Adresse im Produktivbetrieb                                      | Nein (Betrieb → 07 Betreiben) | `https://cms.example.org`                 |
| `DEEPL_API_KEY`           | Schlüssel für die Übersetzung über DeepL                             | Nein (nur fürs Übersetzen)    | `<deepl-api-key>`                         |
| `DEEPL_API_URL_TRANSLATE` | DeepL-Endpunkt zum Übersetzen                                        | Nein (nur fürs Übersetzen)    | `https://api-free.deepl.com/v2/translate` |
| `DEEPL_API_URL_LANGUAGES` | DeepL-Endpunkt für die Sprachliste                                   | Nein (nur fürs Übersetzen)    | `https://api-free.deepl.com/v2/languages` |
| `NODEMAILER_HOST`         | SMTP-Server für den E-Mail-Versand                                   | Nein (lokal nicht nötig)      | `smtp.example.org`                        |
| `NODEMAILER_PORT`         | SMTP-Port (`465` verschlüsselt, sonst `587`)                         | Nein (lokal nicht nötig)      | `587`                                     |
| `NODEMAILER_USER`         | SMTP-Benutzername                                                    | Nein (lokal nicht nötig)      | `<smtp-user>`                             |
| `NODEMAILER_EMAIL`        | Absenderadresse der E-Mails                                          | Nein (lokal nicht nötig)      | `noreply@example.org`                     |
| `NODEMAILER_PASSWORD`     | SMTP-Passwort                                                        | Nein (lokal nicht nötig)      | `<smtp-passwort>`                         |

> **Achtung:** Trag in `.env` keine echten Zugangsdaten eines Produktivsystems ein. Für lokale
> Arbeit reichen die Werte des lokalen CMS.

Ein paar Hinweise zu den Werten:

- **`SECRET`** ist ein beliebiger, zufälliger String. Du erzeugst einen mit
  `openssl rand -base64 32`.
- **`STRAPI_BASE_URL`** und **`STRAPI_API_TOKEN`** kommen aus deinem lokalen CMS. Das Token legst du
  im Strapi-Admin-Panel an. Die Schritte dazu stehen auf der CMS-Setup-Seite (siehe [TODO](#todo)).
- **`DEEPL_API_KEY`** braucht die App erst, wenn du die Übersetzung benutzt. Ohne Schlüssel startet
  die App; sie wirft erst beim Übersetzen den Fehler
  `DEEPL_API_KEY is not defined in environment variables.`. Woher du einen Schlüssel bekommst,
  gehört zur Übersetzungs- und Betriebs-Doku (siehe [TODO](#todo)).

## App starten

**So geht's:**

1. Dev-Server starten (in `code/web`).

    ```bash
    npm run dev
    ```

2. Die App im Browser öffnen: <http://localhost:3001>.

> **Achtung:** Der Dev-Server läuft auf Port **3001**, nicht 3000. Port 3000 ist dem
> Produktivbetrieb vorbehalten.

Woran du merkst, dass es läuft: Der Browser zeigt die Startseite, und das Terminal meldet `Ready`.
Kommt stattdessen die Anmeldeseite, läuft die App — das CMS liefert nur noch keine Session.

## Nützliche Befehle

> Die Befehle aus `code/web/package.json`, die du beim Entwickeln am häufigsten brauchst. Führe sie
> in `code/web` aus.

| Befehl                 | Was er tut                                              |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Dev-Server mit Turbopack auf Port 3001                  |
| `npm run build`        | Produktions-Build — das belastbare Gate vor einem Merge |
| `npm run check`        | `tsc --noEmit` und Lint zusammen                        |
| `npm run test`         | Jest-Tests                                              |
| `npm run lint`         | ESLint über den Code                                    |
| `npm run prettier:fix` | Formatiert den Code mit Prettier                        |
| `npm run clear`        | Löscht `node_modules` und `.next` und installiert neu   |

Die Prüfung der Doku läuft an anderer Stelle: `npm run lint:docs` im Repo-Root prüft alles unter
`docs/`.

## Fallen

- **Port 3001 statt 3000** — Was passiert: Die App antwortet nicht auf `http://localhost:3000`.
  Warum: Der Dev-Server startet mit `next dev -p 3001`; Port 3000 ist für den Produktivbetrieb.
  Was tun: Öffne <http://localhost:3001>.
- **Turbopack hängt nach einer Änderung an `next.config.js`** — Was passiert: Der Server meldet
  `Ready`, beantwortet aber keine Requests und reagiert nicht auf `SIGTERM`. Warum: Turbopack hält
  einen veralteten Build-Cache. Was tun: Server stoppen, `.next` löschen, neu starten.
- **`JWTSessionError: no matching decryption secret`** — Was passiert: Du wirst beim Öffnen einer
  geschützten Seite zur Anmeldung geleitet, im Log steht diese Meldung. Warum: Ein altes
  Session-Cookie aus der Zeit vor einem Update von `@auth/core`. Was tun: Die Cookies im Browser für
  `localhost` löschen und neu anmelden.

## Siehe auch

- [Architektur](architektur.md) — wie Web-App und CMS zusammenspielen.
- [Anmeldung und Session](anmeldung-und-session.md) — wie der Login gegen das CMS läuft.

## TODO

**Vor dem Release:**

- [ ] „Voraussetzungen" und „Umgebungsvariablen": den Verweis auf die CMS-Setup-Seite durch einen
      Link ersetzen, sobald die Seite zu „Setup CMS/Strapi" existiert (Ticket SMASCH-139).
- [ ] „App starten" und Intro: den Verweis auf „01 Schnellstart" durch einen Link ersetzen, sobald
      das Kapitel existiert.
- [ ] „Umgebungsvariablen": die Variablen für den Betrieb (`STRAPI_PRODUCTION_URL`, `NODEMAILER_*`,
      die DeepL-Werte) nach „07 Betreiben" umziehen, sobald das Kapitel existiert, und hier nur
      verlinken.
- [ ] „DEEPL_API_KEY": auf die Seite zur Übersetzung verlinken, die beschreibt, wie man einen
      DeepL-Schlüssel bekommt.
- [ ] Die heutigen Befehle durch die geplanten `make`-Befehle ergänzen, sobald sie festgelegt sind.

**Zu prüfen:**

- [ ] „App starten": einer frischen Anleitung folgen und prüfen, dass die App wirklich auf
      `http://localhost:3001` erscheint.
- [ ] „Umgebungsvariablen": das Minimal-Set der Variablen, ohne die die App nicht bootet. Aus dem
      Code abgeleitet (`code/web/src/auth/auth.config.ts`, `code/web/src/auth/apiToken.ts`, die
      `APP_ENV`-Prüfungen in den Mappern), nicht in der laufenden App gemessen.
- [ ] „Fallen": den Turbopack-Hang und den `JWTSessionError` je einmal selbst auslösen und die
      Lösung bestätigen.
