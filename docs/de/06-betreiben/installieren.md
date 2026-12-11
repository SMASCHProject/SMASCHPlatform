# Installieren und einrichten

> **Für:** Betreiber:innen
>
> **Zuletzt geprüft:** 2026-11-13
>
> **Aufwand (geschätzt):** etwa einen halben Tag · **Vorkenntnisse:** Erfahrung mit Servern und Containern

Diese Seite führt dich vom leeren Server bis zu einer Plattform, auf der sich User
registrieren können. Halte die Reihenfolge ein: Die Web-App braucht ein Token aus dem CMS. Das CMS
muss also laufen, bevor du die Web-App einrichtest. Was du vorher bereitstellen musst, steht unter
[Voraussetzungen für den Betrieb](voraussetzungen.md).

> [!NOTE]
> Diese Seite ist für den Betrieb auf einem öffentlichen Server. Willst du die
> SMASCH-Plattform nur auf deinem Rechner ansehen, nimm [01 Ausprobieren](../01-schnellstart/README.md):
> mit Testdaten, ohne E-Mail-Versand und ohne Produktions-Einstellungen.

## Mit KI-Unterstützung aufsetzen

> [!TIP]
> Du musst die Schritte nicht allein durchgehen. Gib einem KI-Assistenten im
> Projektordner diesen Prompt. Er liest die passenden Seiten und führt dich durch das Aufsetzen.

```text
Lies zuerst docs/de/06-betreiben/voraussetzungen.md und docs/de/06-betreiben/installieren.md.
Ziel: die SMASCH-Plattform auf <meine Umgebung> aufsetzen, bis sich jemand registrieren kann.
Führe mich Schritt für Schritt durch installieren.md und halte die Reihenfolge ein: erst das CMS,
dann die Web-App. Erstelle mit mir code/cms/.env und code/web/.env aus den .env.example-Vorlagen
und erkläre jede Variable, die ich eintrage (Datenbank, SMTP, Adressen, DeepL). Die Secrets und das
API-Token erzeuge und füge ich selbst ein (z. B. mit openssl rand -base64 32) — denk dir keine aus.
```

## Für Betreiber:innen

### Schritt 1: Das CMS konfigurieren

> Das CMS liest seine Einstellungen aus Umgebungsvariablen.
> Die Vorlage dafür steht in `code/cms/.env.example`.

**So geht's:**

1. Kopiere `code/cms/.env.example` nach `code/cms/.env`.
2. Setze `NODE_ENV=production`.
3. Erzeuge für jedes Secret einen eigenen Zufallswert, z. B. mit `openssl rand -base64 32`:
   `APP_KEYS` (mehrere Werte, mit Komma getrennt), `API_TOKEN_SALT`, `TRANSFER_TOKEN_SALT`,
   `JWT_SECRET` und `ADMIN_JWT_SECRET`.
4. Trag die Zugangsdaten deiner Datenbank ein (`DATABASE_CLIENT`, `DATABASE_HOST`,
   `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`).
5. Optional: Trag deinen SMTP-Zugang ein (`NODEMAILER_*`).
6. Setze `FRONTEND_BASE_URL` auf die öffentliche Adresse der Web-App, ohne `/` am Ende. Sie steht im
   Link der Bestätigungs-E-Mail.

> [!CAUTION]
> Setz `ADD_MOCK_DATA=false`. Mit `true` legt das CMS einen erfundenen Kontakt und
> Beispiel-FAQ an. Spiel auf einem Server auch keine Beispieldaten mit `make example` ein.

### Schritt 2: Das CMS starten

> Du baust das Image aus `code/cms/Dockerfile.prod` und startest es mit deinen Umgebungsvariablen.
> Beim ersten Start legt das CMS die Tabellen und die Grunddaten an.

**So geht's** (mit Podman, mit Docker funktionieren dieselben Befehle mit `docker`):

```bash
cd code/cms
podman build -f Dockerfile.prod -t smasch-cms .
podman run -d --name smasch-cms --env-file .env -p 1339:1339 \
  -v smasch-uploads:/opt/app/public/uploads smasch-cms
```

Das Volume `smasch-uploads` hält die hochgeladenen Dateien. Ohne Volume sind sie beim nächsten
Neustart des Containers weg. Leite danach deine CMS-Adresse im Reverse Proxy auf diesen Port.

Es hat geklappt, wenn `https://cms.example.org/admin` die Anmeldung des Strapi-Admin-Panels zeigt.

### Schritt 3: Bei Strapi einloggen

