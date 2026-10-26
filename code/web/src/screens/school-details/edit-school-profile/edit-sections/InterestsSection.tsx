import { Box, Divider, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { FileUpload } from '../../../../components/file-upload/FileUpload';
import { SMASCHAutocomplete, SMASCHTextField } from '../../../../components/inputs';
import { Body1, H6, ModalText } from '../../../../styles';
import { MixedMedia, UploadPurpose } from '../../../../types';
import { Form } from '../../types';
import { Intro } from '../../../../components';

type Props = {
    form: Form;
    updateForm: (key: string, value: unknown) => void;
};

export const InterestsSection = ({ form, updateForm }: Props) => {
    const t_schools = useTranslations('schools');
    const t_file_upload = useTranslations('file_upload');
    const t_general = useTranslations('general');

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateForm(target.name, target.value);

    const onUploadInterestsFiles = (files: MixedMedia[]) => {
        updateForm('interestsMedia', files);
    };

    const onUploadVisionFiles = (files: MixedMedia[]) => {
        updateForm('visionMedia', files);
    };

    const onUploadMotivationFiles = (files: MixedMedia[]) => {
        updateForm('motivationMedia', files);
    };

    return (
        <Stack gap={2}>
            <Box sx={{ backgroundColor: 'lightgrey' }} py={1.5} px={2}>
                <ModalText>{t_schools('school_snackbar_5')}</ModalText>
            </Box>
            {/* Interests */}
            <Intro
                title={t_schools('interests')}
                tooltip={t_schools('school_interest_tooltip')}
                description={t_schools('interests_placeholder')}
            />

            <SMASCHAutocomplete
                ariaLabel='interests-input'
                name='interests'
                value={form.interests.value as string[]}
                onChange={updateForm}
                label={t_schools('interests')}
                options={[]}
                getOptionId={(o) => o}
                getOptionLabel={(o) => o}
            />
            <FileUpload
                purpose={UploadPurpose.SchoolMedia}
                introText={t_file_upload('upload_file')}
                withPrivacyHint={false}
                uploads={
                    form.interestsMedia.value ? (form.interestsMedia.value as MixedMedia[]) : []
                }
                infoText={`${t_general('valid_file_type')}: .jpg .png .mp4`}
                updateUploads={onUploadInterestsFiles}
                updateHasError={() => {}}
                maxFileCount={1}
            />
            {/* Vision */}
            <Divider />
            <Intro
                title={t_schools('vision')}
                tooltip={t_schools('school_vision_tooltip')}
                description={t_schools('vision_placeholder')}
            />
            <SMASCHTextField
                name='vision'
                label={t_schools('vision')}
                value={form.vision.value as string}
                onChange={handleChange}
                multiline
                rows={4}
            />
            <FileUpload
                purpose={UploadPurpose.SchoolMedia}
                introText={t_file_upload('upload_file')}
                withPrivacyHint={false}
                uploads={form.visionMedia.value ? (form.visionMedia.value as MixedMedia[]) : []}
                infoText={`${t_general('valid_file_type')}: .jpg .png .mp4`}
                updateUploads={onUploadVisionFiles}
                updateHasError={() => {}}
                maxFileCount={1}
            />
            {/* Motivation */}
            <Divider />
            <Intro
                title={t_schools('motivation')}
                tooltip={t_schools('school_motivation_tooltip')}
                description={t_schools('motivation_placeholder')}
            />
            <SMASCHTextField
                name='motivation'
                label={t_schools('motivation')}
                value={form.motivation.value as string}
                onChange={handleChange}
                multiline
                rows={4}
            />
            <FileUpload
                purpose={UploadPurpose.SchoolMedia}
                introText={t_file_upload('upload_file')}
                withPrivacyHint={false}
                uploads={
                    form.motivationMedia.value ? (form.motivationMedia.value as MixedMedia[]) : []
                }
                infoText={`${t_general('valid_file_type')}: .jpg .png .mp4`}
                updateUploads={onUploadMotivationFiles}
                updateHasError={() => {}}
                maxFileCount={1}
            />
        </Stack>
    );
};
