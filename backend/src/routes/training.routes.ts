import express from "express";
import {
  createTrainingController,
  deleteTrainingController,
  getTeamMembersForTrainingController,
  getTrainingByIdController,
  getTrainingsForTeamController,
  getUpcomingTrainingsForTeamController,
  updateTrainingController,
} from "../controllers/training.controller";

const router = express.Router({ mergeParams: true });

// Antrenman yönetimi route'ları
router.post("/", createTrainingController);
router.get("/", getTrainingsForTeamController);
router.get("/upcoming", getUpcomingTrainingsForTeamController);
router.get("/:id", getTrainingByIdController);
router.put("/:id", updateTrainingController);
router.delete("/:id", deleteTrainingController);
router.get("/:id/members", getTeamMembersForTrainingController);

export default router;
