import { Form, FormInput } from '../../../../types';
import { MeetingType } from '../../../../types/BuildingBlock';

interface MeetingForm extends Form {
    title: FormInput<string>;
    description: FormInput<string>;
    meetingType: FormInput<MeetingType>;
    location: FormInput<string>;
    meetingLink: FormInput<string>;
    additionalInformation: FormInput<string>;
    startTime: FormInput<Date>;
    endTime: FormInput<Date>;
    date: FormInput<Date>;
}

export type { MeetingForm };
