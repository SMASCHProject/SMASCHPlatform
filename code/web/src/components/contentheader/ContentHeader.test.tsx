import { useRouter } from 'next/navigation';
import { renderWithProviders, screen, userEvent, expectNoViolations } from '../../tests';
import { ContentHeader } from './ContentHeader';

// The page header behind 13 routes. Its a11y invariant: the title is *always* an h1, at every
// breakpoint (the three size variants are the same heading, so the level must not follow the
// breakpoint). The back button optionally guards navigation behind a confirm() dialog.

const mockBack = jest.fn();
jest.mocked(useRouter).mockReturnValue({ back: mockBack } as never);

describe('ContentHeader', () => {
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<ContentHeader title='Meine Schule' />);
        await expectNoViolations(container);
    });

    it('always renders the title as an h1', () => {
        renderWithProviders(<ContentHeader title='Meine Schule' />);
        const heading = screen.getByRole('heading', { level: 1 });
        expect(heading).toHaveTextContent('Meine Schule');
    });

    it('renders additional elements', () => {
        renderWithProviders(
            <ContentHeader title='Titel' additionalElements={[<span key='a'>Extra</span>]} />
        );
        expect(screen.getByText('Extra')).toBeInTheDocument();
    });

    it('falls back to router.back when no onGoBack is given', async () => {
        renderWithProviders(<ContentHeader title='Titel' hasBackButton />);
        await userEvent.click(screen.getByRole('button', { name: /Zurück/ }));
        expect(mockBack).toHaveBeenCalledTimes(1);
    });

    it('calls onGoBack instead of the router when provided', async () => {
        const onGoBack = jest.fn();
        renderWithProviders(<ContentHeader title='Titel' hasBackButton onGoBack={onGoBack} />);
        await userEvent.click(screen.getByRole('button', { name: /Zurück/ }));
        expect(onGoBack).toHaveBeenCalledTimes(1);
    });

    it('confirms before navigating when a warning is set', async () => {
        const onGoBack = jest.fn();
        const confirmSpy = jest.spyOn(window, 'confirm').mockReturnValue(false);
        renderWithProviders(
            <ContentHeader
                title='Titel'
                hasBackButton
                goBackWarning='Ungespeicherte Änderungen verwerfen?'
                onGoBack={onGoBack}
            />
        );

        await userEvent.click(screen.getByRole('button', { name: /Zurück/ }));
        expect(confirmSpy).toHaveBeenCalledWith('Ungespeicherte Änderungen verwerfen?');
        expect(onGoBack).not.toHaveBeenCalled();

        confirmSpy.mockRestore();
    });

    it('attaches and cleans up the scroll listener only when sticky', () => {
        const addSpy = jest.spyOn(window, 'addEventListener');
        const removeSpy = jest.spyOn(window, 'removeEventListener');

        const { unmount } = renderWithProviders(<ContentHeader title='Titel' isSticky />);
        expect(addSpy).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true });

        unmount();
        expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));

        addSpy.mockRestore();
        removeSpy.mockRestore();
    });
});
