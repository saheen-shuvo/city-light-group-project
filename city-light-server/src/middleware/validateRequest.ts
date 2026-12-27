import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import type { z } from "zod";
import { AppError } from "../utils/AppError";
import { catchAsync } from "../utils/catchAsync";

export const validateRequest = (zodSchema: z.ZodType) => {
  return catchAsync((req: Request, _res: Response, next: NextFunction) => {
    const result = zodSchema.safeParse(req.body ?? {});

    if (!result.success) {
      console.log(result.error.issues);

      const issue = result.error.issues[0];
      const field = issue?.path.join(".");

      throw new AppError(
        httpStatus.BAD_REQUEST,
        field ? `${field}: ${issue?.message}` : (issue?.message ?? "Validation failed"),
      );
    }

    req.body = result.data;
    next();
  });
};

export const validateParams = (zodSchema: z.ZodType) => {
  return catchAsync((req: Request, _res: Response, next: NextFunction) => {
    const result = zodSchema.safeParse(req.params ?? {});

    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue?.path.join(".");

      throw new AppError(
        httpStatus.BAD_REQUEST,
        field ? `${field}: ${issue?.message}` : (issue?.message ?? "Validation failed"),
      );
    }

    req.params = result.data as Request["params"];
    next();
  });
};

export const validateQuery = (zodSchema: z.ZodType) => {
  return catchAsync((req: Request, res: Response, next: NextFunction) => {
    const result = zodSchema.safeParse(req.query ?? {});

    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue?.path.join(".");

      throw new AppError(
        httpStatus.BAD_REQUEST,
        field ? `${field}: ${issue?.message}` : (issue?.message ?? "Validation failed"),
      );
    }

    res.locals.validatedQuery = result.data;
    next();
  });
};
