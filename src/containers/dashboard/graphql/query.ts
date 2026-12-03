import { gql, type TypedDocumentNode } from "@apollo/client";

type DashboardEntitiesCount = {
  projectCount: number;
  activeProjectCount: number;
  openWorkItemCount: number;
  dueTodayWorkItemCount: number;
  overdueWorkItemCount: number;
  completedThisWeekWorkItemCount: number;
};

export const dashboardEntitiesCountQuery: TypedDocumentNode<{
  dashboardEntitiesCount: DashboardEntitiesCount;
}> = gql`
  query DashboardEntitiesCount {
    dashboardEntitiesCount {
      projectCount
      activeProjectCount
      openWorkItemCount
      dueTodayWorkItemCount
      overdueWorkItemCount
      completedThisWeekWorkItemCount
    }
  }
`;
