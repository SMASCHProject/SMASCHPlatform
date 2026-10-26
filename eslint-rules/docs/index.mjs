// Local ESLint plugin for docs/de and docs/en. Enforces the format from docs/write_page.md that
// @eslint/markdown cannot know about. Rules only act on files under docs/de/ and docs/en/.

import audienceSections from './rules/audience-sections.mjs';
import detailsBlock from './rules/details-block.mjs';
import noBelittlingWords from './rules/no-belittling-words.mjs';
import noBrokenLinks from './rules/no-broken-links.mjs';
import pageHeader from './rules/page-header.mjs';
import stalePage from './rules/stale-page.mjs';
import topicParts from './rules/topic-parts.mjs';

const plugin = {
    meta: { name: 'smasch-docs' },
    rules: {
        'audience-sections': audienceSections,
        'details-block': detailsBlock,
        'no-belittling-words': noBelittlingWords,
        'no-broken-links': noBrokenLinks,
        'page-header': pageHeader,
        'stale-page': stalePage,
        'topic-parts': topicParts
    }
};

export default plugin;
