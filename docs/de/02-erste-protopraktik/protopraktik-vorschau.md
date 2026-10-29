# Vorschau auf Protopraktiken

> **Für:** Lehrkräfte · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-26

Bevor du eine Protopraktik startest, kannst du dir jede Vorlage ansehen, die es gibt. Die Vorschau
zeigt die Tabs und Texte jeder [Vorlage](../glossar.md#vorlage). Du siehst sie so, wie eine neue
Protopraktik anfängt. Das hilft dir bei der Wahl: Welche Vorlage passt zu deinem Vorhaben?

## Für Nutzer:innen

### Eine Protopraktik-Vorlage ansehen

_Für: Lehrkräfte_

> Die Vorschau zeigt jede Protopraktik-Vorlage so, wie sie anfängt. Du kannst darin lesen, aber nicht
> schreiben. So findest du die passende Vorlage, die zu deiner Klasse passt.

**So geht's:**

1. Klicke im Menü links auf **Protopraxis Vorschau**.
2. Klicke unter **Beispiel Protopraktiken** auf den Namen einer Vorlage.
3. Klicke dich oben auf der Seite durch die Tabs.
4. Klicke oben links auf den Pfeil. Dann kommst du zurück zur Liste.

<!-- Screenshot: die Übersicht der Vorschau mit mehreren Karten für die Vorlagen, vorschau-uebersicht.png -->

In der Vorschau sind die Boards versteckt, auf denen Schüler:innen Beiträge, Post-its oder Antworten
schreiben. Außerdem siehst du die Tabs, die nur für Lehrkräfte gedacht sind — siehe
[Zwischen Tabs wechseln](in-der-protopraktik-arbeiten.md#zwischen-tabs-wechseln).

### Aus der Vorschau eine Protopraktik starten

_Für: Lehrkräfte_

Du hast eine passende Vorlage gefunden? Klicke auf der Seite **Protopraxis Vorschau** oben rechts auf
**Anlegen**. Dann geht dasselbe Fenster auf wie auf **Meine Protopraktiken** — siehe
[Eine Protopraktik starten](protopraktik-starten.md#das-fenster-zum-anlegen-öffnen).

## Für Entwickler:innen

> Die Übersicht lädt alle veröffentlichten Vorlagen in der aktuellen Locale. Für jede Vorlage
> rendert sie eine `PPPreviewCard`. Die Detailseite lädt eine Vorlage über ihren `identifier`, holt
> ihre Tabs und rendert sie mit `ProtopracticeTab` im schreibgeschützten `ProtopracticePOV.Preview`.
> Das CMS erlaubt jedem angemeldeten Konto, alle Vorlagen und ihre Tabs zu lesen.

### Wo liegt der Code?

| Was                | Datei                                                                     | Symbol                                                      |
| ------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Übersichtsseite    | `code/web/src/app/[locale]/(smasch)/previews/page.tsx`                    | –                                                           |
| Detailseite        | `code/web/src/app/[locale]/(smasch)/previews/[type]/page.tsx`             | –                                                           |
| Übersichts-Screen  | `code/web/src/screens/pp-preview-overview/PPPreviewOverviewScreen.tsx`    | `PPPreviewOverviewScreen`                                   |
| Detail-Screen      | `code/web/src/screens/protopractice-details/PPPreviewDetailScreen.tsx`    | `PPPreviewDetailScreen`                                     |
| Vorlagen laden     | `code/web/src/api/protopractice-templates/fetchProtopracticeTemplates.ts` | `fetchProtopracticeTemplates`, `fetchProtopracticeTemplate` |
| Lesbare Tabs (CMS) | `code/cms/src/api/tab/services/readScope.js`                              | `findReadableTabIds`                                        |

### Fallen

- **Interaktive Boards fehlen in der Vorschau** — Was passiert: Beitrags-Boards, Post-it-Boards und
  Reflexionsfragen erscheinen gar nicht. Warum: `ProtopracticeTab` rendert sie nur, wenn es einen
  `user` bekommt, und `PPPreviewDetailScreen` übergibt keinen. Was tun: Das ist vorerst so gewollt.
  Soll die Vorschau sie zeigen, den `user` übergeben und sich für den Schreibschutz auf den POV
  `Preview` verlassen.
- **Eine Vorlage fehlt in einer Locale** — Was passiert: Sie fehlt in der Übersicht, und ihre URL
  antwortet mit 404. Gibt es die Vorlage, aber einige ihrer Tabs nicht, wirft die Detailseite einen
  Fehler und zeigt die Fehlerseite. Warum: Beide Abfragen filtern nach `locale`, und die Detailseite
  vergleicht `ppTabs.length` mit `template.tabs.length`. Was tun: Jede Locale mit der Aktion im
  Strapi-Admin-Panel anlegen, die die Struktur in die anderen Sprachen kopiert.

## TODO

**Vor dem Release:**

- [ ] „Eine Protopraktik-Vorlage ansehen": den Screenshot `vorschau-uebersicht.png` machen (Platzhalter
      im Text).

**Zu prüfen:**

- [ ] „Eine Protopraktik-Vorlage ansehen": Die Liste zeigt nur veröffentlichte Vorlagen. Gelesen in
      `fetchProtopracticeTemplates` (kein Parameter `status`, also liefert Strapi 5 die
      veröffentlichten Dokumente); nicht mit einer Vorlage im Entwurf ausprobiert.
