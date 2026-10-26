'use server';

import { Endpoint } from '../../../constants';
import { requireCurrentUserToken } from '../../auth/authSession';
import { Locale } from '../../dictionaries';
import { Question, RQuestion } from '../../types/BuildingBlock';
import { mapQuestion } from '../../types/BuildingBlock/mapping/mapBBReflectionQuestions';
import { RUserGeneratedContent } from '../../types/UserGeneratedContent';
import { postToCMS } from '../postToCMS';

type RCreateAnswerData = {
    locale: Locale;
    tabId: string;
    bbId: number;
    containerId: number;
    questionId: number;
    authorId: number;
    answer: RUserGeneratedContent;
};

const addAnswerToReflectionQuestion = async (
    data: RCreateAnswerData
): Promise<{ question: Question | null; error?: string }> => {
    try {
        const jwt = await requireCurrentUserToken();

        const res = await postToCMS<RQuestion>({
            endpoint: Endpoint.POST_ANSWER,
            jwt,
            body: JSON.stringify(data)
        });

        if (res.data) return { question: mapQuestion(res.data) };
        else {
            return { question: null, error: res.error?.message };
        }
    } catch (error) {
        return { question: null, error: 'An error occurred while adding answer' };
    }
};

export { addAnswerToReflectionQuestion };
