"use client";

import { useQuery } from "@apollo/client/react";
import { CalendarDays, Flame, RepeatIcon, Target, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { allHabitsQuery, type HabitListItem } from "./graphql/query";
import { CreateHabitDialog } from "./CreateHabitDialog";
import { weekdayLabels } from "./weekdays";
import { WeeklyOverview } from "./WeeklyOverview";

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

function HabitRow({ habit, showDescription = false }: { habit: HabitListItem; showDescription?: boolean }) {
  const measurable = habit.targetType === "MEASURABLE" && habit.targetValue !== null;
  const Icon = measurable ? Target : RepeatIcon;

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
      </div>
      {showDescription && (
        <Badge variant={habit.status === "ACTIVE" ? "secondary" : "outline"}>
          {statusLabels[habit.status]}
        </Badge>
      )}
    </li>
  );
}

export function HabitsPageView() {
  const { data, error, loading, refetch } = useQuery(allHabitsQuery);
  const habits = data?.allHabits ?? [];
  const activeHabits = habits.filter(({ status }) => status === "ACTIVE");
  const now = new Date();
  const today = tehranDate.format(now);
  const weekday = tehranWeekday.format(now).toUpperCase();
  const todayHabits = activeHabits.filter(({ startDate, schedule }) =>
    startDate <= today && (schedule.frequency === "DAILY" ||
      (schedule.frequency === "SPECIFIC_DAYS" && schedule.days.includes(weekday))),
  );
  const summary = [
    { label: "عادت‌های فعال", value: activeHabits.length, Icon: RepeatIcon, color: "bg-primary/10 text-primary" },
    { label: "بیشترین تداوم فعلی", value: activeHabits.reduce((max, habit) => Math.max(max, habit.currentStreak), 0), Icon: Flame, color: "bg-orange-500/10 text-orange-400" },
    { label: "رکورد تداوم", value: habits.reduce((max, habit) => Math.max(max, habit.longestStreak), 0), Icon: Trophy, color: "bg-amber-500/10 text-amber-400" },
  ];

  return (
    <section aria-labelledby="habits-heading" className="mx-auto w-full max-w-6xl space-y-6 px-2 py-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 id="habits-heading" className="text-2xl font-semibold">عادت‌ها</h1>
        <CreateHabitDialog />
      </div>

      {!loading && !error && <WeeklyOverview habits={activeHabits} today={today} />}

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

      <div className={`grid items-start gap-4 ${!loading && !error ? "lg:grid-cols-2" : ""}`}>
      {!loading && !error && (
        <section aria-labelledby="today-habits-heading" className="min-w-0 space-y-3">
          <div className="flex min-h-8 items-center justify-between gap-2">
              <h2 id="today-habits-heading" className="flex items-center gap-2 text-lg font-semibold">
                <CalendarDays aria-hidden="true" className="size-5 text-primary" />
                عادت‌های امروز
              </h2>
              <Badge variant="outline">{numberFormat.format(todayHabits.length)} عادت</Badge>
          </div>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
          {todayHabits.length ? (
            <ul className="divide-y divide-border">
              {todayHabits.map((habit) => <HabitRow key={habit.id} habit={habit} />)}
            </ul>
          ) : (
            <p className="px-4 py-6 text-sm text-muted-foreground">برای امروز عادتی با برنامهٔ روزانه یا روزهای مشخص وجود ندارد.</p>
          )}
          </div>
        </section>
      )}

      <section aria-labelledby="all-habits-heading" className="min-w-0 space-y-3">
      <div className="flex min-h-8 items-center justify-between gap-2">
        <h2 id="all-habits-heading" className="flex items-center gap-2 text-lg font-semibold">
          <RepeatIcon aria-hidden="true" className="size-5 text-primary" />
          همهٔ عادت‌ها
        </h2>
        {!loading && !error && <Badge variant="outline">{numberFormat.format(habits.length)} عادت</Badge>}
      </div>
      {loading ? (
        <div role="status" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <span className="sr-only">در حال بارگذاری عادت‌ها</span>
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} aria-hidden="true" className="h-32 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border p-5">
          <p role="alert" className="text-sm">بارگذاری عادت‌ها انجام نشد.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch().catch(() => {})}>
            تلاش دوباره
          </Button>
        </div>
      ) : habits.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-6 py-14 text-center">
          <RepeatIcon aria-hidden="true" className="size-7 text-muted-foreground" />
          <p>هنوز عادتی ثبت نشده است.</p>
        </div>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card">
          {habits.map((habit) => <HabitRow key={habit.id} habit={habit} showDescription />)}
        </ul>
      )}
      </section>
      </div>
    </section>
  );
}
