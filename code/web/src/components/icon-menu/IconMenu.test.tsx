import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { IconMenu } from './IconMenu';

const items = [
    { text: 'Bearbeiten', onClick: jest.fn() },
    { text: 'Löschen', onClick: jest.fn() }
];

const renderIconMenu = (menuItems = items) =>
    renderWithProviders(
        <IconMenu ariaLabel='Weitere Aktionen' items={menuItems} />
    );

describe('IconMenu', () => {
    it('has no axe violations', async () => {
        const { container } = renderIconMenu();
        await expectNoViolations(container);
    });

    /**
     * The button shows nothing but an icon, so `ariaLabel` is its only name. It is mandatory
     * because the three usages -- comment, protopractice and language menu -- mean different
     * things, and a shared default would be wrong in at least two of them.
     */
    it('names the icon-only button', () => {
        renderIconMenu();

        expect(screen.getByRole('button', { name: 'Weitere Aktionen' })).not.toBeNull();
    });

    it('announces that it opens a menu and whether it is open', async () => {
        renderIconMenu();
        const button = screen.getByRole('button', { name: 'Weitere Aktionen' });

        expect(button.getAttribute('aria-haspopup')).toBe('menu');
        expect(button.getAttribute('aria-expanded')).toBe('false');

        await userEvent.click(button);

        expect(button.getAttribute('aria-expanded')).toBe('true');
        expect(screen.getByRole('menu')).not.toBeNull();
    });

    it('has no axe violations while the menu is open', async () => {
        renderIconMenu();

        await userEvent.click(screen.getByRole('button', { name: 'Weitere Aktionen' }));

        // The menu renders through a portal, so it sits outside the render container. Scoped to
        // the menu rather than to the body, which would drag in axe's `region` rule.
        await expectNoViolations(screen.getByRole('menu'));
    });
});
