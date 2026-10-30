# CMS lokal einrichten

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-29

Das **CMS** (**C**ontent **M**anagement **S**ystem) ist das Programm, in dem alle Inhalte liegen: Schulen, Accounts, Protopraktiken und ihre
Bausteine. Es ist ein [Strapi](https://strapi.io)-Projekt und liegt unter `code/cms`.
Diese Seite zeigt dir, wie du das CMS lokal in Containern startest, einen Admin-Account bekommst und
ein API-Token erzeugst, damit die Web-App mit dem CMS reden kann. Das CMS startest du vor der
Web-App. Wie du die Web-App einrichtest, steht in [Web-App lokal einrichten](web-app-einrichten.md).
Wie die Teile zusammenspielen, steht in [Architektur](architektur.md).

## Voraussetzungen

> Das CMS läuft lokal in Containern. Dafür brauchst du Podman.

- **Podman** mit **podman-compose** und **Git**. Wie du sie installierst, steht in
  [Werkzeuge installieren](werkzeuge-installieren.md). Das Start-Skript `./localUp.sh` ruft
  `podman-compose` auf — nicht `podman compose` (siehe [Fallen](#fallen)).

## CMS starten

> Ein Skript baut und startet zwei Container: Strapi und eine MySQL-Datenbank.
> Beim ersten Start legt das CMS einen Admin-Account an und spielt Grunddaten ein.

**So geht's:**

1. In das CMS-Verzeichnis wechseln und die `.env` aus der Vorlage anlegen.

    ```bash
    cd smasch/code/cms
    cp .env.example .env
    ```

2. Die fehlenden Werte in `.env` eintragen (siehe [Umgebungsvariablen](#umgebungsvariablen-env)).

3. Die Container bauen und starten.

    ```bash
    ./localUp.sh
    ```

    Das Skript fährt zuerst laufende Container herunter und startet sie neu, damit Änderungen greifen.
    Danach zeigt es das Log. Strapi läuft auf <http://localhost:1339>, die MySQL-Datenbank auf Port `3307`.

    > **Tipp:** Vom Repo-Root aus startet `make cms` die Container detached, `make logs` zeigt die
    > Logs und `make down` stoppt sie. Die Ziele stehen im `Makefile`.

4. Das Strapi-Admin-Panel öffnen: <http://localhost:1339/admin>. Melde dich mit `ADMIN_USER_MAIL`
   und `ADMIN_USER_PASSWORD` aus deiner `.env` an.

Der Container bindet `code/cms/src` ein. Änderst du ein Schema, synct Strapi es im
Entwicklungsmodus sofort in deine lokale Datenbank. Migrationsdateien gibt es nicht — die
committeten `schema.json`-Dateien sind die Versionierung.

## Die Ports

| Port | Was                                                               |
| ---- | ----------------------------------------------------------------- |
| 1339 | CMS, Strapi-Admin-Panel unter `http://localhost:1339/admin`       |
| 3307 | MySQL (im Container `3306`)                                       |
| 5173 | Live-Neuladen des Strapi-Admin-Panels (Vite)                      |
| 3001 | Web-App (siehe [Web-App lokal einrichten](web-app-einrichten.md)) |

## Umgebungsvariablen (.env)

> Diese Variablen musst du vor dem ersten Start setzen.
> Die vollständige Liste steht in `code/cms/README.md` und der [Strapi-Doku](https://docs.strapi.io/cms/configurations/environment).

| Variable                                                                                                           | Zweck                                                                                       | Beispiel / Platzhalter |
| ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ---------------------- |
| `APP_KEYS`                                                                                                         | Session-Schlüssel von Strapi (kommaseparierte Liste)                                        | `<key1>,<key2>`        |
| `API_TOKEN_SALT`                                                                                                   | Salt für API-Tokens                                                                         | `<zufaelliger-string>` |
| `TRANSFER_TOKEN_SALT`                                                                                              | Salt für Transfer-Tokens                                                                    | `<zufaelliger-string>` |
| `JWT_SECRET`                                                                                                       | Signiert die Nutzer-Sessions und die Sessions im Admin-Panel                                | `<zufaelliger-string>` |
| `ADMIN_JWT_SECRET`                                                                                                 | Steht in der Vorlage, wird zurzeit aber nicht gelesen: `config/admin.js` nutzt `JWT_SECRET` | `<zufaelliger-string>` |
| `DATABASE_NAME`                                                                                                    | Name der Datenbank                                                                          | `strapi`               |
| `DATABASE_USERNAME`                                                                                                | Datenbank-Benutzer                                                                          | `strapi`               |
| `DATABASE_PASSWORD`                                                                                                | Datenbank-Passwort (frei wählbar)                                                           | `<db-passwort>`        |
| `ADMIN_USER_MAIL` / `ADMIN_USER_PASSWORD` / `ADMIN_USER_USERNAME` / `ADMIN_USER_FIRSTNAME` / `ADMIN_USER_LASTNAME` | Der Admin-Account, den das CMS beim ersten Start anlegt. Fehlt ein Wert, legt es keinen an  | `admin@example.org`    |
| `ADD_MOCK_DATA`                                                                                                    | Spielt zusätzlich Test-Daten ein (siehe [Grunddaten](#grunddaten))                          | `true`                 |

Die Schlüssel und Salts sind zufällige Strings. Einen erzeugst du mit `openssl rand -base64 32`.
`APP_KEYS` ist eine durch Kommas getrennte Liste solcher Strings. Lokal darfst du dir alle Werte
ausdenken.

<details>
<summary>Technische Details: Container-interne vs. Host-Werte, Start ohne Container</summary>

Die Container überschreiben einige `.env`-Werte für das interne Netzwerk: Strapi erreicht die
Datenbank unter `smaschDB:3306`, nicht unter `localhost:3307`. Die Host-Ports `1339` (Strapi) und
`3307` (MySQL) gelten für Zugriffe von außerhalb der Container. Nachzulesen im `environment`-Block
von `code/cms/docker-compose.development.yml`.

`npm run develop` in `code/cms/` startet Strapi direkt auf deinem Rechner. Die Datenbank muss dann
trotzdem im Container laufen; `DATABASE_HOST=localhost` und `DATABASE_PORT=3307` aus `.env.example`
zeigen auf sie.

</details>

## Die Rolle `public` leeren

> Eine frische Datenbank bringt für die Rolle `public` die Standard-Haken von Strapi mit. Die
> SMASCH-Plattform braucht dort keinen einzigen.

Entferne sie im Strapi-Admin-Panel unter **Settings** → **Users & Permissions plugin** →
**Roles** → **Public**. Welche das sind, steht unter
[Berechtigungen: Rolle `public`](berechtigungen.md#rolle-public).

## API-Token für die Web-App

> Die Web-App braucht ein API-Token vom Typ **Custom** für alle Anfragen ohne Anmeldung: Login,
> Registrierung, Impressum und ein paar mehr. Das legst du von Hand im Admin-Panel an.

**So geht's:**

1. Im Strapi-Admin-Panel unter **Settings → API Tokens** ein neues Token anlegen.
2. Als Typ **Custom** wählen. ⚠️ Achtung: Ein Token mit **Full access** umgeht alle Rechte (siehe
   [Wer mit dem CMS spricht](sicherheit.md#wer-mit-dem-cms-spricht)).
3. Genau die Aktionen aus der Tabelle [API-Token](berechtigungen.md#api-token) freischalten.
4. Das Token kopieren. ⚠️ Achtung: Strapi zeigt es nur einmal an.
5. In der `.env` der Web-App (`code/web`) eintragen:

    ```bash
    STRAPI_BASE_URL=http://localhost:1339
    STRAPI_API_TOKEN=<dein-token>
    ```

Danach kann die Web-App das lokale CMS mit diesem Token erreichen (siehe [Web-App lokal einrichten](web-app-einrichten.md)).

## Grunddaten

> Beim ersten Start füllt das CMS die leere Datenbank mit Grunddaten.

Das CMS legt die Inhalte beim Booten an (`code/cms/src/bootstrap/seedDB.js`), aber nur in Tabellen,
die noch leer sind:

- Sprachen, Fächer, Kontakte, Impressum und Datenschutz aus `code/cms/src/seed/static/`.
- Mit `ADD_MOCK_DATA=true` in der `.env` zusätzlich FAQ, 2 erfundene Tandemschulen (die
  „Gesamtschule Musterstadt" und die „Szkoła Podstawowa Przykładowo") und Testkonten aus
  `code/cms/src/seed/mock/`.
- Die Rechte der Rolle `authenticated` (siehe [Berechtigungen](berechtigungen.md)).

Die Seed-Daten legen nur `de` und `en` an; auf einer frischen Datenbank fehlen die polnischen
Inhalte. Protopraktiken legt der Start nicht an. Produktionsdaten brauchst du nicht — der normale
Start (`./localUp.sh`) importiert keine.

Mit `ADD_MOCK_DATA=true` meldest du dich in der Web-App mit diesen Testkonten an. Alle haben das
Passwort `smasch-demo`.

| Konto                       | Art                                      | Schule                        |
| --------------------------- | ---------------------------------------- | ----------------------------- |
| `alex.beispiel@example.org` | Lehrkraft, Schul-Admin                   | Gesamtschule Musterstadt      |
| `sam.muster@example.org`    | Lehrkraft, Mitglied                      | Gesamtschule Musterstadt      |
| `jan.kowalski@example.org`  | Lehrkraft, Schul-Admin                   | Szkoła Podstawowa Przykładowo |
| `Klasse 7b`                 | Gruppenaccount (Kachel „Gruppenaccount") | Gesamtschule Musterstadt      |

> **Achtung:** Setze `ADD_MOCK_DATA` nie auf einem Server. Das Passwort der Testkonten steht
> öffentlich in dieser Doku.

## Nützliche Befehle

> Die Befehle aus `code/cms/package.json`. Für den Container-Betrieb brauchst du nur `./localUp.sh`.
> Diese hier sind für den nativen Betrieb und die Entwicklung.

| Befehl                   | Was er tut                                                     |
| ------------------------ | -------------------------------------------------------------- |
| `./localUp.sh`           | CMS und Datenbank (neu) starten                                |
| `npm run develop`        | Strapi im Entwicklungsmodus (Content-Type Builder)             |
| `npm run build`          | Admin-Panel bauen                                              |
| `npm run test`           | Jest-Tests laufen lassen (siehe [Testen](testen.md))           |
| `npm run lint`           | Code mit ESLint prüfen                                         |
| `npm run generate-types` | TypeScript-Typen aus dem Schema erzeugen (`types/generated/*`) |

## Fallen

- **`podman compose` statt `podman-compose`** — Was passiert: Der Start bricht ab, weil der
  Container-Socket nicht erreichbar ist. Warum: `podman compose` reicht an `docker-compose`
  weiter. Was tun: `podman-compose` benutzen — `./localUp.sh` und `make cms` tun das.
- **Neues Image, alter Container** — Was passiert: Nach einer Änderung an Dockerfile oder
  Paketen läuft das CMS mit dem alten Stand. Warum: Gestoppte Container behalten ihre alten
  Schichten, `stop` und `start` reichen nicht. Was tun: `./localUp.sh` erneut ausführen — es
  ruft `down` auf.
- **MySQL läuft auf 3307, nicht 3306** — Was passiert: Ein Datenbank-Client erreicht die DB auf
  `3306` nicht. Warum: Die Container-Datei bildet MySQL auf den Host-Port `3307` ab. Was tun: Auf dem
  Host Port `3307` verwenden; im Container selbst bleibt es `3306`.
- **Eine Änderung in der `.env` wirkt nicht** — Was passiert: Du änderst einen Wert, aber das CMS
  verhält sich wie vorher. Warum: Manche Werte stecken schon im Daten-Volume (z. B. der Admin-Account
  oder die Datenbank). Was tun: `./localUp.sh` neu ausführen; hilft das nicht, das betroffene Volume
  entfernen (`podman volume rm <name>`) und neu starten.

## Siehe auch

- [Web-App lokal einrichten](web-app-einrichten.md) — die Web-App, die das CMS anzeigt.
- [Architektur](architektur.md) — wie Web-App und CMS zusammenspielen.
- [Berechtigungen](berechtigungen.md) — welche Rechte Rollen und API-Token brauchen.
- [Rechte und Policies](sicherheit.md) — Rollen, Permissions und Policies im CMS.

## TODO

**Vor dem Release:**

- [ ] `code/cms/README.md`: den Setup-Text durch einen Link auf diese Seite ersetzen (braucht ein Go,
      weil es im CMS-Verzeichnis liegt). (→ Birte/Milan)
- [ ] Die `NODEMAILER_*`-Variablen (Betrieb) nach „07 Betreiben" umziehen, sobald das Kapitel
      existiert. (→ Birte/Milan)
- [ ] Auf `01-schnellstart/` verlinken, sobald es existiert. Dort steht der erste Start mit einem
      Befehl.

**Zu prüfen:**

- [ ] „CMS starten": das Setup einmal frisch durchspielen und bestätigen, dass Admin-Login und
      Grunddaten erscheinen.(→ Aliena/jemand ohne Entwicklungsumgebung)
- [ ] „CMS starten", Schritt 4: Anmeldung mit `ADMIN_USER_MAIL`. Gelesen in
      `setupAdminUser.js`; nicht ausprobiert.
- [ ] „Die Rolle `public` leeren" und „API-Token für die Web-App": Menüpfade im Strapi-Admin-Panel
      prüfen und entscheiden, ob wir sie auf Deutsch oder Englisch abschreiben.
- [ ] `ADMIN_JWT_SECRET`: aus `.env.example` und `docker-compose.development.yml` streichen oder in
      `config/admin.js` wieder nutzen.
