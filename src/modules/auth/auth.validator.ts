import z from "zod";
import userValidations from "../../zod/generalFileds/user.validation";

export const registerSchema = {
  body: z
    .strictObject(userValidations)
    .superRefine((data: Record<string, unknown>, ctx: any) => {
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: "custom",
          message: "Passwords do not match",
          path: ["confirmPassword"],
        });
      }
    }),
};

export const loginSchema = {
  body: z.strictObject({
    email: userValidations.email,
    password: userValidations.password,
  }),
};

export const confirmEmailSchema = {
  query: z.strictObject({
    token: z.string(),
  }),
};

export const refreshAccessTokenSchema = {
  body: z.strictObject({
    refreshToken: z.string(),
  }),
};

export const forgetPasswordSchema = {
  body: z.strictObject({
    email: userValidations.email,
  }),
};

export const resetPasswordSchema = {
  body: z
    .strictObject({
      password: userValidations.password,
      confirmPassword: userValidations.confirmPassword,
    })
    .superRefine((data: Record<string, unknown>, ctx: any) => {
      if (data.password !== data.confirmPassword) {
        ctx.addIssue({
          code: "custom",
          message: "Passwords do not match",
          path: ["confirmPassword"],
        });
      }
    }),
  query: z.strictObject({
    token: z.string(),
  }),
};
