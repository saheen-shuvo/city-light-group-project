import type { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import type { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { prisma } from "../lib/prisma";
import { AppError } from "../utils/AppError";
import { catchAsync } from "../utils/catchAsync";
import { AdminStatus, Role } from "../../prisma/generated/prisma/enums";
import { jwtUtils } from "../utils/jwt";

export interface AuthTokenPayload extends JwtPayload {
  userId?: string;
  id?: string;
  email?: string;
  name?: string;
  role?: Role;
}

export interface RequestUser {
  userId: string;
  email: string;
  name: string;
  role: Role;
}

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}

interface Account {
  id: string;
  email: string;
  name: string;
  role: Role;
  status?: AdminStatus;
}

const getTokenFromRequest = (req: Request): string | undefined => {
  const cookieToken = req.cookies?.accessToken;

  if (typeof cookieToken === "string" && cookieToken.length > 0) {
    return cookieToken;
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return undefined;
  }

  const [scheme, value] = authHeader.split(" ");

  if (value && scheme?.toLowerCase() === "bearer") {
    return value;
  }

  return authHeader;
};

const findAccount = async (userId: string, role: Role): Promise<Account | null> => {
  if (role === Role.ADMIN || role === Role.SUPER_ADMIN) {
    const admin = await prisma.admin.findUnique({ where: { id: userId } });

    return admin
      ? {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
          status: admin.status,
        }
      : null;
  }

  if (role === Role.USER) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    return user
      ? {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      : null;
  }

  return null;
};

const adminStatusMessage: Record<string, string> = {
  [AdminStatus.INACTIVE]: "Your account is inactive. Please contact support.",
  [AdminStatus.SUSPENDED]: "Your account has been suspended. Please contact support.",
};

export const auth = (...requiredRoles: Role[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = getTokenFromRequest(req);

    if (!token) {
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "You are not logged in. Please log in to access this resource.",
      );
    }

    const verifiedToken = jwtUtils.verifyToken(token, config.jwt_access_secret);

    if (!verifiedToken.success) {
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "Invalid or expired session. Please log in again.",
      );
    }

    const payload = verifiedToken.data as AuthTokenPayload;

    // `userId` is the field we issue. `id` is kept as a fallback for older tokens.
    const userId = payload.userId ?? payload.id;
    const { email, role } = payload;

    if (!userId || !email || !role) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Invalid token payload. Please log in again.");
    }

    if (requiredRoles.length && !requiredRoles.includes(role)) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        "Forbidden. You don't have permission to access this resource.",
      );
    }

    const account = await findAccount(userId, role);

    if (!account) {
      throw new AppError(httpStatus.UNAUTHORIZED, "User not found. Please log in again.");
    }

    // Token no longer matches the database record (e.g. email or role changed).
    if (account.email !== email || account.role !== role) {
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "Your session is out of date. Please log in again.",
      );
    }

    if (requiredRoles.length && !requiredRoles.includes(account.role)) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        "Forbidden. You don't have permission to access this resource.",
      );
    }

    if (account.status && account.status !== AdminStatus.ACTIVE) {
      throw new AppError(
        httpStatus.FORBIDDEN,
        adminStatusMessage[account.status] ?? "Your account is not active. Please contact support.",
      );
    }

    req.user = {
      userId: account.id,
      email: account.email,
      name: account.name,
      role: account.role,
    };

    next();
  });
};
