import { z } from "zod";

export const nameSchema = z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(255, { message: "Name must be less than 255 characters" });

export const descriptionSchema = z
    .string()
    .trim()
    .optional();

export const organizationIdSchema = z
    .string()
    .trim()
    .min(1, { message: "Organization ID is required" });

export const memberIdSchema = z
    .string()
    .trim()
    .min(1, { message: "Member ID is required" });

export const changeRoleSchema = z.object({
    roleId: z.string().trim().min(1, { message: "Role ID is required" }),
});

export const createOrganizationSchema = z.object({
    name: nameSchema,
    description: descriptionSchema,
    logo: z.string().trim().optional(),
    address: z.string().trim().optional(),
    contactInfo: z.string().trim().optional(),
});

export const updateOrganizationSchema = z.object({
    name: nameSchema,
    description: descriptionSchema,
    logo: z.string().trim().optional(),
    address: z.string().trim().optional(),
    contactInfo: z.string().trim().optional(),
    settings: z.record(z.any()).optional(),
});
