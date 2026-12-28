import { type RequestHandler, Router } from "express";
import { Role } from "../../../prisma/generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateParams, validateRequest } from "../../middleware/validateRequest";
import { createAdminConstructionStatusController } from "./construction-status.admin.controller";
import { adminConstructionStatusService } from "./construction-status.admin.service";
import { createConstructionStatusController } from "./construction-status.controller";
import { publicConstructionStatusService } from "./construction-status.service";
import {
  ConstructionStatusIdZodSchema,
  CreateConstructionStatusZodSchema,
  UpdateConstructionStatusZodSchema,
} from "./construction-status.validation";

type PublicRouterOptions = {
  service?: typeof publicConstructionStatusService;
};

type AdminRouterOptions = {
  service?: typeof adminConstructionStatusService;
  authenticate?: RequestHandler;
};

export const createConstructionStatusRouter = (options: PublicRouterOptions = {}) => {
  const router = Router();
  const controller = createConstructionStatusController(
    options.service ?? publicConstructionStatusService,
  );

  router.get("/", controller.getAll);
  router.get("/:slug", controller.getBySlug);

  return router;
};

export const createAdminConstructionStatusRouter = (options: AdminRouterOptions = {}) => {
  const router = Router();
  const controller = createAdminConstructionStatusController(
    options.service ?? adminConstructionStatusService,
  );

  router.use(options.authenticate ?? auth(Role.ADMIN, Role.SUPER_ADMIN));

  router.get("/options", controller.getOptions);
  router.get("/", controller.getAll);
  router.get("/:id", validateParams(ConstructionStatusIdZodSchema), controller.getById);
  router.post("/", validateRequest(CreateConstructionStatusZodSchema), controller.create);
  router.patch(
    "/:id",
    validateParams(ConstructionStatusIdZodSchema),
    validateRequest(UpdateConstructionStatusZodSchema),
    controller.update,
  );
  router.delete("/:id", validateParams(ConstructionStatusIdZodSchema), controller.remove);

  return router;
};

export const ConstructionStatusRoutes = createConstructionStatusRouter();
export const AdminConstructionStatusRoutes = createAdminConstructionStatusRouter();
