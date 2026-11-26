import { CalendarDays } from "lucide-react";
import type { HabitListItem } from "./graphql/query";
import { weekdayLabels } from "./weekdays";

const numberFormat = new Intl.NumberFormat("fa-IR");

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

export function WeeklyOverview({ habits, today }: { habits: HabitListItem[]; today: string }) {
  const saturday = new Date(`${today}T00:00:00Z`);
  saturday.setUTCDate(saturday.getUTCDate() - (saturday.getUTCDay() + 1) % 7);
  const week = Object.entries(weekdayLabels).map(([day, label], offset) => {
    const date = new Date(saturday);
    date.setUTCDate(date.getUTCDate() + offset);
    return { day, label, date: date.toISOString().slice(0, 10) };
  });
  const visibleHabits = habits.filter(({ startDate }) => startDate <= week[6].date);

  return (
    <section aria-labelledby="weekly-overview-heading" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="weekly-overview-heading" className="flex items-center gap-2 text-lg font-semibold">
          <CalendarDays aria-hidden="true" className="size-5 text-primary" />
          نمای هفته
        </h2>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full bg-violet-500" /> برنامه‌ریزی‌شده</span>
          <span className="flex items-center gap-2"><span aria-hidden="true" className="size-2 rounded-full border border-muted-foreground/50" /> بدون برنامه</span>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        {visibleHabits.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">این هفته عادت فعالی وجود ندارد.</p>
        ) : (
          <table aria-labelledby="weekly-overview-heading" className="w-full min-w-[42rem] table-fixed text-sm">
            <thead className="bg-primary/5 text-xs text-muted-foreground">
              <tr>
                <th scope="col" className="w-36 px-4 py-3 text-start">عادت</th>
                <th scope="col" className="w-32 px-3 py-3 text-start">تکرار</th>
                {week.map(({ day, label, date }) => (
                  <th key={day} scope="col" aria-current={date === today ? "date" : undefined}
                    className={date === today ? "bg-primary/10 text-primary" : ""}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleHabits.map(({ id, name, schedule, startDate }) => (
                <tr key={id}>
                  <th scope="row" className="wrap-anywhere px-4 py-3 text-start font-medium"><bdi>{name}</bdi></th>
                  <td className="px-3 text-xs text-muted-foreground">{formatFrequency(schedule)}</td>
                  {schedule.frequency === "TIMES_PER_WEEK" || schedule.frequency === "TIMES_PER_MONTH" ? (
                    <td colSpan={7} className="text-center text-xs text-muted-foreground">
                      بدون روز ثابت
                    </td>
                  ) : week.map(({ day, date }) => {
                    const planned = date >= startDate && (schedule.frequency === "DAILY" || schedule.days.includes(day));
                    return (
                      <td key={day} className="text-center">
                        <span className="sr-only">{planned ? "برنامه‌ریزی‌شده" : "بدون برنامه"}</span>
                        <span aria-hidden="true" className={`inline-block size-5 rounded-full align-middle ${planned ? "bg-violet-500" : "border border-muted-foreground/35"}`} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
