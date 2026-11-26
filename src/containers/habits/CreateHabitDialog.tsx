"use client";

import { useApolloClient, useMutation } from "@apollo/client/react";
import { PlusIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createHabitMutation, type CreateHabitInput } from "./graphql/mutation";
import { allHabitsQuery } from "./graphql/query";
import { weekdayLabels } from "./weekdays";

const selectClassName = "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm";

export function CreateHabitDialog() {
  const client = useApolloClient();
  const [open, setOpen] = useState(false);
  const [frequency, setFrequency] = useState<CreateHabitInput["schedule"]["frequency"]>("DAILY");
  const [targetType, setTargetType] = useState<CreateHabitInput["targetType"]>("COMPLETION");
  const [error, setError] = useState("");
  const [createHabit, { loading }] = useMutation(createHabitMutation);
  const quota = frequency === "TIMES_PER_WEEK" || frequency === "TIMES_PER_MONTH";

  function changeOpen(nextOpen: boolean) {
    if (loading) return;
    if (nextOpen) {
      setFrequency("DAILY");
      setTargetType("COMPLETION");
      setError("");
    }
    setOpen(nextOpen);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setError("");
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const days = form.getAll("days").map(String);
    const targetUnit = String(form.get("targetUnit") ?? "").trim();

    if (!name || (targetType === "MEASURABLE" && !targetUnit)) {
      setError("نام عادت و واحد هدف قابل اندازه‌گیری را وارد کنید.");
      return;
    }
    if (frequency === "SPECIFIC_DAYS" && days.length === 0) {
      setError("حداقل یک روز هفته را انتخاب کنید.");
      return;
    }

    const input: CreateHabitInput = {
      name,
      description: String(form.get("description") ?? "").trim() || undefined,
      startDate: String(form.get("startDate")),
      graceAllowance: 1,
      targetType,
      schedule: { frequency },
    };
    if (targetType === "MEASURABLE") {
      input.targetValue = Number(form.get("targetValue"));
      if (!Number.isFinite(input.targetValue) || input.targetValue <= 0) {
        setError("مقدار هدف باید بیشتر از صفر باشد.");
        return;
      }
      input.targetUnit = targetUnit;
    }
    if (frequency === "SPECIFIC_DAYS") input.schedule.days = days;
    if (quota) input.schedule.targetOccurrences = Number(form.get("targetOccurrences"));

    try {
      const { data } = await createHabit({ variables: { input } });
      if (!data?.createHabit.result) {
        setError(data?.createHabit.errors?.map(({ message }) => message).join(" ") || "ایجاد عادت انجام نشد.");
        return;
      }
      setOpen(false);
      void client.refetchQueries({ include: [allHabitsQuery] }).catch(() => {
        // The list shows its own retry state if refreshing fails.
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : "ایجاد عادت انجام نشد.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger render={<Button />}>
        <PlusIcon aria-hidden="true" />
        عادت جدید
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="text-start">
          <DialogTitle>ایجاد عادت</DialogTitle>
          <DialogDescription>هدف و برنامهٔ تکرار عادت را مشخص کنید.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <fieldset disabled={loading} className="space-y-4">
            <label className="grid gap-1 text-sm">نام عادت<Input name="name" required /></label>
            <label className="grid gap-1 text-sm">توضیحات (اختیاری)<Textarea name="description" /></label>
            <label className="grid gap-1 text-sm">تاریخ شروع<Input dir="ltr" type="date" name="startDate" required /></label>
            <label className="grid gap-1 text-sm">
              نوع هدف
              <select className={selectClassName} value={targetType} onChange={(event) => setTargetType(event.target.value as typeof targetType)}>
                <option value="COMPLETION">انجام عادت</option>
                <option value="MEASURABLE">قابل اندازه‌گیری</option>
              </select>
            </label>
            {targetType === "MEASURABLE" && (
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm">مقدار هدف<Input name="targetValue" type="number" step="any" required /></label>
                <label className="grid gap-1 text-sm">واحد<Input name="targetUnit" placeholder="دقیقه" required /></label>
              </div>
            )}
            <label className="grid gap-1 text-sm">
              تکرار
              <select className={selectClassName} value={frequency} onChange={(event) => setFrequency(event.target.value as typeof frequency)}>
                <option value="DAILY">هر روز</option>
                <option value="SPECIFIC_DAYS">روزهای مشخص</option>
                <option value="TIMES_PER_WEEK">چند بار در هفته</option>
                <option value="TIMES_PER_MONTH">چند بار در ماه</option>
              </select>
            </label>
            {frequency === "SPECIFIC_DAYS" && (
              <fieldset className="flex flex-wrap gap-2">
                <legend className="mb-2 text-sm">روزهای هفته</legend>
                {Object.entries(weekdayLabels).map(([day, label]) => (
                  <label key={day} className="flex items-center gap-2 rounded-md border px-2 py-1 text-sm">
                    <input type="checkbox" name="days" value={day} />
                    {label}
                  </label>
                ))}
              </fieldset>
            )}
            {quota && (
              <label className="grid gap-1 text-sm">
                {frequency === "TIMES_PER_WEEK" ? "تعداد در هفته" : "تعداد در ماه"}
                <Input name="targetOccurrences" type="number" min={1} max={2147483647} step={1} required />
              </label>
            )}
          </fieldset>
          {error && <p role="alert" dir="auto" className="text-sm text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={loading} onClick={() => changeOpen(false)}>انصراف</Button>
            <Button type="submit" disabled={loading}>{loading ? "در حال ذخیره…" : "ایجاد عادت"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
