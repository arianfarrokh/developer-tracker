import { translate as t } from "@/i18n";
import type { TrackerStatusOption } from "@/components/cards/tracker-card";

/** Matches server `WorkItemStatus` GraphQL enum (HotChocolate). */
export const GOAL_WORK_ITEM_STATUS_OPTIONS: TrackerStatusOption[] = [
  { value: "TODO", label: t("toDo") },
  { value: "IN_PROGRESS", label: t("inProgress") },
  { value: "COMPLETED", label: t("done") },
  { value: "CANCELLED", label: t("canceled") },
];
