# Glossar

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Betreiber:innen · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-29

Hier erklären wir Wörter, die in der Doku oft vorkommen. Jeder Eintrag hat einen Satz in einfacher Sprache.

## API-Token

Ein Schlüssel, mit dem der Server der [Web-App](#web-app) das [CMS](#cms) aufruft, wenn niemand
angemeldet ist, z. B. für öffentliche Inhalte wie die Datenschutzerklärung, beim Login, bei der
Registrierung oder für die Schulliste. Im Code: `STRAPI_API_TOKEN`.

## ARIA

Zusätzliche HTML-Attribute, die einem Screenreader sagen, was ein Element ist und in welchem
Zustand es ist. Die Abkürzung steht für „Accessible Rich Internet Applications".

## Baustein

Ein Stück Inhalt in einem Tab, z. B. ein Text, ein Video oder ein Board für Beiträge/Post-its. In der Oberfläche heißt ein Baustein manchmal „Abschnitt". Im Code heißt er ggf. "Building Block"

## Board

Ein Baustein, auf dem Schüler:innen und Lehrkräfte schreiben, z. B. Beiträge, Post-its oder
Antworten auf Fragen.

## Board-Eintrag

Etwas, das eine Person auf ein Board schreibt: ein Beitrag, ein Post-it, eine Antwort auf eine Frage oder ein Termin.

## CMS

Das Content-Management-System, in dem alle Inhalte der [SMASCH-Plattform](#smasch-plattform) liegen: Schulen, Konten, Protopraktiken und [Vorlagen](#vorlage). Die Plattform nutzt dafür Strapi 5; die [Web-App](#web-app) holt die Inhalte über eine REST-Schnittstelle. Siehe auch [Strapi-Admin-Panel](#strapi-admin-panel).

## Container

Ein Bereich in einem [Board](#board). Ein Board hat 1 Container, den beide Schulen teilen, oder 2
Container, einen pro Schule. Im Code: `postContainer`, `postItContainer`, `meetingContainer`,
`questionsContainer`.

## DeepL

Ein Übersetzungsdienst im Internet. Die [SMASCH-Plattform](#smasch-plattform) schickt ihm Texte von
Nutzer:innen, wenn jemand auf **Übersetzen** klickt. Wer die Plattform betreibt, braucht dafür einen
eigenen Schlüssel von DeepL.

## Gruppenkonto

Ein Zugang, den sich eine ganze Klasse oder Gruppe von Schüler:innen in einer Protopraktik teilt. In der Oberfläche: **Gruppenaccount**. Im Code: ein Konto vom Typ `pupils_group`.

## JWT

Ein „JSON Web Token": ein signierter Ausweis, mit dem sich eine angemeldete Person beim
[CMS](#cms) ausweist. Er steckt verschlüsselt im Session-Cookie. Nur der Server kann ihn lesen.

## Kontotyp

Der Grundtyp eines Kontos im Code (`accountType`): ein [Gruppenkonto](#gruppenkonto) (`pupils_group`), ein Admin-Konto (`admin`) oder ein normales Konto einer Lehrkraft.

## Permission

Die Erlaubnis einer Rolle im [CMS](#cms), eine Aktion überhaupt aufzurufen — ein Haken pro Aktion
im Nutzer- & Berechtigungen-Plugin von Strapi. Ob die Person die
Aktion auf **diesem** Datensatz darf, prüft die [Policy](#policy), nicht die Permission.

## Policy

Eine Regel im [CMS](#cms), die prüft, ob **diese** Person eine Aktion auf **diesem** Datensatz
ausführen darf. Sie greift, nachdem die [Permission](#permission) die Aktion grundsätzlich erlaubt
hat.

## Protopraktik

Ein Projekt, an dem zwei Partnerschulen auf der SMASCH-Plattform gemeinsam arbeiten. Auch: Protopraxis; englisch: protopractice. Im Code: `protopractic`.

## Protopraktik-Inhaber:in

Eine Lehrkraft, die eine Protopraktik ändern, abschließen und löschen kann. In der Oberfläche: „Administratorenrechte". Im Code: `owners`.

## Schule

Eine Schule, die auf der Plattform mitarbeitet: Sie hat Lehrkräfte, und zwei Schulen bilden zusammen eine [Protopraktik](#protopraktik). Die Partnerschule heißt [Tandemschule](#tandemschule); im Code: `school`.

## Schulrecht

Das Recht einer Lehrkraft, die Seite ihrer eigenen Schule zu bearbeiten: `editor` oder `admin`. Im Code: `schoolEditRights`.

## Screenreader

Ein Programm, das vorliest, was auf dem Bildschirm steht. Ein Hilfsmittel für Menschen, die schlecht oder gar nicht sehen.

## Session

Die Anmeldung einer Person in der [Web-App](#web-app). Die SMASCH-Plattform speichert sie in einem verschlüsselten Cookie und verlängert sie bei jedem Abruf.

## SMASCH

Das Forschungs- und Entwicklungsprojekt „Smarte Schulen" und seine Idee: Schulen gestalten ihre
Organisation und ihren Unterricht in einer Kultur der Digitalität gemeinsam. Aus dem Projekt ist die
[SMASCH-Plattform](#smasch-plattform) entstanden. Geht es um die Software, schreiben wir immer
„SMASCH-Plattform".

## SMASCH-Plattform

Die Software, um die es in dieser Doku geht: die [Web-App](#web-app) und das [CMS](#cms). Auf ihr
arbeiten Tandemschulen gemeinsam an Protopraktiken. Nach der ersten Nennung genügt „die Plattform".
Englisch: SMASCH platform. Siehe auch [SMASCH](#smasch).

## Strapi-Admin-Panel

Die zweite Anmeldung der SMASCH-Plattform: Hier verwalten Admins & Redaktion Vorlagen, Schulen und andere
Inhalte. Das Strapi-Admin-Panel gehört zum Programm Strapi, das alle Inhalte der Plattform speichert.

Auch: Admin-Bereich, Admin Panel.

## Tab

Ein Teil einer Protopraktik zum Anklicken, so wie ein Kapitel. Ein Tab kann Untertabs haben: eine zweite Reihe von Tabs, die in einem Tab erscheint.

## Tandemschule

Die Partnerschule, mit der deine Schule in einer Protopraktik zusammenarbeitet.

## Termin

Ein verabredeter Termin in einer [Protopraktik](#protopraktik), den jemand mit Datum, Uhrzeit und Ort ankündigt. Technisch ist er eine Art [Board-Eintrag](#board-eintrag); im Code: `meeting`.

## Vorlage

Das Muster, das die SMASCH-Plattform kopiert, wenn eine Lehrkraft eine Protopraktik startet. Auch:
Protopraktik-Vorlage. In der Web-App heißt sie **Protopraxis Typ**. Im Strapi-Admin-Panel
erscheint sie als **-> PP Template**. Im Code: `pp-template`.

## WCAG

Die „Web Content Accessibility Guidelines" — weltweite Regeln dafür, wie Webseiten für alle Menschen nutzbar werden.

## Web-App

Das Frontend der SMASCH-Plattform: die Next.js-Anwendung, die man im Browser bedient. Sie holt ihre Inhalte aus dem [CMS](#cms).

## Wörterbuch

Eine Datei mit allen Texten der Oberfläche in einer Sprache, z. B. Knöpfe und Fehlermeldungen. Es
gibt eins pro Sprache. Im Code: `code/web/src/dictionaries/de.ts`, `en.ts`, `pl.ts`.
