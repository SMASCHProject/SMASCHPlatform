import { Dashboard, DashboardOutlined } from '@mui/icons-material';
import { renderWithProviders, screen, expectNoViolations } from '../../../tests';
import { BigSidenavItem } from './BigSidenavItem';

/**
 * The expanded navigation entry shows both an icon and a visible label, so nothing about it looks
 * like a regression at a glance: `aria-current` marks the page currently shown (sighted users see
 * the fill colour instead), and the icon is meant to swap to its filled variant when selected. Both
 * are easy to silently break while touching the shared BigSidenavItem/SmallSidenavItem pair.
 */
const renderItem = (isSelected: boolean, onClick = jest.fn()) => {
    const result = renderWithProviders(
        <BigSidenavItem
            icon={<DashboardOutlined />}
            selectedIcon={<Dashboard />}
            title='Dashboard'
            isSelected={isSelected}
            handleOnClick={onClick}
        />
    );
    return { ...result, onClick };
};

describe('BigSidenavItem', () => {
    it('marks the selected entry with aria-current, which colour alone cannot convey', () => {
        renderItem(true);
        expect(screen.getByRole('button', { name: 'Dashboard' }).getAttribute('aria-current')).toBe(
            'page'
        );
    });

    it('leaves aria-current off entries that are not selected', () => {
        renderItem(false);
        expect(
            screen.getByRole('button', { name: 'Dashboard' }).getAttribute('aria-current')
        ).toBeNull();
    });

    it('swaps to the filled icon when selected', () => {
        renderItem(true);
        expect(screen.getByTestId('DashboardIcon')).not.toBeNull();
        expect(screen.queryByTestId('DashboardOutlinedIcon')).toBeNull();
    });

    it('shows the outlined icon when not selected', () => {
        renderItem(false);
        expect(screen.getByTestId('DashboardOutlinedIcon')).not.toBeNull();
        expect(screen.queryByTestId('DashboardIcon')).toBeNull();
    });

    it('has no axe violations', async () => {
        const { container } = renderItem(false);
        await expectNoViolations(container);
    });
});
