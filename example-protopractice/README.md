# Beispieldaten

Dieser Ordner enthält erfundene Beispieldaten für die SMASCH-Plattform und ein Skript, das sie in
ein laufendes CMS einspielt. Damit siehst du die Plattform beim Ausprobieren nicht leer, sondern mit
Partnern, Projektvorlagen und einem laufenden Projekt.

```bash
make cms       # CMS starten, falls es noch nicht läuft
make example   # Beispieldaten einspielen
```

Wie du die Plattform auf deinem Rechner startest, steht in
[01 Ausprobieren](../docs/de/01-schnellstart/README.md).

## Was eingespielt wird

| Datei                                      | Inhalt                                                                                                                                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data/partners.json`                       | 2 Partner (Gartenwerkstatt Wurzelwerk e. V., Hofgarten Sonnenblume), als Tandempartner verbunden, und 4 Einzelmitglieder mit Profil, Fachgebieten und Sprachen         |
| `data/das-gartenprojekt.json`              | Projektvorlage „Das Gartenprojekt": 6 Tabs mit einem Untertab, jede Art von Board einmal, ein Tab nur für Einzelmitglieder                                             |
| `data/die-pflanzenpost.json`               | Projektvorlage „Die Pflanzenpost": 4 Tabs, ein kurzes Projekt für den Einstieg                                                                                         |
| `data/alle-bausteine.json`                 | Projektvorlage „Alle Bausteine“: kein echter Inhalt, sondern jeder Baustein einmal, mit seinem Namen aus dem Admin-Panel als Titel und einer Beschreibung, was er kann |
| `data/projekt-unser-gartenprojekt.json`    | Ein gestartetes Projekt „Unser Gartenprojekt" mit 2 Gruppenkonten und ersten Beiträgen, einem Kommentar, Post-its und einem Termin                                     |
| `data/projekt-bausteine-ausprobieren.json` | Ein gestartetes, leeres Projekt „Bausteine ausprobieren“ mit der Vorlage „Alle Bausteine“, zum Ausprobieren aller Boards                                               |
| `data/media/`                              | Bilder, PDF und 360°-Video für die Bausteine „Medien“, „Download“ und „360°-Video“. Herkunft und Lizenzen siehe [Medien und Lizenzen](#medien-und-lizenzen)            |

Die Projektvorlagen gibt es auf Deutsch und Englisch. Fachgebiete und Sprachen legt das CMS beim
Start selbst an, das Skript ordnet sie nur zu. Kontakt und FAQ legt das CMS mit
`ADD_MOCK_DATA=true` an (`code/cms/src/seed/mock/`). Alle Personen, Einrichtungen und Orte sind
erfunden. Alle Konten haben das Passwort `smasch-demo`.

| Konto                                             | Rolle                                             | Partner                 |
| ------------------------------------------------- | ------------------------------------------------- | ----------------------- |
| `mira.holler@example.org`                         | Einzelmitglied, darf die Partnerseite bearbeiten  | Wurzelwerk              |
| `tobias.wendt@example.org`                        | Einzelmitglied                                    | Wurzelwerk              |
| `hanne.brinkmann@example.org`                     | Einzelmitglied, darf die Partnerseite bearbeiten  | Sonnenblume             |
| `jonas.petersen@example.org`                      | Einzelmitglied                                    | Sonnenblume             |
| `Beetbande`                                       | Gruppenkonto im Projekt                           | Wurzelwerk              |
| `Testgruppe Wurzelwerk`, `Testgruppe Sonnenblume` | Gruppenkonten im Projekt „Bausteine ausprobieren“ | Wurzelwerk, Sonnenblume |
| `Sonnenkinder`                                    | Gruppenkonto im Projekt                           | Sonnenblume             |

Im Tab „Planen" wartet ein Post-it der Beetbande auf Bestätigung. Melde dich als Mira oder Tobias
an, um das Bestätigen auszuprobieren.

## Wie das Skript arbeitet

`seed.mjs` spricht nur über HTTP mit dem CMS. Partner, Konten und Projektvorlagen legt es über das
Strapi-Admin-Panel an, das Projekt und die Einträge so, wie es die Web-App tut. Am Code des CMS
ändert es nichts.

- **Mehrfach ausführbar:** Was es schon gibt (Partner, Konto, Vorlage oder Projekt mit gleichem
  Namen), überspringt das Skript.
- **Anmeldung im Admin-Panel:** mit `ADMIN_USER_MAIL` und `ADMIN_USER_PASSWORD` aus
  `code/cms/.env`. Andere Werte gibst du mit `ADMIN_EMAIL` und `ADMIN_PASSWORD` mit.
- **Adresse des CMS:** `http://localhost:1339`, sonst `STRAPI_URL`.

> [!WARNING]
> Nur für deinen eigenen Rechner. Die Passwörter stehen öffentlich in diesem Repository.

## Medien und Lizenzen

Für die Dateien unter `data/media/` gelten weder die EUPL des Codes noch die CC BY 4.0 der Doku,
sondern die Angaben in dieser Tabelle.

| Datei                   | Herkunft                                                                                                                                                                                                                                                                  | Lizenz                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `360-video.mp4`         | [„360-Degree Adventure with a Border Collie Dog“](https://www.pexels.com/video/360-degree-adventure-with-a-border-collie-dog-37924049/) von [Michal Petráš](https://www.pexels.com/@michal-petras-2152077115/) auf Pexels, für das Repository auf 1920 × 1080 verkleinert | [Pexels-Lizenz](https://www.pexels.com/license/) |
| `360-video-poster.png`  | Standbild aus `360-video.mp4`                                                                                                                                                                                                                                             | [Pexels-Lizenz](https://www.pexels.com/license/) |
| `beispielbild-1.jpg`    | [„Serene Public Park Landscape with Garden Bench“](https://www.pexels.com/photo/serene-public-park-landscape-with-garden-bench-32759035/) von [Alex Ohan](https://www.pexels.com/@alex-ohan-2150877096/) auf Pexels, für das Repository verkleinert                       | [Pexels-Lizenz](https://www.pexels.com/license/) |
| `beispielbild-2.jpg`    | [„Field of Daisies in Bloom at Botanical Garden“](https://www.pexels.com/photo/field-of-daisies-in-bloom-at-botanical-garden-38673904/) von [Tobi & Chris](https://www.pexels.com/@tobiandchris/) auf Pexels, für das Repository verkleinert                              | [Pexels-Lizenz](https://www.pexels.com/license/) |
| `beispiel-download.pdf` | Selbst erstellt                                                                                                                                                                                                                                                           | CC0                                              |

## Eigene Beispieldaten

Die Dateien unter `data/` kannst du anpassen oder als Muster für eigene Vorlagen nehmen. Texte für
beide Sprachen stehen als `{ "de": "…", "en": "…" }`. Wie eine Projektvorlage aufgebaut ist,
erklärt [Eine Projektvorlage erstellen](../docs/de/04-vorlagen-und-inhalte/vorlage-erstellen.md).
