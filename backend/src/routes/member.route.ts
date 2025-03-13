import { Router } from "express";
import { joinOrganizationController } from "../controllers/member.controller";

const memberRoutes = Router({ mergeParams: true });

// Organizasyona katılma
memberRoutes.post("/join/:inviteCode", joinOrganizationController);

export default memberRoutes;
