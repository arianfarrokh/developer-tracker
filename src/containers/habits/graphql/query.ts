import { gql, type TypedDocumentNode } from "@apollo/client";

export type HabitListItem = {
  id: string;
  name: string;
  description: string | null;
  startDate: string;
  status: "ACTIVE" | "PAUSED" | "ARCHIVED";
  targetType: "COMPLETION" | "MEASURABLE";
  targetValue: number | null;
  targetUnit: string | null;
  currentStreak: number;
  longestStreak: number;
  schedule: {
    frequency: "DAILY" | "SPECIFIC_DAYS" | "TIMES_PER_WEEK" | "TIMES_PER_MONTH";
    days: string[];
    targetOccurrences: number | null;
  };
};

export const allHabitsQuery: TypedDocumentNode<{ allHabits: HabitListItem[] }> = gql`
  query AllHabits {
    allHabits {
      id
      name
      description
      startDate
      status
      targetType
      targetValue
      targetUnit
      currentStreak
      longestStreak
      schedule {
        frequency
        days
        targetOccurrences
      }
    }
  }
`;
