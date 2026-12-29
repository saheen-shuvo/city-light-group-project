import type { RequestHandler } from "express";
import httpStatus from "http-status";
import { AppError } from "../utils/AppError";

/**
 * Cookies can travel with a forged cross-site form, but a form cannot send JSON
 * without a CORS preflight. GET and DELETE need no body, and DELETE is
 * preflighted anyway.
 */
export const requireJson: RequestHandler = (req, _res, next) => {
  if (req.method === "POST" || req.method === "PATCH" || req.method === "PUT") {
    if (!req.is("application/json")) {
      next(new AppError(httpStatus.UNSUPPORTED_MEDIA_TYPE, "Content-Type must be application/json"));
      return;
    }
  }

  next();
};
