import { ReactElement } from 'react';
import { PPTemplateAI } from './PPTemplateAI';
import { PPTemplateCD } from './PPTemplateCD';
import { PPTemplateDefault } from './PPTemplateDefault';
import { PPTemplateSO } from './PPTemplateSO';
import { PPTemplateVR } from './PPTemplateVR';

// The four known template slugs keep their dedicated artwork; anything else (a new CMS type, or a
// missing template) falls back to the neutral pattern.
export const getTemplatePattern = (identifier?: string): ReactElement => {
    switch (identifier) {
        case 'ai':
            return <PPTemplateAI />;
        case 'co-design':
            return <PPTemplateCD />;
        case 'sound':
            return <PPTemplateSO />;
        case 'vr-plus':
            return <PPTemplateVR />;
        default:
            return <PPTemplateDefault />;
    }
};
