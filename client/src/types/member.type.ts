export type UserType = {
  _id: string;
  name: string;
  email: string;
  profilePicture: string | null;
  isActive: true;
  lastLogin: null;
  createdAt: Date;
  updatedAt: Date;
  currentOrganization: {
    _id: string;
    name: string;
    owner: string;
    inviteCode: string;
  };
};

export type RoleType = {
  _id: string;
  name: string;
  permissions: string[];
};

export type CurrentUserResponseType = {
  message: string;
  user: UserType;
};
