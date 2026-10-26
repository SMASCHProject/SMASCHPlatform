'use strict';

const { blockError } = require('../../../features/building-blocks/errors');
const { mutateBlock } = require('../../../features/building-blocks/mutateBlock');
const ops = require('../../../features/building-blocks/ops');
const { UID } = require('../../../features/building-blocks/registry');

/**
 * Reflection questions: answers to a question.
 *
 * The path is shaped differently here than on the boards (`questionsContainer` → `questions`
 * instead of container → sections → items), but that is an entry in the registry rather than a
 * special case at the caller. What comes back is the question — it owns `answers`, and the frontend
 * replaces the question's answer list with it.
 */

/** POST /building-block/add-answer — returns the question. */
const addAnswerToReflectionQuestion = ({
    locale,
    tabId,
    bbId,
    containerId,
    questionId,
    authorId,
    answer
}) => {
    if (!authorId || !answer?.text) throw blockError('IDS_INCOMPLETE', 'ANSWER_DATA_INCOMPLETE');

    const newAnswer = {
        author: { set: [{ id: authorId }] },
        answerText: answer,
        date: new Date()
    };

    return mutateBlock({
        tabId,
        locale,
        block: UID.REFLECTION_QUESTION,
        into: 'answers',
        ids: { bbId, containerId, questionId },
        op: ops.append(newAnswer)
    });
};

module.exports = { addAnswerToReflectionQuestion };
