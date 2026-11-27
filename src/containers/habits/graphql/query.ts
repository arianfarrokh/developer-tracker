import { gql, type TypedDocumentNode } from "@apollo/client";

export type HabitListItem = {
  id: string;
  name: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  goalId: string | null;
  reminderTime: string | null;
  startDate: string;
  graceAllowance: number;
  completedDates: string[];
  status: "ACTIVE" | "PAUSED" | "ARCHIVED";
  targetType: "COMPLETION" | "MEASURABLE";
  targetValue: number | null;
  targetUnit: string | null;
  currentStreak: number;
  currentStreakDates: string[];
  streakBreakDates: string[];
  graceDates: string[];
  longestStreak: number;
  schedule: {
    frequency: "DAILY" | "SPECIFIC_DAYS" | "TIMES_PER_WEEK" | "TIMES_PER_MONTH";
    days: string[];
    targetOccurrences: number | null;
  };
};

export const allHabitsQuery: TypedDocumentNode<
  { allHabits: HabitListItem[] },
  { weekStart: string; monthStart: string }
> = gql`
  query AllHabits($weekStart: LocalDate!, $monthStart: LocalDate!) {
    allHabits(weekStart: $weekStart, monthStart: $monthStart) {
      id
      name
      description
      icon
      color
      goalId
      reminderTime
      startDate
      graceAllowance
      completedDates
      status
      targetType
      targetValue
      targetUnit
      currentStreak
      currentStreakDates
      streakBreakDates
      graceDates
      longestStreak
      schedule {
        frequency
        days
        targetOccurrences
      }
    }
  }
`;
