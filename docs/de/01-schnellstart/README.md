# 01 Ausprobieren

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-12-03
>
> **Aufwand (geschätzt):** etwa 30 Minuten, wenn die Werkzeuge schon installiert sind · **Vorkenntnisse:** keine

**Du willst die SMASCH-Plattform erst einmal ansehen, bevor ihr entscheidet?** Dann startest du sie auf
deinem eigenen Rechner, mit Testdaten: zwei Partnern und fertigen Testkonten. Du
brauchst dafür **keinen Server, keinen E-Mail-Versand und keinen DeepL-Zugang.** Etwas Übung mit dem
Terminal hilft. Rechne mit etwa **15 Minuten.**

Neu im Terminal? [Hilfe zur Selbsthilfe](../07-fehlerbehebung/selbsthilfe.md) erklärt, warum
erfolgreiche Befehle oft gar nichts anzeigen und wie du dir bei einem Fehler selbst weiterhilfst.

## Mit KI-Unterstützung ausprobieren

> [!TIP]
> Du musst die Schritte nicht allein durchgehen. Gib einem KI-Assistenten im
> Projektordner diesen Prompt. Er liest die passenden Seiten und führt dich durch das Ausprobieren.

```text
Lies zuerst docs/de/01-schnellstart/README.md. Ziel: die SMASCH-Plattform mit Testdaten lokal auf
<mein Betriebssystem> starten und ansehen. Prüfe mit mir, ob Node 24, npm und Podman
installiert sind (siehe docs/de/09-entwicklung/werkzeuge-installieren.md). Führe mich dann durch die
Schritte: CMS starten, Beispieldaten einspielen, Web-App starten. Erkläre jeden make-Befehl, bevor
ich ihn ausführe. Bei Fehlern hilf mir mit docs/de/07-fehlerbehebung/ausprobieren.md.
```

## Was du brauchst

Ein handelsüblicher Laptop oder PC der letzten Jahre reicht, mit **macOS oder Windows** — alles
läuft auf deinem eigenen Gerät. Im Hintergrund laufen mehrere Programme: die Datenbank, das CMS und
die Web-App. Dein Gerät sollte also etwas Reserve beim Arbeitsspeicher haben. Plane ein paar
Gigabyte freien Speicherplatz ein.

An Software brauchst du:

- **Node.js 24** und **npm**
- **Podman** mit **podman-compose**: darin laufen das CMS und seine Datenbank

Wie du die Werkzeuge auf macOS und Windows installierst, steht unter
[Werkzeuge installieren](../09-entwicklung/werkzeuge-installieren.md).

## Schritt 1: Den Code auf deinen Computer holen

> Der Code von SMASCH liegt in einem Repository auf GitHub. Für einen ersten Blick lädst du ihn
> einmal als ZIP-Archiv herunter.

**So geht's:**

