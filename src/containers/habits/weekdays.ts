import { translate as t } from "@/i18n";

export const weekdayLabels = {
  SATURDAY: t("saturday"),
  SUNDAY: t("sunday"),
  MONDAY: t("monday"),
  TUESDAY: t("tuesday"),
  WEDNESDAY: t("wednesday"),
  THURSDAY: t("thursday2"),
  FRIDAY: t("friday"),
};

export function getWeekStart(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 1) % 7);
  return date.toISOString().slice(0, 10);
}
