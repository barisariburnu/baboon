import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import session from "cookie-session";
import { config } from "./config/app.config";
import connectToDatabase from "./config/database.config";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import { HTTP_STATUS } from "./config/http.config";
import { asyncHandler } from "./middlewares/asyncHandler.middleware";

import "./config/passport.config";
import passport from "passport";
import authRoutes from "./routes/auth.route";
import userRoutes from "./routes/user.route";
import isAuthenticated from "./middlewares/isAuthenticated.middleware";
import organizationRoutes from "./routes/organization.route";
import memberRoutes from "./routes/member.route";
import teamRoutes from "./routes/team.route";
import trainingRoutes from "./routes/training.routes";
import attendanceRoutes from "./routes/attendance.routes";

const app = express();
const BASE_PATH = config.BASE_PATH;

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: "session",
    keys: [config.SESSION_SECRET],
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "lax",
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(
  cors({
    origin: config.FRONTEND_ORIGIN,
    credentials: true,
  })
);

app.get(
  `/`,
  asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    return res.status(HTTP_STATUS.OK).json({ message: "OK" });
  })
);

// Ana route'lar
app.use(`${BASE_PATH}/auth`, authRoutes);
app.use(`${BASE_PATH}/user`, isAuthenticated, userRoutes);
app.use(`${BASE_PATH}/organization`, isAuthenticated, organizationRoutes);
app.use(`${BASE_PATH}/member`, isAuthenticated, memberRoutes);

// Nested route'lar
app.use(
  `${BASE_PATH}/organization/:organizationId/team/`,
  isAuthenticated,
  teamRoutes
);
app.use(
  `${BASE_PATH}/organization/:organizationId/team/:teamId/training`,
  isAuthenticated,
  trainingRoutes
);
app.use(
  `${BASE_PATH}/organization/:organizationId/team/:teamId/training/:trainingId/attendance`,
  isAuthenticated,
  attendanceRoutes
);

app.use(errorHandler);

app.listen(config.PORT, async () => {
  console.log(
    `Server is running on port ${config.PORT} in ${config.NODE_ENV} mode`
  );
  await connectToDatabase();
});
