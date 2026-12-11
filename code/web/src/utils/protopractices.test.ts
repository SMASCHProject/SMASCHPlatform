import { BBContainerSettings } from '../types/BuildingBlock';
import { Protopractice, ProtopracticePOV } from '../types/Protopractice/domain/protopractice';
import { ProtopracticeTemplate } from '../types/ProtopracticeTemplate';
import { admin, mockLogger, pupil, teacher } from '../tests';
import {
    canRemoveEntry,
    getProtopracticePOV,
    getUserContainerPermissions,
    sortProtopractices,
    userCanViewPP,
    userIsPPAdmin
} from './protopractices';

// getProtopracticePOV is the gate in front of every building-block render: it decides whether the
// current user sees a preview, edits as admin/member, or is a guest. The decision tree runs in a
// fixed order (finished/template -> pupil member -> owner -> member -> admin -> teacher -> unknown)
// and the template-vs-instance split relies on structural `'x' in obj` guards. getUserContainer
// permissions then turns a pupil's POV into per-container edit/view rights via an 8-clause matrix.
// Both are error-prone and pinned here.

const pp = (overrides: Partial<Protopractice> = {}): Protopractice =>
    ({
        id: 10,
        documentId: 'pp-1',
        title: 'PP',
        owners: [],
        members: [],
        schools: [],
        tabs: [],
        isFinished: false,
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-01T00:00:00.000Z'),
        ...overrides
    }) as unknown as Protopractice;

const template = (): ProtopracticeTemplate =>
    ({ id: 1, documentId: 'tmpl-1', tabs: [] }) as unknown as ProtopracticeTemplate;

const settings = (overrides: Partial<BBContainerSettings> = {}): BBContainerSettings => ({
    isVisibleSchool1: false,
    isVisibleSchool2: false,
    isEditableSchool1: false,
    isEditableSchool2: false,
    isAdminConfirm: false,
    ...overrides
});

describe('getProtopracticePOV', () => {
    it('returns Preview for a template', () => {
        expect(getProtopracticePOV(teacher(), template())).toBe(ProtopracticePOV.Preview);
    });

    it('returns Preview for a finished instance', () => {
        expect(getProtopracticePOV(teacher(), pp({ isFinished: true }))).toBe(
            ProtopracticePOV.Preview
        );
    });

    it('returns PupilsGroup for a pupil who is a member', () => {
        const user = pupil({ id: 5 });
        expect(getProtopracticePOV(user, pp({ members: [{ id: 5 }] as never }))).toBe(
            ProtopracticePOV.PupilsGroup
        );
    });

    it('returns Admin for an owner (owner takes precedence over member)', () => {
        const user = teacher({ id: 5 });
        expect(getProtopracticePOV(user, pp({ owners: [{ id: 5 }] as never }))).toBe(
            ProtopracticePOV.Admin
        );
    });

    it('returns Member for a non-owner member', () => {
        const user = teacher({ id: 5 });
        expect(getProtopracticePOV(user, pp({ members: [{ id: 5 }] as never }))).toBe(
            ProtopracticePOV.Member
        );
    });

    it('returns GuestSuperAdmin for a super-admin who is not a member', () => {
        expect(getProtopracticePOV(admin({ id: 99 }), pp())).toBe(ProtopracticePOV.GuestSuperAdmin);
    });

    it('returns GuestTeacher for a teacher who is not a member', () => {
        expect(getProtopracticePOV(teacher({ id: 99 }), pp())).toBe(ProtopracticePOV.GuestTeacher);
    });

    it('returns Unknown and logs for a pupil who is not a member', () => {
        expect(getProtopracticePOV(pupil({ id: 99 }), pp())).toBe(ProtopracticePOV.Unknown);
        expect(mockLogger().error).toHaveBeenCalled();
    });
});

describe('userCanViewPP', () => {
    it('lets any super-admin view', () => {
        expect(userCanViewPP(admin({ id: 99 }), pp())).toBe(true);
    });
    it('lets a member view but not a stranger', () => {
        expect(userCanViewPP(teacher({ id: 5 }), pp({ members: [{ id: 5 }] as never }))).toBe(true);
        expect(userCanViewPP(teacher({ id: 6 }), pp({ members: [{ id: 5 }] as never }))).toBe(
            false
        );
    });
});

describe('userIsPPAdmin', () => {
    it('is true only for an owner', () => {
        expect(userIsPPAdmin(teacher({ id: 5 }), pp({ owners: [{ id: 5 }] as never }))).toBe(true);
        expect(userIsPPAdmin(teacher({ id: 5 }), pp({ members: [{ id: 5 }] as never }))).toBe(
            false
        );
    });
});

