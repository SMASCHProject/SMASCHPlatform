'use client';
import { useTranslations } from 'next-intl';
import { SkipLinkAnchor } from './styles';

const MAIN_CONTENT_ID = 'main-content';

/**
 * Lets keyboard users jump past the side navigation, which is otherwise tabbed through on every
 * single page. Screen reader users can already do this via the main landmark, but keyboard users
 * without a screen reader have no landmarks -- for them this link is the only way.
 *
 * Has to be the first focusable element on the page, so it is rendered at the very top of the
 * layout. A plain anchor on purpose, not next/link: the target is a fragment on the current page,
 * so there is nothing to route.
 */
const SkipLink = () => {
    const t_a11y = useTranslations('a11y');

    return (
        <SkipLinkAnchor href={`#${MAIN_CONTENT_ID}`}>{t_a11y('skip_to_content')}</SkipLinkAnchor>
    );
};

export { MAIN_CONTENT_ID, SkipLink };
