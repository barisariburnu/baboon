import { Request, Response, NextFunction } from "express";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { config } from "../config/app.config";
import { registerSchema } from "../validation/auth.validation";
import { HTTP_STATUS } from "../config/http.config";
import { registerUserService } from "../services/auth.service";
import passport from "passport";
import {
  createResource,
  jsonApiSuccess,
  jsonApiError,
  createError,
} from "../utils/jsonApiResponse";
import { ErrorCodeEnum } from "../enums/error-code.enum";
import { Types } from "mongoose";

/**
 * Google giriş callback işlemini yönetir.
 *
 * Bu controller, Google OAuth işlemi tamamlandıktan sonra kullanıcıyı uygun sayfaya yönlendirir.
 * Kullanıcının mevcut organizasyonu varsa, organizasyon dashboard'una yönlendirilir.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns Yönlendirme veya JSON:API formatında hata yanıtı
 */
export const googleLoginCallback = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const jwt = req.jwt;
      const currentOrganization = req.user?.currentOrganization;

      if (!jwt || !currentOrganization) {
        // Redirect to frontend with failure status
        return res.redirect(
          `${config.FRONTEND_GOOGLE_CALLBACK_URL}?status=failure`
        );
      }

      return res.redirect(
        `${config.FRONTEND_GOOGLE_CALLBACK_URL}?status=success&access_token=${jwt}&current_workspace=${currentOrganization}`
      );
    } catch (error: any) {
      console.error("Error in googleLoginCallback:", error);

      // In case of error during redirect, create error response
      const apiError = createError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
        "Google login callback failed",
        "An unexpected error occurred during Google login process",
        ErrorCodeEnum.AUTH_GOOGLE_CALLBACK_FAILED
      );

      return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
    }
  }
);

/**
 * Kullanıcı kaydı işlemini yönetir.
 *
 * Bu controller, yeni bir kullanıcı kaydı oluşturur ve varsayılan bir organizasyon oluşturur.
 * Kayıt işlemi başarılı olursa, kullanıcı ve organizasyon bilgilerini JSON:API formatında döndürür.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const registerUserController = asyncHandler(
  async (req: Request, res: Response) => {
    try {
      const body = registerSchema.parse({ ...req.body });
      const result = await registerUserService(body);

      // Ensure userId and organizationId are properly typed
      const userId = result.userId as Types.ObjectId;
      const organizationId = result.organizationId as Types.ObjectId;

      // Create resource for the registered user
      const userResource = createResource(
        "user",
        userId.toString(),
        {
          registered: true,
        },
        {
          organization: {
            data: { type: "organization", id: organizationId.toString() },
          },
        },
        {
          self: `/api/v1/users/${userId}`,
        }
      );

      // Create resource for the created organization
      const organizationResource = createResource(
        "organization",
        organizationId.toString(),
        {
          createdAt: new Date(),
        },
        {
          owner: {
            data: { type: "user", id: userId.toString() },
          },
        },
        {
          self: `/api/v1/organization/${organizationId}`,
        }
      );

      return jsonApiSuccess(
        res,
        HTTP_STATUS.CREATED,
        userResource,
        [organizationResource], // Include organization as related resource
        {
          message: "Kullanıcı başarıyla kaydedildi",
        },
        {
          self: `/api/v1/auth/register`,
        }
      );
    } catch (error: any) {
      console.error("Error in registerUserController:", error);

      const apiError = createError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
        "Registration failed",
        "An unexpected error occurred during user registration",
        ErrorCodeEnum.AUTH_REGISTER_FAILED
      );

      return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
    }
  }
);

/**
 * Kullanıcı girişi işlemini yönetir.
 *
 * Bu controller, kullanıcı kimlik doğrulama işlemini gerçekleştirir.
 * Giriş başarılı olursa, kullanıcı bilgilerini JSON:API formatında döndürür.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @param next Express sonraki middleware fonksiyonu
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const loginUserController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    passport.authenticate(
      "local",
      (
        err: Error | null,
        user: Express.User | false,
        info: { message: string | undefined }
      ) => {
        if (err) {
          const apiError = createError(
            HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
            "Authentication error",
            "An unexpected error occurred during authentication",
            ErrorCodeEnum.AUTH_LOGIN_FAILED
          );

          return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [
            apiError,
          ]);
        }

        if (!user) {
          const apiError = createError(
            HTTP_STATUS.UNAUTHORIZED.toString(),
            "Authentication failed",
            "Invalid email or password",
            ErrorCodeEnum.AUTH_UNAUTHORIZED
          );

          return jsonApiError(res, HTTP_STATUS.UNAUTHORIZED, [apiError]);
        }

        req.login(user, (err) => {
          if (err) {
            const apiError = createError(
              HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
              "Login session error",
              "An unexpected error occurred while creating login session",
              ErrorCodeEnum.AUTH_LOGIN_FAILED
            );

            return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [
              apiError,
            ]);
          }

          // Create user resource
          const userResource = createResource(
            "user",
            user._id.toString(),
            {
              name: user.name,
              email: user.email,
              profilePicture: user.profilePicture,
              // Exclude sensitive information
            },
            {
              // Include relationships if available
              ...(user.currentOrganization && {
                currentOrganization: {
                  data: {
                    type: "organization",
                    id: user.currentOrganization.toString(),
                  },
                },
              }),
            },
            {
              self: `/api/v1/users/${user._id}`,
            }
          );

          return jsonApiSuccess(
            res,
            HTTP_STATUS.OK,
            userResource,
            [], // No included resources
            {
              message: "Kullanıcı başarıyla giriş yaptı",
            },
            {
              self: `/api/v1/auth/login`,
            }
          );
        });
      }
    )(req, res, next);
  }
);

/**
 * Kullanıcı çıkış işlemini yönetir.
 *
 * Bu controller, kullanıcı çıkış işlemini gerçekleştirir.
 * Çıkış başarılı olursa, çıkış bilgilerini JSON:API formatında döndürür.
 *
 * @param req Express istek nesnesi
 * @param res Express yanıt nesnesi
 * @param next Express sonraki middleware fonksiyonu
 * @returns JSON:API formatında başarı veya hata yanıtı
 */
export const logoutUserController = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      req.logout((err) => {
        if (err) {
          console.error("Failed to logout user", err);

          const apiError = createError(
            HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
            "Logout failed",
            "An unexpected error occurred during logout process",
            ErrorCodeEnum.AUTH_LOGOUT_FAILED
          );

          return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [
            apiError,
          ]);
        }
      });

      req.session = null;

      return jsonApiSuccess(
        res,
        HTTP_STATUS.OK,
        createResource("session", "logout", { status: "success" }),
        [], // No included resources
        {
          message: "Kullanıcı başarıyla çıkış yaptı",
        },
        {
          self: `/api/v1/auth/logout`,
        }
      );
    } catch (error: any) {
      console.error("Error in logoutUserController:", error);

      const apiError = createError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
        "Logout failed",
        "An unexpected error occurred during logout process",
        ErrorCodeEnum.AUTH_LOGOUT_FAILED
      );

      return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
    }
  }
);
