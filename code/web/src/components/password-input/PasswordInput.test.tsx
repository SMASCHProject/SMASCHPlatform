import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { PasswordInput } from './PasswordInput';

// The password field used across the auth forms. Its a11y contract is the visibility toggle: the
// button must carry `aria-pressed` reflecting whether the password is currently shown, otherwise a
// screen reader announces the same button identically on every press. The toggle also flips the
// input type between password and text.

describe('PasswordInput', () => {
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<PasswordInput />);
        await expectNoViolations(container);
    });

    it('starts masked with the toggle not pressed', () => {
        renderWithProviders(<PasswordInput />);
        expect(screen.getByLabelText('Passwort')).toHaveAttribute('type', 'password');
        expect(
            screen.getByRole('button', { name: 'Passwort anzeigen oder verbergen' })
        ).toHaveAttribute('aria-pressed', 'false');
    });

    it('reveals the password and reflects the state on the toggle', async () => {
        renderWithProviders(<PasswordInput />);
        const toggle = screen.getByRole('button', { name: 'Passwort anzeigen oder verbergen' });

        await userEvent.click(toggle);

        expect(screen.getByLabelText('Passwort')).toHaveAttribute('type', 'text');
        expect(toggle).toHaveAttribute('aria-pressed', 'true');
    });
});
