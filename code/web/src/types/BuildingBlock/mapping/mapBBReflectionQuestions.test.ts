import { BuildingBlockType, defaultContainerSettings } from '../domain';
import { RAnswer, RBBReflectionQuestions, RQuestion } from '../remote';
import { mockLogger } from '../../../tests';
import { mapAnswers, mapBBReflectionQuestions, mapQuestion } from './mapBBReflectionQuestions';

const answer = (overrides: Partial<RAnswer> = {}) =>
    ({
        id: 1,
        author: null,
        answerText: { text: 'Meine Antwort', lang: 'de' },
        date: '2026-03-01T10:00:00.000Z',
        ...overrides
    }) as unknown as RAnswer;

const block = (overrides: Record<string, unknown> = {}) =>
    ({
        id: 9,
        __component: BuildingBlockType.ReflectionQuestions,
        showQrCode: false,
        ...overrides
    }) as unknown as RBBReflectionQuestions;

describe('mapAnswers', () => {
    it('parses the answer date and names an unknown author', () => {
        const [mapped] = mapAnswers([answer()]);

        expect(mapped.date).toEqual(new Date('2026-03-01T10:00:00.000Z'));
        expect(mapped.author).toEqual({ id: 0, username: 'Unknown User' });
    });

    // An answer row without text is a leftover, not an answer -- it must not show as an empty one.
    it('drops answers without text', () => {
        const withoutText = answer({ id: 2 });
        delete (withoutText as { answerText?: unknown }).answerText;

        expect(mapAnswers([answer(), withoutText])).toHaveLength(1);
    });

    it('does not throw when the answers were not populated', () => {
        expect(mapAnswers(undefined as unknown as RAnswer[])).toEqual([]);
    });
});

describe('mapQuestion', () => {
    it('maps a question without answers', () => {
        const question = { id: 3, question: 'Was habt ihr gelernt?' } as unknown as RQuestion;

        expect(mapQuestion(question)).toEqual({
            id: 3,
            question: 'Was habt ihr gelernt?',
            answers: []
        });
    });
});

describe('mapBBReflectionQuestions', () => {
    it('drops a block whose container was not populated', () => {
        expect(mapBBReflectionQuestions(block())).toBeUndefined();
        // // The id is necessary to follow up in production
        expect(mockLogger().error).toHaveBeenCalledWith(
            expect.objectContaining({ blockId: 9 }),
            expect.any(String)
        );
    });

    it('falls back to the default container settings', () => {
        const mapped = mapBBReflectionQuestions(
            block({ questionsContainer: [{ id: 4, questions: [] }] })
        );

        expect(mapped?.questionsContainer[0].settings).toEqual(defaultContainerSettings);
    });

    /*
    The container mapper called questions.map unguarded, unlike every sibling. An unpopulated
    questions array threw from inside the block, and the throw travels up through mapTab -- so one
    incomplete container took the whole tab down instead of dropping one block.
    */
    it('does not throw when a container has no questions', () => {
        const mapped = mapBBReflectionQuestions(block({ questionsContainer: [{ id: 4 }] }));

        expect(mapped?.questionsContainer[0].questions).toEqual([]);
    });
});
