import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import {
  createAttendanceSchema,
  updateAttendanceSchema,
  attendanceIdSchema,
} from "../validation/attendance.validation";
import { organizationIdSchema } from "../validation/organization.validation";
import { teamIdSchema } from "../validation/team.validation";
import { trainingIdSchema } from "../validation/training.validation";
import { getMemberRoleInOrganization } from "../services/member.service";
import { roleGuard } from "../utils/roleGuard";
import { Permissions } from "../enums/role.enum";
import { HTTP_STATUS } from "../config/http.config";
import {
  deleteAttendanceService,
  getAttendanceForTrainingService,
  getAttendanceStatsForTeamService,
  getPlayerAttendanceHistoryService,
} from "../services/attendance.service";
import TeamModel from "../models/team.model";
import TrainingModel from "../models/training.model";
import AttendanceModel, {
  AttendanceDocument,
} from "../models/attendance.model";
import {
  createResource,
  jsonApiSuccess,
  jsonApiError,
  createError,
} from "../utils/jsonApiResponse";
import mongoose from "mongoose";
import { ErrorCodeEnum } from "../enums/error-code.enum";

export const createAttendanceController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = createAttendanceSchema.parse(req.body);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.trainingId);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.MANAGE_ATTENDANCE]);

      // Check if the team exists and belongs to the organization
      const team = await TeamModel.findOne({
        _id: teamId,
        organization: organizationId,
      });

      if (!team) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "The specified team was not found or does not belong to the organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Check if the training exists and belongs to the team
      const training = await TrainingModel.findOne({
        _id: trainingId,
        team: teamId,
      });

      if (!training) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "The specified training was not found or does not belong to the team",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Check if attendance record already exists
      const existingAttendance = await AttendanceModel.findOne({
        training: trainingId,
        player: body.player,
      });

      if (existingAttendance) {
        const apiError = createError(
          HTTP_STATUS.CONFLICT.toString(),
          "Attendance already exists",
          "Attendance record already exists for this player and training",
          ErrorCodeEnum.TRAINING_ATTENDANCE_ALREADY_EXISTS
        );

        return jsonApiError(res, HTTP_STATUS.CONFLICT, [apiError]);
      }

      // Create the attendance
      const attendance = new AttendanceModel({
        training: trainingId,
        player: body.player,
        isPresent: body.isPresent,
        reason: body.reason,
        performance: body.performance,
        technicalPerformance: body.technicalPerformance,
        tacticalPerformance: body.tacticalPerformance,
        physicalPerformance: body.physicalPerformance,
        mentalPerformance: body.mentalPerformance,
        injuryStatus: body.injuryStatus,
        fitnessLevel: body.fitnessLevel,
        notes: body.notes,
        recordedBy: userId,
      });

      await attendance.save();

      // Convert Mongoose document to plain object
      const attendanceObj = attendance.toObject() as AttendanceDocument & {
        _id: mongoose.Types.ObjectId;
      };

      // Create resource
      const resource = createResource(
        "attendance",
        attendanceObj._id.toString(),
        {
          isPresent: attendanceObj.isPresent,
          reason: attendanceObj.reason,
          performance: attendanceObj.performance,
          technicalPerformance: attendanceObj.technicalPerformance,
          tacticalPerformance: attendanceObj.tacticalPerformance,
          physicalPerformance: attendanceObj.physicalPerformance,
          mentalPerformance: attendanceObj.mentalPerformance,
          injuryStatus: attendanceObj.injuryStatus,
          fitnessLevel: attendanceObj.fitnessLevel,
          notes: attendanceObj.notes,
          createdAt: attendanceObj.createdAt,
          updatedAt: attendanceObj.updatedAt,
        },
        {
          training: {
            data: { type: "training", id: trainingId.toString() },
          },
          player: {
            data: { type: "user", id: body.player.toString() },
          },
          recordedBy: {
            data: { type: "user", id: userId.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/attendance/${attendanceObj._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.CREATED,
        [resource],
        [], // No included resources
        undefined, // No meta
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/attendance`,
        }
      );
    } catch (error: any) {
      console.error("Error in createAttendanceController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED ||
        error.code === ErrorCodeEnum.AUTH_USER_NOT_FOUND
      ) {
        apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      } else if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "The specified team was not found or does not belong to the organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (error.code === ErrorCodeEnum.TRAINING_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "The specified training was not found or does not belong to the team",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TRAINING_ATTENDANCE_ALREADY_EXISTS
      ) {
        apiError = createError(
          HTTP_STATUS.CONFLICT.toString(),
          "Attendance already exists",
          "Attendance record already exists for this player and training",
          ErrorCodeEnum.TRAINING_ATTENDANCE_ALREADY_EXISTS
        );

        return jsonApiError(res, HTTP_STATUS.CONFLICT, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to create attendance record",
          "An unexpected error occurred while creating the attendance record",
          ErrorCodeEnum.ATTENDANCE_CREATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

export const updateAttendanceController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = updateAttendanceSchema.parse(req.body);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.trainingId);
      const attendanceId = attendanceIdSchema.parse(req.params.attendanceId);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.MANAGE_ATTENDANCE]);

      // Check if the team exists and belongs to the organization
      const team = await TeamModel.findOne({
        _id: teamId,
        organization: organizationId,
      });

      if (!team) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "The specified team was not found or does not belong to the organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Check if the training exists and belongs to the team
      const training = await TrainingModel.findOne({
        _id: trainingId,
        team: teamId,
      });

      if (!training) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "The specified training was not found or does not belong to the team",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Check if the attendance exists and belongs to the training
      const attendance = await AttendanceModel.findOne({
        _id: attendanceId,
        training: trainingId,
      });

      if (!attendance) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Attendance not found",
          "The specified attendance was not found or does not belong to the training",
          ErrorCodeEnum.ATTENDANCE_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Update the attendance
      if (body.isPresent !== undefined) attendance.isPresent = body.isPresent;
      if (body.reason !== undefined) attendance.reason = body.reason;
      if (body.performance !== undefined)
        attendance.performance = body.performance;
      if (body.technicalPerformance !== undefined)
        attendance.technicalPerformance = body.technicalPerformance;
      if (body.tacticalPerformance !== undefined)
        attendance.tacticalPerformance = body.tacticalPerformance;
      if (body.physicalPerformance !== undefined)
        attendance.physicalPerformance = body.physicalPerformance;
      if (body.mentalPerformance !== undefined)
        attendance.mentalPerformance = body.mentalPerformance;
      if (body.injuryStatus !== undefined)
        attendance.injuryStatus = body.injuryStatus;
      if (body.fitnessLevel !== undefined)
        attendance.fitnessLevel = body.fitnessLevel;
      if (body.notes !== undefined) attendance.notes = body.notes;

      await attendance.save();

      // Convert Mongoose document to plain object
      const attendanceObj = attendance.toObject() as AttendanceDocument & {
        _id: mongoose.Types.ObjectId;
      };

      // Create resource
      const resource = createResource(
        "attendance",
        attendanceObj._id.toString(),
        {
          isPresent: attendanceObj.isPresent,
          reason: attendanceObj.reason,
          performance: attendanceObj.performance,
          technicalPerformance: attendanceObj.technicalPerformance,
          tacticalPerformance: attendanceObj.tacticalPerformance,
          physicalPerformance: attendanceObj.physicalPerformance,
          mentalPerformance: attendanceObj.mentalPerformance,
          injuryStatus: attendanceObj.injuryStatus,
          fitnessLevel: attendanceObj.fitnessLevel,
          notes: attendanceObj.notes,
          createdAt: attendanceObj.createdAt,
          updatedAt: attendanceObj.updatedAt,
        },
        {
          training: {
            data: { type: "training", id: trainingId.toString() },
          },
          player: {
            data: { type: "user", id: attendanceObj.player.toString() },
          },
          recordedBy: {
            data: { type: "user", id: attendanceObj.recordedBy.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/attendance/${attendanceObj._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        [resource],
        [], // No included resources
        undefined, // No meta
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/attendance/${attendanceObj._id}`,
        }
      );
    } catch (error: any) {
      console.error("Error in updateAttendanceController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED ||
        error.code === ErrorCodeEnum.AUTH_USER_NOT_FOUND
      ) {
        apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      } else if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "The specified team was not found or does not belong to the organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (error.code === ErrorCodeEnum.TRAINING_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "The specified training was not found or does not belong to the team",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (error.code === ErrorCodeEnum.ATTENDANCE_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Attendance not found",
          "The specified attendance was not found or does not belong to the training",
          ErrorCodeEnum.ATTENDANCE_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to update attendance record",
          "An unexpected error occurred while updating the attendance record",
          ErrorCodeEnum.ATTENDANCE_UPDATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

export const deleteAttendanceController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.trainingId);
      const attendanceId = attendanceIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.MANAGE_ATTENDANCE]);

      await deleteAttendanceService(
        attendanceId,
        trainingId,
        teamId,
        organizationId
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        [], // No resources for delete operation
        [], // No included resources
        {
          message: "Attendance record deleted successfully",
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/attendance`,
        }
      );
    } catch (error: any) {
      console.error("Error in deleteAttendanceController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED ||
        error.code === ErrorCodeEnum.AUTH_USER_NOT_FOUND
      ) {
        apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      } else if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "The specified team was not found or does not belong to the organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (error.code === ErrorCodeEnum.TRAINING_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "The specified training was not found or does not belong to the team",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (error.code === ErrorCodeEnum.ATTENDANCE_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Attendance not found",
          "The specified attendance was not found or does not belong to the training",
          ErrorCodeEnum.ATTENDANCE_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to delete attendance record",
          "An unexpected error occurred while deleting the attendance record",
          ErrorCodeEnum.ATTENDANCE_DELETE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

export const getAttendanceForTrainingController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.trainingId);
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const { attendances } = await getAttendanceForTrainingService(
        trainingId,
        teamId,
        organizationId
      );

      // Create resources for each attendance
      const attendanceResources = attendances.map((attendance: any) => {
        const attendanceData =
          typeof attendance.toObject === "function"
            ? attendance.toObject()
            : attendance;

        const attendanceId = attendanceData._id.toString();

        return createResource(
          "attendance",
          attendanceId,
          {
            isPresent: attendanceData.isPresent,
            reason: attendanceData.reason,
            performance: attendanceData.performance,
            technicalPerformance: attendanceData.technicalPerformance,
            tacticalPerformance: attendanceData.tacticalPerformance,
            physicalPerformance: attendanceData.physicalPerformance,
            mentalPerformance: attendanceData.mentalPerformance,
            injuryStatus: attendanceData.injuryStatus,
            fitnessLevel: attendanceData.fitnessLevel,
            notes: attendanceData.notes,
            createdAt: attendanceData.createdAt,
            updatedAt: attendanceData.updatedAt,
          },
          {
            training: {
              data: { type: "training", id: trainingId.toString() },
            },
            player: {
              data: { type: "user", id: attendanceData.player.toString() },
            },
            recordedBy: {
              data: { type: "user", id: attendanceData.recordedBy.toString() },
            },
          },
          {
            self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/attendance/${attendanceId}`,
          }
        );
      });

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        attendanceResources,
        [], // No included resources
        {
          count: attendances.length,
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/attendance`,
        }
      );
    } catch (error: any) {
      console.error("Error in getAttendanceForTrainingController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED ||
        error.code === ErrorCodeEnum.AUTH_USER_NOT_FOUND
      ) {
        apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      } else if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "The specified team was not found or does not belong to the organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (error.code === ErrorCodeEnum.TRAINING_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "The specified training was not found or does not belong to the team",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch attendance records",
          "An unexpected error occurred while fetching attendance records",
          ErrorCodeEnum.ATTENDANCE_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

export const getAttendanceStatsForTeamController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const startDate = req.query.startDate as string | undefined;
      const endDate = req.query.endDate as string | undefined;

      const { playerStats, totalTrainings } =
        await getAttendanceStatsForTeamService(
          teamId,
          organizationId,
          startDate,
          endDate
        );

      // Create resources for stats
      const statsResources = playerStats.map((stat: any) => {
        return createResource(
          "attendanceStat",
          `${stat.playerId}_${teamId}`, // Oluşturulan benzersiz ID
          {
            playerId: stat.playerId,
            playerName: stat.playerName,
            attendedCount: stat.attendedCount,
            absentCount: stat.absentCount,
            attendanceRate: stat.attendanceRate,
            averagePerformance: stat.averagePerformance,
            technicalPerformance: stat.technicalPerformance,
            tacticalPerformance: stat.tacticalPerformance,
            physicalPerformance: stat.physicalPerformance,
            mentalPerformance: stat.mentalPerformance,
          },
          {
            player: {
              data: { type: "user", id: stat.playerId.toString() },
            },
            team: {
              data: { type: "team", id: teamId.toString() },
            },
          },
          undefined
        );
      });

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        statsResources,
        [], // No included resources
        {
          totalTrainings,
          totalPlayers: playerStats.length,
          dateRange: {
            startDate,
            endDate,
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/attendance/stats`,
        }
      );
    } catch (error: any) {
      console.error("Error in getAttendanceStatsForTeamController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED ||
        error.code === ErrorCodeEnum.AUTH_USER_NOT_FOUND
      ) {
        apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      } else if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "The specified team was not found or does not belong to the organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch attendance statistics",
          "An unexpected error occurred while fetching attendance statistics",
          ErrorCodeEnum.ATTENDANCE_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

export const getPlayerAttendanceHistoryController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const playerId = req.params.playerId;
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const pageSize = req.query.pageSize
        ? parseInt(req.query.pageSize as string)
        : 10;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;

      const { attendances, totalCount, totalPages, skip } =
        await getPlayerAttendanceHistoryService(
          playerId,
          teamId,
          organizationId,
          pageSize,
          page
        );

      // Create resources for each attendance
      const attendanceResources = attendances.map((attendance: any) => {
        const attendanceData =
          typeof attendance.toObject === "function"
            ? attendance.toObject()
            : attendance;

        const attendanceId = attendanceData._id.toString();
        const trainingId = attendanceData.training._id
          ? attendanceData.training._id.toString()
          : attendanceData.training.toString();

        return createResource(
          "attendance",
          attendanceId,
          {
            isPresent: attendanceData.isPresent,
            reason: attendanceData.reason,
            performance: attendanceData.performance,
            technicalPerformance: attendanceData.technicalPerformance,
            tacticalPerformance: attendanceData.tacticalPerformance,
            physicalPerformance: attendanceData.physicalPerformance,
            mentalPerformance: attendanceData.mentalPerformance,
            injuryStatus: attendanceData.injuryStatus,
            fitnessLevel: attendanceData.fitnessLevel,
            notes: attendanceData.notes,
            createdAt: attendanceData.createdAt,
            updatedAt: attendanceData.updatedAt,
            trainingDate: attendanceData.training.date || null,
            trainingTitle: attendanceData.training.title || null,
          },
          {
            training: {
              data: { type: "training", id: trainingId },
            },
            player: {
              data: { type: "user", id: playerId.toString() },
            },
          },
          {
            self: `/api/v1/organization/${organizationId}/team/${teamId}/player/${playerId}/attendance/${attendanceId}`,
          }
        );
      });

      // Create pagination links
      const baseUrl = `/api/v1/organization/${organizationId}/team/${teamId}/player/${playerId}/attendance`;
      const links: Record<string, string> = {
        self: `${baseUrl}?page=${page}&pageSize=${pageSize}`,
        first: `${baseUrl}?page=1&pageSize=${pageSize}`,
        last: `${baseUrl}?page=${totalPages}&pageSize=${pageSize}`,
      };

      // Add next and prev links if applicable
      if (page > 1) {
        links.prev = `${baseUrl}?page=${page - 1}&pageSize=${pageSize}`;
      }

      if (page < totalPages) {
        links.next = `${baseUrl}?page=${page + 1}&pageSize=${pageSize}`;
      }

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        attendanceResources,
        [], // No included resources
        {
          pagination: {
            totalCount,
            pageSize,
            page,
            totalPages,
            skip,
            limit: pageSize,
          },
        },
        links
      );
    } catch (error: any) {
      console.error("Error in getPlayerAttendanceHistoryController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED ||
        error.code === ErrorCodeEnum.AUTH_USER_NOT_FOUND
      ) {
        apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Authentication failed",
          "You are not authorized to perform this action",
          ErrorCodeEnum.AUTH_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch player attendance history",
          "An unexpected error occurred while fetching player attendance history",
          ErrorCodeEnum.ATTENDANCE_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);
