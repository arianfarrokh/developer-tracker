import { translate as t } from "@/i18n";

export const projectStatuses = {
  ACTIVE: { label: t("active"), className: "border-info/30 bg-info/10 text-info" },
  PLANNING: { label: t("planning"), className: "border-border bg-muted text-muted-foreground" },
  PAUSED: { label: t("paused"), className: "border-warning/30 bg-warning/10 text-warning" },
  DONE: { label: t("completed2"), className: "border-success/30 bg-success/10 text-success" },
  ARCHIVED: { label: t("archived2"), className: "border-muted-foreground/30 bg-muted/50 text-muted-foreground" },
} satisfies Record<ProjectStatusEnum, { label: string; className: string }>;

export function getProjectStatus(status = "ACTIVE") {
  return Object.hasOwn(projectStatuses, status)
    ? projectStatuses[status as ProjectStatusEnum]
    : { label: status, className: "border-primary/30 bg-primary-muted text-primary-light" };
}