describe('sortProtopractices', () => {
    it('splits finished from current and sorts each newest-first by createdAt', () => {
        const a = pp({ documentId: 'a', createdAt: new Date('2026-01-01T00:00:00.000Z') });
        const b = pp({ documentId: 'b', createdAt: new Date('2026-03-01T00:00:00.000Z') });
        const done = pp({
            documentId: 'c',
            isFinished: true,
            createdAt: new Date('2026-02-01T00:00:00.000Z')
        });

        const { currentProtopractices, finishedProtopractices } = sortProtopractices([a, done, b]);
        expect(currentProtopractices.map((p) => p.documentId)).toEqual(['b', 'a']);
        expect(finishedProtopractices.map((p) => p.documentId)).toEqual(['c']);
    });
});

describe('getUserContainerPermissions', () => {
    it.each([
        [ProtopracticePOV.Preview, { canEdit: false, canView: true }],
        [ProtopracticePOV.Admin, { canEdit: true, canView: true }],
        [ProtopracticePOV.Member, { canEdit: true, canView: true }],
        [ProtopracticePOV.GuestSuperAdmin, { canEdit: false, canView: true }],
        [ProtopracticePOV.GuestTeacher, { canEdit: false, canView: true }],
        [ProtopracticePOV.Unknown, { canEdit: false, canView: true }]
    ])('resolves %s to a fixed permission set', (pov, expected) => {
        expect(getUserContainerPermissions(pov, true, true, settings())).toEqual(expected);
    });

    describe('PupilsGroup matrix', () => {
        const forPupil = (isFirst: boolean, isOwn: boolean, s: Partial<BBContainerSettings>) =>
            getUserContainerPermissions(ProtopracticePOV.PupilsGroup, isFirst, isOwn, settings(s));

        it('first container, own -> school1 flags', () => {
            expect(forPupil(true, true, { isEditableSchool1: true }).canEdit).toBe(true);
            expect(forPupil(true, true, { isEditableSchool2: true }).canEdit).toBe(false);
            expect(forPupil(true, true, { isVisibleSchool1: true }).canView).toBe(true);
        });

        it('first container, not own -> school2 flags', () => {
            expect(forPupil(true, false, { isEditableSchool2: true }).canEdit).toBe(true);
            expect(forPupil(true, false, { isVisibleSchool2: true }).canView).toBe(true);
        });

        it('second container, own -> school2 flags (swapped)', () => {
            expect(forPupil(false, true, { isEditableSchool2: true }).canEdit).toBe(true);
            expect(forPupil(false, true, { isVisibleSchool2: true }).canView).toBe(true);
        });

        it('second container, not own -> school1 flags (swapped)', () => {
            expect(forPupil(false, false, { isEditableSchool1: true }).canEdit).toBe(true);
            expect(forPupil(false, false, { isVisibleSchool1: true }).canView).toBe(true);
        });

        it('grants nothing editable when all flags are off', () => {
            expect(forPupil(true, true, {})).toEqual({ canEdit: false, canView: false });
        });
    });
});

describe('canRemoveEntry', () => {
    // Mirrors the CMS rule on deleting posts and post-its: teachers moderate and remove any entry,
    // a group account only its own (the group shares one login, so "own" is the group's).
    const OWN = { id: 5, username: 'Klasse 7b' };
    const FOREIGN = { id: 1, username: 'Teacher' };

    it.each([ProtopracticePOV.Admin, ProtopracticePOV.Member])(
        'lets %s remove any entry',
        (pov) => {
            expect(canRemoveEntry(pov, 5, FOREIGN)).toBe(true);
            expect(canRemoveEntry(pov, 5, undefined)).toBe(true);
        }
    );

    it('lets a group account remove its own entry only', () => {
        expect(canRemoveEntry(ProtopracticePOV.PupilsGroup, 5, OWN)).toBe(true);
        expect(canRemoveEntry(ProtopracticePOV.PupilsGroup, 5, FOREIGN)).toBe(false);
        expect(canRemoveEntry(ProtopracticePOV.PupilsGroup, 5, undefined)).toBe(false);
    });

    it.each([
        ProtopracticePOV.Preview,
        ProtopracticePOV.GuestSuperAdmin,
        ProtopracticePOV.GuestTeacher,
        ProtopracticePOV.Unknown
    ])('lets %s remove nothing', (pov) => {
        expect(canRemoveEntry(pov, 5, OWN)).toBe(false);
    });
});
