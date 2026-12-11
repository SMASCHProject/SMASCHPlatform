import { UserGeneratedContent } from '../domain/userGeneratedContent';
import { RUserGeneratedContent } from '../remote/userGeneratedContent';

export const mapUserGeneratedContent = (
    userGeneratedContent: RUserGeneratedContent
): UserGeneratedContent => {
    return {
        text: userGeneratedContent.text,
        lang: userGeneratedContent.lang
    };
};
