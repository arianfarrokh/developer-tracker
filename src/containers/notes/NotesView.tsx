"use client"
import { useQuery } from "@apollo/client/react";
import { allNotesQuery } from "./query";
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

  return(
    <main>
      <section>
        {sortedNotes ? sortedNotes.map((item , index)=> (
          <NoteCard
            title={item.title}
            key={index}
          />
        ))  : <div>note found</div>}
      </section>
    </main>
  )
}
