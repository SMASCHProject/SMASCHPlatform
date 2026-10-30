# Mehrsprachigkeit

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-29

Die SMASCH-Plattform gibt es auf Deutsch, Englisch und Polnisch. Schulen aus verschiedenen Ländern
arbeiten zusammen, deshalb muss jede Person die Plattform in ihrer Sprache lesen können. Diese Seite
erklärt, woher die Texte in jeder Sprache kommen, wie du einen neuen Text oder eine neue Sprache
hinzufügst und wie die Übersetzung mit [DeepL](../glossar.md#deepl) angebunden ist.

## Drei Arten von Text

> Die Plattform übersetzt 3 Arten von Text auf 3 verschiedenen Wegen. Bevor du etwas änderst,
> kläre, zu welcher Art dein Text gehört.

| Art                          | Beispiel                                     | Woher kommt die Übersetzung?                                                       |
| ---------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------- |
| **Texte der Oberfläche**     | Knöpfe, Menüs, Fehlermeldungen               | Aus den [Wörterbüchern](../glossar.md#wörterbuch) der Web-App, von Hand übersetzt  |
| **Inhalte aus dem CMS**      | Vorlagen, Tabs, Fächer, Datenschutzerklärung | Aus den Sprachversionen im CMS, die Admins & Redaktion pflegen                     |
| **Inhalte von Nutzer:innen** | Post-its, Beiträge, Schulprofil              | Keine gespeicherte Übersetzung: Sie bleiben im Original, DeepL übersetzt auf Klick |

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
2. **`withI18n`** sucht die Sprache in dieser Reihenfolge: Präfix im Pfad, Cookie `NEXT_LOCALE`
   vom letzten Besuch, Header `Accept-Language`, zuletzt `de`. Fehlt das Präfix, leitet sie auf
   den Pfad mit Präfix um.
3. **`src/app/[locale]/layout.tsx`** prüft das Präfix mit `hasLocale(locales, locale)`. Eine
   unbekannte Sprache endet in `notFound()`. Das Layout setzt `<html lang>`.
4. **`src/i18n.ts`** (`getRequestConfig`) liefert für jede Anfrage `locale` und `messages`.
   `next.config.js` zeigt über `createNextIntlPlugin('./src/i18n.ts')` auf diese Datei.
5. **`NextIntlClientProvider`** im Layout bekommt **keine** Props. Er übernimmt Sprache und
   Wörterbuch aus `src/i18n.ts` und reicht sie an die Client Components weiter.

**Die Sprache wechseln:** Das Sprachmenü im Kopf (`MainAppHeader`) ruft `updateLocale` aus
`src/hooks/useLocale.ts` auf. Der Hook tauscht das erste Segment des Pfads aus und behält den Rest
und die Suchparameter. Die Middleware merkt sich die neue Sprache im Cookie.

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
> zeigen, und Titel von Landmarks. Was man auf dem Bildschirm sieht, gehört in den Namespace des
> Bildschirms.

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
- **Sprachversionen haben** Vorlagen (`pp-template`), Tabs, Fächer (`subject`), Sprachen
  (`language`), FAQ, Datenschutzerklärung und Impressum. Welche Felder je Sprache verschieden
  sind, steht in der `schema.json` des Typs unter `pluginOptions.i18n.localized`.
- **Die Web-App schickt die Sprache mit.** Lesende Anfragen setzen `locale` in den Query-Optionen
  (z. B. `fetchSubjects`). Die Endpunkte der Bausteine bekommen `locale` im Body. Fehlt sie,
  sucht das CMS in der Standardsprache und findet den Eintrag nicht.
- **Einträge auf Boards gelten für alle Sprachversionen.** Schreibt jemand ein Post-it in die
  englische Fassung eines Tabs, landet es in jeder Fassung. Das CMS findet den passenden Baustein
  in den anderen Sprachen über seine Position unter den Bausteinen desselben Typs. Deshalb müssen
  alle Sprachversionen eines Tabs dieselben Bausteine haben.

Wie Admins & Redaktion eine Vorlage übersetzen, steht in
[Eine Protopraktik-Vorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md).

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
  `code/web/src/utils/translate.ts` nutzt die Bibliothek `franc-min` und übersetzt deren Code mit
  `mapFrancToDeepL` in einen `DeepLLanguageCode`. Texte unter 10 Zeichen und Texte, deren
  Sprache `franc-min` nicht erkennt, bekommen kein `lang`.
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
  Arbeitsspeicher des Servers, pro Zielsprache, bis der Server neu startet.
- **Beide Server Actions verlangen eine Session.** Ohne Anmeldung lehnen sie ab, damit niemand
  ohne Konto das DeepL-Kontingent verbraucht (siehe [Rechte und Policies](sicherheit.md)).

**Was an DeepL geht:** Den Knopf **Übersetzen** gibt es an Post-its, Beiträgen und Kommentaren,
Antworten auf Reflexionsfragen, am Schulprofil (Interessen, Vision, Motivation) und am
Nutzerprofil (Beruf, weitere Rolle, Interessen). Diese Texte schreiben auch Schüler:innen. Dazu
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
- **Ohne Key** antworten beide Server Actions mit
  `DEEPL_API_KEY is not defined in environment variables.`. Die Oberfläche zeigt
  **Übersetzung fehlgeschlagen. Bitte versuche es erneut.**, und der Dialog
  **Übersetzungsoptionen** bleibt leer.
- **Datenschutz:** DeepL ist ein externer Dienst. Die Texte, die beim Übersetzen an DeepL gehen,
  stammen auch von Schüler:innen. Wer die Plattform betreibt, muss das beim Datenschutz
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

1. Wähle den Namespace: sichtbarer Text in den Namespace des Bildschirms, Text, der nie sichtbar
   ist, nach `a11y`.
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
2. CMS (optional): Ergänze Startdaten in den Sprachversionen unter `code/cms/src/seed/static/` und
   die Liste der Sprachen in `code/cms/src/bootstrap/seedDB.js`. Das wirkt nur auf eine leere
   Datenbank.
3. Web-App: Leg `code/web/src/dictionaries/<code>.ts` als Kopie von `en.ts` an, typisiert als
   `Dictionary`, und übersetze die Texte.
4. Web-App: Ergänze die Sprache im Interface `Dictionaries` in `code/web/src/dictionaries/types.ts`.
5. Web-App: Ergänze sie im Objekt `dictionaries` in `code/web/src/dictionaries/dictionary.ts`.
   `locales` entsteht daraus. Middleware, Proxy, Layout und Sprachmenü übernehmen die Sprache
   von selbst. Die Reihenfolge der Keys ist die Reihenfolge im Sprachmenü.
6. Web-App: Trag den Namen der Sprache im Namespace `language` aller Wörterbücher ein.
7. Web-App: Passe die erwartete Liste in `code/web/src/dictionaries/dictionary.test.ts` an.
8. DeepL: Prüfe, dass der Code der Sprache in Großbuchstaben eine Zielsprache von DeepL ist. Die
   Web-App nutzt ihn als Standard-Zielsprache und für die Namen im Dialog
   **Übersetzungsoptionen**.
9. Strapi-Admin-Panel: Lass Admins & Redaktion Vorlagen, Fächer, Sprachen, FAQ,
   Datenschutzerklärung und Impressum in der neuen Sprache anlegen (siehe
   [Eine Protopraktik-Vorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md)).
10. Prüfen: `npm run check` und `npm test` in `code/web/`, `npm test` in `code/cms/`. Nach dem
    Neustart des CMS zeigt das Strapi-Admin-Panel die neue Sprache, und `/<code>/login` erscheint
    in der neuen Sprache.

## Fallen

- **`t('xyz')` ist kein Typfehler** — Was passiert: Ein falscher Key fällt erst zur
  Laufzeit auf. `next-intl` meldet `MISSING_MESSAGE` und zeigt `namespace.key` an. Warum: Die
  Typen der Keys kommen nur über `AppConfig.Messages`. `next-intl` v4 liest das globale
  `IntlMessages` aus v3 nicht mehr. Was tun: `src/types/next-intl.d.ts` behalten und dort
  `AppConfig` erweitern.
- **`Locale` in `AppConfig` eingetragen** — Was passiert: `tsc` lehnt in `generateMetadata` und
  den Layouts die Sprache aus `params` ab. Warum: `next-intl` verengt dann sein `Locale` von
  `string` auf die Union, `params` liefert aber einen `string`. Was tun: In `AppConfig` nur
  `Messages` setzen. Wo du die Union brauchst, verenge mit `hasLocale(locales, locale)`.
- **Neuer Sprachcode nur auf einer Seite** — Was passiert: Ein Text in einer neuen Sprache lässt
  sich nicht speichern, oder sein `lang` fehlt. Warum: `DeepLLanguageCode` in der Web-App und die
  Aufzählung `lang` in `user-generated-content.json` im CMS sind 2 Listen ohne gemeinsamen Typ.
  Was tun: Beide Listen und `mapFrancToDeepL` zusammen ändern (siehe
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
Füge die Sprache <code> hinzu. Folge dem Rezept „Eine neue Sprache": zuerst setupLocale.js im CMS,
dann Wörterbuch, Typen und Test in code/web/src/dictionaries/.
```

## Siehe auch

- [Architektur](architektur.md#mehrsprachigkeit) — wo die Mehrsprachigkeit im Gesamtbild steht.
- [Barrierefreiheit](barrierefreiheit.md) — Regeln für zugängliche Namen und `aria-label`.
- [Eine Protopraktik-Vorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md) — wie
  Admins & Redaktion Sprachversionen im Strapi-Admin-Panel anlegen.
- [Web-App lokal einrichten](web-app-einrichten.md#umgebungsvariablen-env) — alle
  Umgebungsvariablen der Web-App.

## TODO

**Vor dem Release:**

- [ ] „DeepL-Key und Tarif": Key, Tarif und URLs nach `07-betreiben/` umziehen und hier nur
      verlinken, sobald das Kapitel existiert.
- [ ] „DeepL-Key und Tarif", Datenschutz: in `09-datenschutz/` beschreiben, welche Texte an DeepL
      gehen (auch von Schüler:innen) und was Betreiber:innen dafür regeln müssen. Hier dann
      verlinken.
- [ ] „Inhalte aus dem CMS": auf `10-entwicklung/inhaltsmodell.md` verlinken, sobald die Seite
      existiert — dort steht der Abgleich der Sprachversionen im Detail.
