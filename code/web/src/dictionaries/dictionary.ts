import { de } from './de';
import { en } from './en';
import { pl } from './pl';
import { Dictionaries, Locale } from './types';

const dictionaries: Dictionaries = { de, en, pl };

const locales = Object.keys(dictionaries) as (keyof Dictionaries)[];

const defaultLocale: Locale = 'de';

export { defaultLocale, dictionaries, locales };
