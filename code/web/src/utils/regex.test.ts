import { checkPassword, isEmail, isURL } from './regex';

// Login / registration / link validation. These regexes gate real user input, so the table below
// pins the accept/reject boundary -- a loosened pattern lets a broken link or address through, a
// tightened one rejects a valid one. checkPassword drives the live "password requirements" UI.

describe('isURL', () => {
    it.each([
        ['https://example.com', true],
        ['http://example.com', true],
        ['www.example.com', true],
        ['https://www.example.com/path?query=1', true],
        ['example.com', false],
        ['ftp://example.com', false],
        ['not a url', false],
        ['https://', false],
        ['', false]
    ])('%s -> %s', (input, expected) => {
        expect(isURL(input)).toBe(expected);
    });
});

describe('isEmail', () => {
    it.each([
        ['carina@example.de', true],
        ['first.last@sub.example.co', true],
        ['plainaddress', false],
        ['missing@dot', false],
        ['a b@example.de', false],
        ['@example.de', false],
        ['double@@example.de', false]
    ])('%s -> %s', (input, expected) => {
        expect(isEmail(input)).toBe(expected);
    });
});

describe('checkPassword', () => {
    it('reports all four criteria met for a strong password', () => {
        expect(checkPassword('Abcdefgh1!')).toEqual({
            length: true,
            number: true,
            capitalAndLowerCase: true,
            sign: true
        });
    });

    it.each([
        ['Abc1!', 'length', false],
        ['Abcdefghi!', 'number', false],
        ['abcdefgh1!', 'capitalAndLowerCase', false],
        ['ABCDEFGH1!', 'capitalAndLowerCase', false],
        ['Abcdefghi1', 'sign', false]
    ])('%s fails only %s', (input, criterion, expected) => {
        expect(checkPassword(input)[criterion as keyof ReturnType<typeof checkPassword>]).toBe(
            expected
        );
    });
});
