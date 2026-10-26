'use client';
import { FileUpload as FileUploadIcon, UploadFile } from '@mui/icons-material';
import { BoxProps, Checkbox, CircularProgress } from '@mui/material';
import { useTranslations } from 'next-intl';
import React, { useRef, useState } from 'react';
import { IconButton, ModalDialog, SMASCHSnackbar, SMASCHTextField, TextButton } from '..';
import {
    useBreakpoint,
    useDragAndDrop,
    useImageConversion,
    useTheme,
    useToggle,
    useUser
} from '../../hooks';
import { getLogger } from '../../logger/logger';
import { Body1, Center, Column, Row, ScreenReaderOnly } from '../../styles';
import { getBreakpointValue, isCompact } from '../../types';
import { FileToUpload, FileUploadError, MixedMedia, UploadPurpose } from '../../types/Upload';
import {
    formatBytes,
    getPendingUploadBytes,
    isImage,
    isLink,
    isURL,
    isUploadedMedia,
    onEnter
} from '../../utils';
import { validateFile } from '../../utils/files';
import {
    checkUploadableType,
    getAllowedMimeTypes,
    getMaxFileBytes
} from '../../utils/uploadPolicy';
import { Aspect, CropModal } from './CropModal';
import { FileList } from './FileList';
import {
    DataPrivacyHint,
    DataPrivacyText,
    SourceInputs,
    UploadBox,
    UploadInfoText
} from './styles';

const logger = getLogger('fileUpload');

interface Props extends BoxProps {
    title?: string;
    infoText?: string;
    uploads?: MixedMedia[];
    updateUploads: (files: MixedMedia[]) => void;
    updateHasError: (hasError: boolean) => void;
    // Decides the accepted file types and the per-file size limit (src/utils/uploadPolicy.ts)
    purpose: UploadPurpose;
    withDescription?: boolean;
    withSource?: boolean;
    maxFileCount?: number;
    withLinkUpload?: boolean;
    withCropping?: boolean;
    withPrivacyHint?: boolean;
    fixedAspectRatio?: Aspect | number;
    introText?: string;
    with360Toggle?: boolean;
}

