"use client";
import { useQuery } from "@apollo/client/react";
import { Button } from "@base-ui/react";
import { NotebookPen, Plus } from "lucide-react";
import { allNotesQuery } from "./graphql/query";
import { AllNotesQueryResultType } from "./type";
import { NoteCard } from "./ui/NoteCard";

export default function NoteView() {
  const { data } = useQuery(allNotesQuery, {
    fetchPolicy: "no-cache",
  });

  const notes = data?.result ?? [];
  const sortedNotes = [...notes].sort(
    (a: AllNotesQueryResultType, b: AllNotesQueryResultType) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  return (
    <main>
      <header className="mb-6 flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <NotebookPen className="size-5" aria-hidden="true" />
            <span className="text-xs font-medium text-muted-foreground">داشبورد</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">یادداشت‌های من</h1>
          {data && (
            <p className="text-sm text-muted-foreground">{notes.length} یادداشت</p>
          )}
        </div>
        <Button
          type="button"
          className="flex shrink-0 flex-col items-start gap-1 self-start rounded-sm text-sm font-medium hover:text-primary focus-visible:outline-2 focus-visible:outline-primary sm:self-auto"
        >
          <Plus className="size-4" aria-hidden="true" />
          یادداشت جدید
        </Button>
      </header>
      <section>
        <div className="flex space-x-4">
          {sortedNotes ? (
            sortedNotes.map((item, index) => (
              <NoteCard title={item.title} key={index} />
            ))
          ) : (
            <div>note found</div>
          )}
        </div>
      </section>
    </main>
  );
}
