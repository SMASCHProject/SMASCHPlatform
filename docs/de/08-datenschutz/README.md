# 08 Datenschutz

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-12-03

> [!NOTE]
> Diese Seite beschreibt, wie die SMASCH-Plattform mit Daten umgeht. Sie ist keine
> Rechtsberatung. Verantwortlich für den Datenschutz ist, wer die Plattform betreibt.

Die SMASCH-Plattform speichert Konten, Inhalte und hochgeladene Dateien. Diese Seite zeigt, **welche
Daten das sind, wer sie sehen kann, welche Daten die Plattform macht und wie du sie löschst.** Sie
hilft der betreibenden Stelle, ihre eigene [Datenschutzerklärung](#die-datenschutzerklärung) zu
schreiben. Die rechtliche Einordnung — Rechtsgrundlagen, Fristen, Verträge — gehört in diese
Erklärung, nicht hierher.

## Welche Daten die Plattform speichert

| Bereich          | Was gespeichert wird                                                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Konto**        | Vor- und Nachname, E-Mail-Adresse, Pronomen, Profilbild, Interessen, Beruf, gesprochene Sprachen, Fächer. Das Passwort liegt verschlüsselt.        |
| **Gruppenkonto** | Nur ein Gruppenname — **keine** Namen der einzelnen Teilnehmer:innen (siehe [Gruppenkonten](../05-nutzer-rollen-berechtigungen/gruppenkonten.md)). |
| **Inhalte**      | Beiträge, Post-its, Kommentare und Termine — mit dem Text und dem Konto, das sie geschrieben hat.                                                  |
| **Dateien**      | Hochgeladene Bilder, Videos und Dokumente (siehe [Uploads und Bilder](../05-nutzer-rollen-berechtigungen/uploads-und-bilder.md)).                  |
| **Anmeldung**    | Ein verschlüsselter Cookie hält dich angemeldet. Ein zweiter Cookie merkt sich, dass du den Cookie-Hinweis weggeklickt hast.                       |

Teilnehmer:innen arbeiten mit einem Gruppenkonto. Die Plattform kennt ihre Namen also nicht. Was sie
unter dem Gruppenkonto schreiben, wird gespeichert.

## Wer die Daten sehen kann

Wer was sieht, hängt von Konto und Rolle ab. Das steht vollständig in
[Rollen und Berechtigungen](../05-nutzer-rollen-berechtigungen/rollen-und-berechtigungen.md). Zwei
Dinge entscheidest du selbst am eigenen Profil: ob andere dein Profil sehen und ob sie dich
kontaktieren dürfen.

> [!WARNING]
> Hochgeladene Dateien sind nicht geschützt. Wer die genaue Adresse einer Datei kennt,
> kann sie öffnen — auch ohne Anmeldung. Mehr dazu steht in
> [Uploads und Bilder](../05-nutzer-rollen-berechtigungen/uploads-und-bilder.md).

## Welche Daten die Plattform nach außen gibt

Die Plattform gibt Daten nur in zwei Fällen an andere Dienste weiter:

- **Übersetzen mit DeepL.** Klickt jemand bei einem Beitrag, Post-it oder Kommentar auf
  **Übersetzen**, geht genau dieser Text an den Übersetzungsdienst [DeepL](../glossar.md#deepl). Die
  Sprache erkennt die Plattform vorher selbst, ohne Übermittlung. Ohne DeepL-Zugang ist die Funktion
  aus (siehe [Mehrsprachigkeit](../09-entwicklung/mehrsprachigkeit.md)).
- **E-Mails.** Für Registrierung, Passwort-zurücksetzen, Einladungen und das Kontaktformular
  verschickt die Plattform E-Mails über den Mailserver, den die betreibende Stelle einträgt.

**Es gibt keine Tracking- oder Analyse-Dienste und keine Werbe-Cookies.** Die Plattform setzt nur
den Anmelde-Cookie und den Cookie, der den Hinweis ausblendet.

## Daten löschen

- **Ein Projekt löschen.** Die [Inhaber:innen](../glossar.md#projekt-inhaberin) eines Projekts
  löschen es selbst. Dann verschwinden die Inhalte des Projekts. Wie das geht, steht in
  [Ein Projekt ändern, abschließen und löschen](../02-erstes-projekt/projekt-abschliessen.md).
- **Ein Konto löschen.** Das geht nicht in der Web-App. Eine Betreiber:in oder Admin löscht das Konto
  im Strapi-Admin-Panel (siehe
  [Konten im Strapi-Admin-Panel](../05-nutzer-rollen-berechtigungen/strapi-konten.md)).
- **Von selbst löscht die Plattform nichts.** Daten bleiben, bis jemand sie löscht. Welche Daten wie
  lange aufbewahrt werden, legt die betreibende Stelle fest.

## Die Datenschutzerklärung

Die eigentliche Datenschutzerklärung ist ein Text, den die Redaktion im
[Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) pflegt. Nutzer:innen sehen ihn in der App
unter **Datenschutz** — auch über den Knopf **Verstanden** im Cookie-Hinweis erreichbar.
Diese Doku-Seite ersetzt die Erklärung nicht; sie liefert die technischen Angaben dafür.

![Seite Datenschutz in der Web-App mit dem Platzhaltertext aus den Beispieldaten. Unten im Footer der Link Datenschutz](../../images/08-datenschutz/datenschutz-seite.png)

## Für Entwickler:innen

> Personenbezogene Daten liegen im CMS (Konten, Inhalte, Dateien). Die Web-App gibt Daten nur an
> DeepL (Übersetzung) und den Mailserver weiter. Der Session-Cookie ist verschlüsselt und trägt die
> User-ID samt Strapi-Token.

### Wo liegt der Code?

| Was                       | Datei                                                                      | Symbol                |
| ------------------------- | -------------------------------------------------------------------------- | --------------------- |
| Felder eines Kontos (CMS) | `code/cms/src/extensions/users-permissions/content-types/user/schema.json` | `attributes`          |
| Text an DeepL übersetzen  | `code/web/src/utils/translate.ts`                                          | `translateText`       |
| E-Mail-Versand            | `code/web/src/api/email/sendEmail.ts`                                      | `sendEmail`           |
| Session-Cookie            | `code/web/src/auth/auth.config.ts`                                         | `cookies`             |
| Cookie-Hinweis            | `code/web/src/components/cookie-banner/CookieBanner.tsx`                   | `CookieBanner`        |
| Datenschutztext laden     | `code/web/src/api/privacy/fetchPrivacyText.ts`                             | `fetchPrivacy`        |
| Ein Projekt löschen       | `code/web/src/api/protopractices/deleteProtopractice.ts`                   | `deleteProtopractice` |

## Siehe auch

- [Rollen und Berechtigungen](../05-nutzer-rollen-berechtigungen/rollen-und-berechtigungen.md) — wer
  welche Daten sehen und ändern darf.
- [Uploads und Bilder](../05-nutzer-rollen-berechtigungen/uploads-und-bilder.md) — wer Dateien
  löscht und dass ihre Adressen offen erreichbar sind.
- [Ein Projekt ändern, abschließen und löschen](../02-erstes-projekt/projekt-abschliessen.md) — wie
  Inhalte eines Projekts verschwinden.
- [Glossar](../glossar.md) — CMS, DeepL, Strapi-Admin-Panel.
