# Das Strapi-Admin-Panel

> **Für:** Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Alle Inhalte der SMASCH-Plattform liegen im [CMS](../glossar.md#cms). Das CMS heißt Strapi. Seine Oberfläche
ist das [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel). Dort baust du Projektvorlagen und pflegst
Texte wie das Impressum oder die FAQ. Diese Seite zeigt dir, wie du dich anmeldest, wo du was
findest und wovon du besser die Finger lässt.

## Für Nutzer:innen

### Anmelden

> Das Strapi-Admin-Panel ist eine eigene Website mit einem eigenen Konto. Dein Konto in der Web-App
> funktioniert dort nicht.

**So geht's:**

1. Öffne die Adresse des CMS mit `/admin` am Ende, z. B. `https://cms.example.org/admin`. Die
   Adresse bekommst du von den Betreiber:innen.
2. Gib deine E-Mail-Adresse und dein Passwort ein.
3. Klicke auf **Login**.

Du hast noch kein Konto? Dann lies
[Konten im Strapi-Admin-Panel](../05-nutzer-rollen-berechtigungen/strapi-konten.md).

### Die Oberfläche auf Deutsch stellen

> Das Strapi-Admin-Panel gibt es auf Deutsch, Englisch und Polnisch. Diese Doku nutzt die deutschen
> Beschriftungen.

**So geht's:**

1. Klicke unten links auf deinen Namen und dann auf **Profil-Einstellungen**.
2. Wähle unter **Bedienung** bei **Sprache der Oberfläche** die Sprache **Deutsch**.
3. Klicke auf **Speichern**.

![Profil-Einstellungen: im Bereich Bedienung steht Sprache der Oberfläche auf Deutsch und Modus der Oberfläche auf Hell-Modus](../../images/04-vorlagen-und-inhalte/strapi-sprache-oberflaeche.png)

### Sich zurechtfinden

> Links steht das Menü. Für deine tägliche Arbeit brauchst du vor allem den **Content Manager**.

| Bereich               | Wofür du ihn brauchst                                                                                                                                                      |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Content Manager**   | Inhalte ansehen, anlegen und ändern. Unter **Sammlungen** stehen Inhaltstypen mit vielen Einträgen, unter **Einzel-Einträge** solche mit genau einem, z. B. das Impressum. |
| **Medienbibliothek**  | Alle Dateien, die jemand hochgeladen hat.                                                                                                                                  |
| **Einstellungen**     | Konten, Rollen, Sprachen und andere Einstellungen für die ganze Plattform. Ändere hier nur etwas, wenn du weißt, was es bewirkt.                                           |
| **Inhaltstyp-Editor** | Nur für Entwickler:innen. Auf dem Server kannst du dort nichts ändern.                                                                                                     |

![Content Manager mit der Liste der Projektvorlagen: links die Inhaltstypen unter Sammlungen und Einzel-Einträge, rechts oben die Sprachauswahl und der Knopf für einen neuen Eintrag](../../images/04-vorlagen-und-inhalte/strapi-content-manager.png)

**Die Sprache eines Eintrags:** Öffnest du einen Eintrag, steht oben rechts eine Auswahl mit
**German (de)**, **English (en)** und **Polish (pl)**. Du bearbeitest immer die Sprache, die dort
gewählt ist.

### Welche Inhalte du pflegst

> Manche Inhalte schreibt die Redaktion, und alle Nutzer:innen lesen sie. Die meisten gibt es in
> 3 Sprachen. Was du speicherst, sehen alle sofort — außer bei Projektvorlagen.

| Inhaltstyp                    | Wo er in der Web-App erscheint                                                            | Sprachen      |
| ----------------------------- | ----------------------------------------------------------------------------------------- | ------------- |
| **Projektvorlagen**, **Tabs** | Projektvorlagen für Projekte, siehe [Eine Projektvorlage erstellen](vorlage-erstellen.md) | 3             |
| **FAQ**                       | Seite **Hilfe**, Bereich **FAQ**                                                          | 3             |
| **Kontakt**                   | Seite **Hilfe**, Bereich **Kontakt**                                                      | eine für alle |
| **Impressum**                 | Seite **Impressum**                                                                       | 3             |
| **Datenschutzerklärung**      | Seite **Datenschutz**                                                                     | 3             |
| **Sprachen**                  | Auswahl **Sprachen** im eigenen Profil und im Partnerprofil                               | 3             |
| **Fachgebiete**               | Auswahl **Interessengebiete** im eigenen Profil                                           | 3             |

Welches Feld in diesen Inhaltstypen was bedeutet, steht in der [Felder und Eingabemasken im Strapi-Admin-Panel](felder.md).

**So geht's:**

1. Öffne den **Content Manager** und klicke links auf den Inhaltstyp.
2. Öffne den Eintrag oder klicke auf **Neuer Eintrag**.
3. Stell oben rechts die Sprache ein.
4. Ändere den Text und klicke auf **Speichern**.
5. Wiederhole das für die anderen Sprachen. Für Projektvorlagen und Tabs gibt es einen eigenen Weg: siehe
   [Eine Projektvorlage übersetzen](vorlage-uebersetzen.md).

Woran du merkst, dass es geklappt hat: Lade die Seite in der Web-App neu und stell sie auf die
Sprache, die du geändert hast. Dein Text erscheint.

### Inhalte von Nutzer:innen

> Projekte, Partner und Konten legen Nutzer:innen in der Web-App an. Ändere sie im
> Strapi-Admin-Panel nur in Ausnahmefällen, z. B. um einen unpassenden Beitrag zu entfernen.

| Inhaltstyp   | Was darin steht                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Projekte** | Die Projekte mit Titel, Partnern und Teilnehmenden.                                                                                        |
| **Tabs**     | Auch die Tabs jedes Projekts — mit allen Beiträgen, Post-its, Antworten und Terminen. Ihr `identifier` beginnt mit dem Titel des Projekts. |
| **Partner**  | Die Partner und ihre [Tandempartner](../glossar.md#tandempartner).                                                                         |
| **User**     | Alle Konten der Web-App, auch die [Gruppenkonten](../glossar.md#gruppenkonto). Nur die Rolle **Super Admin** sieht diesen Inhaltstyp.      |

> [!CAUTION]
> Was du hier löschst, ist weg. Es gibt keinen Papierkorb.

### Die Medienbibliothek

> In der Medienbibliothek liegen alle Dateien, die jemand hochgeladen hat. Die Ordner sind wichtig:
> Die SMASCH-Plattform erkennt am Namen eines Ordners, wem die Dateien darin gehören.

| Ordner                      | Was darin liegt                                                                |
| --------------------------- | ------------------------------------------------------------------------------ |
| `profilePictures/<Nummer>`  | das Profilbild eines Kontos; der Unterordner heißt wie die Nummer des Kontos   |
| `schoolPictures/<ID>`       | die Bilder eines Partners                                                      |
| `protopracticesImages/<ID>` | die Bilder eines Projekts                                                      |
| `API Uploads`               | eine Zwischenablage. Neue Dateien landen kurz hier und werden dann verschoben. |

![Medienbibliothek mit den Ordnern protopracticesImages, schoolPictures und profilePictures und einer hochgeladenen PDF-Datei](../../images/04-vorlagen-und-inhalte/strapi-medienbibliothek.png)

> [!WARNING]
> Benenne keinen Ordner um und verschiebe keine Ordner. Sonst kann niemand mehr die
> Dateien darin löschen oder ersetzen.

Dateien, die du selbst für eine Projektvorlage hochlädst, kannst du ablegen, wo du willst.

Welche Dateitypen und Größen erlaubt sind und wer eine hochgeladene Datei wieder löschen darf, steht
in [Uploads und Bilder](../05-nutzer-rollen-berechtigungen/uploads-und-bilder.md).

### Einstellungen, die du kennen solltest

> Was du unter **Einstellungen** änderst, gilt für die ganze Plattform. Ein Fehler kann die Web-App
> für alle lahmlegen. Am besten hat nur die Rolle **Super Admin** Zugriff darauf.

- **API-Tokens:** Die Web-App holt mit einem [API-Token](../glossar.md#api-token) Inhalte, wenn
  niemand angemeldet ist, z. B. das Impressum. Lösche das Token nicht und erzeuge es nicht neu.
  Sonst funktionieren Anmelden, Registrieren und viele Seiten nicht mehr.
- **Nutzer- & Berechtigungen-Plugin → Rollen:** Hier steht, was Konten der Web-App dürfen. Schalte
  hier nichts aus. Die SMASCH-Plattform schaltet ausgeschaltete Rechte beim nächsten Start wieder ein,
  entfernt aber keine.
- **Nutzer- & Berechtigungen-Plugin → E-Mail-Templates:** die E-Mails zum Bestätigen der
  E-Mail-Adresse und zum Zurücksetzen des Passworts. Sie sind in HTML geschrieben. Lass die
  Platzhalter wie `<%= URL %>` stehen, sonst fehlt der Link in der E-Mail. Deine Änderungen bleiben
  erhalten, auch nach einem Neustart.
- **Internationalisierung:** die 3 Sprachen der SMASCH-Plattform, Standard ist Deutsch. Lösche keine Sprache.
  Strapi löscht sonst alle Inhalte in dieser Sprache.
- **Administrationsoberfläche → Benutzer** und **Rollen:** die Konten für das Strapi-Admin-Panel.
  Mehr dazu in
  [Konten im Strapi-Admin-Panel](../05-nutzer-rollen-berechtigungen/strapi-konten.md).

## Für Entwickler:innen

> Das Strapi-Admin-Panel ist Standard-Strapi mit 2 eigenen Admin-Routen. Die eine steckt hinter
> der Aktion zum Kopieren von Tabs in andere Sprachen. Die andere hat keinen Knopf in der
> Oberfläche. Was ein frisches CMS braucht — Sprachen, Ordner, E-Mail-Vorlagen, Rechte, erstes
> Konto —, richtet der Bootstrap bei jedem Start ein. Die meisten Schritte lassen Änderungen im
> Strapi-Admin-Panel stehen. Die Ausnahmen zeigt die Tabelle.

`POST /pp-template/newLocale` kopiert eine Projektvorlage mit allen Tabs und Untertabs in eine neue
Sprache. Sie verlangt eine Anmeldung im Strapi-Admin-Panel und das Recht `explorer.create` auf
`api::pp-template.pp-template` und `api::tab.tab`. Für die Redaktion gibt es dafür keinen Knopf;
sie nutzt die Schritte aus [Eine Projektvorlage übersetzen](vorlage-uebersetzen.md).

| Schritt beim Start | Was er tut                                                                                                                                   | Überschreibt Änderungen im Strapi-Admin-Panel?      |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| Sprachen           | legt `de`, `en`, `pl` an und macht `de` zum Standard                                                                                         | setzt den Standard immer wieder auf `de`            |
| Ordner             | legt `profilePictures`, `schoolPictures`, `protopracticesImages` an                                                                          | nein                                                |
| E-Mail-Vorlagen    | ersetzt die Vorlagen nur, solange sie noch Strapis Standardtext enthalten. Die Bestätigungs-E-Mail nur, wenn `FRONTEND_BASE_URL` gesetzt ist | nein                                                |
| Rechte             | schaltet die Rechte der Rollen der Web-App ein                                                                                               | schaltet nie etwas aus                              |
| Erstes Konto       | legt aus Umgebungsvariablen ein Konto mit **Super Admin** an, wenn alle 5 gesetzt und nicht leer sind und es die E-Mail noch nicht gibt      | nein                                                |
| Bilder-Ordner      | benennt Unterordner von `protopracticesImages` vom Titel auf die `documentId` des Projekts um                                                | ja: Ordner, die wie der Titel eines Projekts heißen |

Was die Rollen der Web-App dürfen und warum, steht in
[Berechtigungen](../09-entwicklung/berechtigungen.md).

### Wo liegt der Code?

| Was                                          | Datei                                                                                   | Symbol                                                     |
| -------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Sprachen der Oberfläche, eigene Aktionen     | `code/cms/src/admin/app.js`                                                             | `config`, `bootstrap`                                      |
| Sprachen der Inhalte                         | `code/cms/src/bootstrap/setupLocale.js`                                                 | `setupLocale`                                              |
| Ordner der Medienbibliothek                  | `code/cms/src/bootstrap/setupFolders.js`                                                | –                                                          |
| E-Mail-Vorlagen                              | `code/cms/src/bootstrap/setupEmailTemplates.js`, `email-templates/`                     | `STRAPI_DEFAULT_MARKER`                                    |
| Rechte der Rollen der Web-App                | `code/cms/src/bootstrap/setupPermissions.js`                                            | –                                                          |
| Erstes Konto                                 | `code/cms/src/bootstrap/setupAdminUser.js`                                              | `setupAdminUser`                                           |
| Projektvorlage in eine neue Sprache kopieren | `code/cms/src/index.js`, `code/cms/src/api/pp-template/services/createLocalizations.js` | Route `/pp-template/newLocale`, `copyPPTemplateForNewLang` |
| Bilder-Ordner umbenennen                     | `code/cms/src/migrations/renameProtopracticeFolders.js`                                 | `renameProtopracticeFolders`                               |

### Fallen

- **Inhaltstyp-Editor im Entwicklungsmodus** — Was passiert: Eine Änderung im Inhaltstyp-Editor
  schreibt sofort die `schema.json` und ändert die lokale Datenbank. Warum: Strapi synchronisiert
  die Schemas im `develop`-Modus. Was tun: Schema-Änderungen bewusst machen und im Pull Request
  zeigen. Es gibt keine Schema-Migrationen. Daten-Skripte liegen unter `code/cms/src/migrations/`.
- **Standardsprache umgestellt** — Was passiert: Nach dem Neustart ist wieder Deutsch der Standard.
  Warum: `setupLocale` ruft bei jedem Start `setDefaultLocale({ code: 'de' })` auf. Was tun: Die
  Standardsprache in `setupLocale.js` ändern — und bedenken, dass `createProtopractice` die Tabs
  aus der Projektvorlage in der Standardsprache liest.

## Siehe auch

- [Eine Projektvorlage erstellen](vorlage-erstellen.md) — die wichtigste Arbeit im
  Strapi-Admin-Panel.
- [Felder und Eingabemasken im Strapi-Admin-Panel](felder.md) — jedes Feld in Projektvorlagen, Tabs, FAQ, Impressum, Kontakt und
  Fach kurz erklärt.
- [Konten im Strapi-Admin-Panel](../05-nutzer-rollen-berechtigungen/strapi-konten.md) — Konten
  anlegen und Rollen vergeben.
- [Rechte und Policies](../09-entwicklung/sicherheit.md) — wie Rollen, Policies und das API-Token
  zusammenspielen.
