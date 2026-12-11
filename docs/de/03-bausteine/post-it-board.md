# Post-it-Board

> **Für:** Einzelmitglieder · Admins & Redaktion
>
> **Zuletzt geprüft:** 2026-11-23

Das Post-it-Board ist eine Fläche für kurze Notizen auf Karten. Die Teilnehmer:innen heften
Post-its an, die nebeneinander sichtbar sind. Es eignet sich für Sammlungen, Brainstorming und
schnelle Rückmeldungen — anders als das [Beitragsboard](beitragsboard.md), das auf längere
Beiträge zielt.

## Wann du es einsetzt

Nimm das Post-it-Board, wenn viele kurze Beiträge nebeneinander stehen sollen. Du kannst es in
**Abschnitte** gliedern, etwa „Das lief gut" und „Das nehmen wir uns vor".

Ob beide Partner gemeinsam oder getrennt arbeiten, entscheidest du über die Zahl der Container —
siehe [Gemeinsame Konzepte](README.md#gemeinsame-konzepte).

**Bestätigung.** Du kannst einstellen, dass neue Post-its erst sichtbar werden, nachdem ein
Einzelmitglied sie bestätigt hat. Post-its von Gruppenkonten müssen ohnehin immer bestätigt
werden. Wie das Bestätigen im Projekt abläuft, steht in
[Im Projekt arbeiten](../02-erstes-projekt/im-projekt-arbeiten.md#festlegen-wer-ein-board-sieht-und-darauf-schreibt).

## Was Mitglieder damit tun

Teilnehmer:innen schreiben Post-its und ordnen sie den Abschnitten zu. Wer ein Board sieht und
beschreibt und ob Beiträge bestätigt werden müssen, hängt von seinen Einstellungen ab.

## Im Beispiel ansehen

Nach `make example` (siehe [01 Ausprobieren](../01-schnellstart/README.md)):

- **Leer ausprobieren:** Projekt **Bausteine ausprobieren** › Tab **Boards**. Im Tab
  **Einstellungen** liegt zusätzlich ein Post-it-Board mit zwei Bereichen und Bestätigung.
- **Mit Inhalt:** Projekt **Unser Gartenprojekt** › Tabs **Kennenlernen** und **Planen**. Im Tab
  **Planen** wartet ein Post-it des Gruppenkontos **Beetbande** auf Bestätigung — melde dich als
  Mira oder Tobias an, um es freizugeben.

## In der Vorlage anlegen

Im [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) fügst du im Feld `content` eines Tabs
den Baustein **Post-it-Board** hinzu und legst einen oder zwei Container mit Abschnitten an. Die
Post-its füllen später die Teilnehmer:innen; die zugehörigen Felder lässt du leer. Alle Felder
stehen in [Felder und Eingabemasken](../04-vorlagen-und-inhalte/felder.md#bausteine), den Ablauf
zeigt [Eine Projektvorlage erstellen](../04-vorlagen-und-inhalte/vorlage-erstellen.md).

![Post-it-Board im Projekt „Unser Gartenprojekt": Abschnitt „Unser Wissen" mit leeren Post-it-Karten und „Füge ein Foto hinzu"](../../images/03-bausteine/post-it-board.png)

## Siehe auch

- [Beitragsboard](beitragsboard.md) · [Fragebereich](fragebereich.md) ·
  [Terminboard](terminboard.md)
- [Übersicht der Bausteine](README.md)
