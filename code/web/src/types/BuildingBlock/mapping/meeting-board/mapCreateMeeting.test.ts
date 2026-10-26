import { MeetingForm } from '../../../../screens/protopractice-details/building-blocks/meeting-board/types';
import { User } from '../../../User';
import { MeetingType } from '../../domain/bb-meeting-board';
import { mapCreateMeetingFormToData } from './mapCreateMeeting';

const creator = { id: 42, email: 'creator@example.org' } as User;

const form = (overrides: Record<string, unknown> = {}) =>
    ({
        title: { value: 'Kick-off' },
        description: { value: 'Erstes Treffen des Tandems' },
        meetingType: { value: MeetingType.Online },
        meetingLink: { value: 'https://meet.example.org/abc' },
        location: { value: undefined },
        additionalInformation: { value: undefined },
        // Local components on purpose: formatTimeForCMS writes local wall-clock time, so a UTC
        // literal would make the expectation depend on the runner's timezone.
        startTime: { value: new Date(2026, 2, 1, 9, 5) },
        endTime: { value: new Date(2026, 2, 1, 10, 30) },
        date: { value: '2026-03-01' },
        ...overrides
    }) as unknown as MeetingForm;

describe('mapCreateMeetingFormToData', () => {
    it('formats the times the way the CMS field expects them', async () => {
        const data = await mapCreateMeetingFormToData(form(), creator);

        expect(data.startTime).toBe('09:05:00:00');
        expect(data.endTime).toBe('10:30:00:00');
        expect(data.date).toBe('2026-03-01');
    });

    // The creator relation takes numeric ids, unlike every other relation in the code base.
    it('sends the creator as a numeric relation', async () => {
        const data = await mapCreateMeetingFormToData(form(), creator);

        expect(data.creator).toEqual({ set: [42] });
    });

    it('keeps the type and the link', async () => {
        const data = await mapCreateMeetingFormToData(form(), creator);

        expect(data.meetingType).toBe(MeetingType.Online);
        expect(data.meetingLink).toBe('https://meet.example.org/abc');
    });

    it.each([['meetingType'], ['startTime'], ['endTime'], ['date']])(
        'refuses a form without %s',
        async (field) => {
            await expect(
                mapCreateMeetingFormToData(form({ [field]: {} }), creator)
            ).rejects.toThrow('Mandatory values are missing');
        }
    );

    /*
    Title and description are mandatory in the form. The guard used to check them after
    setLanguageForUGC, which never returns undefined -- so an empty title was accepted and stored
    as { text: '' }. It is checked on the raw form value now.
    */
    it.each([['title'], ['description']])('refuses an empty %s', async (field) => {
        await expect(
            mapCreateMeetingFormToData(form({ [field]: { value: '' } }), creator)
        ).rejects.toThrow('Mandatory values are missing');
    });
});
