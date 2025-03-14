import { PaginationType } from "./common.type";

export type TeamType = {
  _id: string;
  name: string;
  emoji: string;
  description: string;
  organization: string;
  createdBy: {
    _id: string;
    name: string;
    profilePicture: string;
  };
  createdAt: string;
  updatedAt: string;
};

export type CreateTeamPayloadType = {
  organizationId: string;
  data: {
    emoji: string;
    name: string;
    description: string;
  };
};

export type TeamResponseType = {
  message: "Team created successfully";
  team: TeamType;
};

export type EditTeamPayloadType = {
  organizationId: string;
  teamId: string;
  data: {
    emoji: string;
    name: string;
    description: string;
  };
};

export type AllTeamPayloadType = {
  organizationId: string;
  pageNumber?: number;
  pageSize?: number;
  keyword?: string;
  skip?: boolean;
};

export type AllTeamResponseType = {
  message: string;
  teams: TeamType[];
  pagination: PaginationType;
};

export type TeamByIdPayloadType = {
  organizationId: string;
  teamId: string;
};

export type TeamAnalyticsResponseType = {
  message: string;
  analytics: {
    totalTasks: number;
    overdueTasks: number;
    completedTasks: number;
  };
};
