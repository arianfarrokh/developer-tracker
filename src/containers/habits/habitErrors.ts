const translations = new Map([
  ["Cannot complete a grace day or streak break date.", "ثبت انجام برای روز ارفاق یا روز قطع تداوم امکان‌پذیر نیست."],
  ["This date is not a scheduled occurrence.", "امکان ثبت انجام عادت برای این تاریخ وجود ندارد."],
  ["Cannot complete a future date.", "برای تاریخ‌های آینده نمی‌توان انجام عادت را ثبت کرد."],
  ["Habit not found.", "عادت پیدا نشد."],
  ["Habit is not active.", "این عادت فعال نیست."],
  ["Already completed for this date.", "انجام این عادت قبلاً برای این تاریخ ثبت شده است."],
  ["No check-in for this date.", "برای این تاریخ انجام عادت ثبت نشده است."],
  ["Only completed check-ins can be undone.", "فقط انجام ثبت‌شدهٔ عادت را می‌توان لغو کرد."],
  ["Name is required.", "نام عادت را وارد کنید."],
  ["Goal not found.", "هدف انتخاب‌شده پیدا نشد."],
  ["TargetValue must be greater than zero for measurable habits.", "مقدار هدف باید بیشتر از صفر باشد."],
  ["TargetUnit is required for measurable habits.", "واحد هدف را وارد کنید."],
  ["Completion habits must not have target value or unit.", "برای عادت انجامی، مقدار و واحد هدف را خالی بگذارید."],
  ["SpecificDays requires at least one day.", "حداقل یک روز هفته را انتخاب کنید."],
  ["TargetOccurrences must be positive.", "تعداد تکرار باید بیشتر از صفر باشد."],
]);

export function habitErrorDetails(errors?: readonly { message: string }[] | null) {
  return [...new Set(errors?.map(({ message }) => translations.get(message.trim())
    ?? "خطایی رخ داد. دوباره تلاش کنید."))];
}
