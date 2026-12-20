import express from "express";
import { Role } from "../../../prisma/generated/prisma/client";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { adminController } from "./admin.controller";
import { AdminPropertyValidation } from "./admin.validation";

const router = express.Router();

router.get("/properties", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getAllProperties);
router.get(
  "/properties/:slug",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  adminController.getPropertyBySlug,
);

router.get("/categories", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getCategories);
router.get("/locations", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getLocations);
router.get("/amenities", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getAmenities);

router.post(
  "/properties",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(AdminPropertyValidation.CreatePropertyZodSchema),
  adminController.createProperty,
);

router.patch(
  "/properties/:slug",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(AdminPropertyValidation.UpdatePropertyZodSchema),
  adminController.updateProperty,
);

router.delete(
  "/properties/:slug",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  adminController.deleteProperty,
);

export const adminRoutes = router;
