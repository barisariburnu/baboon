import { IntensityEnumType, TrainingTypeEnumType } from "@/constant";
import { PaginationType } from "./common.type";

export type CreateTrainingPayloadType = {
  organizationId: string;
  teamId: string;
  data: {
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
    location?: string;
    trainingType: TrainingTypeEnumType;
    intensity?: IntensityEnumType;
    focus?: string[];
    objectives?: string[];
    notes?: string;
    equipment?: string[];
    weatherConditions?: string;
    maxAttendees?: number;
  };
};

export type TrainingType = {
  _id: string;
  title: string;
  description?: string;
  team?: {
    _id: string;
    emoji: string;
    name: string;
  };
  startDate: string;
  endDate: string;
  location?: string;
  trainingType: TrainingTypeEnumType;
  intensity?: IntensityEnumType;
  focus?: string[];
  objectives?: string[];
  notes?: string;
  equipment?: string[];
  weatherConditions?: string;
  maxAttendees?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type AllTrainingPayloadType = {
  organizationId: string;
  teamId?: string | null;
  keyword?: string | null;
  page?: number;
  limit?: number;
};

export type AllTrainingResponseType = {
  message: string;
  trainings: TrainingType[];
  pagination: PaginationType;
};
