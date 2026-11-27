"use client";

import { useApolloClient, useMutation, useQuery } from "@apollo/client/react";
import { CalendarDays, Check, Flame, RepeatIcon, Settings, Target, Trophy } from "lucide-react";
import { useEffect } from "react";
import { useAlert } from "@/providers/alert-provider";
import { habitErrorDetails } from "./habitErrors";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { allHabitsQuery, type HabitListItem } from "./graphql/query";
import { CreateHabitDialog } from "./CreateHabitDialog";
import { DeleteHabitDialog } from "./DeleteHabitDialog";
import { getWeekStart, weekdayLabels } from "./weekdays";
import { HabitCalendarOverview } from "./HabitCalendarOverview";
import { completeHabitMutation, undoHabitCompletionMutation } from "./graphql/mutation";

const statusLabels = {
  ACTIVE: "فعال",
  PAUSED: "متوقف‌شده",
  ARCHIVED: "بایگانی‌شده",
};

const numberFormat = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 20 });
const tehranDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran", dateStyle: "short" });
const tehranWeekday = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", weekday: "long" });

function formatSchedule({ frequency, days, targetOccurrences }: HabitListItem["schedule"]) {
  switch (frequency) {
    case "DAILY":
      return "هر روز";
    case "SPECIFIC_DAYS":
      return Object.entries(weekdayLabels)
        .filter(([day]) => days.includes(day))
        .map(([, label]) => label)
        .join("، ") || "روزهای مشخص";
    case "TIMES_PER_WEEK":
      return targetOccurrences === null ? "هفتگی" : `${numberFormat.format(targetOccurrences)} بار در هفته`;
    case "TIMES_PER_MONTH":
      return targetOccurrences === null ? "ماهانه" : `${numberFormat.format(targetOccurrences)} بار در ماه`;
  }
}

