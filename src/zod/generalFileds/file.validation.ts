import z from "zod";

const fileSchema = {
  fieldname: z.string(),
  originalname: z.string(),
  encoding: z.string(),
  mimetype: z.enum(["image/jpeg", "image/jpg", "image/png"], {
    message: "Only JPEG, JPG, and PNG files are allowed",
  }),
  buffer: z.instanceof(Buffer).optional(),
  destination: z.string().optional(),
  filename: z.string().optional(),
  path: z.string().optional(),
  size: z.number().max(5 * 1024 * 1024, "File size must not exceed 5MB"), // 5MB
};

export default fileSchema;
