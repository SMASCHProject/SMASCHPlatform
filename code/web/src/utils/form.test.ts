import { Form } from '../types';
import { checkIsFormValid } from './form';

// checkIsFormValid is the gate every form submit passes: it is valid only when no field has an error
// and every mandatory field is non-empty (empty array counts as empty, via isObjectEmpty). A
// regression either enables submit on an incomplete form or wedges it shut on a complete one.

describe('checkIsFormValid', () => {
    it('is valid when nothing errors and mandatory fields are filled', () => {
        const form: Form = {
            name: { value: 'Beispielstadt', isMandatory: true },
            note: { value: '', isMandatory: false }
        };
        expect(checkIsFormValid(form)).toBe(true);
    });

    it('is invalid when any field carries an error', () => {
        const form: Form = { name: { value: 'Beispielstadt', hasError: true } };
        expect(checkIsFormValid(form)).toBe(false);
    });

    it('is invalid when a mandatory field is empty', () => {
        const form: Form = { name: { value: '   ', isMandatory: true } };
        expect(checkIsFormValid(form)).toBe(false);
    });

    it('is invalid when a mandatory array field is empty', () => {
        const form: Form = { tags: { value: [], isMandatory: true } };
        expect(checkIsFormValid(form)).toBe(false);
    });

    it('ignores an empty non-mandatory field', () => {
        const form: Form = { note: { value: '', isMandatory: false } };
        expect(checkIsFormValid(form)).toBe(true);
    });
});
