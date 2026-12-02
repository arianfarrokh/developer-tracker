import { SingleData } from "@/graphql/query-types";
import { gql, TypedDocumentNode } from "@apollo/client";
import { AllNotesQueryResultType } from "../type";

export const allNotesQuery: TypedDocumentNode<
  SingleData<AllNotesQueryResultType[]>
> = gql`
  query allNotesQuery {
    result: allNotes {
      id
      title
      content
      isPinned
      projectId
      createdAt
      updatedAt
    }
  }
`;

export const noteByIdQuery: TypedDocumentNode<
  SingleData<AllNotesQueryResultType | null>,
  { id: string }
> = gql`
  query noteById($id: UUID!) {
    result: noteById(id: $id) {
      id
      title
      content
      isPinned
      projectId
      createdAt
      updatedAt
    }
  }
`;
