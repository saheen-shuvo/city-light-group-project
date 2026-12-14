import { Router } from "express";
import { Role } from "../../../prisma/generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { validateRequest } from "../../middleware/validateRequest";
import { AuthController } from "./auth.controller";
import { UserValidation } from "./auth.validation";

const router = Router();

router.post("/login", validateRequest(UserValidation.LoginZodSchema), AuthController.loginUser);
router.get("/me", auth(Role.ADMIN, Role.SUPER_ADMIN), AuthController.getMe);
router.post("/refresh-token", AuthController.refreshToken);
router.post("/logout", AuthController.logout);

export const AuthRoutes = router;
