import { InputVariable, ResultData } from "@/graphql/query-types";
import { gql, TypedDocumentNode } from "@apollo/client";
import { AllNotesQueryResultType, CreateNoteInputType, UpdateNoteInputType } from "../type";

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


export const updateNoteMutation: TypedDocumentNode<
  ResultData<AllNotesQueryResultType>,
  InputVariable<UpdateNoteInputType>
> = gql`
  mutation updateNote($input: UpdateNoteInput!) {
    response: updateNote(input: $input) {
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

export const deleteNoteMutation: TypedDocumentNode<
  ResultData<{ isSuccess: boolean }>,
  InputVariable<{ id: string }>
> = gql`
  mutation deleteNote($input: DeleteNoteInput!) {
    response: deleteNote(input: $input) {
      result {
        isSuccess
      }
      errors {
        ... on AppError {
          message
        }
      }
    }
  }
`;
