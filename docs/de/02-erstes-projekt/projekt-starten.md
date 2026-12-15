# Ein Projekt starten

> **Für:** Einzelmitglieder · Admins & Redaktion · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-12-15
>
> **Aufwand (geschätzt):** etwa 15 Minuten · **Vorkenntnisse:** keine

In einem [Projekt](../glossar.md#projekt) arbeiten zwei Partner in der SMASCH-Plattform gemeinsam. Ein Einzelmitglied startet es in wenigen Schritten. Es wählt aus den vorher definierten [Projektvorlagen](../glossar.md#projektvorlage), was für ein Projekt es wird. Es sucht die Einzelmitglieder beider Partner aus. Und es legt Zugänge für die Teilnehmer:innen an. Danach können alle loslegen.
Diese Seite zeigt dir, wie du ein Projekt startest und was vorher bereit sein muss.

## Für Nutzer:innen

### Ein Konto anlegen

_Für: Einzelmitglieder_

> Wer ein Projekt startet oder dazu eingeladen wird, braucht ein Konto als Einzelmitglied. Das
> Konto legst du selbst an und ordnest dich dabei deinem Partner zu. Die Registrierung ist in der
> Oberfläche nicht verlinkt: Du erreichst sie, indem du `/signup` an die Adresse eurer Plattform
> anhängst.

**So geht's:**

1. Öffne die Registrierung, zum Beispiel `https://deine-smasch-adresse/signup`. Beim
   [Ausprobieren](../01-schnellstart/README.md) auf deinem Rechner ist das <http://localhost:3001/signup>.
2. Fülle unter **Persönliche Informationen** die Felder **Pronomen**, **Vorname**, **Nachname**,
   **E-Mail Adresse** und **Passwort** aus. Das Passwort braucht mindestens 9 Zeichen, Groß- und
   Kleinbuchstaben, eine Zahl und ein Sonderzeichen.
3. Wähle unter **Partnerinformationen** bei **Name des Partners** deinen Partner. Fehlt er in der
   Liste, muss ihn zuerst die Redaktion im Strapi-Admin-Panel anlegen.
4. Klicke auf **Jetzt registrieren**.
5. Klicke auf **Zur Anmeldung**, wähle die Kachel **Einzelaccount** und melde dich mit deiner
   E-Mail-Adresse und deinem Passwort an.

Es hat geklappt, wenn die Anmeldung gelingt.

### Bevor du anfängst

_Für: Einzelmitglieder_

> Du brauchst drei Dinge: dein eigenes Konto, einen Tandempartner und Konten für die Einzelmitglieder, die du einladen willst.

Prüf zuerst diese Punkte:

1. **Du hast ein Konto als Einzelmitglied bei deinem Partner.** Wie du es anlegst, steht unter
   [Ein Konto anlegen](#ein-konto-anlegen).
2. **Dein Partner hat einen [Tandempartner](../glossar.md#tandempartner).** Das ist der Partner,
   mit dem du arbeitest. Fehlt dein Partner später in der Liste? Dann wende dich an die
   Admins, die die SMASCH-Plattform für euch betreuen. Sie können [die Partner verbinden](#tandempartner-verbinden).
3. **Die Einzelmitglieder, die du einladen willst, haben ein Konto bei ihrem Partner.** Du kannst nur
   Personen auswählen, die schon zu einem der Partner gehören.

### Das Fenster zum Anlegen öffnen

_Für: Einzelmitglieder_

> Du startest ein Projekt auf der Seite **Meine Projekte**. Dort geht ein Fenster auf.
> Es führt dich durch drei Schritte.

**So geht's:**

1. Klicke im Menü links auf **Meine Projekte**.
2. Klicke oben rechts auf **Anlegen**.
3. Ein Fenster geht auf. Oben siehst du die 3 Schritte: **Allgemein**, **Mitglieder** und
   **Gruppenaccount**.

![Fenster „Anlegen" mit den 3 Schritten Allgemein, Mitglieder und Gruppenaccount. Schritt 1 ist offen, Projekttyp und Projekttitel sind noch leer, Weiter ist ausgegraut](../../images/02-erstes-projekt/projekt-anlegen-schritte.png)

Felder mit einem `*` musst du ausfüllen. Erst dann kannst du auf **Weiter** klicken. Mit **Zurück**
kommst du zum Schritt davor. Die SMASCH-Plattform behält, was du eingegeben hast.

### Schritt 1: Projektvorlage und Titel wählen

_Für: Einzelmitglieder_

> Die Projektvorlage legt fest, was in deinem Projekt steckt. Der Titel ist der Name, den alle sehen.

**So geht's:**

1. Wähle unter **Projekttyp** aus, was für ein Projekt du machen willst.
2. Gib unter **Projekttitel** einen Namen ein, z. B. „Unser Gartenprojekt".
3. Klicke auf **Weiter**.

![Schritt 1 ausgefüllt: Projekttyp „Das Gartenprojekt", Projekttitel „Mein Gartenprojekt", Weiter ist aktiv](../../images/02-erstes-projekt/projekt-anlegen-allgemein.png)

<details>
<summary>Technische Details: Woher die Projektvorlagen kommen</summary>

Eine [Projektvorlage](../glossar.md#projektvorlage) ist das Muster für ein Projekt. Die SMASCH-Plattform kopiert alle [Tabs](../glossar.md#tab)
und [Bausteine](../glossar.md#baustein) der Projektvorlage in dein neues Projekt. Ändert jemand die
Projektvorlage später, bleibt dein Projekt, wie es ist.

</details>

### Schritt 2: Einzelmitglieder wählen

_Für: Einzelmitglieder_

> Hier wählst du, welche Einzelmitglieder von beiden Partnern mitmachen. Das erste Einzelmitglied des
> Tandempartners, das du auswählst, wird zusammen mit dir
> [Projekt-Inhaber:in](../glossar.md#projekt-inhaberin).

Unter **Dein Partner** steht der Name deines Partners. Du kannst ihn nicht ändern.

**So geht's:**

1. Wähle unter **Füge Mitglieder von Partner 1 hinzu** mindestens ein Einzelmitglied deines Partners.
2. Wähle unter **Tandempartner** den Partner.
3. Wähle unter **Füge Mitglieder von Partner 2 hinzu** mindestens ein Einzelmitglied des
   Tandempartners. **Die erste Person in der Liste erhält Administratorenrechte.** Das ist das
   Einzelmitglied des Tandempartners, das du zuerst auswählst.
4. Klicke auf **Weiter**.

**Im Beispiel:** Mira wählt Tobias von der Gartenwerkstatt Wurzelwerk, dann den Hofgarten Sonnenblume
als Tandempartner und dort zuerst Hanne, danach Jonas. So werden Mira und Hanne die beiden
Projekt-Inhaberinnen.

![Schritt 2 Mitglieder: Partner 1 „Gartenwerkstatt Wurzelwerk e. V." mit Mira Holler, Tandempartner „Hofgarten Sonnenblume" mit Hanne Brinkmann, darunter der Hinweis zu Administratorenrechten](../../images/02-erstes-projekt/projekt-anlegen-mitglieder.png)

Du nimmst immer teil und bist immer Projekt-Inhaber:in. Das gilt auch, wenn du dich nicht
selbst auswählst. Wählst du einen anderen Tandempartner, leert die SMASCH-Plattform die Liste mit den Einzelmitgliedern von
Partner 2.

<details>
<summary>Technische Details: Wer Projekt-Inhaber:in wird</summary>

Die SMASCH-Plattform macht genau zwei Personen zu Projekt-Inhaber:innen: dich und das erste Einzelmitglied, das du
vom Tandempartner gewählt hast. Projekt-Inhaber:innen können das Projekt ändern,
abschließen und löschen.

Jedes Gruppenkonto speichert außerdem eine E-Mail-Adresse. Konten aus dem Anlege-Assistenten bekommen
die E-Mail-Adresse der Projekt-Inhaber:in des jeweiligen Partners: bei Partner 1 die von dir, bei
Partner 2 die der anderen Person. Konten, die später über **Gruppenaccount hinzufügen** dazukommen,
bekommen die E-Mail-Adresse der Person, die sie hinzufügt.

</details>

### Schritt 3: Gruppenkonten einrichten

_Für: Einzelmitglieder_

> Ein [Gruppenkonto](../glossar.md#gruppenkonto) ist ein Zugang, den sich eine ganze Gruppe von
> Teilnehmer:innen teilt. Jeder Partner braucht mindestens 1.

**So geht's:**

1. Fülle unter **Gruppenaccount - Partner 1** die Felder **Gruppenname** und **Passwort** aus. Sie
   gelten für die Teilnehmer:innen deines Partners.
2. Mach unter **Gruppenaccount - Partner 2** dasselbe für die Teilnehmer:innen des Tandempartners.
3. Du brauchst mehr Gruppen? Klicke unter dem Partner auf **Gruppenaccount hinzufügen**.
4. Klicke auf **Speichern**.

![Schritt 3 Gruppenaccount: für Partner 1 die Gruppe „Beetenbande 1", für Partner 2 „Beetenbande 2", je mit Passwort und dem Link Gruppenaccount hinzufügen](../../images/02-erstes-projekt/projekt-anlegen-gruppenkonten.png)

Jeder Name darf in der SMASCH-Plattform nur einmal vorkommen. Gibt es den Namen schon, wird das Feld rot und zeigt
**Gruppenname ist schon vergeben.** Wähle dann einen anderen Namen.

Die SMASCH-Plattform legt das Projekt an und öffnet es. Eine Meldung zeigt **Projekt erfolgreich
erstellt.**

![Das neue Projekt „Mein Gartenprojekt" im Tab Start. Rechts die Karte Partner 1 mit Mitglied Mira Holler als Administrator und dem Gruppenaccount Beetenbande 1](../../images/02-erstes-projekt/projekt-neu.png)

### Die Gruppenkonten weitergeben

_Für: Einzelmitglieder_

> Die Teilnehmer:innen brauchen den Gruppennamen und das Passwort, um sich anzumelden. Die SMASCH-Plattform
> verschickt diese Daten nicht. Du gibst sie selbst weiter.

**So geht's:**

1. Gib den Gruppennamen und das Passwort an die Teilnehmer:innen deines Partners weiter.
2. Schick die Zugangsdaten für Partner 2 an die Einzelmitglieder des Tandempartners.

Auf der Anmeldeseite wählen die Teilnehmer:innen **Gruppenaccount**. Öffnen sie dann **Meine
Projekte**, bringt die SMASCH-Plattform sie direkt zu ihrem Projekt.

> [!TIP]
> **Geschafft!** 🎉 Euer Projekt ist angelegt, und die Gruppenkonten können loslegen.
> Wie es im Projekt weitergeht, steht unter [Im Projekt arbeiten](im-projekt-arbeiten.md).

### Eine Projektvorlage bereitstellen

_Für: Admins & Redaktion_

> Die Liste **Projekttyp** zeigt jede [Projektvorlage](../glossar.md#projektvorlage), die im
> [Strapi-Admin-Panel](../glossar.md#strapi-admin-panel) veröffentlicht ist. Die Projektvorlage muss es außerdem in
> der Sprache des Einzelmitglieds geben. Und sie braucht mindestens einen Tab. Sonst lässt sich das
> Projekt nicht starten.

Wie das geht, steht in [Eine Projektvorlage erstellen](../04-vorlagen-und-inhalte/vorlage-erstellen.md).

### Tandempartner verbinden

_Für: Admins & Redaktion_

> Einzelmitglieder können nur einen Tandempartner wählen, der im Strapi-Admin-Panel eingetragen ist. Er steht
> dort im Feld `tandemSchools` ihres eigenen Partners. Die Verbindung gilt nur in eine Richtung. Trag
> sie deshalb bei beiden Partnern ein.

Die vollständigen Schritte folgen in Kapitel 05 „Nutzer, Rollen und Berechtigungen".

## Für Entwickler:innen

> Der Anlege-Assistent ist ein `ModalStepper` mit drei Schritten auf der Übersichtsseite. Beim
> Absenden mappt eine Server Action das Formular auf einen flachen Body und schickt ihn an
> `POST /api/protopractics`. Im CMS prüft die Policy `can-create` den Body. Danach legt der Service
> `createProtopractice` die Gruppenkonten an, kopiert die Tabs der Projektvorlage und legt zuletzt das
> Projekt an.

```mermaid
flowchart LR
    A[CreateProtopracticeModal] --> B[mapCreateProtopracticeFormToBody]
    B --> C[Server Action createProtopractice]
    C --> D[POST /api/protopractics]
    D --> E[Policy can-create]
    E --> F[Controller create]
    F --> G[Service createProtopractice]
    G --> H[Gruppenkonten, Tab-Kopien, Projekt]
```

Das Diagramm zeigt, welchen Weg das Formular beim Absenden nimmt: vom Modal in der Web-App über
Mapper und Server Action bis zu Policy, Controller und Service im CMS.

Der Service prüft alles, was an den Eingaben im Request scheitern kann — Einzelmitglieder, Projektvorlage,
Gruppennamen —, bevor er zum ersten Mal schreibt. Ob die Projektvorlage Tabs hat, zeigt sich erst beim
Kopieren. Scheitert danach noch etwas, bleiben Datensätze
zurück, und die Antwort ist 500.

Zwei Verträge zwischen Web-App und CMS sieht man dem Code einer Seite allein nicht an:

| Feld           | Web-App sendet                                                                   | CMS verlässt sich darauf                                                                                                                    |
| -------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `base.owners`  | `[caller, members2[0]]`, in dieser Reihenfolge                                   | `can-create`: Die aufrufende Person ist darunter. `resolveRecoveryEmails`: Die erste Person aus `owners` je Partner bekommt die Reset-Mails |
| `base.schools` | `[user.school, tandemschool]`, der Tandempartner aus `user.school.tandemSchools` | `can-create`: nur der Partner der aufrufenden Person und dessen `tandemSchools`                                                             |

Gruppenkonten können kein Projekt anlegen. Die Übersichtsseite leitet sie zu ihrem
Projekt weiter, und `can-create` lehnt sie ebenfalls ab.

### Wo liegt der Code?

| Was                      | Datei                                                                                    | Symbol                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Assistent und Absenden   | `code/web/src/screens/protopractices-overview/create-modal/CreateProtopracticeModal.tsx` | `CreateProtopracticeModal`                                   |
| Die 3 Schritte           | `code/web/src/screens/protopractices-overview/create-modal/steps/`                       | `PPStepGeneral`, `PPStepParticipants`, `PPStepGroupAccounts` |
| Formular → Body          | `code/web/src/types/Protopractice/mapping/mapCreateProtopracticeForm.ts`                 | `mapCreateProtopracticeFormToBody`                           |
| Body-Typ                 | `code/web/src/types/Protopractice/remote/protopractice.ts`                               | `RCreateProtopracticeBody`                                   |
| Server Action            | `code/web/src/api/protopractices/createProtopractice.ts`                                 | `createProtopractice`, `isUsernameTakenError`                |
| Policy zum Anlegen (CMS) | `code/cms/src/api/protopractic/policies/can-create.js`                                   | –                                                            |
| Service (CMS)            | `code/cms/src/api/protopractic/services/createProtopractice.js`                          | `createProtopractice`, `resolveRecoveryEmails`               |
| Felder von `base` (CMS)  | `code/cms/src/components/protopractic/protopractic-base.json`                            | –                                                            |

### Rezept: Neues Feld im Anlege-Assistenten

1. CMS: Ergänze das Attribut in `code/cms/src/components/protopractic/protopractic-base.json`.
2. CMS: Übergib das Feld in `createProtopractice.js` an `data.base` des letzten `create`-Aufrufs.
3. Web-App: Ergänze das Feld in `RCreateProtopracticeBody` und `RProtopracticeBase` in
   `code/web/src/types/Protopractice/remote/protopractice.ts`.
4. Web-App: Ergänze das Formularfeld im Formulartyp des Schritts in
   `code/web/src/screens/protopractices-overview/create-modal/types.ts`.
5. Web-App: Ergänze den Startwert in `initialForm` in `CreateProtopracticeModal.tsx`.
6. Web-App: Rendere das Eingabefeld in der passenden Schritt-Komponente unter `create-modal/steps/`.
7. Web-App: Mappe das Feld in `mapCreateProtopracticeFormToBody`.
8. Web-App: Trage das Feld-Label für alle Sprachen in `code/web/src/dictionaries/de.ts`, `en.ts` und `pl.ts` ein.
9. Prüfen: Erweitere `mapCreateProtopracticeForm.test.ts` und führe
   `npm test -- mapCreateProtopracticeForm` aus. Starte danach im Browser ein Projekt und öffne
   es im Strapi-Admin-Panel — das Feld hat den Wert, den du eingegeben hast.

### Fallen

- **`USERNAME_TAKEN` an 3 Stellen gleich halten** — Was passiert: Vergibt jemand einen Namen
  zwischen der Live-Prüfung und dem Absenden, zeigt der Assistent einen allgemeinen Fehler. Er
  springt nicht zu Schritt 3 zurück. Warum: `isUsernameTakenError` vergleicht `error.details` mit
  dem genauen Text `USERNAME_TAKEN`. Was tun: Den Text im CMS-Service, in `REQUEST_ERRORS` des
  Controllers und in `isUsernameTakenError` gemeinsam ändern.
- **Projektvorlage ohne Tabs** — Was passiert: 500, und im CMS-Log steht
  `createProtopractice: copying tabs from template … failed`. Warum: Eine leere Tab-Liste zählt als
  gescheiterte Kopie. Zu diesem Zeitpunkt gibt es die Gruppenkonten schon, ihre Namen sind also
  vergeben. Was tun: Nur Projektvorlagen mit mindestens 1 Tab veröffentlichen. Die übrig gebliebenen
  Gruppenkonten im Strapi-Admin-Panel löschen.

### KI-Prompts

```text
Lies zuerst docs/de/02-erstes-projekt/projekt-starten.md (Sektion
„Für Entwickler:innen"). Füge dem Schritt <schrittname> des Anlege-Assistenten das Feld
<feldname> vom Typ <typ> hinzu. Folge dem Rezept „Neues Feld im Anlege-Assistenten" und
ändere CMS und Web-App gemeinsam. Erweitere mapCreateProtopracticeForm.test.ts um das neue Feld.
```
