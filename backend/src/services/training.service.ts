import mongoose from "mongoose";
import TrainingModel from "../models/training.model";
import TeamModel from "../models/team.model";
import { NotFoundException, BadRequestException } from "../utils/appError";
import AttendanceModel from "../models/attendance.model";
import TeamMemberModel from "../models/team-members.model";

export const createTrainingService = async (
  userId: string,
  teamId: string,
  organizationId: string,
  body: {
    title: string;
    description?: string;
    startDate: Date | string;
    endDate: Date | string;
    location?: string;
    trainingType: string;
    notes?: string;
    equipment?: string[];
    weatherConditions?: string;
    maxAttendees?: number;
  }
) => {
  // Takımın organizasyona ait olduğunu doğrula
  const team = await TeamModel.findOne({
    _id: teamId,
    organization: organizationId,
  });

  if (!team) {
    throw new NotFoundException(
      "Team not found or does not belong to the specified organization"
    );
  }

  // Antrenman başlangıç ve bitiş tarihlerini kontrol et
  const startDate = new Date(body.startDate);
  const endDate = new Date(body.endDate);

  if (startDate > endDate) {
    throw new BadRequestException("Start date cannot be later than end date");
  }

  // Yeni antrenman oluştur
  const training = new TrainingModel({
    team: teamId,
    title: body.title,
    description: body.description,
    startDate,
    endDate,
    location: body.location,
    trainingType: body.trainingType,
    notes: body.notes,
    equipment: body.equipment,
    weatherConditions: body.weatherConditions,
    maxAttendees: body.maxAttendees,
  });

  await training.save();

  return { training };
};

export const getTrainingsForTeamService = async (
  teamId: string,
  organizationId: string,
  pageSize: number,
  page: number
) => {
  // Takımın organizasyona ait olduğunu doğrula
  const team = await TeamModel.findOne({
    _id: teamId,
    organization: organizationId,
  });

  if (!team) {
    throw new NotFoundException(
      "Team not found or does not belong to the specified organization"
    );
  }

  const skip = (page - 1) * pageSize;

  const trainings = await TrainingModel.find({ team: teamId })
    .skip(skip)
    .limit(pageSize)
    .sort({ startDate: -1 });

  const totalCount = await TrainingModel.countDocuments({ team: teamId });
  const totalPages = Math.ceil(totalCount / pageSize);

  return { trainings, totalCount, totalPages, skip };
};

export const getTrainingByIdService = async (
  trainingId: string,
  teamId: string,
  organizationId: string
) => {
  // Takımın organizasyona ait olduğunu doğrula
  const team = await TeamModel.findOne({
    _id: teamId,
    organization: organizationId,
  });

  if (!team) {
    throw new NotFoundException(
      "Team not found or does not belong to the specified organization"
    );
  }

  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  return { training };
};

export const updateTrainingService = async (
  trainingId: string,
  teamId: string,
  organizationId: string,
  body: {
    title?: string;
    description?: string;
    startDate?: Date | string;
    endDate?: Date | string;
    location?: string;
    trainingType?: string;
    notes?: string;
    equipment?: string[];
    weatherConditions?: string;
    maxAttendees?: number;
  }
) => {
  // Takımın organizasyona ait olduğunu doğrula
  const team = await TeamModel.findOne({
    _id: teamId,
    organization: organizationId,
  });

  if (!team) {
    throw new NotFoundException(
      "Team not found or does not belong to the specified organization"
    );
  }

  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  // Tarih kontrolü
  let startDate = training.startDate;
  let endDate = training.endDate;

  if (body.startDate) {
    startDate = new Date(body.startDate);
  }

  if (body.endDate) {
    endDate = new Date(body.endDate);
  }

  if (startDate > endDate) {
    throw new BadRequestException("Start date cannot be later than end date");
  }

  // Antrenmanı güncelle
  if (body.title !== undefined) training.title = body.title;
  if (body.description !== undefined) training.description = body.description;
  if (body.startDate !== undefined) training.startDate = startDate;
  if (body.endDate !== undefined) training.endDate = endDate;
  if (body.location !== undefined) training.location = body.location;
  if (body.trainingType !== undefined)
    training.trainingType = body.trainingType;
  if (body.notes !== undefined) training.notes = body.notes;
  if (body.equipment !== undefined) training.equipment = body.equipment;
  if (body.weatherConditions !== undefined)
    training.weatherConditions = body.weatherConditions;
  if (body.maxAttendees !== undefined)
    training.maxAttendees = body.maxAttendees;

  await training.save();

  return { training };
};

export const deleteTrainingService = async (
  trainingId: string,
  teamId: string,
  organizationId: string
) => {
  // Takımın organizasyona ait olduğunu doğrula
  const team = await TeamModel.findOne({
    _id: teamId,
    organization: organizationId,
  });

  if (!team) {
    throw new NotFoundException(
      "Team not found or does not belong to the specified organization"
    );
  }

  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Önce bu antrenmana ait tüm katılımları sil
    await AttendanceModel.deleteMany({ training: trainingId }, { session });

    // Sonra antrenmanı sil
    await training.deleteOne({ session });

    await session.commitTransaction();
    session.endSession();

    return { success: true };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

export const getUpcomingTrainingsForTeamService = async (
  teamId: string,
  organizationId: string,
  limit: number = 5
) => {
  // Takımın organizasyona ait olduğunu doğrula
  const team = await TeamModel.findOne({
    _id: teamId,
    organization: organizationId,
  });

  if (!team) {
    throw new NotFoundException(
      "Team not found or does not belong to the specified organization"
    );
  }

  const now = new Date();

  const trainings = await TrainingModel.find({
    team: teamId,
    startDate: { $gte: now },
  })
    .limit(limit)
    .sort({ startDate: 1 });

  return { trainings };
};

export const getTeamMembersForTrainingService = async (
  trainingId: string,
  teamId: string,
  organizationId: string
) => {
  // Takımın organizasyona ait olduğunu doğrula
  const team = await TeamModel.findOne({
    _id: teamId,
    organization: organizationId,
  });

  if (!team) {
    throw new NotFoundException(
      "Team not found or does not belong to the specified organization"
    );
  }

  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  // Takım üyelerini bul
  const teamMembers = await TeamMemberModel.find({ teamId })
    .populate("userId", "_id name email profilePicture")
    .populate("role", "_id name");

  // Bu antrenmana ait katılım kayıtlarını bul
  const attendances = await AttendanceModel.find({ training: trainingId });

  // Takım üyeleri ve katılım durumlarını birleştir
  const membersWithAttendance = teamMembers.map((member) => {
    const attendance = attendances.find(
      (a) => a.player.toString() === member.userId._id.toString()
    );

    return {
      member: {
        _id: member._id,
        userId: member.userId,
        role: member.role,
      },
      attendance: attendance || null,
    };
  });

  return { membersWithAttendance };
};
