import { z } from "zod";

export const emojiSchema = z
    .string()
    .trim()
    .optional();
export const nameSchema = z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(255, "Name must be less than 255 characters");
export const descriptionSchema = z
    .string()
    .trim()
    .optional();
export const teamIdSchema = z
    .string()
    .trim()
    .min(1, "Team ID is required");

export const createTeamSchema = z.object({
    emoji: emojiSchema,
    name: nameSchema,
    description: descriptionSchema
});

export const updateTeamSchema = z.object({
    emoji: emojiSchema,
    name: nameSchema,
    description: descriptionSchema
}).partial();
