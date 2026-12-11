import { useTheme } from '@emotion/react';
import { Delete, UploadFile } from '@mui/icons-material';
import { CircularProgress, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { uploadProfilePicture } from '../../../api/files';
import { deleteFile } from '../../../api/files/deleteFiles';
import { prepareFormDataForUpload } from '../../../api/helpers';
import { Aspect, CropModal, ProfilePicture, SMASCHSnackbar, TextButton } from '../../../components';
import { useImageConversion } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import { Row, ScreenReaderOnly } from '../../../styles';
import {
    FileToUpload,
    FileUploadError,
    StrapiUploadFileField,
    StrapiUploadFileRef,
    UploadPurpose
} from '../../../types/Upload';
import { ProfilePicture as ProfilePictureType } from '../../../types/User';
import { formatBytes } from '../../../utils';
import { validateFile } from '../../../utils/files';
import {
    checkUploadableType,
    getAllowedMimeTypes,
    getMaxFileBytes
} from '../../../utils/uploadPolicy';
import { CameraIcon, EmptyPicture } from './styles';

const logger = getLogger('profilePicture');

/*
The id never leaves the browser: prepareFormDataForUpload sends name, caption and alternativeText,
nothing else, and nothing here reads upload.id. There is one profile picture at a time, so a
constant does the job -- Date.now() only made the value impure and handed the local state a
different id than the record that was uploaded.
*/
const PROFILE_PICTURE_UPLOAD_ID = 1;

type ProfileImageWithUploadProps = {
    size?: number;
    userId: number;
    picture: ProfilePictureType | undefined;
    toggleSnackbar?: (value?: boolean | undefined) => void;
};

export const ProfileImageWithUpload = ({
    size = 80,
    userId,
    picture,
    toggleSnackbar
}: ProfileImageWithUploadProps) => {
    const router = useRouter();
    const [profilePicture, setProfilePicture] = useState(picture?.url);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [fileInCropping, setCroppingFile] = useState<File | undefined>();
    const [upload, setUpload] = useState<FileToUpload>();
    const [fileUploadErrorMessage, setFileUploadErrorMessage] = useState<
        FileUploadError | undefined
    >();
    const { colors } = useTheme();
    const t_error = useTranslations('error');
    const t = useTranslations('file_upload');
    const { isConverting, convert } = useImageConversion();

    const addFile = async (file: File) => {
        let uploadable: File;
        try {
            // Decode iPhone/iPad HEIC to JPEG in the browser; the CMS cannot decode HEVC, and the
            // canvas crop cannot draw an undecodable image either.
            uploadable = await convert(file);
        } catch {
            setFileUploadErrorMessage(FileUploadError.IMAGE_ERROR);
            return;
        }

        setUpload({ id: PROFILE_PICTURE_UPLOAD_ID, name: uploadable.name, data: uploadable });
        // Type only: the size limit applies to the cropped avatar, not to the source photo
        const typeError = checkUploadableType(uploadable.type, UploadPurpose.ProfilePicture);
        if (typeError) setFileUploadErrorMessage(typeError);
        else setCroppingFile(uploadable);
    };

    const handleFileInput = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) await addFile(file);
    };

    const onSaveCroppedImage = async (croppedImage: Blob) => {
        if (!fileInCropping) return;

        const isValid = await validateFile(
            croppedImage,
            0,
            UploadPurpose.ProfilePicture,
            setFileUploadErrorMessage
        );
        if (!isValid) {
            // close cropping modal if not valid
            setCroppingFile(undefined);
            return;
        }

        const croppedUpload: FileToUpload = {
            id: PROFILE_PICTURE_UPLOAD_ID,
            name: fileInCropping.name,
            data: croppedImage
        };

        setUpload(croppedUpload);
        setProfilePicture(URL.createObjectURL(croppedImage));
        saveProfilePictureToStrapi(croppedUpload);

        setCroppingFile(undefined);
    };

    const saveProfilePictureToStrapi = async (profilePicture: FileToUpload) => {
        const profilePictureData = prepareFormDataForUpload([profilePicture], {
            parentId: userId.toString(),
            collectionRef: StrapiUploadFileRef.User,
            fieldType: StrapiUploadFileField.ProfilePicture
        });
        if (profilePictureData) {
            const profilePictureUpload = await uploadProfilePicture(userId, profilePictureData[0]);

            if (!profilePictureUpload) {
                // Drop the optimistic preview, the picture was never saved
                setProfilePicture(picture?.url);
                setFileUploadErrorMessage(FileUploadError.UPLOAD_ERROR);
            } else {
                // if a previous profile picture exists, delete it
                const error = await removeProfilePicture();
                error &&
                    logger.error(
                        { err: error, userId },
                        'Could not remove previous profile picture'
                    );
                toggleSnackbar && toggleSnackbar();
                router.refresh();
            }
        }
    };

    const onUploadClick = () => fileInputRef?.current?.click();

    const removeProfilePicture = async () => {
        if (picture) {
            const { error } = await deleteFile(picture.id);
            if (error)
                return new Error(`Profile picture (ID: ${picture.id}) could not be deleted.`);
        }
    };

    const onClickDelete = async () => {
        const error = await removeProfilePicture();
        if (error) logger.error({ err: error, userId }, 'Could not delete profile picture');
        else setProfilePicture(undefined);
    };

    return (
        <>
            <Stack
                direction={'row'}
                justifyContent={'space-between'}
                alignItems={'baseline'}
                width={'100%'}
            >
                {profilePicture ? (
                    <ProfilePicture imageUrl={profilePicture} size={size} />
                ) : (
                    <EmptyPicture>
                        <CameraIcon />
                    </EmptyPicture>
                )}
                <input
                    id='upload'
                    type='file'
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    onChange={handleFileInput}
                    //removing the event.target.value lets the user upload the same file back to back
                    onClick={(event) => {
                        const inputElement = event.target as HTMLInputElement;
                        inputElement.value = '';
                    }}
                    accept={getAllowedMimeTypes(UploadPurpose.ProfilePicture).join(',')}
                />
                <Row gap={1}>
                    <TextButton
                        icon={<Delete />}
                        onClick={onClickDelete}
                        label={t('delete')}
                        themeColor={colors.disabledText}
                    />
                    <TextButton
                        icon={isConverting ? <CircularProgress size={20} /> : <UploadFile />}
                        onClick={isConverting ? undefined : onUploadClick}
                        label={isConverting ? t('converting_image') : t('upload_photo')}
                    />
                    <ScreenReaderOnly aria-live='polite' aria-atomic='true'>
                        {isConverting ? t('converting_image') : ''}
                    </ScreenReaderOnly>
                </Row>
            </Stack>
            {fileInCropping && (
                <div>
                    <CropModal
                        open={!!fileInCropping}
                        title={fileInCropping.name}
                        imageSrc={URL.createObjectURL(fileInCropping)}
                        mimeType={fileInCropping.type}
                        onClose={() => {
                            setCroppingFile(undefined);
                        }}
                        onError={() => {
                            setFileUploadErrorMessage(FileUploadError.UPLOAD_ERROR);
                        }}
                        onSave={onSaveCroppedImage}
                        circular
                        aspect={Aspect.Square}
                    />
                </div>
            )}

            <SMASCHSnackbar
                isOpen={!!fileUploadErrorMessage}
                toggleIsOpen={() => setFileUploadErrorMessage(undefined)}
                message={
                    fileUploadErrorMessage
                        ? t(fileUploadErrorMessage, {
                              filename: upload ? upload.name : '',
                              maxFileSize: formatBytes(
                                  getMaxFileBytes(UploadPurpose.ProfilePicture)
                              )
                          })
                        : t_error('title')
                }
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </>
    );
};
