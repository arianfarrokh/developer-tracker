export const projectStatuses = {
  ACTIVE: { label: "فعال", className: "border-info/30 bg-info/10 text-info" },
  PLANNING: { label: "در حال برنامه‌ریزی", className: "border-border bg-muted text-muted-foreground" },
  PAUSED: { label: "متوقف‌شده", className: "border-warning/30 bg-warning/10 text-warning" },
  DONE: { label: "تکمیل‌شده", className: "border-success/30 bg-success/10 text-success" },
  ARCHIVED: { label: "بایگانی", className: "border-muted-foreground/30 bg-muted/50 text-muted-foreground" },
} satisfies Record<ProjectStatusEnum, { label: string; className: string }>;

export function getProjectStatus(status = "ACTIVE") {
  return Object.hasOwn(projectStatuses, status)
    ? projectStatuses[status as ProjectStatusEnum]
    : { label: status, className: "border-primary/30 bg-primary/10 text-primary" };
}
