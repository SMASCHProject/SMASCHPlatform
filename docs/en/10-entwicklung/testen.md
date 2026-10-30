# Testing

> **For:** Developers
>
> **Translated from:** [de/10-entwicklung/testen.md](../../de/10-entwicklung/testen.md), as of 2026-10-26

The SMASCH platform has automated tests in both packages. In the web app, unit tests run on Jest 30 via
`next/jest` and guard the logic that could break silently. A page audit uses Playwright and axe to
check that the public pages are accessible in a real browser. In the CMS, unit tests on Jest 30
mainly guard permissions, policies and the building-block registry. This page shows how we test
here, which building blocks exist for it and which pitfalls are waiting for you. How to build a
component against the [WCAG](../glossar.md#wcag) rules is on the page
[Accessibility](barrierefreiheit.md).

## Strategy: regression-first, not coverage-first

> Tests exist to prevent regressions in logic that could plausibly break. They are a safety net,
> not a coverage target.

Worth testing are CMS mappers, form-to-payload mappers, parsing and branching helpers. Skip trivial
passthroughs and thin library wrappers, prefer a few clear cases over exhaustive permutations, and
assert **behaviour** (what a user or caller observes) so tests survive refactors. When in doubt,
ask: _"if this broke, would a user notice, and is the logic subtle enough to break silently?"_

Most of the existing suite was written this way — around a **real bug that had shipped**. The
comment block atop `requestToCMS.test.ts`, `deletePostit.test.ts`, `mapBBPostBoard.test.ts`,
`Dropdown.test.tsx`, `TabBar.test.tsx` and `PrivacySection.test.tsx` each names the regression the
test locks down. That is the template: a new test says _what would break_ if it were deleted.

**A green run says little about an arbitrary part of the repo.** The suite covers most hooks in
`code/web/src/hooks/` (including `useUser`, `useTranslate`, `useLocale`), the three dictionaries' key parity, the CMS mapping layer,
`requestToCMS` and every fetch function built on `fetchFromCMS`, a few server actions
(`deletePostit`, `approvePostit`, the uploads), the login path, and the a11y promises of individual
components (see the [exemplars](#exemplars-copy-the-nearest-one)). The large remainder is
untested — in `code/web/src/api` mainly the server actions that write.

**If a test uncovers a genuine bug,** don't silently fix the production code on the side. Write a
red test that asserts the intended behaviour and make the bug visible (issue or merge request).
That is how `Dropdown` (a nameless `combobox`), `deletePostit` (a dropped locale) and `TabBar` (a
broken roving tabindex) came to light.

## Conventions

> Five rules carry almost every test. Follow them and a new test fits the rest of the suite.

- **Colocate** tests next to their source as `Name.test.ts(x)`.
- **Build CMS inputs with `fixtures/` builders, not inline literals.** Each returns a valid,
  fully-populated `R…` object and takes a `Partial` of overrides:

    ```ts
    import { rSchool } from '../../../tests/fixtures';

    mapSchool(rSchool({ profileVisibility: undefined })); // exercise the missing-field path
    ```

    No builder for your entity yet? [Create one](#creating-fixtures-for-a-new-entity).

- **Don't mock pure code** — mapper tests run through the real sub-mappers. The true boundaries
  are mocked globally in `jest.setup.js`: the `useUser` hook family (tests render **logged-in by
  default**), `next/navigation`, the auth session, `logout`, and the Pino logger (assert on it via
  `mockLogger()`). Anything else a test needs isolated (the network, a CMS helper) it mocks per
  file. Know the [return shapes](#global-mocks-in-jestsetupjs) before you assert on them.
- **Every component test ends with an axe assertion** — the project targets WCAG 2.2.
- **Assert what is observable** (roles, accessible names, callback payloads, the CMS query a mock
  received) — not classes or DOM structure.

## The test-utils kit (`code/web/src/tests/`)

> Everything a test needs comes from one barrel, so one import line is enough.

```ts
import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
```

- **`renderWithProviders(ui, options?)`** — renders inside the app's runtime providers: the
  **real `de` dictionary** (next-intl, `locale='de'`) and the MUI + Emotion theme. Components
  therefore assert against the German copy a user sees, not message keys, and read `theme.colors`
  as they do in the app. The barrel re-exports the Testing Library query/interaction surface
  (`screen`, `waitFor`, `fireEvent`, `within`, `act`, …) and `userEvent` — deliberately **not**
  bare `render`/`renderHook`, so a test cannot skip the providers by accident.
- **`renderHookWithProviders(callback, options?)`** — same providers, for hooks that read context
  (`useTranslations`, `useLocale`, theme). Pure state hooks use `renderHook` from
  `@testing-library/react` directly.
- **`expectNoViolations(container)`** — runs jest-axe and fails with axe's own report. Always pass
  the render **`container`**, never `document.body`. For a component that renders into a
  **portal** (MUI `Menu`/`Dialog`), pass the portal element instead —
  `expectNoViolations(screen.getByRole('dialog'))`.
- **`mockLogger()`** — the spies behind the globally mocked Pino logger (`error`, `warn`, `info`,
  `debug`). `getLogger()` returns the same spy object whatever name it is given, so a logger
  created at module-load time is the object the test sees. `clearMocks` resets the call history per
  test.
- **`fixtures/`** — see [Conventions](#conventions).

The kit builds the provider stack from the theme parts directly; it deliberately does **not** reuse
`ThemeRegistry` (that also mounts `NextAppDirEmotionCacheProvider` + `CssBaseline`, which have no
place in a unit test) and mounts **no** `SessionProvider` (the `useUser` family is mocked globally
instead). jest-dom matchers (`toBeInTheDocument`, `toHaveAttribute`) are typed globally via
`src/tests/jest-dom.d.ts`; tests don't import `@testing-library/jest-dom`.

### Testing hooks

Match the setup to what the hook depends on:

- **Pure state, no context:** `renderHook` from `@testing-library/react`; wrap state-changing calls
  in `act()`. `useTranslate.test.ts` mocks `translateText` at the boundary.
- **Reads context** (dictionary, locale, theme): `renderHookWithProviders` from the kit.
- **Timers** (session-expiry checker, throttles): `jest.useFakeTimers()` + `jest.setSystemTime()`
  in `beforeEach`, real timers restored in `afterEach` (see `useUser.test.ts`).
- **The real `useUser` family:** `jest.unmock('./useUser')` to undo the global mock, then mock its
  own dependencies (`useSession` from `next-auth/react`, `fetchCurrentUser`).

## Global mocks in `jest.setup.js`

> True boundaries are mocked here. Know what they return before writing per-file mocks or
> assertions.

- **The `useUser` hook family** (`code/web/src/hooks/useUser`) is replaced wholesale with a **fixed
  logged-in user**: `useUser()` → `{ user }`, `useCurrentUser()` →
  `{ user, status: 'authenticated' }`, `useUserId()` → the id, `useIsSessionExpired()` → a
  **checker function** that yields `false` (matching the real hook's `() => boolean` shape).
  Component tests therefore render as authenticated by default. To cover a logged-out or expired
  state, either override per test (`(useUser as jest.Mock).mockReturnValue({ user: undefined })`)
  or, to test the **real** hook, `jest.unmock('./useUser')` at the top of the file (see
  `useUser.test.ts`).
- **Auth** (`code/web/src/auth/authSession`): `getCurrentUserToken` and `requireCurrentUserToken` →
  `'token'`, `getCurrentUserId` → the id as a string, `getSessionOrApiToken` → `'token'`, plus the
  `NotAuthenticatedError` class. `logout` is a spy. A server action that reads the token gets one
  without a real session.
- **`next/navigation`**: `usePathname()` → `'/'`, `useSearchParams()` → a **real empty**
  `URLSearchParams` (next-intl's `Link` calls it on render, so a bare `jest.fn()` would throw).
  `useRouter()`, `useParams()` and `useServerInsertedHTML()` are bare `jest.fn()`s that **return
  `undefined`** — a test that needs a router or params must set the return value itself.
- **`next-auth/react`** (`useSession` → logged out) and **`heic-to/next`** (`isHeic` → `false`) are
  mocked as ESM and WASM boundaries, so no test loads the real packages. `useUser.test.ts` and
  `heic.test.ts` override them per file.
- **`next-intl/middleware`** and **`withAuthorization`** are spies (the proxy/middleware layer is
  not exercised in unit tests).
- **`IntersectionObserver` / `ResizeObserver`** are stubbed (inert) so self-measuring components
  render under jsdom. They **never fire** — anything that depends on a measured size is not covered
  by these tests either way.
- **The Pino logger** (`code/web/src/logger/logger`) is replaced with one shared set of spies;
  reach it through `mockLogger()`.

**There is no global `.env` pinning.** A test that builds a CMS URL uses a fixed fake host inline
(`http://cms.test`, see `requestToCMS.test.ts`) rather than reading `process.env`. The
`server-only` marker module is mapped to an empty stub (`moduleNameMapper` in
`code/web/jest.config.js`), because importing it outside a React Server context would throw.

Other settings in `code/web/jest.config.js` worth knowing:

- **`testPathIgnorePatterns` excludes `e2e/`.** The Playwright specs match Jest's default
  `*.spec.ts` glob. Playwright runs them via `playwright.config.ts`.
- **`jest-canvas-mock`** is a second `setupFilesAfterEnv` entry. jsdom has no canvas, but some MUI
  and media components touch it.
- **`maxWorkers: 2` when `CI` is set.** The container reports the host's core count; without a cap
  Jest spawns so many jsdom workers that they starve each other.

## Testing a mapper's error path

> The mapping layer follows one rule: **`throw` for the aggregate** a whole page is about (school,
> [protopractice](../glossar.md#protopractice), [tab](../glossar.md#tab)), **silently omit — and
> log — a broken element of a collection** (one [building block](../glossar.md#building-block),
> one member). Each case has its own test pattern.

- **Aggregate throw** — assert directly, and assert it **names** the record so the log line is
  usable:

    ```ts
    // A school without a privacy level would render as if it were public.
    expect(() => mapSchool(rSchool({ profileVisibility: undefined }))).toThrow(
        'Gesamtschule Beispielstadt'
    );
    ```

- **Collection omit** — the mapper drops the bad element and logs via `getLogger('mapping')` with
  the record **id**. Assert **both** in the same test: the omission (output length/contents) and
  the log line with its id via `mockLogger().error` — the id is what makes the line actionable in
  production, and nothing else checks it (see `mapBBTimeline.test.ts`):

    ```ts
    expect(mockLogger().error).toHaveBeenCalledWith(
        expect.objectContaining({ blockId: 9 }),
        expect.any(String)
    );
    ```

    `mapBBPostBoard.test.ts` shows the defensive variant: a relation the hand-written `R…` type
    marks required but the CMS may not populate is cast away, and the mapper falls back to `[]`
    rather than throw.

- **List mapper** — the omission lives in the list mapper (`mapSchools`, `mapProtopractices`,
  `mapBuildingBlocks`). Assert it there, and for a nested collection on the parent: a broken tandem
  school drops out of `mapSchool` instead of taking the school down with it (`mapSchool.test.ts`).
- **Once more at the fetch layer** — the fetch test feeds one broken record next to a good one
  through the mocked `fetchFromCMS` and asserts what the page receives: for a single-object fetch
  `error` (never `notFound`), for a list the good element and **no** `error` (tabs excepted).

`mapBuildingBlocks.test.ts` is the routing exemplar: the sub-mappers are mocked to stubs so the
test asserts **which** mapper each dynamic-zone member routes to (and that an unknown type is
dropped), not what the sub-mappers produce.

## Creating fixtures for a new entity

> Add a builder per entity as you write its first test, in `code/web/src/tests/fixtures/` and
> re-exported from the barrel. Each returns a valid, fully-populated object and takes a `Partial`
> of overrides (shallow-merged).

There are two families:

- **Remote `r…` builders** (`rSchool`, `rTab`, `rProtopractice`, … — the barrel lists them) — the
  `R…` CMS shape a mapper consumes.
- **Domain builders** (`teacher`/`pupil`/`admin`, `school`) — the mapped shape a hook, component or
  permission helper consumes. Add one only when a test actually needs it.

**Ground CMS fixtures in real shapes from `code/cms`.** There is **no seed-data loader** and no
shared type contract. The source of truth is the component/schema JSON under `code/cms`
(read-only) — field names, enum values, component discriminators, which relations are populated —
plus a real API response. Note that provenance in a header comment, as `fixtures/index.ts` does. Do
**not** invent a builder no test uses yet.

Order of payoff when hoisting a per-file builder into the shared module: the shape reused across
several tests first (`rFile` was defined four times), then entities embedded in other entities'
tests, then single-use builders as their file is next touched.

## Exemplars: copy the nearest one

> Every pattern has a real smasch exemplar. Copy the nearest one instead of starting from scratch.
> Paths are relative to `code/web/`.

| Category                     | Exemplar                                                             | Shows                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Mapper — aggregate `throw`   | `src/types/School/mapping/mapSchool.test.ts`                         | `throw` (with the name) when the privacy level is missing; absent fields → `undefined`, relations → `[]`  |
| Mapper — defensive on CMS    | `src/types/BuildingBlock/mapping/mapBBPostBoard.test.ts`             | A required relation the CMS may not populate → don't throw, fall back to `[]`                             |
| Mapper — dynamic-zone router | `src/types/BuildingBlock/mapping/mapBuildingBlocks.test.ts`          | Every enum member routes to its sub-mapper, an unknown type is dropped (sub-mappers stubbed)              |
| Form → payload               | `src/types/Protopractice/mapping/mapCreateProtopracticeForm.test.ts` | The form object to the CMS body (also `mapEditSchoolForm.test.ts`)                                        |
| API — single-object contract | `src/api/schools/fetchSchools.test.ts`                               | notFound-vs-error split: only a 404 / `data: null` is "not found", any other failure is `error`           |
| API — list contract          | `src/api/protopractices/fetchProtopractices.test.ts`                 | Failure → empty list **plus** `error`; a broken element is dropped and logged                             |
| API — fetch wrapper          | `src/api/requestToCMS.test.ts`                                       | Error path of the wrapper every CMS call funnels through (network failure included)                       |
| API — server action          | `src/api/building-blocks/postit/deletePostit.test.ts`                | `'use server'` action (inert under Jest); neighbouring helper/auth mocked, asserts what the query carries |
| Auth — extracted core        | `src/auth/loginWithCredentials.test.ts`                              | Logic split out of ESM-only `auth.config.ts` so it can be tested at all                                   |
| Hook                         | `src/hooks/useUser.test.ts`                                          | `jest.unmock` for the **real** hook, fake timers for the session-expiry checker                           |
| Hook — mock at the boundary  | `src/hooks/useTranslate.test.ts`                                     | Translate on request, error clearing; `translateText` mocked                                              |
| Component — a11y contract    | `src/components/dropdown/Dropdown.test.tsx`                          | The name lands on the `combobox`, not the wrapper                                                         |
| Component — portal menu      | `src/components/icon-menu/IconMenu.test.tsx`                         | Menu in a portal, mandatory `ariaLabel`, `aria-expanded`                                                  |
| Component — keyboard         | `src/components/tab-bar/TabBar.test.tsx`                             | Roving tabindex and `tablist` wiring                                                                      |
| Component — portal dialog    | `src/components/modal-dialog/ModalDialog.test.tsx`                   | `role='dialog'` + `aria-modal`, title as h2 via `aria-labelledby`, axe scoped to the dialog element       |
| Component — clickable card   | `src/components/school-card/SchoolCard.test.tsx`                     | `LinkOverlay` inside the heading → one tab stop; `headingLevel` as a mandatory prop                       |
| Styles and typography        | `src/styles/common-typography.test.tsx`, `common-styles.test.tsx`    | `LinkOverlay`, `ScreenReaderOnly`, the heading `component` prop                                           |
| Named groups (axe-invisible) | `src/screens/profile/edit-modal/sections/PrivacySection.test.tsx`    | Radiogroup named via `aria-labelledby`; axe finds an unnamed group clean, the assertion does not          |
| Dictionary parity            | `src/dictionaries/dictionary.test.ts`                                | Runtime key parity of the three locales, on top of the `Dictionary = typeof de` type check                |

## Accessibility: two tiers

> We test on two tiers. The component tier finds errors in the HTML, the page tier also finds
> errors in rendering and structure.

**Component tier (jest-axe):** `expectNoViolations(container)`, run in `npm test`. jsdom has no
layout, so it cannot check colour contrast or page structure — a green run means the DOM/ARIA rules
hold, nothing more. Some real gaps are **invisible to axe** (an unnamed `radiogroup` breaks no
rule) and need an explicit assertion instead; see `PrivacySection`.

**Page tier (`@axe-core/playwright`):** `e2e/a11y.spec.ts` audits whole pages in a real browser,
covering contrast and the full landmark/heading structure.

```bash
npm run test:a11y          # build + start the app (port 3001) and audit the public routes and their states
npm run test:a11y:report   # open the HTML report from the last run
```

Only **critical/serious** violations fail the run; moderate/minor are logged as warnings. Reports
land in `a11y-report/`.

**Scope and its limitation.** **Public routes only** (`e2e/routes.ts`): login, signup, confirm,
reset-password, privacy, imprint — plus the states the auth screens reach through URL parameters or
interaction (login steps, invalid input, a failed login, forgot password, email code confirmation
and its failure, a weak new password). Each state is its own entry, because axe only sees what is
rendered when it runs; a `setup` drives the screen there and waits for the result. Almost all of
the platform sits behind login (`code/web/src/middlewares/withAuthorization.ts` redirects every
non-public route to `/login`), so this is honestly a **form-labelling, landmark and contrast check
on the auth and legal pages** — it does **not** audit the school, protopractice, tab or profile
screens. Auditing those needs a stand-in for the CMS: its data is fetched server-side, out of reach
of Playwright's request interception. The paths in `e2e/routes.ts` are kept prefix-free: `/login`
redirects to `/de/login`, and axe audits the page after the redirect.

**Every entry declares a `ready` locator**, and the audit waits for it instead of a load event —
pages stream, and at `domcontentloaded` `main` can still be empty. A route that renders the error
page instead fails, except the three marked `needsCms` (signup, privacy, imprint): without a CMS —
always the case in CI — they audit the error page, and the run says so (`rendered: "error-page"` in
`summary.json`). `summary.json` and the log summary come from `e2e/a11y-summary-reporter.ts`, not
from the spec: Playwright replaces the worker after each failed test, which would reset any state
kept in the spec.

How to build an accessible component and how `expectNoViolations` works in detail is on the page
[Accessibility](barrierefreiheit.md).

## Out of scope for unit tests

> Some things are not unit-testable under Next and jsdom. They need E2E or live only as a CMS-side
> contract.

- **Async Server Components** — Next officially recommends E2E (true for Jest and Vitest).
- **The fetch layer that reaches the CMS** — `fetchFromCMS` and the server actions that call
  `fetch` / `getCurrentUserToken()` / `next/headers` themselves. What **is** covered is the layer
  directly above: a fetch function's notFound/error mapping with `fetchFromCMS` mocked (exemplar
  `fetchSchools.test.ts`), and a server action's request assembly with its CMS helper mocked
  (`deletePostit.test.ts`).
- **`code/web/src/proxy.ts`** — the composed middleware (locale routing + authorization) runs real
  next-intl middleware; exercise it through the page audit. The authorization **logic** is
  unit-testable on its own: `withAuthorization.test.ts` uses the `@jest-environment node` docblock
  (next/server needs the fetch globals jsdom lacks), `jest.unmock` of the globally mocked module
  and a mocked `auth()`.
- **The Strapi coupling itself** — there is no codegen and no shared type contract with the CMS.
  That the CMS actually sends a member `BuildingBlockType` knows is checked by no web test (the
  **routing** is covered by `mapBuildingBlocks.test.ts`). The tab `populate` paths live only in the
  CMS registry; here `fetchTabs.test.ts` only pins that none is sent, and a CMS-side test guards the
  registry against the component schemas. A scalar field in `populate` only shows up as a 400 at
  runtime. Every place both packages maintain together is listed in
  [Coupling between web app and CMS](../../de/10-entwicklung/cms-kopplung.md) (German). How the
  permission side of it is tested is in [Rechte und Policies](../../de/10-entwicklung/sicherheit.md)
  (German).

## Tests in the CMS

> The CMS tests run without a database and without a running Strapi. They check policies, read
> scopes, the building-block registry and the boot — the rules that would be a hole if they broke
> silently.

```bash
cd code/cms
npm install            # once, before the first run
npm test               # all tests
npm run test:coverage  # with coverage
```

- **Location:** `code/cms/tests/unit/`, organised like `src/` (`api/<type>/`, `features/…`,
  `bootstrap/`, `policies/` for the global policies). Unlike the web app, tests do not sit next to
  their source.
- **Environment:** `testEnvironment: 'node'`, `@/` points to `src/` (`code/cms/jest.config.js`).
- **Helpers** in `code/cms/tests/support/`:

| Helper              | What for                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------- |
| `realModels.js`     | The real schemas as `strapi.getModel` hands them out, so a schema change reaches the tests too             |
| `coreController.js` | Test doubles for controllers built with `createCoreController`, with Strapi's query options (`arrayLimit`) |
| `fakeTabStore.js`   | A small real store instead of a mock: the test sees what each locale holds after the writes                |
| `authStrategies.js` | The name of the API-token strategy, read from Strapi instead of written by hand                            |

Tests that guard a rule across all files discover their cases themselves, so a new case is covered
automatically:

- `policies/api-token.test.js` — every policy denies a request without a user.
- `features/building-blocks/registry.test.js` — the registry matches the building-block schemas.

`api/building-block/response-contract.test.js` pins the response shapes the web app expects. Its
cases are written by hand per endpoint: a new building-block endpoint needs its own case there.

What the tests around permissions guard is listed in
[Berechtigungen: Was die Tests absichern](../../de/10-entwicklung/berechtigungen.md#was-die-tests-absichern)
(German).

## Where is the code?

| What                     | File                                                  | Symbol                                                    |
| ------------------------ | ----------------------------------------------------- | --------------------------------------------------------- |
| Jest configuration       | `code/web/jest.config.js`                             | `esmPackages`, `clearMocks`, `transformIgnorePatterns`    |
| Global mocks             | `code/web/jest.setup.js`                              | –                                                         |
| Test kit (barrel)        | `code/web/src/tests/index.ts`                         | `renderWithProviders`, `expectNoViolations`, `mockLogger` |
| Fixtures                 | `code/web/src/tests/fixtures/`                        | `rSchool`, `teacher`, … (barrel)                          |
| axe helper               | `code/web/src/tests/axe.ts`                           | `expectNoViolations`                                      |
| Page audit (Playwright)  | `code/web/e2e/a11y.spec.ts`, `code/web/e2e/routes.ts` | `AUDIT_ROUTES`                                            |
| Playwright configuration | `code/web/playwright.config.ts`                       | `webServer`                                               |
| Audit summary reporter   | `code/web/e2e/a11y-summary-reporter.ts`               | `SummaryEntry`                                            |
| Jest configuration (CMS) | `code/cms/jest.config.js`                             | –                                                         |
| Test helpers (CMS)       | `code/cms/tests/support/`                             | `makeFakeTabStore`, `createMockCore`                      |

## Recipe: Writing the first test in a new area

1. Find the nearest pattern in the [exemplars table](#exemplars-copy-the-nearest-one) and open the
   file.
2. Put your test next to its source as `Name.test.ts(x)`.
3. Build CMS inputs with an `r…` builder from `code/web/src/tests/fixtures/`. If the builder is
   missing, create it and ground it in real shapes from `code/cms`
   ([Fixtures](#creating-fixtures-for-a-new-entity)).
4. Import everything from the `../tests` barrel.
5. Assert behaviour (roles, accessible names, payloads, the CMS query), not DOM structure.
6. For a component: finish with `expectNoViolations(container)` (the portal element for portals).
7. Check: `npm test` passes. If the change affects public pages, also run `npm run test:a11y`.

## Pitfalls

- **jest-axe on `document.body`** — What happens: axe reports a `region` violation. Why: a
  component rendered on its own sits in no landmark; in the app the layout provides one. What to
  do: always pass the `container`, the portal element for menus and dialogs.
- **Green jest-axe run** — What happens: contrast errors go unnoticed. Why: jsdom has no layout, so
  axe does not check colours there — silently, not even as `incomplete`. What to do: check contrast
  with `npm run test:a11y`.
- **Radiogroup without a name** — What happens: no test fails although the group is nameless. Why:
  axe has no rule for it. What to do: assert the name explicitly
  (`getByRole('radiogroup', { name })`), as in `PrivacySection.test.tsx`.
- **Portal content searched in the `container`** — What happens: the test does not find a menu or
  dialog although it is visible. Why: MUI renders them into a portal outside the `container`.
  `screen` searches `document.body` and finds them. What to do: query through `screen`, never via
  `container.innerHTML`.
- **Breakpoint-gated view** — What happens: an element shown only from a breakpoint up is missing
  from the accessibility tree and the test. Why: jsdom applies the base rule of a `display: none` +
  media-query pair but never the query. What to do: query it with
  `getByRole(role, { name, hidden: true })`; axe skips it too.
- **jsdom without `scrollIntoView`** — What happens: the component throws on render. Why: jsdom
  does not implement the method. What to do: stub it in the file that needs it:
  `beforeAll(() => { Element.prototype.scrollIntoView = jest.fn(); })`.
- **Spreading `authSession` via `jest.requireActual`** — What happens: the whole suite fails to
  load. Why: the real module imports `next-auth/jwt`, which is ESM-only and not on the allowlist.
  What to do: mock `code/web/src/auth/authSession` with plain `jest.fn()`s. A test that needs
  `NotAuthenticatedError` rejects with a plain `Error` instead.
- **`Unexpected token 'export'` after an upgrade** — What happens: a test fails and **names** an
  untransformed package. Why: `next/jest` transforms nothing in `node_modules`; only the ESM
  families in `esmPackages` are exempt (`next-intl`, `react-markdown` and `franc-min` with their
  dependency trees). `next/jest` force-overrides `transformIgnorePatterns`, so the config sets the
  list afterwards, in an async export. What to do: add exactly that package to the `esmPackages`
  allowlist in `code/web/jest.config.js`.
- **Expecting a return value after `clearMocks`** — What happens: a mock returns `undefined`
  although an earlier test set a return value. Why: `clearMocks` resets the call history, **not**
  implementations or return values — each test sets those itself, in `beforeEach` where needed.
  What to do: don't re-add `jest.clearAllMocks()` by hand; set the return value a test needs per
  test.
- **`playwright-core` does not match the image** — What happens: the browsers in the CI image do
  not match `@axe-core/playwright`. Why: `@axe-core/playwright` only declares
  `playwright-core >= 1.0.0`, so npm may resolve a second, newer version. What to do: bump
  `overrides.playwright-core` in `package.json`, `@playwright/test` and the CI image together.

Pitfalls when building a component — such as an `aria-label` that lands on the wrong element — are
listed under [Accessibility: Pitfalls](barrierefreiheit.md#pitfalls).

## AI prompts

```text
Read docs/en/10-entwicklung/testen.md first (especially "Conventions", "The test-utils kit" and
"Exemplars: copy the nearest one"). Write a test for <file/symbol>. Copy the nearest exemplar from
the table, build CMS inputs with the fixtures/ builders and import everything from the tests
barrel. Assert behaviour, not DOM structure; finish component tests with
expectNoViolations(container).
```

## See also

- [Accessibility](barrierefreiheit.md) — the WCAG rules and building blocks behind the a11y tests.
- [Rechte und Policies](../../de/10-entwicklung/sicherheit.md) (German) — the CMS-side tests that
  guard the Strapi coupling.
- [Architektur](../../de/10-entwicklung/architektur.md) (German) — how web app and CMS work
  together.
