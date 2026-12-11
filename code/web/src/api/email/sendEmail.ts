'use server';

import { createTransport } from 'nodemailer';
import { getLogger } from '../../logger/logger';
import { User } from '../../types/User';
import { TemplateType, getEmailTemplate } from '../../utils/emailUtils';
import { isPupilAccount } from '../../utils/user';
import { fetchCurrentUser, fetchUser } from '../users/fetchUsers';
import { ContactTemplateOptions } from './templates/contact-template';
import { SchoolInviteTemplateOptions } from './templates/school-invite-template';

const logger = getLogger('sendEmail');

// A school invite is a handful of colleagues, not a mailing list.
const MAX_RECIPIENTS = 25;

const SMTP_PORT = Number(process.env.NODEMAILER_PORT ?? 587);
// Port 465 speaks implicit TLS; 587/25 upgrade via STARTTLS. nodemailer's `secure` has to match the
// port, so derive it — a hardcoded value breaks the other port. On a STARTTLS port, require the
// upgrade so a misconfigured server never sends mail in plaintext.
const SMTP_SECURE = SMTP_PORT === 465;

const transporter = () =>
    createTransport({
        host: process.env.NODEMAILER_HOST ?? '',
        port: SMTP_PORT,
        secure: SMTP_SECURE,
        requireTLS: !SMTP_SECURE,
        auth: {
            user: process.env.NODEMAILER_USER,
            pass: process.env.NODEMAILER_PASSWORD
        },
        logger: true
    });

export type SingleMailOptions = {
    sender_name: string;
    sender_mail: string;
    // The recipient's address is resolved server-side (see `authorise`) from `canContact` --
    // the caller only knows who, never whether they may actually be contacted or what their
    // address is (the CMS omits it from `fetchUser` unless the caller may contact them).
    recipientId: number;
    isCopyToSelf?: boolean;
};

export type MultiMailOptions = {
    sender_name: string;
    sender_mail: string;
    recipients_mails: string[];
    isCopyToSelf?: boolean;
};

/**
 * Discriminated by templateType, so each template can only be combined with its matching
 * mail options and data. Overloads cannot be used here: in a 'use server' module every
 * export has to be an async function, and overload declarations must not carry `async`.
 */
export type SendEmailArgs =
    | {
          mailOptions: SingleMailOptions;
          templateType: TemplateType.Contact;
          templateData: ContactTemplateOptions;
      }
    | {
          mailOptions: MultiMailOptions;
          templateType: TemplateType.SchoolInvite;
          templateData: SchoolInviteTemplateOptions;
      };

// What `sendEmail` actually sends: `recipientId` resolved to a real address once `authorise` has
// confirmed the sender may reach that recipient.
type ResolvedSingleMailOptions = Omit<SingleMailOptions, 'recipientId'> & { recipient_mail: string };

type ResolvedSendEmailArgs =
    | {
          mailOptions: ResolvedSingleMailOptions;
          templateType: TemplateType.Contact;
          templateData: ContactTemplateOptions;
      }
    | {
          mailOptions: MultiMailOptions;
          templateType: TemplateType.SchoolInvite;
          templateData: SchoolInviteTemplateOptions;
      };

/**
 * Who is allowed to send what. This is a server action, so it is callable by anyone who can reach
 * the site -- also without a session and also with a body the UI would never build. Until this
 * check existed the platform's SMTP account was an open relay with a caller-chosen reply-to.
 *
 * Returns the authorised arguments with the sender identity taken from the session user, or an
 * error message.
 */
