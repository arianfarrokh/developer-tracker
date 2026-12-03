import { direction, intlLocale, translate as t } from "@/i18n";
import Link from "next/link";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import type { HabitListItem } from "@/containers/habits/graphql/query";

const number = new Intl.NumberFormat(intlLocale);
const dayNumber = new Intl.DateTimeFormat(intlLocale, { day: "numeric", timeZone: "UTC" });
const dayLabel = new Intl.DateTimeFormat(intlLocale, { dateStyle: "long", timeZone: "UTC" });
const chartConfig = {
  count: { label: t("habitCheckIn"), color: "var(--chart-1)" },
} satisfies ChartConfig;

export function DashboardHabitChart({ habits, today, weekStart, loading, failed }: {
  habits: HabitListItem[];
  today: string;
  weekStart: string;
  loading: boolean;
  failed: boolean;
}) {
  const days = weekStart ? Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${weekStart}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    const count = key <= today ? habits.filter(({ completedDates }) => completedDates.includes(key)).length : null;
    return { day: dayNumber.format(date), label: dayLabel.format(date), count };
  }) : [];
  const total = days.reduce((sum, { count }) => sum + (count ?? 0), 0);

  return (
    <Card role="region" aria-labelledby="dashboard-habits-heading" className="min-w-0 gap-0 border border-border py-0 ring-0">
      <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
        <h2 id="dashboard-habits-heading" className="text-sm font-semibold">{t("habitActivity")}</h2>
        <Link href="/habits" className={buttonVariants({ variant: "ghost", size: "xs" })}>{t("habits")}</Link>
      </div>
      {loading || failed ? (
        <p role="status" className="grid min-h-52 flex-1 place-content-center px-4 py-6 text-center text-sm text-muted-foreground">
          {loading ? t("loadingActivity") : t("couldNotLoadHabitActivity")}
        </p>
      ) : (
        <div className="flex min-h-52 flex-1 flex-col p-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-2xl font-semibold tabular-nums">{number.format(total)}</span>
            <span className="text-xs text-muted-foreground">{t("checkInsThisWeek")}</span>
          </div>
          <ul className="sr-only">
            {days.filter(({ count }) => count !== null).map(({ label, count }) => (
              <li key={label}>{label}{t("listComma")}{" "}{number.format(count ?? 0)}{" "}{t("checkInS")}</li>
            ))}
          </ul>
          <ChartContainer config={chartConfig} dir="ltr" className="mt-3 h-32 w-full aspect-auto">
            <AreaChart data={days} margin={{ top: 8, right: 12, bottom: 0, left: 12 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
              <XAxis dataKey="day" interval={0} reversed={direction === "rtl"} tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis hide allowDecimals={false} domain={[0, (max: number) => Math.max(2, max + 1)]} />
              <ChartTooltip
                content={<ChartTooltipContent indicator="line" labelFormatter={(day) => days.find((item) => item.day === day)?.label ?? day} />}
              />
              <Area
                dataKey="count"
                type="linear"
                stroke="var(--color-count)"
                strokeWidth={2}
                fill="var(--color-count)"
                fillOpacity={0.08}
                dot={{ r: 2, fill: "var(--color-count)", strokeWidth: 0 }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ChartContainer>
        </div>
      )}
    </Card>
  );
}
