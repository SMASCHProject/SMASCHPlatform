import { useState } from 'react';
import { addAnswerToReflectionQuestion } from '../../../../api/building-blocks/addAnswer';
import { updateReflectionQuestionSettings } from '../../../../api/building-blocks/settings/reflectionQuestionSettings';
import {
    BBContainerSettings,
    BuildingBlock,
    Question,
    QuestionsContainer
} from '../../../../types/BuildingBlock';
import { getLanguageOfUGC } from '../../../../utils/translate';
import { BuildingBlockContainerContent } from '../components/container/BuildingBlockContainerContent';
import { QuestionCard } from './QuestionCard';
import { useLocale, useToggle, useUserId } from '../../../../hooks';
import { getUserContainerPermissions } from '../../../../utils/protopractices';
import { getCookieValue } from '../../../../utils';
import { ProtopracticePOV } from '../../../../types/Protopractice';

type Props = {
    container: QuestionsContainer;
    tabId: string;
    block: BuildingBlock;
    isUsersOwnContainer: boolean;
    isFirstContainer: boolean;
    pov: ProtopracticePOV;
};

export const RFContainerContent = ({
    container,
    tabId,
    block,
    isUsersOwnContainer,
    isFirstContainer,
    pov
}: Props) => {
    const { containerTitle, containerDescription, questions, settings } = container;
    const [containerSettings, setContainerSettings] = useState<BBContainerSettings>(settings);
    const [shouldTranslate, toggleShouldTranslate] = useToggle(false);

    const userId = useUserId();
    const { locale } = useLocale();
    const { canEdit, canView } = getUserContainerPermissions(
        pov,
        isFirstContainer,
        isUsersOwnContainer,
        containerSettings
    );
    const translateLang = getCookieValue('translate_lang') || locale.toUpperCase();

    const partialSettings: Partial<BBContainerSettings> = {
        isVisibleSchool1: containerSettings.isVisibleSchool1,
        isEditableSchool1: containerSettings.isEditableSchool1,
        isVisibleSchool2: containerSettings.isVisibleSchool2,
        isEditableSchool2: containerSettings.isEditableSchool2
    };

    const onUpdateSettings = async (settings: BBContainerSettings) => {
        const newSettings = await updateReflectionQuestionSettings({
            locale,
            tabId,
            bbId: block.id,
            containerId: container.id,
            settings
        });

        if (newSettings.settings !== null) {
            setContainerSettings(newSettings.settings);
        }
    };

    const onSubmitAnswer = async (questionId: number, text: string): Promise<Question | null> => {
        if (!userId) return null;

        const { question, error } = await addAnswerToReflectionQuestion({
            locale,
            tabId,
            bbId: block.id,
            containerId: container.id,
            questionId: questionId,
            authorId: userId,
            answer: { text, lang: await getLanguageOfUGC(text) }
        });

        return question;
    };

    return (
        <BuildingBlockContainerContent
            pov={pov}
            title={containerTitle}
            description={containerDescription}
            sections={[
                {
                    id: 0,
                    content: questions.map((q) => (
                        <QuestionCard
                            isReadonly={!canEdit}
                            shouldHideAnswers={!canView}
                            question={q}
                            key={container.id + q.id}
                            containerId={container.id}
                            onSubmitAnswer={onSubmitAnswer}
                            shouldTranslateAnswers={shouldTranslate}
                            translateLanguage={translateLang}
                        />
                    ))
                }
            ]}
            settings={partialSettings}
            updateSettings={(settings) => onUpdateSettings(settings)}
            translateContent={() => toggleShouldTranslate(true)}
        />
    );
};
