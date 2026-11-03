# Web-App lokal einrichten

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Diese Seite zeigt dir, wie du die Web-App der SMASCH-Plattform lokal zum Laufen bringst. Die Web-App liegt im Monorepo unter `code/web`.
Sie braucht ein laufendes **CMS**, das Programm, in dem alle Inhalte liegen. Wie man es startet, steht in [CMS lokal einrichten](cms-einrichten.md).
Du installierst die Pakete, füllst die Werte in die `.env` und startest den Dev-Server.

## Voraussetzungen

> Du brauchst wenige Werkzeuge und ein laufendes CMS, bevor die Web-App startet.

- **Node 24**, **npm** und **Git**. Wie du sie installierst, steht in
  [Werkzeuge installieren](werkzeuge-installieren.md).
- Ein **laufendes CMS** (Strapi). Wie du es startest und das API-Token erzeugst, steht in
  [CMS lokal einrichten](cms-einrichten.md). Es läuft dann auf <http://localhost:1339>.

## Repository einrichten

**So geht's:**

1. In das Verzeichnis der Web-App wechseln. Das Repository hast du schon geklont (siehe
   [Werkzeuge installieren](werkzeuge-installieren.md#repository-klonen)).

    ```bash
    cd SMASCHPlatform/code/web
    ```

2. Pakete installieren.

    ```bash
    npm install
    ```

    Nach der Installation läuft `postinstall` automatisch (`patch-package`). Zurzeit gibt es keine
    Patches, der Schritt tut also nichts.

## Umgebungsvariablen (.env)

> Die App liest ihre Konfiguration aus einer Datei `.env` in `code/web`.
> Du legst sie aus der Vorlage an und füllst die Werte ein.

**So geht's:**

1. Vorlage kopieren (in `code/web`).

    ```bash
    cp .env.example .env
    ```

2. Die Werte in `.env` eintragen. Diese Tabelle erklärt jede Variable:

| Variable                  | Zweck                                                                                              | Lokal nötig?                  | Beispiel / Platzhalter                    |
| ------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------- |
| `APP_ENV`                 | Datei-URLs aus `STRAPI_BASE_URL` statt `STRAPI_PRODUCTION_URL`, Debug-Logs der Anmeldung           | Ja                            | `development`                             |
| `SECRET`                  | Signiert die Session (NextAuth)                                                                    | Ja                            | `<zufaelliger-string>`                    |
| `LOG_LEVEL`               | Wie viel geloggt wird (Pino)                                                                       | Nein (Standard reicht)        | `info`                                    |
| `NEXTAUTH_URL`            | Basis-URL der App; daraus leiten sich Cookie-Name und -Schutz ab, außerdem der Link in E-Mails.    | Ja                            | `http://localhost:3001`                   |
| `STRAPI_BASE_URL`         | Adresse des CMS für alle API-Anfragen, in jeder Umgebung                                           | Ja                            | `http://localhost:1339`                   |
| `STRAPI_API_TOKEN`        | Token für den Zugriff der Web-App auf das CMS                                                      | Ja                            | `<strapi-api-token>`                      |
| `STRAPI_PRODUCTION_URL`   | Öffentliche CMS-Adresse für Datei-URLs (Bilder, Downloads), wenn `APP_ENV` nicht `development` ist | Nein (Betrieb → 07 Betreiben) | `https://cms.example.org`                 |
| `DEEPL_API_KEY`           | Schlüssel für die Übersetzung über DeepL                                                           | Nein (nur fürs Übersetzen)    | `<deepl-api-key>`                         |
| `DEEPL_API_URL_TRANSLATE` | DeepL-Endpunkt zum Übersetzen                                                                      | Nein (nur fürs Übersetzen)    | `https://api-free.deepl.com/v2/translate` |
| `DEEPL_API_URL_LANGUAGES` | DeepL-Endpunkt für die Sprachliste                                                                 | Nein (nur fürs Übersetzen)    | `https://api-free.deepl.com/v2/languages` |
| `NODEMAILER_HOST`         | SMTP-Server für den E-Mail-Versand                                                                 | Nein (lokal nicht nötig)      | `smtp.example.org`                        |
| `NODEMAILER_PORT`         | SMTP-Port (`465` verschlüsselt, sonst `587`)                                                       | Nein (lokal nicht nötig)      | `587`                                     |
| `NODEMAILER_USER`         | SMTP-Benutzername                                                                                  | Nein (lokal nicht nötig)      | `<smtp-user>`                             |
| `NODEMAILER_EMAIL`        | Absenderadresse der E-Mails                                                                        | Nein (lokal nicht nötig)      | `noreply@example.org`                     |
| `NODEMAILER_PASSWORD`     | SMTP-Passwort                                                                                      | Nein (lokal nicht nötig)      | `<smtp-passwort>`                         |

> **Achtung:** Trag in `.env` keine echten Zugangsdaten eines Produktivsystems ein.
> Für lokale Arbeit reichen die Werte des lokalen CMS.

Ein paar Hinweise zu den Werten:

- **`SECRET`** ist ein beliebiger, zufälliger String. Du erzeugst einen mit
  `openssl rand -base64 32`. Was `SECRET`, `NEXTAUTH_URL` und `STRAPI_API_TOKEN` für die Anmeldung
  bedeuten, steht unter [Anmeldung und Session: Konfiguration](anmeldung-und-session.md#konfiguration).
- **`STRAPI_BASE_URL`** und **`STRAPI_API_TOKEN`** kommen aus deinem lokalen CMS. Wie du das Token
  anlegst, steht in [CMS lokal einrichten](cms-einrichten.md#api-token-für-die-web-app).
- **`DEEPL_API_KEY`** braucht die App erst, wenn du die Übersetzung benutzt. Ohne Schlüssel startet
  die App; sie wirft erst beim Übersetzen den Fehler
  `DEEPL_API_KEY is not defined in environment variables.`. Schlüssel und URLs müssen zusammenpassen:
  Schlüssel mit der Endung `:fx` (DeepL API Free) nutzen `api-free.deepl.com`, alle anderen
  `api.deepl.com`. Woher du einen Schlüssel bekommst, steht unter
  [DeepL-Key und Tarif](mehrsprachigkeit.md#deepl-key-und-tarif).

## App starten

**So geht's:**

1. Dev-Server starten (in `code/web`).

    ```bash
    npm run dev
    ```

2. Die App im Browser öffnen: <http://localhost:3001>.

Woran du merkst, dass es läuft: Das Terminal meldet `Ready`, und der Browser leitet auf den Login
weiter. Dort erscheinen die Kacheln **Schulmitglied** und **Gruppenaccount**.

> **Tipp:** Vom Repo-Root aus startet `make all` das CMS und die Web-App zusammen;
> `make web` nur den Dev-Server. Die Ziele stehen im [Makefile](../../../Makefile). Bei `make all`
> stoppst du mit Strg + C nur die Web-App; das CMS läuft weiter, bis du `make down` ausführst.

## Nützliche Befehle

> Die Befehle aus `code/web/package.json`, die du beim Entwickeln am häufigsten brauchst.
> Führe sie in `code/web` aus.

| Befehl                 | Was er tut                                                |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | Dev-Server mit Turbopack auf Port 3001 starten            |
| `npm run build`        | Produktions-Build — das belastbare Gate vor einem Merge   |
| `npm run check`        | `tsc --noEmit` und Lint zusammen                          |
| `npm run test`         | Unit-Tests durchlaufen lassen (siehe [Testen](testen.md)) |
| `npm run test:a11y`    | Seiten-Audit mit Playwright und axe                       |
| `npm run lint`         | ESLint über den Code                                      |
| `npm run prettier:fix` | Formatiert den Code mit Prettier                          |
| `npm run clear`        | Löscht `node_modules` und `.next` und installiert neu     |

## Fallen

- **Turbopack hängt nach einer Änderung an `next.config.js`** — Was passiert: Der Server meldet
  `Ready`, beantwortet aber keine Requests und reagiert nicht auf `SIGTERM`. Warum: Turbopack hält
  einen veralteten Build-Cache. Was tun: Stoppe den Server mit Strg + C; reagiert er nicht, beende den
  Prozess auf Port 3001 mit `kill -9 $(lsof -ti tcp:3001 -sTCP:LISTEN)`. Dann `.next` löschen oder
  `npm run clear` ausführen und den Server neu starten.
- **`Cannot find module '../../../../public/images/pattern_black.svg' or its corresponding type declarations.`**
  — Was passiert: `npm run check` bricht in einem frischen Checkout mit diesem Fehler ab. Warum:
  Die Typen für Importe von Bildern wie `*.svg` kommen aus `next-env.d.ts`. Next erzeugt die
  Datei erst beim ersten `npm run dev` oder `npm run build`, und sie steht in `.gitignore`. Was
  tun: Einmal `npm run dev` oder `npm run build` ausführen, danach `npm run check`.
- **`JWTSessionError: no matching decryption secret`** — Was passiert: Du wirst beim Öffnen einer
  geschützten Seite zur Anmeldung geleitet, im Log steht diese Meldung. Warum: Das Cookie im Browser
  wurde mit einem anderen Schlüssel verschlüsselt, etwa einem anderen `SECRET` oder einer älteren
  Version von `@auth/core`. Was tun: Die Cookies im Browser für `localhost` löschen und neu anmelden
  (Details unter [Anmeldung und Session: Fallen](anmeldung-und-session.md#fallen)).

## Siehe auch

- [CMS lokal einrichten](cms-einrichten.md) — das CMS, das die Web-App mit Daten versorgt.
- [Architektur](architektur.md) — wie Web-App und CMS zusammenspielen.
- [Anmeldung und Session](anmeldung-und-session.md) — wie der Login gegen das CMS läuft.
- [Testen](testen.md) — die Tests beider Pakete.
- [Mehrsprachigkeit](mehrsprachigkeit.md#fallen) — was tun, wenn das Übersetzen mit DeepL scheitert.

## TODO

**Vor dem Release:**

- [ ] „App starten" und Intro: den Verweis auf „01 Schnellstart" durch einen Link ersetzen, sobald
      das Kapitel existiert. (→ Birte/Milan)
- [ ] „Umgebungsvariablen": die Variablen für den Betrieb (`STRAPI_PRODUCTION_URL`, `NODEMAILER_*`,
      die DeepL-Werte) nach „07 Betreiben" umziehen, sobald das Kapitel existiert, und hier nur
      verlinken. (→ Birte/Milan)

**Zu prüfen:**

- [ ] „App starten": Der Anleitung folgen und prüfen, dass die App wirklich auf `http://localhost:3001` erscheint. (→ Aliena/Testperson)
