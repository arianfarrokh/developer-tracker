import { translate as t } from "@/i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMutation } from "@apollo/client/react";
import { deleteProjectMutation } from "../graphql/mutation";
import { AllProjectsQueryResult } from "../graphql/query";
import { useAlert } from "@/providers/alert-provider";

type Props = {
  id: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  name: string;
};

export function DeleteProjectDialog({ id, open, onOpenChange, name }: Props) {

    const {show} = useAlert()
  const [deleteProject, { loading }] = useMutation(deleteProjectMutation, {
    refetchQueries: [{ query: AllProjectsQueryResult }],
  });

  const handleDeleteProject = (id: string, name: string) => {
    if (!id) return;

    deleteProject({
      variables: {
        input: {
          id: id,
        },
      },
    });

    onOpenChange(false);

    show({
        title: t("projectDeleted", name),
        variant:'success',
        duration: 3000,
    });
  };

  if (loading) return <div>Loading...</div>;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle className={"text-center"}>{t("deleteProject")}</DialogTitle>
        <DialogDescription className={"text-center"}>{t("deleteProjectQuestionPrefix")}{" "}{t("project")}{" "}<span className={"font-bold text-destructive"}>{name}</span>{" "}{t("deleteProjectQuestionSuffix")}</DialogDescription>
        <div className="flex justify-center gap-2">
          <Button
            onClick={() => handleDeleteProject(id ?? "", name)}
            variant={"destructive"}
          >{t("delete")}</Button>
          <Button onClick={() => onOpenChange(false)} variant={"outline"}>{t("cancel2")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
