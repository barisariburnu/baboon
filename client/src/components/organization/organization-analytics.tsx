import useOrganizationId from "@/hooks/use-organization-id";
import AnalyticsCard from "@/components/organization/common/analytics-card";
import { useQuery } from "@tanstack/react-query";
import { getOrganizationAnalyticsQueryFn } from "@/lib/organization.api";

const OrganizationAnalytics = () => {
  const organizationId = useOrganizationId();

  const { data, isPending } = useQuery({
    queryKey: ["organization-analytics", organizationId],
    queryFn: () => getOrganizationAnalyticsQueryFn(organizationId),
    staleTime: 0,
    enabled: !!organizationId,
  });

  const analytics = data?.analytics;

  return (
    <div className="grid gap-4 md:gap-5 lg:grid-cols-2 xl:grid-cols-3">
      <AnalyticsCard
        isLoading={isPending}
        title="Total Tasks"
        value={analytics?.totalTasks || 0}
      />
      <AnalyticsCard
        isLoading={isPending}
        title="Overdue Tasks"
        value={analytics?.overdueTasks || 0}
      />
      <AnalyticsCard
        isLoading={isPending}
        title="Completed Tasks"
        value={analytics?.completedTasks || 0}
      />
    </div>
  );
};

export default OrganizationAnalytics;
