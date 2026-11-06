# Domänenmodell

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-11-05

Auf der SMASCH-Plattform gehören einige Dinge zusammen: Partner, Einzelmitglieder, Projekte und ihre Inhalte.
Diese Seite zeigt, wie sie verbunden sind. Um die SMASCH-Plattform zu benutzen, brauchst du die Seite nicht. Sie
hilft dir aber zu verstehen, warum etwas so funktioniert. Ein Beispiel: Du änderst eine Projektvorlage.
Ein Projekt, das schon läuft, zeigt die Änderung trotzdem nicht.

## Für Nutzer:innen

### Das große Ganze

> Ein Partner hat Einzelmitglieder. Zwei Partner arbeiten in einem Projekt zusammen. Ein Projekt
> besteht aus Tabs, und die Tabs bestehen aus Bausteinen.

```mermaid
erDiagram
    "Projektvorlage" ||--o{ "Projekt" : "wird kopiert in"
    "Partner" }o--o{ "Partner" : "ist Tandempartner von"
    "Partner" ||--o{ "Einzelmitglieder" : "hat"
    "Partner" }|--o{ "Projekt" : "nimmt teil an"
    "Einzelmitglieder" }|--o{ "Projekt" : "besitzt oder nimmt teil an"
    "Projekt" ||--|{ "Tab" : "hat"
    "Projekt" ||--o{ "Gruppenkonto" : "hat"
    "Tab" ||--o{ "Baustein" : "enthält"
    "Gruppenkonto" |o--o{ "Board-Eintrag" : "schreibt"
    "Baustein" ||--o{ "Board-Eintrag" : "sammelt"
    "Einzelmitglieder" |o--o{ "Board-Eintrag" : "schreibt"
```

Das Diagramm zeigt 8 Dinge und wie sie zusammenhängen. Du siehst Partner und ihre Tandempartner.
Du siehst die Einzelmitglieder und Gruppenkonten in einem Projekt. Und du siehst den Weg von der
Projektvorlage über Tab und Baustein bis zum Board-Eintrag.

**So liest du das Diagramm:** Jeder Kasten ist ein Ding. Eine Linie zwischen 2 Kästen bedeutet: Die
beiden gehören zusammen. Die Wörter auf der Linie sagen, wie. Die Enden einer Linie sagen, wie viele
es gibt:

| Linienende                | Bedeutung          |
| ------------------------- | ------------------ |
| 2 kurze Striche           | genau 1            |
| ein Kreis und ein Strich  | keins oder 1       |
| eine Gabel und ein Strich | 1 oder mehr        |
| eine Gabel und ein Kreis  | keins, 1 oder mehr |

Ein Beispiel ist die Linie zwischen **Partner** und **Einzelmitglieder**. Sie sagt: Ein Partner hat keine, 1
oder mehrere Einzelmitglieder. Und jedes Einzelmitglied gehört zu genau 1 Partner.

### Wer nimmt an einem Projekt teil?

_Für: Teilnehmer:innen_

