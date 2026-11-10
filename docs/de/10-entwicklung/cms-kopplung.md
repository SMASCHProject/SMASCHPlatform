# Kopplung von Web-App und CMS

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-11-02

Web-App und CMS teilen sich keinen Code. Trotzdem müssen an vielen Stellen beide Seiten
zusammenpassen: Die Web-App fragt nach Feldern, die das CMS kennen muss, und schickt Daten, die
das CMS annehmen muss. Diese Seite listet die wichtigsten Stellen, die du in beiden Paketen
gemeinsam ändern musst. Die gespiegelten Rechteregeln der Web-App stehen auf
[Zusammenspiel Web-App und CMS](sicherheit.md#zusammenspiel-web-app-und-cms). Wie die beiden
Programme grundsätzlich zusammenspielen, steht in [Architektur](architektur.md).

## Kein geteilter Vertrag

> Es gibt keinen Codegen und keine gemeinsamen Typen. Ändert sich ein Schema im CMS, merkt
> TypeScript in der Web-App davon nichts.

Die Remote-Typen unter `code/web/src/types/<Entity>/remote/` sind von Hand geschrieben (siehe
[Remote-, Domänen- und Mapping-Typen](architektur.md#remote--domänen--und-mapping-typen)). Wer nur
eine Seite ändert, baut einen Fehler, der erst zur Laufzeit auffällt — oft still, als fehlendes
Feld.

Faustregel: **Was in `tab.content` landet, ist geteilter Vertrag.**

## Die Listen, die beide Seiten pflegen

> Ändere eine Zeile dieser Tabelle immer auf beiden Seiten im selben Merge Request. Die Pfade
> stehen relativ zum jeweiligen Paket.

| Was                         | Web-App (`code/web/`)                                                                                   | CMS (`code/cms/`)                                                                                                                                                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UIDs der Bausteine          | `src/types/BuildingBlock/domain/building-block.ts` (`BuildingBlockType`)                                | `src/api/tab/content-types/tab/schema.json` (Dynamische Zone `content`)                                                                                                                                                                        |
| `populate` der Tabs         | nichts: `src/api/tabs/fetchTabs.ts` schickt kein `populate`. Das Mapping in `src/types/Tab` muss passen | `src/features/building-blocks/registry.js`                                                                                                                                                                                                     |
| `populate` des Projekts     | `src/api/protopractices/fetchProtopractices.ts` (`fullProtopracticePopulate`), `usePPMembers.ts`        | `src/api/protopractic/services/readScope.js` (`PROTOPRACTICE_POPULATE`)                                                                                                                                                                        |
| `populate` des Partners     | `src/api/schools/fetchSchools.ts`, `PPStepParticipants.tsx`                                             | `src/api/school/services/readScope.js` (`SCHOOL_POPULATE`)                                                                                                                                                                                     |
| `populate` der Konten       | `src/api/users/fetchUsers.ts` und jeder Aufruf von `fetchCurrentUser`                                   | `src/features/users/restrictUserQuery.js` (`USER_POPULATE`, `ME_POPULATE`)                                                                                                                                                                     |
| Endpunkte                   | `constants.ts` (`enum Endpoint`, `getStrapiEndpoint`)                                                   | `src/api/building-block/routes/building-block.js`, `src/api/pupil-group/routes/pupil-group.js`, `src/api/filemover/routes/filemover.js`; Schreibrouten für Konten in `src/extensions/users-permissions/strapi-server.js` (`USER_WRITE_ROUTES`) |
| Felder des eigenen Profils  | `src/types/User/remote/user.ts` (`ROwnProfileBody`), `mapEditUserForm.ts`, `WelcomeModal.tsx`           | `src/features/users/updateOwnProfile.js` (`WRITABLE_FIELDS`)                                                                                                                                                                                   |
| Sprachen                    | `src/dictionaries/types.ts` (`Dictionaries`), `src/dictionaries/dictionary.ts` (`dictionaries`)         | `src/bootstrap/setupLocale.js` (`requiredLocales`)                                                                                                                                                                                             |
| Sprachcodes der Nutzertexte | `src/types/Language/domain/supportedDeepLLanguage.ts` (`DeepLLanguageCode`), `mapLanguage.ts`           | `src/components/general/user-generated-content.json` (Aufzählung `lang`)                                                                                                                                                                       |
| Upload-Typen                | `src/utils/uploadPolicy.ts` (Typen und Limits je Zweck, Deny-Liste)                                     | `src/components/building-block/*.json` (`allowedTypes`), `config/plugins.js` (`deniedTypes`), `src/features/uploads/upload-types.js`                                                                                                           |
| Upload-Größe (1 GB)         | `next.config.js` (`bodySizeLimit`), `constants.ts` (`MAX_UPLOAD_PAYLOAD_IN_BYTES`)                      | `config/plugins.js` (`sizeLimit`), `config/middlewares.js` (`formLimit`, `maxFileSize`)                                                                                                                                                        |
| Upload-Ordner               | `src/types/Upload/remote/upload.ts` (`RParentFolder`) und die Upload-Actions                            | `src/bootstrap/setupFolders.js` (Wurzeln), `src/features/policies/upload-ownership.js` (Unterordner)                                                                                                                                           |

<details>
<summary>Technische Details: Warum das CMS das <code>populate</code> der Tabs allein festlegt</summary>

Das Register `registry.js` speist jeden Lesezugriff auf Tabs, alle Endpunkte der Bausteine und das
Kopieren von Projektvorlagen. Der Tab-Controller ignoriert das `populate` der Anfrage. So gibt es für die
Form eines Tabs nur eine Quelle. `fetchTabs.test.ts` prüft, dass die Web-App wirklich keins
schickt.

</details>

## Rezept: Neuer Baustein

1. Leg die Komponente im **Inhaltstyp-Editor** (Content-Type Builder) des Strapi-Admin-Panels an.
   Im `develop`-Modus schreibt Strapi daraus das Schema unter
   `code/cms/src/components/building-block/`.
2. Trag die UID in die Dynamische Zone `content` in
   `code/cms/src/api/tab/content-types/tab/schema.json` ein.
3. Trag den Baustein in das Register `code/cms/src/features/building-blocks/registry.js` ein. Es
   steuert `populate` (auch für die Sprachversionen), die Navigation der Endpunkte und welche IDs
   beim Kopieren wegfallen.
4. Ergänze `BuildingBlockType` und die Union `BuildingBlock` in
   `code/web/src/types/BuildingBlock/domain/building-block.ts`.
5. Schreib den Mapper und ergänze den `switch` in
   `code/web/src/types/BuildingBlock/mapping/mapBuildingBlocks.ts`.
6. Ergänze den Fall in `code/web/src/screens/protopractice-details/building-blocks/ProtopracticeTab.tsx`.
7. Prüfen: `npm test` im CMS (`registry.test.js` prüft das Register gegen die Schemas) und in der
   Web-App (`mapBuildingBlocks.test.ts`). Leg den Baustein in einer Projektvorlage an und öffne ein
   Projekt daraus.

## Fallen

> Manche dieser Fehler erzeugen keine Fehlermeldung: Das CMS lässt dann still ein Feld oder einen
> Baustein weg. Passt eine Änderung nicht zusammen, prüf zuerst, ob beide Seiten sie kennen.

- **`populate` ist eine Allowlist** — Was passiert: Ein `populate`-Pfad der Web-App, der im CMS
  nicht auf der Liste steht, kommt ohne Fehler nicht an; das Feld fehlt still. Warum: Lesezugriffe
  auf Projekte, Partner und Konten kürzen jedes `populate` auf ihre Allowlist. Mit `populate`
  sagt die Web-App dem CMS, welche Relationen und Komponenten es mitliefern soll — ohne `populate`
  liefert Strapi sie nicht mit
  ([Strapi-Doku: Populate & Select](https://docs.strapi.io/cms/api/rest/populate-select)). Was tun:
  Den Pfad in beiden Paketen eintragen (siehe die Tabelle oben).
- **Skalares Feld in `populate`** — Was passiert: Das CMS antwortet mit 400
  `Invalid key … at content.…`. Die Meldung nennt den Wurzelknoten der Dynamischen Zone, nicht
  den schuldigen Pfad. Warum: Seit Strapi 5.51 prüft der Query-Validator, dass `populate` nur
  Relationen und Komponenten nennt. Was tun: Nur Relationen und Komponenten populieren. Felder
  innerhalb einer Komponente kommen mit, wenn du die Komponente populierst.
- **Neues Profilfeld nicht in `WRITABLE_FIELDS`** — Was passiert: `PUT /users/me` lehnt die ganze
  Anfrage mit 400 ab und nennt das Feld; das Feld bleibt schreibgeschützt. Anders als bei den
  stillen Allowlists ist dieser Fall also laut. Warum: Das CMS nimmt über `PUT /users/me` nur
  Felder aus der Allowlist `WRITABLE_FIELDS` an. Was tun: Das Feld im CMS zu `WRITABLE_FIELDS`
  hinzufügen.
- **Unbekannter Baustein** — Was passiert: Der Baustein erscheint ohne Fehler nicht im
  Projekt. Warum: Kennt `BuildingBlockType` den Baustein nicht, lässt `mapBuildingBlocks` ihn
  weg; fehlt nur der Fall in `ProtopracticeTab.tsx`, ist er gemappt, erscheint aber trotzdem nicht.
  Was tun: Den Baustein überall ergänzen — siehe Rezept „Neuer Baustein".
- **Upload-Typ nur auf einer Seite erlaubt** — Was passiert: Die Web-App lässt die Datei zu, das
  CMS lehnt sie ab, oder umgekehrt. Warum: Die erlaubten Typen und die Deny-Liste stehen gespiegelt
  in beiden Paketen. SVG, HTML, XML und JS stehen auf der Deny-Liste, weil das CMS Uploads von seiner
  eigenen Adresse ausliefert. Was tun: `uploadPolicy.ts`, `upload-types.js` und die `allowedTypes` in
  `src/components/building-block/*.json` zusammen ändern.
- **Upload-Ordner nach einem Titel benannt** — Was passiert: Niemand darf die Datei später löschen
  oder verschieben. Warum: `upload-ownership.js` leitet die Rechte aus dem Namen des Unterordners
  ab: `profilePictures/<numerische userId>`, `schoolPictures/<documentId des Partners>`,
  `protopracticesImages/<documentId des Projekts>`. Was tun: Unterordner immer nach der ID
  benennen.

## KI-Prompts

```text
Lies zuerst docs/de/10-entwicklung/cms-kopplung.md und docs/de/10-entwicklung/architektur.md.
Lege den neuen Baustein <name> mit den Feldern <felder> an. Folge dem Rezept „Neuer Baustein":
zuerst Schema, Dynamische Zone und Register im CMS, dann Typ, Mapper und Anzeige in der Web-App.
```

## Siehe auch

- [Architektur](architektur.md) — Tabs und Bausteine als wichtigste Kopplung.
- [Rechte und Policies](sicherheit.md) — wie die Allowlists beim Lesen entstehen.
- [Testen](testen.md#was-nicht-unit-getestet-wird) — welche Teile der Kopplung kein Test abdeckt.
- [Mehrsprachigkeit](mehrsprachigkeit.md) — Rezept für eine neue Sprache in beiden Paketen.

## TODO

**Vor dem Release:**

- [ ] „Rezept: Neuer Baustein": auf das Rezept in `03-bausteine/README.md` umziehen, sobald das
      Kapitel existiert.
- [ ] „Die Listen, die beide Seiten pflegen", Upload-Zeilen: auf `06-uploads-und-bilder/`
      verlinken, sobald es existiert.

**Zu prüfen:**

- [ ] „Rezept: Neuer Baustein": die Schritte einmal mit einem echten neuen Baustein durchgehen.
