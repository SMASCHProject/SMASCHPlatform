# Konten im Strapi-Admin-Panel

> **Für:** Admins & Redaktion · Betreiber:innen · Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Wer Projektvorlagen baut oder Texte pflegt, arbeitet im
[Strapi-Admin-Panel](../glossar.md#strapi-admin-panel). Dafür braucht man ein eigenes Konto. Es ist
ein anderes Konto als das in der Web-App. Jedes Konto hat eine Rolle. Die Rolle legt fest, was die
Person im Strapi-Admin-Panel darf. Diese Seite zeigt dir, wie du Personen einlädst, Rollen vergibst
und Konten wieder löschst.

## Für Nutzer:innen

### Zwei Konten, zwei Anmeldungen

> Admins & Redaktion haben meist 2 Konten: eines für das Strapi-Admin-Panel und eines für die
> Web-App. Die beiden haben nichts miteinander zu tun, auch nicht das Passwort.

| Konto                       | Wo du dich anmeldest         | Wofür                                                  | Wer es anlegt                                     |
| --------------------------- | ---------------------------- | ------------------------------------------------------ | ------------------------------------------------- |
| Konto im Strapi-Admin-Panel | Adresse des CMS mit `/admin` | Projektvorlagen bauen, Texte pflegen, Konten verwalten | eine Person mit der Rolle **Super Admin**         |
| Admin-Konto der Web-App     | Web-App                      | alle Projekte und Partner ansehen                      | du selbst, dann eine Person im Strapi-Admin-Panel |

### Rollen im Strapi-Admin-Panel

> Strapi bringt 3 Rollen mit. Für die Redaktion reicht meist **Editor**. **Super Admin** bekommen
> nur wenige Personen.

| Rolle           | Was sie darf                                                               | Für wen                                       |
| --------------- | -------------------------------------------------------------------------- | --------------------------------------------- |
| **Super Admin** | alles, auch alle **Einstellungen**                                         | 1–2 Personen, die die Plattform verantworten  |
| **Editor**      | alle Inhalte anlegen, ändern, veröffentlichen und löschen — außer **User** | die Redaktion                                 |
| **Author**      | eigene Inhalte anlegen und ändern                                          | wird auf der Plattform bisher nicht gebraucht |

Du kannst die Rechte jeder Rolle sehr genau einstellen, z. B. pro Inhaltstyp. Bleib möglichst bei
den 3 Rollen. Feine Regeln sind schwer zu überblicken.

Wer Projektvorlagen baut, braucht Rechte zum Lesen, Anlegen und Ändern von **-> PP Template** und
**-> Tab** und zum Veröffentlichen von **-> PP Template**. Die Rolle **Editor** hat diese Rechte.
Ob sie für alle 3 Sprachen gelten, ist noch offen.

Die Konten der Web-App (**User**) sehen und ändern nur Personen mit der Rolle **Super Admin**.

**So änderst du eine Rolle:** Öffne **Einstellungen** → **Administrationsoberfläche** →
**Rollen** und klicke auf die Rolle.

### Eine Person einladen

> Du lädst eine Person ein. Strapi erzeugt dafür einen Link. Den schickst du der Person selbst.
> Mit dem Link legt sie ihr Passwort fest. Dafür brauchst du die Rolle **Super Admin**.

**So geht's:**

1. Öffne im Strapi-Admin-Panel **Einstellungen** → **Administrationsoberfläche** → **Benutzer**.
2. Klicke oben rechts auf **Benutzer einladen**.
3. Gib Vorname, Nachname und E-Mail-Adresse ein.
4. Wähle unter **Rolle des Benutzers** eine Rolle, meist **Editor**.
5. Klicke auf **Nutzer erstellen**.
6. Strapi zeigt einen Link. Kopiere ihn und schick ihn der Person, z. B. per E-Mail.

Woran du merkst, dass es geklappt hat: In der Liste steht die Person unter **Benutzerstatus** mit
**Inaktiv**. Hat sie ihr Passwort festgelegt, steht dort **Aktiv**.

### Ein Konto ändern oder löschen

> Name, E-Mail-Adresse und Rolle kannst du jederzeit ändern. Dafür brauchst du die Rolle
> **Super Admin**. Meist pflegt jede Person ihre Daten aber selbst über ihr **Profil**.

**So geht's:**

1. Öffne **Einstellungen** → **Administrationsoberfläche** → **Benutzer**.
2. **Ändern:** Klicke rechts neben der Person auf den Stift. Ändere die Daten und klicke auf
   **Speichern**.
3. **Löschen:** Klicke rechts neben der Person auf den Mülleimer und bestätige.

Löschst du ein Konto, bleiben die Inhalte erhalten, die die Person angelegt hat.

### Ein Admin-Konto für die Web-App bekommen

> Mit einem Admin-Konto siehst du in der Web-App alle Projekte und Partner. Auf Boards
> schreiben kannst du damit nicht. Den [Kontotyp](../glossar.md#kontotyp) „Admin" kann sich niemand
> selbst geben. Das macht eine Person mit der Rolle **Super Admin** im Strapi-Admin-Panel.

**So geht's:**

1. Registriere dich in der Web-App mit einem normalen Konto.
2. Öffne im Strapi-Admin-Panel den **Content Manager** und klicke unter **Sammlungen** auf
   **User**.
3. Öffne das Konto.
4. Wähle unter `accountType` den Wert `admin`.
5. Klicke auf **Speichern**.

Melde dich danach in der Web-App ab und wieder an.

## Für Betreiber:innen

### Das erste Konto anlegen

> Ein neues CMS hat noch kein Konto. Die SMASCH-Plattform legt beim Start ein Konto mit der Rolle
> **Super Admin** an, wenn du dafür 5 Umgebungsvariablen setzt.

Setzt du die Variablen nicht, zeigt das Strapi-Admin-Panel beim ersten Aufruf von `/admin` ein
Formular für das erste Konto. Wer es ausfüllt, bekommt die Rolle **Super Admin**. Setz die
Variablen also vor dem ersten Start, oder füll das Formular gleich nach dem Start selbst aus.

| Variable               | Inhalt                                        |
| ---------------------- | --------------------------------------------- |
| `ADMIN_USER_MAIL`      | die E-Mail-Adresse, mit der du dich anmeldest |
| `ADMIN_USER_PASSWORD`  | das Passwort                                  |
| `ADMIN_USER_USERNAME`  | ein Benutzername                              |
| `ADMIN_USER_FIRSTNAME` | dein Vorname                                  |
| `ADMIN_USER_LASTNAME`  | dein Nachname                                 |

**So geht's:**

1. Trag die 5 Variablen in die Umgebung des CMS ein.
2. Starte das CMS neu.
3. Melde dich mit E-Mail-Adresse und Passwort im Strapi-Admin-Panel an.
4. Ändere dort dein Passwort und lösch `ADMIN_USER_PASSWORD` aus der Umgebung.

Fehlt eine der 5 Variablen oder ist sie leer, legt die SMASCH-Plattform kein Konto an. Im Log steht dann
`At least one admin user environment variable is not set or empty. Skipping user creation.` Gibt es die
E-Mail-Adresse schon, ändert sie nichts — auch nicht das Passwort.

<details>
<summary>Technische Details</summary>

Fehlt die Rolle **Super Admin**, legt die SMASCH-Plattform sie vorher an. Sie sucht das Konto nur über die
E-Mail-Adresse. Ändert sich `ADMIN_USER_MAIL`, entsteht beim nächsten Start ein zweites Konto mit
der Rolle **Super Admin**. Das alte bleibt bestehen.

</details>

## Für Entwickler:innen

> Konten und Rollen im Strapi-Admin-Panel sind Standard-Strapi und liegen nicht im Code. Der Code
> legt nur das erste Konto an. Die Rollen der Web-App sind etwas anderes: Sie stehen im
> Nutzer- & Berechtigungen-Plugin und in [Berechtigungen](../10-entwicklung/berechtigungen.md).

Der Kontotyp `admin` der Web-App ist ein Wert im Feld `accountType` des Users. Die Web-App macht
daraus eine Sicht mit Leserecht auf alles. Schreiben auf Boards erlauben die Policies auch dann
nur Inhaber:innen und Teilnehmenden eines Projekts — siehe
[Rechte und Policies](../10-entwicklung/sicherheit.md).

### Wo liegt der Code?

| Was                          | Datei                                                                      | Symbol                   |
| ---------------------------- | -------------------------------------------------------------------------- | ------------------------ |
| Erstes Konto beim Start      | `code/cms/src/bootstrap/setupAdminUser.js`                                 | `setupAdminUser`         |
| Kontotyp der Web-App         | `code/cms/src/extensions/users-permissions/content-types/user/schema.json` | `accountType`            |
| Felder bei der Registrierung | `code/cms/config/plugins.js`                                               | `register.allowedFields` |

### Fallen

- **`accountType` bei der Registrierung** — Was passiert: Die Registrierung scheitert mit 400
  `Invalid parameters: accountType`. Warum: `accountType` fehlt mit Absicht in
  `register.allowedFields`, sonst könnte sich jede Person zum Admin machen. Strapi lehnt jedes Feld
  außerhalb der Liste ab. Ohne das Feld bekommt das Konto den Standardwert `teacher`. Was tun:
  `accountType` nicht mitschicken. Den Kontotyp `admin` nur im Strapi-Admin-Panel setzen.

## Siehe auch

- [Das Strapi-Admin-Panel](../04-vorlagen-und-inhalte/strapi-admin-panel.md) — Anmelden und
  Aufbau der Oberfläche.
- [Berechtigungen](../10-entwicklung/berechtigungen.md) — was die Rollen der Web-App und das
  API-Token dürfen.

## TODO

**Vor dem Release:**

- [ ] „Das erste Konto anlegen": auf die Seite zum Konfigurieren in Kapitel 07 verlinken, sobald es
      sie gibt.

**Zu prüfen:**

- [ ] „Rollen im Strapi-Admin-Panel": Gelten die Rechte der Rolle **Editor** auf einer frischen
      Datenbank für alle 3 Sprachen? Gelesen: Strapi legt **Editor** an, bevor `setupLocale` die
      Sprachen `de` und `pl` anlegt, und gleicht nur **Super Admin** mit neuen Sprachen ab. Nicht in
      einer laufenden Instanz nachgesehen. Fehlen Sprachen, den Hinweis „Ob sie für alle 3 Sprachen
      gelten …" zu einer Schritt-Anleitung ausbauen. (→ Milan)
- [ ] „Inhaltstyp User“: Sehen nur Personen mit der Rolle **Super Admin** den Inhaltstyp **User**? Im
      Repo gibt es dafür keine Einstellung (`user/schema.json` hat kein `pluginOptions`;
      `setupPermissions.js` ändert keine Admin-Rollen). Betrifft die Editor-Zeile der Rollen-Tabelle und
      den Satz über die Konten der Web-App. Nicht im Panel nachgesehen. (→ Milan)
