import { translate as t } from "@/i18n";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { TiPin, TiPinOutline } from "react-icons/ti";
import { FolderKanban, Pencil, Trash2 } from "lucide-react";
import { Progress, ProgressLabel } from "../ui/progress";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { getProjectStatus } from "@/containers/projects/projectStatus";

type MainCardProps = {
  id: string;
  technologies?: string[];
  title?: string;
  active?: string;
  description?: string;
  progress?: number;
  progressMode: ProgressModeEnum;
  color?: string;
  isPinned?: boolean;
  onTogglePin?: (id: string) => void;
  handleEditProject: (id: string) => void;
  handleDeleteProject: (id: string, name: string) => void;
  name: string;
};

export default function MainCard({
  id,
  technologies,
  title,
  active,
  description,
  progress = 0,
  progressMode,
  color,
  onTogglePin,
  handleEditProject,
  handleDeleteProject,
  isPinned = false,
  name,
}: MainCardProps) {
  const { label: statusLabel, className: statusStyle } = getProjectStatus(active);
  const percent = Math.min(100, Math.max(0, progress));
  const progressLabel = `${percent}${t("percentSign")}`;

  return (
    <Card
      className="min-w-0 gap-4 border border-border ring-0 transition-colors hover:border-primary/45 focus-within:border-primary/45"
    >
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2">
          <div className="relative grid size-9 shrink-0 place-items-center rounded-lg border border-border bg-muted/50 text-foreground" aria-hidden>
            <FolderKanban className="size-4" />
            <span className="absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full border border-card bg-primary" style={{ backgroundColor: color }} />
          </div>
          <span
            className={cn(
              "rounded-full border px-2.5 py-0.5 text-xs font-medium",
              statusStyle,
            )}
          >
            {statusLabel}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onTogglePin?.(id)}
            aria-label={isPinned ? t("unpinProject") : t("pinProject")}
            aria-pressed={isPinned}
            title={isPinned ? t("unpin") : t("pin")}
            className={cn(
              "ms-auto size-9 text-muted-foreground",
              isPinned && "bg-primary-muted text-primary-light hover:bg-primary/20 hover:text-primary-light",
            )}
          >
            {isPinned ? (
              <TiPin
                className="size-4"
                aria-hidden
              />
            ) : (
              <TiPinOutline
                className="size-4"
                aria-hidden
              />
            )}
          </Button>
        </div>

        <div className="min-w-0 space-y-1">
          <CardTitle className="truncate text-lg font-semibold" title={title}>
            {title ?? t("untitled")}
          </CardTitle>
          <p className="line-clamp-2 wrap-anywhere text-sm leading-relaxed text-muted-foreground">
            {description || "—"}
          </p>
        </div>
      </CardHeader>

      <CardContent className="mt-auto space-y-4">
        <Progress
          value={percent}
          aria-valuetext={progressLabel}
          className="gap-2 **:data-[slot=progress-track]:h-1.5 **:data-[slot=progress-track]:bg-primary-muted **:data-[slot=progress-indicator]:rounded-full"
        >
          <div className="flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <ProgressLabel className="text-xs font-medium text-foreground">{t("projectProgress")}</ProgressLabel>
              <span className="text-xs text-muted-foreground">{t(progressMode === "MANUAL" ? "manual" : "automatic")}</span>
            </div>
            <bdi className="text-sm font-semibold tabular-nums text-primary-light">{progressLabel}</bdi>
          </div>
        </Progress>

        <div className="flex min-h-[1.75rem] flex-wrap gap-1.5">
          {technologies?.length ? (
            technologies.map((tech) => (
              <Badge
                key={tech}
                variant="secondary"
                className="max-w-full truncate border border-border/60 bg-muted/50 px-2 py-0.5 text-[0.7rem] font-normal text-foreground/90"
                dir="ltr"
              >
                {tech}
              </Badge>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">{t("noTechnologiesAdded")}</span>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex-wrap justify-end gap-2 border-border bg-transparent px-(--card-spacing) py-2.5">
        <Button type="button" variant="outline" onClick={() => handleEditProject(id)}>
          <Pencil className="size-3.5" aria-hidden />
          {t("update")}
        </Button>
        <Button type="button" variant="destructive" onClick={() => handleDeleteProject(id, name)}>
          <Trash2 className="size-3.5" aria-hidden />
          {t("delete")}
        </Button>
      </CardFooter>
    </Card>
  );
}
