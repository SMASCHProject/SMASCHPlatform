# Hilfe zur Selbsthilfe

> **Für:** Alle Zielgruppen
>
> **Zuletzt geprüft:** 2026-11-19

Viele Schritte in dieser Doku laufen im Terminal. Wenn du das selten machst, wirken manche Vrgänge ungewohnt oder verwirrend. Diese Seite nimmt dir die häufigsten Sorgen und zeigt, wie du dir bei einem Problem selbst weiterhilfst.

## Kein Feedback heißt meist: Es hat geklappt

Viele Befehle melden bei Erfolg **gar nichts** zurück. Sie erledigen die Aufgabe und zeigen
wieder die Eingabezeile. Das ist normal und kein Fehler. Erst eine ausdrückliche **Fehlermeldung**
(oft mit `error` oder `failed`, manchmal rot) bedeutet, dass etwas nicht geklappt hat.

Wo ein Befehl bei Erfolg etwas Bestimmtes anzeigt, steht das in dieser Doku dabei, etwa „Es hat
geklappt, wenn das Terminal `✅ Das CMS läuft.` meldet".

## Im Zweifel: Befehl noch einmal ausführen

Geht ein Schritt schief oder bist du unsicher, ob er durchlief, kannst du denselben Befehl in der
Regel **gefahrlos wiederholen**. Die Setup-Befehle sind darauf ausgelegt: Sie nehmen den Faden wieder
auf und überspringen, was schon erledigt ist (`make example` legt zum Beispiel nur an, was noch fehlt).

> **Eine Ausnahme:** `make reset` löscht deine lokalen Daten **mit Absicht**. Nutze es nur zum
> Zurücksetzen, nicht, um einen hängenden Schritt zu „wiederholen".

## Wenn du nicht weiterkommst: Fehlermeldung kopieren

Bleibt es bei einem Fehler, hilft fast immer die genaue Meldung:

1. Markiere die **vollständige Fehlermeldung** mit der Maus und kopiere sie (macOS: `Cmd` + `C`;
   Windows/Git Bash: Rechtsklick → _Kopieren_). NICHT `Strg` + `C`, das steht im Terminal für einen Cancel-Befehl.
2. Sieh zuerst hier nach: [Probleme beim Ausprobieren](ausprobieren.md) listet bekannte Meldungen mit
   Lösung.
3. Findest du sie dort nicht, such die Meldung im Netz oder gib sie einem KI-Assistenten und frag,
   was sie bedeutet und wie du sie behebst. Kopiere die Meldung **wörtlich** — schon ein fehlendes
   Wort führt auf die falsche Fährte.

> [!TIP]
> Beschreibe dazu kurz, was du gerade gemacht hast: welcher Befehl, welches Betriebssystem.
> Das führt oft schneller zur Lösung als die Meldung allein.
