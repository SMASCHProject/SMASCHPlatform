# Architektur

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Die SMASCH-Plattform besteht aus zwei Programmen. Die **[Web-App](../glossar.md#web-app)** ist die Webseite, die Einzelmitglieder und Gruppen im Browser sehen. Das **[CMS](../glossar.md#cms)** speichert alle Inhalte: Partner, Konten,
Projekte und ihre Bausteine. Die Web-App fragt das CMS nach Daten und zeigt sie an. Diese
Seite zeigt dir, wie die Teile zusammenhängen. Jedes Thema bleibt kurz. Tiefere Informationen findest du auf den verlinkten Detailseiten.

## Das System im Überblick

> Die Web-App hat keine eigene Datenbank. Sie liest und schreibt alles über die REST-API des CMS.
> Der Browser spricht nie direkt mit der REST-API, nur Bilder und Dateien lädt er direkt vom CMS.

```mermaid
flowchart LR
  B[Browser] -->|Seiten, Server Actions| W[Web-App<br/>Next.js 16]
  W -->|REST mit Token| C[CMS<br/>Strapi 5]
  C --> D[(MySQL)]
  R[Admins & Redaktion] -->|Strapi-Admin-Panel| C
  B -->|Bilder und Dateien| C
  W --> M[E-Mail-Server]
  C --> M
  W --> T[DeepL]
```

Das Diagramm zeigt die Web-App zwischen Browser und CMS, die Datenbank hinter dem CMS, das
[Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) als zweiten Zugang zum CMS und die externen Dienste für E-Mail und Übersetzung.

- **Web-App** (`code/web/`): Next.js 16 mit App Router, React 19, MUI. Sie rendert die Seiten auf
  dem Server und führt dort auch alle Anfragen an das CMS aus.
- **CMS** (`code/cms/`): Strapi 5 mit MySQL. Es hält das Datenmodell, die Rechte und die
  hochgeladenen Dateien. Admins & Redaktion bauen dort im Strapi-Admin-Panel Projektvorlagen und pflegen
  Inhalte.
- **Bilder und Dateien** lädt der Browser direkt vom CMS. Die Web-App baut dafür beim Mapping die
  vollständige URL (`mapRFile`).
- **Hochladen** läuft dagegen über die Web-App: Der Browser schickt die Datei an eine Server
  Action, die sie an das CMS weitergibt. Das Größenlimit von 1 GB steht deshalb an 4 Stellen und
  muss gleich bleiben: `bodySizeLimit` in `code/web/next.config.js`,
  `MAX_UPLOAD_PAYLOAD_IN_BYTES` in `code/web/constants.ts` und die Limits in
  `code/cms/config/plugins.js` und `code/cms/config/middlewares.js`.
- **E-Mails** verschicken beide Seiten über denselben SMTP-Server: das CMS z. B. für Bestätigung
  und Passwort, die Web-App für Kontaktanfragen und Einladungen (`sendEmail`).
- **DeepL** übersetzt Inhalte, die Nutzer:innen geschrieben haben
  (`code/web/src/utils/translate.ts`). Ihre Sprache erkennt die Web-App vorher selbst.

Wie die Tokens auf dem Server bleiben, steht unter
[Zwei Tokens, ein Cookie](anmeldung-und-session.md#zwei-tokens-ein-cookie). Wie du beide Programme
auf deinem Rechner startest, steht in [CMS lokal einrichten](cms-einrichten.md) und
[Web-App lokal einrichten](web-app-einrichten.md).

## Der Weg einer Anfrage

> Jede Seitenanfrage läuft zuerst durch `proxy.ts`. Dort entscheidet die Web-App, ob die Person
> die Seite ohne Anmeldung sehen darf und in welcher Sprache sie erscheint.

Der Proxy prüft nur, ob jemand angemeldet ist. Ob eine Person einen bestimmten Datensatz sehen oder
ändern darf, prüfen die Seite selbst (z. B. `userCanViewSchool`) und vor allem die Policies im CMS.
Den Ablauf im Proxy zeigt [Geschützte Seiten](anmeldung-und-session.md#geschützte-seiten-proxyts),
die Regeln im CMS [Rechte und Policies](sicherheit.md).

## Layouts und Provider

> Zwei Layouts umschließen jede Seite. Das äußere stellt Anmeldung, Design und Sprache bereit, das
> innere den Rahmen mit Navigation, Kopf und Fuß.

- **`app/[locale]/layout.tsx`** (Server): prüft die Sprache im Pfad und legt 3 Provider um die
  Seite — `AuthProvider` (Session von Auth.js), `ThemeRegistry` (MUI-Theme und Emotion-Cache) und
  `NextIntlClientProvider` (Wörterbuch für Client Components).
- **`app/[locale]/(smasch)/layout.tsx`** (Client): Seitennavigation, Kopf, Fuß, Cookie-Hinweis und
  das `main`-Landmark. Auf Login und Registrierung zeigt es eine schlanke Variante ohne
  Navigation.
- **Sonderseiten** liegen in `(smasch)/`: `error.tsx` fängt Fehler, die eine Seite wirft,
  `not-found.tsx` zeigt „nicht gefunden", `loading.tsx` den Ladezustand. Fehlt die Anmeldung oder
  das Recht, gibt eine Seite `LoggedOut` oder `NotAuthorized` zurück.

## Datenfluss: Lesen und Schreiben

> Daten fließen immer vom CMS über `src/api` und die Mapping-Schicht in die Screens. Die Screens
> kennen nur Domänentypen, nie die Antwort des CMS.

```mermaid
sequenceDiagram
  participant P as page.tsx (Server)
  participant A as src/api
  participant C as CMS
  participant M as types/*/mapping
  participant S as screens/ (Client)
  P->>A: fetchSchool(id)
  A->>C: GET mit Token
  C-->>A: JSON (Remote-Typ)
  A->>M: mapSchool
  M-->>A: Domänentyp School
  A-->>P: { school } oder { error }
  P->>S: SchoolDetailsScreen school={…}
  S->>A: updateSchool (Server Action)
  A->>C: PUT mit Token
```

Das Diagramm zeigt eine Partner-Detailseite: Die Seite lädt den Partner auf dem Server, die
Mapping-Schicht macht daraus einen Domänentyp, der Screen zeigt ihn an. Ändert jemand den Partner,
ruft der Screen eine Server Action auf, die ins CMS schreibt.

**Lesen:** Eine `page.tsx` ist eine Server Component. Sie ruft eine Funktion aus `src/api` auf.
Diese holt sich das Token, fragt über `fetchFromCMS` → `requestToCMS` das CMS und gibt das
Ergebnis gemappt zurück. Die Seite reicht den Domänentyp an einen Screen weiter.

**Schreiben:** Ein Screen ist eine Client Component. Er ruft eine Funktion aus `src/api` direkt
auf, z. B. `updateSchool`. Das geht, weil diese Dateien Server Actions sind (`'use server'`): Der
Aufruf läuft auf dem Server und schreibt über `putToCMS`, `postToCMS` oder `deleteFromCMS` ins
CMS. Dateien in `src/api`, die nur Server Components aufrufen, brauchen `'use server'` nicht.

**Neue Daten nach dem Schreiben:** Es gibt zwei Muster. Die Boards übernehmen die Antwort der Server Action in ihren lokalen State, z. B. `PostItBoardContainerContent`. Die Formulare für Profil und
Partner rufen danach `router.refresh()` auf. Die Seite lädt dann ihre Daten auf dem Server neu.

**Kein Cache:** `requestToCMS` fragt standardmäßig mit `cache: 'no-cache'`. Es gibt kein
`revalidate` und kein `'use cache'`. Jede Seite lädt ihre Daten bei jedem Aufruf frisch aus dem
CMS.

**Fehler:** Die meisten Funktionen in `src/api` fangen Fehler ab und geben `{ error }` zurück.
Die Seite entscheidet, was dann passiert. Die Partner-Detailseite z. B. zeigt „nicht gefunden", wenn
der Partner fehlt (`notFound()`). Bei einem Ladefehler wirft sie einen Fehler, den `error.tsx` anzeigt.

## Remote-, Domänen- und Mapping-Typen

> Die meisten Entities haben unter `src/types/<Entity>/` 3 Ordner. Nur `Upload` und `MarkDownText`
> haben keinen `mapping/`-Ordner. So bleibt die Form der CMS-Antwort an einer Stelle, und der Rest
> der Web-App hängt nicht davon ab.

| Ordner     | Inhalt                                                        | Beispiel                         |
| ---------- | ------------------------------------------------------------- | -------------------------------- |
| `remote/`  | Die Form, in der das CMS antwortet oder Daten annimmt         | `RSchool`, `RSchoolBody`         |
| `domain/`  | Die Form, mit der Screens und Komponenten arbeiten            | `School`                         |
| `mapping/` | Funktionen von `remote` nach `domain` und von Formular zu CMS | `mapSchool`, `mapEditSchoolForm` |

**Es gibt keinen Codegen und keinen geteilten Typvertrag.** Die Remote-Typen sind von Hand
geschrieben. Ändert sich ein Schema im CMS, merkt TypeScript das nicht — du musst Remote-Typ und
Mapper selbst nachziehen.

Fehlen im CMS Daten, gilt eine feste Regel: Fehlt das Ganze, um das es auf einer Seite geht (ein
Partner, ein Projekt), wirft der Mapper. Fehlt ein Element in einer Liste (ein Baustein, ein
Einzelmitglied), lässt er es weg und schreibt eine Logzeile.

## Tabs und Bausteine: der geteilte Vertrag

> Ein Projekt besteht aus [Tabs](../glossar.md#tab), ein Tab aus
> [Bausteinen](../glossar.md#baustein). Wie die Bausteine aussehen, legen Web-App und CMS
> gemeinsam fest — das ist die wichtigste Kopplung zwischen den beiden.

Wie Projekt, Projektvorlage, Tab und Baustein zusammenhängen, zeigt das
[Domänenmodell](../00-ueberblick/domaenenmodell.md#für-entwicklerinnen). Für die Architektur ist
wichtig:

- Bausteine sind **Komponenten** in der Dynamischen Zone `content` eines Tabs, keine eigenen
  Inhaltstypen. Ihr Schema liegt unter `code/cms/src/components/building-block/`.
- **Was das CMS mitliefert, legt allein das CMS fest.** Der Tab-Controller setzt das `populate`
  aus dem Register `code/cms/src/features/building-blocks/registry.js`. Die Web-App schickt für
  Tabs kein `populate`.
- Die Web-App kennt jeden Baustein über seine UID (`BuildingBlockType`) und mappt ihn in
  `mapBuildingBlocks.ts` mit einem `switch`. Einen Baustein, den sie nicht kennt, lässt sie weg.
- **Anzeigen ist ein zweiter `switch`.** `ProtopracticeTab.tsx` wählt die React-Komponente pro
  `BuildingBlockType`. Fehlt dort ein Fall, ist der Baustein gemappt, erscheint aber nicht — nur
  eine Logzeile `Missing component for building block type` verrät es.
- **Board-Einträge schreibt das CMS über eigene Routen** unter
  `code/cms/src/api/building-block/`, jede mit einer Policy. `mutateBlock` ändert dabei den
  Baustein in **jeder Sprachversion** des Tabs, die ihn hat, nicht nur in der aufgerufenen
  (siehe [Mehrsprachigkeit](mehrsprachigkeit.md#inhalte-aus-dem-cms)).

Faustregel: **Was in `tab.content` landet, ist geteilter Vertrag.** Ein neuer Baustein braucht
Änderungen in beiden Paketen, zuerst im CMS. Alle Stellen, die Web-App und CMS gemeinsam pflegen,
stehen in [Kopplung von Web-App und CMS](cms-kopplung.md).

## Mehrsprachigkeit

> Die SMASCH-Plattform gibt es auf Deutsch, Englisch und Polnisch. Die Sprache steht im Pfad der Seite, z. B.
> `/en/schools`. Die Texte der Oberfläche und die Inhalte aus dem CMS übersetzt die Plattform getrennt.

- **Sprache im Pfad:** Alle Seiten liegen unter `src/app/[locale]/`. `withI18n` (die Middleware
  von `next-intl`) erkennt die Sprache, Standard ist Deutsch.
- **Texte der Oberfläche:** Sie stehen in den Wörterbüchern `src/dictionaries/de.ts`, `en.ts`
  und `pl.ts`. `src/i18n.ts` lädt das passende Wörterbuch. `de.ts` ist die Quelle: Fehlt ein Key
  in `en.ts` oder `pl.ts`, schlägt `tsc` fehl.
- **Inhalte aus dem CMS:** Tabs, Projektvorlagen und andere Inhalte haben im CMS eigene Sprachversionen
  (Strapi-Plugin i18n). Die 3 Sprachen legt das CMS beim Start an (`setupLocale.js`).
- **Inhalte von Nutzer:innen** (Post-its, Beiträge) haben keine Sprachversionen. Sie lassen sich
  über DeepL übersetzen.

Wie du einen Text oder eine Sprache hinzufügst und wie DeepL angebunden ist, steht in
[Mehrsprachigkeit](mehrsprachigkeit.md).

## Die Ordner der Web-App

> Die Web-App trennt Routing, Bildschirme, Bausteine der Oberfläche und Datenzugriff in eigene
> Ordner. Alle liegen unter `code/web/src/`.

| Ordner          | Zweck                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------- |
| `app/`          | Routing (App Router): `page.tsx` und `layout.tsx` laden Daten und wählen den Screen       |
| `screens/`      | Ein Ordner pro Bildschirm, meist Client Components. Hier lebt die Interaktion             |
| `components/`   | Wiederverwendbare Komponenten der Oberfläche, ohne Wissen über das CMS                    |
| `api/`          | Jede Anfrage an das CMS, gruppiert nach Entity. Was Screens aufrufen, sind Server Actions |
| `types/`        | Remote-, Domänen- und Mapping-Typen pro Entity                                            |
| `auth/`         | Anmeldung und Session (Auth.js), Zugriff auf Tokens                                       |
| `middlewares/`  | Die Bausteine von `proxy.ts`: Autorisierung und Sprache                                   |
| `dictionaries/` | Die Wörterbücher für die Texte der Oberfläche                                             |
| `hooks/`        | Wiederverwendbare React-Hooks                                                             |
| `utils/`        | Hilfsfunktionen ohne React                                                                |
| `styles/`       | MUI-Themes, Emotion-Cache, gemeinsame Styles und Typografie                               |
| `logger/`       | Der Pino-Wrapper für Logzeilen                                                            |
| `tests/`        | Das Test-Kit: Render-Helfer, Fixtures, `expectNoViolations`                               |

Außerhalb von `src/` liegt `constants.ts` mit den Endpunkten (`Endpoint`) und Routen (`ROUTES`).

Wie die Tests im Ordner `tests/` aufgebaut sind und wie du einen neuen schreibst, steht in
[Testen](testen.md).

Im CMS (`code/cms/src/`) sind die wichtigsten Ordner:

| Ordner        | Zweck                                                                              |
| ------------- | ---------------------------------------------------------------------------------- |
| `api/`        | Inhaltstypen mit Schema, Controllern, Routen und Services                          |
| `components/` | Komponenten, darunter die Bausteine (`building-block/`)                            |
| `features/`   | Logik über Inhaltstypen hinweg: Policies, Baustein-Register, Uploads, Nutzerkonten |
| `extensions/` | Erweiterungen der Strapi-Plugins `users-permissions` und `upload`                  |
| `bootstrap/`  | Was beim Start läuft: Rechte, Sprachen, Upload-Ordner, Startdaten                  |

## Wo liegt der Code?

| Was                             | Datei                                                                             | Symbol              |
| ------------------------------- | --------------------------------------------------------------------------------- | ------------------- |
| Einstieg jeder Seitenanfrage    | `code/web/src/proxy.ts`                                                           | `proxy`             |
| Anmeldung und Session           | `code/web/src/auth/auth.config.ts`                                                | `auth`, `signIn`    |
| Jede Anfrage an das CMS         | `code/web/src/api/requestToCMS.ts`                                                | `requestToCMS`      |
| Beispiel: Seite, die Daten lädt | `code/web/src/app/[locale]/(smasch)/schools/[schoolId]/page.tsx`                  | `SchoolDetails`     |
| Bausteine mappen (Web-App)      | `code/web/src/types/BuildingBlock/mapping/mapBuildingBlocks.ts`                   | `mapBuildingBlocks` |
| Bausteine anzeigen (Web-App)    | `code/web/src/screens/protopractice-details/building-blocks/ProtopracticeTab.tsx` | `ProtopracticeTab`  |
| Baustein-Register (CMS)         | `code/cms/src/features/building-blocks/registry.js`                               | –                   |
| Dynamische Zone der Tabs (CMS)  | `code/cms/src/api/tab/content-types/tab/schema.json`                              | `content`           |

## Siehe auch

- [Domänenmodell](../00-ueberblick/domaenenmodell.md) — wie Partner, Projekte, Tabs und
  Bausteine im CMS verbunden sind.
- [Barrierefreiheit](barrierefreiheit.md) — die Regeln, die für jede neue Komponente gelten.

## TODO

**Vor dem Release:**

- [ ] „Tabs und Bausteine": auf `10-entwicklung/inhaltsmodell.md` verlinken, sobald die Seite
      existiert — Projektvorlage, Blueprint und Abgleich der Sprachversionen technisch.
- [ ] „Tabs und Bausteine": auf das Rezept „Neuen Baustein anlegen" in `03-bausteine/README.md`
      verlinken, sobald es existiert.
- [ ] „Remote-, Domänen- und Mapping-Typen": auf `10-entwicklung/konventionen.md` verlinken,
      sobald die Seite existiert — dort steht die Fehlerregel der Mapping-Schicht mit Logging.
- [ ] „Das System im Überblick": auf `07-betreiben/` (Server, Konfiguration) verlinken, sobald es
      existiert.
- [ ] „Das System im Überblick": auf `06-uploads-und-bilder/` verlinken, sobald es existiert —
      Upload-Weg, erlaubte Typen, Upload-Ordner und wer Dateien löschen darf.
- [ ] „Tabs und Bausteine": `10-entwicklung/inhaltsmodell.md` soll erklären, wie `mutateBlock`
      Board-Einträge in alle Sprachversionen schreibt: Bausteine über ihre Position unter
      Bausteinen desselben Typs, Container und Einträge darin über den Index (`ops.js`,
      `locate.js`).
- [ ] „Das System im Überblick": die Konfiguration für Server in `07-betreiben/`
      beschreiben — `APP_ENV` als Schalter für die Datei-URLs zwischen `STRAPI_BASE_URL` und
      `STRAPI_PRODUCTION_URL` (API-Anfragen gehen immer an `STRAPI_BASE_URL`), die übrigen
      Variablen aus `code/web/.env.example`. Hier dann einen
      Satz mit Link ergänzen.
- [ ] „Die Ordner der Web-App": den Start des CMS (`code/cms/src/index.js`: Sprachen, Rechte,
      Upload-Ordner, Admin-Nutzer, Startdaten, Migrationen, Lifecycles, Admin-Routen) in
      `inhaltsmodell.md` oder `sicherheit.md` beschreiben und hier verlinken.
- [ ] „Das System im Überblick": Build und Deployment (Dockerfiles, CI-Stufen, Zielordner
      `deploy/` mit docker-compose und Caddy) in `07-betreiben/` beschreiben, sobald das
      Monorepo steht, und hier verlinken.
