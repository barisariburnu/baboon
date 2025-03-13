import { NextFunction, Request, Response } from "express";
import { HTTP_STATUS } from "../config/http.config";
import { createError, jsonApiError } from "./jsonApiResponse";
import { ZodError } from "zod";

/**
 * Global error handler for Express
 * Formats all errors according to JSON:API specification
 */
export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("Error:", err);

  // Default error
  let statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let title = err.message || "Something went wrong";
  let detail = err.detail || undefined;
  let code = err.code || "ERROR";
  let source = undefined;

  // Handle specific error types
  if (err instanceof ZodError) {
    // Handle validation errors
    statusCode = HTTP_STATUS.BAD_REQUEST;
    title = "Validation Error";
    
    // Format Zod errors according to JSON:API spec
    const errors = err.errors.map((error) => {
      return createError(
        statusCode.toString(),
        "Validation Error",
        error.message,
        "VALIDATION_ERROR",
        {
          pointer: `/data/attributes/${error.path.join("/")}`
        }
      );
    });
    
    return jsonApiError(res, statusCode, errors);
  } 
  
  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    title = "Validation Error";
    
    const errors = Object.keys(err.errors).map((field) => {
      return createError(
        statusCode.toString(),
        "Validation Error",
        err.errors[field].message,
        "VALIDATION_ERROR",
        {
          pointer: `/data/attributes/${field}`
        }
      );
    });
    
    return jsonApiError(res, statusCode, errors);
  }
  
  // Handle Mongoose duplicate key errors
  if (err.code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT;
    title = "Duplicate Entry";
    detail = `Duplicate value for: ${Object.keys(err.keyValue).join(", ")}`;
    code = "DUPLICATE_ENTRY";
    source = {
      pointer: `/data/attributes/${Object.keys(err.keyValue).join("/")}`
    };
  }
  
  // Handle JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    title = "Invalid Token";
    detail = "Authentication failed due to invalid token";
    code = "INVALID_TOKEN";
  }
  
  if (err.name === "TokenExpiredError") {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    title = "Token Expired";
    detail = "Authentication failed due to expired token";
    code = "EXPIRED_TOKEN";
  }

  // Create the error object
  const error = createError(
    statusCode.toString(),
    title,
    detail,
    code,
    source
  );

  // Send the error response
  return jsonApiError(res, statusCode, [error]);
};

/**
 * Not found error handler for Express
 * Returns a 404 error in JSON:API format
 */
export const notFoundHandler = (req: Request, res: Response) => {
  const error = createError(
    HTTP_STATUS.NOT_FOUND.toString(),
    "Not Found",
    `Resource not found: ${req.originalUrl}`,
    "RESOURCE_NOT_FOUND",
    {
      pointer: req.originalUrl
    }
  );
  
  return jsonApiError(res, HTTP_STATUS.NOT_FOUND, [error]);
};
