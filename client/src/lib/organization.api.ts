import API from "./axios-client";
import {
  AllOrganizationsResponseType,
  CreateOrganizationType,
  CreateOrganizationResponseType,
  EditOrganizationType,
  OrganizationByIdResponseType,
  AllMembersInOrganizationResponseType,
  OrganizationAnalyticsResponseType,
  ChangeOrganizationMemberRoleType,
} from "@/types/organization.type";

// Organizasyon API fonksiyonları
export const getAllOrganizationsUserIsMemberQueryFn =
  async (): Promise<AllOrganizationsResponseType> => {
    const response = await API.get("/organization");
    return response.data;
  };

export const createOrganizationMutationFn = async (
  data: CreateOrganizationType
): Promise<CreateOrganizationResponseType> => {
  const response = await API.post("/organization", data);
  return response.data;
};

export const editOrganizationMutationFn = async ({
  organizationId,
  data,
}: EditOrganizationType) => {
  const response = await API.put(`/organization/${organizationId}`, data);
  return response.data;
};

export const getOrganizationByIdQueryFn = async (
  organizationId: string
): Promise<OrganizationByIdResponseType> => {
  const response = await API.get(`/organization/${organizationId}`);
  return response.data;
};

export const getMembersInOrganizationQueryFn = async (
  organizationId: string
): Promise<AllMembersInOrganizationResponseType> => {
  const response = await API.get(`/organization/members/${organizationId}`);
  return response.data;
};

export const getOrganizationAnalyticsQueryFn = async (
  organizationId: string
): Promise<OrganizationAnalyticsResponseType> => {
  const response = await API.get(`/organization/analytics/${organizationId}`);
  return response.data;
};

export const changeOrganizationMemberRoleMutationFn = async ({
  organizationId,
  data,
}: ChangeOrganizationMemberRoleType) => {
  const response = await API.put(
    `/organization/change/member/role/${organizationId}`,
    data
  );
  return response.data;
};

export const deleteOrganizationMutationFn = async (
  organizationId: string
): Promise<{
  message: string;
}> => {
  const response = await API.delete(`/organization/${organizationId}`);
  return response.data;
};
