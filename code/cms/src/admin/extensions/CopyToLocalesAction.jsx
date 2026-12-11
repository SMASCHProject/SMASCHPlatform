// Content-manager document action that seeds a tab's structure into the locales it does not have
// yet. Registered for both the edit-view panel and the list-view row menu, but only ever renders
// on api::tab.tab -- for any other model the description component returns null.
// @strapi/icons is the documented icon source for admin extensions and is always present as a
// transitive dependency of @strapi/strapi; it is intentionally not a direct package.json entry,
// which is why n/no-extraneous-import (the ESM analog of the already-disabled require rule) is
// silenced here.
// eslint-disable-next-line n/no-extraneous-import
import { Duplicate } from '@strapi/icons';
import { useFetchClient, useNotification, useQueryParams } from '@strapi/strapi/admin';
import { createElement } from 'react';

const TAB_MODEL_UID = 'api::tab.tab';

const formatList = (entries) => (entries?.length ? entries.join(', ') : '–');

export const CopyToLocalesAction = ({ model, documentId }) => {
    // Hooks run unconditionally (rules of hooks); the model guard below is the early return.
    const { toggleNotification } = useNotification();
    const { post } = useFetchClient();
    const [{ query }] = useQueryParams();
    const sourceLocale = query?.plugins?.i18n?.locale;

    if (model !== TAB_MODEL_UID) {
        return null;
    }

    return {
        label: 'Copy structure to the other languages',
        // Written as createElement rather than JSX: the admin eslint override parses this file
        // without the JSX syntax extension, so JSX would be a parse error here.
        icon: createElement(Duplicate),
        position: ['panel', 'table-row'],
        // The copy needs a persisted document and the currently selected locale as its source.
        disabled: !documentId || !sourceLocale,
        dialog: {
            type: 'dialog',
            title: 'Copy structure',
            content:
                'The missing language versions of this tab and its subtabs are created from the currently selected language (structure and text as a starting point for translation). Existing language versions are left untouched.',
            onConfirm: async () => {
                try {
                    const { data } = await post('/tab-copy/to-locales', {
                        documentId,
                        sourceLocale
                    });
                    const hasFailures = data.failed?.length > 0;
                    const failureText = hasFailures
                        ? ` · Errors: ${data.failed.join(', ')}`
                        : '';
                    toggleNotification({
                        type: hasFailures ? 'warning' : 'success',
                        message: `Created: ${formatList(data.created)} · Skipped: ${formatList(data.skipped)}${failureText}`
                    });
                } catch {
                    toggleNotification({
                        type: 'danger',
                        message: 'Could not copy the structure.'
                    });
                }
            }
        }
    };
};
