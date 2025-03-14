import { getCurrentUserQueryFn } from "@/lib/auth.api";
import { useQuery } from "@tanstack/react-query";

const useAuth = () => {
  const query = useQuery({
    queryKey: ["authUser"],
    queryFn: getCurrentUserQueryFn,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
    retry: false, // Don't retry on failure for auth
    refetchOnWindowFocus: false, // Don't refetch when window regains focus
  });
  return query;
};

export default useAuth;