function HabitRow({ habit, showDescription = false, action }: {
  habit: HabitListItem;
  showDescription?: boolean;
  action?: React.ReactNode;
}) {
  const measurable = habit.targetType === "MEASURABLE" && habit.targetValue !== null;
  const Icon = measurable ? Target : RepeatIcon;
  const streakUnit = {
    DAILY: "روز",
    SPECIFIC_DAYS: "نوبت",
    TIMES_PER_WEEK: "هفته",
    TIMES_PER_MONTH: "ماه",
  }[habit.schedule.frequency];

  return (
    <li className="flex items-start gap-3 px-4 py-3 sm:items-center">
      <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${measurable ? "bg-violet-500/15 text-violet-400" : "bg-indigo-500/15 text-indigo-400"}`}>
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <h3 className="wrap-anywhere text-sm font-semibold"><bdi>{habit.name}</bdi></h3>
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          {measurable && habit.targetValue !== null && (
            <><span>{numberFormat.format(habit.targetValue)} <bdi>{habit.targetUnit}</bdi></span><span aria-hidden="true">·</span></>
          )}
          <span>{formatSchedule(habit.schedule)}</span>
        </p>
        {showDescription && habit.description && (
          <p className="wrap-anywhere text-xs leading-relaxed text-muted-foreground"><bdi>{habit.description}</bdi></p>
        )}
        {showDescription && habit.longestStreak > 0 && (
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-md bg-orange-500/10 px-2 py-1 text-orange-400">
              <Flame aria-hidden="true" className="size-3" />
              تداوم فعلی {numberFormat.format(habit.currentStreak)} {streakUnit}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-1 text-amber-400">
              <Trophy aria-hidden="true" className="size-3" />
              رکورد {numberFormat.format(habit.longestStreak)} {streakUnit}
            </span>
          </div>
        )}
      </div>
      {showDescription && (
        <Badge variant={habit.status === "ACTIVE" ? "secondary" : "outline"}>
          {statusLabels[habit.status]}
        </Badge>
      )}
      {action}
    </li>
  );
}

export function HabitsPageView() {
  const now = new Date();
  const today = tehranDate.format(now);
  const variables = { weekStart: getWeekStart(today), monthStart: `${today.slice(0, 7)}-01` };
  const client = useApolloClient();
  const { data, error, loading, refetch } = useQuery(allHabitsQuery, {
    variables,
  });
  const [completeHabit, { loading: completing }] = useMutation(completeHabitMutation);
  const [undoCompletion, { loading: undoing }] = useMutation(undoHabitCompletionMutation);
  const saving = completing || undoing;
  const { success, error: showError } = useAlert();
  useEffect(() => {
    if (error) showError("بارگذاری عادت‌ها انجام نشد.");
  }, [error, showError]);
  const habits = data?.allHabits ?? [];
  const activeHabits = habits.filter(({ status }) => status === "ACTIVE");
  const weekday = tehranWeekday.format(now).toUpperCase();
  const todayHabits = activeHabits.filter(({ startDate, schedule }) =>
    startDate <= today && (schedule.frequency === "DAILY" ||
      (schedule.frequency === "SPECIFIC_DAYS" && schedule.days.includes(weekday))),
  );
  const completedCount = todayHabits.filter(({ completedDates }) => completedDates.includes(today)).length;

  async function toggleCompletion(habit: HabitListItem, date: string) {
    if (saving) return;
    const isCompleted = habit.completedDates.includes(date);
    const options = { variables: { input: { habitId: habit.id, date } } };
    try {
      const payload = isCompleted
        ? (await undoCompletion(options)).data?.undoHabitCompletion
        : (await completeHabit(options)).data?.completeHabit;
      if (!payload?.result) {
        showError("تغییر وضعیت عادت ناموفق بود.", habitErrorDetails(payload?.errors));
        return;
      }
      const { currentStreak, currentStreakDates, streakBreakDates, graceDates, longestStreak } = payload.result;
      client.cache.updateQuery({ query: allHabitsQuery, variables }, (cached) =>
        cached && {
          allHabits: cached.allHabits.map((item) => item.id !== habit.id ? item : {
            ...item,
            currentStreak,
            currentStreakDates,
            streakBreakDates,
            graceDates,
            longestStreak,
            completedDates: isCompleted
              ? item.completedDates.filter((completedDate) => completedDate !== date)
              : [...new Set([...item.completedDates, date])],
          }),
        },
      );
      success(isCompleted ? "ثبت انجام عادت لغو شد." : "انجام عادت ثبت شد.");
    } catch {
      showError("تغییر وضعیت عادت ناموفق بود. دوباره تلاش کنید.");
    }
  }
  const summary = [
    { label: "عادت‌های فعال", value: activeHabits.length, Icon: RepeatIcon, color: "bg-primary/10 text-primary" },
    { label: "بیشترین تداوم فعلی", value: activeHabits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0), Icon: Flame, color: "bg-orange-500/10 text-orange-400" },
    { label: "رکورد تداوم", value: habits.reduce((max, habit) => Math.max(max, habit.longestStreak), 0), Icon: Trophy, color: "bg-amber-500/10 text-amber-400" },
  ];

  return (
    <section aria-labelledby="habits-heading" className="mx-auto w-full max-w-6xl space-y-6 px-2 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="habits-heading" className="text-2xl font-semibold">عادت‌ها</h1>
        <div className="flex items-center gap-2">
          <CreateHabitDialog />
          <Dialog>
            <DialogTrigger render={<Button variant="outline" size="default" aria-label="تنظیمات عادت‌ها" title="تنظیمات عادت‌ها" />}>
              <Settings aria-hidden="true" />
            </DialogTrigger>
            <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-3xl">
              <DialogHeader className="pe-8 text-start">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <DialogTitle className="flex items-center gap-2">
                    <RepeatIcon aria-hidden="true" className="size-5 text-primary" />
                    همهٔ عادت‌ها
                  </DialogTitle>
                  {!loading && !error && <Badge variant="outline">{numberFormat.format(habits.length)} عادت</Badge>}
                </div>
                <DialogDescription>عادت‌های ثبت‌شده را ویرایش یا حذف کنید.</DialogDescription>
              </DialogHeader>
              {loading ? (
                <p role="status" className="text-sm text-muted-foreground">در حال بارگذاری عادت‌ها…</p>
              ) : error ? (
                <p className="text-sm text-muted-foreground">بارگذاری عادت‌ها انجام نشد.</p>
              ) : habits.length === 0 ? (
                <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">هنوز عادتی ثبت نشده است.</p>
              ) : (
                <ul className="divide-y divide-border rounded-xl border border-border bg-card">
                  {habits.map((habit) => (
                    <HabitRow key={habit.id} habit={habit} showDescription action={
                      <div className="flex shrink-0 items-center gap-1">
                        <CreateHabitDialog habit={habit} />
                        <DeleteHabitDialog habit={habit} />
                      </div>
                    } />
                  ))}
                </ul>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {!loading && !error && (
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {summary.map(({ label, value, Icon, color }) => (
            <Card key={label} className="last:col-span-2 sm:last:col-span-1">
              <CardContent className="flex flex-wrap items-center gap-3">
                <span className={`flex size-10 items-center justify-center rounded-xl ${color}`}>
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-xl font-semibold tabular-nums">{numberFormat.format(value)}</dd>
                </div>
              </CardContent>
            </Card>
          ))}
        </dl>
      )}

      {!loading && !error && (
        <section aria-labelledby="today-habits-heading" className="min-w-0 space-y-3">
          <div className="flex min-h-8 items-center justify-between gap-2">
              <h2 id="today-habits-heading" className="flex items-center gap-2 text-lg font-semibold">
                <CalendarDays aria-hidden="true" className="size-5 text-primary" />
                عادت‌های امروز
              </h2>
              <Badge variant="outline">
                {numberFormat.format(completedCount)} از {numberFormat.format(todayHabits.length)} انجام شد
              </Badge>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
          {todayHabits.length ? (
            <ul className="divide-y divide-border">
              {todayHabits.map((habit) => (
                <HabitRow key={habit.id} habit={habit} action={
                  <Button type="button" variant="outline" size="sm" disabled={saving}
                    aria-pressed={habit.completedDates.includes(today)} onClick={() => void toggleCompletion(habit, today)}>
                    <Check aria-hidden="true" /> {habit.completedDates.includes(today) ? "لغو انجام" : "ثبت انجام"}
                  </Button>
                } />
              ))}
            </ul>
          ) : (
            <p className="px-4 py-6 text-sm text-muted-foreground">برای امروز عادتی با برنامهٔ روزانه یا روزهای مشخص وجود ندارد.</p>
          )}
          </div>
        </section>
      )}

      {!loading && !error && (
        <>
          <HabitCalendarOverview habits={activeHabits} today={today} start={variables.weekStart}
            period="week" saving={saving} onToggle={toggleCompletion} />
          <HabitCalendarOverview habits={activeHabits} today={today} start={variables.monthStart}
            period="month" saving={saving} onToggle={toggleCompletion} />
        </>
      )}

      {loading ? (
        <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <span className="sr-only">در حال بارگذاری عادت‌ها</span>
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} aria-hidden="true" className="h-32 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-5">
          <p className="text-sm">بارگذاری عادت‌ها انجام نشد.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch().catch(() => {})}>
            تلاش دوباره
          </Button>
        </div>
      ) : null}
    </section>
  );
}
