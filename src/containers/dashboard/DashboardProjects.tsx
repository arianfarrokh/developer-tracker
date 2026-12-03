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
const number = new Intl.NumberFormat("fa-IR");
const percent = new Intl.NumberFormat("fa-IR", { style: "percent", maximumFractionDigits: 1 });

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
        <h2 id="dashboard-projects-heading" className="text-sm font-semibold">فهرست پروژه‌ها</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-32 flex-1 sm:w-44">
            <SearchIcon aria-hidden="true" className="pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="جست‌وجوی پروژه‌ها"
              placeholder="جست‌وجوی پروژه"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              className="ps-8"
            />
          </div>
          <select
            aria-label="وضعیت پروژه"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-8 max-w-full rounded-lg border border-input bg-muted px-2 text-sm text-foreground focus-visible:outline focus-visible:outline-ring"
          >
            <option value="">همه وضعیت‌ها</option>
            {Object.entries(projectStatuses).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
      </div>
      <Table aria-labelledby="dashboard-projects-heading">
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead scope="col" className="h-9 ps-4">نام پروژه</TableHead>
            <TableHead scope="col" className="h-9">وضعیت</TableHead>
            <TableHead scope="col" className="h-9">پیشرفت</TableHead>
            <TableHead scope="col" className="hidden h-9 sm:table-cell">فناوری‌ها</TableHead>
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
                    <Progress value={progress} aria-label="پیشرفت پروژه" aria-valuetext={progressLabel} className="hidden min-w-12 flex-1 sm:flex" />
                    <span className="tabular-nums text-muted-foreground">{progressLabel}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden max-w-48 truncate pe-4 text-muted-foreground sm:table-cell" title={project.tecknologies.join("، ")}>
                  <bdi>{project.tecknologies.join("، ") || "—"}</bdi>
                </TableCell>
              </TableRow>
            );
          })}
          {visible.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="h-24 px-4 text-center whitespace-normal text-muted-foreground">
                {loading ? "در حال بارگیری پروژه‌ها…" : failed ? "بارگیری پروژه‌ها انجام نشد." :
                  projects.length ? "پروژه‌ای با این فیلترها پیدا نشد." : "هنوز پروژه‌ای ثبت نشده است."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-xs text-muted-foreground">
        {filtered.length > 0 && (
          <div className="flex items-center gap-1">
            <Button type="button" variant="outline" size="icon-xs" aria-label="صفحه قبل" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
              <ChevronRightIcon aria-hidden="true" />
            </Button>
            <span className="px-1 tabular-nums">{number.format(currentPage)} از {number.format(lastPage)}</span>
            <Button type="button" variant="outline" size="icon-xs" aria-label="صفحه بعد" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)}>
              <ChevronLeftIcon aria-hidden="true" />
            </Button>
          </div>
        )}
        <Link href="/projects" className={buttonVariants({ variant: "ghost", size: "xs", className: "ms-auto" })}>مدیریت پروژه‌ها</Link>
      </div>
    </Card>
  );
}
