# Aktualisieren und sichern

> **Für:** Betreiber:innen
>
> **Zuletzt geprüft:** 2026-11-12

Nach der Installation fängt der Betrieb erst an. Du sicherst die Daten regelmäßig, spielst Updates
ein und stellst die Plattform nach einem Ausfall wieder her. Diese Seite zeigt, was dazugehört und
in welcher Reihenfolge du vorgehst.

## Für Betreiber:innen

### Was du sichern musst

> Eine vollständige Sicherung hat drei Teile. Fehlt einer davon, lässt sich die Plattform nicht
> wiederherstellen.

| Teil                 | Was drin ist                                         | Wie                                                      |
| -------------------- | ---------------------------------------------------- | -------------------------------------------------------- |
| Datenbank            | Konten, Partner, Projekte, Beiträge, Projektvorlagen | Ein Dump, z. B. mit `mysqldump` oder `pg_dump`           |
| Hochgeladene Dateien | Bilder und Dateien aus Projekten und Profilen        | Das Volume `smasch-uploads` kopieren                     |
| Umgebungsvariablen   | Secrets, Token, Zugangsdaten                         | Beide `.env`-Dateien, getrennt und geschützt aufbewahren |

Sichere Datenbank und Dateien zur selben Zeit. Sonst zeigen Beiträge auf Dateien, die in der
Sicherung fehlen. Wie lange ihr Sicherungen aufbewahrt, legt ihr nach den Datenschutzvorgaben eurer
Einrichtung fest.

### Eine Sicherung wiederherstellen

> Eine Sicherung ist erst etwas wert, wenn du sie einmal wiederhergestellt hast. Probier das aus,
> bevor du es brauchst.

**So geht's:**

1. Stoppe Web-App und CMS.
2. Spiel den Datenbank-Dump in eine leere Datenbank ein.
3. Kopiere die Dateien zurück in das Volume `smasch-uploads`.
4. Starte das CMS mit den gesicherten Umgebungsvariablen, danach die Web-App.

Es hat geklappt, wenn du dich anmelden kannst und ein Projekt mit seinen Bildern erscheint.

### Updates einspielen

> Neue Versionen erscheinen im Repository. Beim Start bringt das CMS die Datenbank selbst auf den
> neuen Stand. Deshalb sicherst du vorher.

**So geht's:**

1. Lies, was sich in der neuen Version ändert.
2. Mach eine vollständige Sicherung.
3. Hol den neuen Stand aus dem Repository.
4. Bau beide Images neu, wie unter [Installieren und einrichten](installieren.md) beschrieben.
5. Starte zuerst das CMS, dann die Web-App.
6. Prüf die Anmeldung, ein Projekt und ein Bild.

Klappt etwas nicht, starte die alten Images wieder und spiel die Sicherung aus Schritt 2 ein.

### Sicherheitsupdates

> Web-App und CMS bauen auf vielen fremden Paketen auf, z. B. Node.js, Next.js und Strapi. Für sie
> erscheinen regelmäßig Sicherheitsupdates.

Plane fest ein, wer diese Updates verfolgt und einspielt. Läuft die Plattform lange ohne Updates,
wird jedes spätere Update aufwendiger.

## Siehe auch

- [Installieren und einrichten](installieren.md) – Images bauen und starten.
- [Ein Projekt abschließen und löschen](../02-erstes-projekt/projekt-abschliessen.md) – was mit den
  Daten fertiger Projekte passiert.

## TODO

**Vor dem Release:**

- [ ] Changelog oder Releases einführen und in „Updates einspielen", Schritt 1, verlinken. (→ Birte/Milan)
- [ ] Wiederherstellung einmal vollständig durchspielen. (→ Birte/Milan)
- [ ] Klären, wer das Repository nach Projektende betreut und Sicherheitsupdates veröffentlicht,
      und das hier und in `CONTRIBUTING.md` nennen. (→ HSU)
