import { changeUserPassword } from '../../../../api/users/updateUser';
import { expectNoViolations, renderWithProviders, screen, userEvent } from '../../../../tests';
import { ChangePasswordModal } from './ChangePasswordModal';

// Auth-critical change-password form. It maps the API's error codes onto the right field
// (WrongPassword -> old, SamePassword / DifferentNewPasswords -> new), keeps submit disabled until
// every mandatory field is filled, and swaps to a success view. A regression mislabels which
// password was wrong or lets an incomplete form submit.

jest.mock('../../../../api/users/updateUser', () => ({ changeUserPassword: jest.fn() }));
const mockChange = jest.mocked(changeUserPassword);

const STRONG = 'Abcdefgh1!';

// Queried by the visible label: the three fields differ only by it, so this also proves each
// input carries its own accessible name. All three are required, so the label ends in " *".
const passwordInput = (label: string) => screen.getByLabelText(`${label} *`);

const fillForm = async (newAgain: string = STRONG) => {
    await userEvent.type(passwordInput('Aktuelles Passwort'), 'OldPass1!');
    await userEvent.type(passwordInput('Neues Passwort'), STRONG);
    await userEvent.type(passwordInput('Neues Passwort wiederholen'), newAgain);
};

const submitButton = () => screen.getByRole('button', { name: 'Passwort ändern' });

describe('ChangePasswordModal', () => {
    beforeEach(() => mockChange.mockResolvedValue({} as never));

    it('has no axe violations', async () => {
        renderWithProviders(<ChangePasswordModal isOpen close={jest.fn()} />);
        // The modal renders through a portal, so scope axe to the dialog rather than the container.
        await expectNoViolations(screen.getByRole('dialog'));
    });

    it('keeps submit disabled until every mandatory field is filled', () => {
        renderWithProviders(<ChangePasswordModal isOpen close={jest.fn()} />);
        expect(submitButton()).toBeDisabled();
    });

    it('submits the three passwords once the form is complete', async () => {
        renderWithProviders(<ChangePasswordModal isOpen close={jest.fn()} />);
        await fillForm();
        expect(submitButton()).toBeEnabled();

        await userEvent.click(submitButton());
        expect(mockChange).toHaveBeenCalledWith('OldPass1!', STRONG, STRONG);
    });

    it('maps a WrongPassword error onto the old-password field', async () => {
        mockChange.mockResolvedValue({ error: 'wrong_pw' } as never);
        renderWithProviders(<ChangePasswordModal isOpen close={jest.fn()} />);
        await fillForm();
        await userEvent.click(submitButton());
        expect(await screen.findByText('Das eingegebene Passwort ist falsch.')).toBeInTheDocument();
    });

    it('maps a SamePassword error onto the new-password field', async () => {
        mockChange.mockResolvedValue({ error: 'same_pw' } as never);
        renderWithProviders(<ChangePasswordModal isOpen close={jest.fn()} />);
        await fillForm();
        await userEvent.click(submitButton());
        expect(
            await screen.findByText('Das neue Passwort muss sich vom alten unterscheiden.')
        ).toBeInTheDocument();
    });

    it('shows the success view after a successful change', async () => {
        renderWithProviders(<ChangePasswordModal isOpen close={jest.fn()} />);
        await fillForm();
        await userEvent.click(submitButton());
        expect(await screen.findByText('Passwort aktualisiert')).toBeInTheDocument();
    });
});
