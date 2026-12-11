import { Send } from '@mui/icons-material';
import { Checkbox, FormControlLabel, FormGroup, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { LanguageInfo, ModalDialog, ProfilePicture, SMASCHSnackbar, SMASCHTextField } from '..';
import { sendEmail, SingleMailOptions } from '../../api/email/sendEmail';
import { useBreakpoint, useTheme, useToggle, useUser } from '../../hooks';
import { getLogger } from '../../logger/logger';
import { Body1Bold, Body2, Column, Row, WrapContainer } from '../../styles';
import { Admin, isExpanded, SchoolMember } from '../../types';
import { formatDateTimeString, isPupilAccount } from '../../utils';
import { TemplateType } from '../../utils/emailUtils';

const logger = getLogger('contactModal');

type ContactModalProps = {
    showContactPopup: boolean;
    toggleContactPopup: (value?: boolean | undefined) => void;
    user: SchoolMember | Admin;
};

export const ContactModal = ({ showContactPopup, toggleContactPopup, user }: ContactModalProps) => {
    const t_profile = useTranslations('profile');
    const t = useTranslations('general');
    const t_nav = useTranslations('navigation_footer');
    const breakpoint = useBreakpoint();
    const { colors } = useTheme();
    const [emailSubject, setEmailSubject] = useState('');
    const [emailText, setEmailText] = useState('');
    const [copyToSelf, setCopyToSelf] = useState(false);
    const { user: loggedInUser } = useUser();

    const { pronouns, firstname, lastname, profilePicture, job, spokenLanguages } = user;
    const [showSnackbar, toggleSnackbar] = useToggle();
    const [snackbarMessage, setSnackbarMessage] = useState('');

    const closePopup = () => {
        toggleContactPopup(); // hide popup
        setEmailSubject('');
        setEmailText('');
        setCopyToSelf(false);
    };

    const isEmpty = useMemo(
        () => !emailSubject.trim() || !emailText.trim(),
        [emailSubject, emailText]
    );

    const send = async () => {
        if (!loggedInUser || isPupilAccount(loggedInUser)) {
            logger.warn('No current user found');
            return;
        }

        const emailConfig: SingleMailOptions = {
            sender_name: loggedInUser.username,
            // Overwritten server-side from the session anyway (`sendEmail`'s `authorise`). The
            // fallback only satisfies the type: `email` is optional on `User`, although the own
            // record always carries it.
            sender_mail: loggedInUser.email ?? '',
            recipientId: user.id,
            isCopyToSelf: copyToSelf
        };

        const now = new Date();

        const res = await sendEmail({
            mailOptions: emailConfig,
            templateType: TemplateType.Contact,
            templateData: {
                timestamp: formatDateTimeString(now),
                to_name: user.username,
                from_name: emailConfig.sender_name,
                from_email: emailConfig.sender_mail,
                subject: emailSubject,
                content: emailText
            }
        });

        if (!res || res.error) {
            setSnackbarMessage(
                t_profile('profile_snackbar_error', {
                    username: `${firstname} ${lastname}`
                })
            );
        } else {
            setSnackbarMessage(
                t_profile('profile_snackbar_1', {
                    username: `${firstname} ${lastname}`
                })
            );
            closePopup();
        }
        toggleSnackbar(true);
    };

    return (
        <>
            <ModalDialog
                title={t_nav('contact')}
                open={showContactPopup}
                onClose={closePopup}
                submitText={t('send')}
                submitIcon={<Send />}
                isSubmitDisabled={isEmpty}
                onSubmit={async () => {
                    await send();
                }}
                modalContentStyle={{
                    width: isExpanded(breakpoint) ? 640 : 'auto'
                }}
            >
                <Column overflow={'auto'} sx={{ maxWidth: 645 }} gap={3} mt={3}>
                    <WrapContainer justifyContent={'space-between'} gap={3}>
                        <Row gap={2} py={1.5}>
                            <ProfilePicture
                                backgroundColor={colors.surfaceContainerHigh}
                                imageUrl={profilePicture?.url}
                            />
                            <Stack>
                                <Row gap={1} alignItems={'baseline'}>
                                    <Body1Bold>{`${firstname} ${lastname}`}</Body1Bold>
                                    {pronouns && (
                                        <Body2 color={colors.disabledText}>
                                            {t_profile(pronouns)}
                                        </Body2>
                                    )}
                                </Row>
                                <Body2 color={colors.onSurfaceSecondary}>{job?.text}</Body2>
                            </Stack>
                        </Row>
                        <LanguageInfo languages={spokenLanguages} />
                    </WrapContainer>

                    <Column gap={2}>
                        <SMASCHTextField
                            placeholder={t('enter_subject')}
                            label={t('enter_subject')}
                            value={emailSubject}
                            onChange={(event) => {
                                setEmailSubject(event.target.value);
                            }}
                        />
                        <SMASCHTextField
                            placeholder={t('your_message')}
                            label={t('your_message')}
                            multiline
                            rows={5}
                            value={emailText}
                            onChange={(event) => {
                                setEmailText(event.target.value);
                            }}
                        />
                    </Column>

                    <Row mb={3}>
                        <FormGroup>
                            <FormControlLabel
                                control={
                                    <Checkbox
                                        checked={copyToSelf}
                                        sx={{ color: colors.onSurface }}
                                        onChange={({ target }) => setCopyToSelf(target.checked)}
                                    />
                                }
                                label={<Body2>{t('send_copy')}</Body2>}
                            />
                        </FormGroup>
                    </Row>
                </Column>
            </ModalDialog>
            <SMASCHSnackbar
                isOpen={showSnackbar}
                toggleIsOpen={toggleSnackbar}
                message={snackbarMessage}
            />
        </>
    );
};