export function FileUpload({
    title,
    infoText,
    uploads = [],
    updateUploads,
    updateHasError,
    withDescription,
    withSource,
    maxFileCount,
    withLinkUpload,
    purpose,
    withCropping = true,
    withPrivacyHint = true,
    fixedAspectRatio,
    introText,
    with360Toggle,
    ...boxProps
}: Props) {
    const t = useTranslations('file_upload');
    // Screen-reader only, hence in the a11y namespace of the dictionaries, never visible text
    const t_a11y = useTranslations('a11y');
    const t_general = useTranslations('general');
    const t_error = useTranslations('error');
    const { colors } = useTheme();
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const breakpoint = useBreakpoint();
    const { user } = useUser();
    const { isConverting, convert } = useImageConversion();

    /*
    The drop target lives in state, not in a ref: useDragAndDrop registers its listeners in an
    effect keyed on the element. Read from a ref during render it was null on the first pass, and
    nothing re-read it -- so the listeners only attached if some other state change happened to
    re-render the component.
    */
    const [dropTarget, setDropTarget] = useState<HTMLElement | null>(null);
    const [showDataPrivacyModal, toggleDataPrivacyModal] = useToggle();
    const [isDraggingOver, setIsDraggingOver] = useToggle();
    const [linkInput, updateLinkInput] = useState('');
    const [isLinkInputValid, setIsLinkInputValid] = useState(true);
    const [fileInCropping, setCroppingFile] = useState<File | undefined>();
    const [fileInfoModalOpenFor, setFileInfoModalOpenFor] = useState<MixedMedia>();
    const [descriptionInputValue, setDescriptionInputValue] = useState('');
    const [sourceInputValue, setSourceInputValue] = useState('');
    const [currentUserIsSource, toggleCurrentUserIsSource] = useToggle();

    const [lastUpdatedFileName, setLastUpdatedFileName] = useState<string>('');
    const [fileUploadErrorMessage, setFileUploadErrorMessage] = useState<
        FileUploadError | undefined
    >();

    const maxFileCountReached = maxFileCount && uploads.length >= maxFileCount;

    // Ported from tash-frontend. The two privacy texts now live in the dictionaries, so the hint
    // shows whenever the consumer opts in via withPrivacyHint.
    const showPrivacyHint = withPrivacyHint;

    const userSource = '';

    /* 
      in rare cases, the file size of a .jpeg increases after cropping
      https://graphicdesign.stackexchange.com/questions/51631/why-does-a-jpegs-file-size-increase-after-cropping-and-saving-for-web-in-photosh 
    
    */
    const onSaveCroppedImage = async (croppedImage: Blob) => {
        if (!fileInCropping) return;

        const isValid = await validateFile(
            croppedImage,
            getPendingUploadBytes(uploads),
            purpose,
            setFileUploadErrorMessage
        );
        if (!isValid) {
            // close cropping modal if not valid
            setCroppingFile(undefined);
            return;
        }

        updateUploads([
            ...uploads,
            {
                id: Date.now(),
                name: fileInCropping.name,
                data: croppedImage
            }
        ]);

        setCroppingFile(undefined);
    };

    const handleCropError = () => {
        setCroppingFile(undefined);
        setFileUploadErrorMessage(FileUploadError.IMAGE_CROP);
    };

    // Trigger a click event on the hidden file input
    const onUploadClick = () => fileInputRef?.current?.click();

    // we pass uploads as parameter to prevent possible stale closure
    const addFile = async (file: File, uploads: MixedMedia[]) => {
        // ignore when upload is already in list
        const freshlyUploadedFiles = uploads.filter((u) => !isUploadedMedia(u)) as FileToUpload[];
        if (freshlyUploadedFiles.find(({ data }) => data === file)) return;
        setFileUploadErrorMessage(undefined);
        setLastUpdatedFileName(file.name);

        let uploadable: File;
        try {
            // Decode iPhone/iPad HEIC to JPEG in the browser; the CMS cannot decode HEVC, and the
            // canvas crop below cannot draw an undecodable image either.
            uploadable = await convert(file);
        } catch {
            setFileUploadErrorMessage(FileUploadError.IMAGE_ERROR);
            return;
        }

        if (isImage(uploadable) && withCropping) {
            // Type only: size and decoding are checked on the cropped result
            const typeError = checkUploadableType(uploadable.type, purpose);
            if (typeError) setFileUploadErrorMessage(typeError);
            else setCroppingFile(uploadable);
        } else {
            // for other files like pdfs or docs
            const isValid = await validateFile(
                uploadable,
                getPendingUploadBytes(uploads),
                purpose,
                setFileUploadErrorMessage
            );
            if (!isValid) {
                return;
            }

            updateUploads([
                ...uploads,
                {
                    id: Date.now(),
                    data: uploadable,
                    name: uploadable.name
                }
            ]);
        }
    };

    // Declared after addFile on purpose: handleDrop calls it.
    const handleDrop = (event: DragEvent) => {
        setIsDraggingOver(false);
        event.preventDefault();
        const file = event.dataTransfer?.files[0];

        if (file) addFile(file, uploads);
    };

    const handleDragOver = () => setIsDraggingOver(true);
    const handleLeaveDragOver = () => setIsDraggingOver(false);

    useDragAndDrop(dropTarget, handleDrop, handleDragOver, handleLeaveDragOver);

    const handleFileInput = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (file) await addFile(file, uploads);
    };

    const onAddLink = () => {
        const isValid = isURL(linkInput);
        setIsLinkInputValid(isValid);
        updateHasError(!isValid);

        if (
            !isValid ||
            uploads.find((u) => (isUploadedMedia(u) ? u.url === linkInput : u.data === linkInput))
        )
            return;

        updateUploads([...uploads, { id: Date.now(), data: linkInput }]);
        updateLinkInput('');
    };

    const removeFile = (id: number) => updateUploads(uploads.filter((f) => f.id !== id));

    const toggle360 = (id: number) => {
        updateUploads(
            uploads.map((u) => (u.id === id ? { ...u, is360: !(u as FileToUpload).is360 } : u))
        );
    };

    const openFileInfoModal = (fileId: number) => {
        const upload = uploads.find((u) => u.id === fileId);
        upload && setFileInfoModalOpenFor(upload);
        upload?.description && setDescriptionInputValue(upload?.description);

        if (upload?.source)
            upload.source === userSource
                ? toggleCurrentUserIsSource(true)
                : setSourceInputValue(upload?.source);
    };

    const getModalTitle = () => {
        if (!fileInfoModalOpenFor) return;
        if (isUploadedMedia(fileInfoModalOpenFor))
            return fileInfoModalOpenFor.name ?? fileInfoModalOpenFor.url;
        else
            return isLink(fileInfoModalOpenFor?.data)
                ? fileInfoModalOpenFor?.data
                : (fileInfoModalOpenFor as FileToUpload).name;
    };

    const resetValues = () => {
        setFileInfoModalOpenFor(undefined);
        setDescriptionInputValue('');
        setSourceInputValue('');
        toggleCurrentUserIsSource(false);
        setLastUpdatedFileName('');
        setFileUploadErrorMessage(undefined);
    };

    const submitFileInfo = () => {
        let newSourceValue: string;

        if (!currentUserIsSource) newSourceValue = sourceInputValue;
        else if (currentUserIsSource && user !== undefined) {
            newSourceValue = userSource;
        } else logger.warn('Could not update file source: no current user');

        updateUploads(
            uploads.map((upload) =>
                upload.id === fileInfoModalOpenFor?.id
                    ? {
                          ...upload,
                          description: descriptionInputValue,
                          source: newSourceValue
                      }
                    : upload
            )
        );

        resetValues();
    };

    return (
        <>
            <Center gap={3} style={{ height: 'auto' }}>
                {!maxFileCountReached && withLinkUpload ? (
                    <SMASCHTextField
                        fullWidth
                        name='links'
                        isValid={isLinkInputValid}
                        value={linkInput}
                        placeholder={t('upload_link_input_placeholder')}
                        label={t('upload_link_input_label')}
                        slotProps={{
                            input: {
                                endAdornment: (
                                    <IconButton
                                        aria-label={t_a11y('add_link')}
                                        icon={<FileUploadIcon color='inherit' />}
                                        onClick={onAddLink}
                                    />
                                )
                            }
                        }}
                        onKeyDown={onEnter(onAddLink)}
                        onChange={(e) => updateLinkInput(e.target.value)}
                    />
                ) : null}
                {!maxFileCountReached ? (
                    <UploadBox
                        ref={setDropTarget}
                        onClick={isConverting ? undefined : onUploadClick}
                        py={5}
                        isDraggingOver={isDraggingOver}
                        {...boxProps}
                    >
                        <input
                            type='file'
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleFileInput}
                            accept={getAllowedMimeTypes(purpose).join(',')}
                        />
                        {isConverting ? (
                            <>
                                <CircularProgress size={48} />
                                <TextButton label={t('converting_image')} />
                            </>
                        ) : (
                            <>
                                <UploadFile sx={{ width: 48, height: 48, color: '#46464A' }} />
                                <TextButton label={title ?? t('upload_file')} />
                                {infoText && <UploadInfoText>{infoText}</UploadInfoText>}
                            </>
                        )}
                    </UploadBox>
                ) : null}
                <ScreenReaderOnly aria-live='polite' aria-atomic='true'>
                    {isConverting ? t('converting_image') : ''}
                </ScreenReaderOnly>

                {showPrivacyHint && (
                    <DataPrivacyHint>
                        {/*
                            tash makes the whole tinted box the click target, which is neither
                            focusable nor named. The button carries the interaction here, the box
                            stays decoration.
                        */}
                        <TextButton
                            label={t('data_privacy_title')}
                            onClick={() => toggleDataPrivacyModal(true)}
                        />
                    </DataPrivacyHint>
                )}
                <FileList
                    uploads={uploads}
                    withDescription={!!withDescription}
                    withSource={!!withSource}
                    onRemoveItem={removeFile}
                    onEditFileInfo={openFileInfoModal}
                    onToggle360={with360Toggle ? toggle360 : undefined}
                />
            </Center>
            <ModalDialog
                hideCancel
                open={showDataPrivacyModal}
                title={showPrivacyHint ? t('data_privacy_title') : ''}
                onClose={() => toggleDataPrivacyModal(false)}
                onSubmit={() => toggleDataPrivacyModal(false)}
            >
                <DataPrivacyText>{showPrivacyHint ? t('data_privacy_body') : ''}</DataPrivacyText>
            </ModalDialog>
            <ModalDialog
                open={fileInfoModalOpenFor !== undefined}
                title={getModalTitle() ?? ''}
                onClose={resetValues}
                onSubmit={submitFileInfo}
                submitText={t_general('save')}
                modalContentStyle={{
                    maxWidth: getBreakpointValue(breakpoint, 248, 348, 489)
                }}
            >
                <Column mt={2} mb={3} gap={2}>
                    {introText && <Body1>{introText}</Body1>}
                    {withDescription ? (
                        <SMASCHTextField
                            fullWidth
                            allowedCharacters={100}
                            label={t('add_file_description')}
                            value={descriptionInputValue}
                            onChange={(e) => setDescriptionInputValue(e.target.value)}
                            sx={{
                                width: getBreakpointValue(breakpoint, 200, 300, 441)
                            }}
                        />
                    ) : null}
                    {withSource ? (
                        <SourceInputs breakpoint={breakpoint}>
                            <Row
                                mr={isCompact(breakpoint) ? 0 : 3}
                                mb={isCompact(breakpoint) ? 1 : 0}
                            >
                                <Checkbox
                                    checked={currentUserIsSource}
                                    value={currentUserIsSource}
                                    onChange={() => toggleCurrentUserIsSource()}
                                    slotProps={{
                                        input: {
                                            'aria-label': t('source_checkbox_label')
                                        }
                                    }}
                                />
                                <Body1>{t('source_checkbox_label')}</Body1>
                            </Row>
                            <SMASCHTextField
                                sx={{ flex: 1 }}
                                disabled={currentUserIsSource}
                                label={t('source_input_label')}
                                value={currentUserIsSource ? '' : sourceInputValue}
                                onChange={(e) => setSourceInputValue(e.target.value)}
                            />
                        </SourceInputs>
                    ) : null}
                </Column>
            </ModalDialog>
            {withCropping && fileInCropping && (
                <div>
                    <CropModal
                        open={!!fileInCropping}
                        title={fileInCropping.name}
                        imageSrc={URL.createObjectURL(fileInCropping)}
                        mimeType={fileInCropping.type}
                        onClose={() => setCroppingFile(undefined)}
                        onError={handleCropError}
                        onSave={onSaveCroppedImage}
                        aspect={fixedAspectRatio}
                    />
                </div>
            )}
            <SMASCHSnackbar
                isOpen={!!fileUploadErrorMessage}
                toggleIsOpen={() => setFileUploadErrorMessage(undefined)}
                message={
                    fileUploadErrorMessage
                        ? t(fileUploadErrorMessage, {
                              filename: lastUpdatedFileName,
                              maxFileSize: formatBytes(getMaxFileBytes(purpose))
                          })
                        : t_error('title')
                }
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </>
    );
}
