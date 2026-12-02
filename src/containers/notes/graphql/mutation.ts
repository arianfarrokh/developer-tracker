import { InputVariable, ResultData } from "@/graphql/query-types";
import { gql, TypedDocumentNode } from "@apollo/client";
import { AllNotesQueryResultType, CreateNoteInputType } from "../type";

export const createNoteMutation: TypedDocumentNode<
  ResultData<AllNotesQueryResultType>,
  InputVariable<CreateNoteInputType>
> = gql`
  mutation createNote($input: CreateNoteInput!) {
    response: createNote(input: $input) {
      result {
        id
        title
        content
        isPinned
        projectId
        createdAt
        updatedAt
      }
    }
  }
`;
