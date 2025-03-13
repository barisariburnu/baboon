import { Router } from "express";
import {
  changeOrganizationMemberRoleController,
  createOrganizationController,
  deleteOrganizationByIdController,
  getAllOrganizationsUserIsMemberController,
  getOrganizationAnalyticsController,
  getOrganizationByIdController,
  getOrganizationMembersController,
  updateOrganizationByIdController,
} from "../controllers/organization.controller";

const organizationRoutes = Router({ mergeParams: true });

// Organizasyon oluşturma
organizationRoutes.post("/", createOrganizationController);

// Organizasyon güncelleme
organizationRoutes.put("/:id", updateOrganizationByIdController);

// Organizasyon üye rolü değiştirme
organizationRoutes.put(
  "/:id/member/:memberId/role",
  changeOrganizationMemberRoleController
);

// Organizasyon silme
organizationRoutes.delete("/:id", deleteOrganizationByIdController);

// Kullanıcının üye olduğu tüm organizasyonları getirme
organizationRoutes.get("/", getAllOrganizationsUserIsMemberController);

// Organizasyon üyelerini getirme
organizationRoutes.get("/:id/members", getOrganizationMembersController);

// Organizasyon analitiğini getirme
organizationRoutes.get("/:id/analytics", getOrganizationAnalyticsController);

// ID'ye göre organizasyon getirme
organizationRoutes.get("/:id", getOrganizationByIdController);

export default organizationRoutes;
