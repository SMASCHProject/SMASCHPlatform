import { FetchFailure, Localized } from '../../General';

export type FetchPrivacyInternalResponse = {
    privacy?: LocalizedMarkdownText;
} & FetchFailure;

export type FetchImprintInternalResponse = {
    imprint?: LocalizedMarkdownText;
} & FetchFailure;

export type LocalizedMarkdownText = {
    text: string;
} & Localized<LocalizedMarkdownText>;

export type MarkdownText = string;
