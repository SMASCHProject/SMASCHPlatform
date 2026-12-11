import { CircularProgress, Stack } from '@mui/material';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { deleteFile, deleteFiles } from '../../../api/files/deleteFiles';
import { prepareGalleryImages } from '../../../api/schools/helpers/prepareFormData';
import { updateSchool } from '../../../api/schools/updateSchool';
import { uploadSchoolImages } from '../../../api/schools/uploadSchoolImages';
import { SMASCHSnackbar } from '../../../components';
import { ModalStepper } from '../../../components/stepper';
import { useLocale, useToggle } from '../../../hooks';
import { getLogger } from '../../../logger/logger';
import {
    FileToUpload,
    MixedMedia,
    School,
    StrapiUploadFileField,
    UploadedMedia,
    UploadType
} from '../../../types';
import { mapEditSchoolForm } from '../../../types/School/mapping/mapEditSchoolForm';
import {
    checkIsFormValid,
    getLocalizedEntities,
    removeEmptyValues,
    sortMediaUpdates
} from '../../../utils';
import { EditSchoolStep, SchoolForm } from '../types';
import { GallerySection } from './edit-sections/GallerySection';
import { GeneralSection } from './edit-sections/GeneralSection';
import { InterestsSection } from './edit-sections/InterestsSection';

const logger = getLogger('editSchool');

type Props = {
    isOpen: boolean;
    close: () => void;
    // Called after a successful save, just before the modal closes
    onSaved: (allMediaUploaded: boolean) => void;
    school: School;
};

const mapNumberToStep = (step: number) => {
    switch (step) {
        case 0:
            return EditSchoolStep.General;
        case 1:
            return EditSchoolStep.Gallery;
        case 2:
            return EditSchoolStep.Interests;
    }
};

