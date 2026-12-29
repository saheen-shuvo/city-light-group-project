import type { RequestHandler } from "express";
import httpStatus from "http-status";
import { AppError } from "../utils/AppError";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Admin cookies are sent with requests made by other sites, so a write must also
 * show where it came from. Browsers set Sec-Fetch-Site and Origin themselves; a
 * page cannot forge either. Clients that send neither are not browsers, and
 * carry no cookies a third party could borrow.
 */
export const csrfGuard = (allowedOrigins: string[]): RequestHandler => {
  const allowed = new Set(allowedOrigins.map((origin) => origin.replace(/\/+$/, "")));

  return (req, _res, next) => {
    const site = req.get("sec-fetch-site");
    const origin = req.get("origin");

    // "same-origin" covers the web app's /api proxy, whatever APP_URL holds.
    if (SAFE_METHODS.has(req.method) || site === "same-origin" || site === "none") {
      next();
      return;
    }

    if (origin === undefined ? site === undefined : allowed.has(origin)) {
      next();
      return;
    }

    next(new AppError(httpStatus.FORBIDDEN, "Cross-site request refused"));
  };
};
