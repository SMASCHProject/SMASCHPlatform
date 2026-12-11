// The section fetches languages on mount; an unmocked call would leave a pending promise and
// nothing here depends on the result.
jest.mock('../../../../api/languages/fetchLanguages', () => ({
    fetchLanguages: jest.fn(() => Promise.resolve({ languages: [] }))
}));

import { act, renderWithProviders, screen, expectNoViolations } from '../../../../tests';
import { PrivacyLevel } from '../../../../types';
import { PupilCount } from '../../../../types/School';
import { Form } from '../../types';
import { GeneralSection } from './GeneralSection';

const form = {
    pupilCount: { value: PupilCount.P0To50 },
    pupilMinAge: { value: 6 },
    pupilMaxAge: { value: 18 },
    website: { value: 'https://example.org' },
    spokenLanguages: { value: [] },
    profileVisibility: { value: PrivacyLevel.School }
} as unknown as Form;

// The on-mount fetchLanguages().then(setState) resolves after render() returns. Flushing it inside
// act() keeps the state update (and the FormControl re-renders it triggers) from warning later.
const renderSection = async () => {
    const result = renderWithProviders(<GeneralSection form={form} updateForm={jest.fn()} />);
    await act(async () => {});
    return result;
};

describe('GeneralSection', () => {
    it('has no axe violations', async () => {
        const { container } = await renderSection();
        await expectNoViolations(container);
    });

    /**
     * Same gap as in PrivacySection: the visibility radio group had no name, so its options were
     * announced with nothing to say what they applied to. The visible hint above it is the name.
     * Axe does not flag an unnamed radiogroup, which is why this is asserted directly.
     */
    it('names the visibility radio group after its visible hint', async () => {
        await renderSection();

        const group = screen.getByRole('radiogroup', { name: 'Partnerprofil ist sichtbar für' });
        expect(group.getAttribute('aria-label')).toBeNull();
    });
});
