# Fehlerbehebung für Entwickler:innen

> **Für:** Entwickler:innen
>
> **Zuletzt geprüft:** 2026-10-30

Hier stehen bekannte Fehlerbilder beim Entwickeln an der SMASCH-Plattform. Sie sind nach dem Symptom geordnet, mit Ursache
und Lösung. Fehlermeldungen stehen **wörtlich** drin, damit du sie wiederfindest. Probleme beim
ersten Einrichten stehen bei der jeweiligen Setup-Seite: [Web-App lokal einrichten](../10-entwicklung/web-app-einrichten.md)
und [CMS lokal einrichten](../10-entwicklung/cms-einrichten.md).

Solltest du deinen Fehler nicht wiederfinden, hilf uns und anderen und liste ihn gern auf. Beschreibe den Hergang möglichst präzise und dokumentiere auch die Lösung, wenn du sie gefunden hast.

## `JWTSessionError: no matching decryption secret` im Log

> Du wirst beim Öffnen einer geschützten Seite zur Anmeldung geleitet; im Log steht diese Meldung.

Kein Funktionsfehler: Das Cookie stammt aus der Zeit vor einem Update von `@auth/core`. Lösung: die
Cookies im Browser für `localhost` löschen und neu anmelden. Beim Produktiv-Deploy werden alle
Nutzer:innen dadurch einmalig ausgeloggt.

## Der falsche Stack antwortet (Portkonflikt mit tash)

> Auf <http://localhost:1339> oder <http://localhost:3001> antwortet nicht SMASCH, sondern ein
> anderes Projekt — oder der Start scheitert an belegten Ports.

Ursache: Das Schwesterprojekt **tash** nutzt dieselben Ports. Der CMS-Container bildet außerdem den
Host-Port `1339` auf containerinternes `1337` ab. **Dem Port allein nicht trauen** — welcher Stack
läuft, erkennst du am Arbeitsverzeichnis, nicht am Port. Lösung: den tash-Stack stoppen, bevor du
SMASCH startest.

## Strapi antwortet mit `400 Invalid key … at content.…`

> Ein Tab-Abruf (oder ein anderer Request mit `populate`) schlägt mit diesem 400 fehl. Die Meldung
> nennt irreführend den Wurzelknoten der Dynamiczone, nicht den schuldigen Pfad.

Häufigste Ursache: Im `populate` steht ein **skalares Feld** (Text, Zahl). Seit Strapi 5.51 lehnt der
Query-Validator das ab; 5.10.3 hat es stillschweigend toleriert. Lösung: Nur **Relationen und
Komponenten** populaten, nie Text- oder Zahlfelder. Die Komponente selbst zu populaten bringt ihre
Felder mit.

Der 400 kann aber auch kommen, wenn es den Schlüssel im Schema gar nicht (mehr) gibt: Nach einer
Schema-Änderung im Content-Type Builder (ein Feld umbenannt oder gelöscht) zeigt ein `populate`- oder
Query-Pfad ins Leere — oder es ist schlicht ein Tippfehler. Lösung: den Pfad an das aktuelle Schema
angleichen. In SMASCH hängen die `populate`-Pfade an paarweise gepflegten Listen (Frontend und
CMS-Register); ändert sich ein Schema, müssen beide Seiten mitziehen.

### Wo liegt der Code?

| Was                               | Datei                                                          |
| --------------------------------- | -------------------------------------------------------------- |
| Tab-`populate` (aus dem Register) | `code/cms/src/features/building-blocks/getFullPopulatedTab.js` |
| Baustein-Register                 | `code/cms/src/features/building-blocks/registry.js`            |

## Jest: `Cannot use import statement outside a module`

> Ein Test bricht mit dieser Meldung ab und nennt einen Paketnamen.

Ursache: Das Paket wird als ESM ausgeliefert, Jest läuft aber in CommonJS. SMASCH transformiert nur
Pakete, die auf einer Allowlist stehen. Lösung: den genannten Paketnamen in die `esmPackages`-Liste
in `code/web/jest.config.js` aufnehmen (dort stehen schon `franc-min`, `react-markdown`, `rehype-.*`,
next-intl).