> Die Web-App legt jedes Projekt mit genau zwei Partnern an: deinen Partner und einen
> [Tandempartner](../glossar.md#tandempartner).

- **Einzelmitglieder** von beiden Partnern nehmen teil. Mindestens eines von ihnen ist
  [Projekt-Inhaber:in](../glossar.md#projekt-inhaberin). Diese Person kann das
  Projekt ändern, abschließen und löschen.
- **Gruppenkonten** entstehen zusammen mit dem Projekt. Ein
  [Gruppenkonto](../glossar.md#gruppenkonto) gehört zu einem Partner und zu einem Projekt. Löscht jemand
  das Projekt, werden seine Gruppenkonten mit gelöscht. Ein Gruppenkonto, das auch in einem
  anderen Projekt mitmacht, bleibt erhalten.
- Ein Einzelmitglied kann an vielen Projekten gleichzeitig teilnehmen.

### Woher kommt der Inhalt eines Projekts?

> Startet ein Einzelmitglied ein Projekt, kopiert die SMASCH-Plattform alle Tabs der gewählten [Projektvorlage](../glossar.md#projektvorlage). Ab dann kann im Projekt gearbeitet werden.

- Eine **Projektvorlage** ist das Muster. Admins & Redaktion bauen sie im
  [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel).
- Ein **Tab** ist wie ein Kapitel. Er kann Untertabs haben.
- Ein **Baustein** ist ein Stück Inhalt in einem Tab, z. B. ein Text, ein Video oder ein
  [Board](../glossar.md#board).
- Ein **Board-Eintrag** ist das, was jemand auf ein Board schreibt: ein Beitrag, ein Post-it, eine
  Antwort auf eine Frage oder ein Termin.

Die SMASCH-Plattform kopiert die Tabs. Deshalb kommt eine Änderung an der Projektvorlage nur in Projekten an, die
danach starten. Projekte, die schon laufen, behalten ihre alten Tabs.

## Für Entwickler:innen

> Die Domäne liegt im CMS (Strapi 5). Die Web-App hat keine eigene Datenbank. Sie liest und schreibt
> alles über die REST-API des CMS und mappt die Antworten auf ihre Domänentypen.

> ⚠️ Disclaimer: Die Begrifflichkeiten im Code unterscheiden sich im Code teils von den in der Doku beschriebenen
> und in der Plattform sichtbaren. Projekte heißen "protopractice" und Partner "schools".
> Dies sind Relikte des alten, spezifischen Schulkontextes der Plattform.
> Um die Plattform möglichst breit zugängiglich zu machen, haben wir die Begrifflichkeiten generalisiert.
> Um kein Komplikationen zu erwirken und keine Migrationen zu schreiben, hat d er Code die alten Begriffe behalten.

Das Diagramm unten zeigt dasselbe Modell mit den Namen aus dem Code. Die Beschriftungen an den
Linien sind die Relationsfelder. Eine Beschriftung mit `/` nennt beide Seiten einer Relation, die in
beide Richtungen geht.

```mermaid
erDiagram
    "pp-template" ||--o{ "protopractic" : "protopractics / template"
    "protopractic" ||--|{ "tab" : "tabs (Kopien)"
    "pp-template" ||--|{ "tab" : "tabs"
    "tab" ||--o{ "tab" : "subtabs"
    "tab" ||--o{ "bb-Komponente" : "content (Dynamische Zone)"
    "protopractic" }o--|{ "school" : "base.schools"
    "protopractic" }o--|{ "user" : "base.owners, base.members"
    "school" |o--o{ "user" : "members / school"
    "school" }o--o{ "school" : "tandemSchools"
    "bb-Komponente" ||--o{ "Eintrags-Komponente" : "verschachtelte Komponenten"
    "Eintrags-Komponente" }o--o| "user" : "author / creator"
```

Das Diagramm zeigt die Inhaltstypen `pp-template`, `protopractic`, `tab`, `school` und `user` im
CMS, die Baustein-Komponenten in der Dynamischen Zone des Tabs und die Relationsfelder, die sie
verbinden.

**Einzelmitglieder und Gruppenkonten sind derselbe Inhaltstyp.** Beide sind ein `user` aus dem Plugin
users-permissions. Das Feld `accountType` (`teacher`, `pupils_group`, `admin`) unterscheidet sie.

**Die Teilnehmenden liegen in einer Komponente.** `owners`, `members` und `schools` sind keine
Felder von `protopractic` selbst. Sie gehören zur Komponente `protopractic.protopractic-base`, die im
Feld `base` liegt.

**Bausteine und Board-Einträge sind Komponenten, keine Collection Types.** Bausteine liegen in der
Dynamischen Zone `content` eines Tabs. Board-Einträge (`post`, `post-it`, `answer`, `meeting`)
stecken tiefer in den Board-Komponenten. Sie haben keine eigenen Endpunkte. Schreibzugriffe laufen
über die eigenen Routen in `code/cms/src/api/building-block/`.

**Inhalte außerhalb des Modells:** FAQ, Impressum, Datenschutztext und Kontakte sind eigenständige
Inhaltstypen ohne Relationen. `language` und `subject` dienen nur den Profil- und Partnerseiten.

### Wo liegt der Code?

| Was                                    | Datei                                                                      | Symbol                                   |
| -------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------- |
| Inhaltstypen (CMS)                     | `code/cms/src/api/<type>/content-types/<type>/schema.json`                 | –                                        |
| Teilnehmende eines Projekts (CMS)      | `code/cms/src/components/protopractic/protopractic-base.json`              | –                                        |
| Felder der Nutzerkonten (CMS)          | `code/cms/src/extensions/users-permissions/content-types/user/schema.json` | `accountType`                            |
| Tabs der Projektvorlage kopieren (CMS) | `code/cms/src/api/protopractic/services/createProtopractice.js`            | `makeBlueprint`, `createTabCopy`         |
| Gruppenkonten löschen (CMS)            | `code/cms/src/api/protopractic/services/deleteGroupAccounts.js`            | `deleteGroupAccounts`                    |
| Domänentypen (Frontend)                | `code/web/src/types/<Entity>/domain/`                                      | `Protopractice`, `School`, `User`, `Tab` |
| Baustein-Typen (Frontend)              | `code/web/src/types/BuildingBlock/domain/building-block.ts`                | `BuildingBlock`                          |

## Siehe auch

- [Ein Projekt starten](../02-erstes-projekt/projekt-starten.md): Was Schritt für
  Schritt passiert, wenn aus einer Projektvorlage ein Projekt wird.
- [Teilnehmende und Gruppenkonten](../02-erstes-projekt/teilnehmende-verwalten.md): Wie du in
  der Oberfläche Projekt-Inhaber:innen, Einzelmitglieder und Gruppenkonten verwaltest.

## TODO

**Vor dem Release:**

- [ ] „Für Entwickler:innen": auf `10-entwicklung/inhaltsmodell.md` verlinken, sobald die Seite
      existiert. Sie geht tiefer auf das technische Modell ein.
