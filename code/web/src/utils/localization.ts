import { defaultLocale, type Locale } from '../dictionaries';

type LocalizedNamed = { name: string; locale: Locale; localizations?: LocalizedNamed[] };
type LocalizedDocument = LocalizedNamed & { documentId: string };

export const getLocalizedName = (entity: LocalizedNamed, locale: Locale): string => {
    if (entity.locale === locale) return entity.name;
    return entity.localizations?.find((l) => l.locale === locale)?.name ?? entity.name;
};

// A user's subject/language relation links several locale variants of the same document as separate
// rows, sometimes missing one. Group by documentId, pool the linked rows with their localizations so
// the locale is found even when no row carries it directly, then fall back to the default locale.
// Returns one representative per document, carrying its name resolved to the requested locale.
export const getLocalizedEntities = <T extends LocalizedDocument>(
    entities: T[],
    locale: Locale
): T[] => {
    const groups = new Map<string, T[]>();
    for (const entity of entities) {
        const group = groups.get(entity.documentId);
        if (group) group.push(entity);
        else groups.set(entity.documentId, [entity]);
    }

    return Array.from(groups.values(), (variants) => {
        const base = variants.find((v) => v.locale === defaultLocale) ?? variants[0];
        const pool = variants.flatMap((v) => [v, ...(v.localizations ?? [])]);
        return { ...base, name: getLocalizedName({ ...base, localizations: pool }, locale) };
    });
};

export const getLocalizedNames = <T extends LocalizedDocument>(
    entities: T[],
    locale: Locale
): string[] => getLocalizedEntities(entities, locale).map((entity) => entity.name);
