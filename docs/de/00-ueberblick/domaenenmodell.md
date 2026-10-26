# Domänenmodell

> **Für:** Lehrkräfte · Schülergruppen · Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** noch nicht geprüft

In SMASCH gehören einige Dinge zusammen: Schulen, Lehrkräfte, Protopraktiken und ihre Inhalte.
Diese Seite zeigt, wie sie verbunden sind. Um SMASCH zu benutzen, brauchst du die Seite nicht. Sie
hilft dir aber zu verstehen, warum etwas so funktioniert. Ein Beispiel: Du änderst eine Vorlage.
Eine Protopraktik, die schon läuft, zeigt die Änderung trotzdem nicht.

## Für Nutzer:innen

### Das große Ganze

> Eine Schule hat Lehrkräfte. 2 Schulen arbeiten in einer Protopraktik zusammen. Eine Protopraktik
> besteht aus Tabs, und die Tabs bestehen aus Bausteinen.

```mermaid
erDiagram
    "Vorlage" ||--o{ "Protopraktik" : "wird kopiert in"
    "Schule" }o--o{ "Schule" : "ist Tandemschule von"
    "Schule" ||--o{ "Lehrkraft" : "hat"
    "Schule" }|--o{ "Protopraktik" : "nimmt teil an"
    "Lehrkraft" }|--o{ "Protopraktik" : "besitzt oder nimmt teil an"
    "Protopraktik" ||--|{ "Tab" : "hat"
    "Protopraktik" ||--o{ "Gruppenkonto" : "hat"
    "Tab" ||--o{ "Baustein" : "enthält"
    "Gruppenkonto" |o--o{ "Board-Eintrag" : "schreibt"
    "Baustein" ||--o{ "Board-Eintrag" : "sammelt"
    "Lehrkraft" |o--o{ "Board-Eintrag" : "schreibt"
```

Das Diagramm zeigt 8 Dinge und wie sie zusammenhängen. Du siehst Schulen und ihre Tandemschulen.
Du siehst die Lehrkräfte und Gruppenkonten in einer Protopraktik. Und du siehst den Weg von der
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

### Wer nimmt an einer Protopraktik teil?

_Für: Lehrkräfte, Schülergruppen_

