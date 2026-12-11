import { usePathname } from 'next/navigation';
import { useUser } from '../../../hooks/useUser';
import { renderWithProviders, screen, expectNoViolations, teacher, pupil } from '../../../tests';
import { MainAppSidenav } from './MainAppSidenav';

/**
 * MainAppSidenav decides, per render, three things that are pure logic rather than visible
 * structure: which items a pupil account is allowed to see, whether the open drawer renders the
 * expanded BigSidenavItem or the collapsed, icon-only SmallSidenavItem, and which single entry
 * carries aria-current for the current route. A regression in any of the three either shows a
 * pupil a page meant for staff, silently drops the visible label, or marks the wrong nav item (or
 * none) as the current page for a screen reader user.
 */

const mockedUseUser = useUser as jest.Mock;
const mockedPathname = jest.mocked(usePathname);

beforeEach(() => {
    mockedUseUser.mockReturnValue({ user: teacher() });
    mockedPathname.mockReturnValue('/');
});

// isPermanent=true matches the real desktop usage where isOpen toggles between the collapsed
// icon rail and the full labelled drawer (see `(smasch)/layout.tsx`). With isPermanent=false the
// drawer is a mobile overlay instead, and isOpen=false unmounts it entirely rather than collapsing
// it -- a different behaviour, not covered here.
const renderNav = (isOpen: boolean) =>
    renderWithProviders(
        <MainAppSidenav isPermanent={true} isOpen={isOpen} toggleDrawer={jest.fn()} />
    );

describe('MainAppSidenav', () => {
    describe('pupil account filtering', () => {
        it('hides dashboard and the protopractice preview for a pupil account', () => {
            mockedUseUser.mockReturnValue({ user: pupil() });
            renderNav(true);

            expect(screen.queryByRole('button', { name: 'Dashboard' })).toBeNull();
            expect(screen.queryByRole('button', { name: 'Projektvorschau' })).toBeNull();
            expect(screen.getByRole('button', { name: 'Partner' })).not.toBeNull();
            expect(screen.getByRole('button', { name: 'Meine Projekte' })).not.toBeNull();
            expect(screen.getByRole('button', { name: 'Hilfe' })).not.toBeNull();
        });

        it('shows every item for a non-pupil account', () => {
            renderNav(true);

            ['Dashboard', 'Partner', 'Projektvorschau', 'Meine Projekte', 'Hilfe'].forEach(
                (name) => {
                    expect(screen.getByRole('button', { name })).not.toBeNull();
                }
            );
        });
    });

    describe('open vs collapsed rendering', () => {
        it('renders the expanded item with a visible label when open', () => {
            renderNav(true);
            expect(screen.getByText('Dashboard')).not.toBeNull();
        });

        it('renders the collapsed, icon-only item when closed, named only via aria-label', () => {
            renderNav(false);
            expect(screen.queryByText('Dashboard')).toBeNull();
            expect(screen.getByRole('button', { name: 'Dashboard' })).not.toBeNull();
        });
    });

    describe('active-route matching', () => {
        it('marks Dashboard as current for the root path', () => {
            renderNav(true);
            expect(
                screen.getByRole('button', { name: 'Dashboard' }).getAttribute('aria-current')
            ).toBe('page');
            expect(
                screen.getByRole('button', { name: 'Partner' }).getAttribute('aria-current')
            ).toBeNull();
        });

        it('marks Partner as current below /schools, not Dashboard', () => {
            mockedPathname.mockReturnValue('/de/schools/123');
            renderNav(true);

            expect(
                screen.getByRole('button', { name: 'Partner' }).getAttribute('aria-current')
            ).toBe('page');
            expect(
                screen.getByRole('button', { name: 'Dashboard' }).getAttribute('aria-current')
            ).toBeNull();
        });

        it('marks Meine Projekte as current under /protopractices', () => {
            mockedPathname.mockReturnValue('/de/protopractices/42');
            renderNav(true);

            expect(
                screen.getByRole('button', { name: 'Meine Projekte' }).getAttribute('aria-current')
            ).toBe('page');
            expect(
                screen.getByRole('button', { name: 'Dashboard' }).getAttribute('aria-current')
            ).toBeNull();
            expect(
                screen.getByRole('button', { name: 'Partner' }).getAttribute('aria-current')
            ).toBeNull();
        });
    });

    it('has no axe violations when open', async () => {
        renderNav(true);
        await expectNoViolations(screen.getByRole('navigation'));
    });

    it('has no axe violations when collapsed', async () => {
        renderNav(false);
        await expectNoViolations(screen.getByRole('navigation'));
    });
});
