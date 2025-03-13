import express from "express";
import {
  createTeamController,
  deleteTeamController,
  getAllTeamsInOrganizationController,
  getTeamAnalyticsController,
  getTeamByIdAndOrganizationIdController,
  updateTeamController,
} from "../controllers/team.controller";

const router = express.Router({ mergeParams: true });

// Takım yönetimi route'ları
router.post("/", createTeamController);
router.get("/", getAllTeamsInOrganizationController);
router.get("/:id", getTeamByIdAndOrganizationIdController);
router.get("/:id/analytics", getTeamAnalyticsController);
router.put("/:id", updateTeamController);
router.delete("/:id", deleteTeamController);

export default router;
