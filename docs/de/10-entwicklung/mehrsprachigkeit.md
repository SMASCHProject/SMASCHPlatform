# Mehrsprachigkeit

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Die SMASCH-Plattform gibt es auf Deutsch, Englisch und Polnisch. Partner aus verschiedenen Ländern
arbeiten zusammen, deshalb muss jede Person die Plattform in ihrer Sprache lesen können. Diese Seite
erklärt, woher die Texte in jeder Sprache kommen, wie du einen neuen Text oder eine neue Sprache
hinzufügst und wie die Übersetzung mit [DeepL](../glossar.md#deepl) angebunden ist.

## Drei Arten von Text

> Die Plattform zeigt 3 Arten von Text. Jede kommt auf einem anderen Weg zu ihrer Übersetzung.
> Bevor du etwas änderst, kläre, zu welcher Art dein Text gehört.

| Art                          | Beispiel                                                       | Woher kommt die Übersetzung?                                                       |
| ---------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Texte der Oberfläche**     | Knöpfe, Menüs, Fehlermeldungen                                 | Aus den [Wörterbüchern](../glossar.md#wörterbuch) der Web-App, von Hand übersetzt  |
| **Inhalte aus dem CMS**      | Projektvorlagen, Tabs, Interessengebiete, Datenschutzerklärung | Aus den Sprachversionen im CMS, die Admins & Redaktion pflegen                     |
| **Inhalte von Nutzer:innen** | Post-its, Beiträge, Partnerprofil                              | Keine gespeicherte Übersetzung: Sie bleiben im Original, DeepL übersetzt auf Klick |

Die 3 Sprachen der Oberfläche und die 3 Sprachversionen im CMS sind dieselben: `de`, `en`, `pl`.
Deutsch ist überall die Standardsprache.

## Die Sprache im Pfad

> Jede Seite liegt unter einem Sprachpräfix, z. B. `/en/schools`. Die Middleware von `next-intl`
> wählt die Sprache, das Layout prüft sie, und `src/i18n.ts` lädt das passende Wörterbuch.

Eine Anfrage durchläuft diese Stationen (alle Pfade unter `code/web/`):

1. **`src/proxy.ts`** ruft `withAuthorization` auf. Erst wenn die Seite öffentlich ist oder eine
   Session besteht, geht es weiter an **`withI18n`** (`src/middlewares/withI18n.ts`). Das ist
   `createMiddleware` von `next-intl` mit `locales` und `defaultLocale`. Den Ablauf im Proxy zeigt
   [Geschützte Seiten](anmeldung-und-session.md#geschützte-seiten-proxyts).
2. **`withI18n`** sucht die Sprache in dieser Reihenfolge: Präfix im Pfad, Cookie `NEXT_LOCALE`,
   Header `Accept-Language`, zuletzt `de`. Fehlt das Präfix, leitet sie auf den Pfad mit Präfix
   um. `NEXT_LOCALE` ist ein Session-Cookie: Er gilt, bis der Browser geschlossen wird.
3. **`src/app/[locale]/layout.tsx`** prüft das Präfix mit `hasLocale(locales, locale)`. Eine
   unbekannte Sprache endet in `notFound()`. Das Layout setzt `<html lang>`.
4. **`src/i18n.ts`** (`getRequestConfig`) liefert für jede Anfrage `locale` und `messages`.
   `next.config.js` zeigt über `createNextIntlPlugin('./src/i18n.ts')` auf diese Datei.
5. **`NextIntlClientProvider`** im Layout bekommt **keine** Props. Er übernimmt Sprache und
   Wörterbuch aus `src/i18n.ts` und reicht sie an die Client Components weiter.

**Die Sprache wechseln:** Das Sprachmenü im Kopf (`MainAppHeader`) ruft `updateLocale` aus
`src/hooks/useLocale.ts` auf. Der Hook tauscht das erste Segment des Pfads aus und behält den Rest
und die Suchparameter. `updateLocale` navigiert mit `router.replace` aus `next/navigation`, also
ohne die Seite neu zu laden. Die Middleware schreibt `NEXT_LOCALE` aber nur bei Anfragen für eine
ganze Seite (`Sec-Fetch-Dest: document`). Der Cookie bekommt die neue Sprache deshalb erst beim
nächsten Neuladen. Bis dahin kann ein Pfad ohne Präfix noch auf die alte Sprache umleiten.

<details>
<summary>Technische Details: Zwei Hooks namens <code>useLocale</code></summary>

`next-intl` exportiert ein eigenes `useLocale`, das die Sprache aus dem Provider liest.
`src/hooks/useLocale.ts` liest sie dagegen aus dem Pfad und kann sie auch ändern
(`updateLocale`). Zum Lesen sind beide gleichwertig. Zum Wechseln nimmst du den Hook aus
`src/hooks`.

</details>

## Die Wörterbücher

> Alle Texte der Oberfläche stehen in `code/web/src/dictionaries/de.ts`, `en.ts` und `pl.ts`. Sie
> sind von Hand gepflegt. `de.ts` ist die Quelle: Fehlt ein Key in einer anderen Sprache, schlägt
> die Typprüfung fehl.

- **`de.ts` legt die Form fest.** `types.ts` leitet `Dictionary = typeof de` ab. `en.ts` und
  `pl.ts` sind als `Dictionary` typisiert. Ein fehlender oder zusätzlicher Key ist damit ein
  Fehler von `tsc`, kein stiller Fallback zur Laufzeit.
- **`dictionary.test.ts` prüft dasselbe noch einmal zur Laufzeit** — für den Fall, dass jemand
  die Typen umgeht, z. B. mit `as any`.
- **Auch `t('key')` ist typgeprüft.** Das leistet `src/types/next-intl.d.ts`: Die Datei erweitert
  `AppConfig.Messages` von `next-intl` um `Dictionary`. Ein Tippfehler im Key ist dann ein
  Fehler von `tsc`.
- **Die obersten Keys sind Namespaces**, z. B. `general`, `register_login`, `a11y`. Eine
  Komponente holt sich einen Namespace und liest daraus:
    - Client Component: `const t = useTranslations('general')`
    - Server, z. B. in `generateMetadata`: `await getTranslations({ locale, namespace: 'general' })`
- **Platzhalter** stehen in geschweiften Klammern: `title: 'Hallo {name}'`, aufgerufen mit
  `t('title', { name })`. Das Format ist die ICU-Syntax von `next-intl`.
- **Hinweise für Übersetzer:innen** stehen als `/** … */` direkt über dem Key in `de.ts`, z. B.
  wenn ein Text nicht länger werden darf.

## Der Namespace `a11y`

> Im Namespace `a11y` stehen nur Texte, die nie sichtbar sind: Namen für Knöpfe, die nur ein Icon
> zeigen, und Titel von Landmarks. Eine Ausnahme ist der Sprunglink `skip_to_content`: Er ist nur
> sichtbar, solange er den Tastaturfokus hat. Was man auf dem Bildschirm sieht, gehört in den
> Namespace des Bildschirms.

- **Kein `aria-label` als festen Text in eine Komponente schreiben.** Der Text kommt aus
  `useTranslations('a11y')`, damit er in jeder Sprache stimmt. Beispiel in `MainAppHeader`:
  `aria-label={t_a11y('open_translation_options')}` am Knopf mit dem Übersetzen-Icon.
- **Ein `aria-label` überschreibt nie sichtbaren Text.** Der Name eines Elements muss mit dem
  beginnen, was man sieht (WCAG 2.5.3). Hat ein Knopf eine sichtbare Beschriftung, ist sie der
  Name — dann braucht er keinen Eintrag in `a11y`.
- **Unterscheiden sich mehrere gleiche Elemente**, gehört der Unterschied in den Text, z. B.
  `rights_for_user: 'Rechte für {name}'`.

Die übrigen Regeln für zugängliche Namen stehen in [Barrierefreiheit](barrierefreiheit.md).

## Inhalte aus dem CMS

> Inhalte, die Admins & Redaktion pflegen, haben im CMS eine eigene Fassung pro Sprache. Dafür
> nutzt das CMS das Strapi-Plugin i18n.

- **Die Sprachen legt das CMS beim Start an:** `code/cms/src/bootstrap/setupLocale.js` erzeugt
  `de`, `en` und `pl`, falls sie fehlen, und macht `de` zur Standardsprache. Die Liste muss zu den
  Wörterbüchern der Web-App passen. Die Startdaten (`seedDB.js`) legen nur deutsche und englische
  Fassungen an — auf einer frischen Datenbank gibt es also noch keine polnischen Inhalte.
- **Sprachversionen haben** Projektvorlagen (`pp-template`), Tabs, Interessengebiete (`subject`), Sprachen
  (`language`), FAQ, Datenschutzerklärung und Impressum. In der `schema.json` des Typs schaltet
  `pluginOptions.i18n.localized` auf oberster Ebene die Sprachversionen ein. Ob ein einzelnes Feld
  je Sprache verschieden ist, sagt dasselbe Flag am Attribut, z. B. `identifier` in `pp-template`
  mit `localized: false`.
- **Die Web-App schickt die Sprache mit.** Lesende Anfragen setzen `locale` in den Query-Optionen
  (z. B. `fetchSubjects`). Die Endpunkte der Bausteine bekommen `locale` im Body. Fehlt sie,
  sucht das CMS in der Standardsprache und findet den Eintrag nicht.
- **Einträge auf Boards gelten für alle Sprachversionen.** Schreibt jemand ein Post-it in die
  englische Fassung eines Tabs, landet es in jeder Fassung, die diesen Baustein hat. Das CMS
  findet den Baustein in den anderen Sprachen über seine Position unter den Bausteinen desselben
  Typs: Das 2. Post-Board auf Deutsch ist das 2. Post-Board auf Englisch. Fehlt der Baustein in
  einer Sprache, lässt das CMS diese Fassung aus und schreibt eine Warnung ins Log
  (`mutateBlock`). Halte die Bausteine aller Sprachversionen eines Tabs deshalb gleich, sonst
  fehlen Einträge in einer Sprache.

Wie Admins & Redaktion eine Projektvorlage übersetzen, steht in
[Eine Projektvorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md).

## Inhalte von Nutzer:innen übersetzen (DeepL)

> Was Nutzer:innen schreiben, speichert die Plattform in der Originalsprache. Klickt jemand auf
> **Übersetzen**, schickt die Web-App den Text an DeepL und zeigt die Übersetzung an. Gespeichert
> wird die Übersetzung nicht.

```mermaid
flowchart LR
  S[Speichern] --> F[Sprache erkennen<br/>franc-min] --> C[(CMS: text + lang)]
  C --> K[Klick auf Übersetzen] --> A[Server Action<br/>translateText] --> D[DeepL]
```

Das Diagramm zeigt die 2 Zeitpunkte: Beim Speichern erkennt die Web-App die Sprache selbst und
speichert sie mit dem Text. Erst beim Klick auf **Übersetzen** geht der Text an DeepL.

- **Das Datenformat:** Jedes übersetzbare Feld ist im CMS die Komponente
  `general.user-generated-content` mit `text` und `lang`. In der Web-App heißt der Typ
  `UserGeneratedContent`.
- **Die Sprache erkennt die Web-App selbst, nicht DeepL.** `setLanguageForUGC` in
  `code/web/src/utils/translate.ts` nutzt die Bibliothek `franc-min` und wandelt deren Code mit
  `mapFrancToDeepL` in einen `DeepLLanguageCode` um. Kein `lang` bekommen Texte unter 10 Zeichen,
  Texte, deren Sprache `franc-min` nicht erkennt, und Texte in einer Sprache, die nicht in
  `francToDeepLMap` (`code/web/src/types/Language/mapping/mapLanguage.ts`) steht.
- **Übersetzt wird nur auf Klick.** Die Hooks `useTranslateText` und `useTranslateTexts`
  (`code/web/src/hooks/useTranslate.ts`) rufen `translateText` erst auf, wenn die Komponente
  `setShouldTranslate(true)` setzt. Sie überspringen Texte, deren `lang` schon die Zielsprache
  ist. Texte ohne `lang` gehen immer an DeepL.
- **Die Übersetzung lebt nur im State der Komponente.** Nach dem Neuladen der Seite ist sie weg.
  Ein erneuter Klick schickt den Text noch einmal an DeepL und verbraucht wieder Zeichen.
- **Die Zielsprache** steht im Cookie `translate_lang`. Fehlt er, gilt die Sprache der Oberfläche
  in Großbuchstaben (`en` → `EN`). Den Cookie setzt der Dialog **Übersetzungsoptionen**
  (`TranslateOptionsModal`) für 365 Tage und lädt danach die Seite neu.
- **Die Liste der Zielsprachen** holt `fetchAndTranslateLanguages` von DeepL und lässt die Namen
  der Sprachen von DeepL in die Sprache der Oberfläche übersetzen. Das Ergebnis liegt im
  Arbeitsspeicher des Servers, pro Sprache der Oberfläche (`locale` in Großbuchstaben), bis der
  Server neu startet.
- **`translateText` und `fetchAndTranslateLanguages` verlangen eine Session.** Ohne Anmeldung
  lehnen sie ab, damit niemand ohne Konto das DeepL-Kontingent verbraucht (siehe
  [Rechte und Policies](sicherheit.md)). Die anderen beiden Actions in `translate.ts`,
  `setLanguageForUGC` und `getLanguageOfUGC`, erkennen nur die Sprache und rufen DeepL nicht auf.

**Was an DeepL geht:** Den Knopf **Übersetzen** gibt es an Post-its, Beiträgen und Kommentaren,
Antworten auf Reflexionsfragen, am Partnerprofil (Interessen, Vision, Motivation), in der
Partnerübersicht (Vision der eigenen, der Tandem- und der öffentlichen Partner) und am Profil einer
anderen Person (Beruf, weitere Rolle, Interessen). Diese Texte schreiben auch Teilnehmer:innen. Dazu
kommen die Namen der Sprachen für den Dialog **Übersetzungsoptionen**.

## DeepL-Key und Tarif

> Wer die SMASCH-Plattform betreibt, braucht einen eigenen DeepL-API-Key. Ohne Key funktioniert
> alles außer dem Übersetzen.

Die Web-App liest 3 Umgebungsvariablen:

| Variable                  | Inhalt                                                         |
| ------------------------- | -------------------------------------------------------------- |
| `DEEPL_API_KEY`           | Der eigene API-Key aus dem DeepL-Konto                         |
| `DEEPL_API_URL_TRANSLATE` | Endpunkt zum Übersetzen, endet auf `/v2/translate`             |
| `DEEPL_API_URL_LANGUAGES` | Endpunkt für die Liste der Sprachen, endet auf `/v2/languages` |

- **Key und URL müssen zusammenpassen.** Keys von DeepL API Free enden auf `:fx` und gehören zu
  `api-free.deepl.com`. Alle anderen Keys gehören zu `api.deepl.com`. `code/web/.env.example`
  nennt die Free-URLs.
- **Tarife (Stand: Oktober 2026):** DeepL API Free und DeepL API Pro kann man nicht mehr neu
  buchen. Neu gibt es **DeepL API Developer** mit einmalig 1 Million Zeichen. Das Kontingent setzt
  sich nicht zurück, der Tarif reicht also nur zum Entwickeln und Testen. Für den Betrieb brauchst
  du **DeepL API Growth**.
- **Ohne Key** antworten `translateText` und `fetchAndTranslateLanguages` mit
  `DEEPL_API_KEY is not defined in environment variables.`. Die Oberfläche zeigt
  **Übersetzung fehlgeschlagen. Bitte versuche es erneut.** Der Dialog
  **Übersetzungsoptionen** bleibt leer.
- **Datenschutz:** DeepL ist ein externer Dienst. Die Texte, die beim Übersetzen an DeepL gehen,
  stammen auch von Teilnehmer:innen. Wer die Plattform betreibt, muss das beim Datenschutz
  berücksichtigen.

## Wo liegt der Code?

| Was                                    | Datei                                                                                                                         | Symbol                                   |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Wörterbücher                           | `code/web/src/dictionaries/de.ts`, `en.ts`, `pl.ts`                                                                           | `de`, `en`, `pl`                         |
| Sprachen, Standardsprache, Typen       | `code/web/src/dictionaries/dictionary.ts`, `types.ts`                                                                         | `locales`, `defaultLocale`, `Dictionary` |
| Typprüfung der Keys                    | `code/web/src/types/next-intl.d.ts`                                                                                           | `AppConfig`                              |
| Wörterbuch pro Anfrage                 | `code/web/src/i18n.ts`                                                                                                        | `getRequestConfig`                       |
| Sprache im Pfad                        | `code/web/src/middlewares/withI18n.ts`, `code/web/src/hooks/useLocale.ts`                                                     | `withI18n`, `useLocale`                  |
| Sprachen im CMS                        | `code/cms/src/bootstrap/setupLocale.js`                                                                                       | `setupLocale`                            |
| Übersetzen mit DeepL                   | `code/web/src/utils/translate.ts`, `code/web/src/hooks/useTranslate.ts`                                                       | `translateText`, `useTranslateText`      |
| Sprachcodes der Inhalte (beide Seiten) | `code/web/src/types/Language/domain/supportedDeepLLanguage.ts`, `code/cms/src/components/general/user-generated-content.json` | `DeepLLanguageCode`, `lang`              |

## Rezept: Ein neuer Text in der Oberfläche

1. Wähle den Namespace. Sichtbarer Text gehört in den Namespace des Bildschirms. Text, der nie
   sichtbar ist, gehört in `a11y`.
2. Trag den Key in `code/web/src/dictionaries/de.ts` ein. Platzhalter in geschweiften Klammern.
3. Führe `npm run check` in `code/web/` aus. `tsc` meldet den fehlenden Key in `en.ts` und
   `pl.ts`.
4. Trag die Übersetzung in `code/web/src/dictionaries/en.ts` ein.
5. Trag die Übersetzung in `code/web/src/dictionaries/pl.ts` ein.
6. Lies den Text in der Komponente mit `useTranslations('<namespace>')` (Client) oder
   `getTranslations({ locale, namespace })` (Server).
7. Prüfen: `npm run check` und `npm test` (`dictionary.test.ts`) sind grün. Öffne die Seite unter
   `/de/…`, `/en/…` und `/pl/…`.

## Rezept: Eine neue Sprache

1. CMS: Ergänze die Sprache in `requiredLocales` in `code/cms/src/bootstrap/setupLocale.js`.
2. CMS: Steht der Sprachcode noch nicht in der Aufzählung `lang` in
   `code/cms/src/components/general/user-generated-content.json`, ergänze ihn dort.
3. CMS (optional): Ergänze die Sprache in der Liste `['en']` in
   `code/cms/src/bootstrap/seedDB.js`, aus der die Startdaten ihre Sprachversionen anlegen.
4. CMS (optional): Ergänze die Fassung in der neuen Sprache in jedem Eintrag der Startdaten mit
   Sprachversionen: `privacy.json`, `imprint.json`, `languages.json` und `subjects.json` unter
   `code/cms/src/seed/static/` sowie `code/cms/src/seed/mock/faqs.json`. Die Schritte 3 und 4
   wirken nur auf eine leere Datenbank.
5. Web-App: Steht der Sprachcode noch nicht in `DeepLLanguageCode`
   (`code/web/src/types/Language/domain/supportedDeepLLanguage.ts`), ergänze ihn dort. Er muss
   derselbe sein wie im CMS (Schritt 2).
6. Web-App: Ergänze in `francToDeepLMap` (`code/web/src/types/Language/mapping/mapLanguage.ts`)
   den Code, den `franc-min` für die Sprache liefert (ISO 639-3, z. B. `pol`). Sonst bekommen
   Texte in der Sprache kein `lang`.
7. Web-App: Leg `code/web/src/dictionaries/<code>.ts` als Kopie von `en.ts` an, typisiert als
   `Dictionary`, und übersetze die Texte.
8. Web-App: Ergänze die Sprache im Interface `Dictionaries` in `code/web/src/dictionaries/types.ts`.
9. Web-App: Ergänze sie im Objekt `dictionaries` in `code/web/src/dictionaries/dictionary.ts`.
   `locales` entsteht daraus. Middleware, Proxy, Layout und Sprachmenü übernehmen die Sprache
   von selbst. Die Reihenfolge der Keys ist die Reihenfolge im Sprachmenü.
10. Web-App: Trag den Namen der Sprache im Namespace `language` aller Wörterbücher ein.
11. Web-App: Passe in `code/web/src/dictionaries/dictionary.test.ts` beide Listen an: die
    erwarteten `locales` und die Sprachen, die auf gleiche Keys wie `de` geprüft werden.
12. DeepL: Prüfe, dass der Code der Sprache in Großbuchstaben eine Zielsprache von DeepL ist. Die
    Web-App nutzt ihn als Standard-Zielsprache und für die Namen im Dialog
    **Übersetzungsoptionen**.
13. Strapi-Admin-Panel: Lass Admins & Redaktion Projektvorlagen, Interessengebiete, Sprachen, FAQ,
    Datenschutzerklärung und Impressum in der neuen Sprache anlegen (siehe
    [Eine Projektvorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md)).
14. Prüfen: `npm run check` und `npm test` in `code/web/`, `npm test` in `code/cms/`. Nach dem
    Neustart des CMS zeigt das Strapi-Admin-Panel die neue Sprache, und `/<code>/login` erscheint
    in der neuen Sprache.

## Fallen

- **Falscher Key in `t('…')` ohne Fehler von `tsc`** — Was passiert: Ein falscher Key fällt erst
  zur Laufzeit auf. `next-intl` meldet `MISSING_MESSAGE` und zeigt `namespace.key` an. Warum: Die
  Typen der Keys kommen nur über `AppConfig.Messages`. Fehlt diese Erweiterung oder erweitert
  jemand stattdessen das globale `IntlMessages` aus v3, prüft `tsc` die Keys nicht mehr —
  `next-intl` v4 liest `IntlMessages` nicht. Was tun: `src/types/next-intl.d.ts` behalten und
  dort `AppConfig` erweitern.
- **`Locale` in `AppConfig` eingetragen** — Was passiert: `tsc` lehnt in `generateMetadata` und
  den Layouts die Sprache aus `params` ab. Warum: `next-intl` verengt dann sein `Locale` von
  `string` auf die Union, `params` liefert aber einen `string`. Was tun: In `AppConfig` nur
  `Messages` setzen. Wo du die Union brauchst, verenge mit `hasLocale(locales, locale)`.
- **Neuer Sprachcode nur auf einer Seite** — Was passiert: Ein Text in einer neuen Sprache lässt
  sich nicht speichern, oder sein `lang` fehlt. Warum: `DeepLLanguageCode` in der Web-App und die
  Aufzählung `lang` in `user-generated-content.json` im CMS sind 2 Listen ohne gemeinsamen Typ.
  Was tun: Beide Listen und `francToDeepLMap` zusammen ändern (siehe
  [Kopplung von Web-App und CMS](cms-kopplung.md)).
- **`DEEPL_API_KEY is not defined in environment variables.`** — Was passiert: Übersetzen
  scheitert, der Dialog **Übersetzungsoptionen** bleibt leer. Warum: Die Variable fehlt in
  `code/web/.env`. Was tun: Key eintragen und den Dev-Server neu starten.
- **DeepL antwortet mit 403** — Was passiert: Übersetzen scheitert trotz Key. Warum: Key und URL
  passen nicht zusammen, z. B. ein Free-Key mit `api.deepl.com`. Was tun: Die URLs aus
  [DeepL-Key und Tarif](#deepl-key-und-tarif) passend zum Key setzen.

## KI-Prompts

```text
Lies zuerst docs/de/10-entwicklung/mehrsprachigkeit.md. Füge im Screen <screen> den Text
<text> hinzu. Folge dem Rezept „Ein neuer Text in der Oberfläche": Key in
code/web/src/dictionaries/de.ts im passenden Namespace, dann en.ts und pl.ts.
```

```text
Lies zuerst docs/de/10-entwicklung/mehrsprachigkeit.md und docs/de/10-entwicklung/cms-kopplung.md.
Füge die Sprache <code> hinzu. Folge dem Rezept „Eine neue Sprache": zuerst setupLocale.js und
user-generated-content.json im CMS, dann Sprachcodes, Wörterbuch, Typen und Test in der Web-App.
```

## Siehe auch

- [Architektur](architektur.md#mehrsprachigkeit) — wo die Mehrsprachigkeit im Gesamtbild steht.
- [Barrierefreiheit](barrierefreiheit.md) — Regeln für zugängliche Namen und `aria-label`.
- [Eine Projektvorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md) — wie
  Admins & Redaktion Sprachversionen im Strapi-Admin-Panel anlegen.
- [Web-App lokal einrichten](web-app-einrichten.md#umgebungsvariablen-env) — alle
  Umgebungsvariablen der Web-App.

## TODO

**Vor dem Release:**

- [ ] „DeepL-Key und Tarif": Key, Tarif und URLs nach `07-betreiben/` umziehen und hier nur
      verlinken, sobald das Kapitel existiert.
- [ ] „DeepL-Key und Tarif", Datenschutz: in `09-datenschutz/` beschreiben, welche Texte an DeepL
      gehen (auch von Teilnehmer:innen) und was Betreiber:innen dafür regeln müssen. Hier dann
      verlinken.
- [ ] „Inhalte aus dem CMS": auf `10-entwicklung/inhaltsmodell.md` verlinken, sobald die Seite
      existiert — dort steht der Abgleich der Sprachversionen im Detail.
