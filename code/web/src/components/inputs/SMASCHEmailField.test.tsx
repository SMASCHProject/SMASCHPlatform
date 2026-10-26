import { useState } from 'react';
import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { SMASCHEmailField } from './SMASCHEmailField';

// A chip-based email input. The logic worth locking down: a valid address is committed on Space and
// on blur, an invalid one surfaces the error text instead of being added, duplicates are ignored,
// and a chip's delete removes exactly that address. A regression silently swallows or duplicates an
// invited address.

const Harness = () => {
    const [emails, setEmails] = useState<string[]>([]);
    return (
        <SMASCHEmailField
            label='E-Mails'
            emails={emails}
            setEmails={setEmails}
            errorText='Ungültige E-Mail'
        />
    );
};

describe('SMASCHEmailField', () => {
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<Harness />);
        await expectNoViolations(container);
    });

    it('adds a valid address on Space', async () => {
        renderWithProviders(<Harness />);
        await userEvent.type(screen.getByRole('combobox'), 'anna@example.de ');
        expect(screen.getByText('anna@example.de')).toBeInTheDocument();
    });

    it('adds a valid address on blur', async () => {
        renderWithProviders(<Harness />);
        const input = screen.getByRole('combobox');
        await userEvent.type(input, 'bea@example.de');
        await userEvent.tab();
        expect(screen.getByText('bea@example.de')).toBeInTheDocument();
    });

    it('surfaces the error text for an invalid address and does not add it', async () => {
        renderWithProviders(<Harness />);
        await userEvent.type(screen.getByRole('combobox'), 'not-an-email ');
        expect(screen.getByText('Ungültige E-Mail')).toBeInTheDocument();
        expect(screen.queryByText('not-an-email')).toBeNull();
    });

    it('ignores a duplicate address', async () => {
        renderWithProviders(<Harness />);
        const input = screen.getByRole('combobox');
        await userEvent.type(input, 'anna@example.de ');
        await userEvent.type(input, 'anna@example.de ');
        expect(screen.getAllByText('anna@example.de')).toHaveLength(1);
    });

    it('removes a chip on delete', async () => {
        renderWithProviders(<Harness />);
        await userEvent.type(screen.getByRole('combobox'), 'anna@example.de ');
        await userEvent.click(screen.getByTestId('CancelIcon'));
        expect(screen.queryByText('anna@example.de')).toBeNull();
    });
});
