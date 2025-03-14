import { CurrentUserResponseType } from "@/types/member.type";
import API from "./axios-client";
import { loginType, registerType, LoginResponseType } from "@/types/auth.type";

export const loginMutationFn = async (
  data: loginType
): Promise<LoginResponseType> => {
  const response = await API.post("/auth/login", data);
  return response.data;
};

export const registerMutationFn = async (data: registerType) => {
  await API.post("/auth/register", data);
};

export const logoutMutationFn = async () => {
  await API.post("/auth/logout");
};

export const getCurrentUserQueryFn =
  async (): Promise<CurrentUserResponseType> => {
    const response = await API.get(`/user/current`);
    return response.data;
  };
