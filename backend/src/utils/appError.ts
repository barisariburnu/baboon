import { HTTP_STATUS, HttpStatusCodeType } from "../config/http.config";
import { ErrorCodeEnum, ErrorCodeEnumType } from "../enums/error-code.enum";

export class AppError extends Error {
    public statusCode: HttpStatusCodeType;
    public errorCode?: ErrorCodeEnumType;
    public detail?: string;
    public source?: string;

    constructor(
        message: string,
        statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
        errorCode?: ErrorCodeEnumType,
        detail?: string,
        source?: string
    ) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.detail = detail;
        this.source = source;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class HttpException extends AppError {
    constructor(
        message = "Http Exception Error",
        statusCode: HttpStatusCodeType,
        errorCode?: ErrorCodeEnumType,
        detail?: string,
        source?: string
    ) {
        super(message, statusCode, errorCode, detail, source);
    }
}

export class InternalServerException extends AppError {
    constructor(
        message = "Internal Server Error",
        errorCode?: ErrorCodeEnumType,
        detail?: string,
        source?: string
    ) {
        super(
            message,
            HTTP_STATUS.INTERNAL_SERVER_ERROR,
            errorCode || ErrorCodeEnum.INTERNAL_SERVER_ERROR,
            detail,
            source
        );
    }
}

export class NotFoundException extends AppError {
    constructor(
        message = "Resource not found",
        errorCode?: ErrorCodeEnumType,
        detail?: string,
        source?: string
    ) {
        super(
            message,
            HTTP_STATUS.NOT_FOUND,
            errorCode || ErrorCodeEnum.RESOURCE_NOT_FOUND,
            detail,
            source
        );
    }
}

export class BadRequestException extends AppError {
    constructor(
        message = "Bad Request",
        errorCode?: ErrorCodeEnumType,
        detail?: string,
        source?: string
    ) {
        super(
            message,
            HTTP_STATUS.BAD_REQUEST,
            errorCode || ErrorCodeEnum.VALIDATION_ERROR,
            detail,
            source
        );
    }
}

export class UnauthorizedException extends AppError {
    constructor(
        message = "Unauthorized Access",
        errorCode?: ErrorCodeEnumType,
        detail?: string,
        source?: string
    ) {
        super(
            message,
            HTTP_STATUS.UNAUTHORIZED,
            errorCode || ErrorCodeEnum.ACCESS_UNAUTHORIZED,
            detail,
            source
        );
    }
}