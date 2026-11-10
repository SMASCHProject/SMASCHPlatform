# Inhalte anlegen und übersetzen

> **Für:** Admins & Redaktion
>
> **Zuletzt geprüft:** 2026-10-30

Hier stehen bekannte Stolpersteine, wenn du eine SMASCH-Plattform-Instanz mit Inhalten füllst: das erste
Konto, Partner, Projekte, Übersetzungen, etc.
Sie sind nach dem Symptom geordnet, mit Ursache und Lösung.

Findest du dein Problem nicht, hilf uns und anderen und liste es gern auf. Beschreibe den Hergang
möglichst präzise und dokumentiere die Lösung, wenn du sie gefunden hast.

## Wo kann man User anlegen/registrieren?

_Für: Admins & Redaktion_

> Nach der Installation gibt es noch kein Konto zum einloggen
> und die Anmeldeseite zeigt keinen Weg zur Registrierung.

Die Registrierung ist nicht in der Oberfläche verlinkt. Du erreichst sie, indem du `/signup` an die
Adresse deiner Instanz anhängst (zum Beispiel `https://deine-smasch-adresse/signup`). Dort legst du
ein Einzelmitglieds-Konto an und wählst einen Partner aus. Der Partner muss also schon existieren (siehe unten).

Das Konto für das **Strapi-Admin-Panel** ist davon getrennt und entsteht nicht über `/signup`. Die
Betreiber:innen können es beim Start anlegen lassen. Sonst zeigt das Panel beim ersten Aufruf von
`/admin` ein Formular. Mehr dazu in
[Konten im Strapi-Admin-Panel](../05-nutzer-rollen-berechtigungen/strapi-konten.md#das-erste-konto-anlegen).

## Wie lege ich einen Partner an?

_Für: Admins & Redaktion_

> Du findest keine Schaltfläche, um einen neuen Partner zu erstellen.

Partner werden nicht in der Plattform erstellt, sondern im **Strapi-Admin-Panel** gepflegt.
Die Web-App zeigt und verwaltet nur Partner, die es schon gibt. Lege den Partner also im Strapi-Admin-Panel an,
danach steht er in der Web-App und bei der Registrierung zur Auswahl.

## Einem Projekt oder einem Tab fehlt eine Sprachversion

_Für: Admins & Redaktion_

> Ein Tab ist auf Deutsch da, aber die englische oder polnische Fassung fehlt oder weicht ab.

Viele Inhalte, zum Beispiel Tabs, Projektvorlagen oder die FAQ, werden **pro Sprache** gepflegt. Ein
Projekt hat keine Sprachversionen, nur seine Tabs. Sprachversionen entstehen nicht von selbst,
wenn du einen Tab auf Deutsch anlegst. Wie du die Sprachen einer Projektvorlage anlegst, steht in
[Eine Projektvorlage übersetzen](../04-vorlagen-und-inhalte/vorlage-uebersetzen.md).

## Siehe auch

- [Fehlerbehebung für Entwickler:innen](entwicklung.md) — technische Fehlerbilder beim Entwickeln
  (z. B. `400 Invalid key`, `403 Forbidden`).
- [CMS lokal einrichten](../10-entwicklung/cms-einrichten.md) — das Strapi-Admin-Panel, der
  Admin-Account und die Demo-Daten.

## TODO

- [ ] „Partner anlegen": die genaue Stelle und Beschriftung im Strapi-Admin-Panel ergänzen
      (Inhaltstyp, Menüpfad). (→ Birte/Milan)
- [ ] „Fehlende Sprachversion": beschreiben, wie fehlende Sprachversionen im CMS entstehen und
      abgeglichen werden (Tab-Kopie, Locale-Abgleich). (→ Birte/Milan)
- [ ] Weitere Inhalts-Stolpersteine on the fly ergänzen, sobald sie auftreten (Partner,
      Projekte, Übersetzen). (→ Birte/Milan)
