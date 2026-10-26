import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

/**
 * Runs axe against a rendered subtree and fails with axe's own report -- rule id, offending
 * element and what would fix it -- instead of a diff of the result object.
 *
 * Kept as its own file (and re-exported from the `tests` barrel): nothing here needs the runtime
 * providers, so an axe assertion stays a one-liner without pulling in the render kit.
 *
 * Always pass the render `container`, never `document.body`. Axe's `region` rule wants every piece
 * of content to sit inside a landmark; that holds for the app, where the layout provides them, but
 * never for a component rendered on its own -- measured: the same SkipLink is clean scoped to its
 * container and reports `region` scoped to the body.
 *
 * What a green run means: the DOM and ARIA rules hold. It does not mean the component is
 * accessible. jsdom has no layout, so axe skips colour contrast entirely -- silently, not even as
 * an incomplete result -- and nothing here replaces listening to it with a screen reader.
 */
const expectNoViolations = async (container: HTMLElement) => {
    expect(await axe(container)).toHaveNoViolations();
};

export { expectNoViolations };
