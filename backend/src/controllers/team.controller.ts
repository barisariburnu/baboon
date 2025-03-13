import { Request, Response } from "express";
import {
  createTeamService,
  deleteTeamService,
  getTeamAnalyticsService,
  getTeamByIdAndOrganizationIdService,
  getTeamsInOrganizationService,
  updateTeamService,
} from "../services/team.service";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import {
  createTeamSchema,
  teamIdSchema,
  updateTeamSchema,
} from "../validation/team.validation";
import { organizationIdSchema } from "../validation/organization.validation";
import { getMemberRoleInOrganization } from "../services/member.service";
import { roleGuard } from "../utils/roleGuard";
import { Permissions } from "../enums/role.enum";
import { HTTP_STATUS } from "../config/http.config";
import {
  createError,
  createResource,
  jsonApiError,
  jsonApiSuccess,
} from "../utils/jsonApiResponse";
import mongoose from "mongoose";
import { ErrorCodeEnum } from "../enums/error-code.enum";

/**
 * Yeni bir takım oluşturur.
 *
 * Bu controller, kullanıcının sağladığı bilgilerle belirli bir organizasyon altında yeni bir takım oluşturur.
 * Kullanıcının takım oluşturma izni kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const createTeamController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = createTeamSchema.parse(req.body);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.CREATE_TEAM]);

      const { team } = await createTeamService(userId, organizationId, body);

      // Mongoose belgesini düz nesneye dönüştür
      const teamObj =
        team && typeof team.toObject === "function"
          ? team.toObject()
          : (team as any);

      // Takım kaynağını oluştur
      const resource = createResource(
        "team",
        teamObj._id.toString(),
        {
          name: teamObj.name,
          description: teamObj.description,
          emoji: teamObj.emoji,
          createdAt: teamObj.createdAt,
          updatedAt: teamObj.updatedAt,
        },
        {
          organization: {
            data: { type: "organization", id: organizationId.toString() },
          },
          createdBy: {
            data: { type: "user", id: userId.toString() },
          },
        },
        {
          self: `/api/v1/organizations/${organizationId}/teams/${teamObj._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.CREATED,
        resource,
        [], // İlişkili kaynaklar yok
        {
          message: "Takım başarıyla oluşturuldu",
        },
        {
          self: `/api/v1/organizations/${organizationId}/teams`,
        }
      );
    } catch (error: any) {
      console.error("Error in createTeamController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.TEAM_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message,
          ErrorCodeEnum.TEAM_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Team creation error",
          error.message || "An unexpected error occurred while creating team",
          ErrorCodeEnum.TEAM_CREATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Bir organizasyondaki tüm takımları getirir.
 *
 * Bu controller, belirtilen organizasyona ait tüm takımları sayfalama parametreleriyle listeler.
 * Kullanıcının bu bilgilere erişim yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getAllTeamsInOrganizationController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const pageSize = req.query.pageSize
        ? parseInt(req.query.pageSize as string)
        : 10;
      const pageNumber = req.query.pageNumber
        ? parseInt(req.query.pageNumber as string)
        : 1;

      const { teams, totalCount, totalPages, skip } =
        await getTeamsInOrganizationService(
          organizationId,
          pageSize,
          pageNumber
        );

      // Create resources for each team
      const teamResources = teams.map((team) => {
        // Mongoose dökümanını düz objeye çeviriyoruz ve tipini belirtiyoruz
        const teamObj = team.toObject() as {
          _id: mongoose.Types.ObjectId;
          name: string;
          description: string | null;
          emoji: string;
          organization: mongoose.Types.ObjectId;
          createdBy: mongoose.Types.ObjectId;
          createdAt: Date;
          updatedAt: Date;
        };

        const teamId = teamObj._id.toString();

        return createResource(
          "team",
          teamId,
          {
            name: teamObj.name,
            description: teamObj.description,
            emoji: teamObj.emoji,
            createdAt: teamObj.createdAt,
            updatedAt: teamObj.updatedAt,
          },
          {
            organization: {
              data: { type: "organization", id: organizationId.toString() },
            },
            createdBy: {
              data: { type: "user", id: teamObj.createdBy._id.toString() },
            },
          },
          {
            self: `/api/v1/organizations/${organizationId}/teams/${teamId}`,
            analytics: `/api/v1/organizations/${organizationId}/teams/${teamId}/analytics`,
          }
        );
      });

      // Create pagination links
      const baseUrl = `/api/v1/organizations/${organizationId}/teams`;
      const links: Record<string, string> = {
        self: `${baseUrl}?pageSize=${pageSize}&pageNumber=${pageNumber}`,
        first: `${baseUrl}?pageSize=${pageSize}&pageNumber=1`,
        last: `${baseUrl}?pageSize=${pageSize}&pageNumber=${totalPages}`,
      };

      // Add next and prev links if applicable
      if (pageNumber < totalPages) {
        links.next = `${baseUrl}?pageSize=${pageSize}&pageNumber=${
          pageNumber + 1
        }`;
      }

      if (pageNumber > 1) {
        links.prev = `${baseUrl}?pageSize=${pageSize}&pageNumber=${
          pageNumber - 1
        }`;
      }

      // Create metadata
      const meta = {
        totalCount,
        pageSize,
        pageNumber,
        totalPages,
        skip,
        limit: pageSize,
        message: "Takımlar başarıyla getirildi",
      };

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        teamResources,
        [], // No included resources for this example
        meta,
        links
      );
    } catch (error: any) {
      console.error("Error in getTeamsInOrganizationController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.TEAM_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message,
          ErrorCodeEnum.TEAM_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Teams fetch error",
          error.message || "An unexpected error occurred while fetching teams",
          ErrorCodeEnum.TEAMS_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Belirli bir takımın detaylarını getirir.
 *
 * Bu controller, belirtilen organizasyon ve takım ID'sine göre takım detaylarını getirir.
 * Kullanıcının bu bilgilere erişim yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getTeamByIdAndOrganizationIdController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const teamId = teamIdSchema.parse(req.params.id);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const { team } = await getTeamByIdAndOrganizationIdService(
        teamId,
        organizationId
      );

      // Mongoose belgesini düz nesneye dönüştür
      const teamObj =
        team && typeof team.toObject === "function"
          ? team.toObject()
          : (team as any);

      // Takım kaynağını oluştur
      const resource = createResource(
        "team",
        teamObj._id.toString(),
        {
          name: teamObj.name,
          description: teamObj.description,
          emoji: teamObj.emoji,
          createdAt: teamObj.createdAt,
          updatedAt: teamObj.updatedAt,
        },
        {
          organization: {
            data: { type: "organization", id: organizationId.toString() },
          },
          createdBy: {
            data: { type: "user", id: teamObj.createdBy.toString() },
          },
        },
        {
          self: `/api/v1/organizations/${organizationId}/teams/${teamObj._id}`,
          analytics: `/api/v1/organizations/${organizationId}/teams/${teamObj._id}/analytics`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        resource,
        [], // İlişkili kaynaklar yok
        {
          message: "Takım başarıyla getirildi",
        },
        {
          self: `/api/v1/organizations/${organizationId}/teams/${teamId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in getTeamByIdAndOrganizationIdController:", error);

      let apiError;

      if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          error.message,
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TEAM_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message,
          ErrorCodeEnum.TEAM_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Team fetch error",
          error.message || "An unexpected error occurred while fetching team",
          ErrorCodeEnum.TEAM_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Takım analitiklerini getirir.
 *
 * Bu controller, belirtilen takımın analitik verilerini getirir.
 * Kullanıcının bu bilgilere erişim yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getTeamAnalyticsController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const teamId = teamIdSchema.parse(req.params.id);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );
      const userId = req.user?._id;

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const { analytics } = await getTeamAnalyticsService(
        teamId,
        organizationId
      );

      // Create main resource
      const resource = createResource(
        "team-analytics",
        teamId,
        {
          teamMembersCount: analytics.teamMembersCount,
          trainingsCount: analytics.trainingsCount,
          attendanceRate: analytics.attendanceRate,
          totalAttendances: analytics.totalAttendances,
          presentCount: analytics.presentCount,
          performanceMetrics: analytics.performanceMetrics,
        },
        undefined, // No relationships for this example
        {
          self: `/api/v1/organizations/${organizationId}/teams/${teamId}/analytics`,
        },
        {
          generatedAt: new Date().toISOString(),
        }
      );

      // Create included resources for top performers
      const includedResources =
        analytics.topPerformers?.map((performer) =>
          createResource(
            "player-performance",
            performer._id.toString(),
            {
              playerName: performer.playerName,
              profilePicture: performer.profilePicture,
              avgPerformance: performer.avgPerformance,
              avgTechnicalPerformance: performer.avgTechnicalPerformance,
              avgTacticalPerformance: performer.avgTacticalPerformance,
              avgPhysicalPerformance: performer.avgPhysicalPerformance,
              avgMentalPerformance: performer.avgMentalPerformance,
              avgFitnessLevel: performer.avgFitnessLevel,
              attendanceCount: performer.attendanceCount,
            },
            {
              team: {
                data: { type: "team", id: teamId },
              },
            }
          )
        ) || [];

      // Add training types distribution
      const trainingTypeResources =
        analytics.trainingTypesDistribution?.map((type, index) =>
          createResource(
            "training-type-distribution",
            `${teamId}-type-${index}`,
            {
              type: type._id,
              count: type.count,
            },
            {
              team: {
                data: { type: "team", id: teamId },
              },
            }
          )
        ) || [];

      // Add injury statistics
      const injuryResources =
        analytics.injuryStatistics?.map((injury, index) =>
          createResource(
            "injury-statistic",
            `${teamId}-injury-${index}`,
            {
              status: injury._id,
              count: injury.count,
            },
            {
              team: {
                data: { type: "team", id: teamId },
              },
            }
          )
        ) || [];

      // Add attendance trend
      const trendResources =
        analytics.attendanceTrend?.map((trend, index) =>
          createResource(
            "attendance-trend",
            `${teamId}-trend-${index}`,
            {
              month: trend.month,
              year: trend.year,
              attendanceRate: trend.attendanceRate,
            },
            {
              team: {
                data: { type: "team", id: teamId },
              },
            }
          )
        ) || [];

      // Combine all included resources
      const allIncludedResources = [
        ...includedResources,
        ...trainingTypeResources,
        ...injuryResources,
        ...trendResources,
      ];

      // Create pagination links
      const links = {
        self: `/api/v1/organizations/${organizationId}/teams/${teamId}/analytics`,
      };

      // Create metadata
      const meta = {
        generatedAt: new Date().toISOString(),
        dataSource: "Futbol Akademisi Yönetim Sistemi",
        message: "Takım analitikleri başarıyla getirildi",
      };

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        resource,
        allIncludedResources,
        meta,
        links
      );
    } catch (error: any) {
      console.error("Error in getTeamAnalyticsController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.TEAM_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message,
          ErrorCodeEnum.TEAM_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          error.message,
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Team analytics fetch error",
          error.message ||
            "An unexpected error occurred while fetching team analytics",
          ErrorCodeEnum.TEAM_ANALYTICS_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Takım bilgilerini günceller.
 *
 * Bu controller, belirtilen takımın adı, açıklaması ve emoji gibi bilgilerini günceller.
 * Kullanıcının bu işlemi yapma yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const updateTeamController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?._id;

      const teamId = teamIdSchema.parse(req.params.id);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );

      const body = updateTeamSchema.parse(req.body);

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.EDIT_TEAM]);

      const { team } = await updateTeamService(organizationId, teamId, body);

      // Mongoose belgesini düz nesneye dönüştür
      const teamObj =
        team && typeof team.toObject === "function"
          ? team.toObject()
          : (team as any);

      // Takım kaynağını oluştur
      const resource = createResource(
        "team",
        teamObj._id.toString(),
        {
          name: teamObj.name,
          description: teamObj.description,
          emoji: teamObj.emoji,
          createdAt: teamObj.createdAt,
          updatedAt: teamObj.updatedAt,
        },
        {
          organization: {
            data: { type: "organization", id: organizationId.toString() },
          },
          updatedBy: {
            data: { type: "user", id: userId.toString() },
          },
        },
        {
          self: `/api/v1/organizations/${organizationId}/teams/${teamObj._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        resource,
        [], // İlişkili kaynaklar yok
        {
          message: "Takım başarıyla güncellendi",
        },
        {
          self: `/api/v1/organizations/${organizationId}/teams/${teamId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in updateTeamController:", error);

      let apiError;

      if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          error.message,
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TEAM_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message,
          ErrorCodeEnum.TEAM_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Team update error",
          error.message || "An unexpected error occurred while updating team",
          ErrorCodeEnum.TEAM_UPDATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Takımı siler.
 *
 * Bu controller, belirtilen takımı siler.
 * Kullanıcının bu işlemi yapma yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const deleteTeamController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?._id;

      const teamId = teamIdSchema.parse(req.params.id);
      const organizationId = organizationIdSchema.parse(
        req.params.organizationId
      );

      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.DELETE_TEAM]);

      await deleteTeamService(organizationId, teamId);

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        createResource("team", teamId.toString(), { deleted: true }),
        [], // İlişkili kaynaklar yok
        {
          message: "Takım başarıyla silindi",
        },
        {
          self: `/api/v1/organizations/${organizationId}/teams/${teamId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in deleteTeamController:", error);

      let apiError;

      if (error.code === ErrorCodeEnum.TEAM_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Team not found",
          error.message,
          ErrorCodeEnum.TEAM_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.TEAM_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          error.message,
          ErrorCodeEnum.TEAM_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Team delete error",
          error.message || "An unexpected error occurred while deleting team",
          ErrorCodeEnum.TEAM_DELETE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);
