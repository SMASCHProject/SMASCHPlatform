import { ReactElement } from 'react';
import { renderWithProviders, screen } from '../tests';
import { ArrowButton, ArrowDirection } from '../components/buttons/arrow-button/ArrowButton';
import { ProtopracticeCardContainer } from '../components/protopractice-card/styles';
import { LinkOverlay } from './common-styles';
import { Body1Bold, H2, H5, H6 } from './common-typography';

/**
 * Locks down the basis of the heading semantics: the typography components inherit from MUI
 * Typography and render a <p> without `component`. The level therefore comes from `component` at
 * every call site -- were that prop to get lost, the app would again have no headings at all,
 * without anything looking broken.
 */
const renderWithTheme = (ui: ReactElement) => renderWithProviders(ui);

describe('Heading semantics of the typography components', () => {
    it('renders a <p> without component -- the MUI default', () => {
        renderWithTheme(<H5>Without a level</H5>);
        expect(screen.queryByRole('heading')).toBeNull();
        expect(screen.getByText('Without a level').tagName).toBe('P');
    });

    it('turns H2 with component=h1 into a level 1 heading', () => {
        renderWithTheme(<H2 component='h1'>Page title</H2>);
        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Page title');
    });

    it('turns H6 with component=h3 into a level 3 heading', () => {
        renderWithTheme(<H6 component='h3'>Section</H6>);
        expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('Section');
    });

    it('keeps the Typography props sx and noWrap despite component', () => {
        renderWithTheme(
            <H5 component='h2' noWrap sx={{ color: 'rgb(1, 2, 3)' }}>
                With props
            </H5>
        );
        const heading = screen.getByRole('heading', { level: 2 });
        const style = getComputedStyle(heading);
        expect(style.color).toBe('rgb(1, 2, 3)');
        // In MUI, noWrap sets text-overflow: ellipsis -- proof that Typography still renders
        expect(style.textOverflow).toBe('ellipsis');
    });

    it('applies to Body1Bold as well, which serves as a card title', () => {
        renderWithTheme(<Body1Bold component='h3'>Card title</Body1Bold>);
        expect(screen.getByRole('heading', { level: 3 })).not.toBeNull();
    });
});

/**
 * The cards are made up of three parts: the container as an <article>, the title as a heading, and
 * inside it a LinkOverlay that covers the whole card. Together that yields exactly one tab stop
 * whose accessible name is the card title. The containers used to carry an onClick and were not
 * reachable by keyboard at all.
 */
describe('Card composition of article, heading and overlay link', () => {
    // The real container from ProtopracticeCard, not a rebuild.
    const renderCard = () =>
        renderWithTheme(
            <ProtopracticeCardContainer component='article'>
                <H6 component='h3'>
                    <LinkOverlay href='/protopractices/abc'>My protopractice</LinkOverlay>
                </H6>
            </ProtopracticeCardContainer>
        );

    it('renders the container as an <article>', () => {
        renderCard();
        expect(screen.getByRole('article')).not.toBeNull();
    });

    it('keeps the heading -- a <button> would not be allowed to contain one', () => {
        renderCard();
        expect(screen.getByRole('heading', { level: 3 }).textContent).toBe('My protopractice');
    });

    it('produces exactly one link, named after the card title', () => {
        renderCard();
        const links = screen.getAllByRole('link');
        expect(links).toHaveLength(1);
        expect(links[0].getAttribute('href')).toBe('/protopractices/abc');
        // The accessible name is the title, not the card's entire content
        expect(links[0].textContent).toBe('My protopractice');
    });
});

/**
 * Between the aria-label prop and the <button> in the DOM sit four styled components
 * (ArrowButton -> StyledArrowButton -> IconButton -> StyledIconButton), two of them with
 * shouldForwardProps. If one of them filters, the button stays unnamed without anything visibly
 * breaking.
 */
describe('aria-label through the button chain', () => {
    it('reaches the ArrowButton as its accessible name', () => {
        renderWithTheme(<ArrowButton direction={ArrowDirection.left} aria-label='Previous item' />);
        expect(screen.getByRole('button', { name: 'Previous item' })).not.toBeNull();
    });
});