const authorise = async (
    args: SendEmailArgs
): Promise<{ args: ResolvedSendEmailArgs; sender: User } | { error: string }> => {
    const { user: sender } = await fetchCurrentUser();

    if (!sender) return { error: 'Not authenticated' };
    if (isPupilAccount(sender)) return { error: 'Group accounts cannot send emails' };
    // Own record -- should always carry an email; type-honest guard rather than an assertion.
    if (!sender.email) return { error: 'Not authenticated' };

    const identity = { sender_name: sender.username, sender_mail: sender.email };

    if (args.templateType === TemplateType.Contact) {
        // Fetched with the sender's own JWT, exactly as any other profile view would be -- the
        // CMS derives `canContact` and includes `email` only when it is true.
        const { user: recipient } = await fetchUser(args.mailOptions.recipientId);

        if (!recipient || isPupilAccount(recipient) || !recipient.canContact || !recipient.email) {
            logger.warn(
                { senderId: sender.id },
                'Contact email to a user who may not be contacted'
            );
            return { error: 'Recipient cannot be contacted' };
        }

        return {
            sender,
            args: {
                ...args,
                mailOptions: {
                    ...identity,
                    recipient_mail: recipient.email,
                    isCopyToSelf: args.mailOptions.isCopyToSelf
                },
                templateData: {
                    ...args.templateData,
                    to_name: recipient.username,
                    from_name: sender.username,
                    from_email: sender.email
                }
            }
        };
    }

    if (!sender.school) return { error: 'Only members of a school can invite colleagues' };
    if (args.mailOptions.recipients_mails.length > MAX_RECIPIENTS) {
        return { error: `At most ${MAX_RECIPIENTS} recipients per invite` };
    }

    return {
        sender,
        args: {
            ...args,
            mailOptions: { ...args.mailOptions, ...identity },
            templateData: {
                ...args.templateData,
                from_name: sender.username,
                school_name: sender.school.name ?? '',
                // The UI sends `window.location.origin`; a direct caller could send anything.
                platform_link: process.env.NEXTAUTH_URL ?? args.templateData.platform_link
            }
        }
    };
};

export async function sendEmail(
    requestedArgs: SendEmailArgs
): Promise<{ error: string | undefined; failedEmails?: string[] }> {
    const authorised = await authorise(requestedArgs);
    if ('error' in authorised) return { error: authorised.error };

    const { mailOptions, templateType, templateData } = authorised.args;

    const recipients: string[] =
        'recipients_mails' in mailOptions
            ? mailOptions.recipients_mails
            : [mailOptions.recipient_mail];

    if (recipients.length === 0) {
        return { error: 'No recipients provided' };
    }

    if (mailOptions.isCopyToSelf) {
        recipients.push(mailOptions.sender_mail);
    }

    const promises = recipients.map((recipient) => {
        return new Promise<{ error: string | undefined; failedEmail?: string }>(
            (resolve, reject) => {
                const mailConfig = {
                    from: process.env.NODEMAILER_EMAIL,
                    replyTo: mailOptions.sender_mail,
                    to: recipient,
                    subject: `${mailOptions.sender_name} via SMASCH`,
                    html: getEmailTemplate(
                        templateType,
                        templateData,
                        mailOptions.sender_mail === recipient
                    )
                };
                transporter().sendMail(mailConfig, function (error, info) {
                    if (error) {
                        logger.error({ err: error, recipient }, 'Email failed to send');
                        reject({ error: JSON.stringify(error), failedEmail: recipient });
                    } else {
                        logger.info({ recipient }, 'Email sent');
                        resolve({ error: undefined });
                    }
                });
            }
        );
    });

    const isRejected = <T>(input: PromiseSettledResult<T>): input is PromiseRejectedResult =>
        input.status === 'rejected';

    const results = await Promise.allSettled(promises);

    const fulfilledResults = results.filter(isRejected);

    const failedEmails = fulfilledResults
        .filter((result) => result.reason.error)
        .map((result) => result.reason.failedEmail ?? '');

    if (failedEmails.length > 0) {
        logger.error({ failedEmails }, 'Emails to following addresses failed to send');
        return { error: 'Emails to following addresses failed to send: ', failedEmails };
    }

    logger.info({ count: results.length }, 'All emails sent successfully');
    return { error: undefined };
}
