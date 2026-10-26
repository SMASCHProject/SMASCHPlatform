import { fireEvent, renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { SMASCHAutocomplete } from './SMASCHAutocomplete';

// A multi-select chip input. The critical wiring: pressing Enter to add a free-solo value must
// stopPropagation so it does not also submit/close a surrounding dialog, duplicates are rejected,
// and deleting a chip reports the reduced value. isOptionEqualToValue compares by id.

const setup = (value: string[] = [], onChange = jest.fn(), extraProps = {}) => {
    const utils = renderWithProviders(
        <SMASCHAutocomplete<string>
            ariaLabel='Schlagworte'
            label='Schlagworte'
            name='tags'
            freeSolo
            options={[]}
            value={value}
            onChange={onChange}
            getOptionId={(o) => o}
            getOptionLabel={(o) => o}
            {...extraProps}
        />
    );
    return { ...utils, onChange };
};

describe('SMASCHAutocomplete', () => {
    it('has no axe violations', async () => {
        const { container } = setup();
        await expectNoViolations(container);
    });

    it('adds a free-solo value on Enter', async () => {
        const { onChange } = setup([]);
        await userEvent.type(screen.getByRole('combobox'), 'neu{Enter}');
        expect(onChange).toHaveBeenCalledWith('tags', ['neu']);
    });

    it('stops Enter from propagating to a surrounding dialog', () => {
        const parentKeyDown = jest.fn();
        renderWithProviders(
            // Test scaffolding standing in for a surrounding dialog, not production markup.
            // eslint-disable-next-line jsx-a11y/no-static-element-interactions
            <div onKeyDown={parentKeyDown}>
                <SMASCHAutocomplete<string>
                    ariaLabel='Schlagworte'
                    label='Schlagworte'
                    name='tags'
                    freeSolo
                    options={[]}
                    value={[]}
                    onChange={jest.fn()}
                    getOptionId={(o) => o}
                    getOptionLabel={(o) => o}
                />
            </div>
        );
        const input = screen.getByRole('combobox');
        fireEvent.change(input, { target: { value: 'neu' } });
        fireEvent.keyDown(input, { key: 'Enter' });
        expect(parentKeyDown).not.toHaveBeenCalled();
    });

    it('rejects a duplicate value', async () => {
        const { onChange } = setup(['neu']);
        await userEvent.type(screen.getByRole('combobox'), 'neu{Enter}');
        expect(onChange).not.toHaveBeenCalled();
    });

    it('reports the reduced value when a chip is deleted', async () => {
        const { onChange } = setup(['a', 'b']);
        await userEvent.click(screen.getAllByTestId('CancelIcon')[0]);
        expect(onChange).toHaveBeenCalledWith('tags', ['b']);
    });
});
