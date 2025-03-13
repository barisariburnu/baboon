import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { HTTP_STATUS } from "../config/http.config";
import { organizationIdSchema } from "../validation/organization.validation";
import { teamIdSchema } from "../validation/team.validation";
import {
  createTrainingSchema,
  trainingIdSchema,
  updateTrainingSchema,
} from "../validation/training.validation";
import { Permissions } from "../enums/role.enum";
import { getMemberRoleInOrganization } from "../services/member.service";
import { roleGuard } from "../utils/roleGuard";
import {
  createTrainingService,
  deleteTrainingService,
  getTeamMembersForTrainingService,
  getTrainingByIdService,
  getTrainingsForTeamService,
  getUpcomingTrainingsForTeamService,
  updateTrainingService,
} from "../services/training.service";
import TeamModel from "../models/team.model";
import TrainingModel from "../models/training.model";
import { NotFoundException } from "../utils/appError";
import { ErrorCodeEnum } from "../enums/error-code.enum";
import {
  createResource,
  jsonApiSuccess,
  jsonApiError,
  createError,
} from "../utils/jsonApiResponse";

/**
 * Yeni bir antrenman oluşturur.
 *
 * Bu controller, belirtilen takım için yeni bir antrenman kaydı oluşturur.
 * Kullanıcının antrenman oluşturma yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const createTrainingController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = createTrainingSchema.parse(req.body);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Kullanıcı bulunamadı",
          "Oturum açmış bir kullanıcı bulunamadı",
          ErrorCodeEnum.AUTH_USER_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.CREATE_TRAINING]);

      // Takımın var olduğunu ve organizasyona ait olduğunu kontrol et
      const team = await TeamModel.findOne({
        _id: teamId,
        organization: organizationId,
      });

      if (!team) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "Team not found or does not belong to the specified organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Antrenmanı oluştur
      const { training } = await createTrainingService(
        userId,
        teamId,
        organizationId,
        body
      );

      // Antrenman kaynağını oluştur
      const trainingData =
        training && typeof training.toObject === "function"
          ? training.toObject()
          : (training as any);

      const trainingResource = createResource(
        "training",
        trainingData._id.toString(),
        {
          title: trainingData.title,
          description: trainingData.description,
          startDate: trainingData.startDate,
          endDate: trainingData.endDate,
          location: trainingData.location,
          trainingType: trainingData.trainingType,
          intensity: trainingData.intensity,
          focus: trainingData.focus,
          objectives: trainingData.objectives,
          notes: trainingData.notes,
          equipment: trainingData.equipment,
          weatherConditions: trainingData.weatherConditions,
          maxAttendees: trainingData.maxAttendees,
          createdAt: trainingData.createdAt,
          updatedAt: trainingData.updatedAt,
        },
        {
          team: {
            data: { type: "team", id: teamId.toString() },
          },
          createdBy: {
            data: { type: "user", id: userId.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingData._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.CREATED,
        trainingResource,
        undefined,
        {
          message: "Antrenman başarıyla oluşturuldu",
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training`,
        }
      );
    } catch (error: any) {
      console.error("Error in createTrainingController:", error);

      let apiError;

      if (
        error.message?.includes("permission") ||
        error.message?.includes("access")
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.TRAINING_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to create training",
          "An unexpected error occurred while creating training",
          ErrorCodeEnum.TRAINING_CREATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Bir takıma ait tüm antrenmanları getirir.
 *
 * Bu controller, belirtilen takımın tüm antrenmanlarını sayfalandırılmış şekilde listeler.
 * Kullanıcının antrenmanları görüntüleme yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getTrainingsForTeamController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "User not found",
          "No logged in user found",
          ErrorCodeEnum.AUTH_USER_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const pageSize = req.query.pageSize
        ? parseInt(req.query.pageSize as string)
        : 10;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;

      const { trainings, totalCount, totalPages, skip } =
        await getTrainingsForTeamService(
          teamId,
          organizationId,
          pageSize,
          page
        );

      // Antrenman kaynaklarını oluştur
      const trainingResources = trainings.map((training: any) => {
        const trainingData =
          training && typeof training.toObject === "function"
            ? training.toObject()
            : (training as any);

        return createResource(
          "training",
          trainingData._id.toString(),
          {
            title: trainingData.title,
            description: trainingData.description,
            startDate: trainingData.startDate,
            endDate: trainingData.endDate,
            location: trainingData.location,
            trainingType: trainingData.trainingType,
            intensity: trainingData.intensity,
            focus: trainingData.focus,
            objectives: trainingData.objectives,
            notes: trainingData.notes,
            equipment: trainingData.equipment,
            weatherConditions: trainingData.weatherConditions,
            maxAttendees: trainingData.maxAttendees,
            createdAt: trainingData.createdAt,
            updatedAt: trainingData.updatedAt,
          },
          {
            team: {
              data: { type: "team", id: teamId.toString() },
            },
            createdBy: {
              data: { type: "user", id: trainingData.createdBy.toString() },
            },
          },
          {
            self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingData._id}`,
          }
        );
      });

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        trainingResources,
        undefined,
        {
          message: "Antrenmanlar başarıyla getirildi",
          pagination: {
            totalCount,
            pageSize,
            page,
            totalPages,
            skip,
            limit: pageSize,
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training`,
        }
      );
    } catch (error: any) {
      console.error("Error in getTrainingsForTeamController:", error);

      let apiError;

      if (
        error.message?.includes("permission") ||
        error.message?.includes("access")
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.TRAINING_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch trainings",
          "An unexpected error occurred while fetching trainings",
          ErrorCodeEnum.TRAINING_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * ID'ye göre antrenman detaylarını getirir.
 *
 * Bu controller, belirtilen antrenmanın detaylarını getirir.
 * Kullanıcının antrenman detaylarını görüntüleme yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getTrainingByIdController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "User not found",
          "No logged in user found",
          ErrorCodeEnum.AUTH_USER_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const { training } = await getTrainingByIdService(
        trainingId,
        teamId,
        organizationId
      );

      // Antrenman kaynağını oluştur
      const trainingData =
        training && typeof training.toObject === "function"
          ? training.toObject()
          : (training as any);

      const trainingResource = createResource(
        "training",
        trainingData._id.toString(),
        {
          title: trainingData.title,
          description: trainingData.description,
          startDate: trainingData.startDate,
          endDate: trainingData.endDate,
          location: trainingData.location,
          trainingType: trainingData.trainingType,
          intensity: trainingData.intensity,
          focus: trainingData.focus,
          objectives: trainingData.objectives,
          notes: trainingData.notes,
          equipment: trainingData.equipment,
          weatherConditions: trainingData.weatherConditions,
          maxAttendees: trainingData.maxAttendees,
          createdAt: trainingData.createdAt,
          updatedAt: trainingData.updatedAt,
        },
        {
          team: {
            data: { type: "team", id: teamId.toString() },
          },
          createdBy: {
            data: { type: "user", id: trainingData.createdBy.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingData._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        trainingResource,
        undefined,
        {
          message: "Antrenman detayları başarıyla getirildi",
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in getTrainingByIdController:", error);

      let apiError;

      if (error.code === ErrorCodeEnum.TRAINING_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          error.message || "Training not found or does not exist",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TRAINING_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message || "You don't have permission to access this resource",
          ErrorCodeEnum.TRAINING_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch training details",
          error.message ||
            "An unexpected error occurred while fetching training details",
          ErrorCodeEnum.TRAINING_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Antrenman bilgilerini günceller.
 *
 * Bu controller, belirtilen antrenmanın bilgilerini günceller.
 * Kullanıcının antrenman düzenleme yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const updateTrainingController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = updateTrainingSchema.parse(req.body);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.trainingId);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "User not found",
          "No logged in user found",
          ErrorCodeEnum.AUTH_USER_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.EDIT_TRAINING]);

      // Takımın var olduğunu ve organizasyona ait olduğunu kontrol et
      const team = await TeamModel.findOne({
        _id: teamId,
        organization: organizationId,
      });

      if (!team) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          "Team not found or does not belong to the specified organization",
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Antrenmanın var olduğunu ve takıma ait olduğunu kontrol et
      const existingTraining = await TrainingModel.findOne({
        _id: trainingId,
        team: teamId,
      });

      if (!existingTraining) {
        const apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "Training not found or does not belong to the specified team",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      }

      // Antrenmanı güncelle
      const { training: updatedTraining } = await updateTrainingService(
        trainingId,
        teamId,
        organizationId,
        body
      );

      // Antrenman kaynağını oluştur
      const trainingData =
        updatedTraining && typeof updatedTraining.toObject === "function"
          ? updatedTraining.toObject()
          : (updatedTraining as any);

      const trainingResource = createResource(
        "training",
        trainingData._id.toString(),
        {
          title: trainingData.title,
          description: trainingData.description,
          startDate: trainingData.startDate,
          endDate: trainingData.endDate,
          location: trainingData.location,
          trainingType: trainingData.trainingType,
          intensity: trainingData.intensity,
          focus: trainingData.focus,
          objectives: trainingData.objectives,
          notes: trainingData.notes,
          equipment: trainingData.equipment,
          weatherConditions: trainingData.weatherConditions,
          maxAttendees: trainingData.maxAttendees,
          createdAt: trainingData.createdAt,
          updatedAt: trainingData.updatedAt,
        },
        {
          team: {
            data: { type: "team", id: teamId.toString() },
          },
          createdBy: {
            data: { type: "user", id: trainingData.createdBy.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingData._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        trainingResource,
        undefined,
        {
          message: "Antrenman başarıyla güncellendi",
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in updateTrainingController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.TRAINING_NOT_FOUND ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          error.message || "Training not found or does not exist",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TRAINING_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message || "You don't have permission to access this resource",
          ErrorCodeEnum.TRAINING_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to update training",
          error.message ||
            "An unexpected error occurred while updating training",
          ErrorCodeEnum.TRAINING_UPDATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Antrenmanı siler.
 *
 * Bu controller, belirtilen antrenmanı siler.
 * Kullanıcının antrenman silme yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const deleteTrainingController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "User not found",
          "No logged in user found",
          ErrorCodeEnum.AUTH_USER_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.DELETE_TRAINING]);

      await deleteTrainingService(trainingId, teamId, organizationId);

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        createResource("training", trainingId, {
          deleted: true,
        }),
        undefined,
        {
          message: "Antrenman başarıyla silindi",
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in deleteTrainingController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.TRAINING_NOT_FOUND ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          error.message || "Training not found or does not exist",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TRAINING_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message || "You don't have permission to access this resource",
          ErrorCodeEnum.TRAINING_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to delete training",
          error.message ||
            "An unexpected error occurred while deleting training",
          ErrorCodeEnum.TRAINING_DELETE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Yaklaşan antrenmanları getirir.
 *
 * Bu controller, belirtilen takımın gelecekteki antrenmanlarını listeler.
 * Kullanıcının antrenmanları görüntüleme yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getUpcomingTrainingsForTeamController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "User not found",
          "No logged in user found",
          ErrorCodeEnum.AUTH_USER_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      // Yaklaşan antrenmanları getir
      const { trainings } = await getUpcomingTrainingsForTeamService(
        teamId,
        organizationId
      );

      // Antrenman kaynaklarını oluştur
      const trainingResources = trainings.map((training: any) => {
        const trainingData =
          training && typeof training.toObject === "function"
            ? training.toObject()
            : ({ ...training } as any);

        return createResource(
          "training",
          trainingData._id.toString(),
          {
            title: trainingData.title,
            description: trainingData.description,
            startDate: trainingData.startDate,
            endDate: trainingData.endDate,
            location: trainingData.location,
            trainingType: trainingData.trainingType,
            intensity: trainingData.intensity,
            focus: trainingData.focus,
            objectives: trainingData.objectives,
            notes: trainingData.notes,
            equipment: trainingData.equipment,
            weatherConditions: trainingData.weatherConditions,
            maxAttendees: trainingData.maxAttendees,
            createdAt: trainingData.createdAt,
            updatedAt: trainingData.updatedAt,
          },
          {
            team: {
              data: { type: "team", id: teamId.toString() },
            },
            createdBy: {
              data: { type: "user", id: trainingData.createdBy.toString() },
            },
          },
          {
            self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingData._id}`,
          }
        );
      });

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        trainingResources,
        undefined,
        {
          message: "Yaklaşan antrenmanlar başarıyla getirildi",
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/upcoming`,
        }
      );
    } catch (error: any) {
      console.error("Error in getUpcomingTrainingsForTeamController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.TRAINING_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message || "You don't have permission to access this resource",
          ErrorCodeEnum.TRAINING_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch upcoming trainings",
          error.message ||
            "An unexpected error occurred while fetching upcoming trainings",
          ErrorCodeEnum.TRAINING_UPCOMING_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Antrenman katılımcılarını getirir.
 *
 * Bu controller, belirtilen antrenmanın katılımcılarını listeler.
 * Kullanıcının antrenman katılımcılarını görüntüleme yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getTeamMembersForTrainingController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const teamId = teamIdSchema.parse(req.params.teamId);
      const trainingId = trainingIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "User not found",
          "No logged in user found",
          ErrorCodeEnum.AUTH_USER_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      // Antrenman katılımcılarını getir
      const { membersWithAttendance } = await getTeamMembersForTrainingService(
        trainingId,
        teamId,
        organizationId
      );

      // Üye kaynaklarını oluştur
      const memberResources = membersWithAttendance.map((member: any) => {
        const memberData =
          member && typeof member.toObject === "function"
            ? member.toObject()
            : ({ ...member } as any);

        return createResource(
          "user",
          memberData._id.toString(),
          {
            name: memberData.name,
            email: memberData.email,
            profilePicture: memberData.profilePicture,
            role: memberData.role,
            createdAt: memberData.createdAt,
            updatedAt: memberData.updatedAt,
          },
          undefined,
          {
            self: `/api/v1/users/${memberData._id}`,
          }
        );
      });

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        memberResources,
        undefined,
        {
          message: "Antrenman katılımcıları başarıyla getirildi",
        },
        {
          self: `/api/v1/organization/${organizationId}/team/${teamId}/training/${trainingId}/members`,
        }
      );
    } catch (error: any) {
      console.error("Error in getTeamMembersForTrainingController:", error);

      let apiError;

      if (error.code === ErrorCodeEnum.TRAINING_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Training not found",
          "The requested training could not be found",
          ErrorCodeEnum.TRAINING_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TRAINING_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.TRAINING_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch training members",
          "An unexpected error occurred while fetching training members",
          ErrorCodeEnum.TRAINING_MEMBERS_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);
