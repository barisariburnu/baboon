import { getMembersInOrganizationQueryFn } from "@/lib/organization.api";
import { useQuery } from "@tanstack/react-query";

const useGetOrganizationMembers = (organizationId: string) => {
  const query = useQuery({
    queryKey: ["members", organizationId],
    queryFn: () => getMembersInOrganizationQueryFn(organizationId),
    staleTime: Infinity,
  });

  return query;
};

export default useGetOrganizationMembers;
