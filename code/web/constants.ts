import { assertUnreachable } from './src/utils';

const strapiBaseURL = process.env.STRAPI_BASE_URL;

enum Endpoint {
    ADD_MEETING,
    EDIT_MEETING,
    DELETE_MEETING,
    POST_ANSWER,
    POST_POSTIT,
    APPROVE_POST,
    DELETE_POST,
    POST_POST,
    POST_COMMENT,
    APPROVE_POSTIT,
    DELETE_POSTIT,
    UPLOAD_360_VIDEO,
    CHANGE_PASSWORD,
    CONFIRMATION,
    CONTACTS,
    DELETE_FILES,
    EXTERNAL_LOGIN,
    FORGOT_PASSWORD,
    LANGUAGES,
    ME,
    FAQS,
    FILEMOVER,
    IMPRINT,
    PRIVACY,
    PROTOPRACTICES,
    PROTOPRACTICE_TEMPLATES,
    REGISTER,
    RESEND_CONFIRMATION,
    RESET_PASSWORD,
    SCHOOLS,
    SUBJECTS,
    TABS,
    UPLOAD,
    USERS,
    SETTINGS_POSTIT,
    SETTINGS_RF,
    SETTINGS_POST,
    GROUP_ACCOUNTS,
    USERNAMES_TAKEN
}

const getStrapiEndpoint = (endpoint: Endpoint) => {
    if (!strapiBaseURL)
        throw new Error(
            'Could not compose API endpoint: No strapiBaseURL defined! You are probably trying to fetch from client side.'
        );
    switch (endpoint) {
        case Endpoint.ADD_MEETING:
            return `${strapiBaseURL}/api/building-block/add-meeting`;
        case Endpoint.EDIT_MEETING:
            return `${strapiBaseURL}/api/building-block/edit-meeting`;
        case Endpoint.DELETE_MEETING:
            return `${strapiBaseURL}/api/building-block/delete-meeting`;
        case Endpoint.POST_ANSWER:
            return `${strapiBaseURL}/api/building-block/add-answer`;
        case Endpoint.POST_POSTIT:
            return `${strapiBaseURL}/api/building-block/add-postit`;
        case Endpoint.APPROVE_POST:
            return `${strapiBaseURL}/api/building-block/approve-post`;
        case Endpoint.DELETE_POST:
            return `${strapiBaseURL}/api/building-block/delete-post`;
        case Endpoint.POST_POST:
            return `${strapiBaseURL}/api/building-block/add-post`;
        case Endpoint.POST_COMMENT:
            return `${strapiBaseURL}/api/building-block/add-comment`;
        case Endpoint.APPROVE_POSTIT:
            return `${strapiBaseURL}/api/building-block/approve-postit`;
        case Endpoint.DELETE_POSTIT:
            return `${strapiBaseURL}/api/building-block/delete-postit`;
        case Endpoint.UPLOAD_360_VIDEO:
            return `${strapiBaseURL}/api/building-block/upload-360-video`;
        case Endpoint.CHANGE_PASSWORD:
            return `${strapiBaseURL}/api/auth/change-password`;
        case Endpoint.CONFIRMATION:
            return `${strapiBaseURL}/api/auth/email-confirmation`;
        case Endpoint.CONTACTS:
            return `${strapiBaseURL}/api/contacts`;
        case Endpoint.DELETE_FILES:
            return `${strapiBaseURL}/api/upload/files`;
        case Endpoint.EXTERNAL_LOGIN:
            return `${strapiBaseURL}/api/auth/local`;
        case Endpoint.FAQS:
            return `${strapiBaseURL}/api/faqs`;
        case Endpoint.FILEMOVER:
            return `${strapiBaseURL}/api/moveFilesToFolder`;
        case Endpoint.FORGOT_PASSWORD:
            return `${strapiBaseURL}/api/auth/forgot-password`;
        case Endpoint.LANGUAGES:
            return `${strapiBaseURL}/api/languages`;
        case Endpoint.IMPRINT:
            return `${strapiBaseURL}/api/imprint-text`;
        case Endpoint.ME:
            return `${strapiBaseURL}/api/users/me`;
        case Endpoint.PRIVACY:
            return `${strapiBaseURL}/api/privacy-text`;
        case Endpoint.PROTOPRACTICES:
            return `${strapiBaseURL}/api/protopractics`;
        case Endpoint.PROTOPRACTICE_TEMPLATES:
            return `${strapiBaseURL}/api/pp-templates`;
        case Endpoint.REGISTER:
            return `${strapiBaseURL}/api/auth/local/register`;
        case Endpoint.RESEND_CONFIRMATION:
            return `${strapiBaseURL}/api/auth/send-email-confirmation`;
        case Endpoint.RESET_PASSWORD:
            return `${strapiBaseURL}/api/auth/reset-password`;
        case Endpoint.SCHOOLS:
            return `${strapiBaseURL}/api/schools`;
        case Endpoint.SUBJECTS:
            return `${strapiBaseURL}/api/subjects`;
        case Endpoint.TABS:
            return `${strapiBaseURL}/api/tabs`;
        case Endpoint.UPLOAD:
            return `${strapiBaseURL}/api/upload`;
        case Endpoint.USERS:
            return `${strapiBaseURL}/api/users`;
        case Endpoint.SETTINGS_POSTIT:
            return `${strapiBaseURL}/api/settings/postit`;
        case Endpoint.SETTINGS_RF:
            return `${strapiBaseURL}/api/settings/rf`;
        case Endpoint.SETTINGS_POST:
            return `${strapiBaseURL}/api/settings/post`;
        case Endpoint.GROUP_ACCOUNTS:
            return `${strapiBaseURL}/api/group-account`;
        case Endpoint.USERNAMES_TAKEN:
            return `${strapiBaseURL}/api/group-account/usernames-taken`;
        default:
            assertUnreachable(endpoint);
    }
};

