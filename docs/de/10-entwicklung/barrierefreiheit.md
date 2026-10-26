# Barrierefreiheit

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-14

SMASCH soll für alle Menschen nutzbar sein. Auch für Menschen, die schlecht sehen, keine Maus
benutzen oder einen [Screenreader](../glossar.md#screenreader) verwenden.  
Diese Seite zeigt dir, was wir dafür im Code beachten müssen und wie wir das automatisiert prüfen können.

## Unser Ziel: WCAG 2.2 AA

> Wir richten uns nach der [WCAG](../glossar.md#wcag) 2.2 in der Stufe AA. Das ist
> der übliche Standard für barrierefreie Webseiten. Das ist ein gutes Mittel, um die wichtigsten Dinge abzudecken.

Eine gute Idee ist es, jede neue Komponente gegen diese Regeln zu prüfen. Besonders oft geht es um 3 Dinge:

1. Jedes Bedienelement hat einen Namen, den ein Screenreader vorlesen kann.
2. Alles lässt sich mit der Tastatur bedienen.
3. Die Überschriften sind sinnvoll gegliedert.

> **Achtung:** Mit einem echten Screenreader testen ist schwer. Alles auf dieser Seite ist nur durch Tests und Code-Prüfung geprüft.  
> Mit einem Screenreader könnte man das noch einmal bestätigen.

Alle Regeln zum Nachschlagen findest du in der
[WCAG 2.2 Kurzreferenz](https://www.w3.org/WAI/WCAG22/quickref/) (offizielle Seite des W3C, auf
Englisch). Dort kannst du nach Stufe AA filtern.

<details>
<summary>Technische Details: Kurz mit VoiceOver testen</summary>

Auf dem Mac ist der Screenreader VoiceOver schon eingebaut. Am zuverlässigsten läuft er in Safari.

| Tasten                  | Was passiert                                                          |
| ----------------------- | --------------------------------------------------------------------- |
| `Cmd` + `F5`            | VoiceOver ein- und ausschalten                                        |
| `Ctrl` + `Option` + `→` | Das nächste Element vorlesen                                          |
| `Ctrl` + `Option` + `U` | Den Rotor öffnen: eine Liste aller Überschriften, Links und Landmarks |

Unter Windows gibt es den kostenlosen Screenreader [NVDA](https://www.nvaccess.org/).

</details>

## Was ist ARIA?

> [ARIA](../glossar.md#aria) ist eine Sammlung von HTML-Attributen. Mit ihnen sagst
> du einem Screenreader, **was** ein Element ist, **wie** es heißt und **in welchem Zustand** es ist —
> dort, wo normales HTML das nicht sagen kann.

Der Browser baut aus deinem HTML einen zweiten Baum: den **Accessibility-Baum**. Nur diesen Baum
liest ein Screenreader. Ein `<button>` steht dort als „Button" mit seinem Text. Ein
`<div onClick={…}>` kann für sehende Menschen aussehen wie ein Button, aber erst mit ARIA kann ein Screenreader das erkennen.

Die wichtigsten Attribute, die wir in SMASCH benutzen:

| Attribut          | Wozu?                                                 | Beispiel bei uns                            |
| ----------------- | ----------------------------------------------------- | ------------------------------------------- |
| `role`            | Sagt, was ein Element ist                             | `role='dialog'` an unseren Modals           |
| `aria-label`      | Gibt einen Namen, wenn es keinen sichtbaren Text gibt | Icon-Button für das Menü                    |
| `aria-labelledby` | Nimmt den Namen von einem sichtbaren Element          | Dialog bekommt den Namen seiner Überschrift |
| `aria-expanded`   | Sagt, ob etwas auf- oder zugeklappt ist               | Button, der ein Menü öffnet                 |
| `aria-current`    | Markiert das gerade aktive Element                    | Aktiver Punkt in der Navigation             |
| `aria-hidden`     | Versteckt ein Element vor Screenreadern               | Icons, die nur Deko sind                    |
| `aria-live`       | Liest Änderungen automatisch vor                      | Statusmeldungen nach dem Speichern          |

> **Achtung:** Eine wichtige Regel: **Kein ARIA ist besser als falsches ARIA.**
> Besser ist, ein passendes HTML-Element (`<button>`, `<nav>`, `<h2>`) zu nehmen. Die meisten MUI-Komponenten
> bringen das richtige ARIA schon mit. Ein falsches ARIA-Attribut macht eine Seite schlechter bedienbar als gar keins.

Zum Weiterlesen (offizielle Seiten des W3C, auf Englisch):

- [WAI-ARIA Überblick](https://www.w3.org/WAI/standards-guidelines/aria/) — was ARIA ist und wofür es gedacht ist.
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) — fertige Muster für Menüs, Dialoge, Tabs und mehr, mit Tastaturbedienung.
- [Using ARIA](https://www.w3.org/TR/using-aria/) — die Regeln für den richtigen Einsatz, darunter die Regel oben.
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) — die vollständige Spezifikation zum Nachschlagen.

<details>
<summary>Technische Details: Den Accessibility-Baum im Browser ansehen</summary>

In Chrome und Edge öffnest du die Entwicklertools, wählst ein Element aus und klickst auf den
Tab **Accessibility** (Firefox: **Barrierefreiheit**). Dort siehst du für jedes Element die Rolle, den Namen und den Zustand.
Das ist genau das, was ein Screenreader vorliest. So prüfst du schnell, ob dein `aria-label` angekommen ist.

</details>

## Ebenen der Überschriften

> Überschriften auf einer Webseite sind wie ein Inhaltsverzeichnis für Screenreader-Nutzer:innen. Deshalb folgt jede Seite demselben Schema.

| Ebene | Übersichtsseite | Detailseite                            |
| ----- | --------------- | -------------------------------------- |
| h1    | `ContentHeader` | `ContentHeader`                        |
| h2    | Abschnitt       | Inhaltsname, z. B. der Name der Schule |
| h3    | Card-Titel      | Abschnitt                              |
| h4    | –               | Card-Titel                             |

Unsere Standard-Text-Komponenten (`H2`, `H5`, `Body1Bold` …) rendern ohne weitere Angabe ein `<p>`. Damit haben sie keine eigene Ebene. Die Ebene gibst du an der Stelle an, an der du die Komponente benutzt:

```tsx
<H2 component='h2'>{school.name}</H2>
```

Das ist Absicht. Dieselbe Schriftgröße kann an verschiedenen Orten eine andere Ebene sein, das kann man nicht global festlegen.

<details>
<summary>Technische Details: Wie die Überschrift-Ebene in die Komponente gereicht wird</summary>

Alle Text-Komponenten erlauben die Prop `component` über den Typ `WithComponent` aus
`code/web/src/utils/shouldForwardProps.ts`.  
`.withComponent()` sollte nicht benutzt werden, denn dabei gehen `sx`, `noWrap` und `color` verloren.

Dialoge fangen dann wieder bei h2 an. `ModalDialog` und `ModalStepper` verbinden ihre Überschrift per `aria-labelledby` mit dem Dialog.
Cards bekommen ihre Ebene als Pflicht-Prop `headingLevel`, weil dieselbe Card an verschiedenen Orten verschieden tief hängt.

</details>

## Namen für Bedienelemente und Bilder

> Ein Screenreader liest den Namen eines Buttons oder Feldes vor.
> Fehlt der Name, hört die Person nur „Button". Das ist total unklar und die Person weiß gar nicht, was der Button tut.

Diese Regeln gelten:

- **Text, den alle sehen können, ist der beste Name.** Ein Button mit der Beschriftung **Speichern** braucht kein `aria-label`.
- **Ein `aria-label` darf sichtbaren Text nie ersetzen.** Sonst hören Screenreader-Nutzer:innen etwas anderes, als sehende Menschen lesen.
  Verlangt durch die WCAG-Regel 2.5.3.
- **Texte für `aria-label` stehen im Wörterbuch**, im Bereich `a11y` von `de.ts`, `en.ts` und `pl.ts`. Nutze `t()`, anstatt den Text da direkt reinzuschreiben.
- **Controls, die ein Icon zeigen, brauchen einen Namen als Pflicht-Prop.** Beispiele sind `Dropdown.ariaLabel` und `IconMenu.ariaLabel`.
- **Radiogruppen bekommen ihren Namen über `aria-labelledby`** vom sichtbaren Text darüber.
- **Bilder brauchen einen Alt-Text**, der beschreibt, was auf dem Bild wichtig ist. Bei
  hochgeladenen Bildern kommt er aus dem Feld `alternativeText` in Strapi, Ersatztexte stehen im
  Bereich `a11y` des Wörterbuchs. Bilder, die nur Deko sind, bekommen `alt=''` — dann überspringt
  der Screenreader sie.

Ein Icon-Button ohne und mit Namen:

```tsx
// Schlecht: Der Screenreader sagt nur „Button".
<IconButton icon={<DeleteIcon />} onClick={deletePost} />;

// Gut: Der Screenreader sagt „Beitrag löschen, Button".
const t_a11y = useTranslations('a11y');
<IconButton aria-label={t_a11y('delete_post')} icon={<DeleteIcon />} onClick={deletePost} />;
```

## Tastatur und Fokus

> Viele Menschen bedienen eine Webseite nur mit der Tastatur. Sie müssen jedes
> Bedienelement mit `Tab` erreichen und immer sehen, wo sie gerade sind.

Diese Regeln gelten:

- **Nimm echte Bedienelemente.** `<button>` und `<a>` sind von selbst mit der Tastatur erreichbar.
  Ein `<div onClick={…}>` ist es nicht — auch nicht mit ARIA.
- **Der Fokus ist immer sichtbar.** Entferne nie die Fokus-Umrandung (`outline: none`), ohne
  einen eigenen Fokus-Stil über `:focus-visible` zu setzen. Ein Beispiel steht in den Styles von
  `SkipLink`.
- **Die Reihenfolge folgt der Seite.** `Tab` springt von oben nach unten und von links nach
  rechts. Setz kein positives `tabIndex` — das bringt die Reihenfolge durcheinander.
- **Dialoge halten den Fokus.** Öffnet sich ein Dialog, springt der Fokus hinein und bleibt dort,
  bis der Dialog zu ist. Danach landet er wieder auf dem Button, der den Dialog geöffnet hat.
  MUI-`Modal` macht das von selbst. Schalte es nur mit gutem Grund ab (`disableEnforceFocus`,
  `disableRestoreFocus`) und schreib den Grund in einen Kommentar, wie in `Sidenav`.
- **`Escape` schließt Dialoge und Menüs.** Auch das bringen die MUI-Komponenten mit.

## Bausteine, die es schon gibt

> Für die häufigsten Aufgaben gibt es fertige Bausteine. Benutze sie, statt eigene zu bauen.

| Baustein           | Wofür?                                                                                                      |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| `LinkOverlay`      | Macht eine ganze Card klickbar. Gehört in die Überschrift der Card.                                         |
| `ScreenReaderOnly` | Text, den nur Screenreader vorlesen, z. B. für Live-Änderungen, die an Screenreader gemeldet werden sollen. |
| `SkipLink`         | Springt mit der Tastatur direkt zum Hauptinhalt.                                                            |
| Landmarks          | `main`, `nav`, `header` und `footer` sitzen schon zentral im Layout.                                        |

**Landmarks** sind die großen Bereiche einer Seite — Kopf, Navigation, Hauptinhalt und Fuß —,
zwischen denen Screenreader-Nutzer:innen direkt hin- und herspringen können.

## So prüfen wir Barrierefreiheit

> Wir prüfen auf 2 Ebenen.

- Komponenten-Tests finden Fehler im HTML.
- Seiten-Tests im echten Browser finden zusätzlich Fehler in Darstellung und Seitenstruktur.

```mermaid
flowchart LR
  K[Komponente] -->|jest-axe| J[HTML und ARIA geprüft]
  S[Ganze Seite] -->|Playwright + axe| P[Darstellung und Struktur geprüft]
```

Das Diagramm zeigt die 2 Ebenen: Komponenten prüft jest-axe ohne Browser, ganze Seiten prüft axe in einem echten Browser.

Die jest-axe Prüfung läuft über die Unit-Tests:

```bash
npm run test
```

Die Seiten-Prüfung ist separat zu starten:

```bash
npm run test:a11y
```

Um einen axe-Test zu einer Komponente hinzuzufügen, rufst du `expectNoViolations(container)` auf:

```tsx
const { container } = render(<Dropdown ariaLabel={t('a11y.language_menu')} options={options} />);
await expectNoViolations(container);
```

Mehr zur Teststrategie, zum Test-Kit und zu den beiden Testebenen steht auf der Seite
[Testen](testen.md).

## Wo liegt der Code?

| Was                               | Datei                                      | Symbol               |
| --------------------------------- | ------------------------------------------ | -------------------- |
| Prüf-Helfer für Komponenten-Tests | `code/web/src/tests/axe.ts`                | `expectNoViolations` |
| Seiten-Prüfung im Browser         | `code/web/e2e/a11y.spec.ts`                | –                    |
| Ganze Card klickbar machen        | `code/web/src/styles/common-styles.ts`     | `LinkOverlay`        |
| Text nur für Screenreader         | `code/web/src/styles/common-styles.ts`     | `ScreenReaderOnly`   |
| Sprung zum Hauptinhalt            | `code/web/src/components/skip-link/`       | `SkipLink`           |
| Ebene für Text-Komponenten        | `code/web/src/utils/shouldForwardProps.ts` | `WithComponent`      |
| Texte für unsichtbare Namen       | `code/web/src/dictionaries/`               | Bereich `a11y`       |

## Rezept: Eine neue Komponente barrierefrei bauen

1. Gib jedem Bedienelement einen Namen. Ohne sichtbaren Text: Text in den Bereich `a11y` von `de.ts`, `en.ts` und `pl.ts` eintragen.
2. Setz Überschriften mit `component='h…'` passend zum Schema oben.
3. Schaue in den Browser-Entwicklertools nach, ob die Überschriften die richtige Reihenfolge haben: `H1` -> `H2` -> `H3` ...
4. Prüf mit der Tastatur: Kommst du mit `Tab` überall hin? Siehst du immer, wo der Fokus ist?
   Öffnet die Komponente einen Dialog: Landet der Fokus darin und nach dem Schließen wieder auf
   dem Button?
5. Schreib einen Komponenten-Test mit `expectNoViolations(container)`.
6. Prüfen: `npm run test` und `npm run test:a11y` laufen ohne Fehler durch.

## Fallen

- **`aria-label` an einer gestylten MUI-Komponente** — Was passiert: Der Name landet auf einem äußeren `div`, das eigentliche Control bleibt namenlos.
  Warum: Bei zusammengesetzten MUI-Komponenten ist die Wurzel nicht das Control.
  Was tun: Den Namen über die Slot-Prop setzen (z. B. `SelectDisplayProps`) und die Prop in `shouldForwardProps` freischalten.
- **jest-axe auf `document.body`** — Was passiert: axe meldet den Fehler `region`.
  Warum: Eine einzeln gerenderte Komponente steht in keinem Landmark.
  Was tun: Immer den `container` übergeben, bei Menüs und Dialogen das Portal-Element.
- **Grüner jest-axe-Lauf** — Was passiert: Kontrastfehler bleiben unentdeckt.
  Warum: jsdom hat kein Layout, axe prüft dort keine Farben.
  Was tun: Kontrast mit `npm run test:a11y` prüfen.
- **Radiogruppe ohne Namen** — Was passiert: Kein Test schlägt fehl.
  Warum: axe hat dafür keine Regel.
  Was tun: Den Namen im Test ausdrücklich prüfen, wie in `code/web/src/screens/profile/edit-modal/sections/PrivacySection.test.tsx`.
- **Festes `tabIndex` an einem MUI-`Tab`** — Was passiert: Die Pfeiltasten-Navigation zwischen den Tabs geht kaputt.
  Warum: MUI verwaltet den Fokus in der Tab-Leiste selbst (Roving Tabindex). Ein festes `tabIndex` überschreibt das.
  Was tun: `tabIndex` an Tabs weglassen.

## KI-Prompts

**Eine Komponente prüfen lassen:**

```text
Lies zuerst docs/de/10-entwicklung/barrierefreiheit.md.
Prüfe die Komponente <pfad/zur/komponente.tsx> gegen die Regeln dort.
Liste jeden Verstoß mit Zeile und Regel auf und schlage eine Lösung vor. Ändere noch nichts.
```

**Einen Komponenten-Test schreiben lassen:**

```text
Lies zuerst docs/de/10-entwicklung/barrierefreiheit.md.
Schreib für <Komponente> einen Komponenten-Test mit expectNoViolations(container).
Prüfe zusätzlich ausdrücklich den Namen jedes Controls, das nur ein Icon zeigt.
```

## TODO

**Vor dem Release:**

- [ ] Den Abschnitt „Accessibility" in der `CLAUDE.md` der Web-App durch einen Link auf diese Seite
      ersetzen.
