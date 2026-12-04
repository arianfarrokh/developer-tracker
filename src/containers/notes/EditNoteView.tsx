"use client";

import { MainLoading } from "@/components/shared/main-loading";
import { translate as t } from "@/i18n";
import { useQuery } from "@apollo/client/react";
import Link from "next/link";
import { useEffect } from "react";
import { useAlert } from "@/providers/alert-provider";
import CreateNoteView from "./CreateNoteView";
import { noteByIdQuery } from "./graphql/query";

export default function EditNoteView({ id }: { id: string }) {
  const { error: showError } = useAlert();
  const { data, loading, error } = useQuery(noteByIdQuery, {
    variables: { id },
    fetchPolicy: "no-cache",
  });
  const note = data?.result;
  const loadFailed = !loading && (Boolean(error) || !note);

  useEffect(() => {
    if (loadFailed) showError(t("thisNoteIsUnavailableForEditing"));
  }, [loadFailed, showError]);

  if (loading) return <MainLoading className="min-h-[40vh]" label={t("loadingNote")} />;
  if (loadFailed || !note) {
    return <Link href="/notes" className="text-primary underline">{t("backToNotes")}</Link>;
  }
  return <CreateNoteView key={note.id} note={note} />;
}