enum ROUTES {
    Dashboard = '/',
    Schools = '/schools',
    SchoolDetails = '/schools/:schoolId',
    SchoolMembers = '/schools/:schoolId/members',
    Protopractices = '/protopractices',
    Login = '/login',
    Signup = '/signup',
    Profile = '/profile/:userId',
    Privacy = '/privacy',
    Imprint = '/imprint',
    Previews = '/previews',
    Service = '/service',
    // Contact and FAQ deliberately resolve to the service page too -- the footer links to
    // all three separately (src/components/footer/Footer.tsx) and the service page carries
    // both sections. Three names, one route.
    // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
    Contact = '/service',
    // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
    FAQ = '/service',
    Persons = '/persons',
    EditProfile = '/persons/:userId/edit',
    Create = '/create',
    Edit = '/edit/',
    Complete = '/complete/',

    ConfirmationSent = '/confirm?sent=true',
    ResendConfirmation = '/confirm',
    ResetPassword = '/reset-password'
}

const smallDrawerWidth = 80;
const bigDrawerWidth = 304;

const missingSubjectLink = 'mailto:info@smasch.eu';
const smaschWebsiteLink = 'https://smasch.eu/das-ist-smasch-ii/';

const ONE_GB_IN_BYTES = 1073741824;

/*
Next counts the whole request body against serverActions.bodySizeLimit -- multipart boundaries and
part headers included -- while the client only ever measures payload. Without this margin a file
the client accepts can still be rejected by the server at the top of the range.
*/
const MULTIPART_OVERHEAD_IN_BYTES = 1048576;
const MAX_UPLOAD_PAYLOAD_IN_BYTES = ONE_GB_IN_BYTES - MULTIPART_OVERHEAD_IN_BYTES;

// Per-file limit for image-only uploads (src/utils/uploadPolicy.ts). The request total above still
// applies on top of it.
const MAX_IMAGE_FILE_IN_BYTES = 20 * 1024 * 1024;

const DELETED_COMMENT = 'DELETED_COMMENT';

export {
    ROUTES,
    Endpoint,
    getStrapiEndpoint,
    smallDrawerWidth,
    bigDrawerWidth,
    missingSubjectLink,
    smaschWebsiteLink,
    MAX_UPLOAD_PAYLOAD_IN_BYTES,
    MAX_IMAGE_FILE_IN_BYTES,
    DELETED_COMMENT
};
