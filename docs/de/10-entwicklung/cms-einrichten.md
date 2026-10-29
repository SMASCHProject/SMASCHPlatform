# CMS lokal einrichten

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

Das **CMS** ist das Programm, in dem alle Inhalte liegen: Schulen, Konten, Protopraktiken und ihre
Bausteine. Es ist ein [Strapi](https://strapi.io)-Projekt und liegt im Monorepo unter `code/cms`.
Diese Seite zeigt dir, wie du das CMS lokal in Containern startest, einen Admin-Account bekommst und
ein API-Token erzeugst, damit die Web-App mit dem CMS reden kann. Wie du die Web-App einrichtest,
steht in [Web-App lokal einrichten](web-app-einrichten.md).

## Voraussetzungen

> Das CMS läuft lokal in Containern. Dafür brauchst du Podman.

- **Podman** und **podman-compose**. Das Start-Skript `./localUp.sh` ruft `podman-compose` auf.
- **Git**, um das Repository zu holen.

## CMS starten

> Ein Skript baut und startet zwei Container: Strapi und eine MySQL-Datenbank. Beim ersten Start legt
> das CMS einen Admin-Account an und spielt Demo-Daten ein.

**So geht's:**

1. In das CMS-Verzeichnis wechseln und die `.env` aus der Vorlage anlegen.

    ```bash
    cd smasch/code/cms
    cp .env.example .env
    ```

2. Die Werte in `.env` eintragen (siehe [Umgebungsvariablen](#umgebungsvariablen-env)).

3. Die Container bauen und starten.

    ```bash
    ./localUp.sh
    ```

    Das Skript fährt zuerst laufende Container herunter und startet sie neu, damit Änderungen greifen.
    Danach läuft Strapi auf <http://localhost:1339>, die MySQL-Datenbank auf Port `3307`.

4. Das Strapi-Admin-Panel öffnen: <http://localhost:1339/admin>. Melde dich mit den
   `ADMIN_USER_*`-Daten aus deiner `.env` an.

## Umgebungsvariablen (.env)

> Diese Variablen musst du vor dem ersten Start setzen. Die vollständige Liste steht in
> `code/cms/README.md` und der [Strapi-Doku](https://docs.strapi.io).

| Variable                                                                                                           | Zweck                                                          | Beispiel / Platzhalter |
| ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ---------------------- |
| `APP_KEYS`                                                                                                         | Session-Schlüssel von Strapi (kommaseparierte Liste)           | `<key1>,<key2>`        |
| `API_TOKEN_SALT`                                                                                                   | Salt für API-Tokens                                            | `<zufaelliger-string>` |
| `TRANSFER_TOKEN_SALT`                                                                                              | Salt für Transfer-Tokens                                       | `<zufaelliger-string>` |
| `JWT_SECRET`                                                                                                       | Signiert die Nutzer-Sessions                                   | `<zufaelliger-string>` |
| `ADMIN_JWT_SECRET`                                                                                                 | Signiert die Admin-Panel-Sessions                              | `<zufaelliger-string>` |
| `DATABASE_NAME`                                                                                                    | Name der Datenbank                                             | `strapi`               |
| `DATABASE_USERNAME`                                                                                                | Datenbank-Benutzer                                             | `strapi`               |
| `DATABASE_PASSWORD`                                                                                                | Datenbank-Passwort — muss zum Healthcheck der Container passen | `rootpassword`         |
| `ADMIN_USER_MAIL` / `ADMIN_USER_PASSWORD` / `ADMIN_USER_USERNAME` / `ADMIN_USER_FIRSTNAME` / `ADMIN_USER_LASTNAME` | Der Admin-Account, den das CMS beim ersten Start anlegt        | `admin@example.org`    |

> **Achtung:** Setze `DATABASE_PASSWORD` lokal auf `rootpassword`. Der Healthcheck der
> MySQL-Containers prüft genau dieses Passwort; passt es nicht, wird der Container nie „healthy", und
> Strapi startet wegen `depends_on` nicht.

Die Schlüssel und Salts sind zufällige Strings. Einen erzeugst du mit `openssl rand -base64 32`.
`APP_KEYS` ist eine durch Kommas getrennte Liste solcher Strings.

<details>
<summary>Technische Details: Container-interne vs. Host-Werte</summary>

Die Container überschreiben einige `.env`-Werte für das interne Netzwerk: Strapi erreicht die
Datenbank unter `smaschDB:3306`, nicht unter `localhost:3307`. Die Host-Ports `1339` (Strapi) und
`3307` (MySQL) gelten für Zugriffe von außerhalb der Container, etwa beim nativen Betrieb. Nachzulesen
im `environment`-Block von `code/cms/docker-compose.development.yml`.

</details>

## API-Token für die Web-App

> Die Web-App liest das CMS über ein API-Token. Das legst du von Hand im Admin-Panel an.

**So geht's:**

1. Im Strapi-Admin-Panel unter **Settings → API Tokens** ein neues Token anlegen (Typ **Full
   access** oder ein passendes Custom-Token).
2. Das Token kopieren — Strapi zeigt es nur einmal an.
3. In der `.env` der Web-App (`code/web`) eintragen:

    ```bash
    STRAPI_BASE_URL=http://localhost:1339
    STRAPI_API_TOKEN=<dein-token>
    ```

Danach spricht die Web-App mit dem lokalen CMS (siehe
[Web-App lokal einrichten](web-app-einrichten.md)).

## Demo-Daten

> Beim ersten Start spielt das CMS Demo-Daten ein. Ein Dump aus der Produktion ist nicht nötig.

Das CMS legt die Demo-Inhalte beim Booten an (`code/cms/src/bootstrap/seedDB.js`). So siehst du im
Admin-Panel und in der Web-App sofort Beispiel-Schulen und -Protopraktiken.

## Nützliche Befehle

> Die Befehle aus `code/cms/package.json`. Für den Container-Betrieb brauchst du nur `./localUp.sh`;
> diese hier sind für den nativen Betrieb und die Entwicklung.

| Befehl                   | Was er tut                                         |
| ------------------------ | -------------------------------------------------- |
| `npm run develop`        | Strapi im Entwicklungsmodus (Content-Type Builder) |
| `npm run build`          | Admin-Panel bauen                                  |
| `npm run test`           | Jest-Tests                                         |
| `npm run lint`           | ESLint über den Code                               |
| `npm run generate-types` | TypeScript-Typen aus dem Schema erzeugen           |

## Fallen

- **Portkonflikt mit dem tash-Stack** — Was passiert: Statt SMASCH antwortet ein anderes Backend auf
  <http://localhost:1339>, oder der Start scheitert an belegten Ports. Warum: Der tash-Stack nutzt
  dieselben Ports; der Strapi-Container bildet `1339` auf containerinternes `1337` ab. Was tun: Den
  tash-Stack stoppen, bevor du SMASCH startest.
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
- [Rechte und Policies](sicherheit.md) — Rollen, Permissions und Policies im CMS.

## TODO

**Vor dem Release:**

- [ ] `code/cms/README.md`: den Setup-Text durch einen Link auf diese Seite ersetzen (braucht ein Go,
      weil es im CMS-Verzeichnis liegt).
- [ ] „Demo-Daten": auf die Anonymisierung der Demo-Daten verweisen, sobald sie steht (Ticket
      SMASCH-128).
- [ ] Die Variablen für den Betrieb (`PROD_TRANSFER_TOKEN`, `NODEMAILER_*`) nach „07 Betreiben"
      umziehen, sobald das Kapitel existiert.

**Zu prüfen:**

- [ ] „API-Token": dass kein Bootstrap/Seed ein API-Token anlegt und man es wirklich von Hand
      erzeugen muss. Abgeleitet aus `code/cms/src/bootstrap/` und `src/seed/` (kein Token-Code
      gefunden), nicht im laufenden Admin-Panel geprüft.
- [ ] „DATABASE_PASSWORD = rootpassword": der Healthcheck in
      `docker-compose.development.yml` ist auf `rootpassword` hartkodiert. Abgeleitet aus der Datei,
      nicht mit einem anderen Passwort gegengeprüft.
- [ ] „Umgebungsvariablen": `ADMIN_JWT_SECRET` wird vom Container genutzt (`environment`-Block), fehlt
      aber in `code/cms/.env.example`. Prüfen und in der Vorlage ergänzen (CMS-Diff, braucht ein Go).
- [ ] `FRONTEND_BASE_URL` steht in `code/cms/.env.example` auf `http://localhost:3000`, die Web-App
      läuft lokal aber auf `3001`. Für den lokalen Bestätigungs-E-Mail-Link prüfen und angleichen.
- [ ] „CMS starten": das Setup einmal frisch durchspielen und bestätigen, dass Admin-Login und
      Demo-Daten erscheinen.
