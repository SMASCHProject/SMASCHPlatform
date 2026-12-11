import {
    CreatePPStep,
    ProtopracticeForm
} from '../../../screens/protopractices-overview/create-modal/types';
import { ProtopracticeTemplate } from '../../ProtopracticeTemplate';
import { NestedSchoolMember, User } from '../../User';
import { mapCreateProtopracticeFormToBody } from './mapCreateProtopracticeForm';

const creator = { id: 1, email: 'creator@example.org' } as User;
const tandemLead = { id: 2, email: 'tandem@example.org' } as NestedSchoolMember;
const otherMember = { id: 3, email: 'other@example.org' } as NestedSchoolMember;

const templates = [
    { id: 5, documentId: 'tpl-cd', identifier: 'co-design', name: 'Co Design', tabs: [] }
] as unknown as ProtopracticeTemplate[];

const groupAccount = (groupname: string, password: string) =>
    ({ groupname: { value: groupname }, password: { value: password } }) as never;

const form = (overrides: Record<string, unknown> = {}) =>
    ({
        [CreatePPStep.General]: {
            templateId: { value: 'tpl-cd' },
            title: { value: 'Tandem Beispielstadt/Musterstadt' }
        },
        [CreatePPStep.Participants]: {
            school1: { value: { id: 10 } },
            school2: { value: { id: 11 } },
            members1: { value: [otherMember] },
            members2: { value: [tandemLead] }
        },
        [CreatePPStep.GroupAccounts]: {
            pupilAccounts1: { value: [groupAccount('Gruppe A', 'pw-a')] },
            pupilAccounts2: { value: [groupAccount('Gruppe B', 'pw-b')] }
        },
        ...overrides
    }) as unknown as ProtopracticeForm;

describe('mapCreateProtopracticeFormToBody', () => {
    it('references the selected template and carries its identifier for logging', () => {
        const body = mapCreateProtopracticeFormToBody(form(), creator, templates);

        expect(body.template).toBe('tpl-cd');
        expect(body.templateIdentifier).toBe('co-design');
    });

    it('makes the creator and the first tandem member the owners', () => {
        const body = mapCreateProtopracticeFormToBody(form(), creator, templates);

        expect(body.base.owners).toEqual({ set: ['1', '2'] });
    });

    it('puts the creator and both member lists into the members', () => {
        const body = mapCreateProtopracticeFormToBody(form(), creator, templates);

        expect(body.base.members).toEqual({ set: ['1', '3', '2'] });
        expect(body.base.schools).toEqual({ set: ['10', '11'] });
    });

    /*
    Each group account is tied to its own school, and the CMS sends its recovery mails to the
    owner from that school -- school 1 gets the creator, school 2 the tandem lead. Crossing these
    wires would send a school's credentials to the other school's teacher.
    */
    it('ties every group account to its own school', () => {
        const body = mapCreateProtopracticeFormToBody(form(), creator, templates);

        expect(body.groupAccounts).toEqual([
            { groupname: 'Gruppe A', password: 'pw-a', school: { set: ['10'] } },
            { groupname: 'Gruppe B', password: 'pw-b', school: { set: ['11'] } }
        ]);
    });

    it.each([
        ['the template', { [CreatePPStep.General]: { templateId: {}, title: { value: 'T' } } }],
        ['the title', { [CreatePPStep.General]: { templateId: { value: 'tpl-cd' }, title: {} } }]
    ])('refuses a form without %s', (_case, overrides) => {
        expect(() => mapCreateProtopracticeFormToBody(form(overrides), creator, templates)).toThrow(
            'Mandatory values are missing'
        );
    });

    // A selected id that no longer matches any template (e.g. it was unpublished) must not slip
    // through as a body with an empty identifier.
    it('refuses a template id that is not in the list', () => {
        const unknownTemplate = form({
            [CreatePPStep.General]: { templateId: { value: 'gone' }, title: { value: 'T' } }
        });

        expect(() => mapCreateProtopracticeFormToBody(unknownTemplate, creator, templates)).toThrow(
            'Mandatory values are missing'
        );
    });

    /*
    `owners` is built as [user, members2[0]], so an empty tandem member list used to produce a
    TypeError out of makeStrapiRelations and owners[1].email instead of the mandatory-values error
    this function raises for everything else. The form gates this too -- the guard is the backstop.
    */
    it('refuses a form without a tandem member', () => {
        const withoutTandemMembers = form({
            [CreatePPStep.Participants]: {
                school1: { value: { id: 10 } },
                school2: { value: { id: 11 } },
                members1: { value: [otherMember] },
                members2: { value: [] }
            }
        });

        expect(() =>
            mapCreateProtopracticeFormToBody(withoutTandemMembers, creator, templates)
        ).toThrow('Mandatory values are missing');
    });

    /*
    The CMS omits a foreign user's email unless the caller may contact them, so a tandem lead who
    only allows contact within their own school arrives without one. Their email is not needed:
    the CMS derives the recovery address itself.
    */
    it('does not need the email of the tandem lead', () => {
        const withoutEmail = form({
            [CreatePPStep.Participants]: {
                school1: { value: { id: 10 } },
                school2: { value: { id: 11 } },
                members1: { value: [otherMember] },
                members2: { value: [{ ...tandemLead, email: undefined }] }
            }
        });

        const body = mapCreateProtopracticeFormToBody(withoutEmail, creator, templates);

        expect(body.base.owners).toEqual({ set: ['1', '2'] });
    });
});
