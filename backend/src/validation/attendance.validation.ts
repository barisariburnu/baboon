import { z } from "zod";
import { trainingIdSchema } from "./training.validation";

export const attendanceIdSchema = z
  .string()
  .trim()
  .min(1, { message: "Attendance ID is required" });

export const createAttendanceSchema = z.object({
  training: trainingIdSchema,
  player: z.string().trim().min(1, { message: "Player ID is required" }),
  isPresent: z.boolean().default(false),
  reason: z.string().trim().optional(),
  performance: z
    .number()
    .min(1, { message: "Performance must be at least 1" })
    .max(10, { message: "Performance must be at most 10" })
    .optional(),
  technicalPerformance: z
    .number()
    .min(1, { message: "Technical performance must be at least 1" })
    .max(10, { message: "Technical performance must be at most 10" })
    .optional(),
  tacticalPerformance: z
    .number()
    .min(1, { message: "Tactical performance must be at least 1" })
    .max(10, { message: "Tactical performance must be at most 10" })
    .optional(),
  physicalPerformance: z
    .number()
    .min(1, { message: "Physical performance must be at least 1" })
    .max(10, { message: "Physical performance must be at most 10" })
    .optional(),
  mentalPerformance: z
    .number()
    .min(1, { message: "Mental performance must be at least 1" })
    .max(10, { message: "Mental performance must be at most 10" })
    .optional(),
  injuryStatus: z.enum(["none", "minor", "moderate", "severe"]).optional(),
  fitnessLevel: z
    .number()
    .min(1, { message: "Fitness level must be at least 1" })
    .max(10, { message: "Fitness level must be at most 10" })
    .optional(),
  notes: z.string().trim().optional(),
});

export const updateAttendanceSchema = z
  .object({
    isPresent: z.boolean(),
    reason: z.string().trim().optional(),
    performance: z
      .number()
      .min(1, { message: "Performance must be at least 1" })
      .max(10, { message: "Performance must be at most 10" })
      .optional(),
    technicalPerformance: z
      .number()
      .min(1, { message: "Technical performance must be at least 1" })
      .max(10, { message: "Technical performance must be at most 10" })
      .optional(),
    tacticalPerformance: z
      .number()
      .min(1, { message: "Tactical performance must be at least 1" })
      .max(10, { message: "Tactical performance must be at most 10" })
      .optional(),
    physicalPerformance: z
      .number()
      .min(1, { message: "Physical performance must be at least 1" })
      .max(10, { message: "Physical performance must be at most 10" })
      .optional(),
    mentalPerformance: z
      .number()
      .min(1, { message: "Mental performance must be at least 1" })
      .max(10, { message: "Mental performance must be at most 10" })
      .optional(),
    injuryStatus: z.enum(["none", "minor", "moderate", "severe"]).optional(),
    fitnessLevel: z
      .number()
      .min(1, { message: "Fitness level must be at least 1" })
      .max(10, { message: "Fitness level must be at most 10" })
      .optional(),
    notes: z.string().trim().optional(),
  })
  .partial();
