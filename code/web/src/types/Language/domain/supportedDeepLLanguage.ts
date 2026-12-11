export enum DeepLLanguageCode {
    AF = 'AF',
    AR = 'AR',
    BN = 'BN',
    BG = 'BG',
    CA = 'CA',
    CS = 'CS',
    DA = 'DA',
    DE = 'DE',
    EL = 'EL',
    EN = 'EN',
    ET = 'ET',
    FI = 'FI',
    FR = 'FR',
    HE = 'HE',
    HI = 'HI',
    HU = 'HU',
    ID = 'ID',
    IT = 'IT',
    JA = 'JA',
    KO = 'KO',
    LT = 'LT',
    LV = 'LV',
    NL = 'NL',
    NO = 'NO',
    PL = 'PL',
    PT = 'PT',
    RO = 'RO',
    RU = 'RU',
    SK = 'SK',
    SL = 'SL',
    ES = 'ES',
    SR = 'SR',
    SV = 'SV',
    TR = 'TR',
    UK = 'UK',
    ZH = 'ZH'
    // These are the targets of francToDeepLMap (src/types/Language/mapping/mapLanguage.ts),
    // which turns a franc-min detection into a DeepL code. The map covers a subset of what
    // franc-min can detect; anything outside it yields lang: undefined, which makes the
    // "already in the target language" check in useTranslate.ts fail, so the text is sent to
    // DeepL even when no translation is needed. Decide which of the remaining languages to
    // cover -- and note that franc-min confuses the Scandinavian languages on short input
    // (Danish and Norwegian both come back as `swe`), so `nor` is unreliable.
    // HE stays a valid DeepL code but is currently unreachable, see the note on `heb` in the map.
}