Lege zunächst ein Konto an, um das Strapi CMS zu verwalten. Das machst du entweder über Umgebungsvariablen oder über
das Formular unter `/admin`. Beide Wege stehen unter [Das erste Konto anlegen](../05-nutzer-rollen-berechtigungen/strapi-konten.md#das-erste-konto-anlegen).

### Schritt 4: Das CMS absichern und das API-Token anlegen

> Eine frische Datenbank gibt der Rolle `public` Rechte, die die Plattform nicht braucht.
> Die Web-App braucht ein eigenes Token, um mit dem CMS zu kommunizieren.

**So geht's:**

1. Leg ein API-Token vom Typ **Benutzerdefiniert** an, mit genau den Aktionen aus
   [API-Token](../09-entwicklung/berechtigungen.md#api-token).
   Die Schritte stehen unter [API-Token für die Web-App](../09-entwicklung/cms-einrichten.md#api-token-für-die-web-app).
2. Kopiere das Token. Strapi zeigt es nur einmal an.

> [!CAUTION]
> Sei vorsichtig mit dem Token **Voller Zugriff**/**Full Access**. Es umgeht alle Rechte der Plattform.

### Schritt 5: Die Web-App konfigurieren

> Auch die Web-App liest ihre Einstellungen aus Umgebungsvariablen.
> Die Vorlage steht in `code/web/.env.example`.

| Variable                                                              | Was du einträgst                                                                                           |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `APP_ENV`                                                             | `production`                                                                                               |
| `SECRET`                                                              | Ein eigener Zufallswert, z. B. aus `openssl rand -base64 32`                                               |
| `NEXTAUTH_URL`                                                        | Die öffentliche Adresse der Web-App                                                                        |
| `STRAPI_BASE_URL`                                                     | Die Adresse, unter der die Web-App das CMS erreicht. Das darf eine interne Adresse sein.                   |
| `STRAPI_API_TOKEN`                                                    | Das Token aus Schritt 4                                                                                    |
| `STRAPI_PRODUCTION_URL`                                               | Die öffentliche Adresse des CMS. Von dort laden Browser Bilder und Dateien.                                |
| `DEEPL_API_KEY`, `DEEPL_API_URL_TRANSLATE`, `DEEPL_API_URL_LANGUAGES` | Dein DeepL-Key. Endet er auf `:fx`, nutzt du die Adressen mit `api-free.deepl.com`, sonst `api.deepl.com`. |
| `NODEMAILER_*`                                                        | Dein SMTP-Zugang, wie beim CMS                                                                             |

### Schritt 6: Die Web-App starten

> Du baust das Image aus `code/web/Dockerfile` und startest es. Die Web-App läuft auf Port 3001.

**So geht's:**

```bash
cd code/web
podman build -t smasch-web .
podman run -d --name smasch-web --env-file .env -p 3001:3001 smasch-web
```

Leite danach die Adresse der Web-App im Reverse Proxy auf diesen Port.

> [!NOTE]
> Das Image enthält keine Zugangsdaten. Die `.env` bleibt beim Bauen draußen, die Werte kommen
> erst beim Start über `--env-file` dazu. Änderst du später etwas in der `.env`, lösch den Container
> mit `podman rm -f smasch-web` und start ihn mit dem `podman run`-Befehl oben neu. Neu bauen musst
> du das Image dafür nicht.

Es hat geklappt, wenn die Startseite der Web-App erscheint und du dich anmelden kannst.

### Schritt 7: Partner und Inhalte vorbereiten

> Bevor sich jemand registrieren kann, braucht die Plattform Partner.
> Bevor jemand ein Projekt starten kann, braucht sie eine veröffentlichte Projektvorlage.

Diese Schritte übernimmt meist die Redaktion. Lad sie dafür ins Strapi-Admin-Panel ein:
[Eine Person einladen](../05-nutzer-rollen-berechtigungen/strapi-konten.md#eine-person-einladen).
Danach:

1. Beide Partner im Strapi-Admin-Panel anlegen.
2. Die Partner gegenseitig verbinden, siehe
   [Tandempartner verbinden](../02-erstes-projekt/projekt-starten.md#tandempartner-verbinden).
3. Prüfen, dass Impressum und Datenschutzhinweise die Angaben eurer Einrichtung enthalten.
4. Eine Projektvorlage erstellen und veröffentlichen, siehe
   [Eine Projektvorlage erstellen](../04-vorlagen-und-inhalte/vorlage-erstellen.md).

Es hat geklappt, wenn die Registrierung in der Web-App die erstellten Partner zur Auswahl anbietet.

> [!TIP]
> **Geschafft!** 🎉 Die SMASCH-Plattform läuft auf deinem Server. Wie Redaktion und
> Einzelmitglieder jetzt weitermachen, zeigt [Vom Server zum ersten Projekt](../00-ueberblick/vom-server-zum-ersten-projekt.md).
> Damit sie stabil läuft, plane [Aktualisieren und sichern](aktualisieren-und-sichern.md) gleich mit ein.

## Siehe auch

- [Aktualisieren und sichern](aktualisieren-und-sichern.md) – was nach der Installation regelmäßig ansteht.
- [Vom Server zum ersten Projekt](../00-ueberblick/vom-server-zum-ersten-projekt.md) – wie es nach
  Schritt 7 für Redaktion und Einzelmitglieder weitergeht.
- [Web-App lokal einrichten](../09-entwicklung/web-app-einrichten.md) – alle Umgebungsvariablen im Detail.
