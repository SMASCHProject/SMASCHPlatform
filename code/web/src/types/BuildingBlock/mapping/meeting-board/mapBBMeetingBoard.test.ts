import { formatTimeForCMS } from '../../../../utils';
import { BuildingBlockType } from '../../domain';
import { RBBMeetingBoard, RMeeting, RMeetingContainer } from '../../remote';
import { mockLogger } from '../../../../tests';
import { mapBBMeetingBoard, mapMeetingContainer } from './mapBBMeetingBoard';

const meeting = (overrides: Partial<RMeeting> = {}) =>
    ({
        id: 1,
        meetingTitle: { text: 'Kick-off', lang: 'de' },
        meetingDescription: null,
        additionalInformation: null,
        meetingType: 'online',
        meetingLink: null,
        location: null,
        // What the CMS stores -- see formatTimeForCMS on the write side.
        startTime: '09:05:00:00',
        endTime: '10:30:00:00',
        date: '2026-03-01',
        creator: null,
        ...overrides
    }) as unknown as RMeeting;

const container = (meetings?: RMeeting[]) =>
    ({
        id: 100,
        containerTitle: null,
        containerDescription: null,
        meetings
    }) as unknown as RMeetingContainer;

describe('mapMeetingContainer', () => {
    /*
    The CMS field holds 'HH:mm:ss:SS' because that is what formatTimeForCMS writes. The board only
    shows hours and minutes, so the mapper cuts the string -- the two agree by convention only.
    */
    it('cuts the stored time down to hours and minutes', () => {
        const [mapped] = mapMeetingContainer(container([meeting()])).meetings;

        expect(mapped.startTime).toBe('09:05');
        expect(mapped.endTime).toBe('10:30');
    });

    it('reads back what formatTimeForCMS wrote', () => {
        const stored = formatTimeForCMS(new Date(2026, 2, 1, 14, 45));
        const [mapped] = mapMeetingContainer(container([meeting({ startTime: stored })])).meetings;

        expect(mapped.startTime).toBe('14:45');
    });

    it('parses the date into a Date', () => {
        const [mapped] = mapMeetingContainer(container([meeting()])).meetings;

        expect(mapped.date).toEqual(new Date('2026-03-01T00:00:00'));
    });

    it('leaves absent optional fields undefined', () => {
        const [mapped] = mapMeetingContainer(container([meeting()])).meetings;

        expect(mapped.description).toBeUndefined();
        expect(mapped.meetingLink).toBeUndefined();
        expect(mapped.location).toBeUndefined();
        expect(mapped.additionalInformation).toBeUndefined();
    });

    it('names an unknown creator', () => {
        const [mapped] = mapMeetingContainer(container([meeting()])).meetings;

        expect(mapped.creator).toEqual({ id: 0, username: 'Unknown User' });
    });

    it('does not throw when the meetings were not populated', () => {
        expect(mapMeetingContainer(container()).meetings).toEqual([]);
    });
});

describe('mapBBMeetingBoard', () => {
    it('drops a board whose container was not populated', () => {
        const block = {
            id: 9,
            __component: BuildingBlockType.MeetingBoard,
            showQrCode: false
        } as unknown as RBBMeetingBoard;

        expect(mapBBMeetingBoard(block)).toBeUndefined();
        // // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ blockId: 9 }),
            expect.any(String)
        );
    });
});
