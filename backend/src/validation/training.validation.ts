import { z } from "zod";

export const trainingIdSchema = z
  .string()
  .trim()
  .min(1, { message: "Training ID is required" });

export const createTrainingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Title is required" })
    .max(255, { message: "Title must be less than 255 characters" }),
  description: z.string().trim().optional(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
  location: z.string().trim().optional(),
  trainingType: z
    .string()
    .trim()
    .min(1, { message: "Training type is required" }),
  intensity: z.enum(["low", "medium", "high"]).optional(),
  focus: z.array(z.string()).optional(),
  objectives: z.array(z.string()).optional(),
  notes: z.string().trim().optional(),
  equipment: z.array(z.string()).optional(),
  weatherConditions: z.string().trim().optional(),
  maxAttendees: z.number().positive().optional(),
});

export const updateTrainingSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, { message: "Title is required" })
      .max(255, { message: "Title must be less than 255 characters" }),
    description: z.string().trim().optional(),
    startDate: z.string().or(z.date()),
    endDate: z.string().or(z.date()),
    location: z.string().trim().optional(),
    trainingType: z
      .string()
      .trim()
      .min(1, { message: "Training type is required" }),
    intensity: z.enum(["low", "medium", "high"]).optional(),
    focus: z.array(z.string()).optional(),
    objectives: z.array(z.string()).optional(),
    notes: z.string().trim().optional(),
    equipment: z.array(z.string()).optional(),
    weatherConditions: z.string().trim().optional(),
    maxAttendees: z.number().positive().optional(),
  })
  .partial();
