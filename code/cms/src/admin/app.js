import { CopyToLocalesAction } from './extensions/CopyToLocalesAction.jsx';

export default {
    config: {
        locales: ['de', 'en', 'pl']
    },
    bootstrap(app) {
        // Insert before the last default action so the standard trailing action stays last in the
        // panel and the row menu. addDocumentAction accepts a reducer; returning a new array keeps
        // the incoming list unmutated.
        app.getPlugin('content-manager').apis.addDocumentAction((actions) => [
            ...actions.slice(0, -1),
            CopyToLocalesAction,
            ...actions.slice(-1)
        ]);
    }
};
