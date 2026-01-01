import mongoose, { Schema, Types, HydratedDocument } from "mongoose";

export interface IComment {
  _id: Types.ObjectId;
  content?: string;
  attachments?: string[];
  tags?: Types.ObjectId[];
  likes?: Types.ObjectId[];
  postId: Types.ObjectId;
  commentId?: Types.ObjectId;
  createdBy: Types.ObjectId;
  frozenBy?: Types.ObjectId | undefined;
  restoredBy?: Types.ObjectId | undefined;

  frozenAt?: Date;
  restoredAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CommentDocument = HydratedDocument<IComment>;

export type CreateComment = Omit<IComment, "_id" | "createdAt" | "updatedAt">;

export type UpdateComment = Partial<CreateComment>;

const commentSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      minLength: 2,
      maxLength: 50000,
      required: function (this: IComment): boolean {
        return !this.attachments || this.attachments.length === 0;
      },
    },
    attachments: {
      type: [String],
      default: [],
    },
    commentId: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
    },
    postId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Post",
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

const CommentModel =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema);

export default CommentModel;
