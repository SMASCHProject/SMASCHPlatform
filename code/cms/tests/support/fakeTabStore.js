/**
 * A small real implementation of the TabStore interface over a fixture.
 *
 * Not a mock of `strapi.documents`: the store holds state, so a test can check what each locale
 * ends up with after the writes — rather than only which arguments a function was called with.
 * That is precisely why none of the 15 buildingblock services ever had a test.
 *
 * @param {Object} tab Fixture with `locale`, `content` and `localizations`.
 * @param {Object} [options]
 * @param {string} [options.failOn] Locale whose write should fail.
 * @returns {{writes: Array, state: Object, read: Function, write: Function,
 *            runAtomically: Function}}
 */
const makeFakeTabStore = (tab, { failOn } = {}) => {
    const state = structuredClone(tab);
    const writes = [];

    const localeState = (locale) =>
        locale === state.locale
            ? state
            : state.localizations.find((localization) => localization.locale === locale);

    return {
        writes,
        state,

        read: () => Promise.resolve(structuredClone(state)),

        write: ({ locale, content }) => {
            if (locale === failOn) return Promise.reject(new Error(`DB_ERROR_${locale}`));

            writes.push({ locale, content: structuredClone(content) });
            const target = localeState(locale);
            target.content = structuredClone(content);
            return Promise.resolve(structuredClone({ ...state, content: target.content }));
        },

        runAtomically: (work) => work()
    };
};

module.exports = { makeFakeTabStore };
