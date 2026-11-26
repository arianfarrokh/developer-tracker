"use client";

import { useQuery } from "@apollo/client/react";
import { CalendarDays, RepeatIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { allHabitsQuery, type HabitListItem } from "./graphql/query";

const statusLabels = {
  ACTIVE: "فعال",
  PAUSED: "متوقف‌شده",
  ARCHIVED: "بایگانی‌شده",
};

const weekdayLabels = {
  SATURDAY: "شنبه",
  SUNDAY: "یکشنبه",
  MONDAY: "دوشنبه",
  TUESDAY: "سه‌شنبه",
  WEDNESDAY: "چهارشنبه",
  THURSDAY: "پنجشنبه",
  FRIDAY: "جمعه",
};

const numberFormat = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 20 });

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

export function HabitsPageView() {
  const { data, error, loading, refetch } = useQuery(allHabitsQuery);
  const habits = data?.allHabits ?? [];

  return (
    <section aria-labelledby="habits-heading" className="mx-auto w-full max-w-6xl space-y-6 px-2 py-4 sm:px-6">
      <h1 id="habits-heading" className="text-2xl font-semibold">عادت‌ها</h1>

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
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {habits.map((habit) => (
            <li key={habit.id} className="min-w-0">
              <Card className="h-full">
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 dir="auto" className="min-w-0 break-words text-base font-semibold">{habit.name}</h2>
                    <Badge variant={habit.status === "ACTIVE" ? "secondary" : "outline"}>
                      {statusLabels[habit.status]}
                    </Badge>
                  </div>
                  {habit.description && (
                    <p dir="auto" className="break-words text-sm text-muted-foreground">{habit.description}</p>
                  )}
                </CardHeader>
                <CardContent className="mt-auto space-y-2 text-muted-foreground">
                  <p className="flex items-start gap-2">
                    <CalendarDays aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                    {formatSchedule(habit.schedule)}
                  </p>
                  {habit.targetType === "MEASURABLE" && habit.targetValue !== null && (
                    <p className="ps-6">
                      هدف {numberFormat.format(habit.targetValue)} <bdi>{habit.targetUnit}</bdi>
                    </p>
                  )}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
