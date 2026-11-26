import { gql, type TypedDocumentNode } from "@apollo/client";

export type HabitListItem = {
  id: string;
  name: string;
  description: string | null;
  status: "ACTIVE" | "PAUSED" | "ARCHIVED";
  targetType: "COMPLETION" | "MEASURABLE";
  targetValue: number | null;
  targetUnit: string | null;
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
      status
      targetType
      targetValue
      targetUnit
      schedule {
        frequency
        days
        targetOccurrences
      }
    }
  }
`;
