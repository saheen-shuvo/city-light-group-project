import bcrypt from "bcryptjs";
import httpStatus from "http-status";
import type { SignOptions } from "jsonwebtoken";
import { AdminStatus, Role } from "../../../prisma/generated/prisma/enums";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { AppError } from "../../utils/AppError";
import { jwtUtils } from "../../utils/jwt";
import type { IAuthTokenPayload, ILoginUserPayload, IRequestUser } from "./auth.interface";

const adminStatusMessage: Record<string, string> = {
  [AdminStatus.INACTIVE]: "Your account is inactive. Please contact support.",
  [AdminStatus.SUSPENDED]: "Your account has been suspended. Please contact support.",
};

const buildTokenPayload = (admin: {
  id: string;
  name: string;
  email: string;
  role: Role;
}): IAuthTokenPayload => ({
  userId: admin.id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
});

const createAuthTokens = (payload: IAuthTokenPayload) => {
  const accessToken = jwtUtils.createToken(
    payload,
    config.jwt_access_secret,
    config.jwt_access_expires_in as SignOptions,
  );

  const refreshToken = jwtUtils.createToken(
    payload,
    config.jwt_refresh_secret,
    config.jwt_refresh_expires_in as SignOptions,
  );

  return { accessToken, refreshToken };
};

const loginUser = async (payload: ILoginUserPayload) => {
  const email = payload.email.trim().toLowerCase();

  const admin = await prisma.admin.findUnique({
    where: { email },
  });

  // Same message for "no account" and "wrong password" so emails can't be enumerated.
  if (!admin) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password");
  }

  const isPasswordMatched = await bcrypt.compare(payload.password, admin.password);

  if (!isPasswordMatched) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password");
  }

  if (admin.status !== AdminStatus.ACTIVE) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      adminStatusMessage[admin.status] ?? "Your account is not active. Please contact support.",
    );
  }

  return createAuthTokens(buildTokenPayload(admin));
};

const getMe = async (user: IRequestUser) => {
  const admin = await prisma.admin.findUnique({
    where: { id: user.userId },
    omit: { password: true },
  });

  if (!admin) {
    throw new AppError(httpStatus.NOT_FOUND, "Admin not found");
  }

  return admin;
};

const refreshToken = async (token: string) => {
  const verifiedToken = jwtUtils.verifyToken(token, config.jwt_refresh_secret);

  if (!verifiedToken.success || !verifiedToken.data) {
    throw new AppError(
      httpStatus.UNAUTHORIZED,
      config.node_env === "development" ? verifiedToken.error : "Invalid or expired refresh token",
    );
  }

  const { userId, role } = verifiedToken.data as IAuthTokenPayload;

  if (!userId || (role !== Role.ADMIN && role !== Role.SUPER_ADMIN)) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid refresh token");
  }

  const admin = await prisma.admin.findUnique({
    where: { id: userId },
  });

  if (!admin || admin.role !== role) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Admin not found. Please log in again.");
  }

  if (admin.status !== AdminStatus.ACTIVE) {
    throw new AppError(
      httpStatus.FORBIDDEN,
      adminStatusMessage[admin.status] ?? "Your account is not active. Please contact support.",
    );
  }

  return createAuthTokens(buildTokenPayload(admin));
};

export const AuthService = {
  loginUser,
  getMe,
  refreshToken,
};
