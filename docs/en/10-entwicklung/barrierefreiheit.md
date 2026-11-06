# Accessibility

> **For:** Developers
>
> **Translated from:** [de/10-entwicklung/barrierefreiheit.md](../../de/10-entwicklung/barrierefreiheit.md), as of 2026-10-29

The SMASCH platform should be usable by everyone. That includes people who don't see well, who don't use a
mouse, or who use a [screen reader](../glossar.md#screen-reader).
This page shows you what we need to pay attention to in the code, and how we can check it
automatically.

## Our goal: WCAG 2.2 AA

> We follow [WCAG](../glossar.md#wcag) 2.2 at level AA. That's the usual standard
> for accessible websites, and a good way to cover the most important things.

It's a good idea to check every new component against these rules. Most of the time, it comes
down to 3 things:

1. Every control has a name a screen reader can read out.
2. Everything can be used with the keyboard.
3. The headings are structured in a sensible way.

> **Warning:** Testing with a real screen reader is hard. Everything on this page has only been
> verified with tests and by reviewing the code.
> Testing with a screen reader would be a good way to confirm it.

You can look up all the rules in the
[WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/) (official W3C page). You can
filter it by level AA.

<details>
<summary>Technical details: A quick test with VoiceOver</summary>

The VoiceOver screen reader is built into every Mac. It works most reliably in Safari.

| Keys                    | What happens                                                |
| ----------------------- | ----------------------------------------------------------- |
| `Cmd` + `F5`            | Turn VoiceOver on and off                                   |
| `Ctrl` + `Option` + `→` | Read out the next element                                   |
| `Ctrl` + `Option` + `U` | Open the rotor: a list of all headings, links and landmarks |

On Windows, there's the free screen reader [NVDA](https://www.nvaccess.org/).

</details>

## What is ARIA?

> [ARIA](../glossar.md#aria) is a set of HTML attributes. With them, you tell a
> screen reader **what** an element is, **what** it's called and **what state** it's in — where
> plain HTML can't say it.

From your HTML, the browser builds a second tree: the **accessibility tree**. A screen reader
only reads this tree. A `<button>` shows up there as "button" with its text. A
`<div onClick={…}>` may look like a button to sighted people, but only with ARIA can a screen
reader recognise it as one.

The most important attributes we use on the platform:

| Attribute         | What for?                                       | Example from the platform             |
| ----------------- | ----------------------------------------------- | ------------------------------------- |
| `role`            | Says what an element is                         | `role='dialog'` on our modals         |
| `aria-label`      | Gives a name when there is no visible text      | Icon button for the menu              |
| `aria-labelledby` | Takes the name from a visible element           | A dialog gets the name of its heading |
| `aria-expanded`   | Says whether something is expanded or collapsed | Button that opens a menu              |
| `aria-current`    | Marks the element that is currently active      | Active item in the navigation         |
| `aria-hidden`     | Hides an element from screen readers            | Icons that are only decoration        |
| `aria-live`       | Reads out changes automatically                 | Status messages after saving          |

> **Warning:** One important rule: **No ARIA is better than bad ARIA.**
> It's better to use a matching HTML element (`<button>`, `<nav>`, `<h2>`). Most MUI components
> already come with the right ARIA. A wrong ARIA attribute makes a page harder to use than none at
> all.

Further reading (official W3C pages):

- [WAI-ARIA overview](https://www.w3.org/WAI/standards-guidelines/aria/) — what ARIA is and what
  it's meant for.
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) — ready-made patterns for
  menus, dialogs, tabs and more, including keyboard use.
- [Using ARIA](https://www.w3.org/TR/using-aria/) — the rules for using ARIA correctly, including
  the rule above.
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) — the full specification to look things up.

<details>
<summary>Technical details: Viewing the accessibility tree in the browser</summary>

In Chrome and Edge, open the developer tools, select an element and click the **Accessibility**
tab (Firefox: **Accessibility** panel). There you see the role, the name and the state of every
element. That's exactly what a screen reader reads out. It's a quick way to check whether your
`aria-label` arrived.

</details>

## Heading levels

> For screen reader users, the headings on a web page work like a table of contents.
> That's why every page follows the same scheme.

| Level | Overview page   | Detail page                                |
| ----- | --------------- | ------------------------------------------ |
| h1    | `ContentHeader` | `ContentHeader`                            |
| h2    | Section         | Name of the content, e.g. the partner name |
| h3    | Card title      | Section                                    |
| h4    | –               | Card title                                 |

Our standard text components (`H2`, `H5`, `Body1Bold` …) render a `<p>` unless told otherwise.
So they have no heading level of their own. You set the level where you use the component:

```tsx
<H2 component='h2'>{school.name}</H2>
```

That's on purpose. The same font size can be a different level in different places, so it can't
be set globally.

<details>
<summary>Technical details: How the heading level gets into the component</summary>

All text components accept the `component` prop through the `WithComponent` type from
`code/web/src/utils/shouldForwardProps.ts`.
Don't use `.withComponent()`, because it loses `sx`, `noWrap` and `color`.

Dialogs start again at h2. `ModalDialog` and `ModalStepper` connect their heading to the dialog
via `aria-labelledby`.
Cards get their level as the required prop `headingLevel`, because the same card sits at
different depths in different places.

</details>

## Names for controls and images

> A screen reader reads out the name of a button or field.
> If the name is missing, the person only hears "button". The person has no way of knowing what the
> button does.

These rules apply:

- **Text that everyone can see is the best name.** A button labelled **Save** doesn't need an
  `aria-label`.
- **An `aria-label` must never replace visible text.** Otherwise screen reader users hear
  something different from what sighted people read. This is required by WCAG rule 2.5.3.
- **Texts for `aria-label` live in the dictionary**, in the `a11y` section of `de.ts`, `en.ts`
  and `pl.ts`. Use `t()` instead of writing the text into the component.
- **Controls that only show an icon need a name as a required prop.** Examples are
  `Dropdown.ariaLabel` and `IconMenu.ariaLabel`.
- **Radio groups get their name via `aria-labelledby`** from the visible text above them.
- **Images need alt text** that describes what matters in the image. For uploaded images, it
  comes from the `alternativeText` field in Strapi; fallback texts are in the `a11y` section of
  the dictionary. Images that are only decoration get `alt=''` — then the screen reader skips them.

An icon button without and with a name:

```tsx
// Bad: The screen reader only says "button".
<IconButton icon={<DeleteIcon />} onClick={deletePost} />;

// Good: The screen reader says "Delete post, button".
const t_a11y = useTranslations('a11y');
<IconButton aria-label={t_a11y('delete_post')} icon={<DeleteIcon />} onClick={deletePost} />;
```

## Keyboard and focus

> Many people use websites with the keyboard only. They must be able to reach every
> control with `Tab` and always see where they are.

These rules apply:

- **Use real controls.** `<button>` and `<a>` can be reached with the keyboard out of the box. A
  `<div onClick={…}>` can't — not even with ARIA.
- **Focus is always visible.** Never remove the focus outline (`outline: none`) without setting
  your own focus style via `:focus-visible`. There's an example in the styles of `SkipLink`.
- **The order follows the page.** `Tab` moves from top to bottom and from left to right. Don't set
  a positive `tabIndex` — it messes up the order.
- **Dialogs keep the focus.** When a dialog opens, focus moves into it and stays there until the
  dialog closes. After that, it goes back to the button that opened the dialog. MUI `Modal` does
  this on its own. Only turn it off for a good reason (`disableEnforceFocus`,
  `disableRestoreFocus`), and explain the reason in a comment, as in `Sidenav`.
- **`Escape` closes dialogs and menus.** The MUI components handle this, too.

## Building blocks that already exist

> There are ready-made building blocks for the most common tasks. Use them instead of
> building your own.

| Building block     | What for?                                                                                      |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| `LinkOverlay`      | Makes a whole card clickable. Goes into the card's heading.                                    |
| `ScreenReaderOnly` | Text that only screen readers read out, e.g. live changes that screen readers should announce. |
| `SkipLink`         | Jumps straight to the main content with the keyboard.                                          |
| Landmarks          | `main`, `nav`, `header` and `footer` are already set up centrally in the layout.               |

**Landmarks** are the large areas of a page — header, navigation, main content and footer — that
screen reader users can jump between directly.

## How we test accessibility

> We test on 2 levels.

- Component tests find errors in the HTML.
- Page tests in a real browser also find errors in the rendering and the page structure.

```mermaid
flowchart LR
  K[Component] -->|jest-axe| J[HTML and ARIA checked]
  S[Whole page] -->|Playwright + axe| P[Rendering and structure checked]
```

The diagram shows the 2 levels: jest-axe checks components without a browser, axe checks whole
pages in a real browser.

The jest-axe checks run with the unit tests:

```bash
npm run test
```

The page checks have to be started separately:

```bash
npm run test:a11y
```

To add an axe test to a component, render it with `renderWithProviders` from the test kit
(`code/web/src/tests`) and call `expectNoViolations(container)`:

```tsx
const { container } = renderWithProviders(
    <Dropdown ariaLabel={t('a11y.language_menu')} options={options} />
);
await expectNoViolations(container);
```

## Where is the code?

| What                              | File                                       | Symbol               |
| --------------------------------- | ------------------------------------------ | -------------------- |
| Test helper for component tests   | `code/web/src/tests/axe.ts`                | `expectNoViolations` |
| Page check in the browser         | `code/web/e2e/a11y.spec.ts`                | –                    |
| Make a whole card clickable       | `code/web/src/styles/common-styles.ts`     | `LinkOverlay`        |
| Text for screen readers only      | `code/web/src/styles/common-styles.ts`     | `ScreenReaderOnly`   |
| Jump to the main content          | `code/web/src/components/skip-link/`       | `SkipLink`           |
| Heading level for text components | `code/web/src/utils/shouldForwardProps.ts` | `WithComponent`      |
| Texts for invisible names         | `code/web/src/dictionaries/`               | `a11y` section       |

## Recipe: Building an accessible component

1. Give every control a name. Without visible text: add the text to the `a11y` section of
   `de.ts`, `en.ts` and `pl.ts`.
2. Set headings with `component='h…'` according to the scheme above.
3. Check in the browser's developer tools that the headings are in the right order: `H1` -> `H2`
   -> `H3` ...
4. Check with the keyboard: Can you reach everything with `Tab`? Can you always see where the focus
   is? If the component opens a dialog: Does focus move into it, and back to the button after it
   closes?
5. Write a component test with `expectNoViolations(container)`.
6. Check: `npm run test` runs without errors. If the component appears on a page you can reach
   without signing in (login, registration, imprint …), `npm run test:a11y` also runs without
   errors.

## Pitfalls

- **`aria-label` on a styled MUI component** — What happens: The name ends up on an outer `div`,
  and the actual control stays unnamed.
  Why: In composite MUI components, the root is not the control.
  What to do: Set the name via the slot prop (e.g. `SelectDisplayProps`) and allow that prop in
  `shouldForwardProps`.
- **jest-axe on `document.body`** — What happens: axe reports the error `region`.
  Why: A component rendered on its own isn't inside any landmark.
  What to do: Always pass the `container`; for menus and dialogs, pass the portal element.
- **Green jest-axe run** — What happens: Contrast errors go unnoticed.
  Why: jsdom has no layout, so axe doesn't check colours there.
  What to do: Check contrast with `npm run test:a11y`.
- **Radio group without a name** — What happens: No test fails.
  Why: axe has no rule for it.
  What to do: Check the name explicitly in the test, as in
  `code/web/src/screens/profile/edit-modal/sections/PrivacySection.test.tsx`.
- **Fixed `tabIndex` on an MUI `Tab`** — What happens: Arrow-key navigation between the tabs
  breaks.
  Why: MUI manages the focus in the tab bar itself (roving tabindex). A fixed `tabIndex`
  overrides that.
  What to do: Leave `tabIndex` off tabs.

## AI prompts

**Have a component reviewed:**

```text
Read docs/en/10-entwicklung/barrierefreiheit.md first.
Check the component <path/to/component.tsx> against the rules there.
List every violation with line and rule, and suggest a fix. Don't change anything yet.
```

**Have a component test written:**

```text
Read docs/en/10-entwicklung/barrierefreiheit.md first.
Write a component test for <Component> with expectNoViolations(container).
Also explicitly check the name of every control that only shows an icon.
```
