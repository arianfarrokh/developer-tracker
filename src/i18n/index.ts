import { en } from "./messages/en";
import { fa, type MessageKey } from "./messages/fa";

const dictionaries = { fa, en };

export type Locale = keyof typeof dictionaries;
export const locale: Locale = process.env.NEXT_PUBLIC_APP_LOCALE === "en" ? "en" : "fa";
export const direction = locale === "fa" ? "rtl" : "ltr";
export const intlLocale = locale === "fa" ? "fa-IR" : "en-US";

export function createTranslator(language: Locale) {
  const messages = dictionaries[language];

  return (key: MessageKey, ...values: unknown[]): string =>
    messages[key].replace(/\{(\d+)\}/g, (placeholder, index: string) =>
      Number(index) < values.length ? String(values[Number(index)]) : placeholder,
    );
}

export const translate = createTranslator(locale);
