# Domänensprache

Begriffe, die im Code als Namen auftreten und deshalb einheitlich gemeint sein müssen. Die
Frontend-Kopplung und die Fallen stehen in `CLAUDE.md`.

## Inhaltsmodell

**Protopractice** — eine Schulpartnerschaft. Trägt ihre Metadaten in der Component
`base` (`protopractic.protopractic-base`) mit `owners`, `members` und `schools`; die zugrunde
liegende Vorlage hängt als Relation `template` am Wurzelknoten (nicht in `base`).
Autorisierung hängt ausschließlich an `base.owners`.

**Gruppenkonto** — ein `plugin::users-permissions.user` mit `accountType: 'pupils_group'`. Es hat
**keine** Relation zu seiner Protopractice; die einzige Verbindung ist der Eintrag in
`base.members`, weshalb `findProtopracticesForMember` rückwärts sucht.

**Tab / Subtab** — der Inhaltsträger. `tab.subtabs` ist eine Selbstreferenz über genau zwei
Ebenen; es gibt keinen Weg vom Subtab zum Eltern-Tab und keinen vom Tab zur Protopractice.
Tabs sind i18n-lokalisiert, Protopractices nicht.

**pp-template** — die Vorlage, aus der eine Protopractice kopiert wird. Der einzige
Content-Type mit `draftAndPublish`.

**Blueprint** — die kopierfähige Fassung eines Tabs oder Blocks: dieselben Inhalte ohne die
Component-ids, damit Strapi beim Anlegen neue erzeugt statt fremde zu verlinken.

## Buildingblocks

**Buildingblock** — eine der 11 Components der Dynamiczone `tab.content`. Was in `tab.content`
landet, ist geteilter Vertrag mit dem Frontend.

**Container / Section / Item** — die Verschachtelung unter einem Buildingblock. Die Feldnamen
unterscheiden sich pro Blocktyp (`postContainer`/`postItContainer`/`meetingContainer`/
`questionsContainer`), die *Rollen* nicht. Achtung: `meetingContainer` zeigt auf die Component
`bb-components.question-container` — der Dateiname trägt den falschen Namen, nicht das Feld.

**Register** (`src/features/building-blocks/registry.js`) — die eine Beschreibung aller
Blocktypen. Hält pro UID: Verschachtelung, Populate-Pfade, den Request-Parameternamen je Ebene
(`idParam`), die ID-Strip-Regeln fürs Kopieren und das Containerfeld für `isTogether`. Daraus
werden Lese- und Antwort-`populate`, die Navigation der Endpunkte und `blueprintOf` abgeleitet.

**Adresse** (`Address`) — das Ergebnis der Auflösung: Blockposition, Ordinalzahl des Blocktyps,
Index je Ebene und die normalisierten ids. Alle Folgeschritte (Locale-Zuordnung, Zurückfalten,
Antwort) lesen dieselbe Adresse; deshalb kann eine id nicht an zwei Stellen unterschiedlich
verglichen werden.

**Operation** (`ops.append` / `patch` / `remove` / `set`) — was mit einem Feld passiert. Arbeitet
nur über den Index eines Items, nie über dessen id: dieselbe Operation läuft anschließend über
jede Localization, und dort haben die Components eigene ids.

**Besitzer eines Feldes** — der Knoten, dem das mutierte Feld gehört. Er ist die Antwort eines
Buildingblock-Endpunkts: Section bei `posts`, Post bei `comments`, Container bei `settings`,
Question bei `answers`. Die Antwortebene folgt damit aus der Struktur statt aus einem Parameter.

**Locale-Zuordnung** (`alignLocalizations`) — die Suche nach demselben Block in einer anderen
Sprache. Auf Blockebene über die **Ordinalzahl des `__component`**, innerhalb eines Blocks über
die Position. Eine Locale, in der der Block fehlt, bleibt unverändert und wird geloggt —
dieser Zustand liegt in rund 11 % der Tabs vor und ist schema-konform.
