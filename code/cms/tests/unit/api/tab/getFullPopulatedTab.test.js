const { TAB_POPULATE } = require('../../../../src/api/tab/helpers/getFullPopulatedTab');

describe('TAB_POPULATE', () => {
    const contentPaths = TAB_POPULATE.filter((p) => !p.startsWith('localizations'));
    const localizedPaths = TAB_POPULATE.filter((p) => p.startsWith('localizations.'));

    it('mirrors every content path onto the localizations branch', () => {
        const missing = contentPaths.filter((p) => !localizedPaths.includes(`localizations.${p}`));

        expect(missing).toEqual([]);
    });

    it('adds no localized path without a content counterpart', () => {
        const orphans = localizedPaths.filter(
            (p) => !contentPaths.includes(p.replace(/^localizations\./, ''))
        );

        expect(orphans).toEqual([]);
    });

    it('includes the localizations relation itself', () => {
        expect(TAB_POPULATE).toContain('localizations');
    });

    it('contains no duplicates', () => {
        expect(TAB_POPULATE).toHaveLength(new Set(TAB_POPULATE).size);
    });

    // These were missing before and caused data loss when copying a template: a 360 video
    // block lost its (required) video, meetings lost their texts, post-its lost theirs.
    it.each([
        'content.video',
        'content.poster',
        'content.meetingContainer.meetings.meetingTitle',
        'content.meetingContainer.meetings.meetingDescription',
        'content.meetingContainer.meetings.additionalInformation',
        'content.postItContainer.postItSections.post_its.postItText'
    ])('populates %s so copies keep it', (path) => {
        expect(TAB_POPULATE).toContain(path);
    });

    // post-it images live in the scalar field `imageUrl`; there is no `image` relation.
    it('does not populate a non-existent post_its.image field', () => {
        expect(TAB_POPULATE).not.toContain('content.postItContainer.postItSections.post_its.image');
    });
});
