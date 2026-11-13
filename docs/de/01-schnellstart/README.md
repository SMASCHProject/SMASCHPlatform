# 01 Ausprobieren

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-11-13

Du willst die SMASCH-Plattform erst einmal ansehen, bevor ihr entscheidet? Dann startest du sie auf
deinem eigenen Rechner, mit Testdaten: zwei Partnern und fertigen Testkonten. Du
brauchst dafür keinen Server, keinen E-Mail-Versand und keinen DeepL-Zugang. Etwas Übung mit dem
Terminal hilft. Rechne mit etwa 30 Minuten.

## Was du brauchst

- **Node.js 24** und **npm**
- **Podman** mit **podman-compose**: darin laufen das CMS und seine Datenbank
- **Git**, um das Repository zu holen

Wie du die Werkzeuge auf macOS und Windows installierst, steht unter
[Werkzeuge installieren](../10-entwicklung/werkzeuge-installieren.md).

## Schritt 1: Das CMS mit Testdaten starten

> Das CMS speichert alle Inhalte und Konten.
> Mit `ADD_MOCK_DATA=true` legt es beim ersten Start zwei erfundene Partner und Testkonten an.

**So geht's:**

1. Leg die `.env` des CMS aus der Vorlage an:

    ```bash
    cp code/cms/.env.example code/cms/.env
    ```

2. Öffne `code/cms/.env` und setz `ADD_MOCK_DATA=true`. Alle anderen Werte aus der Vorlage
   funktionieren lokal so, wie sie sind.
3. Starte das CMS von der Wurzel des Repositorys aus:

    ```bash
    make cms
    ```

Es hat geklappt, wenn <http://localhost:1339/admin> die Anmeldung des Strapi-Admin-Panels zeigt.
Der erste Start dauert ein paar Minuten.

## Schritt 2: Ein Token für die Web-App anlegen

> Die Web-App braucht ein Token, um mit dem CMS zu sprechen. Das legst du einmal im
> Strapi-Admin-Panel an.

**So geht's:**

1. Melde dich unter <http://localhost:1339/admin> an, mit `admin@example.org` und dem Passwort
   `Admin-Demo-1234` aus der Vorlage.
2. Leg unter **Einstellungen** → **API-Tokens** ein Token vom Typ **Benutzerdefiniert** an. Welche
   Aktionen es braucht, steht unter
   [API-Token für die Web-App](../10-entwicklung/cms-einrichten.md#api-token-für-die-web-app).
3. Kopiere das Token. Strapi zeigt es nur einmal an.

## Schritt 3: Die Web-App starten

**So geht's:**

1. Leg die `.env` der Web-App aus der Vorlage an:

    ```bash
    cp code/web/.env.example code/web/.env
    ```

2. Trag in `code/web/.env` ein:
    - bei `STRAPI_API_TOKEN` das Token aus Schritt 2,
    - bei `SECRET` einen Zufallswert, z. B. aus `openssl rand -base64 32`.
3. Installiere die Pakete und starte die Web-App:

    ```bash
    make install
    make web
    ```

Es hat geklappt, wenn <http://localhost:3001> die Anmeldung mit den Kacheln **Einzelaccount** und
**Gruppenaccount** zeigt.

## Schritt 4: Mit Testkonten umsehen

> Alle Testkonten haben das Passwort `smasch-demo`.

| Konto                       | Was du damit siehst                                 | Partner                   |
| --------------------------- | --------------------------------------------------- | ------------------------- |
| `alex.beispiel@example.org` | Einzelmitglied, darf die Partnerseite bearbeiten    | Partner aus Musterstadt   |
| `sam.muster@example.org`    | Einzelmitglied ohne besondere Rechte                | Partner aus Musterstadt   |
| `jan.kowalski@example.org`  | Einzelmitglied beim Tandempartner                   | Partner aus Beispielstadt |
| `Arbeitsgruppe Alpha`       | Ein Gruppenkonto, so wie es Teilnehmer:innen nutzen | Partner aus Musterstadt   |

Ein guter Rundgang: Melde dich als Alex an, sieh dir Profil und Partnerseite an und starte ein
Projekt mit dem Partner aus Beispielstadt. Melde dich danach in einem zweiten Browser als Jan an.
Wie ein Projekt abläuft, zeigt [02 Erstes Projekt](../02-erstes-projekt/README.md).

## Was beim Ausprobieren fehlt

- **Projektvorlagen:** Die Testdaten bringen keine mit. Ohne Vorlage lässt sich kein Projekt
  starten. Wie du eine baust, steht unter
  [Eine Projektvorlage erstellen](../04-vorlagen-und-inhalte/vorlage-erstellen.md).
- **Übersetzen:** Ohne DeepL-Key zeigt der Knopf **Übersetzen** einen Fehler. Einen kostenlosen Key
  trägst du bei Bedarf in `code/web/.env` ein, siehe
  [DeepL-Key und Tarif](../10-entwicklung/mehrsprachigkeit.md#deepl-key-und-tarif).
- **E-Mails:** Registrierung und Passwort zurücksetzen verschicken lokal keine E-Mails. Nimm die
  Testkonten.

## Aufräumen

`make down` stoppt das CMS. Die Daten bleiben erhalten, bis du die Container-Volumes löschst.

> **Achtung:** Diese Einrichtung ist nur für deinen eigenen Rechner. Testkonten und Passwörter
> stehen öffentlich in dieser Doku. Für einen Server gilt [07 Betreiben](../07-betreiben/README.md).

## Siehe auch

- [Vom Server zum ersten Projekt](../00-ueberblick/vom-server-zum-ersten-projekt.md) – was nach dem
  Ausprobieren für einen echten Einsatz ansteht.
- [CMS lokal einrichten](../10-entwicklung/cms-einrichten.md) und
  [Web-App lokal einrichten](../10-entwicklung/web-app-einrichten.md) – dieselbe Umgebung im Detail,
  zum Entwickeln.

## TODO

**Vor dem Release:**

- [ ] „Was beim Ausprobieren fehlt": Sobald `example-protopractice/` eine Beispiel-Projektvorlage
      enthält, sie hier einspielen lassen und den Punkt „Projektvorlagen" ersetzen. (→ Birte/Milan)
- [ ] Prüfen, ob `make demo` diese Schritte zusammenfassen kann (Token automatisch anlegen?), und
      die Seite dann kürzen. (→ Birte/Milan)

**Zu prüfen:**

- [ ] Ganze Seite einmal auf einem frischen Rechner durchspielen, Dauer prüfen. (→ Birte/Milan)
- [ ] „Schritt 4": Der vierte Eintrag in `code/cms/src/seed/mock/users.json` ist ein Gruppenkonto
      mit der E-Mail-Adresse von Alex. Prüfen, ob die Anmeldung als „Arbeitsgruppe Alpha" klappt.
      (→ Birte/Milan)