## Test: `Cannot read properties of undefined (reading 'colors')`

> Ein Komponententest bricht ab, weil `theme.colors` fehlt.

Ursache: Die Komponente liest das Theme, wurde aber ohne Theme-Provider gerendert. Lösung: die
Komponente über das Test-Kit rendern, das den `ThemeRegistry`-Provider mitbringt
(`code/web/src/tests/providers.tsx`). Mehr dazu in [Testen](../10-entwicklung/testen.md).

## Die Web-App erreicht das CMS nicht

> Login oder Datenabruf schlägt fehl, obwohl die Web-App läuft.

Ursache: Das CMS läuft nicht, oder `STRAPI_BASE_URL` / `STRAPI_API_TOKEN` in der `.env` der Web-App
sind falsch oder leer. Lösung: das CMS starten und das API-Token prüfen — siehe
[CMS lokal einrichten](../10-entwicklung/cms-einrichten.md). Lokal zeigt `STRAPI_BASE_URL` auf <http://localhost:1339>.

## Das CMS antwortet mit `403 Forbidden`

> Ein Request ans CMS schlägt mit `403` fehl, obwohl das CMS läuft und erreichbar ist.

Meistens fehlt dem Token die passende Permission. Strapi prüft jede Route gegen die Rechte der Rolle
(bei einer Nutzer-Session) oder des API-Tokens (serverseitige Zugriffe). Ist die Aktion für dieses
Token nicht freigegeben, antwortet Strapi mit `403`.

**So löst du es:**

1. Für einen Zugriff mit **Nutzer-Session**: im Strapi-Admin-Panel unter **Settings → Users &
   Permissions Plugin → Roles → Authenticated** (bzw. **Public**) die betroffene Aktion aktivieren.
2. Für einen serverseitigen Zugriff über das **API-Token**: unter **Settings → API Tokens** das Token
   öffnen und ihm die Berechtigung für die Route geben.
3. Danach den Request wiederholen.

`code/cms/src/bootstrap/setupPermissions.js` schaltet einige Rechte beim Boot frei, aber **nur hinzu,
nie ab** — fehlt eins, trägst du es im Panel nach.

Zweite, seltenere Ursache: Nicht die Permission fehlt, sondern eine **Policy** lehnt ab. Eine Policy,
die `false` zurückgibt, lässt Strapi mit `403` antworten (ein `throw` ergäbe stattdessen `500`). Das
passiert etwa beim Zugriff auf fremde Daten (Eigentümer-Prüfung) oder wenn ein API-Token eine Route
trifft, die eine Nutzer-Session verlangt. Die Policies liegen in `code/cms/src/features/policies/` und
je Route unter `code/cms/src/api/<entity>/policies/` (z. B. `is-pp-owner.js`, `can-create.js`).

## Ein Upload über etwa 1 GB schlägt fehl

> Große Dateien werden abgelehnt, oder der Request bricht ab.

Das Limit liegt bei 1 GB und steht an mehreren Stellen, die **gemeinsam** geändert werden müssen —
änderst du nur eine, bleibt das kleinste Limit wirksam:

| Seite   | Stelle                                                                                |
| ------- | ------------------------------------------------------------------------------------- |
| Web-App | `code/web/next.config.js` (`serverActions.bodySizeLimit`) und `code/web/constants.ts` |
| CMS     | `code/cms/config/middlewares.js` und `code/cms/config/plugins.js` (`sizeLimit`)       |

## Siehe auch

- [Web-App lokal einrichten](../10-entwicklung/web-app-einrichten.md) — Setup-Probleme der Web-App.
- [CMS lokal einrichten](../10-entwicklung/cms-einrichten.md) — Setup-Probleme des CMS.
- [Testen](../10-entwicklung/testen.md) — Teststrategie und Test-Kit.

## TODO

- [ ] Weitere Stolpersteine on the fly ergänzen, sobald sie auftreten. (→ Birte/Milan)

**Zu prüfen:**

- [ ] „403 Forbidden": die genauen Menü-Beschriftungen im Strapi-Admin-Panel gegenprüfen (die Pfade
      sind in Strapi-Englisch; bei deutschem Panel abweichend). (→ Birte)a
