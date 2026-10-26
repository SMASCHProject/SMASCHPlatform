import { Box, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { FileUpload } from '../../../../components/file-upload/FileUpload';
import { ModalText } from '../../../../styles';
import { MixedMedia, UploadPurpose } from '../../../../types';
import { Form } from '../../types';
import { Intro } from '../../../../components';

type Props = {
    form: Form;
    updateForm: (key: string, value: unknown) => void;
};

export const GallerySection = ({ form, updateForm }: Props) => {
    const t_schools = useTranslations('schools');
    const t_file_upload = useTranslations('file_upload');
    const t_general = useTranslations('general');

    const onUploadFiles = (files: MixedMedia[]) => {
        updateForm('galleryImages', files);
    };

    return (
        <Stack gap={2}>
            <Box sx={{ backgroundColor: 'lightgrey' }} py={1.5} px={2}>
                <ModalText>{t_schools('school_snackbar_5')}</ModalText>
            </Box>
            <Intro
                title={t_schools('school_gallery_title')}
                tooltip={t_schools('school_gallery_tooltip')}
                description={t_schools('school_gallery_info')}
            />

            <FileUpload
                purpose={UploadPurpose.SchoolGallery}
                introText={t_file_upload('upload_file')}
                withPrivacyHint={false}
                uploads={form.galleryImages.value ? (form.galleryImages.value as MixedMedia[]) : []}
                infoText={`${t_general('valid_file_type')}: .jpg .png `}
                updateUploads={onUploadFiles}
                updateHasError={() => {}}
            />
        </Stack>
    );
};
