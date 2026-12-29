import express from "express";
import { Role } from "../../../prisma/generated/prisma/client";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { adminController } from "./admin.controller";
import {
  AdminLocationValidation,
  AdminPropertyValidation,
  AdminReviewValidation,
} from "./admin.validation";

const router = express.Router();

router.get("/properties", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getAllProperties);
router.get(
  "/properties/:slug",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  adminController.getPropertyBySlug,
);

router.get("/categories", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getCategories);
router.get("/locations", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getLocations);
router.post(
  "/locations",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(AdminLocationValidation.CreateLocationZodSchema),
  adminController.createLocation,
);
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

router.get("/reviews", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.getAllReviews);

router.post(
  "/reviews",
  auth(Role.ADMIN, Role.SUPER_ADMIN),
  validateRequest(AdminReviewValidation.CreateReviewZodSchema),
  adminController.createReview,
);

router.delete("/reviews/:id", auth(Role.ADMIN, Role.SUPER_ADMIN), adminController.deleteReview);

export const adminRoutes = router;
