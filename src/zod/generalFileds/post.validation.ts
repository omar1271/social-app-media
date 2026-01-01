import z from "zod";
import {
  AllowCommentsEnum,
  AvailabilityEnum,
} from "../../database/models/post.model";

const postSchema = {
  content: z
    .string()
    .min(1, "Post content must be at least 1 character")
    .max(5000, "Post content must not exceed 5000 characters")
    .optional(),

  attachments: z
    .array(z.string())
    .max(10, "Maximum 10 attachments allowed")
    .optional(),

  allowComments: z
    .enum([AllowCommentsEnum.ALLOW, AllowCommentsEnum.DISABLE], {
      message: "Invalid comment permission",
    })
    .default(AllowCommentsEnum.ALLOW),

  availability: z
    .enum(
      [
        AvailabilityEnum.PUBLIC,
        AvailabilityEnum.FRIENDS,
        AvailabilityEnum.PRIVATE,
      ],
      {
        message: "Invalid availability option",
      }
    )
    .default(AvailabilityEnum.PUBLIC),

  tags: z
    .string()
    .transform((val) => val.split(",").map((tag) => tag.trim()))
    .optional(),

  action: z
    .enum(["like", "unlike"], {
      message: "Invalid action",
    })
    .optional(),

  postId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid post ID"),
};

export default postSchema;
