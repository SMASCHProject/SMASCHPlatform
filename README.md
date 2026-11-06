# SMASCH-Plattform

> Ein Forschungsprojekt, auf dek zwei Partnerschulen gemeinsam an Projekten der arbeiten können, über Orts- und Sprachgrenzen hinweg.

Die Plattform entstand im Projekt SMASCH („Smarte Schulen"), das Schulen von 2021-26 darin unterstützt hat,
sich in einer Kultur der Digitalität zurechtzufinden und sie selbst mitzugestalten.
Auf der Plattform arbeiten zwei Tandemschulen in gemeinsamen Räumen an einem Thema,
halten ihre Erfahrungen in Beiträgen und auf Boards fest und tauschen sich über
Kommentare und Reflexionsfragen aus. Eine Übersetzungsfunktion erleichtert die
Zusammenarbeit über Sprachgrenzen hinweg.

Die SMASCH-Plattform ist Open Source. Wer möchte, kann die Plattform selbst betreiben, für eigene
Vorhaben anpassen und weiterentwickeln.

Ausführlich: [Die Plattform auf einen Blick](docs/de/00-ueberblick/was-ist-smasch.md) ·
Projektseite: [smasch.eu](https://smasch.eu)

## Funktionen

- **Persönliche und gemeinsame Zugänge**: Erwachsene melden sich persönlich an,
  Schülergruppen teilen sich ein Gruppenkonto.
- **Schulprofile und Schulseiten**: Schulen stellen sich vor und legen fest, für wen
  ihre Seite sichtbar ist.
- **Protopraktik-Räume**: gemeinsamer, in Arbeitsphasen gegliederter Arbeitsbereich
  zweier Tandemschulen.
- **Getrennte und gemeinsame Arbeitsbereiche**: dieselbe Aufgabe nebeneinander oder
  zusammen bearbeiten.
- **Beiträge, Post-its und Kommentare**: Ergebnisse und Rückmeldungen festhalten.
- **Reflexionsfragen**: das eigene Vorgehen dokumentieren und auf andere eingehen.
- **Sichtbarkeitseinstellungen**: jede Schule entscheidet, was sie mit der
  Tandemschule teilt.
- **QR-Codes**: einen Arbeitsbereich direkt aufrufen.
- **Mehrsprachige Oberfläche**: Deutsch, Englisch und Polnisch.
- **Übersetzung eigener Inhalte**: Beiträge auf Wunsch in eine andere Sprache
  übersetzen.

<!-- Screenshot: Protopraktik-Raum mit Arbeitsphasen und Boards, images/00-ueberblick/protopraktik-raum.png -->

Alle Funktionen im Detail:
[Die Plattform auf einen Blick](docs/de/00-ueberblick/was-ist-smasch.md)

## Technischer Überblick

Die SMASCH-Plattform besteht aus einer Web-App und einem CMS. Die Web-App ist mit **Next.js 16**
(App Router), **React 19** und **TypeScript** gebaut, nutzt **MUI 6** für die
Oberfläche und **next-intl** für die drei Sprachen. Die Inhalte liefert ein
**Strapi-5-CMS** über eine REST-Schnittstelle; die Anmeldung läuft über **next-auth**
gegen das CMS. Übersetzungen nutzergenerierter Inhalte erzeugt die **DeepL-API**
(eigener API-Key nötig).

## Schnellstart (lokal)

> **Voraussetzungen:** Node 24, npm und Podman (für das CMS).

Die Web-App liegt unter `code/web/`, das CMS unter `code/cms/`. Beide starten in einem
eigenen Terminal, jeweils von der Repo-Wurzel aus.

```bash
# Web-App
cd code/web
cp .env.example .env     # Werte eintragen, u. a. DEEPL_API_KEY
npm install
npm run dev              # http://localhost:3001

# CMS (Podman)
cd code/cms
cp .env.example .env     # Werte eintragen
./localUp.sh             # Strapi-Admin unter http://localhost:1339
```

Eine vollständige Installations- und Betriebsanleitung folgt im Kapitel
07 Betreiben; die Entwicklungsumgebung beschreibt
[10 Entwicklung](docs/de/10-entwicklung/README.md).

## Hier anfangen

| Wer bist du?                                   | Hier anfangen                                                               |
| ---------------------------------------------- | --------------------------------------------------------------------------- |
| Du willst wissen, was die SMASCH-Plattform ist | [00 Überblick](docs/de/00-ueberblick/README.md)                             |
| **Lehrkräfte und Schulen**                     | [02 Erstes Projekt](docs/de/02-erstes-projekt/README.md)                    |
| **Admins & Redaktion** (Vorlagen, Inhalte)     | [04 Projektvorlagen und Inhalte](docs/de/04-vorlagen-und-inhalte/README.md) |
| **Betreiber:innen** (Installation, Betrieb)    | 07 Betreiben (folgt)                                                        |
| **Entwickler:innen** (Code erweitern)          | [10 Entwicklung](docs/de/10-entwicklung/README.md)                          |

Das vollständige Inhaltsverzeichnis steht in [docs/README.md](docs/README.md).

## Lizenz

Copyright © 2026 Helmut-Schmidt-Universität.

- **Code:** [EUPL-1.2](https://interoperable-europe.ec.europa.eu/collection/eupl/eupl-text-eupl-12) —
  Lizenztext in [`LICENSE`](LICENSE).
- **Dokumentation** (alles unter `docs/`):
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) —
  Lizenzangabe in [`docs/LICENSE`](docs/LICENSE).

Schriften: Montserrat steht unter der [SIL Open Font License 1.1](code/web/src/styles/montserrat/OFL.txt).

## Projekt und Kontakt

- Projektseite: [smasch.eu](https://smasch.eu)
- Mitwirken: Ein Leitfaden für Beiträge (`CONTRIBUTING.md`) folgt.

## TODO

**Vor dem Release:**

- [ ] Screenshot für „Funktionen" aufnehmen und einfügen
      (`images/00-ueberblick/projekt-raum.png`, Alt-Text ergänzen). (→ Aliena)
- [ ] `CONTRIBUTING.md` anlegen und unter „Mitwirken" verlinken. (→ Birte/Milan)
- [ ] Schnellstart auf die `make`-Befehle umstellen und den Link zu 07 Betreiben
      setzen, sobald Makefile bzw. Kapitel existieren. (→ Birte/Milan)
- [ ] Kurzbeschreibung der SMASCH-Plattform mit der HSU abstimmen. (→ Nina/Aliena)
