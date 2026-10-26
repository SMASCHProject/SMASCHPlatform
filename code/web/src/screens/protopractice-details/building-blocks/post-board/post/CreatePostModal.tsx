import { Box, Card, CircularProgress, Stack } from '@mui/material';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { addPostToBoard } from '../../../../../api/building-blocks/post/addPost';
import { uploadFilesToPostBoard } from '../../../../../api/building-blocks/post/uploadFiles';
import { ModalDialog, SMASCHSnackbar, SMASCHTextField } from '../../../../../components';
import { FileUpload } from '../../../../../components/file-upload/FileUpload';
import { MandatoryInputHint } from '../../../../../components/inputs';
import { useLocale, useTheme, useUser } from '../../../../../hooks';
import { getLogger } from '../../../../../logger/logger';
import { ModalText } from '../../../../../styles';
import { MixedMedia, UploadPurpose } from '../../../../../types';
import { PostSection } from '../../../../../types/BuildingBlock';
import { isFileToUpload, isObjectEmpty, isPupilAccount } from '../../../../../utils';
import { mapPostFormToBody, PostForm } from './types';

const logger = getLogger('createPost');

type Props = {
    isCreateModalOpen: boolean;
    toggleCreateModal: (open: boolean) => void;
    ppDocumentId: string;
    tabId: string;
    bbId: number;
    containerId: number;
    sectionId: number;
    afterCreate: (section: PostSection) => void;
};

export const CreatePostModal = ({
    isCreateModalOpen,
    toggleCreateModal,
    ppDocumentId,
    tabId,
    bbId,
    containerId,
    sectionId,
    afterCreate
}: Props) => {
    const { user } = useUser();
    const { locale } = useLocale();
    const { colors } = useTheme();
    const t_error = useTranslations('error');
    const [isLoading, setIsLoading] = useState(false);
    const [uploadError, setUploadError] = useState(false);
    const [fieldsDirty, setFieldsDirty] = useState<(keyof PostForm)[]>([]);
    const [uploads, setUploads] = useState<MixedMedia[]>([]);
    const t_bb = useTranslations('buildingblocks');
    const t_general = useTranslations('general');
    const t_schools = useTranslations('schools');
    const t_file_upload = useTranslations('file_upload');

    const initialForm = {
        title: { value: '', isMandatory: true },
        post: { value: '', isMandatory: true },
        media: { value: undefined, isMandatory: false },
        link: { value: undefined, isMandatory: false }
    };

    const [form, updateForm] = useState<PostForm>(initialForm);

    const isAdmin = (user && !isPupilAccount(user)) ?? false;

    const updateFormValue = (input: string, value: unknown) => {
        !fieldsDirty.includes(input) && setFieldsDirty(() => [...fieldsDirty, input]);
        updateForm((state) =>
            produce(state, (draft) => {
                if (!draft[input]) {
                    logger.warn({ input }, 'Form input not found in state');
                    return;
                }
                draft[input].value = value;
            })
        );
    };

    const isSaveDisabled = useMemo(() => {
        if (isLoading) return true;

        const noChanges = fieldsDirty.length === 0;
        const hasErrorOrMandatoryMissing = (form: PostForm) => {
            return !!Object.keys(form).find((inputName) => {
                const { isMandatory, hasError, value } = form[inputName];
                const mandatoryValueMissing = isMandatory && isObjectEmpty(value);
                return hasError || mandatoryValueMissing;
            });
        };

        const errorInForm = hasErrorOrMandatoryMissing(form);

        return noChanges || errorInForm;
    }, [isLoading, form, fieldsDirty.length]);

    const handleChange = ({ target }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        updateFormValue(target.name, target.value);

    const onCreatePost = async () => {
        setIsLoading(true);
        try {
            if (!user || !user.id) return;

            let mediaItems: { url: string; is360: boolean }[] = [];
            const filesToUpload = uploads.filter(isFileToUpload);
            if (filesToUpload.length > 0) {
                const uploadData = new FormData();
                uploadData.append('ppDocumentId', ppDocumentId);
                filesToUpload.forEach(({ data }) => uploadData.append('files', data));

                const urls = await uploadFilesToPostBoard(uploadData);
                if (!urls) {
                    setUploadError(true);
                    return;
                }
                // The urls come back in upload order; is360 never leaves the browser
                mediaItems = urls.map((url, i) => ({
                    url,
                    is360: filesToUpload[i]?.is360 ?? false
                }));
            }
            const postData = await mapPostFormToBody(form, mediaItems, isAdmin);
            const res = await addPostToBoard({
                locale,
                tabId,
                bbId,
                containerId,
                sectionId,
                authorId: user.id,
                post: postData
            });

            if (res.error) {
                logger.error({ err: res.error, bbId, sectionId }, 'Could not create post');
                setUploadError(true);
                return;
            }
            afterCreate(res.postSection as PostSection);
            toggleCreateModal(false);
        } catch (error) {
            logger.error({ err: error, bbId, sectionId }, 'Could not create post');
            setUploadError(true);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <>
            <SMASCHSnackbar
                isOpen={uploadError}
                toggleIsOpen={() => setUploadError(false)}
                message={t_error('title')}
                contentPropsSx={{ backgroundColor: colors.error }}
            />
            <ModalDialog
                open={isCreateModalOpen}
                onClose={() => toggleCreateModal(false)}
                onSubmit={onCreatePost}
                title={t_bb('modal_post_title')}
                modalContentStyle={{ width: 600 }}
                submitText={t_bb('post_add_button')}
                isSubmitDisabled={isSaveDisabled}
            >
                <Card>
                    {isLoading ? (
                        <Stack justifyContent={'center'} alignItems={'center'} py={15}>
                            <CircularProgress size={40} />
                        </Stack>
                    ) : (
                        <Stack gap={3} my={3}>
                            <SMASCHTextField
                                name='title'
                                required
                                label={t_general('title')}
                                allowedCharacters={50}
                                onChange={handleChange}
                            />
                            <SMASCHTextField
                                name='post'
                                required
                                label={t_bb('modal_post_textfield_2')}
                                allowedCharacters={2000}
                                multiline
                                rows={6}
                                onChange={handleChange}
                            />
                            <SMASCHTextField
                                name='link'
                                label={t_schools('school_link')}
                                onChange={handleChange}
                            />
                            <FileUpload
                                purpose={UploadPurpose.PostBoard}
                                introText={t_file_upload('upload_file')}
                                withPrivacyHint={false}
                                uploads={uploads}
                                infoText={`${t_general('valid_file_type')}: .jpg .png .mp4 .mp3 .wav .pdf .ppt .pptx`}
                                updateUploads={setUploads}
                                updateHasError={() => {}}
                                with360Toggle
                            />
                            <Box sx={{ backgroundColor: 'lightgrey' }} py={1.5} px={2}>
                                <ModalText>{t_bb('modal_post_snackbar')}</ModalText>
                            </Box>
                            <MandatoryInputHint />
                        </Stack>
                    )}
                </Card>
            </ModalDialog>
        </>
    );
};
