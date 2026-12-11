import { Check, Close, Delete, UploadFile, VisibilityOff } from '@mui/icons-material';
import { CircularProgress } from '@mui/material';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { IconButton, SMASCHSnackbar, TextButton } from '../../../../components';
import { useImageConversion, useTheme } from '../../../../hooks';
import { useTranslateText } from '../../../../hooks/useTranslate';
import { Body2Bold, Body3, ScreenReaderOnly } from '../../../../styles';
import { PostIt } from '../../../../types/BuildingBlock';
import { FileUploadError, UploadPurpose } from '../../../../types/Upload';
import { formatBytes } from '../../../../utils';
import { validateFile } from '../../../../utils/files';
import { getAllowedMimeTypes, getMaxFileBytes } from '../../../../utils/uploadPolicy';
import {
    ImagePickerContainer,
    InnerImagePicker,
    StickyNoteContainer,
    StickyNoteControls,
    StickyNoteInput,
    StickyNoteText
} from './styles';

interface Props {
    postIt?: PostIt;
    onDeletePost?: (postId: number) => void;
    onSubmitPostText?: (value: string) => void;
    onSubmitPostImage?: (value: File) => void;
    onApprovePostIt?: (postId: number) => void;
    shouldTranslatePostIts?: boolean;
    translationLanguage: string;
    isHidden?: boolean;
    needsAdminApprove?: boolean;
    disabled?: boolean;
}
const StickyNote = ({
    postIt,
    onDeletePost,
    onSubmitPostText,
    onSubmitPostImage,
    onApprovePostIt,
    shouldTranslatePostIts = false,
    translationLanguage,
    isHidden,
    needsAdminApprove,
    disabled
}: Props) => {
    const t = useTranslations('pp');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const t_general = useTranslations('general');
    const t_bb = useTranslations('buildingblocks');
    const t_file_upload = useTranslations('file_upload');
    const { colors } = useTheme();
    const { isConverting, convert } = useImageConversion();
    const [value, setValue] = useState('');
    const [selectedImage, setSelectedImage] = useState<File | undefined>(undefined);
    const [fileUploadError, setFileUploadError] = useState<FileUploadError | undefined>();
    // The rejected file never reaches selectedImage, so its name is kept separately for the message
    const [rejectedFileName, setRejectedFileName] = useState('');
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const isDisabled = disabled || isConverting || !!fileUploadError;

    const {
        translatedText: translatedText,
        setShouldTranslate,
        translationError,
        setTranslationError
    } = useTranslateText(postIt?.postItText, translationLanguage);

    useEffect(() => {
        const shouldTranslate = !!(shouldTranslatePostIts && postIt?.postItText);
        setShouldTranslate(shouldTranslate);
    }, [shouldTranslatePostIts, postIt?.postItText, setShouldTranslate]);

    const addPostIt = () => {
        if (onSubmitPostText) {
            onSubmitPostText(value);
            setValue('');
        }
    };

    const addImagePostIt = () => {
        if (onSubmitPostImage && selectedImage) {
            onSubmitPostImage(selectedImage);
            setSelectedImage(undefined);
        }
    };

    const onUploadClick = () => fileInputRef?.current?.click();

    // A post-it carries exactly one image, so the already-uploaded total size is always 0
    const onSelectImage = async (file: File) => {
        setFileUploadError(undefined);
        setRejectedFileName(file.name);

        let uploadable: File;
        try {
            uploadable = await convert(file);
        } catch {
            setFileUploadError(FileUploadError.IMAGE_ERROR);
            return;
        }

        const isValid = await validateFile(uploadable, 0, UploadPurpose.Postit, setFileUploadError);
        if (!isValid) return;

        setSelectedImage(uploadable);
    };

    if (onSubmitPostText) {
        return (
            <StickyNoteContainer>
                <StickyNoteInput
                    disableUnderline
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={t('add_post')}
                    multiline
                    maxRows={6}
                    autoComplete='off'
                    fullWidth
                    inputProps={{
                        maxLength: 130
                    }}
                    disabled={isDisabled}
                />
                {value && (
                    <StickyNoteControls stretch>
                        <IconButton
                            aria-label={t_a11y('discard_note')}
                            icon={<Close />}
                            onClick={() => setValue('')}
                            disabled={isDisabled}
                        />
                        <IconButton
                            aria-label={t_a11y('add_note')}
                            icon={<Check />}
                            onClick={addPostIt}
                            disabled={isDisabled}
                        />
                    </StickyNoteControls>
                )}
            </StickyNoteContainer>
        );
    }

    if (onSubmitPostImage) {
        {
            return selectedImage ? (
                <StickyNoteContainer>
                    <Image
                        src={URL.createObjectURL(selectedImage)}
                        height={120}
                        width={180}
                        style={{ objectFit: 'cover', maxHeight: 120, maxWidth: 180 }}
                        alt={selectedImage.name}
                    />
                    <StickyNoteControls stretch>
                        <IconButton
                            aria-label={t_a11y('discard_image')}
                            icon={<Close />}
                            onClick={() => setSelectedImage(undefined)}
                        />
                        <IconButton
                            aria-label={t_a11y('add_image_note')}
                            icon={<Check />}
                            onClick={addImagePostIt}
                        />
                    </StickyNoteControls>
                </StickyNoteContainer>
            ) : (
                <>
                    <ImagePickerContainer>
                        <InnerImagePicker onClick={onUploadClick} disabled={isDisabled}>
                            {isConverting ? (
                                <CircularProgress size={20} />
                            ) : (
                                <UploadFile color={isDisabled ? 'disabled' : 'secondary'} />
                            )}
                            <Body2Bold color={isDisabled ? 'text.disabled' : 'primary'}>
                                {isConverting
                                    ? t_file_upload('converting_image')
                                    : t_file_upload('upload_photo')}
                            </Body2Bold>
                            <input
                                id='upload'
                                type='file'
                                ref={fileInputRef}
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) onSelectImage(file);
                                }}
                                //removing the event.target.value lets the user upload the same file back to back
                                onClick={(event) => {
                                    const inputElement = event.target as HTMLInputElement;
                                    inputElement.value = '';
                                }}
                                accept={getAllowedMimeTypes(UploadPurpose.Postit).join(',')}
                                style={{ display: 'none' }}
                                disabled={isDisabled}
                            />
                        </InnerImagePicker>
                    </ImagePickerContainer>
                    <ScreenReaderOnly aria-live='polite' aria-atomic='true'>
                        {isConverting ? t_file_upload('converting_image') : ''}
                    </ScreenReaderOnly>
                    <SMASCHSnackbar
                        isOpen={!!fileUploadError}
                        toggleIsOpen={() => setFileUploadError(undefined)}
                        message={
                            fileUploadError
                                ? t_file_upload(fileUploadError, {
                                      filename: rejectedFileName,
                                      maxFileSize: formatBytes(
                                          getMaxFileBytes(UploadPurpose.Postit)
                                      )
                                  })
                                : ''
                        }
                        contentPropsSx={{ backgroundColor: colors.error }}
                    />
                </>
            );
        }
    }

    if (!postIt) return null;
    const { id, postItText, imageUrl, isApproved } = postIt;

    if (!postItText && !imageUrl) return null;

    if ((needsAdminApprove && !isApproved && !onApprovePostIt) || isHidden)
        return (
            <StickyNoteContainer
                key={id}
                sx={{ alignItems: 'center', justifyContent: 'end', p: 2 }}
            >
                <VisibilityOff sx={{ flex: 1, color: 'text.disabled', height: 60, width: 60 }} />
                <Body3 sx={{ color: 'text.disabled' }}>{t_bb('hidden')}</Body3>
            </StickyNoteContainer>
        );

    if (postItText) {
        return (
            <>
                <StickyNoteContainer key={id}>
                    <StickyNoteText sx={{ maxHeight: onDeletePost ? 120 : 160 }}>
                        {translatedText}
                    </StickyNoteText>
                    {onDeletePost && (
                        <StickyNoteControls stretch>
                            <IconButton
                                aria-label={t_a11y('delete_note')}
                                icon={<Delete />}
                                onClick={() => onDeletePost(id)}
                            />
                            {onApprovePostIt && (
                                <TextButton
                                    sx={{ maxHeight: 32 }}
                                    label={t_general('approve')}
                                    icon={<Check />}
                                    onClick={() => onApprovePostIt(id)}
                                />
                            )}
                        </StickyNoteControls>
                    )}
                </StickyNoteContainer>
                <SMASCHSnackbar
                    isOpen={translationError}
                    toggleIsOpen={() => setTranslationError(false)}
                    message={t_general('translation_error')}
                    contentPropsSx={{ backgroundColor: colors.error }}
                />
            </>
        );
    }

    if (imageUrl) {
        return (
            <StickyNoteContainer key={id}>
                <Image
                    priority
                    alt={t_a11y('post_it_image')}
                    key={imageUrl}
                    src={imageUrl}
                    height={160}
                    width={180}
                    style={{
                        objectFit: 'cover',
                        maxHeight: onDeletePost ? 120 : 160,
                        maxWidth: 180
                    }}
                />
                {onDeletePost && (
                    <StickyNoteControls stretch>
                        <IconButton
                            aria-label={t_a11y('delete_note')}
                            icon={<Delete />}
                            onClick={() => onDeletePost(id)}
                        />
                        {onApprovePostIt && (
                            <TextButton
                                sx={{ maxHeight: '32px', themeColor: 'primary' }}
                                label={t_general('approve')}
                                icon={<Check />}
                                themeColor='primary'
                                onClick={() => onApprovePostIt(id)}
                            />
                        )}
                    </StickyNoteControls>
                )}
            </StickyNoteContainer>
        );
    }

    return null;
};

export { StickyNote };
