export type loginType = { email: string; password: string };

export type LoginResponseType = {
  message: string;
  access_token: string;
  user: {
    _id: string;
    currentOrganization: string;
  };
};

export type registerType = {
  name: string;
  email: string;
  password: string;
};
