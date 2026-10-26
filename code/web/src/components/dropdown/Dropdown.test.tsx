import { renderWithProviders, screen, expectNoViolations } from '../../tests';
import { Dropdown } from './Dropdown';

const renderDropdown = () =>
    renderWithProviders(
        <Dropdown
            ariaLabel='Sortierung'
            initialValue='name'
            options={[
                { value: 'name', displayText: 'Name' },
                { value: 'date', displayText: 'Datum' }
            ]}
        />
    );

describe('Dropdown', () => {
    it('has no axe violations', async () => {
        const { container } = renderDropdown();
        await expectNoViolations(container);
    });

    /**
     * The regression this guards against: `ariaLabel` was handed to the styled Select as a plain
     * `aria-label`, and MUI put it on the wrapping div. The div has no role, so the attribute was
     * prohibited there and ignored -- while the element that actually carries `role='combobox'`
     * kept no name at all. Both dropdowns in the app were announced as a bare "combobox" even
     * though the mandatory prop was set at every usage. Axe reported this as two serious
     * violations, `aria-input-field-name` and `aria-prohibited-attr`.
     */
    it('names the combobox itself, not the wrapper', () => {
        const { container } = renderDropdown();

        expect(screen.getByRole('combobox', { name: 'Sortierung' })).not.toBeNull();
        expect(container.firstElementChild?.getAttribute('aria-label')).toBeNull();
    });
});
