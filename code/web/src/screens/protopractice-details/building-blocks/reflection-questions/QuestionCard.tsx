import { ExpandLess, ExpandMore, Lightbulb, VisibilityOff } from '@mui/icons-material';
import { CircularProgress, Stack } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import {
    CommentEntry,
    ModalDialog,
    SMASCHSnackbar,
    SMASCHTextField,
    TextButton
} from '../../../../components';
import { MandatoryInputHint } from '../../../../components/inputs';
import { useBreakpoint, useTheme, useToggle } from '../../../../hooks';
import { Body1Bold, Body3 } from '../../../../styles';
import { isExpanded } from '../../../../types';
import { LightBulbContainer, QuestionCardContainer, QuestionContainer } from './styles';
import { Answer, Question } from '../../../../types/BuildingBlock';
import { useTranslateTexts } from '../../../../hooks/useTranslate';

type Props = {
    containerId: number;
    question: Question;
    isReadonly?: boolean;
    shouldHideAnswers: boolean;
    onSubmitAnswer: (questionId: number, answer: string) => Promise<Question | null>;
    shouldTranslateAnswers?: boolean;
    translateLanguage: string;
};

const QuestionCard = ({
    question,
    isReadonly,
    shouldHideAnswers,
    onSubmitAnswer,
    shouldTranslateAnswers = false,
    translateLanguage
}: Props) => {
    const t = useTranslations('pp');
    const t_dialog = useTranslations('general');
    const t_bb = useTranslations('buildingblocks');
    const breakpoint = useBreakpoint();
    const [showAnswerModal, toggleAnswerModal] = useToggle();
    const [isLoading, setIsLoading] = useToggle();
    const [showAnswers, toggleAnswers] = useToggle();
    const [answerValue, setAnswerValue] = useState('');
    const [answers, setAnswers] = useState<Answer[]>(question.answers);

    const { colors } = useTheme();
    const answerTexts = answers.map((answer) => answer.answerText);
    const {
        translatedTexts: translatedAnswers,
        setShouldTranslate,
        translationError,
        setTranslationError
    } = useTranslateTexts(answerTexts, translateLanguage);

    const { id, question: questionText } = question;

    const hasAnswers = answers && answers.length > 0;

    useEffect(() => {
        const shouldTranslate = !!(shouldTranslateAnswers && hasAnswers);
        setShouldTranslate(shouldTranslate);
    }, [shouldTranslateAnswers, hasAnswers]);

    const onSubmit = async () => {
        setIsLoading(true);
        await onSubmitAnswer(id, answerValue).then((updatedQuestion) => {
            if (updatedQuestion) {
                setAnswers(updatedQuestion.answers);
                toggleAnswerModal(false);
                setAnswerValue('');
            }
            setIsLoading(false);
        });
    };

    return (
        <>
            <QuestionCardContainer>
                <QuestionContainer>
                    <LightBulbContainer>
                        <Lightbulb />
                    </LightBulbContainer>
                    <Body1Bold>{questionText}</Body1Bold>
                </QuestionContainer>
                <TextButton
                    label={t('answer_button')}
                    onClick={() => toggleAnswerModal(true)}
                    sx={{ alignSelf: 'flex-end' }}
                    disabled={isReadonly}
                />
                {hasAnswers && (
                    <TextButton
                        icon={showAnswers ? <ExpandLess /> : <ExpandMore />}
                        label={
                            showAnswers
                                ? t('hide_replies', { count: answers.length })
                                : t('show_replies', { count: answers.length })
                        }
                        onClick={() => toggleAnswers()}
                    />
                )}
                {showAnswers &&
                    answers.map((answer, index) =>
                        shouldHideAnswers ? (
                            <Stack key={`${answer.id}_${index}`} alignItems={'center'}>
                                <VisibilityOff
                                    sx={{ flex: 1, color: 'text.disabled', height: 40, width: 40 }}
                                />
                                <Body3 sx={{ color: 'text.disabled' }}>{t_bb('hidden')}</Body3>
                            </Stack>
                        ) : (
                            <CommentEntry
                                key={`${answer.id}_${index}`}
                                comment={{
                                    ...answer,
                                    answerText: {
                                        text: translatedAnswers[index] ?? answer.answerText.text
                                    }
                                }}
                                isLastEntry={index === answers.length - 1}
                            />
                        )
                    )}
            </QuestionCardContainer>
            {showAnswerModal && (
                <ModalDialog
                    open={showAnswerModal}
                    onClose={toggleAnswerModal}
                    title={t('answer_question')}
                    submitText={t_dialog('save')}
                    isSubmitDisabled={!answerValue || isReadonly || isLoading}
                    onSubmit={onSubmit}
                    modalContentStyle={{
                        width: isExpanded(breakpoint) ? 640 : 'auto',
                        maxWidth: 'calc(100% - 112px)'
                    }}
                >
                    {isLoading ? (
                        <Stack justifyContent='center' alignItems='center' p={15}>
                            <CircularProgress size={40} />
                        </Stack>
                    ) : (
                        <Stack gap={3} mt={3} mb={4}>
                            <Stack gap={1}>
                                <Body1Bold>{questionText}</Body1Bold>
                                <SMASCHTextField
                                    disabled={isReadonly}
                                    required
                                    multiline
                                    rows={5}
                                    allowedCharacters={2000}
                                    label={t('answer_input')}
                                    name='answer'
                                    value={answerValue}
                                    onChange={(e) => setAnswerValue(e.target.value)}
                                />
                            </Stack>
                            <MandatoryInputHint />
                        </Stack>
                    )}
                </ModalDialog>
            )}
            <SMASCHSnackbar
                isOpen={translationError}
                toggleIsOpen={() => setTranslationError(false)}
                message={t_dialog('translation_error')}
                contentPropsSx={{ backgroundColor: colors.error }}
            />
        </>
    );
};

export { QuestionCard };
