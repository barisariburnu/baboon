import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import {
  changeRoleSchema,
  createOrganizationSchema,
  updateOrganizationSchema,
  organizationIdSchema,
  memberIdSchema,
} from "../validation/organization.validation";
import { HTTP_STATUS } from "../config/http.config";
import {
  changeMemberRoleService,
  createOrganizationService,
  deleteOrganizationByIdService,
  getAllOrganizationsUserIsMemberService,
  getOrganizationAnalyticsService,
  getOrganizationByIdService,
  getOrganizationMembersService,
  updateOrganizationByIdService,
} from "../services/organization.service";
import { getMemberRoleInOrganization } from "../services/member.service";
import { roleGuard } from "../utils/roleGuard";
import { Permissions } from "../enums/role.enum";
import {
  createResource,
  jsonApiSuccess,
  jsonApiError,
  createError,
} from "../utils/jsonApiResponse";
import mongoose from "mongoose";
import { OrganizationDocument } from "../models/organization.model";
import { ErrorCodeEnum } from "../enums/error-code.enum";

/**
 * Yeni bir organizasyon oluşturur.
 *
 * Bu controller, kullanıcının sağladığı bilgilerle yeni bir organizasyon oluşturur.
 * Kullanıcı, oluşturulan organizasyonun sahibi olarak atanır.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const createOrganizationController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = createOrganizationSchema.parse(req.body);
      const userId = req.user?._id;
      const { organization } = await createOrganizationService(userId, body);

      // Organizasyon verilerini dönüştür
      const organizationData = organization
        ? typeof (organization as any).toObject === "function"
          ? (organization as any).toObject()
          : { ...(organization as any) }
        : {};

      // Create resource
      const resource = createResource(
        "organization",
        organizationData._id.toString(),
        {
          name: organizationData.name,
          description: organizationData.description,
          logo: organizationData.logo,
          inviteCode: organizationData.inviteCode,
          address: organizationData.address,
          contactInfo: organizationData.contactInfo,
          createdAt: organizationData.createdAt,
          updatedAt: organizationData.updatedAt,
        },
        {
          owner: {
            data: { type: "user", id: organizationData.owner.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationData._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.CREATED,
        resource,
        [], // No included resources
        {
          message: "Organizasyon başarıyla oluşturuldu",
        },
        {
          self: `/api/v1/organization`,
        }
      );
    } catch (error: any) {
      console.error("Error in createOrganizationController:", error);

      let apiError;

      if (error.code === ErrorCodeEnum.ORGANIZATION_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Organization not found",
          "The requested organization could not be found",
          ErrorCodeEnum.ORGANIZATION_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to create organization",
          "An unexpected error occurred while creating organization",
          ErrorCodeEnum.ORGANIZATION_CREATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Kullanıcının üye olduğu tüm organizasyonları getirir.
 *
 * Bu controller, oturum açmış kullanıcının üye olduğu tüm organizasyonları listeler.
 * Her organizasyon için temel bilgiler ve ilişkili bağlantılar sağlanır.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getAllOrganizationsUserIsMemberController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const userId = req.user?._id;
      const { organizations } = await getAllOrganizationsUserIsMemberService(
        userId
      );

      // Create resources for each organization
      const orgResources = organizations.map((org: any) => {
        const orgData = org
          ? typeof (org as any).toObject === "function"
            ? (org as any).toObject()
            : { ...(org as any) }
          : {};

        const orgId = orgData._id.toString();

        return createResource(
          "organization",
          orgId,
          {
            name: orgData.name,
            description: orgData.description,
            logo: orgData.logo,
            inviteCode: orgData.inviteCode,
            address: orgData.address,
            contactInfo: orgData.contactInfo,
            createdAt: orgData.createdAt,
            updatedAt: orgData.updatedAt,
          },
          {
            owner: {
              data: { type: "user", id: orgData.owner.toString() },
            },
          },
          {
            self: `/api/v1/organization/${orgId}`,
            teams: `/api/v1/organization/${orgId}/team`,
            members: `/api/v1/organization/${orgId}/members`,
          }
        );
      });

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        orgResources,
        [], // No included resources
        {
          count: organizations.length,
          message: "Organizasyonlar başarıyla getirildi",
        },
        {
          self: `/api/v1/organization`,
        }
      );
    } catch (error: any) {
      console.error(
        "Error in getAllOrganizationsUserIsMemberController:",
        error
      );

      let apiError;

      if (error.code === ErrorCodeEnum.ORGANIZATION_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Organization not found",
          "The requested organization could not be found",
          ErrorCodeEnum.ORGANIZATION_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch organizations",
          "An unexpected error occurred while fetching organizations",
          ErrorCodeEnum.ORGANIZATIONS_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Belirli bir organizasyonun detaylarını getirir.
 *
 * Bu controller, belirtilen ID'ye sahip organizasyonun detaylarını getirir.
 * Kullanıcının bu organizasyona erişim yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getOrganizationByIdController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      // Kullanıcının organizasyona erişim yetkisini kontrol et
      await getMemberRoleInOrganization(userId, organizationId);

      const { organization } = await getOrganizationByIdService(organizationId);

      // Organizasyon verilerini dönüştür
      const organizationData = organization
        ? typeof (organization as any).toObject === "function"
          ? (organization as any).toObject()
          : { ...(organization as any) }
        : {};

      const resource = createResource(
        "organization",
        organizationData._id.toString(),
        {
          name: organizationData.name,
          description: organizationData.description,
          logo: organizationData.logo,
          inviteCode: organizationData.inviteCode,
          address: organizationData.address,
          contactInfo: organizationData.contactInfo,
          createdAt: organizationData.createdAt,
          updatedAt: organizationData.updatedAt,
        },
        {
          owner: {
            data: { type: "user", id: organizationData.owner.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationData._id}`,
          teams: `/api/v1/organization/${organizationData._id}/team`,
          members: `/api/v1/organization/${organizationData._id}/members`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        resource,
        [], // No included resources
        {
          message: "Organizasyon başarıyla getirildi",
        },
        {
          self: `/api/v1/organization/${organizationId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in getOrganizationByIdController:", error);

      let apiError;

      if (error.code === ErrorCodeEnum.ORGANIZATION_NOT_FOUND) {
        apiError = createError(
          HTTP_STATUS.NOT_FOUND.toString(),
          "Organization not found",
          "The requested organization could not be found",
          ErrorCodeEnum.ORGANIZATION_NOT_FOUND
        );

        return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [apiError]);
      } else if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch organization",
          "An unexpected error occurred while fetching organization details",
          ErrorCodeEnum.ORGANIZATION_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Organizasyon üyelerini getirir.
 *
 * Bu controller, belirtilen organizasyonun tüm üyelerini ve rollerini listeler.
 * Kullanıcının bu bilgilere erişim yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getOrganizationMembersController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      // Kullanıcının rolünü kontrol et
      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const { members, roles } = await getOrganizationMembersService(
        organizationId
      );

      // Üye kaynaklarını oluştur
      const memberResources = members.map((member: any) => {
        const memberData = member
          ? typeof (member as any).toObject === "function"
            ? (member as any).toObject()
            : { ...(member as any) }
          : {};

        return createResource(
          "member",
          memberData._id.toString(),
          {
            joinedAt: memberData.joinedAt,
            role: memberData.role?.name || "Unknown",
          },
          {
            user: {
              data: { type: "user", id: memberData.userId.toString() },
            },
            organization: {
              data: { type: "organization", id: organizationId.toString() },
            },
          },
          {
            self: `/api/v1/organization/${organizationId}/members/${memberData._id}`,
          }
        );
      });

      // Rol kaynaklarını oluştur
      const roleResources = roles.map((role: any) => {
        const roleData = role
          ? typeof (role as any).toObject === "function"
            ? (role as any).toObject()
            : { ...(role as any) }
          : {};

        return createResource(
          "role",
          roleData._id.toString(),
          {
            name: roleData.name,
            permissions: roleData.permissions,
          },
          {},
          {
            self: `/api/v1/roles/${roleData._id}`,
          }
        );
      });

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        memberResources,
        roleResources, // Rolleri ilişkili kaynaklar olarak ekle
        {
          count: members.length,
          message: "Organizasyon üyeleri başarıyla getirildi",
        },
        {
          self: `/api/v1/organization/${organizationId}/members`,
        }
      );
    } catch (error: any) {
      console.error("Error in getOrganizationMembersController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch organization members",
          "An unexpected error occurred while fetching organization members",
          ErrorCodeEnum.ORGANIZATION_MEMBERS_FETCH_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Organizasyon analitiklerini getirir.
 *
 * Bu controller, belirtilen organizasyonun analitik verilerini getirir.
 * Kullanıcının bu bilgilere erişim yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const getOrganizationAnalyticsController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      // Kullanıcının rolünü kontrol et
      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.VIEW_ONLY]);

      const { analytics } = await getOrganizationAnalyticsService(
        organizationId
      );

      // Analitik kaynağını oluştur
      const resource = createResource(
        "analytics",
        organizationId.toString(), // Analitik ID'si olarak organizasyon ID'sini kullan
        {
          ...analytics, // Tüm analitik verilerini ekle
          generatedAt: new Date(),
        },
        {
          organization: {
            data: { type: "organization", id: organizationId.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/analytics`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        resource,
        [], // No included resources
        {
          message: "Organizasyon analitikleri başarıyla getirildi",
        },
        {
          self: `/api/v1/organization/${organizationId}/analytics`,
        }
      );
    } catch (error: any) {
      console.error("Error in getOrganizationAnalyticsController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to fetch organization analytics",
          "An unexpected error occurred while fetching organization analytics",
          ErrorCodeEnum.ORGANIZATION_ANALYTICS_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Organizasyon üyesinin rolünü değiştirir.
 *
 * Bu controller, belirtilen organizasyon üyesinin rolünü günceller.
 * Kullanıcının bu işlemi yapma yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const changeOrganizationMemberRoleController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(req.params.id);
      const memberId = memberIdSchema.parse(req.params.memberId);
      const { roleId } = changeRoleSchema.parse(req.body);

      const userId = req.user?._id;

      // Kullanıcının rolünü kontrol et
      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.CHANGE_MEMBER_ROLE]);

      const { member } = await changeMemberRoleService(
        organizationId,
        memberId,
        roleId
      );

      // Üye kaynağını oluştur
      const memberData = member
        ? typeof (member as any).toObject === "function"
          ? (member as any).toObject()
          : { ...(member as any) }
        : {};

      const resource = createResource(
        "member",
        memberData._id.toString(),
        {
          joinedAt: memberData.joinedAt,
          role: memberData.role?.name || "Unknown",
          updatedAt: new Date(),
        },
        {
          user: {
            data: { type: "user", id: memberData.userId.toString() },
          },
          organization: {
            data: { type: "organization", id: organizationId.toString() },
          },
          newRole: {
            data: { type: "role", id: roleId.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}/members/${memberData._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        resource,
        [], // No included resources
        {
          message: "Üye rolü başarıyla değiştirildi",
        },
        {
          self: `/api/v1/organization/${organizationId}/members/${memberId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in changeOrganizationMemberRoleController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to change member role",
          "An unexpected error occurred while changing member role",
          ErrorCodeEnum.ORGANIZATION_MEMBER_ROLE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Organizasyon bilgilerini günceller.
 *
 * Bu controller, belirtilen organizasyonun adı ve açıklaması gibi bilgilerini günceller.
 * Kullanıcının bu işlemi yapma yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const updateOrganizationByIdController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(req.params.id);
      const { name, description } = updateOrganizationSchema.parse(req.body);

      const userId = req.user?._id;

      // Kullanıcının rolünü kontrol et
      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.EDIT_ORGANIZATION]);

      const { organization } = await updateOrganizationByIdService(
        organizationId,
        name,
        description
      );

      // Organizasyon verilerini dönüştür
      const organizationData = organization
        ? typeof (organization as any).toObject === "function"
          ? (organization as any).toObject()
          : { ...(organization as any) }
        : {};

      const resource = createResource(
        "organization",
        organizationData._id.toString(),
        {
          name: organizationData.name,
          description: organizationData.description,
          logo: organizationData.logo,
          inviteCode: organizationData.inviteCode,
          address: organizationData.address,
          contactInfo: organizationData.contactInfo,
          createdAt: organizationData.createdAt,
          updatedAt: organizationData.updatedAt,
        },
        {
          owner: {
            data: { type: "user", id: organizationData.owner.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationData._id}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        resource,
        [], // No included resources
        {
          message: "Organizasyon başarıyla güncellendi",
        },
        {
          self: `/api/v1/organization/${organizationId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in updateOrganizationByIdController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to update organization",
          "An unexpected error occurred while updating organization",
          ErrorCodeEnum.ORGANIZATION_UPDATE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);

/**
 * Organizasyonu siler.
 *
 * Bu controller, belirtilen organizasyonu siler.
 * Kullanıcının bu işlemi yapma yetkisi kontrol edilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const deleteOrganizationByIdController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const organizationId = organizationIdSchema.parse(req.params.id);
      const userId = req.user?._id;

      // Kullanıcının rolünü kontrol et
      const { role } = await getMemberRoleInOrganization(
        userId,
        organizationId
      );
      roleGuard(role, [Permissions.DELETE_ORGANIZATION]);

      const { currentOrganization } = await deleteOrganizationByIdService(
        organizationId,
        userId
      );

      // Meta bilgisi olarak kullanıcının yeni mevcut organizasyonunu ekle
      const meta = {
        message: "Organizasyon başarıyla silindi",
        currentOrganization: currentOrganization
          ? currentOrganization.toString()
          : null,
      };

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        createResource("organization", organizationId.toString(), {
          deleted: true,
        }),
        [], // No included resources
        meta,
        {
          self: `/api/v1/organization/${organizationId}`,
        }
      );
    } catch (error: any) {
      console.error("Error in deleteOrganizationByIdController:", error);

      let apiError;

      if (
        error.code === ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED ||
        error.code === ErrorCodeEnum.AUTH_UNAUTHORIZED
      ) {
        apiError = createError(
          HTTP_STATUS.FORBIDDEN.toString(),
          "Access denied",
          "You don't have permission to access this resource",
          ErrorCodeEnum.ORGANIZATION_ACCESS_DENIED
        );

        return jsonApiError(res, HTTP_STATUS.FORBIDDEN, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Failed to delete organization",
          "An unexpected error occurred while deleting organization",
          ErrorCodeEnum.ORGANIZATION_DELETE_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);
