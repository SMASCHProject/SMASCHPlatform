import { de } from '../../../../dictionaries/de';
import { expectNoViolations, renderWithProviders, screen } from '../../../../tests';
import { fetchAndTranslateLanguages } from '../../../../utils/translate';
import TranslateOptionsModal from './TranslateOptionsModal';

jest.mock('../../../../utils/translate', () => ({
    fetchAndTranslateLanguages: jest.fn()
}));

const renderModal = async () => {
    renderWithProviders(<TranslateOptionsModal isOpen close={jest.fn()} />);
    // The languages load in an effect; wait for the selected one to show.
    await screen.findByText('Deutsch');
};

describe('TranslateOptionsModal', () => {
    beforeEach(() => {
        jest.mocked(fetchAndTranslateLanguages).mockClear();
        jest.mocked(fetchAndTranslateLanguages).mockResolvedValue({
            translatedLanguages: [
                { code: 'DE', name: 'Deutsch' },
                { code: 'EN', name: 'Englisch' }
            ]
        } as Awaited<ReturnType<typeof fetchAndTranslateLanguages>>);
    });

    /**
     * The modal is mounted on every page, also before login, where the language list fails
     * without a session. It only loads once opened.
     */
    it('does not load the languages while closed', () => {
        renderWithProviders(<TranslateOptionsModal isOpen={false} close={jest.fn()} />);

        expect(fetchAndTranslateLanguages).not.toHaveBeenCalled();
    });

    it('has no axe violations', async () => {
        await renderModal();

        // Renders through a portal; scoped to the dialog, see ModalDialog.test.tsx.
        await expectNoViolations(screen.getByRole('dialog'));
    });

    /**
     * The select takes its name from the visible instruction above it. A `labelId` pointing at
     * no element left the combobox unnamed.
     */
    it('names the language select after the visible instruction', async () => {
        await renderModal();

        expect(
            screen.getByRole('combobox', { name: new RegExp(de.general.translate_content) })
        ).toBeInTheDocument();
    });
});
