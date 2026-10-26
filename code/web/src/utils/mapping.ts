import { Localized, StrapiRelations, StrapiRelation, StrapiUserRelation } from '../types/General';

export const makeStrapiRelation = <T extends { id: string | number }>(data?: T): StrapiRelation => {
    return { set: data ? [data.id.toString()] : [] };
};

export const makeStrapiUserRelation = <T extends { id: number }>(data?: T): StrapiUserRelation => {
    return { set: data ? [data.id] : [] };
};
export const makeStrapiRelations = <T extends { id: string | number }>(
    data?: T[]
): StrapiRelations => {
    return { set: data ? data.map(({ id }) => id.toString()) : [] };
};

export const makeLocalizedStrapiRelations = <T extends Localized<T> & { id: string | number }>(
    data?: T[]
): StrapiRelations => {
    return {
        set: data
            ? data.reduce((relations, { id, localizations }) => {
                  const localizedRelations = localizations
                      ? localizations.map(({ id }) => id.toString())
                      : [];
                  return [...relations, id.toString(), ...localizedRelations];
              }, [] as string[])
            : []
    };
};
