# 03 Bausteine

> **Für:** Einzelmitglieder · Admins & Redaktion
>
> **Zuletzt geprüft:** 2026-11-23

Ein [Baustein](../glossar.md#baustein) ist ein Inhalt oder Abschnitt in einem
[Tab](../glossar.md#tab): ein Text, ein Video, ein Download oder ein interaktives Board. Du
setzt Bausteine beim Bauen einer [Projektvorlage](../glossar.md#projektvorlage) zusammen; ein
Tab zeigt sie in der Reihenfolge, in der du sie anordnest. Dieses Kapitel erklärt **Baustein für
Baustein, was er kann und wann du ihn einsetzt.** Welche Felder du dabei ausfüllst, steht
gesammelt in [Felder und Eingabemasken](../04-vorlagen-und-inhalte/felder.md#bausteine).

## Zwei Arten von Bausteinen

- **Inhalts-Bausteine** zeigen etwas, das du als Redaktion fertig einträgst. Die Mitglieder
  lesen und sehen sie, schreiben aber nicht hinein. Dazu gehören Text, Medien, 360°-Video,
  Download, H5P, Aufklappbereich und Zeitstrahl — alle auf einer Seite:
  [Inhalts-Bausteine](inhalts-bausteine.md).
- **Interaktive Boards** sind Flächen, auf denen die Teilnehmer:innen beider Partner im
  laufenden Projekt arbeiten. In der Vorlage legst du nur die leere Struktur an; gefüllt werden
  sie später im Projekt. Jedes Board hat eine eigene Seite:
    - [Beitragsboard](beitragsboard.md) — längere Beiträge und Medien
    - [Post-it-Board](post-it-board.md) — kurze Notizen auf Karten
    - [Fragebereich](fragebereich.md) — Fragen mit Antwortfeld
    - [Terminboard](terminboard.md) — gemeinsame Termine

## Überblick

| Baustein                                                | Was er zeigt oder kann             | Art    |
| ------------------------------------------------------- | ---------------------------------- | ------ |
| [Text](inhalts-bausteine.md#text)                       | Formatierter Text (Markdown)       | Inhalt |
| [Medien](inhalts-bausteine.md#medien)                   | Bilder und Videos                  | Inhalt |
| [360°-Video](inhalts-bausteine.md#360-video)            | Rundum-Video zum Schwenken         | Inhalt |
| [Download](inhalts-bausteine.md#download)               | Dateien zum Herunterladen          | Inhalt |
| [H5P](inhalts-bausteine.md#h5p)                         | Interaktive H5P-Lernelemente       | Inhalt |
| [Aufklappbereich](inhalts-bausteine.md#aufklappbereich) | Auf- und zuklappbare Abschnitte    | Inhalt |
| [Zeitstrahl](inhalts-bausteine.md#zeitstrahl)           | Punkte auf einer Zeitachse         | Inhalt |
| [Beitragsboard](beitragsboard.md)                       | Beiträge aus Text und Medien       | Board  |
| [Post-it-Board](post-it-board.md)                       | Kurze Notizen auf Karten           | Board  |
| [Fragebereich](fragebereich.md)                         | Fragen, die Mitglieder beantworten | Board  |
| [Terminboard](terminboard.md)                           | Termine, die Mitglieder eintragen  | Board  |

## Gemeinsame Konzepte

**Titel und Beschreibung.** Fast jeder Baustein hat eine optionale Überschrift und einen
Beschreibungstext darüber. Beides darf leer bleiben.

**QR-Code.** Ein Baustein kann einen Knopf einblenden, über den Teilnehmer:innen ihn direkt auf
dem Handy öffnen. Wie das beim Arbeiten aussieht, steht in
[Einen Baustein per QR-Code teilen](../02-erstes-projekt/im-projekt-arbeiten.md#einen-baustein-per-qr-code-teilen).

**Getrennt oder gemeinsam (nur Boards).** Ein Board hat entweder einen Arbeitsbereich für beide
Partner zusammen oder je einen pro Partner. Das entscheidest du über die Zahl der
[Container](../glossar.md#container): einer heißt gemeinsam, zwei heißt getrennt.

**Wer sieht und schreibt (nur Boards).** Jedes Board außer dem Terminboard hat Einstellungen
dafür, welcher Partner es sieht und beschreibt und ob neue Einträge erst bestätigt werden
müssen. Zu Beginn sehen und schreiben beide Partner überall. Im laufenden Projekt ändern
[Projekt-Inhaber:innen](../glossar.md#projekt-inhaberin) die Einstellungen; siehe
[Festlegen, wer ein Board sieht und darauf schreibt](../02-erstes-projekt/im-projekt-arbeiten.md#festlegen-wer-ein-board-sieht-und-darauf-schreibt).

## Im Beispielprojekt ansehen

Wenn du die Plattform mit Beispieldaten startest (`make example`, siehe
[01 Ausprobieren](../01-schnellstart/README.md)), findest du jeden Baustein live. Öffne die
laufende Web-App unter <http://localhost:3001>, melde dich an (die Konten stehen in
[01 Ausprobieren](../01-schnellstart/README.md)) und wechsle ins Projekt:

- Das Projekt **Bausteine ausprobieren** (Vorlage „Alle Bausteine") zeigt jeden Baustein einmal,
  nach Tabs sortiert, mit seinem Namen aus dem Admin-Panel und einer kurzen Beschreibung. Hier
  probierst du die leeren Boards gefahrlos aus.
- Das Projekt **Unser Gartenprojekt** zeigt die Boards mit echten Beiträgen, Post-its, einer
  Frage und einem Termin.

Die genaue Fundstelle steht auf jeder Baustein-Seite.

> **Lieber die Felder und die Struktur statt der Ansicht?** Die Vorlagen hinter diesen Projekten
> bearbeitest du im Strapi-Admin-Panel unter <http://localhost:1339/admin>. Das hat eine eigene
> Anmeldung — dein Konto aus der Web-App gilt dort nicht; siehe
> [Das Strapi-Admin-Panel](../04-vorlagen-und-inhalte/strapi-admin-panel.md).

> [!NOTE]
> Diese Adressen führen auf deinen eigenen Rechner und funktionieren nur, solange die
> Plattform dort läuft. `localhost:3001` ist die Web-App, `localhost:1339` das CMS.

## Siehe auch

- [Felder und Eingabemasken im Strapi-Admin-Panel](../04-vorlagen-und-inhalte/felder.md#bausteine)
  — jedes Feld jedes Bausteins.
- [Eine Projektvorlage erstellen](../04-vorlagen-und-inhalte/vorlage-erstellen.md) — wie du Tabs
  und Bausteine zu einer Vorlage zusammensetzt.
- [Im Projekt arbeiten](../02-erstes-projekt/im-projekt-arbeiten.md) — wie Mitglieder Boards
  bedienen und ihre Sichtbarkeit einstellen.
- [Glossar](../glossar.md) — Baustein, Tab, Container, Projektvorlage.
