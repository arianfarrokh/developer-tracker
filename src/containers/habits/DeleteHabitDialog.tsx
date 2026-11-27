"use client";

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
        showError("حذف عادت انجام نشد.", habitErrorDetails(data?.deleteHabit.errors));
        return;
      }
      setOpen(false);
      const cacheId = client.cache.identify({ __typename: "HabitDto", id: habit.id });
      if (cacheId) client.cache.evict({ id: cacheId });
      success("عادت حذف شد.");
      void client.refetchQueries({ include: [allHabitsQuery] }).catch(() => {
        // The list shows its own retry state if refreshing fails.
      });
    } catch {
      showError("حذف عادت انجام نشد.");
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => { if (!loading) setOpen(nextOpen); }}>
      <AlertDialogTrigger render={<Button variant="ghost" size="icon-sm" className="text-destructive" title="حذف عادت" aria-label={`حذف ${habit.name}`} />}>
        <Trash2 aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>حذف عادت</AlertDialogTitle>
          <AlertDialogDescription>
            عادت «<bdi>{habit.name}</bdi>» و همهٔ سوابق آن برای همیشه حذف می‌شوند.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>انصراف</AlertDialogCancel>
          <Button variant="destructive" disabled={loading} onClick={() => void removeHabit()}>
            {loading ? "در حال حذف…" : "حذف عادت"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
