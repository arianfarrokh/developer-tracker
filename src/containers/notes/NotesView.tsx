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
      <header className="relative isolate mb-6 flex flex-col gap-5 overflow-hidden rounded-2xl border border-violet-400/25 bg-linear-to-l from-[#29204d] via-[#18162e] to-[#101021] p-5 text-violet-50 shadow-lg shadow-black/20 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 end-0 -z-10 w-1/2 bg-[repeating-linear-gradient(0deg,transparent_0_19px,rgba(196,181,253,0.10)_19px_20px)] mask-[linear-gradient(to_right,black,transparent)]"
        />
        <div className="flex items-center gap-4">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-violet-300/25 bg-violet-300/10 text-violet-200">
            <NotebookPen className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h1 className="font-semibold tracking-tight sm:text-3xl">
              یادداشت‌های من
            </h1>
            {data && (
              <p className="text-sm text-violet-200/80">
                {notes.length.toLocaleString("fa-IR")} یادداشت
              </p>
            )}
          </div>
        </div>
        <Button
          type="button"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-300 px-4 py-2.5 text-sm font-semibold text-violet-950 transition-colors hover:bg-violet-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-300 sm:self-auto"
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
