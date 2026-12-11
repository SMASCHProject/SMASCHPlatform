# Glossar

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-10-29

Hier erklären wir Wörter, die in der Doku oft vorkommen. Jeder Eintrag hat einen Satz in einfacher Sprache.

## API-Token

Ein Schlüssel, mit dem der Server der [Web-App](#web-app) das [CMS](#cms) aufruft, wenn niemand
angemeldet ist, z. B. für öffentliche Inhalte wie die Datenschutzerklärung, beim Login, bei der
Registrierung oder für die Partnerliste. Im Code: `STRAPI_API_TOKEN`.

## ARIA

Zusätzliche HTML-Attribute, die einem Screenreader sagen, was ein Element ist und in welchem
Zustand es ist. Die Abkürzung steht für „Accessible Rich Internet Applications".

## Baustein

Ein Stück Inhalt in einem Tab, z. B. ein Text, ein Video oder ein Board für Beiträge/Post-its. In der Oberfläche heißt ein Baustein manchmal „Abschnitt". Im Code heißt er ggf. "Building Block"

## Board

Ein Projektbaustein, auf dem innerhalb eines Projekts gearbeitet wird. Es gibt z.B. ein Postboard, ein Post-It-Board, Reflexionsfragen oder ein Board für Terminankündigungen.

## Board-Eintrag

Etwas, das eine Person auf ein Board schreibt: ein Beitrag, ein Post-it, eine Antwort auf eine Frage oder ein Termin.

## CMS

Das Content-Management-System, in dem alle Inhalte der SMASCH-Plattform liegen: Partner, Konten, Projekte und [Projektvorlagen](#projektvorlage). Die SMASCH-Plattform nutzt dafür Strapi 5; die [Web-App](#web-app) holt die Inhalte über eine REST-Schnittstelle. Siehe auch [Strapi-Admin-Panel](#strapi-admin-panel).

## Container

Ein Bereich in einem [Board](#board). Ein Board hat 1 Container, den beide Partner teilen, oder 2
Container, einen pro Partner. Im Code: `postContainer`, `postItContainer`, `meetingContainer`, `questionsContainer`.

## DeepL

Ein Dienst, der Texte automatisch übersetzt. Die [SMASCH-Plattform](#smasch-plattform) schickt ihm
Texte von Nutzer:innen, wenn jemand auf **Übersetzen** klickt. Wer die Plattform betreibt, braucht
dafür einen eigenen API-Key von [DeepL](https://www.deepl.com/).

## Einzelmitglied

Eine Person mit eigenem Konto bei einem [Partner](#partner): Sie arbeitet an [Projekten](#projekt) mit und darf je nach [Partnerrecht](#partnerrecht) die Partnerseite bearbeiten, Projekte anlegen und Konten verwalten — mehr als ein [Gruppenkonto](#gruppenkonto), weniger als ein Admin-Konto. Wo eine Verwechslung mit Gruppenkonten möglich ist, auch: **Mitglied**. Im Code: Kontotyp `teacher`; in einem Projekt `members` oder `owners`.

## Gruppenkonto

Ein Zugang, den sich eine Gruppe von Teilnehmer:innen in einem Projekt teilt. In der Oberfläche: **Gruppenaccount**. Im Code: ein Konto vom Typ `pupils_group`.

## JWT

Ein „JSON Web Token": ein signierter Ausweis, mit dem sich eine angemeldete Person beim
[CMS](#cms) ausweist. Er steckt verschlüsselt im Session-Cookie. Nur der Server kann ihn lesen.

## Kontotyp

Der Grundtyp eines Kontos im Code (`accountType`): ein [Gruppenkonto](#gruppenkonto) (`pupils_group`), ein Admin-Konto (`admin`) oder ein normales Konto eines Einzelmitglieds.

## localhost

Der Name, unter dem dein eigener Rechner sich selbst erreicht. Läuft die
[SMASCH-Plattform](#smasch-plattform) lokal, erreichst du sie unter `localhost` — nur auf deinem
Rechner, für niemanden sonst. Hinter dem Doppelpunkt steht der Port, die „Tür" des jeweiligen Teils:
die [Web-App](#web-app) unter <http://localhost:3001>, das [CMS](#cms) unter <http://localhost:1339>.
Das ist zum Ausprobieren und Entwickeln da, nicht zum Betreiben: einen echten Server erreichst du
über seine eigene Adresse (siehe [06 Betreiben](06-betreiben/README.md)).

## Partner

Ein Partner, der auf der Plattform mitarbeitet: Er hat Einzelmitglieder, und zwei Partner bilden zusammen ein [Projekt](#projekt). Der kooperierende Gegenpart heißt [Tandempartner](#tandempartner); im Code: `school`.

## Partnerrecht

Das Recht eines Einzelmitglieds, die Seite seines eigenen Partners zu bearbeiten: `editor` oder `admin`. Im Code: `schoolEditRights`.

## Permission

Die Erlaubnis einer Rolle im [CMS](#cms), eine Aktion überhaupt aufzurufen — ein Haken pro Aktion
im Nutzer- & Berechtigungen-Plugin von Strapi. Ob die Person die
Aktion auf **diesem** Datensatz darf, prüft die [Policy](#policy), nicht die Permission.

## Policy

Eine Regel im [CMS](#cms), die prüft, ob **diese** Person eine Aktion auf **diesem** Datensatz
ausführen darf. Sie greift, nachdem die [Permission](#permission) die Aktion grundsätzlich erlaubt hat.

## Projekt

Der gemeinsame Arbeitsraum, in dem zwei Partner in der SMASCH-Plattform zusammenarbeiten. Englisch: project. Im Code: `protopractic` (früher „Protopraktik"/„Protopraxis").

## Projekt-Inhaber:in

Ein [Einzelmitglied](#einzelmitglied), das ein Projekt ändern, abschließen und löschen kann. In der Oberfläche: „Administratorenrechte". Im Code: `owners`.

## Protopraktik

Äquivalent/alter Begriff von "Projekt". Er wurde für die Plattform innerhalb des SMASCH-Forschungsprojekts verwendet. Es beschreibt ein gemeinsamen Projekt, an dem zwei Partnerschulen in der SMASCH-Plattform gemeinsam arbeiten. Auch: Protopraxis; englisch: protopractice. Im Code: `protopractic`.

## Schule

Äquivalent/alter Begriff von "Partner". Eine Schule(jetzt neutraler Begriff Partner), die auf der Plattform mitarbeitet: Sie hat Lehrkräfte, und zwei Schulen bilden zusammen eine [Protopraktik](#protopraktik). Die Partnerschule heißt Tandemschule. im Code: `school`.

## Screenreader

Ein Programm, das vorliest, was auf dem Bildschirm steht. Ein Hilfsmittel für Menschen, die schlecht oder gar nicht sehen.

## Session

Die Anmeldung einer Person in der [Web-App](#web-app). Die SMASCH-Plattform speichert sie in einem verschlüsselten Cookie und verlängert sie bei jedem Abruf.

## SMASCH

Das Forschungs- und Entwicklungsprojekt „Smarte Schulen" und seine Idee: Schulen gestalten ihre
Organisation und ihren Unterricht in einer Kultur der Digitalität gemeinsam. Aus dem Projekt ist die
[SMASCH-Plattform](#smasch-plattform) entstanden. Geht es um die Software, schreiben wir immer
„SMASCH-Plattform". Mehr zum Projekt: [smasch.eu](https://smasch.eu/).

## SMASCH-Plattform

Die Software, um die es in dieser Doku geht: die [Web-App](#web-app) und das [CMS](#cms). Auf ihr
arbeiten Tandempartner gemeinsam an Projekten. Nach der ersten Nennung genügt „die Plattform".
Englisch: SMASCH platform. Siehe auch [SMASCH](#smasch).

## Strapi-Admin-Panel

Die zweite Anmeldung der SMASCH-Plattform: Hier verwalten Admins & Redaktion Projektvorlagen, Partner und andere
Inhalte. Das Strapi-Admin-Panel gehört zum Programm Strapi, das alle Inhalte der SMASCH-Plattform speichert.

Auch: Admin-Bereich, Admin Panel.

## Tab

Ein Teil eines Projekts zum Anklicken, so wie ein Kapitel. Ein Tab kann Untertabs haben: eine zweite Reihe von Tabs, die in einem Tab erscheint.

## Tandempartner

Der kooperierende Partner, mit dem dein eigener Partner in einem Projekt zusammenarbeitet.

## Termin

Ein verabredeter Termin in einem [Projekt](#projekt), den jemand mit Datum, Uhrzeit und Ort ankündigt. Technisch ist er eine Art [Board-Eintrag](#board-eintrag); im Code: `meeting`.

## Projektvorlage

Das Muster, das die SMASCH-Plattform kopiert, wenn ein Einzelmitglied ein Projekt startet. In der
Web-App heißt sie **Projekttyp**; im Strapi-Admin-Panel findest du sie unter **Projektvorlagen**. Im
Code: `pp-template`.

## WCAG

Die „Web Content Accessibility Guidelines" — weltweite Regeln dafür, wie Webseiten für alle Menschen nutzbar werden.

## Web-App

Das Frontend der SMASCH-Plattform: die Next.js-Anwendung, die man im Browser bedient. Sie holt ihre Inhalte aus dem [CMS](#cms).

## Wörterbuch

Eine Datei mit allen Texten der Oberfläche in einer Sprache, z. B. Knöpfe und Fehlermeldungen. Es
gibt eins pro Sprache. Im Code: `code/web/src/dictionaries/de.ts`, `en.ts`, `pl.ts`.
