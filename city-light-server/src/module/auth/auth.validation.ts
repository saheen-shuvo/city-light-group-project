import { z } from "zod";

const LoginZodSchema = z.object({
  email: z
    .string({ message: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address"),
  password: z.string({ message: "Password is required" }).min(1, "Password is required"),
});

export const UserValidation = {
  LoginZodSchema,
};
