import { MeetingForm } from '../../../../screens/protopractice-details/building-blocks/meeting-board/types';
import { formatTimeForCMS } from '../../../../utils';
import { makeStrapiUserRelation } from '../../../../utils/mapping';
import { setLanguageForUGC } from '../../../../utils/translate';
import { User } from '../../../User';
import { RCreateMeetingData } from '../../remote';

export const mapCreateMeetingFormToData = async (
    form: MeetingForm,
    user: User
): Promise<RCreateMeetingData> => {
    const meetingType = form.meetingType.value;
    const meetingLink = form.meetingLink.value;
    const location = form.location.value;
    const startTime = form.startTime.value;
    const endTime = form.endTime.value;
    const date = form.date.value;

    // Title and description are checked on the raw form values: setLanguageForUGC turns an empty
    // input into { text: '' }, so checking its result for undefined never fires.
    if (
        !form.title.value ||
        !form.description.value ||
        meetingType === undefined ||
        startTime === undefined ||
        endTime === undefined ||
        date === undefined ||
        user === undefined
    ) {
        throw new Error('Mandatory values are missing in the data you tried to submit!');
    }

    const meetingTitle = await setLanguageForUGC({ text: form.title.value });
    const meetingDescription = await setLanguageForUGC({ text: form.description.value });
    const additionalInformation = await setLanguageForUGC({
        text: form.additionalInformation.value
    });

    return {
        meetingTitle,
        meetingDescription,
        meetingType,
        meetingLink,
        location,
        additionalInformation,
        startTime: formatTimeForCMS(startTime),
        endTime: formatTimeForCMS(endTime),
        date,
        creator: makeStrapiUserRelation(user)
    };
};
