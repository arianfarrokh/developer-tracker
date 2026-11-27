import { CalendarDays, Check, Flame, RepeatIcon, Snowflake, Target, X } from "lucide-react";
import type { HabitListItem } from "./graphql/query";
import { weekdayLabels } from "./weekdays";
import { MonthlyCalendarHeader } from "./MonthlyCalendarHeader";

const numberFormat = new Intl.NumberFormat("fa-IR");
const dateFormat = new Intl.DateTimeFormat("fa-IR", { dateStyle: "short", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("fa-IR-u-ca-gregory", { month: "long", year: "numeric", timeZone: "UTC" });
const weekdayFormat = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" });
const rowSurface = "border-y border-violet-300/20 bg-[#17172c]";
const dayCell = `${rowSurface} relative isolate text-center last:rounded-e-2xl last:border-e`;
const marker = "relative z-10 inline-flex size-8 items-center justify-center rounded-[10px] border align-middle";

function formatFrequency({ frequency, targetOccurrences }: HabitListItem["schedule"]) {
  switch (frequency) {
    case "DAILY":
      return "روزانه";
    case "SPECIFIC_DAYS":
      return "روزهای مشخص";
    case "TIMES_PER_WEEK":
      return targetOccurrences === null ? "هفتگی" : `${numberFormat.format(targetOccurrences)} بار در هفته`;
    case "TIMES_PER_MONTH":
      return targetOccurrences === null ? "ماهانه" : `${numberFormat.format(targetOccurrences)} بار در ماه`;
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
    <section aria-labelledby={headingId} className={`min-w-0 space-y-3 ${monthly ? "rounded-2xl border border-violet-300/25 bg-card/65 p-3 shadow-[0_8px_28px_#00000050,0_0_18px_#8b5cf622] sm:p-5" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={headingId} className="flex items-center gap-2 text-lg font-semibold">
          <CalendarDays aria-hidden="true" className="size-5 text-primary" />
          {monthly ? "نمای ماه" : "نمای هفته"}
          {monthly && <span className="text-sm font-normal text-muted-foreground">{monthFormat.format(firstDate)}</span>}
        </h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><Check aria-hidden="true" className="size-3 text-violet-300" /> انجام‌شده</span>
          <span className="flex items-center gap-2"><Flame aria-hidden="true" className="size-3 fill-current text-yellow-400" /> تداوم فعلی</span>
          <span className="flex items-center gap-2"><X aria-hidden="true" className="size-3 text-red-400" /> قطع تداوم</span>
          <span className="flex items-center gap-2"><Snowflake aria-hidden="true" className="size-3 text-sky-400" /> نوبت ازدست‌رفته، دارای سهمیهٔ ارفاق</span>
          <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-violet-500" /> قابل ثبت</span>
          <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full border border-muted-foreground/50" /> آینده یا بدون برنامه</span>
        </div>
      </div>
      {monthly && <MonthlyCalendarHeader habits={visibleHabits} days={days} today={today} />}
      <div className="w-full min-w-0 overflow-x-auto rounded-2xl [contain:inline-size] [scrollbar-color:#7950cd_#1b1a30] [scrollbar-width:thin]">
        {visibleHabits.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">{monthly ? "این ماه" : "این هفته"} عادت فعالی وجود ندارد.</p>
        ) : (
          <table aria-labelledby={headingId} className="w-full min-w-[50rem] table-fixed border-separate border-spacing-x-0 border-spacing-y-2 text-sm"
            style={monthly ? { minWidth: 400 + days.length * 46 } : undefined}>
            <thead className="text-xs text-muted-foreground">
              <tr>
                <th scope="col" className={`w-36 px-4 py-3 text-start ${monthly ? "sticky start-0 z-10 bg-card" : ""}`}>عادت</th>
                <th scope="col" className="w-32 px-3 py-3 text-start">تکرار</th>
                <th scope="col" className="w-32 px-3 py-3 text-start">شروع و پایان</th>
                {days.map(({ dayNumber, label, date }) => (
                  <th key={date} scope="col" aria-current={date === today ? "date" : undefined}
                    title={monthly ? `${label} ${numberFormat.format(dayNumber)}` : undefined}
                    className="py-1">
                    <span className={`inline-flex min-w-8 items-center justify-center rounded-lg px-1.5 py-1.5 ${date === today ? "bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30" : ""}`}>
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
                      <HabitIcon aria-hidden="true" className={`size-4 shrink-0 ${habit.currentStreak >= 2 ? "text-yellow-400" : "text-violet-400"}`} />
                      <bdi className="min-w-0 wrap-anywhere">{name}</bdi>
                    </div>
                  </th>
                  <td className={`${rowSurface} px-3 text-xs text-muted-foreground`}>{formatFrequency(schedule)}</td>
                  <td className={`${rowSurface} space-y-1 px-3 py-2 text-xs text-muted-foreground`}>
                    <div>شروع <time dateTime={startDate}>{dateFormat.format(new Date(`${startDate}T00:00:00Z`))}</time></div>
                    <div>بدون تاریخ پایان</div>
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
                    const color = onStreak ? "border-yellow-400/40 bg-[#342a29] text-yellow-400"
                      : completed ? "border-violet-400/55 bg-[#37256b] text-violet-200 shadow-[0_0_10px_#8b5cf655]"
                        : "border-violet-400/25 bg-[#282044] text-violet-300 hover:border-violet-400 hover:bg-[#382866]";
                    const track = <span aria-hidden="true" className={`pointer-events-none absolute top-1/2 h-0.5 -translate-y-1/2 bg-violet-300/15 ${index === 0 ? "start-1/2" : "start-0"} ${index === days.length - 1 ? "end-1/2" : "end-0"}`} />;
                    if (locked) {
                      const Icon = streakBroke ? X : Snowflake;
                      const label = streakBroke ? "قطع تداوم" : "روز ارفاق";
                      return (
                        <td key={date} className={dayCell}>
                          {track}
                          <span title={label} className={`${marker} ${streakBroke ? "border-red-400/35 bg-[#382336] text-red-400" : "border-sky-400/35 bg-[#1d3048] text-sky-400"}`}>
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
                            aria-label={`${name}، ${label} ${numberFormat.format(dayNumber)}: ${completed ? "لغو انجام" : "ثبت انجام"}${onStreak ? "، تداوم فعلی" : ""}`}
                            onClick={() => void onToggle(habit, date)}
                            className={`${marker} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60 ${color}`}>
                            {completed ? <Mark aria-hidden="true" className={onStreak ? "size-4 fill-current" : "size-4"} />
                              : <span aria-hidden="true" className="size-2 rounded-full bg-current" />}
                          </button>
                        ) : (
                          <>
                            <span className="sr-only">{planned ? "روز آینده" : "بدون برنامه"}</span>
                            <span aria-hidden="true" className={`${marker} border-violet-200/15 bg-[#202036]`} />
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
