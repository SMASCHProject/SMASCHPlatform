import { renderWithProviders, screen, expectNoViolations } from '../../../../tests';
import { PrivacyLevel } from '../../../../types';
import { PrivacySection } from './PrivacySection';

const renderSection = () =>
    renderWithProviders(
        <PrivacySection
            form={{
                profileVisibility: { value: PrivacyLevel.School },
                allowedToContact: { value: PrivacyLevel.School }
            }}
            updateForm={jest.fn()}
        />
    );

describe('PrivacySection', () => {
    it('has no axe violations', async () => {
        const { container } = renderSection();
        await expectNoViolations(container);
    });

    /**
     * The regression this guards against: both groups were plain `role='radiogroup'` with no name
     * at all, and their options are word for word identical -- "school", "school and tandem",
     * "everybody". A screen reader user heard the same four choices twice with nothing to say
     * whether they were setting profile visibility or who may email them.
     *
     * Note that axe does not catch this: an unnamed radiogroup breaks no axe rule, so the suite
     * stayed green while the groups were anonymous. Hence the explicit assertion on the name.
     */
    it('names both radio groups after their visible heading', () => {
        renderSection();

        const groups = screen.getAllByRole('radiogroup');
        expect(groups).toHaveLength(2);

        expect(
            screen.getByRole('radiogroup', { name: 'Dein Profil ist sichtbar für' })
        ).not.toBeNull();
        expect(
            screen.getByRole('radiogroup', { name: 'Du kannst per E-Mail kontaktiert werden von' })
        ).not.toBeNull();
    });

    /**
     * The name has to be the visible text itself, not a copy of it in an aria-label -- an
     * accessible name may never override what is on screen (WCAG 2.5.3).
     */
    it('references the visible text rather than duplicating it', () => {
        renderSection();

        for (const group of screen.getAllByRole('radiogroup')) {
            expect(group.getAttribute('aria-label')).toBeNull();

            const labelId = group.getAttribute('aria-labelledby');
            expect(labelId).not.toBeNull();
            expect(document.getElementById(labelId as string)?.textContent).not.toBe('');
        }
    });
});
