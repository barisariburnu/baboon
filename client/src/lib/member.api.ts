import API from "./axios-client";

// Kullanıcının davet kodu ile organizasyona katılması
export const invitedUserJoinOrganizationMutationFn = async (
  inviteCode: string
): Promise<{
  message: string;
  organizationId: string;
}> => {
  const response = await API.post(`/member/organization/${inviteCode}/join`);
  return response.data;
};
