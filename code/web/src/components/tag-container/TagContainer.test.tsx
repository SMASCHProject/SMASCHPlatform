import { renderWithProviders, screen, expectNoViolations } from '../../tests';
import { TagContainer, Tag } from './TagContainer';

// Packs chips into rows and, when a row limit is set, collapses the overflow into a "+N" chip. The
// packing math relies on canvas text measurement and the measured container width -- neither of
// which jsdom provides -- so both are stubbed deterministically here (each char = 10px). Pins the
// "everything fits", "overflow -> +N" and infinite-loop-guard behaviours.

let mockContainerWidth = 1000;
jest.mock('../../hooks', () => ({
    ...jest.requireActual('../../hooks'),
    useComponentSize: () => [{ width: mockContainerWidth, height: 40 }, jest.fn()]
}));

const tags = (titles: string[]): Tag[] => titles.map((title) => ({ title }));

let getContextSpy: jest.SpyInstance;

beforeAll(() => {
    // Deterministic text width: 10px per character.
    getContextSpy = jest
        .spyOn(HTMLCanvasElement.prototype, 'getContext')
        .mockReturnValue({ measureText: (t: string) => ({ width: t.length * 10 }), font: '' } as never);
});

afterAll(() => getContextSpy.mockRestore());

beforeEach(() => {
    mockContainerWidth = 1000;
});

describe('TagContainer', () => {
    it('has no axe violations', async () => {
        const { container } = renderWithProviders(<TagContainer tags={tags(['Aaaa', 'Bbbb'])} />);
        await expectNoViolations(container);
    });

    it('renders every tag when they all fit', () => {
        renderWithProviders(<TagContainer tags={tags(['Aaaa', 'Bbbb', 'Cccc'])} />);
        expect(screen.getByText('Aaaa')).toBeInTheDocument();
        expect(screen.getByText('Bbbb')).toBeInTheDocument();
        expect(screen.getByText('Cccc')).toBeInTheDocument();
        expect(screen.queryByText(/^\+/)).toBeNull();
    });

    it('collapses overflow into a +N chip within a single row', () => {
        mockContainerWidth = 180;
        renderWithProviders(
            <TagContainer rows={1} tags={tags(['Aaaa', 'Bbbb', 'Cccc', 'Dddd'])} />
        );
        expect(screen.getByText('Aaaa')).toBeInTheDocument();
        expect(screen.getByText('+ 3')).toBeInTheDocument();
        expect(screen.queryByText('Dddd')).toBeNull();
    });

    it('terminates (does not hang) when the container has no width', () => {
        mockContainerWidth = 0;
        renderWithProviders(<TagContainer tags={tags(['Aaaa', 'Bbbb', 'Cccc'])} />);
        expect(screen.queryByText('Aaaa')).toBeNull();
    });
});
