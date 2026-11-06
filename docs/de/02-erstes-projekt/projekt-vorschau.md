# Vorschau auf Projekte

> **Für:** Einzelmitglieder · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-11-05

Bevor du ein Projekt startest, kannst du dir jede Projektvorlage ansehen, die es gibt. Die Vorschau
zeigt die Tabs und Texte jeder [Projektvorlage](../glossar.md#projektvorlage). Du siehst sie so, wie ein neues
Projekt anfängt. Das hilft dir bei der Wahl: Welche Projektvorlage passt zu deinem Vorhaben?

## Für Nutzer:innen

### Eine Projektvorlage ansehen

_Für: Einzelmitglieder_

> Die Vorschau zeigt jede Projektvorlage so, wie sie anfängt. Du kannst darin lesen, aber nicht
> schreiben. So findest du die passende Projektvorlage, die zu deiner Klasse passt.

**So geht's:**

1. Klicke im Menü links auf **Projektvorschau**.
2. Klicke unter **Beispiel Projekte** auf den Namen einer Projektvorlage.
3. Klicke dich oben auf der Seite durch die Tabs.
4. Klicke oben links auf den Pfeil. Dann kommst du zurück zur Liste.

<!-- Screenshot: die Übersicht der Vorschau mit mehreren Karten für die Projektvorlagen, vorschau-uebersicht.png -->

In der Vorschau sind die Boards versteckt, auf denen Teilnehmer:innen Beiträge, Post-its oder Antworten
schreiben. Außerdem siehst du die Tabs, die nur für Einzelmitglieder gedacht sind — siehe
[Zwischen Tabs wechseln](im-projekt-arbeiten.md#zwischen-tabs-wechseln).

### Aus der Vorschau ein Projekt starten

_Für: Einzelmitglieder_

Du hast eine passende Projektvorlage gefunden? Klicke auf der Seite **Projektvorschau** oben rechts auf **Anlegen**.
Dann geht dasselbe Fenster auf wie auf **Meine Projekte** — siehe [Ein Projekt starten](projekt-starten.md#das-fenster-zum-anlegen-öffnen).

## Für Entwickler:innen

> Die Übersicht lädt alle veröffentlichten Projektvorlagen in der aktuellen Locale. Für jede Projektvorlage
> rendert sie eine `PPPreviewCard`. Die Detailseite lädt eine Projektvorlage über ihren `identifier`, holt
> ihre Tabs und rendert sie mit `ProtopracticeTab` im schreibgeschützten `ProtopracticePOV.Preview`.
> Das CMS erlaubt jedem angemeldeten Konto, alle Projektvorlagen und ihre Tabs zu lesen.

### Wo liegt der Code?

| Was                   | Datei                                                                     | Symbol                                                      |
| --------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Übersichtsseite       | `code/web/src/app/[locale]/(smasch)/previews/page.tsx`                    | –                                                           |
| Detailseite           | `code/web/src/app/[locale]/(smasch)/previews/[type]/page.tsx`             | –                                                           |
| Übersichts-Screen     | `code/web/src/screens/pp-preview-overview/PPPreviewOverviewScreen.tsx`    | `PPPreviewOverviewScreen`                                   |
| Detail-Screen         | `code/web/src/screens/protopractice-details/PPPreviewDetailScreen.tsx`    | `PPPreviewDetailScreen`                                     |
| Projektvorlagen laden | `code/web/src/api/protopractice-templates/fetchProtopracticeTemplates.ts` | `fetchProtopracticeTemplates`, `fetchProtopracticeTemplate` |
| Lesbare Tabs (CMS)    | `code/cms/src/api/tab/services/readScope.js`                              | `findReadableTabIds`                                        |

### Fallen

- **Interaktive Boards fehlen in der Vorschau** — Was passiert: Beitrags-Boards, Post-it-Boards und
  Reflexionsfragen erscheinen gar nicht. Warum: `ProtopracticeTab` rendert sie nur, wenn es einen
  `user` bekommt, und `PPPreviewDetailScreen` übergibt keinen. Das ist vorerst so gewollt. Was tun:
  Wenn die Vorschau Boards zeigen soll, reiche den `user` von `PPPreviewDetailScreen` an
  `ProtopracticeTab` weiter. Der POV `Preview` sperrt das Schreiben.
- **Eine Projektvorlage fehlt in einer Locale** — Was passiert: Sie fehlt in der Übersicht, und ihre URL
  antwortet mit 404. Gibt es die Projektvorlage, aber einige ihrer Tabs nicht, wirft die Detailseite einen
  Fehler und zeigt die Fehlerseite. Warum: Beide Abfragen filtern nach `locale`, und die Detailseite
  vergleicht `ppTabs.length` mit `template.tabs.length`. Was tun: Kopiere zuerst die Tabs und lege
  dann die Sprache der Projektvorlage an, wie in [Eine Projektvorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md) beschrieben.

## TODO

**Vor dem Release:**

- [ ] „Eine Projektvorlage ansehen": den Screenshot `vorschau-uebersicht.png` machen (Platzhalter
      im Text).(→ Aliena)
