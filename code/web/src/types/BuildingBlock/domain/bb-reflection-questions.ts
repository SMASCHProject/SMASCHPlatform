import { StrapiComponent } from '../../General';
import { Author } from '../../User';
import { UserGeneratedContent } from '../../UserGeneratedContent';
import { BuildingBlockBase, BuildingBlockContainerBase, BuildingBlockType } from './building-block';

interface Answer extends StrapiComponent {
    author?: Author;
    answerText: UserGeneratedContent;
    date: Date;
}

interface Question extends StrapiComponent {
    question: string;
    answers: Answer[];
}

interface QuestionsContainer extends BuildingBlockContainerBase {
    questions: Question[];
}

interface BBReflectionQuestions extends BuildingBlockBase {
    type: BuildingBlockType.ReflectionQuestions;
    isTogether: boolean;
    questionsContainer: QuestionsContainer[];
}

export type { BBReflectionQuestions, QuestionsContainer, Question, Answer };
