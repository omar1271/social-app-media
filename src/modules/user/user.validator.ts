import z from "zod";
import userValidations from "../../zod/generalFileds/user.validation";
import fileValidations from "../../zod/generalFileds/file.validation";

export const uploadProfilePictureSchema = {
  file: z.strictObject(fileValidations),
};

export const updateProfileSchema = {
  body: z.strictObject({
    firstName: userValidations.firstName.optional(),
    lastName: userValidations.lastName.optional(),
    gender: userValidations.gender.optional(),
    birthDate: userValidations.birthDate.optional(),
    phone: userValidations.phone.optional(),
    address: userValidations.address.optional(),
  }),
};

export const updatePasswordSchema = {
  body: z
    .strictObject({
      oldPassword: userValidations.password,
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
};

export const sendFriendRequestSchema = {
  body: z.strictObject({
    receiverId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID format"),
  }),
};

export const acceptFriendRequestSchema = {
  params: z.strictObject({
    requestId: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid friend request ID format"),
  }),
};
