# 01 Ausprobieren

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-11-13

Du willst die SMASCH-Plattform erst einmal ansehen, bevor ihr entscheidet? Dann startest du sie auf
deinem eigenen Rechner, mit Testdaten: zwei Partnern und fertigen Testkonten. Du
brauchst dafür keinen Server, keinen E-Mail-Versand und keinen DeepL-Zugang. Etwas Übung mit dem
Terminal hilft. Rechne mit etwa 15 Minuten.

## Was du brauchst

- **Node.js 24** und **npm**
- **Podman** mit **podman-compose**: darin laufen das CMS und seine Datenbank
- **Git**, um das Repository zu holen

Wie du die Werkzeuge auf macOS und Windows installierst, steht unter
[Werkzeuge installieren](../10-entwicklung/werkzeuge-installieren.md).

## Schritt 1: Das CMS starten

> Das CMS speichert alle Inhalte und Konten. Die Werte aus der Vorlage funktionieren lokal so, wie
> sie sind. Mit `ADD_MOCK_DATA=true` aus der Vorlage legt das CMS beim ersten Start einen Kontakt
> und die FAQ an.

**So geht's:**

1. Leg die `.env` des CMS aus der Vorlage an:

    ```bash
    cp code/cms/.env.example code/cms/.env
    ```

2. Starte das CMS von der Wurzel des Repositorys aus:

    ```bash
    make cms
    ```

`make cms` wartet, bis das CMS bereit ist. Der erste Start dauert ein paar Minuten. Danach legt es
`code/web/.env` an und trägt dort ein API-Token ein, mit dem die Web-App das CMS erreicht. Es hat
geklappt, wenn das Terminal `✅ Das CMS läuft.` und `🔑 API-Token` meldet.

## Schritt 2: Beispieldaten einspielen

> Ein Skript legt zwei Partner, vier Einzelmitglieder, drei Projektvorlagen und zwei laufende
> Projekte an. Was es schon gibt, wird übersprungen.

**So geht's:**

```bash
make example
```

Es hat geklappt, wenn das Terminal mit `Fertig!` endet. Was genau eingespielt wird, steht unter
[Beispieldaten](../../../example-protopractice/README.md).

## Schritt 3: Die Web-App starten

**So geht's:**

```bash
make install
make web
```

Es hat geklappt, wenn das Terminal `✅ Die Web-App läuft` meldet und <http://localhost:3001> die
Anmeldung mit den Kacheln **Einzelaccount** und **Gruppenaccount** zeigt.

## Schritt 4: Sich umsehen

> Alle Konten haben das Passwort `smasch-demo`. Personen, Einrichtungen und Orte sind erfunden.

| Konto                         | Wer ist das?                                                                | Partner                          |
| ----------------------------- | --------------------------------------------------------------------------- | -------------------------------- |
| `mira.holler@example.org`     | Gärtnerin, Einzelmitglied mit Recht, die Partnerseite zu bearbeiten         | Gartenwerkstatt Wurzelwerk e. V. |
| `tobias.wendt@example.org`    | Tischler, Einzelmitglied                                                    | Gartenwerkstatt Wurzelwerk e. V. |
| `hanne.brinkmann@example.org` | Koordinatorin des Gartens, Einzelmitglied mit Recht auf die Partnerseite    | Hofgarten Sonnenblume            |
| `jonas.petersen@example.org`  | Betreut die Kindergruppe, Einzelmitglied                                    | Hofgarten Sonnenblume            |
| `Beetbande`                   | Gruppenkonto, so wie es Teilnehmer:innen nutzen (Kachel **Gruppenaccount**) | Gartenwerkstatt Wurzelwerk e. V. |

Ein guter Rundgang:

1. Melde dich als Mira an und öffne das Projekt **Unser Gartenprojekt**. Sieh dir die Tabs an.
2. Im Tab **Planen** wartet ein Post-it der Beetbande auf deine Bestätigung.
3. Melde dich in einem zweiten Browser als **Beetbande** an. Das Gruppenkonto sieht den Tab **Für
   die Begleitung** nicht.
4. Starte als Mira ein neues Projekt mit der Vorlage **Die Pflanzenpost**. Wie das geht, zeigt
   [Ein Projekt starten](../02-erstes-projekt/projekt-starten.md).
5. Alle Bausteine auf einen Blick zeigt das Projekt **Bausteine ausprobieren**. Jeder Baustein
   trägt dort seinen Namen aus dem Admin-Panel und eine kurze Beschreibung.

Klappt ein Schritt nicht? Bekannte Fehler und ihre Lösung stehen unter
[Probleme beim Ausprobieren](../08-fehlerbehebung/ausprobieren.md).

## Was beim Ausprobieren fehlt

- **Übersetzen:** Ohne DeepL-Key zeigt der Knopf **Übersetzen** einen Fehler. Einen kostenlosen Key
  trägst du bei Bedarf in `code/web/.env` ein, siehe
  [DeepL-Key und Tarif](../10-entwicklung/mehrsprachigkeit.md#deepl-key-und-tarif).
- **E-Mails:** Registrierung und Passwort zurücksetzen verschicken lokal keine E-Mails. Nimm die
  Konten aus den Beispieldaten.

## Aufräumen

`make down` stoppt das CMS. Die Daten bleiben erhalten. `make reset` löscht sie, danach fängst
du mit `make cms` und `make example` von vorn an.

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

- [ ] Prüfen, ob `make demo` die Schritte 1 bis 3 in einem Befehl zusammenfassen kann. (→ Birte/Milan)

**Zu prüfen:**

- [ ] Ganze Seite einmal auf einem frischen Rechner durchspielen, Dauer prüfen. (→ Birte/Milan)
