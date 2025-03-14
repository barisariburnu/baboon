import { useQuery } from "@tanstack/react-query";
import { TrainingType } from "@/types/training.type";
import { getTrainingsQueryFn } from "@/lib/training.api";

interface GetTrainingsParams {
  organizationId: string;
  teamId?: string;
  pageNumber?: number;
  pageSize?: number;
  keyword?: string;
  trainingType?: string;
  intensity?: string;
}

interface GetTrainingsResponse {
  trainings: TrainingType[];
  pagination: {
    totalCount: number;
    pageNumber: number;
    pageSize: number;
  };
}

const useGetTrainingsQuery = (params: GetTrainingsParams) => {
  const {
    organizationId,
    teamId,
    pageNumber = 1,
    pageSize = 10,
    keyword,
    trainingType,
    intensity,
  } = params;

  return useQuery<GetTrainingsResponse>({
    queryKey: [
      "all-trainings",
      teamId,
      pageNumber,
      pageSize,
      keyword,
      trainingType,
      intensity,
    ],
    queryFn: () =>
      getTrainingsQueryFn(
        organizationId,
        teamId,
        pageNumber,
        pageSize,
        keyword,
        trainingType,
        intensity
      ),
    enabled: !!organizationId,
  });
};

export default useGetTrainingsQuery;
