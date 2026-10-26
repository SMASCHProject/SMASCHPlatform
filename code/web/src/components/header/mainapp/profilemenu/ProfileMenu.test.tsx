import { useRouter } from 'next/navigation';
import { logout } from '../../../../auth/logout';
import { useCurrentUser } from '../../../../hooks/useUser';
import {
    renderWithProviders,
    screen,
    userEvent,
    expectNoViolations,
    teacher,
    pupil
} from '../../../../tests';
import { User } from '../../../../types';
import { ProfileMenu } from './ProfileMenu';

// `status` gates what ProfileMenu renders: 'loading' shows a disabled skeleton trigger,
// 'unauthenticated' renders nothing but fires logout() (the CMS/session has already dropped the
// user, and the menu must never keep a dead trigger on screen while that happens), 'error' keeps
// the trigger reachable via a generic icon even though `user` is missing (logging out must never
// depend on a successful user fetch), and 'authenticated' is the full menu. A pupil account is a
// second axis on top of 'authenticated': it collapses the item list to logout only, because pupils
// have no profile page and no password of their own to change (see `isPupilAccount`).

const useCurrentUserMock = useCurrentUser as jest.Mock;
const logoutMock = logout as jest.Mock;

const mockPush = jest.fn();
jest.mocked(useRouter).mockReturnValue({ push: mockPush } as never);

const mockStatus = (status: 'loading' | 'unauthenticated' | 'error' | 'authenticated', user?: User) =>
    useCurrentUserMock.mockReturnValue({ user, status });

const trigger = () => screen.getByRole('button', { name: 'Nutzermenü öffnen' });

describe('ProfileMenu', () => {
    describe('status branches', () => {
        it('shows a disabled, busy trigger while loading', () => {
            mockStatus('loading');
            renderWithProviders(<ProfileMenu />);

            const button = trigger();
            expect(button).toBeDisabled();
            expect(button.getAttribute('aria-busy')).toBe('true');
            expect(button.getAttribute('aria-expanded')).toBe('false');
        });

        it('renders nothing and logs out when unauthenticated', () => {
            mockStatus('unauthenticated');
            renderWithProviders(<ProfileMenu />);

            expect(screen.queryByRole('button', { name: 'Nutzermenü öffnen' })).toBeNull();
            expect(logoutMock).toHaveBeenCalled();
        });

        it('keeps the trigger reachable on a CMS error, without a user', () => {
            mockStatus('error', undefined);
            renderWithProviders(<ProfileMenu />);

            expect(trigger()).not.toBeDisabled();
        });

        it('offers only logout on a CMS error, since there is no user to act on', async () => {
            mockStatus('error', undefined);
            renderWithProviders(<ProfileMenu />);

            await userEvent.click(trigger());

            expect(screen.getAllByRole('menuitem')).toHaveLength(1);
            expect(screen.getByRole('menuitem', { name: 'Abmelden' })).not.toBeNull();
        });

        it('offers profile, password change and logout when authenticated with a full account', async () => {
            mockStatus('authenticated', teacher());
            renderWithProviders(<ProfileMenu />);

            await userEvent.click(trigger());

            expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
                'Mein Profil',
                'Passwort ändern',
                'Abmelden'
            ]);
        });
    });

    describe('pupil account variant', () => {
        it('collapses the menu to logout only for a pupil account', async () => {
            mockStatus('authenticated', pupil());
            renderWithProviders(<ProfileMenu />);

            await userEvent.click(trigger());

            expect(screen.getAllByRole('menuitem')).toHaveLength(1);
            expect(screen.getByRole('menuitem', { name: 'Abmelden' })).not.toBeNull();
        });
    });

    describe('menu item behaviour', () => {
        // Every item goes through `onClickMenuItem`, which closes the menu *before* invoking the
        // item's own callback. Only the label text was asserted before -- these lock down that the
        // wiring behind each label actually fires, and that closing happens for all three.

        it('logs out and closes the menu when "Abmelden" is clicked', async () => {
            mockStatus('authenticated', teacher());
            renderWithProviders(<ProfileMenu />);

            await userEvent.click(trigger());
            await userEvent.click(screen.getByRole('menuitem', { name: 'Abmelden' }));

            expect(logoutMock).toHaveBeenCalled();
            expect(screen.queryByRole('menu')).toBeNull();
        });

        it('opens the change-password dialog and closes the menu when "Passwort ändern" is clicked', async () => {
            mockStatus('authenticated', teacher());
            renderWithProviders(<ProfileMenu />);

            await userEvent.click(trigger());
            await userEvent.click(screen.getByRole('menuitem', { name: 'Passwort ändern' }));

            expect(
                screen.getByRole('heading', { level: 2, name: 'Passwort ändern' })
            ).toBeInTheDocument();
            expect(screen.getByRole('dialog').getAttribute('aria-modal')).toBe('true');
            expect(screen.queryByRole('menu')).toBeNull();
        });

        it('navigates to the user profile and closes the menu when "Mein Profil" is clicked', async () => {
            mockStatus('authenticated', teacher({ id: 42 }));
            renderWithProviders(<ProfileMenu />);

            await userEvent.click(trigger());
            await userEvent.click(screen.getByRole('menuitem', { name: 'Mein Profil' }));

            expect(mockPush).toHaveBeenCalledWith('/profile/42');
            expect(screen.queryByRole('menu')).toBeNull();
        });
    });

    describe('menu a11y', () => {
        it('announces the popup and toggles aria-expanded/aria-controls on open', async () => {
            mockStatus('authenticated', teacher());
            renderWithProviders(<ProfileMenu />);

            const button = trigger();
            expect(button.getAttribute('aria-haspopup')).toBe('menu');
            expect(button.getAttribute('aria-expanded')).toBe('false');
            expect(button.hasAttribute('aria-controls')).toBe(false);

            await userEvent.click(button);

            expect(screen.getByRole('menu', { name: 'Nutzermenü' })).not.toBeNull();
            expect(button.getAttribute('aria-expanded')).toBe('true');
            expect(button.hasAttribute('aria-controls')).toBe(true);

            // The trigger itself isn't a toggle (a second click just re-anchors to itself and
            // leaves the menu open, matching MUI's default Menu behaviour) -- Escape is what
            // MUI's onClose wires up, and is the natural way a user closes the menu.
            await userEvent.keyboard('{Escape}');

            expect(button.getAttribute('aria-expanded')).toBe('false');
            expect(button.hasAttribute('aria-controls')).toBe(false);
            expect(screen.queryByRole('menu')).toBeNull();
        });
    });

    it('has no axe violations for the closed trigger', () => {
        mockStatus('authenticated', teacher());
        const { container } = renderWithProviders(<ProfileMenu />);

        return expectNoViolations(container);
    });

    /**
     * Regression lock: items used to be wrapped in a `<Column>` div before the `<MenuItem>`, so
     * the rendered `<ul role="menu">` got a plain `<div>` as a direct child instead of only
     * menuitem-role children -- axe flagged `aria-required-children` (serious) on every open
     * state. The wrapper was removed; the `<MenuItem>`s now sit directly under the list.
     */
    it('keeps only menuitem-role children directly under the open menu', async () => {
        mockStatus('authenticated', teacher());
        renderWithProviders(<ProfileMenu />);

        await userEvent.click(trigger());

        await expectNoViolations(screen.getByRole('menu'));
    });
});