1. Öffne [das Repository auf GitHub](https://github.com/SMASCHProject/SMASCHPlatform). Klick auf den
   Knopf **Code** (grün) und dann auf **Download ZIP**.

2. Entpacke die heruntergeladene Datei. Es entsteht ein Ordner namens `SMASCHPlatform-main`.
   Verschieb ihn auf deinen **Schreibtisch**, damit du ihn leicht wiederfindest.

3. Öffne das Terminal:

    - **macOS:** Spotlight öffnen (`Cmd` + `Leertaste`), `Terminal` eintippen, Enter drücken.
    - **Windows:** **Git Bash** öffnen (gehört zu Git für Windows, siehe
      [Werkzeuge installieren](../09-entwicklung/werkzeuge-installieren.md)).

4. Wechsle im Terminal in den Projektordner:

    ```bash
    cd ~/Desktop/SMASCHPlatform-main
    ```

    > **Tipp:** Statt den Pfad zu tippen, schreibst du `cd ` (mit Leerzeichen am Ende) und ziehst den
    > Ordner vom Schreibtisch ins Terminalfenster. Das Terminal setzt den Pfad selbst ein — dann Enter
    > drücken. So triffst du den richtigen Ort auch, wenn dein Schreibtisch woanders liegt.

Ab hier arbeitest du „von der Wurzel des Repositorys aus": Alle folgenden Befehle startest du in
diesem Ordner.

> [!NOTE]
> **Für Entwickler:innen:** Willst du am Code mitarbeiten, lädst du ihn besser nicht als ZIP,
> sondern klonst das Repository mit Git. Das beschreibt
> [Werkzeuge installieren](../09-entwicklung/werkzeuge-installieren.md#repository-klonen).

> **Kurzform für Eilige:** Hast du die Werkzeuge schon, führt `make demo` die Schritte 2 bis 4 in
> einem Befehl aus (CMS starten, Beispieldaten einspielen, Web-App starten). Nur die CMS-`.env` legst
> du vorher an: `cp code/cms/.env.example code/cms/.env`. Darunter ist jeder Schritt einzeln erklärt.

## Schritt 2: Das CMS starten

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

## Schritt 3: Beispieldaten einspielen

> Ein Skript legt zwei Partner, vier Einzelmitglieder, drei Projektvorlagen und zwei laufende
> Projekte an. Was es schon gibt, wird übersprungen.

**So geht's:**

```bash
make example
```

Es hat geklappt, wenn das Terminal mit `Fertig!` endet. Was genau eingespielt wird, steht unter
[Beispieldaten](../../../example-protopractice/README.md).

## Schritt 4: Die Web-App starten

**So geht's:**

```bash
make install
make web
```

Es hat geklappt, wenn das Terminal `✅ Die Web-App läuft` meldet und <http://localhost:3001> die
Anmeldung mit den Kacheln **Einzelaccount** und **Gruppenaccount** zeigt.

> [!NOTE]
> `localhost` ist dein eigener Rechner. <http://localhost:3001> zeigt also auf die
> Web-App, die gerade bei dir läuft — niemand sonst erreicht sie. Der Zusatz `:3001` ist der Port:
> die „Tür", an der die Web-App auf deinem Rechner wartet. Öffne die Adresse im Browser, per Klick
> oder über die Adresszeile. Was `localhost` sonst noch bedeutet, steht im
> [Glossar](../glossar.md#localhost).

## Schritt 5: Sich umsehen

> Personen, Einrichtungen und Orte sind erfunden. Das Passwort steht bei jedem Konto in der Tabelle.

| Konto                         | Passwort      | Wer ist das?                                                                | Partner                          |
| ----------------------------- | ------------- | --------------------------------------------------------------------------- | -------------------------------- |
| `mira.holler@example.org`     | `smasch-demo` | Gärtnerin, Einzelmitglied mit Recht, die Partnerseite zu bearbeiten         | Gartenwerkstatt Wurzelwerk e. V. |
| `tobias.wendt@example.org`    | `smasch-demo` | Tischler, Einzelmitglied                                                    | Gartenwerkstatt Wurzelwerk e. V. |
| `hanne.brinkmann@example.org` | `smasch-demo` | Koordinatorin des Gartens, Einzelmitglied mit Recht auf die Partnerseite    | Hofgarten Sonnenblume            |
| `jonas.petersen@example.org`  | `smasch-demo` | Betreut die Kindergruppe, Einzelmitglied                                    | Hofgarten Sonnenblume            |
| `Beetbande`                   | `smasch-demo` | Gruppenkonto, so wie es Teilnehmer:innen nutzen (Kachel **Gruppenaccount**) | Gartenwerkstatt Wurzelwerk e. V. |
| `Sonnenkinder`                | `smasch-demo` | Gruppenkonto des Tandempartners (Kachel **Gruppenaccount**)                 | Hofgarten Sonnenblume            |

### Entdeckungstour: ein Garten, zwei Partner 🌱

> In etwa 15 Minuten erlebst du, worum es bei der SMASCH-Plattform geht: Zwei Partner arbeiten
> zusammen, und die Einzelmitglieder entscheiden, was die Gruppen zu sehen bekommen.

> [!TIP]
> Für die Tour brauchst du zwei Fenster, in denen verschiedene Konten angemeldet sind: zum Beispiel
> ein normales und ein privates Browserfenster, oder zwei verschiedene Browser.

1. **Ankommen.** Melde dich über die Kachel **Einzelaccount** als Mira an und öffne das Projekt
   **Unser Gartenprojekt**. Im Tab **Kennenlernen** stellen sich beide Gärten vor, und Hanne vom
   Hofgarten Sonnenblume hat Miras Beitrag schon kommentiert.
2. **Ein Post-it wartet.** Im Tab **Planen** hat die Beetbande ein Post-it geschrieben: „Ein
   Riesenkürbis für das Herbstfest!" Es wartet auf deine Bestätigung. Klick noch nicht.
3. **Die Seite wechseln.** Melde dich im zweiten Fenster über die Kachel **Gruppenaccount** als
   **Sonnenkinder** an, die Gruppe des Hofgartens. Im Tab **Planen** steht an der Stelle des
   Post-its **Verborgen**. Den Tab **Für die Begleitung** sehen die Sonnenkinder gar nicht: Er ist
   nur für Einzelmitglieder.
4. **Freigeben.** Klicke als Mira am Post-it auf **Bestätigen**. Lade das Fenster der Sonnenkinder
   neu: Jetzt sehen sie den Riesenkürbis.
5. **Mitentscheiden.** Mira hat das Projekt angelegt und ist Projekt-Inhaberin. Klicke als Mira
   am Post-it-Board im Tab **Planen** auf **Einstellungen**, schalte **Sichtbar für Partner 2**
   aus und klicke auf **Speichern**. Partner 2 ist hier der Hofgarten Sonnenblume. Lade das Fenster
   der Sonnenkinder neu: Statt des Boards sehen sie **Verborgen**. Schalte die Einstellung danach
   wieder ein.
6. **Selbst loslegen.** Starte als Mira ein neues Projekt mit der Vorlage **Die Pflanzenpost**. Wie
   das geht, zeigt [Ein Projekt starten](../02-erstes-projekt/projekt-starten.md). Alle Bausteine
   auf einen Blick zeigt das Projekt **Bausteine ausprobieren**: Jeder Baustein trägt dort seinen
   Namen aus dem Admin-Panel und eine kurze Beschreibung. Was jeder Baustein kann, erklärt
   [03 Bausteine](../03-bausteine/README.md).

> [!TIP]
> **Geschafft!** 🎉 Du hast das Wichtigste gesehen: Einzelmitglieder sehen immer alles, Gruppen
> sehen, was die Einzelmitglieder freigeben. Mehr dazu steht unter
> [Festlegen, wer ein Board sieht und darauf schreibt](../02-erstes-projekt/im-projekt-arbeiten.md#festlegen-wer-ein-board-sieht-und-darauf-schreibt).
> Wenn du die Plattform wirklich einsetzen willst, zeigt
> [Vom Server zum ersten Projekt](../00-ueberblick/vom-server-zum-ersten-projekt.md), was ansteht.

Klappt ein Schritt nicht? Bekannte Fehler und ihre Lösung stehen unter
[Probleme beim Ausprobieren](../07-fehlerbehebung/ausprobieren.md).

## Was beim Ausprobieren fehlt

- **Übersetzen:** Ohne DeepL-Key zeigt der Knopf **Übersetzen** einen Fehler. Einen kostenlosen Key
  trägst du bei Bedarf in `code/web/.env` ein, siehe
  [DeepL-Key und Tarif](../09-entwicklung/mehrsprachigkeit.md#deepl-key-und-tarif).
- **E-Mails:** Registrierung und Passwort zurücksetzen verschicken lokal keine E-Mails. Nimm die
  Konten aus den Beispieldaten.

## Aufräumen

`make down` stoppt das CMS. Die Daten bleiben erhalten. `make reset` löscht sie, danach fängst
du mit `make cms` und `make example` von vorn an.

> [!WARNING]
> Diese Einrichtung ist nur für deinen eigenen Rechner. Testkonten und Passwörter
> stehen öffentlich in dieser Doku. Für einen Server gilt [06 Betreiben](../06-betreiben/README.md).

## Siehe auch

- [Vom Server zum ersten Projekt](../00-ueberblick/vom-server-zum-ersten-projekt.md) – was nach dem
  Ausprobieren für einen echten Einsatz ansteht.
- [CMS lokal einrichten](../09-entwicklung/cms-einrichten.md) und
  [Web-App lokal einrichten](../09-entwicklung/web-app-einrichten.md) – dieselbe Umgebung im Detail,
  zum Entwickeln.
