import { renderWithProviders, screen, userEvent } from '../../../tests';
import { LoginType } from '../select-card/tiles/LoginScreenSelectCardRoleTiles';
import { LoginCard } from './LoginCard';

describe('LoginCard', () => {
    /**
     * An address copied from a terminal or a mail often carries spaces. Untrimmed, it failed the
     * email check ("Keine gültige E-Mail Adresse") although the address itself was right.
     */
    it('accepts an email with surrounding spaces and logs in with the trimmed address', async () => {
        const user = userEvent.setup();
        const onLogin = jest.fn().mockResolvedValue(undefined);
        renderWithProviders(<LoginCard type={LoginType.Teacher} onLogin={onLogin} />);

        await user.type(screen.getAllByRole('textbox')[0], ' mira.holler@example.org  ');
        await user.type(screen.getByPlaceholderText('Passwort'), 'smasch-demo');
        await user.click(screen.getByRole('button', { name: 'Einloggen' }));

        expect(onLogin).toHaveBeenCalledWith('mira.holler@example.org', 'smasch-demo');
    });

    it('keeps spaces inside a group name and trims it on login', async () => {
        const user = userEvent.setup();
        const onLogin = jest.fn().mockResolvedValue(undefined);
        renderWithProviders(<LoginCard type={LoginType.Group} onLogin={onLogin} />);

        await user.type(screen.getAllByRole('textbox')[0], 'Arbeitsgruppe Alpha ');
        await user.type(screen.getByPlaceholderText('Passwort'), 'smasch-demo');
        await user.click(screen.getByRole('button', { name: 'Einloggen' }));

        expect(onLogin).toHaveBeenCalledWith('Arbeitsgruppe Alpha', 'smasch-demo');
    });
});
