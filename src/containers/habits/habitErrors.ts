import { translate as t } from "@/i18n";

const translations = new Map([
  ["Cannot complete a grace day or streak break date.", t("youCannotCheckInForAGrace")],
  ["This date is not a scheduled occurrence.", t("theHabitIsNotScheduledForThis")],
  ["Cannot complete a future date.", t("youCannotCheckInForAFuture")],
  ["Habit not found.", t("habitNotFound")],
  ["Habit is not active.", t("thisHabitIsInactive")],
  ["Already completed for this date.", t("thisDateAlreadyHasACheckIn")],
  ["No check-in for this date.", t("thisDateHasNoCheckIn")],
  ["Only completed check-ins can be undone.", t("onlyCompletedCheckInsCanBeUndone")],
  ["Name is required.", t("enterTheHabitName")],
  ["Goal not found.", t("theSelectedGoalWasNotFound")],
  ["TargetValue must be greater than zero for measurable habits.", t("theTargetMustBeGreaterThanZero")],
  ["TargetUnit is required for measurable habits.", t("enterTheTargetUnit")],
  ["Completion habits must not have target value or unit.", t("leaveTheAmountAndUnitBlankFor")],
  ["SpecificDays requires at least one day.", t("selectAtLeastOneWeekday")],
  ["TargetOccurrences must be positive.", t("theFrequencyMustBeGreaterThanZero")],
]);

export function habitErrorDetails(errors?: readonly { message: string }[] | null) {
  return [...new Set(errors?.map(({ message }) => translations.get(message.trim())
    ?? t("somethingWentWrongTryAgain")))];
}
