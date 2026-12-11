import { RLanguage } from '../remote/language';
import { Language } from '../domain/language';
import { removeEmptyValues } from '../../../utils';
import { DeepLLanguageCode } from '../domain/supportedDeepLLanguage';

export const mapLanguage = (rLanguage: RLanguage): Language => {
    const { id, documentId, name, locale, localizations } = rLanguage;

    return {
        id,
        documentId,
        locale,
        name,
        localizations: mapLanguages(localizations)
    };
};

export const mapLanguages = (rLanguages?: RLanguage[]): Language[] => {
    if (!rLanguages) return [];
    return removeEmptyValues(rLanguages.map(mapLanguage));
};

const francToDeepLMap: Record<string, DeepLLanguageCode> = {
    afr: DeepLLanguageCode.AF,
    ara: DeepLLanguageCode.AR,
    ben: DeepLLanguageCode.BN,
    bul: DeepLLanguageCode.BG,
    cat: DeepLLanguageCode.CA,
    ces: DeepLLanguageCode.CS,
    // franc-min reports Mandarin as `cmn`, never `zho`
    cmn: DeepLLanguageCode.ZH,
    dan: DeepLLanguageCode.DA,
    deu: DeepLLanguageCode.DE,
    ell: DeepLLanguageCode.EL,
    eng: DeepLLanguageCode.EN,
    est: DeepLLanguageCode.ET,
    fin: DeepLLanguageCode.FI,
    fra: DeepLLanguageCode.FR,
    // No `heb` entry: franc-min cannot detect Hebrew and returns `und` for it
    hin: DeepLLanguageCode.HI,
    hun: DeepLLanguageCode.HU,
    ind: DeepLLanguageCode.ID,
    ita: DeepLLanguageCode.IT,
    jpn: DeepLLanguageCode.JA,
    kor: DeepLLanguageCode.KO,
    lit: DeepLLanguageCode.LT,
    lav: DeepLLanguageCode.LV,
    nld: DeepLLanguageCode.NL,
    nor: DeepLLanguageCode.NO,
    pol: DeepLLanguageCode.PL,
    por: DeepLLanguageCode.PT,
    ron: DeepLLanguageCode.RO,
    rus: DeepLLanguageCode.RU,
    slk: DeepLLanguageCode.SK,
    slv: DeepLLanguageCode.SL,
    spa: DeepLLanguageCode.ES,
    srp: DeepLLanguageCode.SR,
    swe: DeepLLanguageCode.SV,
    tur: DeepLLanguageCode.TR,
    ukr: DeepLLanguageCode.UK
};

export const mapFrancToDeepL = (francCode: string): DeepLLanguageCode | undefined =>
    francToDeepLMap[francCode];
