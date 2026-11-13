# Voraussetzungen für den Betrieb

> **Für:** Betreiber:innen
>
> **Zuletzt geprüft:** 2026-11-13

Die SMASCH-Plattform besteht aus zwei Programmen, einer Datenbank, einem Dateispeicher und zwei
Diensten von außen. Diese Seite zeigt, was du bereitstellen musst, welche Kenntnisse du brauchst
und welche Kosten entstehen. Kläre das, bevor du installierst.

## Für Betreiber:innen

### Die Teile der Plattform

> Die Web-App ist das, was Nutzer:innen im Browser sehen.
> Das CMS speichert alle Inhalte, Konten und Dateien. Beide laufen als Container.

| Teil           | Was es tut                                                                         | Technik                                                          |
| -------------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Web-App        | Oberfläche für Einzelmitglieder und Gruppenkonten                                  | Next.js, Container aus `code/web/Dockerfile`                     |
| CMS            | Inhalte, Konten, Rechte und Dateien; dazu das Strapi-Admin-Panel für die Redaktion | Strapi 5, Container aus `code/cms/Dockerfile.prod`               |
| Datenbank      | Speichert alles außer den hochgeladenen Dateien                                    | MySQL (Standard) oder PostgreSQL                                 |
| Dateispeicher  | Hochgeladene Bilder und Dateien                                                    | Ordner `public/uploads` im CMS-Container, als dauerhaftes Volume |
| E-Mail-Versand | Bestätigung der Registrierung, Passwort zurücksetzen                               | Eigener SMTP-Zugang                                              |
| DeepL          | Übersetzung von Beiträgen auf Knopfdruck                                           | Eigener API-Key (DeepL API Free oder Pro)                        |

### Was du bereitstellen musst

> Du brauchst einen Server, zwei Adressen mit HTTPS und Zugänge zu drei Diensten.

- **Einen Server oder eine Container-Plattform**, die zwei Container dauerhaft betreibt.
- **Zwei öffentliche Adressen mit HTTPS**: eine für die Web-App (z. B. `plattform.example.org`) und
  eine für das CMS (z. B. `cms.example.org`). Das CMS muss öffentlich erreichbar sein: Browser laden
  Bilder direkt von dort, und die Redaktion arbeitet im Strapi-Admin-Panel.
- **Einen Reverse Proxy** für HTTPS. Das Repository bringt dafür keine Konfiguration mit.
- **Eine Datenbank** (MySQL oder PostgreSQL) mit regelmäßiger Sicherung.
- **Einen SMTP-Zugang** für den E-Mail-Versand. Ohne ihn können sich Einzelmitglieder nicht
  registrieren.
- **Einen DeepL-API-Key.** Ohne ihn funktioniert die Plattform, aber der Knopf **Übersetzen** nicht.

### Was du können solltest

> Technikkenntnisse aus dem Alltag helfen beim Einstieg.
> Für den Betrieb brauchst du Erfahrung mit Servern, oder einen Dienstleister, der sie hat.

- Container bauen und betreiben (Docker oder Podman)
- Eine Datenbank einrichten, sichern und wiederherstellen
- Umgebungsvariablen und Zugangsdaten sicher verwalten
- Domains, HTTPS-Zertifikate und einen Reverse Proxy einrichten
- Updates einspielen und Logs lesen

### Laufende Kosten

> Die Software selbst kostet nichts. Kosten entstehen für Betrieb, Dienste und Arbeitszeit.

- Server oder Hosting und die Domains
- DeepL: Die Free-Variante hat ein monatliches Kontingent. Wer mehr übersetzt, braucht die
  kostenpflichtige Pro-Variante.
- E-Mail-Versand, je nach Anbieter
- Arbeitszeit für Updates, Sicherungen und die Unterstützung der Nutzenden

### Was nicht dabei ist

- **Keine Inhalte:** Projektvorlagen, Aufgaben und Materialien legt eure Redaktion selbst an (siehe
  [04 Projektvorlagen und Inhalte](../04-vorlagen-und-inhalte/README.md)).
- **Keine fertige Server-Konfiguration:** keine Compose-Datei für den Betrieb, keine
  Proxy-Konfiguration.
- **Keine Videokonferenz:** Termine auf der Plattform verlinken auf ein Werkzeug eurer Wahl.

## Siehe auch

- [Installieren und einrichten](installieren.md) – der nächste Schritt.
- [Eine eigene Plattform starten](../00-ueberblick/was-ist-smasch.md#eine-eigene-plattform-starten) –
  was vor der Installation organisatorisch geklärt sein sollte.
- [Hochgeladene Dateien sind öffentlich erreichbar](../05-nutzer-rollen-berechtigungen/rollen-und-berechtigungen.md#hinweis-hochgeladene-dateien-sind-öffentlich-erreichbar) –
  wichtig für Datenschutz und Hosting.
