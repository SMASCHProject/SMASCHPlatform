# Domänenmodell

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-26

Auf der SMASCH-Plattform gehören einige Dinge zusammen: Schulen, Lehrkräfte, Protopraktiken und ihre Inhalte.
Diese Seite zeigt, wie sie verbunden sind. Um die SMASCH-Plattform zu benutzen, brauchst du die Seite nicht. Sie
hilft dir aber zu verstehen, warum etwas so funktioniert. Ein Beispiel: Du änderst die Vorlage einer Protopraxis.
Eine Protopraxis, die schon läuft, zeigt die Änderung trotzdem nicht.

## Für Nutzer:innen

### Das große Ganze

> Eine Schule hat Lehrkräfte. Zwei Schulen arbeiten in einer Protopraxis zusammen. Eine Protopraxis
> besteht aus Tabs, und die Tabs bestehen aus Bausteinen.

```mermaid
erDiagram
    "Vorlage" ||--o{ "Protopraxis" : "wird kopiert in"
    "Schule" }o--o{ "Schule" : "ist Tandemschule von"
    "Schule" ||--o{ "Lehrkraft" : "hat"
    "Schule" }|--o{ "Protopraxis" : "nimmt teil an"
    "Lehrkraft" }|--o{ "Protopraxis" : "besitzt oder nimmt teil an"
    "Protopraxis" ||--|{ "Tab" : "hat"
    "Protopraxis" ||--o{ "Gruppenkonto" : "hat"
    "Tab" ||--o{ "Baustein" : "enthält"
    "Gruppenkonto" |o--o{ "Board-Eintrag" : "schreibt"
    "Baustein" ||--o{ "Board-Eintrag" : "sammelt"
    "Lehrkraft" |o--o{ "Board-Eintrag" : "schreibt"
```

Das Diagramm zeigt 8 Dinge und wie sie zusammenhängen. Du siehst Schulen und ihre Tandemschulen.
Du siehst die Lehrkräfte und Gruppenkonten in einer Protopraxis. Und du siehst den Weg von der
Vorlage über Tab und Baustein bis zum Board-Eintrag.

**So liest du das Diagramm:** Jeder Kasten ist ein Ding. Eine Linie zwischen 2 Kästen bedeutet: Die
beiden gehören zusammen. Die Wörter auf der Linie sagen, wie. Die Enden einer Linie sagen, wie viele
es gibt:

| Linienende                | Bedeutung          |
| ------------------------- | ------------------ |
| 2 kurze Striche           | genau 1            |
| ein Kreis und ein Strich  | keins oder 1       |
| eine Gabel und ein Strich | 1 oder mehr        |
| eine Gabel und ein Kreis  | keins, 1 oder mehr |

Ein Beispiel ist die Linie zwischen **Schule** und **Lehrkraft**. Sie sagt: Eine Schule hat keine, 1
oder mehrere Lehrkräfte. Und jede Lehrkraft gehört zu genau 1 Schule.

### Wer nimmt an einer Protopraxis teil?

_Für: Lehrkräfte, Schülergruppen_

