export type AllNotesQueryResultType = {
  id: string;
  title: string;
  content: string;
  isPinned: boolean;
  projectId: string | null;
  createdAt: string;
  updatedAt: string | null;
};

export type CreateNoteInputType = {
  title: string;
  content: string;
  isPinned: boolean;
  projectId?: string | null;
};

export type UpdateNoteInputType = CreateNoteInputType & {
  id: string;
};
