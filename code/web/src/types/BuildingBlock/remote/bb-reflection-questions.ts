import { StrapiComponent, StrapiRelation } from '../../General';
import { RUser } from '../../User';
import { RUserGeneratedContent } from '../../UserGeneratedContent/remote/userGeneratedContent';
import { BuildingBlockType } from '../domain/building-block';
import { RBBContainerSettings, RBuildingBlockBase } from './building-block';

interface RAnswer extends StrapiComponent {
    author?: RUser | null;
    answerText: RUserGeneratedContent;
    date: string;
}

interface RQuestion extends StrapiComponent {
    question: string;
    answers: RAnswer[];
}

interface RQuestionsContainer extends StrapiComponent {
    containerTitle?: string;
    questions: RQuestion[];
    settings?: RBBContainerSettings | null;
}

interface RBBReflectionQuestions extends RBuildingBlockBase {
    __component: BuildingBlockType.ReflectionQuestions;
    isTogether: boolean;
    questionsContainer: RQuestionsContainer[];
}

export type { RBBReflectionQuestions, RQuestionsContainer, RQuestion, RAnswer };
