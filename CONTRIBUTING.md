# Zur SMASCH-Plattform beitragen

Schön, dass du mitmachen willst. Die SMASCH-Plattform ist freie Software (Code unter EUPL-1.2,
Doku unter CC BY 4.0) und lebt von Beiträgen: Fehlermeldungen, Ideen, Code und Dokumentation.
Diese Seite zeigt, wie das geht.

Neu hier? [`README.md`](README.md) erklärt, was die Plattform ist, und
[`docs/README.md`](docs/README.md) ist das Inhaltsverzeichnis der Doku.

## Verhaltenskodex

Für alle, die mitmachen, gilt unser [Verhaltenskodex](CODE_OF_CONDUCT.md). Mit deinem Beitrag
stimmst du ihm zu. Verstöße meldest du vertraulich an <smasch_mst@hsu.hamburg>.

## Wie du beitragen kannst

- **Fehler melden** — über den [Issue-Tracker auf GitHub](https://github.com/SMASCHProject/SMASCHPlatform/issues).
- **Eine Idee vorschlagen** — ebenfalls als Issue oder schreib uns persönlich, bevor du größere Änderungen baust.
- **Code oder Doku ändern** — als Pull Request (siehe unten).

> **Sicherheitslücken nie öffentlich als Issue.** Melde sie bitte vertraulich, siehe
> [`SECURITY.md`](SECURITY.md).

## Größere Vorhaben und Weiterentwicklung

**UXMA ist der technische Ansprechpartner der SMASCH-Plattform.** Planst du eine größere
Änderung oder hast du Lust, die Plattform weiterzuentwickeln, nimm gerne Kontakt auf:

> 📧 **<info@uxma.com>**

## Fehler melden und Ideen vorschlagen

Nutze den [Issue-Tracker auf GitHub](https://github.com/SMASCHProject/SMASCHPlatform/issues). Beim Anlegen helfen dir Vorlagen für Fehler und für Ideen.
Schau vorher kurz, ob es dein Anliegen schon als Issue gibt. Je genauer eine Fehlermeldung ist
(Schritte, erwartetes und tatsächliches Verhalten, betroffener Bereich), desto schneller lässt
sie sich bearbeiten.

## Entwicklungsumgebung einrichten

Die Einrichtung ist in der Doku beschrieben — wir verlinken sie, statt sie hier zu doppeln:

- **Ausprobieren mit Testdaten:** [01 Ausprobieren](docs/de/01-schnellstart/README.md)
- **Entwickeln:** [10 Entwicklung](docs/de/10-entwicklung/README.md), besonders
  [Web-App lokal einrichten](docs/de/10-entwicklung/web-app-einrichten.md) und
  [CMS lokal einrichten](docs/de/10-entwicklung/cms-einrichten.md)

Kurz: Du brauchst **Node 24** (siehe `.nvmrc`), **npm**, **Podman** mit **podman-compose** und
**Git**. Der Code liegt unter `code/web/` (Web-App) und `code/cms/` (CMS), die Doku unter `docs/`.

## Änderungen einreichen

1. **Forke** das Repository und erstelle einen Branch für deine Änderung.
2. **Baue** deine Änderung. Halte sie klein und auf ein Thema fokussiert.
3. **Prüfe** sie lokal für deinen Bereich — Doku: `npm run lint:docs` (im Repo-Root); Web-App
   (`code/web/`): `npm run check` und `npm test`, bei UI-Änderungen zusätzlich `npm run test:a11y`;
   CMS (`code/cms/`): `npm run lint` und `npm test`.
4. **Passe die Doku im selben PR an**, wenn sich dadurch Verhalten ändert.
5. **Öffne einen Pull Request gegen `main`.** Verweise auf das zugehörige Issue (`Closes #123`)
   und beschreibe kurz, was und warum.

## Commit-Nachrichten

- Eine kurze Zusammenfassung im Imperativ, auf Englisch (z. B. `Fix broken link in setup guide`).
- Verweise auf das Issue, wenn es eins gibt (`#123`).
- Ein festes Schema ist nicht nötig.

## Lizenz und Rechte

Mit deinem Beitrag stimmst du zu, dass er unter der Lizenz des jeweiligen Teils veröffentlicht wird:

- **Code** (`code/`, Beispiele, Skripte): [EUPL-1.2](LICENSE)
- **Dokumentation** (`docs/`): [CC BY 4.0](docs/LICENSE)

Du bestätigst damit, dass du die Rechte an deinem Beitrag hast. Eine gesonderte Vereinbarung (CLA) verlangen wir nicht.

## Fragen

- **Zum Projekt und zur Nachnutzung:** [smasch.eu](https://smasch.eu) oder <smasch_mst@hsu.hamburg>.
- **Technisch:** UXMA unter <info@uxma.com> — siehe
  [Größere Vorhaben und Weiterentwicklung](#größere-vorhaben-und-weiterentwicklung).
