import { de } from './de';

// The German file is the single source of truth; the shape of every locale is derived from it.
// en.ts and pl.ts annotate themselves with Dictionary, so a missing or misspelled key there is a
// typecheck error instead of a runtime fallback.
type Dictionary = typeof de;

interface Dictionaries {
    de: Dictionary;
    en: Dictionary;
    pl: Dictionary;
}

type Locale = keyof Dictionaries;

export type { Dictionaries, Dictionary, Locale };
