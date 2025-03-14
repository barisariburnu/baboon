import { getTeamsInOrganizationQueryFn } from "@/lib/team.api";
import { AllTeamPayloadType } from "@/types/team.type";
import { useQuery, keepPreviousData } from "@tanstack/react-query";

const useGetTeamsInOrganizationQuery = ({
  organizationId,
  pageSize,
  pageNumber,
  skip = false,
}: AllTeamPayloadType) => {
  const query = useQuery({
    queryKey: ["allteams", organizationId, pageNumber, pageSize],
    queryFn: () =>
      getTeamsInOrganizationQueryFn({ organizationId, pageSize, pageNumber }),
    staleTime: Infinity,
    placeholderData: skip ? undefined : keepPreviousData,
    enabled: !skip,
  });

  return query;
};

export default useGetTeamsInOrganizationQuery;
