import { CircularProgress, FormControlLabel, Radio, RadioGroup, Stack } from '@mui/material';
import { isAfter } from 'date-fns';
import { produce } from 'immer';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { ModalDialog, SMASCHTextField } from '../../../../components';
import {
    MandatoryInputHint,
    SMASCHDatePicker,
    SMASCHTimePicker,
    TextFieldLabel
} from '../../../../components/inputs';
import { useToggle, useUser } from '../../../../hooks';
import { getLogger } from '../../../../logger/logger';
import { Body2, Column, Row } from '../../../../styles';
import { Meeting, MeetingType, RCreateMeetingData } from '../../../../types/BuildingBlock';
import { mapCreateMeetingFormToData } from '../../../../types/BuildingBlock/mapping/meeting-board/mapCreateMeeting';
import { checkIsFormValid, makeDateFromTimeSring } from '../../../../utils';
import { MeetingForm } from './types';

const logger = getLogger('announceMeeting');

type Props = {
    onSubmit: (meetingData: RCreateMeetingData) => Promise<void>;
    isPreview: boolean;
    meeting?: Meeting;
    isOpen: boolean;
    toggleModal: (open: boolean) => void;
};

const EditCreateMeetingModal = ({ isOpen, toggleModal, onSubmit, isPreview, meeting }: Props) => {
    const t = useTranslations('buildingblocks');
    const t_general = useTranslations('general');
    const { user } = useUser();
    const [isLoading, setIsLoading] = useToggle(false);

    // Used to prevent browser crash on multiple open Pickers
    const [pickerOpen, setPickerOpen] = useState<string | undefined>();
    const endTime = new Date();
    endTime.setHours(endTime.getHours() + 2);

    const initialForm = {
        title: { value: meeting?.title?.text ?? '', isMandatory: true },
        description: { value: meeting?.description?.text ?? '', isMandatory: true },
        meetingType: { value: meeting?.meetingType ?? MeetingType.Online, isMandatory: true },
        meetingLink: {
            value: meeting?.meetingLink ?? '',
            isMandatory: meeting?.meetingType !== MeetingType.Analogue
        },
        location: {
            value: meeting?.location ?? '',
            isMandatory: meeting ? meeting.meetingType !== MeetingType.Online : false
        },
        additionalInformation: {
            value: meeting?.additionalInformation?.text ?? '',
            isMandatory: false
        },
        startTime: {
            value: meeting?.startTime ? makeDateFromTimeSring(meeting.startTime) : new Date(),
            isMandatory: true
        },
        endTime: {
            value: meeting?.endTime ? makeDateFromTimeSring(meeting?.endTime) : endTime,
            isMandatory: true
        },
        date: {
            value: meeting?.date ? new Date(meeting.date) : new Date(),
            hasError: !!meeting?.date && isAfter(new Date(), new Date(meeting.date)),
            isMandatory: true
        }
    };
    const [form, updateForm] = useState<MeetingForm>(initialForm);

    const submitMeeting = async () => {
        if (!user || isPreview) return;
        setIsLoading(true);
        const meetingData = await mapCreateMeetingFormToData(form, user);
        await onSubmit(meetingData);
        setIsLoading(false);
    };

    const closeModal = () => {
        toggleModal(false);
        updateForm(initialForm);
    };

    const updateFormValue = (input: string, value: unknown) => {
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

    const updateErrorState = (input: string, hasError: boolean) =>
        updateForm((state) =>
            produce(state, (draft) => {
                if (!draft[input]) {
                    return;
                }
                draft[input].hasError = hasError;
            })
        );

    const updateMandatoryValue = (input: string, value: boolean) =>
        updateForm((state) =>
            produce(state, (draft) => {
                if (!draft[input]) {
                    logger.warn({ input }, 'Form input not found in state');
                    return;
                }
                draft[input].isMandatory = value;
            })
        );

    const handleInputChange = ({
        target
    }: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        if (target.name === 'meetingType') {
            switch (target.value) {
                case MeetingType.Online:
                    updateMandatoryValue('meetingLink', true);
                    updateMandatoryValue('location', false);
                    break;
                case MeetingType.Analogue:
                    updateMandatoryValue('meetingLink', false);
                    updateMandatoryValue('location', true);
                    break;
                case MeetingType.Hybrid:
                    updateMandatoryValue('meetingLink', true);
                    updateMandatoryValue('location', true);
                    break;
            }
        }
        updateFormValue(target.name, target.value);
    };
    const isSaveDisabled = useMemo(() => {
        if (isLoading) return true;

        const formValid = checkIsFormValid(form);
        return !formValid;
    }, [form, isLoading]);

    const renderOnlineLinkInput = () => (
        <SMASCHTextField
            name='meetingLink'
            required={form.meetingLink.isMandatory}
            label={t('modal_meeting_link')}
            value={form.meetingLink.value}
            onChange={handleInputChange}
        />
    );

    const renderAnalogueMeetingLocationInputs = () => (
        <Row gap={3}>
            <SMASCHTextField
                fullWidth
                name='location'
                required={form.location.isMandatory}
                label={t('modal_meeting_room')}
                value={form.location.value}
                onChange={handleInputChange}
            />
            <SMASCHTextField
                fullWidth
                name='additionalInformation'
                required={form.additionalInformation.isMandatory}
                label={t('modal_meeting_information')}
                value={form.additionalInformation.value}
                onChange={handleInputChange}
            />
        </Row>
    );

    const renderLocationInputs = () => {
        switch (form.meetingType.value) {
            case MeetingType.Online:
                return renderOnlineLinkInput();
            case MeetingType.Analogue:
                return renderAnalogueMeetingLocationInputs();
            case MeetingType.Hybrid:
                return (
                    <>
                        {renderOnlineLinkInput()}
                        {renderAnalogueMeetingLocationInputs()}
                    </>
                );
        }
    };

    return (
        <ModalDialog
            title={t('meeting_add_title')}
            onClose={closeModal}
            onSubmit={submitMeeting}
            open={isOpen}
            isSubmitDisabled={isSaveDisabled}
            submitText={t_general('save')}
            modalContentStyle={{
                overflowY: isLoading ? 'hidden' : 'scroll'
            }}
        >
            {isLoading ? (
                <Stack justifyContent='center' alignItems='center' p={15}>
                    <CircularProgress size={40} />
                </Stack>
            ) : (
                <Stack gap={4} pb={4}>
                    <Body2>{t('meeting_info')}</Body2>
                    <Stack gap={3}>
                        <RadioGroup
                            name='meetingType'
                            value={form.meetingType.value}
                            onChange={handleInputChange}
                            sx={{ flexDirection: 'row', gap: 2 }}
                        >
                            <FormControlLabel
                                value={MeetingType.Online}
                                label={t('modal_meeting_1')}
                                control={<Radio />}
                            />
                            <FormControlLabel
                                value={MeetingType.Analogue}
                                label={t('modal_meeting_2')}
                                control={<Radio />}
                            />
                            <FormControlLabel
                                value={MeetingType.Hybrid}
                                label={t('modal_meeting_3')}
                                control={<Radio />}
                            />
                        </RadioGroup>

                        <SMASCHTextField
                            name='title'
                            required={form.title.isMandatory}
                            fullWidth
                            label={t_general('title')}
                            value={form.title.value}
                            onChange={handleInputChange}
                        />
                        <SMASCHTextField
                            multiline
                            rows={3}
                            name='description'
                            required={form.description.isMandatory}
                            fullWidth
                            label={t_general('description')}
                            value={form.description.value}
                            onChange={handleInputChange}
                        />

                        {renderLocationInputs()}

                        <Stack gap={3} direction={'row'}>
                            <SMASCHDatePicker
                                label={
                                    <TextFieldLabel
                                        required={form.date.isMandatory}
                                        label={t_general('date')}
                                    />
                                }
                                value={form.date.value}
                                onChange={(newDate) => {
                                    updateFormValue('date', newDate);
                                    updateErrorState(
                                        'date',
                                        !!newDate && isAfter(new Date(), newDate)
                                    );
                                }}
                                onOpen={() => setPickerOpen('date')}
                                onClose={() => setPickerOpen(undefined)}
                                disabled={!!pickerOpen && pickerOpen !== 'date'}
                            />
                            <Column gap={3}>
                                <SMASCHTimePicker
                                    label={
                                        <TextFieldLabel
                                            required={form.startTime.isMandatory}
                                            label={t_general('start')}
                                        />
                                    }
                                    value={form.startTime.value}
                                    onChange={(newDate) => updateFormValue('startTime', newDate)}
                                    onOpen={() => setPickerOpen('start')}
                                    onClose={() => setPickerOpen(undefined)}
                                    disabled={!!pickerOpen && pickerOpen !== 'start'}
                                />
                                <SMASCHTimePicker
                                    label={
                                        <TextFieldLabel
                                            required={form.endTime.isMandatory}
                                            label={t_general('end')}
                                        />
                                    }
                                    minTime={form.startTime.value}
                                    value={form.endTime.value}
                                    onChange={(newDate) => updateFormValue('endTime', newDate)}
                                    onOpen={() => setPickerOpen('end')}
                                    onClose={() => setPickerOpen(undefined)}
                                    disabled={!!pickerOpen && pickerOpen !== 'end'}
                                />
                            </Column>
                        </Stack>
                        <MandatoryInputHint />
                    </Stack>
                </Stack>
            )}
        </ModalDialog>
    );
};

export { EditCreateMeetingModal };
