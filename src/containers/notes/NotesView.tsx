"use client";
import { MainLoading } from "@/components/shared/main-loading";
import { translate as t } from "@/i18n";
import { useQuery } from "@apollo/client/react";
import Link from "next/link";
import { NotebookPen, Plus } from "lucide-react";
import { useState } from "react";
import { allNotesQuery } from "./graphql/query";
import { AllNotesQueryResultType } from "./type";
import { NoteCard } from "./ui/NoteCard";
import { DeleteNoteDialog } from "./ui/DeleteNoteDialog";

export default function NoteView() {
  const [deletedNoteIds, setDeletedNoteIds] = useState<string[]>([]);
  const { data, loading } = useQuery(allNotesQuery, {
    fetchPolicy: "no-cache",
  });

  if (loading && !data) return <MainLoading className="min-h-[40vh]" />;

  const notes = (data?.result ?? []).filter(({ id }) => !deletedNoteIds.includes(id));
  const sortedNotes = notes.sort(
    (a: AllNotesQueryResultType, b: AllNotesQueryResultType) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <main>
      <header className="mb-6 flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <NotebookPen className="size-5" aria-hidden="true" />
            <span className="text-xs font-medium text-muted-foreground">{t("dashboard")}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("myNotes")}</h1>
          {data && (
            <p className="text-sm text-muted-foreground">{notes.length}{" "}{t("noteS")}</p>
          )}
        </div>
        <Link
          href="/notes/new"
          className="flex shrink-0 flex-col items-start gap-1 self-start rounded-sm text-sm font-medium hover:text-primary focus-visible:outline-2 focus-visible:outline-primary sm:self-auto"
        >
          <Plus className="size-4" aria-hidden="true" />{t("newNote")}</Link>
      </header>
      <section>
        <div className="flex space-x-4">
          {sortedNotes.map((item) => (
            <NoteCard
              key={item.id}
              title={item.title}
              href={`/notes/${item.id}/edit`}
              actions={<DeleteNoteDialog note={item} onDeleted={(id) => {
                setDeletedNoteIds((ids) => [...ids, id]);
              }} />}
            />
          ))}
          {data && sortedNotes.length === 0 && <p>{t("noNotesYet")}</p>}
        </div>
      </section>
    </main>
  );
}
