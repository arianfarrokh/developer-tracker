import EditNoteView from "@/containers/notes/EditNoteView";

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditNoteView key={id} id={id} />;
}