> Jede Protopraktik hat genau 2 Schulen: deine Schule und ihre
> [Tandemschule](../glossar.md#tandemschule).

- **Lehrkräfte** von beiden Schulen nehmen teil. Mindestens 1 von ihnen ist
  [Protopraktik-Inhaber:in](../glossar.md#protopraktik-inhaberin). Diese Person kann die
  Protopraktik ändern, abschließen und löschen.
- **Gruppenkonten** entstehen zusammen mit der Protopraktik. Ein
  [Gruppenkonto](../glossar.md#gruppenkonto) gehört zu 1 Schule und zu 1 Protopraktik. Löscht jemand
  die Protopraktik, löscht SMASCH auch ihre Gruppenkonten.
- Eine Lehrkraft kann an vielen Protopraktiken gleichzeitig teilnehmen.

### Woher kommt der Inhalt einer Protopraktik?

> Startet eine Lehrkraft eine Protopraktik, kopiert SMASCH alle Tabs der gewählten
> [Vorlage](../glossar.md#vorlage). Ab dann hat die Protopraktik ihre eigenen Tabs.

- Eine **Vorlage** ist das Muster. Admins & Redaktion bauen sie im
  [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel).
- Ein **Tab** ist wie ein Kapitel. Er kann Untertabs haben.
- Ein **Baustein** ist ein Stück Inhalt in einem Tab, z. B. ein Text, ein Video oder ein
  [Board](../glossar.md#board).
- Ein **Board-Eintrag** ist das, was jemand auf ein Board schreibt: ein Beitrag, ein Post-it, eine
  Antwort auf eine Frage oder ein Termin.

SMASCH kopiert die Tabs. Deshalb kommt eine Änderung an der Vorlage nur in Protopraktiken an, die
danach starten. Protopraktiken, die schon laufen, behalten ihre alten Tabs.

## Für Entwickler:innen

> Die Domäne liegt im CMS (Strapi 5). Die Web-App hat keine eigene Datenbank. Sie liest und schreibt
> alles über die REST-API des CMS und mappt die Antworten auf ihre Domänentypen. Es gibt keinen
> geteilten Typvertrag — beide Seiten sind von Hand geschrieben.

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

| Was                                   | Datei                                                                      | Symbol                                   |
| ------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------- |
| Inhaltstypen (CMS)                    | `code/cms/src/api/<type>/content-types/<type>/schema.json`                 | –                                        |
| Teilnehmende einer Protopraktik (CMS) | `code/cms/src/components/protopractic/protopractic-base.json`              | –                                        |
| Felder der Nutzerkonten (CMS)         | `code/cms/src/extensions/users-permissions/content-types/user/schema.json` | `accountType`                            |
| Tabs der Vorlage kopieren (CMS)       | `code/cms/src/api/protopractic/services/createProtopractice.js`            | `makeBlueprint`, `createTabCopy`         |
| Gruppenkonten löschen (CMS)           | `code/cms/src/api/protopractic/services/deleteGroupAccounts.js`            | `deleteGroupAccounts`                    |
| Domänentypen (Frontend)               | `code/web/src/types/<Entity>/domain/`                                      | `Protopractice`, `School`, `User`, `Tab` |
| Baustein-Typen (Frontend)             | `code/web/src/types/BuildingBlock/domain/building-block.ts`                | `BuildingBlock`                          |

### Fallen

- **Tandemschulen zeigen nur in eine Richtung** — Was passiert: Eine Lehrkraft kann die
  Partnerschule nicht auswählen, obwohl die Partnerschule umgekehrt die Schule der Lehrkraft als
  Tandemschule führt. Warum:
  `tandemSchools` ist eine einseitige Relation ohne Gegenfeld. Was tun: Die Verbindung an beiden
  Schulen eintragen.
- **Ein Gruppenkonto hat keine Relation zu seiner Protopraktik** — Was passiert: Vom Gruppenkonto
  aus findest du die Protopraktik nicht. Warum: Die einzige Verbindung ist `base.members` an der
  Protopraktik. Was tun: Die Protopraktiken suchen, deren `base.members` das Konto enthält — so wie
  `findProtopracticesForMember`.
- **Änderungen an der Vorlage erreichen laufende Protopraktiken nicht** — Was passiert: Ein
  korrigierter Tippfehler in einer Vorlage bleibt in bestehenden Protopraktiken stehen. Warum:
  `createProtopractice` kopiert die Tabs einmal, wenn die Protopraktik startet. Was tun: Die Tabs
  der laufenden Protopraktiken selbst ändern.

## Siehe auch

- [Eine Protopraktik starten](../02-erste-protopraktik/protopraktik-starten.md) — was Schritt für
  Schritt passiert, wenn aus einer Vorlage eine Protopraktik wird.
- [Teilnehmende und Gruppenkonten](../02-erste-protopraktik/teilnehmende-verwalten.md) — wie du in
  der Oberfläche Protopraktik-Inhaber:innen, Teilnehmende und Gruppenkonten verwaltest.

## TODO

**Vor dem Release:**

- [ ] „Für Entwickler:innen": auf `10-entwicklung/inhaltsmodell.md` verlinken, sobald die Seite
      existiert. Sie geht tiefer auf das technische Modell ein.

**Zu prüfen:**

- [ ] „Das große Ganze": beide Diagramme auf GitLab anzeigen und prüfen, ob sie lesbar sind.
- [ ] „Wer nimmt an einer Protopraktik teil?": Ein Gruppenkonto gehört zu genau 1 Protopraktik.
      Gelesen in `can-create.js` und `deleteGroupAccounts.js`; ältere Daten können Konten enthalten,
      die sich mehrere Protopraktiken teilen.
- [ ] „Woher kommt der Inhalt einer Protopraktik?": eine Vorlage ändern und danach eine Protopraktik
      öffnen, die vor der Änderung gestartet ist. Die Änderung darf dort nicht erscheinen.
