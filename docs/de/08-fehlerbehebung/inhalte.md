# Inhalte anlegen und übersetzen

> **Für:** Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Hier stehen bekannte Stolpersteine, wenn du eine SMASCH-Plattform-Instanz mit Inhalten füllst: das erste
Konto, Schulen, Protopraktiken, Übersetzungen, etc.
Sie sind nach dem Symptom geordnet, mit Ursache und Lösung.

Findest du dein Problem nicht, hilf uns und anderen und liste es gern auf. Beschreibe den Hergang
möglichst präzise und dokumentiere die Lösung, wenn du sie gefunden hast.

## Wo kann man User anlegen/registrieren?

_Für: Admins & Redaktion_

> Nach der Installation gibt es noch kein Konto zum einloggen
> und die Anmeldeseite zeigt keinen Weg zur Registrierung.

Die Registrierung ist nicht in der Oberfläche verlinkt. Du erreichst sie, indem du `/signup` an die
Adresse deiner Instanz anhängst (zum Beispiel `https://deine-smasch-adresse/signup`). Dort legst du
ein Lehrkräfte-Konto an und wählst eine Schule aus. Die Schule muss also schon existieren (siehe unten).

Das Konto für das **Strapi-Admin-Panel** ist davon getrennt und entsteht beim ersten Start des CMS,
nicht über `/signup` — siehe [CMS lokal einrichten](../10-entwicklung/cms-einrichten.md).

## Wie lege ich eine Schule an?

_Für: Admins & Redaktion_

> Du findest keine Schaltfläche, um eine neue Schule zu erstellen.

Schulen werden nicht in der Plattform erstellt, sondern im **Strapi-Admin-Panel** gepflegt.
Die Web-App zeigt und verwaltet nur Schulen, die es schon gibt. Lege die Schule also im Strapi-Admin-Panel an,
danach steht sie in der Web-App und bei der Registrierung zur Auswahl.

## Einer Protopraktik oder einem Tab fehlt eine Sprachversion

_Für: Admins & Redaktion_

> Ein Inhalt ist auf Deutsch da, aber die englische oder polnische Fassung fehlt oder weicht ab.

Die Inhalte der Plattform werden **pro Sprache** gepflegt. Sprachversionen entstehen nicht von selbst, wenn du einen
Inhalt auf Deutsch anlegst. Wie alle Sprachversionen im CMS erzeugt und abgeglichen werden, ist
hier noch nicht beschrieben (siehe [TODO](#todo)).

## Siehe auch

- [Fehlerbehebung für Entwickler:innen](entwicklung.md) — technische Fehlerbilder beim Entwickeln
  (z. B. `400 Invalid key`, `403 Forbidden`).
- [CMS lokal einrichten](../10-entwicklung/cms-einrichten.md) — das Strapi-Admin-Panel, der
  Admin-Account und die Demo-Daten.

## TODO

- [ ] „Schule anlegen": die genaue Stelle und Beschriftung im Strapi-Admin-Panel ergänzen
      (Inhaltstyp, Menüpfad). (→ Birte/Milan)
- [ ] „Fehlende Sprachversion": beschreiben, wie fehlende Sprachversionen im CMS entstehen und
      abgeglichen werden (Tab-Kopie, Locale-Abgleich). (→ Birte/Milan)
- [ ] Weitere Inhalts-Stolpersteine on the fly ergänzen, sobald sie auftreten (Schulen,
      Protopraktiken, Übersetzen). (→ Birte/Milan)
