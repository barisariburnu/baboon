import { Router } from "express";
import { getCurrentUserController } from "../controllers/user.controller";

const userRoutes = Router({ mergeParams: true });

userRoutes.get("/current", getCurrentUserController);

export default userRoutes;
