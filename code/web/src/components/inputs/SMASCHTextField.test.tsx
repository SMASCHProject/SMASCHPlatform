import { fireEvent, renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { SMASCHTextField } from './SMASCHTextField';

// The base text field behind 23 usages -- it owns the app-wide form-error UX contract: the error
// state only appears after the user leaves a *non-empty* field (`isDirty && !isValid && !isEmpty`),
// errorText then wins over helperText, and the char counter fills the helper slot when nothing else
// claims it. Getting this wrong either nags on an untouched field or hides a real validation error.

describe('SMASCHTextField', () => {
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<SMASCHTextField labelText='Name' />);
        await expectNoViolations(container);
    });

    it('does not show the error before the field is blurred', () => {
        renderWithProviders(
            <SMASCHTextField
                labelText='Name'
                value='abc'
                isValid={false}
                errorText='Ungültig'
                onChange={() => {}}
            />
        );
        expect(screen.queryByText('Ungültig')).toBeNull();
    });

    it('shows the error only after a non-empty blur', () => {
        renderWithProviders(
            <SMASCHTextField
                labelText='Name'
                value='abc'
                isValid={false}
                errorText='Ungültig'
                onChange={() => {}}
            />
        );
        fireEvent.blur(screen.getByLabelText('Name'));
        expect(screen.getByText('Ungültig')).toBeInTheDocument();
    });

    it('stays clean when an empty field is blurred', () => {
        renderWithProviders(
            <SMASCHTextField
                labelText='Name'
                value=''
                isValid={false}
                errorText='Ungültig'
                helperText='Hinweis'
                onChange={() => {}}
            />
        );
        fireEvent.blur(screen.getByLabelText('Name'));
        expect(screen.queryByText('Ungültig')).toBeNull();
        expect(screen.getByText('Hinweis')).toBeInTheDocument();
    });

    it('prefers errorText over helperText in the error state', () => {
        renderWithProviders(
            <SMASCHTextField
                labelText='Name'
                value='abc'
                isValid={false}
                helperText='Hinweis'
                errorText='Ungültig'
                onChange={() => {}}
            />
        );
        fireEvent.blur(screen.getByLabelText('Name'));
        expect(screen.getByText('Ungültig')).toBeInTheDocument();
        expect(screen.queryByText('Hinweis')).toBeNull();
    });

    it('shows the character counter when no helper/error text is set', () => {
        renderWithProviders(
            <SMASCHTextField
                labelText='Name'
                value='abc'
                allowedCharacters={10}
                onChange={() => {}}
            />
        );
        expect(screen.getByText('3/10 Zeichen')).toBeInTheDocument();
    });

    it('counts zero characters for a non-string value', () => {
        renderWithProviders(
            <SMASCHTextField
                labelText='Alter'
                value={5}
                allowedCharacters={10}
                onChange={() => {}}
            />
        );
        expect(screen.getByText('0/10 Zeichen')).toBeInTheDocument();
    });

    it('renders a clear adornment that calls onClear', async () => {
        const onClear = jest.fn();
        renderWithProviders(
            <SMASCHTextField labelText='Name' value='abc' onClear={onClear} onChange={() => {}} />
        );
        await userEvent.click(screen.getByRole('button', { name: 'Eingabe löschen' }));
        expect(onClear).toHaveBeenCalledTimes(1);
    });

    it('suppresses the placeholder when a tooltip is set', () => {
        renderWithProviders(
            <SMASCHTextField labelText='Name' placeholder='Platzhalter' tooltip='Erklärung' />
        );
        expect(screen.getByRole('textbox')).not.toHaveAttribute('placeholder');
    });
});
