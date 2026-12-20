import { Router } from "express";
import { propertyController } from "./property.controller";

const router = Router();

router.get("/", propertyController.getAllProperties);
router.get("/filters", propertyController.getPropertyFilterOptions);
router.get("/:slug", propertyController.getPropertyBySlug);

export const PropertyRoutes = router;
