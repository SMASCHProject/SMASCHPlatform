'use client';
import { Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { MultiMailOptions, sendEmail } from '../../../api/email/sendEmail';
import { ModalDialog, SMASCHSnackbar, SMASCHTextField } from '../../../components';
import { MandatoryInputHint, SMASCHEmailField } from '../../../components/inputs';
import { useTheme, useToggle, useUser } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import { Body1, H6 } from '../../../styles';
import { formatDateTimeString, isPupilAccount, TemplateType } from '../../../utils';

const logger = getLogger('inviteMember');

type Props = {
    isOpen: boolean;
    close: () => void;
};

const InviteMemberModal = ({ isOpen, close }: Props) => {
    const t = useTranslations('schools');
    const t_general = useTranslations('general');
    const { colors } = useTheme();
    const [recipients, setRecipients] = useState<string[]>([]);
    const [message, setMessage] = useState<string>();
    const [isLoading, setIsLoading] = useToggle(false);
    const { user: loggedInUser } = useUser();
    const [showSnackbar, toggleSnackbar] = useToggle();
    const [snackbarMessage, setSnackbarMessage] = useState('');

    const isSubmitDisabled = isLoading || recipients.length === 0 || message === '';

    const onClose = () => {
        close();
        setRecipients([]);
        setMessage('');
    };

    const sendInvitation = async () => {
        setIsLoading(true);

        if (!loggedInUser || isPupilAccount(loggedInUser) || !loggedInUser.school) {
            logger.warn('No current user or belonging school found');
            setSnackbarMessage(t('invite_error_snackbar'));
            toggleSnackbar(true);
            setIsLoading(false);
            return;
        }

        const emailConfig: MultiMailOptions = {
            sender_name: loggedInUser.username,
            // Overwritten server-side from the session anyway (`sendEmail`'s `authorise`). The
            // fallback only satisfies the type: `email` is optional on `User`, although the own
            // record always carries it.
            sender_mail: loggedInUser.email ?? '',
            recipients_mails: recipients
        };

        const now = new Date();

        const res = await sendEmail({
            mailOptions: emailConfig,
            templateType: TemplateType.SchoolInvite,
            templateData: {
                timestamp: formatDateTimeString(now),
                from_name: emailConfig.sender_name,
                // message is optional in the form, but the template requires a string --
                // without the fallback an untouched field would render as "undefined".
                message: message ?? '',
                school_name: loggedInUser.school.name ?? '',
                platform_link: window.location.origin
            }
        });

        if (res.error && res.failedEmails && res.failedEmails.length) {
            setSnackbarMessage(
                t('invite_error_mails_snackbar', {
                    email: res.failedEmails.map((i) => `"${i}"`).join(', ')
                })
            );
        } else if (res.error) {
            setSnackbarMessage(t('invite_error_snackbar'));
        } else {
            setSnackbarMessage(t('invite_success_snackbar'));
            close();
        }
        setIsLoading(false);
        toggleSnackbar(true);
    };

    return (
        <>
            <ModalDialog
                title={t('invite_title')}
                onClose={onClose}
                onSubmit={sendInvitation}
                open={isOpen}
                modalContentStyle={{
                    width: 640,
                    maxWidth: 'calc(100% - 112px)'
                }}
                isSubmitDisabled={isSubmitDisabled}
                submitText={t_general('invite')}
            >
                <Stack gap={2} mb={4} mt={2}>
                    <Stack gap={1}>
                        <H6 component='h3'>{t('invite_members')}</H6>
                        <SMASCHEmailField
                            label={t_general('email')}
                            emails={recipients}
                            setEmails={setRecipients}
                        />
                    </Stack>
                    <SMASCHTextField
                        multiline
                        rows={5}
                        placeholder={t_general('your_message')}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                    <Stack sx={{ backgroundColor: colors.secondaryLight }} p={2}>
                        <Body1>{t('roles_hint')}</Body1>
                    </Stack>
                    <MandatoryInputHint />
                </Stack>
            </ModalDialog>
            <SMASCHSnackbar
                isOpen={showSnackbar}
                toggleIsOpen={toggleSnackbar}
                message={snackbarMessage}
            />
        </>
    );
};

export { InviteMemberModal };
