import express from "express";
import { Role } from "../../../prisma/generated/prisma/client";
import { auth } from "../../middleware/checkAuth";
import { adminController } from "./admin.controller";

const router = express.Router();

router.get("/properties", auth(Role.ADMIN), adminController.getAllProperties);

export const adminRoutes = router;
