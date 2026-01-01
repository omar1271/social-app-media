import mongoose, { Schema, Types, HydratedDocument } from "mongoose";

export enum AllowCommentsEnum {
  ALLOW = "allow",
  DISABLE = "disable",
}

export enum AvailabilityEnum {
  PUBLIC = "public",
  PRIVATE = "private",
  FRIENDS = "friends",
}

export interface IPost {
  _id: Types.ObjectId;
  content?: string;
  attachments?: string[];
  allowComments: AllowCommentsEnum;
  availability: AvailabilityEnum;
  tags?: Types.ObjectId[];
  likes?: Types.ObjectId[];
  createdBy: Types.ObjectId;
  frozenBy?: Types.ObjectId;
  frozenAt?: Date;
  restoredBy?: Types.ObjectId;
  restoredAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type PostDocument = HydratedDocument<IPost>;

export type CreatePost = Omit<IPost, "_id" | "createdAt" | "updatedAt">;

export type UpdatePost = Partial<CreatePost>;

const postSchema = new Schema<IPost>(
  {
    content: {
      type: String,
      minLength: 2,
      maxLength: 500000,
      required: function (this: IPost): boolean {
        return !this.attachments || this.attachments.length === 0;
      },
    },
    attachments: {
      type: [String],
      default: [],
    },
    allowComments: {
      type: String,
      enum: Object.values(AllowCommentsEnum),
      default: AllowCommentsEnum.ALLOW,
    },
    availability: {
      type: String,
      enum: Object.values(AvailabilityEnum),
      default: AvailabilityEnum.PUBLIC,
    },
    likes: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    tags: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      default: [],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    frozenBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    frozenAt: {
      type: Date,
    },
    restoredBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    restoredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

const PostModel =
  mongoose.models.Post || mongoose.model<IPost>("Post", postSchema);

export default PostModel;
