import { Request, Response } from "express";
import { HTTP_STATUS } from "../config/http.config";
import { asyncHandler } from "../middlewares/asyncHandler.middleware";
import { getCurrentUserService } from "../services/user.service";
import { createResource, jsonApiSuccess, jsonApiError, createError } from "../utils/jsonApiResponse";
import mongoose from "mongoose";
import { UserDocument } from "../models/user.model";

export const getCurrentUserController = asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?._id;
        const { user } = await getCurrentUserService(userId);

        // UserDocument tipini kullanarak tip güvenliğini sağlıyoruz
        const userData = user.toObject() as UserDocument & {
            _id: mongoose.Types.ObjectId;
            currentOrganization?: mongoose.Types.ObjectId | null;
        };
        
        // Create resource
        const resource = createResource(
            "user",
            userData._id.toString(),
            {
                name: userData.name,
                email: userData.email,
                profilePicture: userData.profilePicture,
                isActive: userData.isActive,
                lastLogin: userData.lastLogin,
                createdAt: userData.createdAt,
                updatedAt: userData.updatedAt
            },
            userData.currentOrganization ? {
                currentOrganization: {
                    data: { 
                        type: "organization", 
                        id: userData.currentOrganization.toString() 
                    }
                }
            } : undefined,
            {
                self: `/api/v1/user/me`
            }
        );

        return jsonApiSuccess(
            res,
            HTTP_STATUS.OK,
            [resource],
            [], // No included resources
            undefined, // No meta
            {
                self: `/api/v1/user/me`
            }
        );
    } catch (error: any) {
        console.error("Error in getCurrentUserController:", error);
        
        const apiError = createError(
            HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
            "Failed to fetch current user",
            error.message || "Unknown error occurred",
            "USER_FETCH_ERROR"
        );
        
        return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [apiError]);
    }
});
