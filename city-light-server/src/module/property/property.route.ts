import { Router } from "express";
import { propertyController } from "./property.controller";

const router = Router();

// Public endpoint: no auth middleware on purpose.
router.get("/", propertyController.getAllProperties);

export const PropertyRoutes = router;
