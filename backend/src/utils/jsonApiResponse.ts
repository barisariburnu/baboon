import { Response } from "express";

export interface JsonApiResource {
  type: string;
  id: string;
  attributes?: Record<string, any>;
  relationships?: Record<string, { data: { type: string; id: string } | Array<{ type: string; id: string }> }>;
  links?: Record<string, string>;
  meta?: Record<string, any>;
}

export interface JsonApiError {
  status: string;
  title: string;
  detail?: string;
  code?: string;
  source?: {
    pointer?: string;
    parameter?: string;
  };
  meta?: Record<string, any>;
}

export interface JsonApiResponse {
  data?: JsonApiResource | JsonApiResource[];
  included?: JsonApiResource[];
  errors?: JsonApiError[];
  meta?: Record<string, any>;
  links?: Record<string, string>;
  jsonapi?: {
    version: string;
  };
}

/**
 * Formats a successful response according to JSON:API specification
 * @param res Express response object
 * @param statusCode HTTP status code
 * @param data Resource data to include in the response
 * @param included Related resources to include
 * @param meta Metadata about the response
 * @param links Links related to the response
 */
export const jsonApiSuccess = (
  res: Response,
  statusCode: number,
  data: JsonApiResource | JsonApiResource[],
  included?: JsonApiResource[],
  meta?: Record<string, any>,
  links?: Record<string, string>
): Response => {
  const response: JsonApiResponse = {
    data,
    jsonapi: {
      version: "1.0"
    }
  };

  if (included && included.length > 0) {
    response.included = included;
  }

  if (meta) {
    response.meta = meta;
  }

  if (links) {
    response.links = links;
  }

  return res.status(statusCode).json(response);
};

/**
 * Formats an error response according to JSON:API specification
 * @param res Express response object
 * @param statusCode HTTP status code
 * @param errors Array of error objects
 * @param meta Metadata about the response
 */
export const jsonApiError = (
  res: Response,
  statusCode: number,
  errors: JsonApiError[],
  meta?: Record<string, any>
): Response => {
  const response: JsonApiResponse = {
    errors,
    jsonapi: {
      version: "1.0"
    }
  };

  if (meta) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

/**
 * Helper function to create a JSON:API resource object
 * @param type Resource type
 * @param id Resource ID
 * @param attributes Resource attributes
 * @param relationships Resource relationships
 * @param links Resource links
 * @param meta Resource metadata
 */
export const createResource = (
  type: string,
  id: string,
  attributes?: Record<string, any>,
  relationships?: Record<string, { data: { type: string; id: string } | Array<{ type: string; id: string }> }>,
  links?: Record<string, string>,
  meta?: Record<string, any>
): JsonApiResource => {
  const resource: JsonApiResource = {
    type,
    id
  };

  if (attributes) {
    resource.attributes = attributes;
  }

  if (relationships) {
    resource.relationships = relationships;
  }

  if (links) {
    resource.links = links;
  }

  if (meta) {
    resource.meta = meta;
  }

  return resource;
};

/**
 * Helper function to create a JSON:API error object
 * @param status HTTP status code as string
 * @param title Error title
 * @param detail Error detail
 * @param code Application-specific error code
 * @param source Error source
 * @param meta Error metadata
 */
export const createError = (
  status: string,
  title: string,
  detail?: string,
  code?: string,
  source?: {
    pointer?: string;
    parameter?: string;
  },
  meta?: Record<string, any>
): JsonApiError => {
  const error: JsonApiError = {
    status,
    title
  };

  if (detail) {
    error.detail = detail;
  }

  if (code) {
    error.code = code;
  }

  if (source) {
    error.source = source;
  }

  if (meta) {
    error.meta = meta;
  }

  return error;
};
