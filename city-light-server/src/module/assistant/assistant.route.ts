import { Router } from "express";
import { validateRequest } from "../../middleware/validateRequest";
import { assistantController } from "./assistant.controller";
import { AssistantValidation } from "./assistant.validation";

const router = Router();

router.post("/ask", validateRequest(AssistantValidation.AskAssistantZodSchema), assistantController.ask);

export const AssistantRoutes = router;
