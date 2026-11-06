# Testen

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Die SMASCH-Plattform hat automatische Tests in beiden Paketen. In der Web-App laufen Unit-Tests mit
Jest 30 über `next/jest` und sichern die Logik ab, die still kaputtgehen könnte. Ein Seiten-Audit
prüft mit Playwright und axe, ob die öffentlichen Seiten im echten Browser barrierefrei sind. Im CMS
sichern Unit-Tests mit Jest 30 vor allem Rechte, Policies und das Baustein-Register ab. Diese Seite
zeigt, wie wir hier testen, welche Bausteine es dafür gibt und welche Fallen auf dich warten.

## Teststrategie: erst Regressionen, dann Abdeckung

> Tests sollen Regressionen in Logik verhindern, die realistisch kaputtgehen kann. Sie sind ein
> Sicherheitsnetz, kein Abdeckungsziel.

Wertvoll sind Tests für CMS-Mapper, Formular-zu-Payload-Mapper, Parsing und verzweigende Helfer.
Triviale Durchreichungen und dünne Library-Wrapper lässt du weg. Lieber ein paar klare Fälle als
jede Permutation, und prüfe **Verhalten**, was ein:e Nutzer:in oder ein:e Aufrufer:in beobachtet,
damit ein Test ein Refactoring übersteht. Im Zweifel die Frage: „Wenn das bräche, würde es jemand
merken, und ist die Logik fein genug, um still zu brechen?"

Der Großteil der Suite entstand, nachdem ein **echter Bug, der schon ausgeliefert war**,
aufgefallen war. Die Kommentarblöcke über `requestToCMS.test.ts`, `deletePostit.test.ts`,
`mapBBPostBoard.test.ts`, `Dropdown.test.tsx`, `TabBar.test.tsx` und `PrivacySection.test.tsx`
nennen jeweils die Regression, die der Test festnagelt. Das ist die Vorlage: Ein neuer Test sagt,
_was bräche_, wenn man ihn löschte.

