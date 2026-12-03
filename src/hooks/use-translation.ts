import { direction, intlLocale, locale, translate } from "@/i18n";

export function useTranslation() {
  return { t: translate, locale, direction, intlLocale };
}
