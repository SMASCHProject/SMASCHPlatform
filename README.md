# SMASCH-Plattform

> Open-Source-Software für gemeinsames Arbeiten, Lernen und Reflektieren über Orts- und Sprachgrenzen hinweg.
> Sie ist aus dem Forschungsprojekt SMASCH hervorgegangen und für die Nachnutzung außerhalb des ursprünglichen Schulkontexts aufbereitet.

Auf der SMASCH-Plattform arbeiten zwei Partner in einem gemeinsamen Projektraum an einem Thema.
Sie halten ihre Erfahrungen in Beiträgen und auf Boards fest, tauschen sich über Beiträge, Kommentare und
Fragebereiche aus und entscheiden selbst, was sie miteinander teilen. Eine Übersetzungsfunktion
erleichtert die Zusammenarbeit über Sprachgrenzen hinweg.

Entwickelt wurde die Plattform im Forschungsprojekt SMASCH („Smarte Schulen"), in dem Partnerschulen
gemeinsam Projekte zu Digitalität in der Schule erprobt haben. Dieses Repository enthält die
davon gelöste Fassung: Schulen, Bildungseinrichtungen, NGOs und andere Organisationen können sie
selbst betreiben, für eigene Vorhaben anpassen und weiterentwickeln.

Ausführlich: [Die Plattform auf einen Blick](docs/de/00-ueberblick/was-ist-smasch.md) ·
Forschungsprojekt: [smasch.eu](https://smasch.eu)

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

<!-- Screenshot: Projektraum mit Arbeitsphasen und Boards, images/00-ueberblick/projekt-raum.png -->

Alle Funktionen im Detail:
[Die Plattform auf einen Blick](docs/de/00-ueberblick/was-ist-smasch.md)

## Gut zu wissen, bevor du startest

- **Zwei Partner pro Projekt:** Die Plattform ist auf die Zusammenarbeit von genau zwei Partnern
  ausgelegt. Einzelne Einrichtungen, größere Netzwerke oder mehr als zwei Partner erfordern
  Änderungen am Code.
- **Selbst betreiben:** Es gibt keinen gehosteten Dienst. Wer die Plattform nutzen will, braucht
  einen eigenen Server sowie Menschen, die Einrichtung, Updates und Datensicherung übernehmen.
- **Übersetzung über DeepL:** Die Übersetzung nutzergenerierter Inhalte braucht einen eigenen
  DeepL-API-Key (je nach Umfang kostenpflichtig).
- **Ein Gerüst, keine fertigen Inhalte:** Das Repository enthält die Software ohne die Inhalte,
  Materialien und Logos aus dem Forschungsprojekt. Projektvorlagen, Aufgaben und
  Reflexionsfragen legst du im CMS selbst an.

Was organisatorisch, pädagogisch und technisch nötig ist:
[Voraussetzungen und Grenzen](docs/de/00-ueberblick/was-ist-smasch.md#voraussetzungen-und-grenzen)

## Technischer Überblick

Die SMASCH-Plattform besteht aus einer Web-App und einem CMS. Die Web-App ist mit **Next.js 16**
(App Router), **React 19** und **TypeScript** gebaut, nutzt **MUI 6** für die
Oberfläche und **next-intl** für die drei Sprachen. Die Inhalte liefert ein
**Strapi-5-CMS** über eine REST-Schnittstelle; die Anmeldung läuft über **next-auth**
gegen das CMS. Übersetzungen nutzergenerierter Inhalte erzeugt die **DeepL-API**
(eigener API-Key nötig).

## Schnellstart für Entwickler:innen (lokal)

> **Voraussetzungen:** Node 24, npm und Podman (für das CMS).
>
> Diese Schritte starten eine lokale Entwicklungsumgebung. Für den Betrieb auf einem Server siehe 07 Betreiben (folgt).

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

| Was hast du vor?                                                                              | Hier anfangen                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Einschätzen:** Passt die SMASCH-Plattform zu uns? Was braucht es, wo liegen die Grenzen?    | [Voraussetzungen und Grenzen](docs/de/00-ueberblick/was-ist-smasch.md#voraussetzungen-und-grenzen) · [Eine eigene Plattform starten](docs/de/00-ueberblick/was-ist-smasch.md#eine-eigene-plattform-starten) |
| **Betreiben:** installieren, aktualisieren, sichern (IT-Verantwortliche, Dienstleister:innen) | 07 Betreiben (folgt)                                                                                                                                                                                        |
| **Entwickeln:** den Code anpassen, erweitern oder einzelne Teile übernehmen                   | [10 Entwicklung](docs/de/10-entwicklung/README.md) · [Architektur](docs/de/10-entwicklung/architektur.md)                                                                                                   |
| **Nutzen:** ein Projekt mit einem Partner durchführen (Lehrkräfte, Projektleitungen)          | [02 Erstes Projekt](docs/de/02-erstes-projekt/README.md)                                                                                                                                                    |
| **Inhalte pflegen:** Projektvorlagen erstellen und übersetzen (Admins & Redaktion)            | [04 Projektvorlagen und Inhalte](docs/de/04-vorlagen-und-inhalte/README.md)                                                                                                                                 |

Wer welche Rolle auf der Plattform hat, erklärt [00 Überblick](docs/de/00-ueberblick/README.md).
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

- Forschungsprojekt: [smasch.eu](https://smasch.eu)
- Mitwirken: Ein Leitfaden für Beiträge (`CONTRIBUTING.md`) folgt.
- Fehler und offene Punkte: siehe Issue-Tracker des Projekts.

## TODO

**Vor dem Release:**

- [ ] Screenshot für „Funktionen" aufnehmen und einfügen
      (`images/00-ueberblick/projekt-raum.png`, Alt-Text ergänzen). (→ Aliena)
- [ ] `CONTRIBUTING.md` anlegen und unter „Mitwirken" verlinken. (→ Birte/Milan)
- [ ] Schnellstart auf die `make`-Befehle umstellen und den Link zu 07 Betreiben
      setzen, sobald Makefile bzw. Kapitel existieren. (→ Birte/Milan)
- [ ] Kurzbeschreibung der SMASCH-Plattform mit der HSU abstimmen. (→ Nina/Aliena)
- [ ] „Hier anfangen" und Schnellstart: Link auf 07 Betreiben setzen, sobald das Kapitel existiert. (→ Birte/Milan)
- [ ] „Gut zu wissen": Aussagen zu zwei Partnern, DeepL-Kosten und fehlenden Inhalten gegen
      den finalen Release-Stand prüfen. (→ Birte/Milan)
- [ ] Laufzeit des Forschungsprojekts vereinheitlichen (README früher 2021–26,
      `was-ist-smasch.md` nennt 2024 bzw. 2025–2026). (→ Nina/Aliena)
- [ ] „Projekt und Kontakt": Issue-Tracker verlinken, sobald das Repo auf GitHub öffentlich ist. (→ Birte/Milan)

**Zu prüfen:**

- [ ] Known Issues (SMASCH-153): Export von Projektinhalten mit HSU klären (Redaktions-Punkt 10).
      Gelesen: kein Export-Feature im Frontend, nur der Baustein „DocumentDownload". Nicht geprüft:
      CMS-/Strapi-seitiger Export. (→ HSU/Birte)
- [ ] Known Issues (SMASCH-153): Verhalten bei gleichzeitiger Bearbeitung eines Beitrags in der
      laufenden App prüfen (Redaktions-Punkt 9). Gelesen: keine Sperre/Konfliktprüfung im CMS.
      Nicht geprüft: Live-Verhalten. (→ Birte)
