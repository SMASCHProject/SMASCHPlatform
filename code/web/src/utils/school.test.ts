import { PupilCount } from '../types/School';
import { AccountType, PrivacyLevel } from '../types/User';
import { school, teacher } from '../tests';
import { mapPupilCountToLabel, userCanViewSchool } from './school';

// School visibility (userCanViewSchool) branches on admin -> member -> tandem -> public, and the
// tandem branch has a special case: a tandem member is *denied* when the school is School-only
// visible. mapPupilCountToLabel is a 15-arm switch feeding the profile UI. Both are pinned so a
// wrong branch does not leak a private school or mislabel its size.

describe('mapPupilCountToLabel', () => {
    it.each([
        [PupilCount.P0To50, '0 - 50'],
        [PupilCount.P50To100, '50 - 100'],
        [PupilCount.P100to200, '100 - 200'],
        [PupilCount.P200To300, '200 - 300'],
        [PupilCount.P300To400, '300 - 400'],
        [PupilCount.P400To500, '400 - 500'],
        [PupilCount.P500To800, '500 - 800'],
        [PupilCount.P800To1000, '800 - 1000'],
        [PupilCount.P1000To1500, '1000 - 1500'],
        [PupilCount.P1500To2000, '1500 - 2000'],
        [PupilCount.P2000To2500, '2000 - 2500'],
        [PupilCount.P2500To3000, '2500 - 3000'],
        [PupilCount.P3000To3500, '3000 - 3500'],
        [PupilCount.P3500To5000, '3500 - 5000'],
        [PupilCount.P5000Plus, '5000+']
    ])('%s -> %s', (count, label) => {
        expect(mapPupilCountToLabel(count)).toBe(label);
    });
});

describe('userCanViewSchool', () => {
    it('lets any admin view', () => {
        const admin = teacher({ type: AccountType.Admin });
        expect(userCanViewSchool(admin, school({ profileVisibility: PrivacyLevel.Nobody }))).toBe(
            true
        );
    });

    it('lets a member view via their own school reference regardless of visibility', () => {
        const user = teacher({ school: school({ documentId: 'school-1' }) });
        expect(userCanViewSchool(user, school({ profileVisibility: PrivacyLevel.Nobody }))).toBe(
            true
        );
    });

    it('lets a member view via the school member list', () => {
        const user = teacher({ documentId: 'member-doc', school: undefined });
        const target = school({
            profileVisibility: PrivacyLevel.Nobody,
            members: [{ documentId: 'member-doc' }] as never
        });
        expect(userCanViewSchool(user, target)).toBe(true);
    });

    it('denies a tandem member when the school is School-only visible', () => {
        const user = teacher({ school: school({ documentId: 'my-school' }) });
        const target = school({
            documentId: 'target',
            profileVisibility: PrivacyLevel.School,
            tandemSchools: [school({ documentId: 'my-school' })]
        });
        expect(userCanViewSchool(user, target)).toBe(false);
    });

    it('allows a tandem member when the school is more open than School-only', () => {
        const user = teacher({ school: school({ documentId: 'my-school' }) });
        const target = school({
            documentId: 'target',
            profileVisibility: PrivacyLevel.SchoolAndTandem,
            tandemSchools: [school({ documentId: 'my-school' })]
        });
        expect(userCanViewSchool(user, target)).toBe(true);
    });

    it('shows an unconnected viewer only a fully public school', () => {
        const stranger = teacher({ school: school({ documentId: 'elsewhere' }) });
        expect(
            userCanViewSchool(stranger, school({ profileVisibility: PrivacyLevel.Everybody }))
        ).toBe(true);
        expect(
            userCanViewSchool(stranger, school({ profileVisibility: PrivacyLevel.School }))
        ).toBe(false);
    });
});
