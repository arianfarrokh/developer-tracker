"use client";

import { translate as t } from "@/i18n";
import { useApolloClient, useMutation } from "@apollo/client/react";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAlert } from "@/providers/alert-provider";
import { deleteHabitMutation } from "./graphql/mutation";
import { allHabitsQuery, type HabitListItem } from "./graphql/query";
import { habitErrorDetails } from "./habitErrors";

export function DeleteHabitDialog({ habit }: { habit: HabitListItem }) {
  const [open, setOpen] = useState(false);
  const [deleteHabit, { loading }] = useMutation(deleteHabitMutation);
  const client = useApolloClient();
  const { success, error: showError } = useAlert();

  async function removeHabit() {
    if (loading) return;
    try {
      const { data } = await deleteHabit({ variables: { input: { habitId: habit.id } } });
      if (!data?.deleteHabit.result?.isSuccess) {
        showError(t("couldNotDeleteTheHabit"), habitErrorDetails(data?.deleteHabit.errors));
        return;
      }
      setOpen(false);
      const cacheId = client.cache.identify({ __typename: "HabitDto", id: habit.id });
      if (cacheId) client.cache.evict({ id: cacheId });
      success(t("habitDeleted"));
      void client.refetchQueries({ include: [allHabitsQuery] }).catch(() => {
        // The list shows its own retry state if refreshing fails.
      });
    } catch {
      showError(t("couldNotDeleteTheHabit"));
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => { if (!loading) setOpen(nextOpen); }}>
      <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" className="text-destructive" title={t("deleteHabit")} aria-label={t("deleteNamedItem", habit.name)} />}>
        <Trash2 aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("deleteHabit")}</AlertDialogTitle>
          <AlertDialogDescription>{t("deleteHabitPrefix")}<bdi>{habit.name}</bdi>{t("deleteHabitSuffix")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>{t("cancel2")}</AlertDialogCancel>
          <Button variant="destructive" disabled={loading} onClick={() => void removeHabit()}>
            {loading ? t("deleting2") : t("deleteHabit")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