> Jede Protopraxis hat genau zwei Schulen: deine Schule und eine [Tandemschule](../glossar.md#tandemschule).

- **Lehrkräfte** von beiden Schulen nehmen teil. Mindestens eine von ihnen ist
  [Protopraxis-Inhaber:in](../glossar.md#protopraxis-inhaberin). Diese Person kann die
  Protopraxis ändern, abschließen und löschen.
- **Gruppenkonten** entstehen zusammen mit der Protopraxis. Ein
  [Gruppenkonto](../glossar.md#gruppenkonto) gehört zu einer Schule und zu einer Protopraxis. Löscht jemand
  die Protopraxis, werden ihre Gruppenkonten mit gelöscht.
- Eine Lehrkraft kann an vielen Protopraktiken gleichzeitig teilnehmen.

### Woher kommt der Inhalt einer Protopraxis?

> Startet eine Lehrkraft eine Protopraxis, kopiert die SMASCH-Plattform alle Tabs der gewählten [Vorlage](../glossar.md#vorlage). Ab dann kann in der Protopraxis gearbeitet werden.

- Eine **Vorlage** ist das Muster. Admins & Redaktion bauen sie im
  [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel).
- Ein **Tab** ist wie ein Kapitel. Er kann Untertabs haben.
- Ein **Baustein** ist ein Stück Inhalt in einem Tab, z. B. ein Text, ein Video oder ein
  [Board](../glossar.md#board).
- Ein **Board-Eintrag** ist das, was jemand auf ein Board schreibt: ein Beitrag, ein Post-it, eine
  Antwort auf eine Frage oder ein Termin.

Die SMASCH-Plattform kopiert die Tabs. Deshalb kommt eine Änderung an der Vorlage nur in Protopraktiken an, die
danach starten. Protopraktiken, die schon laufen, behalten ihre alten Tabs.

## Für Entwickler:innen

> Die Domäne liegt im CMS (Strapi 5). Die Web-App hat keine eigene Datenbank. Sie liest und schreibt
> alles über die REST-API des CMS und mappt die Antworten auf ihre Domänentypen.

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

**Lehrkräfte und Gruppenkonten sind derselbe Inhaltstyp.** Beide sind ein `user` aus dem Plugin
users-permissions. Das Feld `accountType` (`teacher`, `pupils_group`, `admin`) unterscheidet sie.

**Die Teilnehmenden liegen in einer Komponente.** `owners`, `members` und `schools` sind keine
Felder von `protopractic` selbst. Sie gehören zur Komponente `protopractic.protopractic-base`, die im
Feld `base` liegt.

**Bausteine und Board-Einträge sind Komponenten, keine Collection Types.** Bausteine liegen in der
Dynamischen Zone `content` eines Tabs. Board-Einträge (`post`, `post-it`, `answer`, `meeting`)
stecken tiefer in den Board-Komponenten. Sie haben keine eigenen Endpunkte. Schreibzugriffe laufen
über die eigenen Routen in `code/cms/src/api/building-block/`.

**Inhalte außerhalb des Modells:** FAQ, Impressum, Datenschutztext und Kontakte sind eigenständige
Inhaltstypen ohne Relationen. `language` und `subject` dienen nur den Profil- und Schulseiten.

### Wo liegt der Code?

| Was                                  | Datei                                                                      | Symbol                                   |
| ------------------------------------ | -------------------------------------------------------------------------- | ---------------------------------------- |
| Inhaltstypen (CMS)                   | `code/cms/src/api/<type>/content-types/<type>/schema.json`                 | –                                        |
| Teilnehmende einer Protopraxis (CMS) | `code/cms/src/components/protopractic/protopractic-base.json`              | –                                        |
| Felder der Nutzerkonten (CMS)        | `code/cms/src/extensions/users-permissions/content-types/user/schema.json` | `accountType`                            |
| Tabs der Vorlage kopieren (CMS)      | `code/cms/src/api/protopractic/services/createProtopractice.js`            | `makeBlueprint`, `createTabCopy`         |
| Gruppenkonten löschen (CMS)          | `code/cms/src/api/protopractic/services/deleteGroupAccounts.js`            | `deleteGroupAccounts`                    |
| Domänentypen (Frontend)              | `code/web/src/types/<Entity>/domain/`                                      | `Protopractice`, `School`, `User`, `Tab` |
| Baustein-Typen (Frontend)            | `code/web/src/types/BuildingBlock/domain/building-block.ts`                | `BuildingBlock`                          |

### Fallen

- **Tandemschulen zeigen nur in eine Richtung** — Was passiert: Eine Lehrkraft kann die
  Partnerschule nicht auswählen, obwohl die Partnerschule umgekehrt die Schule der Lehrkraft als
  Tandemschule führt. Warum:
  `tandemSchools` ist eine einseitige Relation ohne Gegenfeld. Was tun: Die Verbindung an beiden
  Schulen eintragen.
- **Änderungen an der Vorlage erreichen laufende Protopraktiken nicht** — Was passiert: Ein
  korrigierter Tippfehler in einer Vorlage bleibt in bestehenden Protopraktiken stehen. Warum:
  `createProtopractice` kopiert die Tabs einmal, wenn die Protopraxis startet. Was tun: Die Tabs
  der laufenden, instanziierten Protopraktiken selbst ändern.

## Siehe auch

- [Eine Protopraxis starten](../02-erste-protopraxis/protopraxis-starten.md): Was Schritt für
  Schritt passiert, wenn aus einer Vorlage eine Protopraxis wird.
- [Teilnehmende und Gruppenkonten](../02-erste-protopraxis/teilnehmende-verwalten.md): Wie du in
  der Oberfläche Protopraxis-Inhaber:innen, Teilnehmende und Gruppenkonten verwaltest.

## TODO

**Vor dem Release:**

- [ ] „Für Entwickler:innen": auf `10-entwicklung/inhaltsmodell.md` verlinken, sobald die Seite
      existiert. Sie geht tiefer auf das technische Modell ein.
