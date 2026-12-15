# Vom Server zum ersten Projekt

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-12-03

Bis zwei Partner auf der SMASCH-Plattform zusammenarbeiten können, sind mehrere Menschen beteiligt.
Zuerst richtet jemand die Software ein. Dann bereitet jemand Partner und Inhalte vor. Erst danach
starten Einzelmitglieder ein Projekt. Diese Seite zeigt die Reihenfolge und wer welchen Schritt
übernimmt. So kannst du einschätzen, welche Aufgaben bei euch anfallen.

Erst einmal ansehen geht ohne all das: [01 Ausprobieren](../01-schnellstart/README.md) startet die
Plattform mit Testdaten auf deinem eigenen Rechner.

## Der Weg in 10 Schritten

```mermaid
flowchart LR
    s1["1 Entscheiden"] --> s2
    subgraph B["Betreiber:innen"]
        s2["2 Voraussetzungen"] --> s3["3 Installieren"] --> s4["4 Redaktion einladen"]
    end
    subgraph R["Admins & Redaktion"]
        s5["5 Partner anlegen"] --> s6["6 Projektvorlage bauen"]
    end
    subgraph E["Einzelmitglieder"]
        s7["7 Registrieren"] --> s8["8 Projekt starten"] --> s9["9 Mit Gruppen arbeiten"]
    end
    s4 --> s5
    s5 --> s7
    s6 --> s8
    s9 --> s10["10 Weiterbetreiben"]
```

Das Diagramm zeigt, wer welchen Schritt übernimmt und was worauf wartet: Registrieren geht erst,
wenn es Partner gibt, und ein Projekt startet erst, wenn eine Projektvorlage veröffentlicht ist.
Die Tabelle beschreibt jeden Schritt genauer.

| Schritt                             | Was passiert?                                                                                       | Wer?                                        | Wo steht es?                                                                                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Entscheiden                      | Wofür nutzt ihr die Plattform, mit welchem Partner? Wer betreibt sie, wer trägt die Kosten?         | Projektleitung, Leitung der Einrichtung     | [Eine eigene Plattform starten](was-ist-smasch.md#eine-eigene-plattform-starten)                                                                    |
| 2. Voraussetzungen klären           | Server, Adressen, Datenbank, E-Mail-Versand und DeepL-Zugang bereitstellen                          | Betreiber:innen                             | [Voraussetzungen für den Betrieb](../06-betreiben/voraussetzungen.md)                                                                               |
| 3. Installieren                     | CMS und Web-App einrichten und starten, das erste Konto anlegen                                     | Betreiber:innen                             | [Installieren und einrichten](../06-betreiben/installieren.md)                                                                                      |
| 4. Redaktion einladen               | Personen ins Strapi-Admin-Panel einladen und ihnen Rollen geben                                     | Betreiber:innen                             | [Eine Person einladen](../05-nutzer-rollen-berechtigungen/strapi-konten.md#eine-person-einladen)                                                    |
| 5. Partner anlegen und verbinden    | Beide Partner im Strapi-Admin-Panel eintragen und gegenseitig als Tandempartner verbinden           | Admins & Redaktion                          | [Tandempartner verbinden](../02-erstes-projekt/projekt-starten.md#tandempartner-verbinden)                                                          |
| 6. Projektvorlage bauen             | Tabs, Aufgaben und Reflexionsfragen anlegen, übersetzen und veröffentlichen                         | Admins & Redaktion                          | [Eine Projektvorlage erstellen](../04-vorlagen-und-inhalte/vorlage-erstellen.md)                                                                    |
| 7. Registrieren                     | Einzelmitglieder beider Partner registrieren sich in der Web-App und wählen ihren Partner           | Einzelmitglieder                            | [Ein Konto anlegen](../02-erstes-projekt/projekt-starten.md#ein-konto-anlegen)                                                                      |
| 8. Projekt starten                  | Ein Einzelmitglied startet das Projekt, lädt Kolleg:innen ein und richtet Gruppenkonten ein         | Einzelmitglieder                            | [Ein Projekt starten](../02-erstes-projekt/projekt-starten.md)                                                                                      |
| 9. Mit Gruppen arbeiten             | Gruppenkonten und QR-Codes an die Teilnehmer:innen weitergeben, gemeinsam arbeiten und reflektieren | Einzelmitglieder mit ihren Teilnehmer:innen | [Im Projekt arbeiten](../02-erstes-projekt/im-projekt-arbeiten.md)                                                                                  |
| 10. Weiterbetreiben und abschließen | Updates einspielen, Daten sichern, fertige Projekte abschließen                                     | Betreiber:innen, Einzelmitglieder           | [Aktualisieren und sichern](../06-betreiben/aktualisieren-und-sichern.md) · [Ein Projekt abschließen](../02-erstes-projekt/projekt-abschliessen.md) |

## Was einmal anfällt und was immer wieder

- **Einmal:** Schritte 1 bis 4. Das ist der größte Aufwand, vor allem für Betreiber:innen.
- **Für jede neue Partnerschaft:** Schritt 5, dazu Schritt 6, wenn ihr eine neue Projektvorlage braucht.
- **Für jedes Projekt:** Schritte 7 bis 9. Das übernehmen die Einzelmitglieder selbst.
- **Laufend:** Schritt 10. Plane dafür feste Zuständigkeiten ein, auch über das erste Projekt hinaus.

Teilnehmer:innen brauchen kein eigenes Konto und keine Anleitung aus dieser Doku. Sie bekommen
von einem Einzelmitglied ein [Gruppenkonto](../glossar.md#gruppenkonto) oder einen QR-Code.

## Siehe auch

- [Die Plattform auf einen Blick](was-ist-smasch.md) – was die Plattform kann und wo ihre Grenzen liegen.
- [Rollen und Berechtigungen](../05-nutzer-rollen-berechtigungen/rollen-und-berechtigungen.md) – wer was sehen und ändern darf.
