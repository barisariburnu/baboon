// Organizasyon ve takım tipleri için tanımlamalar

import { RoleType } from "./member.type";

export type OrganizationType = {
  _id: string;
  name: string;
  description: string;
  owner: string;
  inviteCode: string;
  logo?: string;
  address?: string;
  contactInfo?: string;
  settings?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
};

export type CreateOrganizationType = {
  name: string;
  address?: string;
  contactInfo?: string;
};

export type EditOrganizationType = {
  organizationId: string;
  data: {
    name: string;
    address?: string;
    contactInfo?: string;
  };
};

export type CreateOrganizationResponseType = {
  message: string;
  organization: OrganizationType;
};

export type AllOrganizationsResponseType = {
  message: string;
  organizations: OrganizationType[];
};

export type OrganizationWithMembersType = OrganizationType & {
  members: {
    _id: string;
    userId: string;
    organizationId: string;
    role: {
      _id: string;
      name: string;
      permissions: string[];
    };
    joinedAt: string;
    createdAt: string;
  }[];
};

export type OrganizationByIdResponseType = {
  message: string;
  organization: OrganizationWithMembersType;
};

export type AllMembersInOrganizationResponseType = {
  message: string;
  members: {
    _id: string;
    userId: {
      _id: string;
      name: string;
      email: string;
      profilePicture: string | null;
    };
    organizationId: string;
    role: RoleType;
    joinedAt: string;
    createdAt: string;
  }[];
  roles: RoleType[];
};

export type ChangeOrganizationMemberRoleType = {
  organizationId: string;
  data: {
    roleId: string;
    memberId: string;
  };
};

export type OrganizationAnalyticsResponseType = {
  message: string;
  analytics: {
    totalTasks: number;
    overdueTasks: number;
    completedTasks: number;
  };
};
