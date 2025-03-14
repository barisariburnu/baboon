import { useQuery } from "@tanstack/react-query";
import { getOrganizationByIdQueryFn } from "@/lib/organization.api";
import { CustomError } from "@/types/custom-error.type";

const useGetOrganizationQuery = (organizationId: string) => {
  const query = useQuery<any, CustomError>({
    queryKey: ["organization", organizationId],
    queryFn: () => getOrganizationByIdQueryFn(organizationId),
    staleTime: 0,
    retry: 2,
    enabled: !!organizationId,
  });

  return query;
};

export default useGetOrganizationQuery;
