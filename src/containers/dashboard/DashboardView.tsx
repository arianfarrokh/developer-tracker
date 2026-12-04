"use client";

import { MainLoading } from "@/components/shared/main-loading";
import { intlLocale } from "@/i18n";
import { useTranslation } from "@/hooks/use-translation";
import { skipToken, useQuery } from "@apollo/client/react";
import { CalendarDaysIcon, CheckCircle2Icon, Clock3Icon, FolderKanbanIcon, ListTodoIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AllGoalsQueryResult, AllWorkItemsQueryResult } from "@/containers/goals/graphql/query";
import { isUsableWorkItemId, normalizeWorkItemStatus } from "@/containers/goals/workItemStatusApi";
import { allHabitsQuery } from "@/containers/habits/graphql/query";
import { getWeekStart } from "@/containers/habits/weekdays";
import { AllProjectsQueryResult } from "@/containers/projects/graphql/query";
import { AddProjectDialog } from "@/containers/projects/ui/CustomDialog";
import { DashboardHabitChart } from "./DashboardHabitChart";
import { DashboardProjects } from "./DashboardProjects";
import { dashboardEntitiesCountQuery } from "./graphql/query";

const number = new Intl.NumberFormat(intlLocale);
const tehranDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tehran", dateStyle: "short" });
const headingDate = new Intl.DateTimeFormat(intlLocale, { dateStyle: "full", timeZone: "UTC" });
const deadlineDate = new Intl.DateTimeFormat(intlLocale, { dateStyle: "medium", timeZone: "UTC" });

