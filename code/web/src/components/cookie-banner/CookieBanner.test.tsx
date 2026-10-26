import { useRouter } from 'next/navigation';
import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { CookieBanner } from './CookieBanner';

// The banner reads and writes the `hide_cookie` cookie itself (getCookieValue/setCookie), so a
// returning visitor who already accepted must never see it again, and accepting must persist the
// cookie so a reload stays quiet. Its open state is also driven by a `useToggle` "animation" flag
// flipped inside a mount effect (not derived from props), and "Datenschutzerklärung" hands off to
// app navigation rather than a plain href. If any of these silently regress, the banner would nag
// an accepting visitor forever, forget consent on reload, never animate in, or send "learn more"
// nowhere.

const mockPush = jest.fn();
jest.mocked(useRouter).mockReturnValue({ push: mockPush } as never);

// Records every `in` value Slide is rendered with, so the "open only after mount" effect is
// observable: React commits the initial render before running effects, so a fresh mount always
// produces a `false` entry before the effect flips it to `true`.
const slideInValues: unknown[] = [];
jest.mock('@mui/material', () => {
    const actual = jest.requireActual('@mui/material');
    return {
        ...actual,
        Slide: ({ in: inProp, children }: { in: unknown; children: React.ReactNode }) => {
            slideInValues.push(inProp);
            return children;
        }
    };
});

const disclaimerText =
    'Diese Webseite verwendet Cookies. Durch die weitere Nutzung der Webseite stimmst du der Verwendung von Cookies zu.';

const clearConsentCookie = () => {
    document.cookie = 'hide_cookie=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/';
};

describe('CookieBanner', () => {
    beforeEach(() => {
        clearConsentCookie();
        slideInValues.length = 0;
    });

    afterEach(() => {
        clearConsentCookie();
    });

    it('shows the banner for a fresh visitor without the consent cookie', () => {
        renderWithProviders(<CookieBanner />);

        expect(screen.getByText(disclaimerText)).toBeInTheDocument();
    });

    it('stays hidden when the hide_cookie consent cookie is already set', () => {
        document.cookie = 'hide_cookie=1';

        renderWithProviders(<CookieBanner />);

        expect(screen.queryByText(disclaimerText)).not.toBeInTheDocument();
    });

    it('writes the consent cookie and hides itself when accepted', async () => {
        const user = userEvent.setup();
        renderWithProviders(<CookieBanner />);

        await user.click(screen.getByRole('button', { name: 'Verstanden' }));

        expect(document.cookie).toContain('hide_cookie=1');
        expect(screen.queryByText(disclaimerText)).not.toBeInTheDocument();
    });

    it('navigates to the privacy page from the details button', async () => {
        const user = userEvent.setup();
        renderWithProviders(<CookieBanner />);

        await user.click(screen.getByRole('button', { name: 'Datenschutzerklärung' }));

        expect(mockPush).toHaveBeenCalledWith('/privacy');
    });

    it('opens the slide-in only after mount, not on the first paint', () => {
        renderWithProviders(<CookieBanner />);

        expect(slideInValues[0]).toBe(false);
        expect(slideInValues[slideInValues.length - 1]).toBe(true);
    });

    // The banner is fixed outside main/footer. Container-scoped axe cannot see a missing
    // landmark (the `region` rule is page-level), so the named region is asserted directly.
    it('is exposed as a named region landmark', () => {
        renderWithProviders(<CookieBanner />);

        expect(screen.getByRole('region', { name: 'Cookie-Hinweis' })).toHaveTextContent(
            disclaimerText
        );
    });

    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<CookieBanner />);
        await expectNoViolations(container);
    });
});
