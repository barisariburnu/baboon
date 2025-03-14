import API from "./axios-client";
import {
  CreateTeamPayloadType,
  EditTeamPayloadType,
  TeamResponseType,
  AllTeamPayloadType,
  AllTeamResponseType,
  TeamByIdPayloadType,
  TeamAnalyticsResponseType,
} from "@/types/team.type";

export const createTeamMutationFn = async ({
  organizationId,
  data,
}: CreateTeamPayloadType): Promise<TeamResponseType> => {
  const response = await API.post(`/organization/${organizationId}/team`, data);
  return response.data;
};

export const editTeamMutationFn = async ({
  teamId,
  organizationId,
  data,
}: EditTeamPayloadType): Promise<TeamResponseType> => {
  const response = await API.put(
    `/organization/${organizationId}/team/${teamId}`,
    data
  );
  return response.data;
};

export const getTeamsInOrganizationQueryFn = async ({
  organizationId,
  pageSize = 10,
  pageNumber = 1,
}: AllTeamPayloadType): Promise<AllTeamResponseType> => {
  const response = await API.get(
    `/organization/${organizationId}/team/all?pageSize=${pageSize}&pageNumber=${pageNumber}`
  );
  return response.data;
};

export const getTeamByIdQueryFn = async ({
  organizationId,
  teamId,
}: TeamByIdPayloadType): Promise<TeamResponseType> => {
  const response = await API.get(
    `/organization/${organizationId}/team/${teamId}`
  );
  return response.data;
};

export const getTeamAnalyticsQueryFn = async ({
  organizationId,
  teamId,
}: TeamByIdPayloadType): Promise<TeamAnalyticsResponseType> => {
  const response = await API.get(
    `/organization/${organizationId}/team/${teamId}/analytics`
  );
  return response.data;
};

export const deleteTeamMutationFn = async ({
  organizationId,
  teamId,
}: TeamByIdPayloadType): Promise<{ message: string }> => {
  const response = await API.delete(
    `/organization/${organizationId}/team/${teamId}`
  );
  return response.data;
};
