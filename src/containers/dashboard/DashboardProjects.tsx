import { intlLocale, translate as t } from "@/i18n";
import { ChevronLeftIcon, ChevronRightIcon, FolderKanbanIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getProjectStatus, projectStatuses } from "@/containers/projects/projectStatus";

const pageSize = 5;
const number = new Intl.NumberFormat(intlLocale);
const percent = new Intl.NumberFormat(intlLocale, { style: "percent", maximumFractionDigits: 1 });

export function DashboardProjects({ projects, loading, failed }: {
  projects: AllProjectsQueryResultType[];
  loading: boolean;
  failed: boolean;
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const search = query.trim().toLowerCase();
  const filtered = projects.filter((project) =>
    (!status || project.projectStatus === status) &&
    (project.name.toLowerCase().includes(search) ||
      project.tecknologies.some((technology) => technology.toLowerCase().includes(search))),
  ).sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, lastPage);
  const start = (currentPage - 1) * pageSize;
  const visible = filtered.slice(start, start + pageSize);

  return (
    <Card role="region" aria-labelledby="dashboard-projects-heading" className="min-w-0 gap-0 border border-border py-0 ring-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
        <h2 id="dashboard-projects-heading" className="text-sm font-semibold">{t("projectList")}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-32 flex-1 sm:w-44">
            <SearchIcon aria-hidden="true" className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label={t("searchProjects")}
              placeholder={t("searchProjects2")}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              className="ps-8"
            />
          </div>
          <select
            aria-label={t("projectStatus")}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-8 max-w-full rounded-lg border border-input bg-muted px-2 text-sm text-foreground focus-visible:outline focus-visible:outline-ring"
          >
            <option value="">{t("allStatuses")}</option>
            {Object.entries(projectStatuses).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>
      <Table aria-labelledby="dashboard-projects-heading">
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead scope="col" className="h-9 ps-4">{t("projectName")}</TableHead>
            <TableHead scope="col" className="h-9">{t("status")}</TableHead>
            <TableHead scope="col" className="h-9">{t("progress")}</TableHead>
            <TableHead scope="col" className="hidden h-9 sm:table-cell">{t("technologies")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((project) => {
            const badge = getProjectStatus(project.projectStatus);
            const progress = Math.min(100, Math.max(0, project.progress));
            const progressLabel = percent.format(progress / 100);
            return (
              <TableRow key={project.id}>
                <th scope="row" className="px-2 py-2.5 ps-4 text-start align-middle font-medium">
                  <span className="flex items-center gap-2">
                    <FolderKanbanIcon aria-hidden="true" className="size-4 shrink-0" style={{ color: project.color }} />
                    <bdi className="wrap-anywhere">{project.name}</bdi>
                  </span>
                </th>
                <TableCell>
                  <Badge variant="outline" className={badge.className}>{badge.label}</Badge>
                </TableCell>
                <TableCell className="w-[30%] pe-4">
                  <div className="flex items-center gap-2">
                    <Progress value={progress} aria-label={t("projectProgress")} aria-valuetext={progressLabel} className="hidden min-w-12 flex-1 sm:flex" />
                    <span className="tabular-nums text-muted-foreground">{progressLabel}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden max-w-48 truncate pe-4 text-muted-foreground sm:table-cell" title={project.tecknologies.join(t("listSeparator"))}>
                  <bdi>{project.tecknologies.join(t("listSeparator")) || "—"}</bdi>
                </TableCell>
              </TableRow>
            );
          })}
          {visible.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="h-24 px-4 text-center whitespace-normal text-muted-foreground">
                {loading ? t("loadingProjects") : failed ? t("couldNotLoadProjects") :
                  projects.length ? t("noProjectsMatchTheseFilters") : t("noProjectsYet")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-xs text-muted-foreground">
        {filtered.length > 0 && (
          <div className="flex items-center gap-1">
            <Button type="button" variant="outline" size="icon-xs" aria-label={t("previousPage")} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
              <ChevronRightIcon className="ltr:rotate-180" aria-hidden="true" />
            </Button>
            <span className="px-1 tabular-nums">{number.format(currentPage)}{" "}{t("of")}{" "}{number.format(lastPage)}</span>
            <Button type="button" variant="outline" size="icon-xs" aria-label={t("nextPage")} disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>
              <ChevronLeftIcon className="ltr:rotate-180" aria-hidden="true" />
            </Button>
          </div>
        )}
        <Link href="/projects" className={buttonVariants({ variant: "ghost", size: "xs", className: "ms-auto" })}>{t("manageProjects")}</Link>
      </div>
    </Card>
  );
}
