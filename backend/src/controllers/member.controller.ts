import { Request, Response } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { z } from "zod";
import { HTTP_STATUS } from "../config/http.config";
import { joinOrganizationByInvite } from "../services/member.service";
import { ErrorCodeEnum } from "../enums/error-code.enum";
import {
  createResource,
  jsonApiSuccess,
  jsonApiError,
  createError,
} from "../utils/jsonApiResponse";
import { Types } from "mongoose";

/**
 * Davet kodu ile organizasyona katılma işlemini gerçekleştirir.
 *
 * Bu controller, kullanıcının bir davet kodu kullanarak bir organizasyona katılmasını sağlar.
 * Kullanıcı kimliği doğrulanır ve geçerli bir davet kodu ile organizasyona üye olarak eklenir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const joinOrganizationController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const inviteCode = z.string().parse(req.params.inviteCode);
      const userId = req.user?._id;

      if (!userId) {
        const apiError = createError(
          HTTP_STATUS.UNAUTHORIZED.toString(),
          "Kullanıcı bulunamadı",
          "Bu işlemi gerçekleştirmek için giriş yapmalısınız",
          ErrorCodeEnum.ACCESS_UNAUTHORIZED
        );

        return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
      }

      const result = await joinOrganizationByInvite(userId, inviteCode);

      // Tip güvenliği için organizationId ve role değerlerini doğru şekilde ayarlıyoruz
      const organizationId = result.organizationId as Types.ObjectId;
      const role = result.role;

      // Üyelik kaynağı oluştur
      const memberResource = createResource(
        "member",
        `${userId}-${organizationId}`, // Üyelik benzersiz ID'si
        {
          joinedAt: new Date(),
          role: role,
        },
        {
          user: {
            data: { type: "user", id: userId.toString() },
          },
          organization: {
            data: { type: "organization", id: organizationId.toString() },
          },
        },
        {
          self: `/api/v1/organizations/${organizationId}/members/${userId}`,
        }
      );

      // Organizasyon kaynağı oluştur
      const organizationResource = createResource(
        "organization",
        organizationId.toString(),
        {
          // Organizasyon özellikleri burada belirtilebilir
        },
        {
          members: {
            data: [{ type: "member", id: `${userId}-${organizationId}` }],
          },
        },
        {
          self: `/api/v1/organizations/${organizationId}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        memberResource,
        [organizationResource], // İlişkili kaynakları dahil et
        {
          message: "Organizasyona başarıyla katıldınız",
        },
        {
          self: `/api/v1/organizations/join/${inviteCode}`,
        }
      );
    } catch (error: any) {
      console.error("Organizasyona katılma hatası:", error);

      let apiError;

      if (error.message?.includes("invite")) {
        apiError = createError(
          HTTP_STATUS.BAD_REQUEST.toString(),
          "Geçersiz davet kodu",
          error.message,
          ErrorCodeEnum.MEMBER_INVITE_INVALID
        );

        return jsonApiError(res, HTTP_STATUS.BAD_REQUEST, [apiError]);
      } else if (error.message?.includes("already")) {
        apiError = createError(
          HTTP_STATUS.CONFLICT.toString(),
          "Zaten üyesiniz",
          error.message,
          ErrorCodeEnum.MEMBER_ALREADY_EXISTS
        );

        return jsonApiError(res, HTTP_STATUS.CONFLICT, [apiError]);
      } else {
        apiError = createError(
          HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
          "Organizasyona katılma hatası",
          error.message || "Bilinmeyen bir hata oluştu",
          ErrorCodeEnum.MEMBER_JOIN_ERROR
        );

        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
      }
    }
  }
);
