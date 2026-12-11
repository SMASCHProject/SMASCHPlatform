import { renderWithProviders, screen, expectNoViolations } from '../../tests';
import { MAIN_CONTENT_ID, SkipLink } from './SkipLink';

describe('SkipLink', () => {
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<SkipLink />);
        await expectNoViolations(container);
    });

    /**
     * The link is the only way past the side navigation for keyboard users without a screen
     * reader -- they have no landmarks to jump between. If the target id and the one the layout
     * puts on `main` ever drift apart, the link still looks and focuses fine and simply goes
     * nowhere, so nothing about it is visible in the UI.
     */
    it('points at the main landmark', () => {
        renderWithProviders(<SkipLink />);

        expect(screen.getByRole('link').getAttribute('href')).toBe(`#${MAIN_CONTENT_ID}`);
    });

    it('is a link, not a button -- it moves focus within the page', () => {
        renderWithProviders(<SkipLink />);

        expect(screen.queryByRole('button')).toBeNull();
        expect(screen.getByRole('link').tagName).toBe('A');
    });
});
