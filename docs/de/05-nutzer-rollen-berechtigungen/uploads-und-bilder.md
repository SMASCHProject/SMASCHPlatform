# Uploads und Bilder

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-12-03

Auf der SMASCH-Plattform lädst du an vielen Stellen Dateien hoch: ein Profilbild, ein Foto auf ein
Post-it, Medien auf ein Beitragsboard oder Bilder und Videos in eine Projektvorlage. Diese Seite
zeigt, **welche Dateien erlaubt sind, wie groß sie sein dürfen und wer sie wieder löschen kann.**

## Wo du Dateien hochlädst

Dateien landen an zwei Orten auf der Plattform:

- **In der Web-App**, beim Arbeiten im Projekt oder am eigenen Konto. Das betrifft alle: dein
  Profilbild, ein Foto auf einem Post-it, Medien auf einem Beitragsboard und die Bilder einer
  Partnerseite.
- **Im [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel)**, beim Bauen einer Projektvorlage.
  Das betrifft Admins & Redaktion. Dort füllst du die Bausteine Medien, Download und 360°-Video mit
  Dateien. Welche Felder das sind, steht in
  [Felder und Eingabemasken](../04-vorlagen-und-inhalte/felder.md#bausteine).

## Welche Dateien erlaubt sind

**Beim Arbeiten in der Web-App:**

| Wofür                      | Erlaubte Dateien                 | Größe     |
| -------------------------- | -------------------------------- | --------- |
| Profilbild                 | Bilder                           | bis 20 MB |
| Foto auf einem Post-it     | Bilder                           | bis 20 MB |
| Galerie einer Partnerseite | Bilder                           | bis 20 MB |
| Medien einer Partnerseite  | Bilder, Videos                   | bis 1 GB  |
| Beitragsboard              | Bilder, Videos, Audio, Dokumente | bis 1 GB  |
| 360°-Video                 | Videos                           | bis 1 GB  |

Dokumente sind PDF, PowerPoint, reiner Text (`.txt`) und CSV.

**Beim Bauen einer Vorlage im Admin-Panel:**

| Baustein   | Erlaubte Dateien                         |
| ---------- | ---------------------------------------- |
| Medien     | Bilder, Videos, Audio und andere Dateien |
| Download   | Bilder und andere Dateien                |
| 360°-Video | Videos, dazu ein Standbild als Bild      |

Auch hier liegt die Grenze bei 1 GB pro Datei.

## Welche Dateien abgelehnt werden

Vier Dateiarten nimmt die Plattform nie an, egal wo du sie hochlädst:

- Bilder im Format **SVG**
- **HTML**-Dateien
- **XML**-Dateien
- **JavaScript**-Dateien

Diese Dateien können Programmcode enthalten, der im Browser anderer Personen läuft. Deshalb lehnt
die Plattform sie überall ab — in der Web-App und im Admin-Panel gleichermaßen.

## Wer eine Datei löschen oder ersetzen darf

Wer eine hochgeladene Datei wieder löschen oder verschieben darf, hängt davon ab, wozu sie gehört:

| Datei                                                                   | Wer darf sie löschen oder ersetzen                             |
| ----------------------------------------------------------------------- | -------------------------------------------------------------- |
| Dein Profilbild                                                         | nur du selbst                                                  |
| Bilder und Medien einer Partnerseite                                    | Mitglieder mit Bearbeitungsrecht für diese Partnerseite        |
| Bilder und Medien in einem Projekt (Post-it-Fotos, Beiträge, Bausteine) | alle, die am Projekt teilnehmen — Inhaber:innen und Mitglieder |
| Im Admin-Panel hochgeladene Dateien                                     | nur im Admin-Panel selbst, nicht aus der Web-App               |

> **Hintergrund für Entwickler:innen:** Das Recht hängt am Ordner, in dem die Datei liegt, nicht an
> einem Eigentümer-Feld. Wie die Plattform das prüft, steht in
> [Rechte und Policies › Uploads](../09-entwicklung/sicherheit.md#uploads).

## Wer eine hochgeladene Datei sehen kann

> [!WARNING]
> Hochgeladene Dateien sind nicht geschützt. Wer die genaue Adresse einer Datei kennt,
> kann sie öffnen — auch ohne Anmeldung.

Die Adresse enthält Zufallszeichen und lässt sich nicht erraten. Sie gilt aber für jede Person, die
sie bekommt, zum Beispiel über eine Weiterleitung. Lade darum nur Dateien hoch, die alle
Beteiligten sehen dürfen. Mehr dazu steht in
[Rechte und Policies › Uploads](../09-entwicklung/sicherheit.md#uploads).

## Siehe auch

- [Felder und Eingabemasken im Strapi-Admin-Panel](../04-vorlagen-und-inhalte/felder.md#bausteine)
  — die Upload-Felder der Bausteine Medien, Download und 360°-Video.
- [Das Strapi-Admin-Panel](../04-vorlagen-und-inhalte/strapi-admin-panel.md) — wie du dort Dateien
  in die Mediathek lädst.
- [Rechte und Policies](../09-entwicklung/sicherheit.md#uploads) — wie die Plattform Upload-Rechte
  technisch durchsetzt.
- [Glossar](../glossar.md) — CMS, Strapi-Admin-Panel.
