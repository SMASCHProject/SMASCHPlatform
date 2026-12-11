import { renderWithProviders, screen, expectNoViolations } from '../../tests';
import { School } from '../../types/School';
import { PrivacyLevel } from '../../types/User';
import { SchoolCard } from './SchoolCard';

const school: School = {
    id: 1,
    documentId: 'school-1',
    name: 'Gesamtschule Beispielstadt',
    city: 'Beispielstadt',
    country: 'Deutschland',
    profileVisibility: PrivacyLevel.Everybody,
    galleryImages: [],
    interests: [],
    members: [],
    spokenLanguages: [],
    tandemSchools: [],
    vision: { text: 'Gemeinsam lernen.' }
};

const renderCard = (headingLevel: 2 | 3 | 4 = 3) =>
    renderWithProviders(<SchoolCard school={school} headingLevel={headingLevel} />);

describe('SchoolCard', () => {
    it('has no axe violations', async () => {
        const { container } = renderCard();
        await expectNoViolations(container);
    });

    /**
     * The card is made clickable by a LinkOverlay inside its heading, not by turning the card
     * itself into a button -- a button may not contain a heading. What this buys is a single tab
     * stop whose accessible name is the school name; were the overlay moved out of the heading,
     * the tab stop would survive but lose its name.
     */
    it('is one tab stop named after the school', () => {
        renderCard();

        const link = screen.getByRole('link', { name: 'Gesamtschule Beispielstadt' });
        expect(link.closest('h3')).not.toBeNull();
    });

    /**
     * The level belongs to the location, not to the card: the same card sits under a section
     * heading on the overview and one level deeper on a detail page.
     */
    it('renders its heading at the level it is given', () => {
        renderCard(4);

        expect(screen.getByRole('heading', { level: 4, name: 'Gesamtschule Beispielstadt' })).not.toBeNull();
    });

    /**
     * Without a gallery image the card shows a placeholder icon. It carries no information the
     * school name does not already give, so it stays out of the accessibility tree entirely.
     */
    it('keeps the decorative placeholder out of the accessibility tree', () => {
        const { container } = renderCard();

        expect(screen.queryByRole('img')).toBeNull();
        expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
    });
});
