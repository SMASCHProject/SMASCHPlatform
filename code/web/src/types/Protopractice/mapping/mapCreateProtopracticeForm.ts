import { makeStrapiRelation, makeStrapiRelations } from '../../../utils/mapping';
import {
    CreatePPStep,
    ProtopracticeForm
} from '../../../screens/protopractices-overview/create-modal/types';
import { RCreateProtopracticeBody } from '../remote/protopractice';
import { ProtopracticeTemplate } from '../../ProtopracticeTemplate/domain/protopractice-template';
import { User } from '../../User';

export const mapCreateProtopracticeFormToBody = (
    form: ProtopracticeForm,
    user: User,
    templates: ProtopracticeTemplate[]
): RCreateProtopracticeBody => {
    const templateId = form[CreatePPStep.General].templateId.value;
    const title = form[CreatePPStep.General].title.value;

    const school1 = form[CreatePPStep.Participants].school1.value;
    const school2 = form[CreatePPStep.Participants].school2.value;

    const members1 = form[CreatePPStep.Participants].members1.value;
    const members2 = form[CreatePPStep.Participants].members2.value;

    const pupilAccounts1 = form[CreatePPStep.GroupAccounts].pupilAccounts1.value;
    const pupilAccounts2 = form[CreatePPStep.GroupAccounts].pupilAccounts2.value;

    const template = templates.find(({ documentId }) => documentId === templateId);

    if (
        templateId === undefined ||
        template === undefined ||
        title === undefined ||
        school1 === undefined ||
        school2 === undefined ||
        members1 === undefined ||
        members2 === undefined ||
        pupilAccounts1 === undefined ||
        pupilAccounts2 === undefined ||
        // owners is built as [user, members2[0]] below
        members2.length === 0
    ) {
        throw new Error('Mandatory values are missing in the data you tried to submit!');
    }
    // The person who create the pp and the first user of the tandem school are set as owners
    // (admins). The CMS also sends each school's group-account recovery mails to its owner.
    const owners = [user, members2[0]];

    return {
        base: {
            title,
            owners: makeStrapiRelations(owners),
            members: makeStrapiRelations([user, ...members1, ...members2]),
            schools: makeStrapiRelations([school1, school2])
        },
        template: template.documentId,
        templateIdentifier: template.identifier,
        // Trimmed like the live name check, so the name that was checked is the one created.
        groupAccounts: [
            ...pupilAccounts1.map(({ groupname, password }) => ({
                groupname: groupname.value?.trim() ?? '',
                password: password.value ?? '',
                school: makeStrapiRelation(school1)
            })),
            ...pupilAccounts2.map(({ groupname, password }) => ({
                groupname: groupname.value?.trim() ?? '',
                password: password.value ?? '',
                school: makeStrapiRelation(school2)
            }))
        ]
    };
};
