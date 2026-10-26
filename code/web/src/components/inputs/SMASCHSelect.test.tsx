import { renderWithProviders, screen, userEvent, within, expectNoViolations } from '../../tests';
import { SMASCHSelect } from './SMASCHSelect';

const options = [
    { value: 'grundschule', displayText: 'Grundschule' },
    { value: 'gesamtschule', displayText: 'Gesamtschule' }
];

const renderSelect = (props: Partial<React.ComponentProps<typeof SMASCHSelect>> = {}) =>
    // `value=''` keeps the select controlled with no selection so MUI doesn't warn about an
    // out-of-range `undefined` value -- irrelevant to what these tests exercise.
    renderWithProviders(<SMASCHSelect labelText='Schultyp' options={options} value='' {...props} />);

// MUI's outlined variant renders the label node twice: once in the real, accessible `<label>`
// and again -- `aria-hidden` -- inside the fieldset legend that cuts the notch for it. Resolving
// through the combobox's own `aria-labelledby` (rather than `getByText`) always lands on the
// former, so assertions about the label's content don't get tripped up by the duplicate.
const getAccessibleLabel = () => {
    const combobox = screen.getByRole('combobox');
    const labelId = combobox.getAttribute('aria-labelledby')?.split(' ')[0];
    return document.getElementById(labelId ?? '') as HTMLElement;
};

describe('SMASCHSelect', () => {
    it('has no axe violations', async () => {
        const { container } = renderSelect();
        await expectNoViolations(container);
    });

    /**
     * SMASCHSelect wraps MUI's Select with `TextFieldLabel` as its `label` node. MUI must still
     * be able to derive an accessible name for the combobox from that node -- if the wiring
     * broke, the control would render with an empty accessible name even though `labelText` is
     * set.
     */
    it('names the combobox from labelText', () => {
        renderSelect();

        expect(screen.getByRole('combobox', { name: 'Schultyp' })).not.toBeNull();
    });

    /**
     * `required` is forwarded from MUI's TextFieldProps straight through to TextFieldLabel, so
     * the shared asterisk contract has to survive the pass-through -- this is the only test that
     * exercises it on a real, rendered TextField rather than on TextFieldLabel in isolation.
     * Exactly one asterisk: TextFieldLabel owns the visual marker and MUI must not add a second.
     */
    it('shows the required asterisk in the label when required', () => {
        renderSelect({ required: true });

        expect(within(getAccessibleLabel()).getAllByText('*')).toHaveLength(1);
    });

    it('shows no asterisk when not required', () => {
        renderSelect();

        expect(within(getAccessibleLabel()).queryByText('*')).toBeNull();
    });

    /**
     * Regression lock: `required` used to be destructured out and forwarded only to the visual
     * asterisk, never to the control -- so a mandatory select carried no accessible required
     * signal at all (asterisk visible, but nothing for assistive tech). It now sets aria-required
     * on the combobox. The visual asterisk alone would violate the "asterisk is visual-only"
     * contract in TextFieldLabel.test.tsx.
     */
    it('marks the combobox as required for assistive tech when required', () => {
        renderSelect({ required: true });

        expect(screen.getByRole('combobox')).toHaveAttribute('aria-required', 'true');
    });

    it('does not mark the combobox as required when not required', () => {
        renderSelect();

        expect(screen.getByRole('combobox')).not.toHaveAttribute('aria-required', 'true');
    });

    // MUI renders the options into a portal (a Popover/Menu) only once the select is opened.
    it('renders every option once opened', async () => {
        const user = userEvent.setup();
        renderSelect();

        await user.click(screen.getByRole('combobox', { name: 'Schultyp' }));

        const listbox = screen.getByRole('listbox');
        expect(screen.getByRole('option', { name: 'Grundschule' })).not.toBeNull();
        expect(screen.getByRole('option', { name: 'Gesamtschule' })).not.toBeNull();
        expect(listbox.querySelectorAll('[role="option"]')).toHaveLength(2);
    });

    it('has no axe violations while the options are open', async () => {
        const user = userEvent.setup();
        renderSelect();

        await user.click(screen.getByRole('combobox', { name: 'Schultyp' }));

        // Scoped to the listbox, which -- like the options -- renders through a portal outside
        // the render container.
        await expectNoViolations(screen.getByRole('listbox'));
    });
});
