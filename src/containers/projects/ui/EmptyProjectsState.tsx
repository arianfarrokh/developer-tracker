import { translate as t } from "@/i18n";
import { FolderKanban, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Dispatch, SetStateAction } from "react";

type Props = {
  setIsCreateModalOpen: Dispatch<SetStateAction<boolean>>;
};

export function EmptyProjectsState({setIsCreateModalOpen}: Props) {
  return (
    <section className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card px-5 py-7 text-center sm:px-8 sm:py-9">
      <div
        className="grid size-12 place-items-center rounded-lg border border-primary/25 bg-primary-muted text-primary-light"
        aria-hidden
      >
        <FolderKanban className="size-6" />
      </div>
      <div className="max-w-md space-y-2">
        <h2 className="text-lg font-semibold text-foreground">{t("noProjectsYet2")}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("addAProjectToSeeItsProgress")}</p>
      </div>
      <Button
        type="button"
        onClick={() => setIsCreateModalOpen(true)}
        variant="secondary"
        className="h-9 gap-2 border-primary/25 bg-primary-muted px-3 text-primary-light hover:border-primary/50 hover:bg-primary/20"
      >
        <PlusIcon className="size-4" aria-hidden />
        {t("createYourFirstProject")}
      </Button>
    </section>
  );
}
