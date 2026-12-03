"use client";

import { intlLocale, translate as t } from "@/i18n";
import { Check, Circle, Flame, Snowflake, X } from "lucide-react";
import { useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { HabitListItem } from "./graphql/query";
import { weekdayLabels } from "./weekdays";

const numberFormat = new Intl.NumberFormat(intlLocale);
const dateFormat = new Intl.DateTimeFormat(`${intlLocale}-u-ca-gregory`, { dateStyle: "full", timeZone: "UTC" });
type CalendarDay = { day: keyof typeof weekdayLabels; label: string; date: string; dayNumber: number };

function getDayActivity(habit: HabitListItem, date: string) {
  if (habit.streakBreakDates.includes(date)) return { Icon: X, color: "text-destructive", label: t("streakBreak") };
  if (habit.graceDates.includes(date)) return { Icon: Snowflake, color: "text-info", label: t("graceDay") };
  if (!habit.completedDates.includes(date)) return null;
  if (habit.currentStreak >= 2 && habit.currentStreakDates.includes(date))
    return { Icon: Flame, color: "text-warning", label: t("currentStreak") };
  return { Icon: Check, color: "text-success", label: t("completed") };
}

export function MonthlyCalendarHeader({ habits, days, today }: {
  habits: HabitListItem[];
  days: CalendarDay[];
  today: string;
}) {
  const firstDay = Object.keys(weekdayLabels).indexOf(days[0].day);
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const selectedHabits = selectedDay ? habits.flatMap((habit) => {
    const activity = getDayActivity(habit, selectedDay.date);
    if (activity) return [{ habit, ...activity }];
    if (habit.startDate > selectedDay.date ||
      (habit.schedule.frequency === "SPECIFIC_DAYS" && !habit.schedule.days.includes(selectedDay.day))) return [];
    return [{ habit, Icon: Circle, color: "text-muted-foreground", label: t("noCheckInRecorded") }];
  }) : [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
    <div className="space-y-2">
      <div aria-hidden="true" className="grid grid-cols-7 gap-1 rounded-xl border border-border bg-muted px-2 py-2.5 text-center text-[10px] font-medium text-foreground sm:gap-2 sm:px-3 sm:text-xs">
        {Object.entries(weekdayLabels).map(([day, label]) => (
          <span key={day} className="truncate">{label}</span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 rounded-2xl border border-border bg-card p-2 sm:gap-2 sm:p-3">
        {Array.from({ length: firstDay }, (_, index) => <span key={index} aria-hidden="true" />)}
        {days.map((day) => {
          const { date, dayNumber, label } = day;
          const activity = habits.flatMap((habit) => {
            const status = getDayActivity(habit, date);
            return status ? [{ ...status, id: habit.id, name: habit.name }] : [];
          });
          const dayText = numberFormat.format(dayNumber);
          return (
            <button key={date} type="button" aria-current={date === today ? "date" : undefined}
              aria-haspopup="dialog"
              aria-label={t("viewHabitsFor", label, dayText)}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setSelectedDay(day);
                setOpen(true);
              }}
              className="flex min-h-13 min-w-0 flex-col gap-1 rounded-lg border border-border bg-muted p-1.5 text-start hover:border-ring focus-visible:outline-2 focus-visible:outline-primary aria-[current=date]:border-ring aria-[current=date]:bg-accent sm:min-h-20 sm:p-2"
            >
              <span className="text-xs font-medium tabular-nums text-muted-foreground">{dayText}</span>
              {activity.slice(0, 2).map(({ id, name, Icon, color, label }) => (
                <span key={id} title={t("habitNameAndStatus", name, label)} className="flex min-w-0 items-center gap-1 text-xs">
                  <Icon aria-hidden="true" className={`size-3 shrink-0 ${color}`} />
                  <bdi className="hidden truncate sm:inline">{name}</bdi>
                </span>
              ))}
              {activity.length > 2 && <span className="text-[10px] text-muted-foreground">+{numberFormat.format(activity.length - 2)}</span>}
            </button>
          );
        })}
      </div>
    </div>
    <DialogContent finalFocus={triggerRef} className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
      <DialogHeader className="pe-7 text-start">
        <DialogTitle>{t("habitsForThisDay")}</DialogTitle>
        {selectedDay && (
          <DialogDescription>
            <time dateTime={selectedDay.date}>{dateFormat.format(new Date(`${selectedDay.date}T00:00:00Z`))}</time>
          </DialogDescription>
        )}
      </DialogHeader>
      {selectedHabits.length ? (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {selectedHabits.map(({ habit, Icon, color, label }) => (
            <li key={habit.id} className="flex items-start justify-between gap-3 px-3 py-3">
              <div className="min-w-0 space-y-1">
                <p className="wrap-anywhere font-medium"><bdi>{habit.name}</bdi></p>
                {habit.targetValue !== null && (
                  <p className="text-xs text-muted-foreground">{t("goal")}{" "}{numberFormat.format(habit.targetValue)} <bdi>{habit.targetUnit}</bdi></p>
                )}
                {habit.description && <p className="wrap-anywhere text-xs text-muted-foreground"><bdi>{habit.description}</bdi></p>}
              </div>
              <span className={`inline-flex shrink-0 items-center gap-1 text-xs ${color}`}>
                <Icon aria-hidden="true" className="size-4" />{label}
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="text-sm text-muted-foreground">{t("noHabitsForThisDay")}</p>}
    </DialogContent>
    </Dialog>
  );
}