export const EditSchoolModal = ({ isOpen, close, onSaved, school }: Props) => {
    const t = useTranslations('general');
    const t_school = useTranslations('schools');
    const t_error = useTranslations('error');
    const { locale } = useLocale();
    const router = useRouter();

    const [isLoading, setIsLoading] = useState(false);
    const [fieldsDirty, setFieldsDirty] = useState<(keyof SchoolForm)[]>([]);
    const {
        pupilCount,
        pupilMinAge,
        pupilMaxAge,
        website,
        spokenLanguages,
        profileVisibility,
        interests,
        vision,
        motivation
    } = school;

    const filteredLanguages = getLocalizedEntities(spokenLanguages, locale);
    const [showSnackbar, toggleSnackbar] = useToggle();
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [activeStep, setActiveStep] = useState(0);

    const initialForm: SchoolForm = {
        [EditSchoolStep.General]: {
            pupilCount: { value: pupilCount, isMandatory: false },
            pupilMinAge: { value: pupilMinAge, isMandatory: false },
            pupilMaxAge: { value: pupilMaxAge, isMandatory: false },
            website: { value: website, isMandatory: false },
            spokenLanguages: { value: filteredLanguages, isMandatory: false },
            profileVisibility: { value: profileVisibility, isMandatory: true }
        },
        [EditSchoolStep.Gallery]: {
            galleryImages: { value: school.galleryImages, isMandatory: false }
        },
        [EditSchoolStep.Interests]: {
            interests: {
                value: removeEmptyValues(interests?.map(({ text }) => text)) ?? [],
                isMandatory: false
            },
            interestsMedia: {
                value: school.interestsMedia ? [school.interestsMedia] : [],
                isMandatory: false
            },
            vision: { value: vision?.text, isMandatory: false },
            visionMedia: {
                value: school.visionMedia ? [school.visionMedia] : [],
                isMandatory: false
            },
            motivation: { value: motivation?.text, isMandatory: false },
            motivationMedia: {
                value: school.motivationMedia ? [school.motivationMedia] : [],
                isMandatory: false
            }
        }
    };

    const [forms, updateForms] = useState<SchoolForm>(initialForm);

    const closePopup = () => {
        const shouldClose =
            fieldsDirty.length === 0 || confirm(t('edit_profile_navigation_warning'));
        if (shouldClose) {
            close();
            updateForms(initialForm);
        }
    };

    const toggleErrorSnackbar = (message?: string) => {
        setSnackbarMessage(message ?? t_error('title'));
        toggleSnackbar();
    };

    const updateFormValue = (step: EditSchoolStep) => (input: string, value: unknown) =>
        updateForms((state) =>
            produce(state, (draft) => {
                if (!draft[step] || !draft[step][input]) {
                    logger.warn({ input, step }, 'Form input not found in state');
                    return;
                }
                draft[step][input].value = value;
            })
        );

    const isSaveDisabled = useMemo(() => {
        if (isLoading) return true;
        const currentStep = mapNumberToStep(activeStep);
        if (currentStep === undefined) return true;

        const form = forms[currentStep];

        const isFormValid = checkIsFormValid(form);
        return !isFormValid;
    }, [isLoading, activeStep, forms]);

    /*
    Uploads new media into one school field. A failure is logged and reported back instead of
    aborting the save: the text fields are still worth saving, and the user is told afterwards.
    */
    const uploadMedia = async (media: FileToUpload[], field: StrapiUploadFileField) => {
        if (media.length === 0) return true;
        try {
            const formData = prepareGalleryImages(media, school.id, field);
            const res = await uploadSchoolImages(formData, school.documentId);
            if (res.error) throw new Error(res.error);
            return res.success;
        } catch (error) {
            logger.error(
                { err: error, schoolId: school.documentId, field },
                'Could not upload school media'
            );
            return false;
        }
    };

    /*
    Saves one of the single-media fields (interests, vision, motivation). The old file is only
    deleted once its replacement is uploaded -- after a rejected upload the field keeps its media
    instead of ending up empty.
    */
    const saveSingleMedia = async (
        oldMedia: UploadedMedia<UploadType> | undefined,
        media: MixedMedia[],
        field: StrapiUploadFileField
    ) => {
        const { mediaToUpload, mediaToDelete } = sortMediaUpdates(
            oldMedia ? [oldMedia] : [],
            media
        );
        const uploaded = await uploadMedia(mediaToUpload, field);
        if (uploaded && mediaToDelete.length > 0) {
            const { error } = await deleteFile(mediaToDelete[0].id);
            if (error)
                logger.error(
                    { err: error, schoolId: school.documentId, field },
                    'Could not delete replaced school media'
                );
        }
        return uploaded;
    };

    async function onSave() {
        setIsLoading(true);
        try {
            // Gallery Media
            const sortedGalleryMedia = sortMediaUpdates(
                school?.galleryImages ?? [],
                forms[EditSchoolStep.Gallery].galleryImages.value ?? []
            );
            const galleryUploaded = await uploadMedia(
                sortedGalleryMedia.mediaToUpload,
                StrapiUploadFileField.GalleryImage
            );
            if (sortedGalleryMedia.mediaToDelete.length > 0) {
                const { failedIndices } = await deleteFiles(
                    sortedGalleryMedia.mediaToDelete.map((m) => m.id)
                );
                if (failedIndices.length > 0)
                    logger.warn(
                        { failedIndices, schoolId: school.documentId },
                        'Could not delete some gallery media'
                    );
            }
            const interestsStep = forms[EditSchoolStep.Interests];
            const interestsUploaded = await saveSingleMedia(
                school.interestsMedia,
                interestsStep.interestsMedia.value ?? [],
                StrapiUploadFileField.InterestsMedia
            );
            const visionUploaded = await saveSingleMedia(
                school.visionMedia,
                interestsStep.visionMedia.value ?? [],
                StrapiUploadFileField.VisionMedia
            );
            const motivationUploaded = await saveSingleMedia(
                school.motivationMedia,
                interestsStep.motivationMedia.value ?? [],
                StrapiUploadFileField.MotivationMedia
            );

            const allMediaUploaded =
                galleryUploaded && interestsUploaded && visionUploaded && motivationUploaded;

            const schoolData = await mapEditSchoolForm(forms);
            const res = await updateSchool(school.documentId, schoolData);
            setIsLoading(false);
            if (!res || res.error) {
                if (res?.error)
                    logger.error(
                        { err: res.error, schoolId: school.documentId },
                        'Could not update school'
                    );
                toggleErrorSnackbar('Failed to update school.');
            } else {
                setFieldsDirty([]);
                // This component unmounts, show snackbar in the parent
                onSaved(allMediaUploaded);
                close();
                router.refresh();
            }
        } catch (error) {
            setIsLoading(false);
            logger.error(
                { err: error, schoolId: school.documentId },
                'Could not save school edits'
            );
        }
    }

    const steps = [
        {
            label: t_school('school_stepper_1'),
            content: (
                <GeneralSection
                    form={forms[EditSchoolStep.General]}
                    updateForm={updateFormValue(EditSchoolStep.General)}
                />
            )
        },
        {
            label: t_school('school_stepper_2'),
            content: (
                <GallerySection
                    form={forms[EditSchoolStep.Gallery]}
                    updateForm={updateFormValue(EditSchoolStep.Gallery)}
                />
            )
        },
        {
            label: t_school('school_stepper_3'),
            content: isLoading ? (
                <Stack justifyContent='center' alignItems='center' py={15}>
                    <CircularProgress size={40} />
                </Stack>
            ) : (
                <InterestsSection
                    form={forms[EditSchoolStep.Interests]}
                    updateForm={updateFormValue(EditSchoolStep.Interests)}
                />
            )
        }
    ];

    const isLastStep = activeStep === steps.length - 1;

    const onPrevious = () => {
        const backStep = activeStep - 1;
        setActiveStep(backStep);
    };

    const onNext = () => {
        if (isLastStep) onSave();
        else {
            const nextStep = activeStep + 1;
            setActiveStep(nextStep);
        }
    };

    return (
        <>
            <ModalStepper
                title={t('edit_school')}
                open={isOpen}
                submitText={t('save')}
                onClose={closePopup}
                steps={steps}
                activeStep={activeStep}
                onPreviousStep={onPrevious}
                onNextStep={onNext}
                isSubmitDisabled={isSaveDisabled}
            />
            <SMASCHSnackbar
                onClose={() => toggleSnackbar(false)}
                message={snackbarMessage}
                isOpen={showSnackbar}
                toggleIsOpen={toggleSnackbar}
            />
        </>
    );
};
