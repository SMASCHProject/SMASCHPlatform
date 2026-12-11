# Externe Dienste und Abhängigkeiten

> **Für:** Betreiber:innen
>
> **Zuletzt geprüft:** 2026-11-27

Die SMASCH-Plattform läuft ohne Infrastruktur, Konten oder Dienste von UXMA oder dem SMASCH-Projekt.
Alle Verbindungen nach außen stellst **du** mit deinen eigenen Zugängen her: Im Code ist keine feste
Adresse, kein Konto und kein Schlüssel hinterlegt — jeder Endpunkt kommt aus einer Umgebungsvariable
(siehe [Installieren und einrichten](installieren.md)). Diese Seite listet, welche externen Dienste
es gibt, welche Pflicht und welche optional sind, welche Daten zu ihnen fließen und wodurch du sie
ersetzen kannst.

Einen Überblick, was du insgesamt bereitstellen musst, gibt
[Voraussetzungen für den Betrieb](voraussetzungen.md). Was das für den Datenschutz bedeutet, steht
in [08 Datenschutz](../08-datenschutz/README.md).

## Überblick

| Dienst               | Pflicht?    | Wofür                                           | Einrichtung                                   | Welche Daten gehen hin                          | Austauschbar                  |
| -------------------- | ----------- | ----------------------------------------------- | --------------------------------------------- | ----------------------------------------------- | ----------------------------- |
| SMTP-Server (E-Mail) | **Pflicht** | Registrierung bestätigen, Passwort zurücksetzen | `NODEMAILER_*` (Web-App und CMS)              | Empfänger- und Absenderadresse, Betreff, Inhalt | jeder SMTP-Zugang             |
| DeepL (Übersetzung)  | optional    | Beiträge auf Knopfdruck übersetzen              | `DEEPL_API_KEY` + `DEEPL_API_URL_*` (Web-App) | der zu übersetzende Text                        | anderer Dienst oder weglassen |

Alles andere läuft **lokal auf deinem Server** und spricht keinen externen Dienst an:

- **Dateispeicher:** hochgeladene Bilder und Dateien liegen im Ordner `public/uploads` des
  CMS-Containers, nicht in einer Cloud.
- **Spracherkennung:** in welcher Sprache ein Beitrag verfasst ist, erkennt die Web-App selbst
  (Bibliothek `franc-min`), ohne einen Dienst zu fragen.
- **Kein Tracking:** die Plattform bindet keine Analyse-, Werbe- oder Fehler-Tracking-Dienste ein,
  keine externen Schriftarten und keine Karten.

## SMTP-Server (E-Mail) — Pflicht

> Ohne E-Mail-Versand können sich Einzelmitglieder nicht registrieren und ihr Passwort nicht
> zurücksetzen.

- **Anbieter:** ein beliebiger SMTP-Zugang — ein eigener Mailserver oder ein Dienst. Die Plattform
  ist an keinen bestimmten Anbieter gebunden.
- **Einrichtung:** über `NODEMAILER_HOST`, `NODEMAILER_PORT`, `NODEMAILER_USER`,
  `NODEMAILER_PASSWORD` und `NODEMAILER_EMAIL` (Absenderadresse). Dieselben Werte brauchen Web-App
  und CMS. Die Verschlüsselung richtet sich automatisch nach dem Port: **465** nutzt TLS von Anfang
  an, **587** verschlüsselt über STARTTLS. Wo die Werte hingehören, steht in
  [Installieren und einrichten](installieren.md#schritt-1-das-cms-konfigurieren) (CMS) und unter
  [Schritt 5](installieren.md#schritt-5-die-web-app-konfigurieren) (Web-App).
- **Übermittelte Daten:** Empfänger- und Absenderadresse sowie Betreff und Inhalt der jeweiligen
  Mail — etwa der Bestätigungslink bei der Registrierung oder eine Kontaktnachricht.
- **Laufende Kosten:** je nach Anbieter; ein eigener Mailserver verursacht nur Betriebskosten.

## DeepL (Übersetzung) — optional

> Die Plattform funktioniert vollständig ohne DeepL. Nur der Knopf **Übersetzen** steht dann nicht
> zur Verfügung; alle übrigen Funktionen bleiben unberührt.

- **Anbieter:** DeepL, als API Free oder API Pro. Schlüssel und Endpunkt-Adresse müssen
  zusammenpassen (Free-Schlüssel enden auf `:fx` und nutzen `api-free.deepl.com`).
- **Einrichtung:** über `DEEPL_API_KEY`, `DEEPL_API_URL_TRANSLATE` und `DEEPL_API_URL_LANGUAGES` —
  nur in der Web-App, das CMS braucht DeepL nicht. Woher du einen Schlüssel bekommst, steht unter
  [DeepL-Key und Tarif](../09-entwicklung/mehrsprachigkeit.md#deepl-key-und-tarif).
- **Übermittelte Daten:** nur der Text, den eine Nutzer:in aktiv übersetzen lässt, geht an DeepL —
  und nur beim Druck auf den Knopf, nicht automatisch im Hintergrund.
- **Laufende Kosten:** Die Free-Variante hat ein monatliches Kontingent; wer mehr übersetzt, braucht
  die kostenpflichtige Pro-Variante.
- **Austauschbar:** gegen einen anderen Übersetzungsdienst (Anpassung im Code,
  `code/web/src/utils/translate.ts`) oder ganz weglassen.

## Siehe auch

- [Voraussetzungen für den Betrieb](voraussetzungen.md) — der Gesamtüberblick über Server, Dienste
  und Kosten.
- [Installieren und einrichten](installieren.md) — wo die Zugangsdaten eingetragen werden.
- [08 Datenschutz](../08-datenschutz/README.md) — welche Daten die Plattform verarbeitet und wohin
  sie fließen.
