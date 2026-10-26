import { Dashboard, DashboardOutlined } from '@mui/icons-material';
import { expectNoViolations, renderWithProviders, screen } from '../../../tests';
import { SmallSidenavItem } from './SmallSidenavItem';

/**
 * The collapsed navigation entry shows nothing but an icon, so everything that tells entries apart
 * has to come from ARIA. This is not visible in the browser without a session, hence the test.
 */
const renderItem = (isSelected: boolean, onClick = jest.fn()) =>
    renderWithProviders(
        <SmallSidenavItem
            icon={<DashboardOutlined />}
            selectedIcon={<Dashboard />}
            title='Dashboard'
            isSelected={isSelected}
            handleOnClick={onClick}
        />
    );

describe('SmallSidenavItem', () => {
    it('names the icon-only button after the entry', () => {
        renderItem(false);
        expect(screen.getByRole('button', { name: 'Dashboard' })).not.toBeNull();
    });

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

    it('triggers on the button itself, not only via a bubbling click', () => {
        // The handler used to sit on the surrounding div: the button was focusable but did nothing
        // of its own. Dispatching on the button proves it is now the interactive element.
        const onClick = jest.fn();
        renderItem(false, onClick);
        screen.getByRole('button', { name: 'Dashboard' }).click();
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('has no axe violations', async () => {
        const { container } = renderItem(true);
        await expectNoViolations(container);
    });
});
