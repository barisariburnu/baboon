import {
  CreateTrainingPayloadType,
  AllTrainingPayloadType,
  AllTrainingResponseType,
  TrainingType,
} from "@/types/training.type";
import API from "./axios-client";

export const createTrainingMutationFn = async ({
  organizationId,
  teamId,
  data,
}: CreateTrainingPayloadType) => {
  const response = await API.post(
    `/organization/${organizationId}/team/${teamId}/training`,
    data
  );
  return response.data;
};

export const getAllTrainingsQueryFn = async ({
  organizationId,
  teamId,
  keyword,
  page,
  limit,
}: AllTrainingPayloadType): Promise<AllTrainingResponseType> => {
  let baseUrl = `/organization/${organizationId}/training`;
  
  if (teamId) {
    baseUrl = `/organization/${organizationId}/team/${teamId}/training`;
  }

  const queryParams = new URLSearchParams();
  if (keyword) queryParams.append("keyword", keyword);
  if (page) queryParams.append("page", page.toString());
  if (limit) queryParams.append("limit", limit.toString());

  const url = queryParams.toString()
    ? `${baseUrl}?${queryParams.toString()}`
    : baseUrl;

  const response = await API.get(url);
  return response.data;
};

export const getTrainingsQueryFn = async (
  organizationId: string,
  teamId?: string,
  pageNumber: number = 1,
  pageSize: number = 10,
  keyword?: string,
  trainingType?: string,
  intensity?: string
) => {
  let baseUrl = `/organization/${organizationId}/training`;
  
  if (teamId) {
    baseUrl = `/organization/${organizationId}/team/${teamId}/training`;
  }

  const queryParams = new URLSearchParams();
  if (keyword) queryParams.append("keyword", keyword);
  if (pageNumber) queryParams.append("page", pageNumber.toString());
  if (pageSize) queryParams.append("limit", pageSize.toString());
  if (trainingType) queryParams.append("trainingType", trainingType);
  if (intensity) queryParams.append("intensity", intensity);

  const url = queryParams.toString()
    ? `${baseUrl}?${queryParams.toString()}`
    : baseUrl;

  const response = await API.get(url);
  return response.data;
};

export const getTrainingByIdQueryFn = async (
  organizationId: string,
  teamId: string,
  trainingId: string
): Promise<{ training: TrainingType }> => {
  const response = await API.get(
    `/organization/${organizationId}/team/${teamId}/training/${trainingId}`
  );
  return response.data;
};

export const updateTrainingMutationFn = async (
  organizationId: string,
  teamId: string,
  trainingId: string,
  data: Partial<TrainingType>
) => {
  const response = await API.put(
    `/organization/${organizationId}/team/${teamId}/training/${trainingId}`,
    data
  );
  return response.data;
};

export const deleteTrainingMutationFn = async (
  organizationId: string,
  trainingId: string
) => {
  const response = await API.delete(
    `/organization/${organizationId}/training/${trainingId}`
  );
  return response.data;
};

export const getUpcomingTrainingsQueryFn = async (
  organizationId: string,
  teamId: string,
  limit: number = 5
): Promise<{ trainings: TrainingType[] }> => {
  const response = await API.get(
    `/organization/${organizationId}/team/${teamId}/training/upcoming?limit=${limit}`
  );
  return response.data;
};
