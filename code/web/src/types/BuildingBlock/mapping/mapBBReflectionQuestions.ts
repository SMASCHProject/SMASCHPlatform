import { getLogger } from '../../../logger/logger';
import { parseISO } from 'date-fns';
import { mapAuthor } from '../../User';
import { mapUserGeneratedContent } from '../../UserGeneratedContent';
import {
    Answer,
    BBReflectionQuestions,
    defaultContainerSettings,
    Question,
    QuestionsContainer
} from '../domain';
import { RAnswer, RBBReflectionQuestions, RQuestion, RQuestionsContainer } from '../remote';

const logger = getLogger('mapping');

export const mapAnswers = (answers: RAnswer[]): Answer[] => {
    if (!answers) return [];
    return answers
        .filter(({ answerText }) => !!answerText)
        .map(({ id, author, answerText, date }) => ({
            id,
            author: mapAuthor(author),
            answerText: mapUserGeneratedContent(answerText),
            date: parseISO(date)
        }));
};

export const mapQuestion = (q: RQuestion): Question => {
    return {
        id: q.id,
        question: q.question,
        answers: mapAnswers(q.answers)
    };
};

const mapQuestionsContainer = (questionsContainer: RQuestionsContainer[]): QuestionsContainer[] => {
    return questionsContainer.map(({ id, containerTitle, questions, settings }) => ({
        id,
        containerTitle: containerTitle ?? undefined,
        questions: questions ? questions.map(mapQuestion) : [],
        settings: settings ?? defaultContainerSettings
    }));
};

export const mapBBReflectionQuestions = (
    buildingBlock: RBBReflectionQuestions
): BBReflectionQuestions | undefined => {
    const {
        id,
        __component,
        blockTitle,
        blockDescription,
        isTogether,
        questionsContainer,
        showQrCode
    } = buildingBlock;

    if (!questionsContainer) {
        logger.error({ blockId: id }, 'Reflection questions building block has no container');
        return undefined;
    }

    return {
        id,
        type: __component,
        blockTitle: blockTitle ?? undefined,
        blockDescription: blockDescription ?? undefined,
        isTogether: !!isTogether,
        questionsContainer: mapQuestionsContainer(questionsContainer),
        showQrCode: !!showQrCode
    };
};
