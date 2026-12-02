export type AllNotesQueryResultType = {
  id: string;
  title: string;
  content?: string;
  isPinned: boolean;
  projectId?: string;
  createdAt: Date;
  updatedAt: Date | null;
};

export type CreateNoteInputType = {
  title: string;
  content?: string;
  isPinned: boolean;
  projectId?: string;
};
