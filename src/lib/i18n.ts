import { useLocales } from "expo-localization";
import { I18n } from "i18n-js";
import { useMemo } from "react";

export const LANGUAGES = ["en", "fr"] as const;
export type Language = (typeof LANGUAGES)[number];

/** A string that changes with a count: `t('spotsLeft', { count })`. */
export type Plural = { one: string; other: string };
export type Messages = Record<string, string | Plural>;

/** English is the reference: every other language has every key, with the same shape. */
export type Translations<M extends Messages> = { en: M } & {
  [L in Exclude<Language, "en">]: {
    [K in keyof M]: M[K] extends Plural ? Plural : string;
  };
};

export type TranslateParams = Record<string, string | number>;
export type Translate<M extends Messages> = (
  key: keyof M & string,
  params?: TranslateParams,
) => string;

/**
 * Declares a component's or screen's strings, in the `i18n.ts` next to it. The type checks that
 * French has every English key.
 */
export function defineTranslations<M extends Messages>(
  translations: Translations<M>,
): Translations<M> {
  return translations;
}

/** The app's language from the device's, English when the device's isn't supported. */
export function toLanguage(languageCode: string | null | undefined): Language {
  return LANGUAGES.find((language) => language === languageCode) ?? "en";
}

// Written out rather than Intl.PluralRules, which Hermes doesn't support on every platform.
const PLURAL_CATEGORY: Record<Language, (count: number) => keyof Plural> = {
  en: (count) => (count === 1 ? "one" : "other"),
  fr: (count) => (count === 0 || count === 1 ? "one" : "other"),
};

// Keys are checked by the `Translate<M>` each caller gets; the cache itself takes any key.
type AnyTranslate = (key: string, params?: TranslateParams) => string;
const translators = new WeakMap<object, Map<Language, AnyTranslate>>();

/** A `t` for these strings in this language. Cached: every card of a list shares one. */
export function createTranslate<M extends Messages>(
  translations: Translations<M>,
  language: Language,
): Translate<M> {
  let byLanguage = translators.get(translations);
  if (!byLanguage) {
    byLanguage = new Map();
    translators.set(translations, byLanguage);
  }

  let translate = byLanguage.get(language);
  if (!translate) {
    const i18n = new I18n(translations, {
      locale: language,
      defaultLocale: "en",
      enableFallback: true,
    });
    i18n.pluralization.register(language, (_i18n, count) => [
      PLURAL_CATEGORY[language](count),
      "other",
    ]);
    translate = (key, params) => i18n.t(key, params);
    byLanguage.set(language, translate);
  }
  return translate;
}

/** The `t` of a component's or screen's strings, in the device's language. */
export function useTranslate<M extends Messages>(
  translations: Translations<M>,
): Translate<M> {
  const [{ languageCode }] = useLocales();
  const language = toLanguage(languageCode);
  return useMemo(
    () => createTranslate(translations, language),
    [translations, language],
  );
}
