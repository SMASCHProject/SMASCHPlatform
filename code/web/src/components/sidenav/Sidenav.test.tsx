import { renderWithProviders, screen, expectNoViolations } from '../../tests';
import { Sidenav } from './Sidenav';

/**
 * "Permanent" and "temporary" are not two different MUI Drawer variants here -- the component
 * always renders MUI's `temporary` Drawer and fakes the permanent look by forcing `open` to true
 * regardless of `isOpen`. That has a real accessibility consequence: a permanent drawer stays in
 * the tree even while collapsed, while a temporary, closed drawer unmounts entirely (MUI's
 * `keepMounted` default). The toggle button's accessible name and `aria-expanded` must also track
 * the real open state, since the same button both opens and closes the drawer.
 */

const renderNav = (isPermanent: boolean, isOpen: boolean, toggleDrawer = jest.fn()) =>
    renderWithProviders(
        <Sidenav isPermanent={isPermanent} isOpen={isOpen} toggleDrawer={toggleDrawer}>
            <div>Nav content</div>
        </Sidenav>
    );

describe('Sidenav', () => {
    describe('permanent vs temporary variant', () => {
        it('keeps the drawer content in the tree while permanent, even when collapsed', () => {
            renderNav(true, false);
            expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).not.toBeNull();
            expect(screen.getByText('Nav content')).not.toBeNull();
        });

        it('unmounts the drawer content when temporary and closed', () => {
            renderNav(false, false);
            expect(screen.queryByRole('navigation')).toBeNull();
            expect(screen.queryByText('Nav content')).toBeNull();
        });
    });

    describe('toggle control a11y', () => {
        it('names the toggle "close" and marks it expanded while open', () => {
            renderNav(true, true);
            const toggle = screen.getByRole('button', { name: 'Seitennavigation schließen' });
            expect(toggle.getAttribute('aria-expanded')).toBe('true');
        });

        it('names the toggle "open" and marks it collapsed while closed', () => {
            renderNav(true, false);
            const toggle = screen.getByRole('button', { name: 'Seitennavigation öffnen' });
            expect(toggle.getAttribute('aria-expanded')).toBe('false');
        });
    });

    it('has no axe violations', async () => {
        renderNav(true, true);
        await expectNoViolations(screen.getByRole('navigation'));
    });
});
