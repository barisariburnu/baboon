import AttendanceModel from "../models/attendance.model";
import TrainingModel from "../models/training.model";
import TeamModel from "../models/team.model";
import TeamMemberModel from "../models/team-members.model";
import { NotFoundException, BadRequestException } from "../utils/appError";

export const createAttendanceService = async (
  userId: string,
  trainingId: string,
  teamId: string,
  organizationId: string,
  body: {
    player: string;
    isPresent: boolean;
    reason?: string;
    performance?: number;
    notes?: string;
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

  // Antrenmanın takıma ait olduğunu doğrula
  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  // Oyuncunun takım üyesi olduğunu doğrula
  const teamMember = await TeamMemberModel.findOne({
    userId: body.player,
    teamId,
  });

  if (!teamMember) {
    throw new NotFoundException("Player is not a member of the specified team");
  }

  // Katılım kaydının zaten var olup olmadığını kontrol et
  const existingAttendance = await AttendanceModel.findOne({
    training: trainingId,
    player: body.player,
  });

  if (existingAttendance) {
    throw new BadRequestException(
      "Attendance record already exists for this player and training"
    );
  }

  // Yeni katılım kaydı oluştur
  const attendance = new AttendanceModel({
    training: trainingId,
    player: body.player,
    isPresent: body.isPresent,
    reason: body.reason,
    performance: body.performance,
    notes: body.notes,
    recordedBy: userId,
  });

  await attendance.save();

  return { attendance };
};

export const updateAttendanceService = async (
  attendanceId: string,
  trainingId: string,
  teamId: string,
  organizationId: string,
  body: {
    isPresent?: boolean;
    reason?: string;
    performance?: number;
    notes?: string;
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

  // Antrenmanın takıma ait olduğunu doğrula
  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  // Katılım kaydını bul
  const attendance = await AttendanceModel.findOne({
    _id: attendanceId,
    training: trainingId,
  });

  if (!attendance) {
    throw new NotFoundException(
      "Attendance record not found or does not belong to the specified training"
    );
  }

  // Katılım kaydını güncelle
  if (body.isPresent !== undefined) attendance.isPresent = body.isPresent;
  if (body.reason !== undefined) attendance.reason = body.reason;
  if (body.performance !== undefined) attendance.performance = body.performance;
  if (body.notes !== undefined) attendance.notes = body.notes;

  await attendance.save();

  return { attendance };
};

export const deleteAttendanceService = async (
  attendanceId: string,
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

  // Antrenmanın takıma ait olduğunu doğrula
  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  // Katılım kaydını bul
  const attendance = await AttendanceModel.findOne({
    _id: attendanceId,
    training: trainingId,
  });

  if (!attendance) {
    throw new NotFoundException(
      "Attendance record not found or does not belong to the specified training"
    );
  }

  await attendance.deleteOne();

  return { success: true };
};

export const getAttendanceForTrainingService = async (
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

  // Antrenmanın takıma ait olduğunu doğrula
  const training = await TrainingModel.findOne({
    _id: trainingId,
    team: teamId,
  });

  if (!training) {
    throw new NotFoundException(
      "Training not found or does not belong to the specified team"
    );
  }

  // Katılım kayıtlarını bul
  const attendances = await AttendanceModel.find({ training: trainingId })
    .populate("player", "_id name email profilePicture")
    .populate("recordedBy", "_id name profilePicture");

  return { attendances };
};

export const getAttendanceStatsForTeamService = async (
  teamId: string,
  organizationId: string,
  startDate?: Date | string,
  endDate?: Date | string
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

  // Takım üyelerini bul
  const teamMembers = await TeamMemberModel.find({ teamId })
    .populate("userId", "_id name email profilePicture")
    .lean();

  // Tarih filtresini oluştur
  const dateFilter: any = {};
  if (startDate) {
    dateFilter.startDate = { $gte: new Date(startDate) };
  }
  if (endDate) {
    dateFilter.endDate = { $lte: new Date(endDate) };
  }

  // Bu takıma ait antrenmanları bul
  const trainings = await TrainingModel.find({
    team: teamId,
    ...dateFilter,
  });

  const trainingIds = trainings.map((training) => training._id);

  // Tüm katılım kayıtlarını bul
  const attendances = await AttendanceModel.find({
    training: { $in: trainingIds },
  });

  // Her oyuncu için istatistikleri hesapla
  const playerStats = teamMembers.map((member) => {
    const userId = member.userId as any; // Tip dönüşümü yaparak userId'yi any olarak işaretliyoruz
    
    const playerAttendances = attendances.filter(
      (a) => a.player.toString() === userId._id.toString()
    );

    const totalTrainings = trainings.length;
    const attendedTrainings = playerAttendances.filter((a) => a.isPresent).length;
    const missedTrainings = playerAttendances.filter((a) => !a.isPresent).length;
    const attendanceRate = totalTrainings > 0 ? (attendedTrainings / totalTrainings) * 100 : 0;

    // Performans ortalamasını hesapla
    const performances = playerAttendances
      .filter((a) => a.performance !== undefined)
      .map((a) => a.performance as number);
    
    const averagePerformance = performances.length > 0
      ? performances.reduce((sum, val) => sum + val, 0) / performances.length
      : 0;

    return {
      player: {
        _id: userId._id,
        name: userId.name || "",
        email: userId.email || "",
        profilePicture: userId.profilePicture || null,
      },
      stats: {
        totalTrainings,
        attendedTrainings,
        missedTrainings,
        attendanceRate: Math.round(attendanceRate * 100) / 100, // İki ondalık basamağa yuvarla
        averagePerformance: Math.round(averagePerformance * 100) / 100, // İki ondalık basamağa yuvarla
      },
    };
  });

  return { playerStats, totalTrainings: trainings.length };
};

export const getPlayerAttendanceHistoryService = async (
  playerId: string,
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

  // Oyuncunun takım üyesi olduğunu doğrula
  const teamMember = await TeamMemberModel.findOne({
    userId: playerId,
    teamId,
  });

  if (!teamMember) {
    throw new NotFoundException("Player is not a member of the specified team");
  }

  // Bu takıma ait antrenmanları bul
  const trainings = await TrainingModel.find({ team: teamId });
  const trainingIds = trainings.map((training) => training._id);

  const skip = (page - 1) * pageSize;

  // Oyuncunun katılım kayıtlarını bul
  const attendances = await AttendanceModel.find({
    training: { $in: trainingIds },
    player: playerId,
  })
    .populate({
      path: "training",
      select: "_id title startDate endDate trainingType location",
    })
    .sort({ "training.startDate": -1 })
    .skip(skip)
    .limit(pageSize);

  const totalCount = await AttendanceModel.countDocuments({
    training: { $in: trainingIds },
    player: playerId,
  });

  const totalPages = Math.ceil(totalCount / pageSize);

  return { attendances, totalCount, totalPages, skip };
};
