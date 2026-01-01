import z from "zod";

const commentSchema = {
  content: z
    .string()
    .min(1, "Comment content must be at least 1 character")
    .max(1000, "Comment content must not exceed 1000 characters")
    .optional(),

  attachments: z
    .array(z.string())
    .max(5, "Maximum 5 attachments allowed")
    .optional(),

  tags: z
    .string()
    .transform((val) => val.split(",").map((tag) => tag.trim()))
    .optional(),

  postId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid post ID"),

  commentId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid comment ID"),
};

export default commentSchema;
