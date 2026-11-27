import { gql, type TypedDocumentNode } from "@apollo/client";
import type { HabitListItem } from "./query";

type HabitCheckInResult = Pick<HabitListItem, "id" | "currentStreak" | "currentStreakDates" | "streakBreakDates" | "graceDates" | "longestStreak">;

export const undoHabitCompletionMutation: TypedDocumentNode<
  { undoHabitCompletion: { result: HabitCheckInResult | null; errors: { message: string }[] | null } },
  { input: { habitId: string; date: string } }
> = gql`
  mutation UndoHabitCompletion($input: UndoHabitCompletionInput!) {
    undoHabitCompletion(input: $input) {
      result { id currentStreak currentStreakDates streakBreakDates graceDates longestStreak }
      errors { ... on AppError { message } }
    }
  }
`;

export const completeHabitMutation: TypedDocumentNode<
  { completeHabit: { result: HabitCheckInResult | null; errors: { message: string }[] | null } },
  { input: { habitId: string; date: string } }
> = gql`
  mutation CompleteHabit($input: CompleteHabitInput!) {
    completeHabit(input: $input) {
      result { id currentStreak currentStreakDates streakBreakDates graceDates longestStreak }
      errors { ... on AppError { message } }
    }
  }
`;

export type CreateHabitInput = {
  name: string;
  status: HabitListItem["status"];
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

export const updateHabitMutation: TypedDocumentNode<
  { updateHabit: { result: { id: string } | null; errors: { message: string }[] | null } },
  { input: CreateHabitInput & { id: string } & Pick<HabitListItem, "icon" | "color" | "goalId" | "reminderTime"> }
> = gql`
  mutation UpdateHabit($input: UpdateHabitInput!) {
    updateHabit(input: $input) {
      result { id }
      errors { ... on AppError { message } }
    }
  }
`;

export const deleteHabitMutation: TypedDocumentNode<
  { deleteHabit: { result: { isSuccess: boolean } | null; errors: { message: string }[] | null } },
  { input: { habitId: string } }
> = gql`
  mutation DeleteHabit($input: DeleteHabitInput!) {
    deleteHabit(input: $input) {
      result { isSuccess }
      errors { ... on AppError { message } }
    }
  }
`;
