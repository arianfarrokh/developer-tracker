"use client";

import { useMutation } from "@apollo/client/react";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAlert } from "@/providers/alert-provider";
import { deleteNoteMutation } from "../graphql/mutation";
import type { AllNotesQueryResultType } from "../type";

export function DeleteNoteDialog({
  note,
  disabled,
  onDeleted,
}: {
  note: Pick<AllNotesQueryResultType, "id" | "title">;
  disabled?: boolean;
  onDeleted: (id: string) => void;
}) {
  const { success, error: showError } = useAlert();
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteNote] = useMutation(deleteNoteMutation);

  async function handleDelete() {
    if (deleting || disabled) return;
    setDeleting(true);
    try {
      const { data } = await deleteNote({ variables: { input: { id: note.id } } });
      if (data?.response.result?.isSuccess) {
        success("یادداشت حذف شد.");
        setOpen(false);
        onDeleted(note.id);
        return;
      }
      showError("حذف یادداشت انجام نشد.", data?.response.errors?.map(({ message }) => message));
    } catch {
      showError("حذف یادداشت انجام نشد.");
    }
    setDeleting(false);
  }

  return (
    <AlertDialog open={open} onOpenChange={(nextOpen) => {
      if (!deleting) setOpen(nextOpen);
    }}>
      <AlertDialogTrigger render={
        <Button type="button" variant="ghost" size="icon" disabled={disabled}
          className="text-destructive" title="حذف یادداشت" aria-label={`حذف یادداشت ${note.title}`} />
      }>
        <Trash2 aria-hidden="true" />
      </AlertDialogTrigger>
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>حذف یادداشت</AlertDialogTitle>
          <AlertDialogDescription>
            یادداشت «<bdi>{note.title}</bdi>» برای همیشه حذف می‌شود.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel type="button" disabled={deleting}>انصراف</AlertDialogCancel>
          <Button type="button" variant="destructive" disabled={deleting} onClick={handleDelete}>
            {deleting ? "در حال حذف…" : "حذف یادداشت"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
