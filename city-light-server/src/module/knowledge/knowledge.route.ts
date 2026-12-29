import { type RequestHandler, Router } from "express";
import httpStatus from "http-status";
import { Role } from "../../../prisma/generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { requireJson } from "../../middleware/requireJson";
import { validateParams, validateQuery, validateRequest } from "../../middleware/validateRequest";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { type KnowledgeService, knowledgeService } from "./knowledge.service";
import {
  ImportKnowledgeZodSchema,
  KnowledgeContentZodSchema,
  KnowledgeIdZodSchema,
  ListKnowledgeZodSchema,
  type TKnowledgeContent,
  type TListKnowledgeQuery,
  type TUpdateKnowledge,
  UpdateKnowledgeZodSchema,
} from "./knowledge.validation";

export const createKnowledgeRouter = (
  options: { service?: KnowledgeService; authenticate?: RequestHandler } = {},
) => {
  const router = Router();
  const service = options.service ?? knowledgeService;
  const ok = { success: true, statusCode: httpStatus.OK };

  router.use(options.authenticate ?? auth(Role.ADMIN, Role.SUPER_ADMIN), requireJson);

  router.get(
    "/",
    validateQuery(ListKnowledgeZodSchema),
    catchAsync(async (_req, res) => {
      const { entries, meta } = await service.list(
        res.locals.validatedQuery as TListKnowledgeQuery,
      );
      sendResponse(res, { ...ok, message: "Knowledge entries retrieved", data: entries, meta });
    }),
  );

  router.post(
    "/",
    validateRequest(KnowledgeContentZodSchema),
    catchAsync(async (req, res) => {
      const data = await service.create(req.body as TKnowledgeContent);
      sendResponse(res, {
        ...ok,
        statusCode: httpStatus.CREATED,
        message: "Entry created",
        data,
      });
    }),
  );

  router.post(
    "/import",
    validateRequest(ImportKnowledgeZodSchema),
    catchAsync(async (req, res) => {
      const data = await service.importDrafts(
        (req.body as { entries: TKnowledgeContent[] }).entries,
      );
      sendResponse(res, { ...ok, message: "Drafts imported", data });
    }),
  );

  router.patch(
    "/:id",
    validateParams(KnowledgeIdZodSchema),
    validateRequest(UpdateKnowledgeZodSchema),
    catchAsync(async (req, res) => {
      await service.update(req.params.id as string, req.body as TUpdateKnowledge);
      sendResponse(res, { ...ok, message: "Entry updated", data: null });
    }),
  );

  router.delete(
    "/:id",
    validateParams(KnowledgeIdZodSchema),
    catchAsync(async (req, res) => {
      await service.remove(req.params.id as string);
      sendResponse(res, { ...ok, message: "Entry deleted", data: null });
    }),
  );

  return router;
};

export const AdminKnowledgeRoutes = createKnowledgeRouter();
