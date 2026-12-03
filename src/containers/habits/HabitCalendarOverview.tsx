import { intlLocale, translate as t } from "@/i18n";
import { CalendarDays, Check, Flame, RepeatIcon, Snowflake, Target, X } from "lucide-react";
import type { HabitListItem } from "./graphql/query";
import { weekdayLabels } from "./weekdays";
import { MonthlyCalendarHeader } from "./MonthlyCalendarHeader";

const numberFormat = new Intl.NumberFormat(intlLocale);
const dateFormat = new Intl.DateTimeFormat(intlLocale, { dateStyle: "short", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat(`${intlLocale}-u-ca-gregory`, { month: "long", year: "numeric", timeZone: "UTC" });
const weekdayFormat = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" });
const rowSurface = "border-y border-border bg-card";
const dayCell = `${rowSurface} relative isolate text-center last:rounded-e-2xl last:border-e`;
const marker = "relative z-10 inline-flex size-8 items-center justify-center rounded-[10px] border align-middle";

function formatFrequency({ frequency, targetOccurrences }: HabitListItem["schedule"]) {
  switch (frequency) {
    case "DAILY":
      return t("daily");
    case "SPECIFIC_DAYS":
      return t("specificDays");
    case "TIMES_PER_WEEK":
      return targetOccurrences === null ? t("weekly") : t("weeklyFrequency", numberFormat.format(targetOccurrences));
    case "TIMES_PER_MONTH":
      return targetOccurrences === null ? t("monthly") : t("monthlyFrequency", numberFormat.format(targetOccurrences));
  }
}

export function HabitCalendarOverview({ habits, today, start, period, saving, onToggle }: {
  habits: HabitListItem[];
  today: string;
  start: string;
  period: "week" | "month";
  saving: boolean;
  onToggle: (habit: HabitListItem, date: string) => Promise<void>;
}) {
  const firstDate = new Date(`${start}T00:00:00Z`);
  const monthly = period === "month";
  const lastOfMonth = new Date(firstDate);
  lastOfMonth.setUTCMonth(lastOfMonth.getUTCMonth() + 1, 0);
  const days = Array.from({ length: monthly ? lastOfMonth.getUTCDate() : 7 }, (_, offset) => {
    const date = new Date(firstDate);
    date.setUTCDate(date.getUTCDate() + offset);
    const day = weekdayFormat.format(date).toUpperCase() as keyof typeof weekdayLabels;
    return { day, label: weekdayLabels[day], date: date.toISOString().slice(0, 10), dayNumber: date.getUTCDate() };
  });
  const visibleHabits = habits.filter(({ startDate }) => startDate <= days[days.length - 1].date);
  const headingId = `${period}-overview-heading`;

  return (
    <section aria-labelledby={headingId} className={`min-w-0 space-y-3 ${monthly ? "rounded-2xl border border-border bg-card p-3 sm:p-5" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={headingId} className="flex items-center gap-2 text-lg font-semibold">
          <CalendarDays aria-hidden="true" className="size-5 text-primary" />
          {monthly ? t("monthView") : t("weekView")}
          {monthly && <span className="text-sm font-normal text-muted-foreground">{monthFormat.format(firstDate)}</span>}
        </h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><Check aria-hidden="true" className="size-3 text-success" />{" "}{t("completed")}</span>
          <span className="flex items-center gap-2"><Flame aria-hidden="true" className="size-3 fill-current text-warning" />{" "}{t("currentStreak")}</span>
          <span className="flex items-center gap-2"><X aria-hidden="true" className="size-3 text-destructive" />{" "}{t("streakBreak")}</span>
          <span className="flex items-center gap-2"><Snowflake aria-hidden="true" className="size-3 text-info" />{" "}{t("missedWithAGraceDay")}</span>
          <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-muted-foreground" />{" "}{t("availableToCheckIn")}</span>
          <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full border border-muted-foreground/50" />{" "}{t("futureOrUnscheduled")}</span>
        </div>
      </div>
      {monthly && <MonthlyCalendarHeader habits={visibleHabits} days={days} today={today} />}
      <div className="w-full min-w-0 overflow-x-auto rounded-2xl [contain:inline-size] [scrollbar-color:var(--ring)_var(--muted)] [scrollbar-width:thin]">
        {visibleHabits.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">{monthly ? t("thisMonth") : t("thisWeek")}{" "}{t("hasNoActiveHabits")}</p>
        ) : (
          <table aria-labelledby={headingId} className="w-full min-w-[50rem] table-fixed border-separate border-spacing-x-0 border-spacing-y-2 text-sm"
            style={monthly ? { minWidth: 400 + days.length * 46 } : undefined}>
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th scope="col" className={`w-36 px-4 py-3 text-start ${monthly ? "sticky start-0 z-10 bg-card" : ""}`}>{t("habit")}</th>
                <th scope="col" className="w-32 px-3 py-3 text-start">{t("frequency")}</th>
                <th scope="col" className="w-32 px-3 py-3 text-start">{t("startAndEnd")}</th>
                {days.map(({ dayNumber, label, date }) => (
                  <th key={date} scope="col" aria-current={date === today ? "date" : undefined}
                    title={monthly ? `${label} ${numberFormat.format(dayNumber)}` : undefined}
                    className="py-1">
                    <span className={`inline-flex min-w-8 items-center justify-center rounded-lg px-1.5 py-1.5 ${date === today ? "bg-accent text-accent-foreground ring-1 ring-ring/50" : ""}`}>
                      {monthly ? numberFormat.format(dayNumber) : label}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibleHabits.map((habit) => {
                const { id, name, schedule, startDate, completedDates } = habit;
                const HabitIcon = habit.currentStreak >= 2 ? Flame : habit.targetType === "MEASURABLE" ? Target : RepeatIcon;
                return <tr key={id}>
                  <th scope="row" className={`${rowSurface} rounded-s-2xl border-s px-3 py-2 text-start font-medium ${monthly ? "sticky start-0 z-20" : ""}`}>
                    <div className="flex items-center gap-2">
                      <HabitIcon aria-hidden="true" className={`size-4 shrink-0 ${habit.currentStreak >= 2 ? "text-warning" : "text-muted-foreground"}`} />
                      <bdi className="min-w-0 wrap-anywhere">{name}</bdi>
                    </div>
                  </th>
                  <td className={`${rowSurface} px-3 text-xs text-muted-foreground`}>{formatFrequency(schedule)}</td>
                  <td className={`${rowSurface} space-y-1 px-3 py-2 text-xs text-muted-foreground`}>
                    <div>{t("start")}{" "}<time dateTime={startDate}>{dateFormat.format(new Date(`${startDate}T00:00:00Z`))}</time></div>
                    <div>{t("noEndDate")}</div>
                  </td>
                  {days.map(({ day, date, label, dayNumber }, index) => {
                    const planned = date >= startDate && (schedule.frequency !== "SPECIFIC_DAYS" || schedule.days.includes(day));
                    const completed = completedDates.includes(date);
                    const streakBroke = habit.streakBreakDates.includes(date);
                    const frozen = habit.graceDates.includes(date);
                    const onStreak = completed && habit.currentStreak >= 2 && habit.currentStreakDates.includes(date);
                    const locked = frozen || streakBroke;
                    const canToggle = !locked && (completed || (planned && date <= today));
                    const Mark = onStreak ? Flame : Check;
                    const color = onStreak ? "border-warning/40 bg-warning/15 text-warning"
                      : completed ? "border-success/45 bg-success/15 text-success"
                        : "border-input bg-muted text-muted-foreground hover:border-ring hover:bg-accent";
                    const track = <span aria-hidden="true" className={`pointer-events-none absolute top-1/2 h-0.5 -translate-y-1/2 bg-border ${index === 0 ? "start-1/2" : "start-0"} ${index === days.length - 1 ? "end-1/2" : "end-0"}`} />;
                    if (locked) {
                      const Icon = streakBroke ? X : Snowflake;
                      const label = streakBroke ? t("streakBreak") : t("graceDay");
                      return (
                        <td key={date} className={dayCell}>
                          {track}
                          <span title={label} className={`${marker} ${streakBroke ? "border-destructive/35 bg-destructive/15 text-destructive" : "border-info/35 bg-info/15 text-info"}`}>
                            <span className="sr-only">{label}</span>
                            <Icon aria-hidden="true" className="size-4" />
                          </span>
                        </td>
                      );
                    }
                    return (
                      <td key={date} className={dayCell}>
                        {track}
                        {canToggle ? (
                          <button type="button" disabled={saving} aria-pressed={completed}
                            aria-label={t("habitCheckInLabel", name, label, numberFormat.format(dayNumber), completed ? t("undoCheckIn") : t("checkIn"), onStreak ? t("currentStreak2") : "")}
                            onClick={() => void onToggle(habit, date)}
                            className={`${marker} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 ${color}`}>
                            {completed ? <Mark aria-hidden="true" className={onStreak ? "size-4 fill-current" : "size-4"} />
                              : <span aria-hidden="true" className="size-2 rounded-full bg-current" />}
                          </button>
                        ) : (
                          <>
                            <span className="sr-only">{planned ? t("futureDate") : t("unscheduled")}</span>
                            <span aria-hidden="true" className={`${marker} border-border bg-background`} />
                          </>
                        )}
                      </td>
                    );
                  })}
                </tr>;
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
