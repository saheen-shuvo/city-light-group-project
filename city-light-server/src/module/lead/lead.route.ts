import { type RequestHandler, type Response, Router } from "express";
import httpStatus from "http-status";
import { Role } from "../../../prisma/generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { requireJson } from "../../middleware/requireJson";
import { validateParams, validateRequest } from "../../middleware/validateRequest";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { withoutDetails } from "../chat/chat.session.controller";
import { type LeadService, leadService } from "./lead.service";
import {
  LeadIdZodSchema,
  LeadNoteZodSchema,
  SearchLeadsZodSchema,
  type TSearchLeadsPayload,
  type TUpdateLeadPayload,
  UpdateLeadZodSchema,
} from "./lead.validation";

type AdminLeadRouterOptions = {
  service?: LeadService;
  authenticate?: RequestHandler;
};

const send = (
  res: Response,
  message: string,
  data: unknown,
  meta?: Parameters<typeof sendResponse>[1]["meta"],
) => sendResponse(res, { success: true, statusCode: httpStatus.OK, message, data, meta });

export const createAdminLeadRouter = (options: AdminLeadRouterOptions = {}) => {
  const router = Router();
  const service = options.service ?? leadService;

  router.use(options.authenticate ?? auth(Role.ADMIN, Role.SUPER_ADMIN), requireJson);
  // Contact details must not sit in any cache.
  router.use((_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  // POST, so that a searched name or phone number never appears in a URL log.
  router.post(
    "/search",
    validateRequest(SearchLeadsZodSchema),
    catchAsync(async (req, res) => {
      const { leads, meta } = await withoutDetails(() =>
        service.search(req.body as TSearchLeadsPayload),
      );
      send(res, "Leads retrieved", leads, meta);
    }),
  );

  router.get(
    "/assignees",
    catchAsync(async (_req, res) => {
      send(res, "Assignees retrieved", await withoutDetails(() => service.assignees()));
    }),
  );

  router.get(
    "/:id",
    validateParams(LeadIdZodSchema),
    catchAsync(async (req, res) => {
      send(
        res,
        "Lead retrieved",
        await withoutDetails(() => service.get(req.params.id as string)),
      );
    }),
  );

  router.patch(
    "/:id",
    validateParams(LeadIdZodSchema),
    validateRequest(UpdateLeadZodSchema),
    catchAsync(async (req, res) => {
      const lead = await withoutDetails(() =>
        service.update(
          req.params.id as string,
          req.body as TUpdateLeadPayload,
          req.user?.name ?? "Admin",
        ),
      );
      send(res, "Lead updated", lead);
    }),
  );

  router.post(
    "/:id/read",
    validateParams(LeadIdZodSchema),
    catchAsync(async (req, res) => {
      await withoutDetails(() => service.markRead(req.params.id as string));
      send(res, "Lead marked as read", null);
    }),
  );

  router.post(
    "/:id/notes",
    validateParams(LeadIdZodSchema),
    validateRequest(LeadNoteZodSchema),
    catchAsync(async (req, res) => {
      await withoutDetails(() =>
        service.addNote(
          req.params.id as string,
          req.user?.name ?? "Admin",
          (req.body as { body: string }).body,
        ),
      );
      send(res, "Note added", null);
    }),
  );

  router.delete(
    "/:id",
    validateParams(LeadIdZodSchema),
    catchAsync(async (req, res) => {
      await withoutDetails(() => service.remove(req.params.id as string));
      send(res, "Lead deleted", null);
    }),
  );

  return router;
};

export const AdminLeadRoutes = createAdminLeadRouter();
