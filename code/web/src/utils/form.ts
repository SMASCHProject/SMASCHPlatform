import { Form } from '../types';
import { isObjectEmpty } from './isObjectEmpty';

export const checkIsFormValid = <T extends Form>(form: T) => {
    return !Object.keys(form).find((inputName) => {
        const { isMandatory, hasError, value } = form[inputName];
        const isEmptyArrayValue = Array.isArray(value) && value.length === 0;
        const mandatoryValueMissing = isMandatory && (isEmptyArrayValue || isObjectEmpty(value));
        return hasError || mandatoryValueMissing;
    });
};