function subscribeToDay(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

function dayOf(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : tehranDay.format(date);
}

export function DashboardView() {
  const { t } = useTranslation();
  const today = useSyncExternalStore(subscribeToDay, () => tehranDay.format(new Date()), () => "");
  const weekStart = today ? getWeekStart(today) : "";
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deadlineFilter, setDeadlineFilter] = useState("all");
  const { data: summaryData, loading: summaryLoading, error: summaryError } = useQuery(
    dashboardEntitiesCountQuery,
    { fetchPolicy: "cache-and-network" },
  );
  const projectsQuery = useQuery(AllProjectsQueryResult);
  const workItemsQuery = useQuery(AllWorkItemsQueryResult, { fetchPolicy: "cache-and-network" });
  const goalsQuery = useQuery(AllGoalsQueryResult);
  const habitsQuery = useQuery(allHabitsQuery, today ? {
    variables: { weekStart, monthStart: `${today.slice(0, 7)}-01` },
  } : skipToken);

  const waitingForPage = [projectsQuery, workItemsQuery, goalsQuery, habitsQuery].some(
    ({ loading, data }) => loading && !data,
  ) || (summaryLoading && !summaryData);

  if (waitingForPage) return <MainLoading className="min-h-[40vh]" />;

  const projects = projectsQuery.data?.result ?? [];
  const counts = summaryData?.dashboardEntitiesCount;
  const workItems = workItemsQuery.data?.allWorkItems ?? [];
  const goalTitles = new Map(goalsQuery.data?.result.map(({ id, title }) => [id, title]));
  const openItems = workItems.filter(({ workItemStatus }) => {
    const status = normalizeWorkItemStatus(workItemStatus);
    return status === "TODO" || status === "IN_PROGRESS";
  });
  const deadlines = openItems.map((item) => ({ item, day: dayOf(item.dueDate) }))
    .filter(({ day }) => day)
    .sort((a, b) => a.day.localeCompare(b.day));
  const visibleDeadlines = deadlines.filter(({ day }) => {
    if (deadlineFilter === "today") return day === today;
    if (deadlineFilter === "overdue") return Boolean(today && day < today);
    return true;
  }).slice(0, 5);
  const summaries = [
    {
      label: t("projects"),
      count: counts?.projectCount,
      icon: FolderKanbanIcon,
      color: "text-info",
      detail: counts ? t("activeProjectCount", number.format(counts.activeProjectCount)) : undefined,
    },
    {
      label: t("openTasks"),
      count: counts?.openWorkItemCount,
      icon: ListTodoIcon,
      color: "text-foreground",
      detail: counts ? t("tasksDueToday", number.format(counts.dueTodayWorkItemCount)) : undefined,
    },
    {
      label: t("overdueTasks"),
      count: counts?.overdueWorkItemCount,
      icon: Clock3Icon,
      color: "text-warning",
    },
    {
      label: t("completedThisWeek"),
      count: counts?.completedThisWeekWorkItemCount,
      icon: CheckCircle2Icon,
      color: "text-success",
    },
  ];

  return (
    <div className="@container/dashboard mx-auto w-full max-w-[90rem] space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("overview")}</h1>
          <p className="mt-1 min-h-5 text-sm text-muted-foreground">
            {today && <time dateTime={today}>{headingDate.format(new Date(`${today}T00:00:00Z`))}</time>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/calendar" className={buttonVariants({ variant: "outline" })}>
            <CalendarDaysIcon aria-hidden="true" />{t("calendar")}</Link>
          <Button type="button" onClick={() => setDialogOpen(true)}>
            <PlusIcon aria-hidden="true" />{t("newProject")}</Button>
        </div>
      </div>

      <section aria-label={t("taskAndProjectSummary")} className="grid grid-cols-2 gap-3 @min-[680px]/dashboard:grid-cols-4">
        {summaryError && !counts && (
          <p role="status" className="col-span-full text-sm text-muted-foreground">{t("couldNotLoadTheTaskAndProject")}</p>
        )}
        {summaries.map(({ label, count, icon: Icon, color, detail }) => (
          <Card key={label} className="min-w-0 flex-row justify-between gap-2 border border-border p-3.5 ring-0 sm:p-4">
            <div className="min-w-0">
              <h2 className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</h2>
              {count === undefined && summaryLoading ? <Skeleton aria-label={t("loading")} className="mt-2 h-6 w-10" /> :
                <p className="mt-1 text-2xl leading-tight font-semibold tabular-nums">{count === undefined ? "—" : number.format(count)}</p>}
              {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
            </div>
            <span className={`grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-muted ${color}`}>
              <Icon aria-hidden="true" className="size-4" />
            </span>
          </Card>
        ))}
      </section>

      <div className="grid gap-4 @min-[720px]/dashboard:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card role="region" aria-labelledby="dashboard-deadlines-heading" className="min-w-0 gap-0 border border-border py-0 ring-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <h2 id="dashboard-deadlines-heading" className="text-sm font-semibold">{t("taskDeadlines")}</h2>
            <div className="flex items-center gap-2">
              <select
                aria-label={t("filterTaskDeadlines")}
                value={deadlineFilter}
                onChange={(event) => setDeadlineFilter(event.target.value)}
                className="h-7 rounded-md border border-input bg-muted px-2 text-xs focus-visible:outline focus-visible:outline-ring"
              >
                <option value="all">{t("allDeadlines")}</option>
                <option value="today">{t("today")}</option>
                <option value="overdue">{t("overdue")}</option>
              </select>
              <Link href="/goals" className={buttonVariants({ variant: "ghost", size: "xs" })}>{t("allTasks")}</Link>
            </div>
          </div>
          {visibleDeadlines.length > 0 ? (
            <ul className="divide-y divide-border">
              {visibleDeadlines.map(({ item, day }) => {
                const goalTitle = goalTitles.get(item.goalId);
                const canOpen = isUsableWorkItemId(item.id) && isUsableWorkItemId(item.goalId);
                return (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-2.5 hover:bg-muted/40">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1">
                      {canOpen ? (
                        <Link href={`/goals/${encodeURIComponent(item.goalId)}/work-item/${encodeURIComponent(item.id)}`} className="min-w-0 rounded-sm font-medium hover:underline focus-visible:outline">
                          <bdi className="wrap-anywhere">{item.task}</bdi>
                        </Link>
                      ) : <bdi className="min-w-0 font-medium wrap-anywhere">{item.task}</bdi>}
                      {goalTitle && <Badge variant="outline" className="max-w-40 text-muted-foreground"><bdi className="truncate">{goalTitle}</bdi></Badge>}
                    </div>
                    <time dateTime={day} className={`shrink-0 text-xs ${today && day < today ? "text-warning" : "text-muted-foreground"}`}>
                      {day === today ? t("today") : deadlineDate.format(new Date(`${day}T00:00:00Z`))}
                    </time>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p role="status" className="grid min-h-44 flex-1 place-content-center px-4 py-6 text-center text-sm text-muted-foreground">
              {workItemsQuery.loading && !workItemsQuery.data ? t("loadingTasks") :
                workItemsQuery.error && !workItemsQuery.data ? t("couldNotLoadTasks") :
                  t("noTasksMatchThisDeadlineFilter")}
            </p>
          )}
        </Card>
        <DashboardHabitChart
          habits={habitsQuery.data?.allHabits ?? []}
          today={today}
          weekStart={weekStart}
          loading={!today || habitsQuery.loading}
          failed={Boolean(habitsQuery.error)}
        />
      </div>
      <DashboardProjects projects={projects} loading={projectsQuery.loading} failed={Boolean(projectsQuery.error)} />
      <AddProjectDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
