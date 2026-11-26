import { gql, type TypedDocumentNode } from "@apollo/client";
import type { HabitListItem } from "./query";

export type CreateHabitInput = {
  name: string;
  description?: string;
  startDate: string;
  targetType: HabitListItem["targetType"];
  targetValue?: number;
  targetUnit?: string;
  graceAllowance: number;
  schedule: {
    frequency: HabitListItem["schedule"]["frequency"];
    days?: string[];
    targetOccurrences?: number;
  };
};

export const createHabitMutation: TypedDocumentNode<
  { createHabit: { result: { id: string } | null; errors: { message: string }[] | null } },
  { input: CreateHabitInput }
> = gql`
  mutation CreateHabit($input: CreateHabitInput!) {
    createHabit(input: $input) {
      result { id }
      errors { ... on AppError { message } }
    }
  }
`;
