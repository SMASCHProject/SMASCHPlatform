<!-- Banner folgt, sobald das Motiv steht:
<p align="center">
  <img src="docs/images/smasch-banner.png" alt="Zwei Partner arbeiten in einem gemeinsamen Projektraum zusammen" width="100%">
</p>
-->

# Willkommen bei der SMASCH-Plattform 👋

**Schön, dass du da bist!**
Die SMASCH-Plattform ist ein gemeinsamer Projektraum für zwei Partner: Sie planen, erproben
und reflektieren zusammen – auch wenn sie an verschiedenen Orten sind und verschiedene Sprachen sprechen.
Entstanden ist sie in einem Forschungsprojekt mit Partnerschulen. Jetzt ist sie offen für alle,
die sie nutzen, anpassen oder weiterbauen wollen.

![Code: EUPL-1.2](https://img.shields.io/badge/Code-EUPL--1.2-blue)
![Doku: CC BY 4.0](https://img.shields.io/badge/Doku-CC%20BY%204.0-lightgrey)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![Strapi 5](https://img.shields.io/badge/Strapi-5-4945ff)

<details>
<summary><b>About this repository (English)</b></summary>

The SMASCH platform is open-source software for collaborative projects between two partners, such
as schools, educational institutions, NGOs or other organisations. Partners work in a shared project
space, document their experiences on boards, reflect together and decide for themselves what they
share with each other. An optional translation feature (via DeepL) helps across language barriers.
The platform grew out of the research project SMASCH ("Smart Schools") at Helmut Schmidt University
and was decoupled from its school context for reuse.

The documentation is currently available in German only. Code, code comments and commit messages
are in English, and the documentation reads well with machine translation. To try the platform on
your own computer, see the four commands in the section "In vier Befehlen startklar" below.
Translations of the documentation are welcome, see [CONTRIBUTING.md](CONTRIBUTING.md).

Code: EUPL-1.2 · Documentation: CC BY 4.0 · Technical contact: UXMA, <info@uxma.com>

</details>

## Wo möchtest du hin?

Such dir aus, welches Vorhaben am besten zu dir passt.

|     | Du möchtest …                                                     | Dein Einstieg                                                                                                                                                                                |
| --- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 👀  | **erst mal reinschauen:** Was ist das überhaupt?                  | [Die Plattform auf einen Blick](docs/de/00-ueberblick/was-ist-smasch.md)                                                                                                                     |
| 🧪  | **selbst ausprobieren:** auf deinem Rechner, mit Beispieldaten    | [01 Ausprobieren](docs/de/01-schnellstart/README.md)                                                                                                                                         |
| 🤔  | **einschätzen**, ob die Plattform zu euch passt                   | [Voraussetzungen und Grenzen](docs/de/00-ueberblick/was-ist-smasch.md#voraussetzungen-und-grenzen) · [Vom Server zum ersten Projekt](docs/de/00-ueberblick/vom-server-zum-ersten-projekt.md) |
| 🤝  | **lernen**, wie man ein Projekt über die Plattform durchführt     | [02 Erstes Projekt](docs/de/02-erstes-projekt/README.md)                                                                                                                                     |
| ✏️  | **Projektvorlagen bauen** und Inhalte pflegen                     | [04 Projektvorlagen und Inhalte](docs/de/04-vorlagen-und-inhalte/README.md)                                                                                                                  |
| 🛠️  | **die Plattform betreiben:** installieren, aktualisieren, sichern | [06 Betreiben](docs/de/06-betreiben/README.md)                                                                                                                                               |
| 💻  | **den Code anpassen** oder einzelne Teile übernehmen              | [09 Entwicklung](docs/de/09-entwicklung/README.md) · [Architektur](docs/de/09-entwicklung/architektur.md)                                                                                    |

Das vollständige Inhaltsverzeichnis steht in [docs/README.md](docs/README.md).

## In vier Befehlen startklar 🚀

Zum Ausprobieren brauchst du keinen Server, keinen E-Mail-Versand und keinen DeepL-Key.
**Diese Werkzeuge müssen aber vorher auf deinem Rechner installiert sein:**

- **Git**
- **Node.js 24** mit **npm**
- **Podman** mit **podman-compose**

Noch nicht installiert? Die Anleitung für macOS und Windows steht unter
[Werkzeuge installieren](docs/de/09-entwicklung/werkzeuge-installieren.md).
Danach öffnest du ein Terminal im Projektordner und führst diese Befehle aus:

```bash
cp code/cms/.env.example code/cms/.env
make cms                    # CMS starten, richtet auch das API-Token der Web-App ein
make example                # Beispieldaten: das Gartenprojekt & Co.
make install && make web    # Web-App, http://localhost:3001
```

Mit welchen Konten du dich anmeldest, steht in [01 Ausprobieren](docs/de/01-schnellstart/README.md).

## So funktioniert's

```mermaid
flowchart LR
    A(["Partner A"]) <-->|"teilt, was A teilen möchte"| R
    R["🤝 Gemeinsamer Projektraum<br/>Arbeitsphasen · Beiträge · Boards · Fragen"]
    R <-->|"teilt, was B teilen möchte"| B(["Partner B"])
    R -.->|"optional"| T["🌍 Übersetzung zur Überwindung von Sprachbarrieren"]
```

Zwei Partner arbeiten in einem Projektraum an einem Thema. Der Projektraum ist individuell gestaltbar und lässt sich über verschiedene statische und dynamische Bausteine abbilden. Eine Übersetzungsfunktion hilft über mögliche Sprachgrenzen hinweg.

<details>
<summary><b>SMASCH, SMASCH-Plattform, dieses Repo – was ist was?</b></summary>

- **SMASCH** („Smarte Schulen") ist das Forschungsprojekt der Helmut-Schmidt-Universität, in dem
  Partnerschulen gemeinsam Projekte zu Digitalität in der Schule erprobt haben → [smasch.eu](https://smasch.eu)
- **Die laufende Plattform im Projekt** wurde von diesen Partnerschulen genutzt, mit Inhalten aus der Forschung.
- **Dieses Repository** enthält die davon gelöste Fassung: die Software ohne Schulkontext und ohne
  Projektinhalte. Schulen, Bildungseinrichtungen, NGOs und andere Organisationen können sie selbst
  betreiben, anpassen und weiterentwickeln.

</details>

## Gut zu wissen, bevor du startest

- **Zwei Partner pro Projekt:** Die Plattform ist auf die Zusammenarbeit von genau zwei Partnern
  ausgelegt. Einzelne Einrichtungen, größere Netzwerke oder mehr als zwei Partner erfordern
  Änderungen am Code.
- **Selbst betreiben:** Es gibt keinen gehosteten Dienst. Wer die Plattform nutzen will, braucht
  einen eigenen Server sowie Menschen, die Einrichtung, Updates und Datensicherung übernehmen.
- **Übersetzung über DeepL (optional):** Beiträge lassen sich auf Knopfdruck übersetzen, wenn du
  einen eigenen DeepL-API-Key hinterlegst (Free-Kontingent, darüber kostenpflichtig). Ohne Key
  läuft alles andere unverändert. Siehe [Externe Dienste](docs/de/06-betreiben/externe-dienste.md).
- **Ein Gerüst, keine fertigen Inhalte:** Das Repository enthält die Software ohne die Inhalte
  und Materialien aus dem Forschungsprojekt. Zum Ausprobieren gibt es erfundene
  [Beispieldaten](example-protopractice/README.md) mit Projektvorlagen, die du als Muster nehmen
  kannst. Eigene Vorlagen, Aufgaben und Reflexionsfragen legst du im CMS an.

Was organisatorisch, pädagogisch und technisch nötig ist:
[Voraussetzungen und Grenzen](docs/de/00-ueberblick/was-ist-smasch.md#voraussetzungen-und-grenzen)

## Funktionen

- **Persönliche und gemeinsame Zugänge**: Erwachsene melden sich persönlich an,
  Arbeitsgruppen innerhalb von Projekten teilen sich ein Gruppenkonto.
- **Partnerseiten**: Partner stellen sich vor und legen fest, für wen ihre Seite sichtbar ist.
- **Projekträume**: gemeinsamer, in Arbeitsphasen gegliederter Arbeitsbereich zwei
  Tandempartnern.
- **Getrennte und gemeinsame Arbeitsbereiche**: dieselbe Aufgabe nebeneinander oder
  zusammen bearbeiten.
- **Beiträge, Post-its**: Ergebnisse und Rückmeldungen festhalten.
- **Fragebereich**: Fragen/Aufgaben bearbeiten.
- **Kommentare**: Auf Beiträge reagieren.
- **Sichtbarkeitseinstellungen**: jeder Partner entscheidet, was er mit dem Tandempartner teilt.
- **QR-Codes**: einen Arbeitsbereich direkt aufrufen.
- **Mehrsprachige Oberfläche**: Deutsch, Englisch und Polnisch.
- **Übersetzung eigener Inhalte**: User generated content auf Wunsch in eine andere Sprache
  übersetzen.

![Projektraum „Das Gartenprojekt": Tab „Start" mit den fünf Arbeitsphasen und dem Terminboard](docs/images/00-ueberblick/projekt-raum.png)

Alle Funktionen im Detail:
[Die Plattform auf einen Blick](docs/de/00-ueberblick/was-ist-smasch.md)

## Technischer Überblick

Die SMASCH-Plattform besteht aus einer Web-App und einem CMS. Die Web-App ist mit **Next.js 16**
(App Router), **React 19** und **TypeScript** gebaut, nutzt **MUI 6** für die
Oberfläche und **next-intl** für die drei Sprachen. Die Inhalte liefert ein
**Strapi-5-CMS** über eine REST-Schnittstelle; die Anmeldung läuft über **next-auth**
gegen das CMS. Übersetzungen nutzergenerierter Inhalte erzeugt die **DeepL-API**
(optional, eigener API-Key).

## Lizenz

Copyright © 2026 Helmut-Schmidt-Universität.

- **Code:** [EUPL-1.2](https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12) —
  Lizenztext in [`LICENSE`](LICENSE).
- **Dokumentation** (alles unter `docs/`):
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) —
  Lizenzangabe in [`docs/LICENSE`](docs/LICENSE).

Schriften: Montserrat steht unter der [SIL Open Font License 1.1](code/web/src/styles/montserrat/OFL.txt).

## Projekt und Kontakt

- Förderhinweis: Das SMASCH-Projekt wurde durch dtec.bw – Zentrum für Digitalisierungs- und
  Technologieforschung der Bundeswehr gefördert. dtec.bw wird von der Europäi-
  schen Union – NextGenerationEU finanziert.
- Forschungsprojekt: [smasch.eu](https://smasch.eu)
- Technische Fragen und Weiterentwicklung: UXMA als technischer Ansprechpartner, <info@uxma.com>.
- Mitwirken: [`CONTRIBUTING.md`](CONTRIBUTING.md) und der [Verhaltenskodex](CODE_OF_CONDUCT.md).
- Fehler und offene Punkte: im [Issue-Tracker auf GitHub](https://github.com/SMASCHProject/SMASCHPlatform/issues).
- Sicherheitslücken: bitte vertraulich melden, siehe [`SECURITY.md`](SECURITY.md).
