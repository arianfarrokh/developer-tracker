import { translate as t } from "@/i18n";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

type Props = {
  setIsCreateModalOpen: Dispatch<SetStateAction<boolean>>;
  projects: AllProjectsQueryResultType[]
};

export default function ProjectHeader({setIsCreateModalOpen, projects}: Props) {
  return (
    <header className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between sm:pb-6">
      <div className="min-w-0 space-y-2">
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{t("myProjects")}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {projects.length > 0
            ? t("projectSummary", projects.length)
            : t("createYourFirstProjectToOrganizeYour")}
        </p>
      </div>

      <Button
        type="button"
        onClick={() => setIsCreateModalOpen(true)}
        className="h-10 gap-2 self-start px-4 font-semibold sm:self-auto"
      >
        <PlusIcon className="size-4" aria-hidden />
        {t("newProject")}
      </Button>
    </header>
  );
}
