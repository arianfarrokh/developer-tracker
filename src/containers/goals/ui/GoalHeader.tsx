import { translate as t } from "@/i18n";
import { Button } from "@/components/ui/button";
import { PlusIcon, Target } from "lucide-react";

type Props = {
  goalsCount: number;
  onAddGoal?: () => void;
};

export function GoalHeader({ goalsCount, onAddGoal }: Props) {
  return (
    <header className="flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-primary">
          <Target className="size-5" aria-hidden />
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("dashboard")}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{t("myGoals")}</h1>
        <p className="text-sm text-muted-foreground">
          {goalsCount > 0
            ? t("goalSummary", goalsCount)
            : t("createYourFirstGoalToStartTracking")}
        </p>
      </div>

      {onAddGoal ? (
        <Button
          type="button"
          onClick={onAddGoal}
          className="shrink-0 gap-2 shadow-sm"
        >
          <PlusIcon className="size-4" />{t("addANewGoal")}</Button>
      ) : null}
    </header>
  );
}
