"use client";

import { LoadingAnimation } from "@/components/shared/main-loading";
import { intlLocale, translate as t } from "@/i18n";
import { useApolloClient, useMutation } from "@apollo/client/react";
import { Pencil, PlusIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createHabitMutation, updateHabitMutation, type CreateHabitInput } from "./graphql/mutation";
import { allHabitsQuery, type HabitListItem } from "./graphql/query";
import { weekdayLabels } from "./weekdays";
import { useAlert } from "@/providers/alert-provider";
import { habitErrorDetails } from "./habitErrors";

const selectClassName = "h-7 w-full rounded-md border border-input bg-background px-2 text-sm";
const graceAllowances = [1, 2, 3, 4, 5];
const graceNumberFormat = new Intl.NumberFormat(intlLocale);
const tehranDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran", dateStyle: "short" });

export function CreateHabitDialog({ habit }: { habit?: HabitListItem }) {
  const client = useApolloClient();
  const [open, setOpen] = useState(false);
  const [frequency, setFrequency] = useState<CreateHabitInput["schedule"]["frequency"]>(habit?.schedule.frequency ?? "DAILY");
  const [targetType, setTargetType] = useState<CreateHabitInput["targetType"]>(habit?.targetType ?? "COMPLETION");
  const { error: showError, success } = useAlert();
  const [createHabit, { loading: creating }] = useMutation(createHabitMutation);
  const [updateHabit, { loading: updating }] = useMutation(updateHabitMutation);
  const loading = creating || updating;
  const failureMessage = habit ? t("couldNotUpdateTheHabit") : t("couldNotCreateTheHabit");
  const existingAllowance = habit?.graceAllowance ?? 1;
  const allowances = graceAllowances.includes(existingAllowance) ? graceAllowances : [existingAllowance, ...graceAllowances];
  const quota = frequency === "TIMES_PER_WEEK" || frequency === "TIMES_PER_MONTH";

  function changeOpen(nextOpen: boolean) {
    if (loading) return;
    if (nextOpen) {
      setFrequency(habit?.schedule.frequency ?? "DAILY");
      setTargetType(habit?.targetType ?? "COMPLETION");
    }
    setOpen(nextOpen);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const days = form.getAll("days").map(String);
    const targetUnit = String(form.get("targetUnit") ?? "").trim();
    const graceAllowance = Number(form.get("graceAllowance"));

    if (!name || (targetType === "MEASURABLE" && !targetUnit)) {
      showError(!name ? t("enterTheHabitName") : t("enterTheTargetUnit"));
      return;
    }
    if (frequency === "SPECIFIC_DAYS" && days.length === 0) {
      showError(t("selectAtLeastOneWeekday"));
      return;
    }
    if (!allowances.includes(graceAllowance)) {
      showError(t("graceDaysMustBeBetween1And"));
      return;
    }

    const input: CreateHabitInput = {
      name,
      status: form.get("status") as CreateHabitInput["status"],
      description: String(form.get("description") ?? "").trim() || undefined,
      startDate: String(form.get("startDate")),
      graceAllowance,
      targetType,
      schedule: { frequency },
    };
    if (targetType === "MEASURABLE") {
      input.targetValue = Number(form.get("targetValue"));
      if (!Number.isFinite(input.targetValue) || input.targetValue <= 0) {
        showError(t("theTargetMustBeGreaterThanZero"));
        return;
      }
      input.targetUnit = targetUnit;
    }
    if (frequency === "SPECIFIC_DAYS") input.schedule.days = days;
    if (!input.startDate || input.startDate === "null") {
      showError(t("enterAStartDate"));
      return;
    }
    if (!habit && input.startDate < tehranDate.format(new Date())) {
      showError(t("theStartDateCannotBeBeforeToday"));
      return;
    }
    if (quota) {
      const count = Number(form.get("targetOccurrences"));
      if (!Number.isInteger(count) || count < 1 || count > 2147483647) {
        showError(t("theFrequencyMustBeAPositiveWhole"));
        return;
      }
      input.schedule.targetOccurrences = count;
    }

    try {
      const payload = habit
        ? (await updateHabit({ variables: { input: {
          ...input, id: habit.id, icon: habit.icon, color: habit.color, goalId: habit.goalId, reminderTime: habit.reminderTime,
        } } })).data?.updateHabit
        : (await createHabit({ variables: { input } })).data?.createHabit;
      if (!payload?.result) {
        showError(failureMessage, habitErrorDetails(payload?.errors));
        return;
      }
      setOpen(false);
      success(habit ? t("habitChangesSaved") : t("habitCreated"));
      void client.refetchQueries({ include: [allHabitsQuery] }).catch(() => {
        // The list shows its own retry state if refreshing fails.
      });
    } catch {
      showError(failureMessage);
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger render={habit
        ? <Button variant="ghost" size="icon-sm" title={t("editHabit")} aria-label={t("editNamedHabit", habit.name)} />
        : <Button />}>
        {habit ? <Pencil aria-hidden="true" /> : <><PlusIcon aria-hidden="true" />{t("newHabit")}</>}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="text-start">
          <DialogTitle>{habit ? t("editHabit") : t("createHabit")}</DialogTitle>
          <DialogDescription>{t("setTheHabitTargetAndRepeatSchedule")}</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="space-y-4">
          <fieldset disabled={loading} className="space-y-3">
            <label className="grid gap-1 text-sm">{t("habitName")}<Input name="name" defaultValue={habit?.name} required /></label>
            <label className="grid gap-1 text-sm">{t("descriptionOptional2")}<Textarea name="description" defaultValue={habit?.description ?? ""} /></label>
            <label className="grid gap-1 text-sm">{t("startDate")}<Input dir="ltr" type="date" name="startDate" min={habit ? undefined : tehranDate.format(new Date())} defaultValue={habit?.startDate} required /></label>
            <label className="grid gap-1 text-sm">{t("status")}<select name="status" className={selectClassName} defaultValue={habit?.status ?? "ACTIVE"}>
                <option value="ACTIVE">{t("active")}</option>
                <option value="PAUSED">{t("paused")}</option>
                <option value="ARCHIVED">{t("archived")}</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">{t("graceDays")}<select name="graceAllowance" className={selectClassName} defaultValue={existingAllowance}>
                {allowances.map((allowance) => (
                  <option key={allowance} value={allowance}>{graceNumberFormat.format(allowance)}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">{t("targetType")}<select className={selectClassName} value={targetType} onChange={(event) => setTargetType(event.target.value as typeof targetType)}>
                <option value="COMPLETION">{t("completion")}</option>
                <option value="MEASURABLE">{t("measurable")}</option>
              </select>
            </label>
            {targetType === "MEASURABLE" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm">{t("targetAmount")}<Input name="targetValue" type="number" step="any" defaultValue={habit?.targetValue ?? ""} required /></label>
                <label className="grid gap-1 text-sm">{t("unit")}<Input name="targetUnit" placeholder={t("minutes")} defaultValue={habit?.targetUnit ?? ""} required /></label>
              </div>
            )}
            <label className="grid gap-1 text-sm">{t("frequency")}<select className={selectClassName} value={frequency} onChange={(event) => setFrequency(event.target.value as typeof frequency)}>
                <option value="DAILY">{t("everyDay")}</option>
                <option value="SPECIFIC_DAYS">{t("specificDays")}</option>
                <option value="TIMES_PER_WEEK">{t("timesPerWeek")}</option>
                <option value="TIMES_PER_MONTH">{t("timesPerMonth")}</option>
              </select>
            </label>
            {frequency === "SPECIFIC_DAYS" && (
              <fieldset className="flex flex-wrap gap-2">
                <legend className="mb-2 text-sm">{t("weekdays")}</legend>
                {Object.entries(weekdayLabels).map(([day, label]) => (
                  <label key={day} className="flex items-center gap-2 rounded-md border px-2 py-1 text-sm">
                    <input type="checkbox" name="days" value={day} defaultChecked={habit?.schedule.days.includes(day)} />
                    {label}
                  </label>
                ))}
              </fieldset>
            )}
            {quota && (
              <label className="grid gap-1 text-sm">
                {frequency === "TIMES_PER_WEEK" ? t("occurrencesPerWeek") : t("occurrencesPerMonth")}
                <Input name="targetOccurrences" type="number" min={1} max={2147483647} step={1} defaultValue={habit?.schedule.targetOccurrences ?? ""} required />
              </label>
            )}
          </fieldset>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={loading} onClick={() => changeOpen(false)}>{t("cancel2")}</Button>
            <Button type="submit" disabled={loading}>
              {loading && <LoadingAnimation />}
              {loading ? t("saving2") : habit ? t("saveChanges") : t("createHabit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
