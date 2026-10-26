import {
    ContactTemplateOptions,
    getContactTemplate
} from '../api/email/templates/contact-template';
import {
    getSchoolInviteTemplate,
    SchoolInviteTemplateOptions
} from '../api/email/templates/school-invite-template';
import { assertUnreachable } from './assertUnreachable';

// List all template types here
export enum TemplateType {
    Contact = 'contact',
    SchoolInvite = 'school_invite'
}

// List all template options here
export type TemplateData = ContactTemplateOptions | SchoolInviteTemplateOptions;

export const getEmailTemplate = (
    templateType: TemplateType,
    templateData: TemplateData,
    isCopyToSelf: boolean
): string => {
    switch (templateType) {
        case TemplateType.Contact:
            return getContactTemplate(templateData as ContactTemplateOptions, isCopyToSelf);
        case TemplateType.SchoolInvite:
            return getSchoolInviteTemplate(templateData as SchoolInviteTemplateOptions);
        // Add more cases for other templates
        default:
            assertUnreachable(templateType);
    }
};
