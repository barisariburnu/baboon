import express from "express";
import {
  createAttendanceController,
  deleteAttendanceController,
  getAttendanceForTrainingController,
  getAttendanceStatsForTeamController,
  getPlayerAttendanceHistoryController,
  updateAttendanceController,
} from "../controllers/attendance.controller";

const router = express.Router({ mergeParams: true });

// Katılım yönetimi route'ları
router.post("/", createAttendanceController);
router.get("/", getAttendanceForTrainingController);
router.get("/stats", getAttendanceStatsForTeamController);
router.get("/player/:playerId", getPlayerAttendanceHistoryController);
router.put("/:id", updateAttendanceController);
router.delete("/:id", deleteAttendanceController);

export default router;
