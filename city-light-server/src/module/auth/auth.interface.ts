import type { Role } from "../../../prisma/generated/prisma/enums";

export type ILoginUserPayload = {
  email: string;
  password: string;
};

export type IRequestUser = {
  userId: string;
  email: string;
  name: string;
  role: Role;
};

export type IAuthTokenPayload = IRequestUser;
