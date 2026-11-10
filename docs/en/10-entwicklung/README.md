# Development

> **For:** Developers
>
> **Translated from:** [de/10-entwicklung/README.md](../../de/10-entwicklung/README.md), as of 2026-10-30

This chapter is for everyone who wants to extend the code of the SMASCH platform. It covers the topics that apply
to the whole codebase. Anything that only concerns one area is on the page for that area — in the
"For developers" section.

## Pages in this chapter

Only 2 pages of this chapter are translated so far. The other links lead to the German original.

| Page                                                                                     | What is it about?                                                 | For        |
| ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------- |
| [Installing the tools](../../de/10-entwicklung/werkzeuge-installieren.md) (German)       | Node, Git, Podman, editor — macOS and Windows; cloning the repo   | Developers |
| [Setting up the CMS locally](../../de/10-entwicklung/cms-einrichten.md) (German)         | Start the CMS in containers, admin, API token, seed data          | Developers |
| [Setting up the web app locally](../../de/10-entwicklung/web-app-einrichten.md) (German) | `.env`, start, common problems                                    | Developers |
| [Architecture](../../de/10-entwicklung/architektur.md) (German)                          | How the web app and the CMS work together                         | Developers |
| [Coupling of web app and CMS](../../de/10-entwicklung/cms-kopplung.md) (German)          | The places both packages maintain together                        | Developers |
| [Sign-in and session](../../de/10-entwicklung/anmeldung-und-session.md) (German)         | Login against the CMS, session cookie, protected pages            | Developers |
| [Rights and policies](../../de/10-entwicklung/sicherheit.md) (German)                    | Roles, permissions and policies in the CMS                        | Developers |
| [Permissions](../../de/10-entwicklung/berechtigungen.md) (German)                        | Every enabled action and how it is guarded                        | Developers |
| [Multilingualism](../../de/10-entwicklung/mehrsprachigkeit.md) (German)                  | Dictionaries, languages in the CMS, translation with DeepL        | Developers |
| [Accessibility](barrierefreiheit.md)                                                     | Rules and tests that make the SMASCH platform usable for everyone | Developers |
| [Testing](testen.md)                                                                     | Tests in the web app and the CMS, test kit, the two a11y tiers    | Developers |

## Start here

- **New setup:** [Installing the tools](../../de/10-entwicklung/werkzeuge-installieren.md), then [Setting up the CMS locally](../../de/10-entwicklung/cms-einrichten.md) and [Setting up the web app locally](../../de/10-entwicklung/web-app-einrichten.md) (German)
- **New to the code:** [Architecture](../../de/10-entwicklung/architektur.md) (German)
- **New building block:** [Recipe: New building block](../../de/10-entwicklung/cms-kopplung.md#rezept-neuer-baustein) (German)
- **New endpoint in the CMS:** [Recipe: New endpoint in the CMS](../../de/10-entwicklung/sicherheit.md#rezept-neuer-endpunkt-im-cms) (German)
- **New public page:** [Recipe: A new public page](../../de/10-entwicklung/anmeldung-und-session.md#rezept-eine-neue-öffentliche-seite) (German)
- **New text in the interface:** [Recipe: A new text in the interface](../../de/10-entwicklung/mehrsprachigkeit.md#rezept-ein-neuer-text-in-der-oberfläche) (German)
- **New language:** [Recipe: A new language](../../de/10-entwicklung/mehrsprachigkeit.md#rezept-eine-neue-sprache) (German)
- **Building a new component:** [Recipe: Building an accessible component](barrierefreiheit.md#recipe-building-an-accessible-component)
- **Writing your first test:** [Recipe: Writing the first test in a new area](testen.md#recipe-writing-the-first-test-in-a-new-area)