**Ein grüner Lauf sagt über einen beliebigen Teil des Repos wenig aus.** Abgedeckt sind die meisten
Hooks in `code/web/src/hooks/` (u. a. `useUser`, `useTranslate`, `useLocale`), die Schlüssel-Parität
der drei Wörterbücher, die CMS-Mapping-Schicht, `requestToCMS` sowie jede Fetch-Funktion, die
`fetchFromCMS` aufruft. Dazu kommen einige Server Actions (`deletePostit`, `approvePostit`, die
Uploads), der Login-Pfad und die Barrierefreiheits-Anforderungen einzelner Komponenten (siehe die
[Exemplare](#exemplare-kopiere-das-nächste)). Der große Rest ist ungetestet, in `code/web/src/api`
vor allem die schreibenden Server Actions.

**Findet ein Test einen echten Bug,** reparier den Code nicht still nebenbei. Schreib einen roten
Test, der das gewollte Verhalten prüft, und mach den Bug sichtbar (Issue oder Merge Request).
So sind `Dropdown` (namenlose `combobox`), `deletePostit` (Sprache ging beim Aufbau der CMS-Abfrage
verloren; Löschen schlug in jeder Nicht-Standardsprache fehl) und `TabBar` (kaputter Roving
Tabindex) aufgefallen.

## Konventionen

> Fünf Regeln tragen fast jeden Test. Halte dich an sie, dann passt ein neuer Test zum Rest der
> Suite.

- **Lege den Test neben seine Quelle** als `Name.test.ts(x)`.
- **Baue CMS-Eingaben mit den Buildern aus `fixtures/`, nicht mit Inline-Literalen.** Jeder Builder
  gibt ein gültiges, voll gefülltes `R…`-Objekt zurück und nimmt ein `Partial` mit Overrides:

    ```ts
    import { rSchool } from '../../../tests/fixtures';

    mapSchool(rSchool({ profileVisibility: undefined })); // den Pfad für ein fehlendes Feld prüfen
    ```

    Gibt es für deine Entität noch keinen Builder, [leg einen an](#fixtures-für-eine-neue-entität).

- **Mock keinen reinen Code.** Mapper-Tests laufen durch die echten Sub-Mapper. Die echten Grenzen
  sind global in `jest.setup.js` gemockt: die `useUser`-Hook-Familie (Tests rendern **standardmäßig
  angemeldet**), `next/navigation`, die Auth-Session, `logout` und der Pino-Logger (prüf ihn über
  `mockLogger()`). Alles andere, das ein Test isoliert braucht (das Netzwerk, ein CMS-Helfer), mockt
  er pro Datei. Die [Rückgabeformen](#globale-mocks-in-jestsetupjs) musst du kennen, bevor du
  darauf prüfst.
- **Jeder Komponenten-Test endet mit einer axe-Prüfung**, das Projekt zielt auf WCAG 2.2.
- **Prüfe, was beobachtbar ist** (Rollen, zugängliche Namen, Callback-Payloads, die CMS-Query, die
  ein Mock bekam), nicht CSS-Klassen oder DOM-Struktur.

## Das Test-Kit (`code/web/src/tests/`)

> Alles, was ein Test braucht, kommt aus einem Barrel. So reicht eine Import-Zeile.

```ts
import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
```

- **`renderWithProviders(ui, options?)`** rendert in den Laufzeit-Providern der App: dem **echten
  `de`-Wörterbuch** (next-intl, `locale='de'`) und dem MUI-plus-Emotion-Theme. Ein Test prüft damit
  gegen die deutschen Texte, die ein:e Nutzer:in sieht, nicht gegen Message-Keys, und Komponenten
  lesen `theme.colors` wie in der App. Das Barrel re-exportiert die Testing-Library-Oberfläche
  (`screen`, `waitFor`, `fireEvent`, `within`, `act`, …) und `userEvent`, **nicht** das nackte
  `render`/`renderHook`, damit ein Test die Provider nicht aus Versehen überspringt.
- **`renderHookWithProviders(callback, options?)`**, dieselben Provider, für Hooks, die Kontext
  lesen (`useTranslations`, `useLocale`, Theme). Reine State-Hooks nehmen `renderHook` aus
  `@testing-library/react` direkt.
- **`expectNoViolations(container)`** lässt jest-axe laufen und scheitert mit axes eigenem Report.
  Übergib immer den **`container`** der Ausgabe, nie `document.body`. Bei einer Komponente, die in
  ein **Portal** rendert (MUI `Menu`/`Dialog`), übergibst du das Portal-Element:
  `expectNoViolations(screen.getByRole('dialog'))`.
- **`mockLogger()`** gibt die Spies hinter dem global gemockten Pino-Logger zurück (`error`, `warn`,
  `info`, `debug`). `getLogger()` liefert unter jedem Namen dasselbe Spy-Objekt, auch für einen
  Logger, der beim Modul-Laden entsteht. Die Aufruf-Historie setzt `clearMocks` pro Test zurück.
- **`fixtures/`**, siehe [Konventionen](#konventionen).

Das Kit baut die Provider aus den Theme-Teilen direkt zusammen. Es nutzt bewusst **nicht**
`ThemeRegistry` (das mountet zusätzlich `NextAppDirEmotionCacheProvider` und `CssBaseline`, die in
einem Unit-Test nichts verloren haben) und mountet **keinen** `SessionProvider` (die
`useUser`-Familie ist stattdessen global gemockt). Die jest-dom-Matcher (`toBeInTheDocument`,
`toHaveAttribute`) sind global über `src/tests/jest-dom.d.ts` typisiert; Tests importieren
`@testing-library/jest-dom` nicht selbst.

### Hooks testen

Wie du einen Hook renderst, hängt davon ab, was er braucht:

- **Reiner State, kein Kontext:** `renderHook` aus `@testing-library/react`, Änderungen in `act()`.
  `useTranslate.test.ts` mockt dazu `translateText` an der Grenze.
- **Liest Kontext** (Wörterbuch, Sprache, Theme): `renderHookWithProviders` aus dem Kit.
- **Timer** (Ablauf der Session, Throttling): `jest.useFakeTimers()` und `jest.setSystemTime()` in
  `beforeEach`, echte Timer in `afterEach` zurück (siehe `useUser.test.ts`).
- **Die echte `useUser`-Familie:** `jest.unmock('./useUser')` hebt den globalen Mock auf. Dann ihre
  eigenen Abhängigkeiten mocken (`useSession` aus `next-auth/react`, `fetchCurrentUser`).

## Globale Mocks in `jest.setup.js`

> Hier sind die echten Grenzen gemockt. Kenne die Rückgabeformen, bevor du pro Datei mockst oder auf
> sie prüfst.

- **Die `useUser`-Hook-Familie** (`code/web/src/hooks/useUser`) ist komplett durch einen **festen,
  angemeldeten Nutzer** ersetzt: `useUser()` → `{ user }`, `useCurrentUser()` →
  `{ user, status: 'authenticated' }`, `useUserId()` → die id, `useIsSessionExpired()` → eine
  **Checker-Funktion**, die `false` liefert (passend zur `() => boolean`-Form des echten Hooks).
  Komponenten-Tests rendern deshalb standardmäßig als angemeldet. Für einen abgemeldeten oder
  abgelaufenen Zustand überschreibst du pro Test
  (`(useUser as jest.Mock).mockReturnValue({ user: undefined })`), oder du testest den **echten**
  Hook mit `jest.unmock('./useUser')` oben in der Datei (siehe `useUser.test.ts`).
- **Auth** (`code/web/src/auth/authSession`): `getCurrentUserToken` und `requireCurrentUserToken` →
  `'token'`, `getCurrentUserId` → die id als String, `getSessionOrApiToken` → `'token'`, dazu die
  Klasse `NotAuthenticatedError`. `logout` ist ein Spy. Eine Server Action, die das Token liest,
  bekommt so eines ohne echte Session.
- **`next/navigation`**: `usePathname()` → `'/'`, `useSearchParams()` → ein **echtes leeres**
  `URLSearchParams` (next-intls `Link` ruft es beim Rendern auf, ein nacktes `jest.fn()` würfe).
  `useRouter()`, `useParams()` und `useServerInsertedHTML()` sind nackte `jest.fn()`s, die
  `undefined` zurückgeben, ein Test, der Router oder Params braucht, setzt den Rückgabewert selbst.
- **`next-auth/react`** (`useSession` → abgemeldet) und **`heic-to/next`** (`isHeic` → `false`) sind
  als ESM- bzw. WASM-Grenzen gemockt, damit kein Test die echten Pakete lädt. `useUser.test.ts` und
  `heic.test.ts` überschreiben sie pro Datei.
- **`next-intl/middleware`** und **`withAuthorization`** sind Spies. Daher wird die
  Proxy-/Middleware-Schicht im Unit-Test nicht durchlaufen.
- **`IntersectionObserver` / `ResizeObserver`** sind stummgestellt (inert), damit sich selbst
  vermessende Komponenten unter jsdom rendern. Sie **feuern nie**. Was von einer gemessenen Größe
  abhängt, ist in diesen Tests ohnehin nicht abgedeckt.
- **Der Pino-Logger** (`code/web/src/logger/logger`) ist durch ein geteiltes Spy-Set ersetzt; erreiche
  es über `mockLogger()`.

**Es gibt kein globales `.env`.** Ein Test, der eine CMS-URL baut, nimmt einen festen Fake-Host inline
(`http://cms.test`, siehe `requestToCMS.test.ts`), statt `process.env` zu lesen. Das
`server-only`-Marker-Modul ist auf einen leeren Stub gemappt
(`moduleNameMapper` in `code/web/jest.config.js`), weil sein Import außerhalb eines React-Server-Kontexts würfe.

Weitere Einstellungen in `code/web/jest.config.js`, die du kennen solltest:

- **`testPathIgnorePatterns` schließt `e2e/` aus.** Die Playwright-Specs heißen `*.spec.ts` und
  passten sonst auf das Standardmuster von Jest. Sie laufen nur über `playwright.config.ts`.
- **`jest-canvas-mock`** steht als zweiter Eintrag in `setupFilesAfterEnv`. jsdom hat kein Canvas,
  einige MUI- und Medien-Komponenten fassen es aber an.
- **`maxWorkers: 2` mit `CI` gesetzt.** Der Container meldet alle Kerne des Hosts. Ohne Grenze
  startet Jest zu viele jsdom-Worker, die sich gegenseitig ausbremsen.

## Fehlerpfad eines Mappers testen

> Die Mapping-Schicht folgt einer Regel: **`throw` für das Aggregat**, um das eine Seite geht
> (Partner, [Projekt](../glossar.md#projekt), [Tab](../glossar.md#tab)), **stilles
> Auslassen, mit Log, für ein kaputtes Element einer Sammlung** (ein
> [Baustein](../glossar.md#baustein), ein Einzelmitglied). Beide Fälle haben ihr eigenes Testmuster.

- **Aggregat-`throw`**, prüf direkt und prüf, dass der Fehler den Datensatz **nennt**, damit die
  Logzeile verwertbar ist:

    ```ts
    // Eine Schule ohne Sichtbarkeit würde rendern, als wäre sie öffentlich.
    expect(() => mapSchool(rSchool({ profileVisibility: undefined }))).toThrow(
        'Gesamtschule Beispielstadt'
    );
    ```

- **Sammlungs-Auslassen**, der Mapper lässt das kaputte Element weg und loggt über
  `getLogger('mapping')` mit der **id** des Datensatzes. Prüf **beides** im selben Test: das
  Auslassen (Länge/Inhalt der Ausgabe) und die Logzeile mit ihrer id über `mockLogger().error`.
  Die id macht die Zeile in Produktion verwertbar. Kein anderer Test prüft sie (siehe
  `mapBBTimeline.test.ts`):

    ```ts
    expect(mockLogger().error).toHaveBeenCalledWith(
        expect.objectContaining({ blockId: 9 }),
        expect.any(String)
    );
    ```

    `mapBBPostBoard.test.ts` zeigt die defensive Variante: Der handgeschriebene `R…`-Typ markiert eine
    Relation als Pflicht, die das CMS aber nicht populaten muss. Sie wird weggecastet, und der Mapper
    fällt auf `[]` zurück, statt zu werfen.

- **Listen-Mapper**, das Auslassen lebt im Listen-Mapper (`mapSchools`, `mapProtopractices`,
  `mapBuildingBlocks`). Prüf es dort, und bei einer verschachtelten Sammlung am Elternteil: Ein
  kaputter Tandempartner fällt aus `mapSchool` heraus, statt den Partner mitzureißen
  (`mapSchool.test.ts`).
- **Noch einmal an der Fetch-Schicht**, der Fetch-Test schickt einen kaputten Datensatz neben einem
  guten durch das gemockte `fetchFromCMS` und prüft, was die Seite bekommt: beim Einzelabruf `error`
  (nie `notFound`), bei einer Liste das gute Element und **kein** `error` (bei Tabs gibt es
  stattdessen `error`).

`mapBuildingBlocks.test.ts` ist das Router-Exemplar: Die Sub-Mapper sind zu Stubs gemockt, damit der
Test prüft, **welcher** Mapper jedes Dynamiczone-Element bekommt (und dass ein unbekannter Typ
wegfällt), nicht, was die Sub-Mapper erzeugen.

## Fixtures für eine neue Entität

> Leg einen Builder pro Entität an, während du ihren ersten Test schreibst, unter
> `code/web/src/tests/fixtures/`, re-exportiert aus dem Barrel. Jeder gibt ein gültiges, voll
> gefülltes Objekt zurück und nimmt ein `Partial` von Overrides (flach gemerged).

Es gibt zwei Familien:

- **Remote-`r…`-Builder** (`rSchool`, `rTab`, `rProtopractice`, …, das Barrel listet sie), die
  `R…`-CMS-Form, die ein Mapper konsumiert.
- **Domänen-Builder** (`teacher`/`pupil`/`admin`, `school`), die gemappte Form, die ein Hook, eine
  Komponente oder ein Rechte-Helfer konsumiert. Leg einen erst an, wenn ein Test ihn wirklich
  braucht.

**Stütze CMS-Fixtures auf echte Formen aus `code/cms`.** Es gibt **keinen Seed-Loader** und keinen
geteilten Typvertrag. Die Quelle der Wahrheit sind die Component- und Schema-JSONs unter `code/cms`
(nur lesen): Feldnamen, Enum-Werte, Komponenten-Diskriminatoren und welche Relationen populatet sind.
Dazu kommt eine echte API-Antwort. Notier die Herkunft in einem Kopfkommentar, wie `fixtures/index.ts`.
Erfinde **keinen** Builder, den noch kein Test nutzt.

Reihenfolge beim Hochziehen eines Pro-Datei-Builders ins geteilte Modul: zuerst die Form, die über
mehrere Tests geteilt wird (`rFile` war viermal definiert), dann Entitäten, die in Tests anderer
Entitäten eingebettet sind, dann Einzel-Builder, wenn ihre Datei das nächste Mal angefasst wird.

## Exemplare: kopiere das nächste

> Für jedes Muster gibt es ein echtes smasch-Exemplar. Kopier das nächste, statt bei null
> anzufangen. Die Pfade stehen relativ zu `code/web/`.

| Kategorie                    | Exemplar                                                             | Zeigt                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Mapper, Aggregat-`throw`     | `src/types/School/mapping/mapSchool.test.ts`                         | `throw` (mit Namen) bei fehlender Sichtbarkeit; fehlende Felder → `undefined`, fehlende Relationen → `[]` |
| Mapper, defensiv gegen CMS   | `src/types/BuildingBlock/mapping/mapBBPostBoard.test.ts`             | Pflicht-Relation, die das CMS nicht populaten muss → nicht werfen, auf `[]` zurückfallen                  |
| Mapper, Dynamiczone-Router   | `src/types/BuildingBlock/mapping/mapBuildingBlocks.test.ts`          | Jedes Enum-Element routet zu seinem Sub-Mapper, ein unbekannter Typ fällt weg (Sub-Mapper gestubbt)       |
| Formular → Payload           | `src/types/Protopractice/mapping/mapCreateProtopracticeForm.test.ts` | Das Formular-Objekt zum CMS-Body (dazu `mapEditSchoolForm.test.ts`)                                       |
| API, Einzelabruf-Vertrag     | `src/api/schools/fetchSchools.test.ts`                               | notFound-vs-error-Split: nur 404/`data: null` ist „nicht gefunden", jeder andere Fehler wird `error`      |
| API, Listen-Vertrag          | `src/api/protopractices/fetchProtopractices.test.ts`                 | Fehler → leere Liste **plus** `error`; kaputtes Element fällt weg und wird geloggt                        |
| API, Fetch-Wrapper           | `src/api/requestToCMS.test.ts`                                       | Fehlerpfad des Wrappers, durch den jeder CMS-Aufruf läuft (inkl. Netzwerkfehler)                          |
| API, Server Action           | `src/api/building-blocks/postit/deletePostit.test.ts`                | `'use server'`-Action (unter Jest inert); Nachbar-Helfer und Auth gemockt. Geprüft wird die CMS-Abfrage.  |
| Auth, herausgelöster Kern    | `src/auth/loginWithCredentials.test.ts`                              | Logik aus dem ESM-only `auth.config.ts` in eine eigene Datei gezogen, damit sie testbar ist               |
| Hook                         | `src/hooks/useUser.test.ts`                                          | `jest.unmock` für den **echten** Hook, Fake-Timer für den Session-Ablauf-Checker                          |
| Hook mit Mock an der Grenze  | `src/hooks/useTranslate.test.ts`                                     | Übersetzen auf Anfrage, Fehler zurücksetzen; `translateText` gemockt                                      |
| Komponente, a11y-Vertrag     | `src/components/dropdown/Dropdown.test.tsx`                          | Der Name landet auf der `combobox`, nicht auf dem Wrapper                                                 |
| Komponente, Portal-Menü      | `src/components/icon-menu/IconMenu.test.tsx`                         | Menü im Portal, Pflicht-Prop `ariaLabel`, `aria-expanded`                                                 |
| Komponente, Tastatur         | `src/components/tab-bar/TabBar.test.tsx`                             | Roving Tabindex und Verdrahtung der `tablist`                                                             |
| Komponente, Portal-Dialog    | `src/components/modal-dialog/ModalDialog.test.tsx`                   | `role='dialog'` + `aria-modal`, Titel als h2 via `aria-labelledby`, axe auf das Dialog-Element gescopt    |
| Komponente, klickbare Karte  | `src/components/school-card/SchoolCard.test.tsx`                     | `LinkOverlay` in der Überschrift → ein Tabstopp; `headingLevel` als Pflicht-Prop                          |
| Styles und Typografie        | `src/styles/common-typography.test.tsx`, `common-styles.test.tsx`    | `LinkOverlay`, `ScreenReaderOnly`, die Prop `component` für Überschriften                                 |
| Benannte Gruppen (axe-blind) | `src/screens/profile/edit-modal/sections/PrivacySection.test.tsx`    | Radiogruppe über `aria-labelledby` benannt, axe meldet eine namenlose Gruppe nicht, die Assertion schon   |
| Wörterbuch-Parität           | `src/dictionaries/dictionary.test.ts`                                | Laufzeit-Parität der drei Locales, über dem `Dictionary = typeof de`-Typcheck                             |

## Barrierefreiheit: zwei Ebenen

> Wir prüfen auf zwei Ebenen. Die Komponenten-Ebene findet Fehler im HTML, die Seiten-Ebene
> zusätzlich Fehler in Darstellung und Struktur.

**Komponenten-Ebene (jest-axe):** `expectNoViolations(container)`, läuft in `npm test`. jsdom hat
kein Layout, prüft also weder Farbkontrast noch Seitenstruktur, ein grüner Lauf heißt, die
DOM-/ARIA-Regeln halten, mehr nicht. Manche echten Lücken sind **für axe unsichtbar** (eine namenlose
`radiogroup` bricht keine Regel) und brauchen eine ausdrückliche Assertion; siehe `PrivacySection`.

**Seiten-Ebene (`@axe-core/playwright`):** `e2e/a11y.spec.ts` prüft ganze Seiten in einem echten
Browser und deckt Kontrast und die vollständige Landmark-/Überschriften-Struktur ab.

```bash
npm run test:a11y          # baut + startet die App (Port 3001) und prüft die öffentlichen Routen
npm run test:a11y:report   # öffnet den HTML-Report des letzten Laufs
```

Nur **kritische/schwere** Verstöße lassen den Lauf scheitern; moderate/leichte werden als Warnung
geloggt. Die Reports landen in `a11y-report/`.

**Umfang und seine Grenze.** Geprüft werden **nur öffentliche Routen** (`e2e/routes.ts`): Login,
Registrierung, Bestätigung, Passwort-Reset, Datenschutz, Impressum, dazu die Zustände, die die
Auth-Seiten über URL-Parameter oder Interaktion erreichen (Login-Schritte, ungültige Eingabe, ein
fehlgeschlagener Login, Passwort-vergessen, E-Mail-Code-Bestätigung und ihr Fehler, ein schwaches
neues Passwort). Jeder Zustand ist ein eigener Eintrag, weil axe nur sieht, was im Moment des Laufs
gerendert ist; ein `setup` treibt die Seite dorthin und wartet auf das Ergebnis. Fast die ganze SMASCH-Plattform
liegt hinter dem Login (`code/web/src/middlewares/withAuthorization.ts` leitet jede nicht-öffentliche
Route auf `/login`), also ist das ehrlich ein **Formular-Beschriftungs-, Landmark- und
Kontrast-Check der Auth- und Rechtsseiten**, es prüft **nicht** die Partner-, Projekt-, Tab- oder
Profilseiten. Die bräuchten einen Ersatz fürs CMS: Ihre Daten holt der Server, außer Reichweite von
Playwrights Request-Interception. Die Pfade in `e2e/routes.ts` stehen ohne Sprachpräfix: `/login`
leitet auf `/de/login` weiter, und axe prüft die Seite nach der Weiterleitung.

**Jeder Eintrag nennt einen `ready`-Locator**, und das Audit wartet darauf statt auf ein Load-Ereignis:
Seiten streamen, und bei `domcontentloaded` kann `main` noch leer sein. Eine Route, die
stattdessen die Fehlerseite rendert, scheitert, außer den dreien mit `needsCms` (Registrierung,
Datenschutz, Impressum): Ohne CMS prüfen sie die Fehlerseite, und der Lauf
sagt das (`rendered: "error-page"` in `summary.json`). `summary.json` und die Log-Zusammenfassung
kommen aus `e2e/a11y-summary-reporter.ts`, nicht aus dem Spec: Playwright ersetzt nach jedem
fehlgeschlagenen Test den Worker, was im Spec gehaltenen Zustand zurücksetzen würde.

Wie `expectNoViolations` arbeitet, steht oben im [Test-Kit](#das-test-kit-codewebsrctests). Wie
du eine Komponente barrierefrei baust, steht auf der Seite [Barrierefreiheit](barrierefreiheit.md).

## Was nicht Unit-getestet wird

> Manches lässt sich unter Next und jsdom nicht als Unit testen. Es braucht E2E oder lebt nur als
> CMS-seitiger Vertrag.

- **Async Server Components**, Next empfiehlt dafür offiziell E2E (gilt für Jest und Vitest).
- **Die Fetch-Schicht zum CMS**, `fetchFromCMS` und die Server Actions, die selbst `fetch` /
  `getCurrentUserToken()` / `next/headers` aufrufen. Abgedeckt ist die Schicht direkt darüber: das
  notFound/error-Mapping einer Fetch-Funktion mit gemocktem `fetchFromCMS` (Exemplar
  `fetchSchools.test.ts`) und der Request-Aufbau einer Server Action mit gemocktem CMS-Helfer
  (`deletePostit.test.ts`).
- **`code/web/src/proxy.ts`**, die zusammengesetzte Middleware (Locale-Routing plus Autorisierung)
  läuft über echte next-intl-Middleware; prüf sie über das Seiten-Audit. Die Autorisierungs-**Logik**
  ist für sich unit-testbar: `withAuthorization.test.ts` nutzt den Docblock
  `@jest-environment node` (next/server braucht die fetch-Globals, die jsdom fehlen),
  `jest.unmock` des global gemockten Moduls und gemockte `auth()`.
- **Die Strapi-Kopplung selbst**, es gibt keinen Codegen und keinen geteilten Typvertrag mit dem CMS.
  Dass das CMS ein Element schickt, das `BuildingBlockType` kennt, prüft kein FE-Test (das
  **Routing** prüft `mapBuildingBlocks.test.ts`). Die `populate`-Pfade der Tabs leben nur in der
  CMS-Registry; hier pinnt `fetchTabs.test.ts` nur, dass keiner gesendet wird, und ein CMS-seitiger
  Test sichert die Registry gegen die Component-Schemas ab. Ein skalares Feld im `populate` fällt
  erst zur Laufzeit als 400 auf. Alle Stellen, die beide Pakete gemeinsam pflegen, stehen in
  [Kopplung von Web-App und CMS](cms-kopplung.md). Wie die Rechte-Seite davon geprüft wird,
  steht in [Rechte und Policies](sicherheit.md).

## Tests im CMS

> Laut Konfiguration laufen die Tests im CMS ohne Datenbank und ohne gestartetes Strapi. Sie prüfen
> Policies, Lese-Scopes, das Baustein-Register und den Start — also die Regeln, die eine Lücke wären,
> wenn sie still brechen.

```bash
cd code/cms
npm install            # einmal vor dem ersten Lauf
npm test               # alle Tests
npm run test:coverage  # mit Abdeckung
```

- **Ort:** `code/cms/tests/unit/`, gegliedert wie `src/` (`api/<typ>/`, `features/…`,
  `bootstrap/`, `policies/` für die globalen Policies). Anders als in der Web-App liegen Tests
  nicht neben ihrer Quelle.
- **Umgebung:** `testEnvironment: 'node'`, `@/` zeigt auf `src/` (`code/cms/jest.config.js`).
- **Helfer** in `code/cms/tests/support/`:

| Helfer              | Wofür                                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `realModels.js`     | Die echten Schemas, wie `strapi.getModel` sie liefert. Eine Schema-Änderung erreicht so auch die Tests    |
| `coreController.js` | Test-Doubles für Controller aus `createCoreController`, mit den Query-Optionen von Strapi (`arrayLimit`)  |
| `fakeTabStore.js`   | Ein kleiner echter Speicher statt Mock. Der Test sieht, was jede Sprachversion nach dem Schreiben enthält |
| `authStrategies.js` | Der Name der API-Token-Strategie, aus Strapi gelesen statt abgeschrieben                                  |

Tests, die eine Regel über alle Dateien absichern, suchen ihre Fälle selbst. Ein neuer Fall ist
damit automatisch dabei:

- `policies/api-token.test.js` — jede Policy lehnt eine Anfrage ohne Person ab.
- `features/building-blocks/registry.test.js` — das Register passt zu den Schemas der Bausteine.

`api/building-block/response-contract.test.js` hält die Form der Antworten fest, die die Web-App
erwartet. Seine Fälle stehen von Hand je Endpunkt: Ein neuer Baustein-Endpunkt braucht dort einen
eigenen Fall.

Was die Tests rund um Rechte absichern, listet
[Berechtigungen: Was die Tests absichern](berechtigungen.md#was-die-tests-absichern).

## Wo liegt der Code?

| Was                                  | Datei                                                 | Symbol                                                    |
| ------------------------------------ | ----------------------------------------------------- | --------------------------------------------------------- |
| Jest-Konfiguration                   | `code/web/jest.config.js`                             | `esmPackages`, `clearMocks`, `transformIgnorePatterns`    |
| Globale Mocks                        | `code/web/jest.setup.js`                              | –                                                         |
| Test-Kit (Barrel)                    | `code/web/src/tests/index.ts`                         | `renderWithProviders`, `expectNoViolations`, `mockLogger` |
| Fixtures                             | `code/web/src/tests/fixtures/`                        | `rSchool`, `teacher`, … (Barrel)                          |
| axe-Helfer                           | `code/web/src/tests/axe.ts`                           | `expectNoViolations`                                      |
| Seiten-Audit (Playwright)            | `code/web/e2e/a11y.spec.ts`, `code/web/e2e/routes.ts` | `AUDIT_ROUTES`                                            |
| Playwright-Konfiguration             | `code/web/playwright.config.ts`                       | `webServer`                                               |
| Zusammenfassungs-Reporter des Audits | `code/web/e2e/a11y-summary-reporter.ts`               | `SummaryEntry`                                            |
| Jest-Konfiguration (CMS)             | `code/cms/jest.config.js`                             | –                                                         |
| Test-Helfer (CMS)                    | `code/cms/tests/support/`                             | `makeFakeTabStore`, `createMockCore`                      |

## Rezept: Den ersten Test in einem neuen Bereich schreiben

1. Finde in der [Exemplar-Tabelle](#exemplare-kopiere-das-nächste) das nächste Muster und öffne die
   Datei.
2. Leg deinen Test neben die Quelle als `Name.test.ts(x)`.
3. Baue CMS-Eingaben über einen `r…`-Builder aus `code/web/src/tests/fixtures/`. Fehlt der Builder,
   leg ihn an und gründe ihn auf echten Formen aus `code/cms`
   ([Fixtures](#fixtures-für-eine-neue-entität)).
4. Importiere alles aus dem Barrel `src/tests` (relativ, z. B. `../../tests` für
   `src/components/<name>/`).
5. Prüf Verhalten (Rollen, zugängliche Namen, Payloads, die CMS-Query), nicht DOM-Struktur.
6. Bei einer Komponente: schließ mit `expectNoViolations(container)` ab (bei Portalen das
   Portal-Element).
7. Prüfen: `npm test` läuft grün. Betrifft die Änderung öffentliche Seiten, zusätzlich
   `npm run test:a11y`.

## Fallen

- **jest-axe auf `document.body`** — Was passiert: axe meldet den Fehler `region`. Warum: Eine
  einzeln gerenderte Komponente steht in keinem Landmark; in der App liefert das Layout sie. Was tun:
  Immer den `container` übergeben, bei Menüs und Dialogen das Portal-Element.
- **Grüner jest-axe-Lauf** — Was passiert: Kontrastfehler bleiben unentdeckt. Warum: jsdom hat kein
  Layout, axe prüft dort keine Farben, still, nicht einmal als `incomplete`. Was tun: Kontrast über
  `npm run test:a11y` prüfen.
- **Radiogruppe ohne Namen** — Was passiert: Kein Test schlägt fehl, obwohl die Gruppe namenlos ist.
  Warum: axe hat dafür keine Regel. Was tun: Den Namen im Test ausdrücklich prüfen
  (`getByRole('radiogroup', { name })`), wie in `PrivacySection.test.tsx`.
- **Inhalt eines Portals im `container` gesucht** — Was passiert: Der Test findet Menü oder Dialog
  nicht, obwohl sie sichtbar sind. Warum: MUI rendert sie in ein Portal außerhalb des `container`.
  `screen` sucht in `document.body` und findet sie. Was tun: Über `screen` abfragen, nie über
  `container.innerHTML`.
- **Breakpoint-versteckte Ansicht** — Was passiert: Ein nur ab einem Breakpoint sichtbares Element
  fehlt im Accessibility-Baum und im Test. Warum: jsdom wendet die Basis-Regel eines
  `display: none` + Media-Query-Paars an, nie die Query. Was tun: Mit
  `getByRole(role, { name, hidden: true })` abfragen; axe überspringt es ebenfalls.
- **jsdom ohne `scrollIntoView`** — Was passiert: Die Komponente wirft beim Rendern. Warum: jsdom
  kennt die Methode nicht. Was tun: In der betroffenen Datei stubben:
  `beforeAll(() => { Element.prototype.scrollIntoView = jest.fn(); })`.
- **`authSession` über `jest.requireActual` spreaden** — Was passiert: Die ganze Suite lädt nicht.
  Warum: Das echte Modul importiert `next-auth/jwt`, ESM-only und nicht auf der Allowlist. Was tun:
  `code/web/src/auth/authSession` mit nackten `jest.fn()`s mocken. Braucht der Test
  `NotAuthenticatedError`, lehnt der Mock stattdessen mit einem einfachen `Error` ab.
- **`Unexpected token 'export'` nach einem Upgrade** — Was passiert: Ein Test scheitert und **nennt**
  ein untransformiertes Paket. Warum: `next/jest` transformiert nichts in `node_modules`; nur die
  ESM-Familien aus `esmPackages` werden trotzdem transformiert (`next-intl`, `react-markdown` und `franc-min`
  mit ihren Abhängigkeiten). `next/jest` überschreibt `transformIgnorePatterns`, deshalb setzt die
  Konfiguration die Liste erst danach, in einem asynchronen Export. Was tun: Genau dieses Paket in
  die `esmPackages`-Allowlist in `code/web/jest.config.js` aufnehmen.
- **Rückgabewert nach `clearMocks` erwartet** — Was passiert: Ein Mock liefert `undefined`, obwohl
  ein Test zuvor einen Rückgabewert gesetzt hat. Warum: `clearMocks` setzt die Aufruf-Historie
  zurück, **nicht** Implementierungen oder Rückgabewerte, die setzt jeder Test selbst, bei Bedarf in
  `beforeEach`. Was tun: `jest.clearAllMocks()` nicht von Hand ergänzen; einen gebrauchten
  Rückgabewert pro Test setzen.
- **`playwright-core` passt nicht zum Image** — Was passiert: Die Browser im CI-Image passen nicht zu
  `@axe-core/playwright`. Warum: `@axe-core/playwright` fordert nur `playwright-core >= 1.0.0`, npm
  könnte eine zweite, neuere Version auflösen. Was tun: `overrides.playwright-core` in
  `package.json`, `@playwright/test` und das CI-Image gemeinsam anheben.

Fallen beim Bauen einer Komponente — etwa ein `aria-label`, das auf dem falschen Element landet —
stehen unter [Barrierefreiheit: Fallen](barrierefreiheit.md#fallen).

## KI-Prompts

```text
Lies zuerst docs/de/10-entwicklung/testen.md (besonders „Konventionen", „Das Test-Kit" und
„Exemplare: kopiere das nächste"). Schreib einen Test für <datei/symbol>. Kopiere das nächste
Exemplar aus der Tabelle, baue CMS-Eingaben über die fixtures/-Builder und importiere alles aus
dem tests-Barrel. Prüfe Verhalten, nicht DOM-Struktur; beende Komponenten-Tests mit
expectNoViolations(container).
```

## Siehe auch

- [Barrierefreiheit](barrierefreiheit.md), die WCAG-Regeln und Bausteine hinter den a11y-Tests.
- [Rechte und Policies](sicherheit.md), die CMS-seitigen Tests, die die Strapi-Kopplung absichern.
- [Architektur](architektur.md), wie Web-App und CMS zusammenspielen.

## TODO

**Vor dem Release:**

- [ ] Die CI beschreiben, sobald das Monorepo eine hat: Jobs für `npm run test:ci` in beiden
      Paketen und für das Seiten-Audit (Playwright-Image passend zu `@playwright/test`).
- [ ] Die alten Dateien `docs/testing.md` und `docs/testing_advanced.md` im Repo `smasch-fe`
      durch einen Link auf diese Seite ersetzen.

**Zu prüfen:**

- [ ] „Tests im CMS": `npm test` in `code/cms` läuft ohne Datenbank und ohne gestartetes Strapi
      durch. Gelesen in `jest.config.js` und den Helfern; nicht ausgeführt.
