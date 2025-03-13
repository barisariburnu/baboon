import { ErrorRequestHandler, Response } from "express";
import { HTTP_STATUS } from "../config/http.config";
import { AppError } from "../utils/appError";
import { z, ZodError } from "zod";
import { ErrorCodeEnum } from "../enums/error-code.enum";
import { createError, jsonApiError } from "../utils/jsonApiResponse";

const formatZodError = (res: Response, err: z.ZodError) => {
    const errors = err?.issues.map((error) => 
        createError(
            HTTP_STATUS.BAD_REQUEST.toString(),
            "Validation Error",
            error.message,
            ErrorCodeEnum.VALIDATION_ERROR,
            {
                pointer: `/data/attributes/${error.path.join("/")}`
            }
        )
    );

    return jsonApiError(res, HTTP_STATUS.BAD_REQUEST, errors);
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next): any => {
    console.log(`Error occurred on PATH: ${req.path}`, err);

    if (err instanceof SyntaxError) {
        const error = createError(
            HTTP_STATUS.BAD_REQUEST.toString(),
            "Invalid JSON payload",
            "Please check your request body",
            ErrorCodeEnum.INVALID_JSON,
            {
                pointer: "/data"
            }
        );
        
        return jsonApiError(res, HTTP_STATUS.BAD_REQUEST, [error]);
    }

    if (err instanceof ZodError) {
        return formatZodError(res, err);
    }

    if (err instanceof AppError) {
        const error = createError(
            err.statusCode.toString(),
            err.message,
            err.detail,
            err.errorCode || ErrorCodeEnum.INTERNAL_SERVER_ERROR,
            err.source ? { pointer: err.source } : undefined
        );
        
        return jsonApiError(res, err.statusCode, [error]);
    }

    // Default error
    const error = createError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR.toString(),
        "Internal server error",
        err?.message || "Unknown error occurred",
        ErrorCodeEnum.INTERNAL_SERVER_ERROR
    );
    
    return jsonApiError(res, HTTP_STATUS.INTERNAL_SERVER_ERROR, [error]);
};
