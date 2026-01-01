import type { Request, Response, NextFunction } from "express";
import CommentRepository from "../../database/repositories/comment.repository";
import { uploadToS3 } from "../../utils/multer/s3.util";
import AppError from "../../common/errors/app.error";
import sendSuccess from "../../common/responses/send-success";
import type { Types } from "mongoose";

class CommentService {
  constructor(private readonly commentRepo: CommentRepository) {}

  createComment = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id!;
    const { postId } = req.params;
    const files = req.files as Express.Multer.File[] | undefined;

    const postObjectId = postId as unknown as Types.ObjectId;

    const post = await this.commentRepo.checkPostAllowsComments(postObjectId);
    if (!post) throw new AppError("Post not found", 404);
    if (post.allowComments === "DENY") {
      throw new AppError("Comments are not allowed on this post", 400);
    }

    const commentData: any = {
      createdBy: userId,
      postId: postObjectId,
    };

    if (req.body.content) commentData.content = req.body.content;

    if (files && files.length > 0) {
      const uploadPromises = files.map(async (file) => {
        const key = `comments/${Date.now()}-${file.originalname}`;
        return await uploadToS3(file.buffer, key, file.mimetype);
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      commentData.attachments = uploadedUrls;
    }

    if (
      !commentData.content &&
      (!commentData.attachments || commentData.attachments.length === 0)
    ) {
      throw new AppError("Please provide content or attachments", 400);
    }

    if (req.body.tags) {
      const tagsArray: string[] = Array.isArray(req.body.tags)
        ? req.body.tags
        : (req.body.tags as string).split(",").map((t: string) => t.trim());

      if (tagsArray.length > 0) {
        commentData.tags = tagsArray.map(
          (tag: string) => tag as unknown as Types.ObjectId
        );
      }
    }

    const comment = await this.commentRepo.create(commentData);

    const populatedComment = await this.commentRepo.findCommentById(
      comment._id
    );
    if (!populatedComment) {
      throw new AppError("Comment not found", 404);
    }

    return sendSuccess(
      res,
      { comment: populatedComment },
      201,
      "Comment created successfully"
    );
  };

  replyComment = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id!;
    const { postId, commentId } = req.params;
    const files = req.files as Express.Multer.File[] | undefined;

    const postObjectId = postId as unknown as Types.ObjectId;
    const commentObjectId = commentId as unknown as Types.ObjectId;

    const post = await this.commentRepo.checkPostAllowsComments(postObjectId);
    if (!post) throw new AppError("Post not found", 404);
    if (post.allowComments === "DENY") {
      throw new AppError("Comments are not allowed on this post", 400);
    }

    const parentComment = await this.commentRepo.findById(commentObjectId);
    if (!parentComment) throw new AppError("Comment not found", 404);
    if (parentComment.postId.toString() !== postObjectId.toString()) {
      throw new AppError("Comment does not belong to this post", 400);
    }
    if (parentComment.frozenAt) {
      throw new AppError("Cannot reply to frozen comment", 400);
    }

    const replyData: any = {
      createdBy: userId,
      postId: postObjectId,
      commentId: commentObjectId,
    };

    if (req.body.content) replyData.content = req.body.content;

    if (files && files.length > 0) {
      const uploadPromises = files.map(async (file) => {
        const key = `comments/${Date.now()}-${file.originalname}`;
        return await uploadToS3(file.buffer, key, file.mimetype);
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      replyData.attachments = uploadedUrls;
    }

    if (
      !replyData.content &&
      (!replyData.attachments || replyData.attachments.length === 0)
    ) {
      throw new AppError("Please provide content or attachments", 400);
    }

    if (req.body.tags) {
      const tagsArray: string[] = Array.isArray(req.body.tags)
        ? req.body.tags
        : (req.body.tags as string).split(",").map((t: string) => t.trim());

      if (tagsArray.length > 0) {
        replyData.tags = tagsArray.map(
          (tag: string) => tag as unknown as Types.ObjectId
        );
      }
    }

    const reply = await this.commentRepo.create(replyData);

    const populatedReply = await this.commentRepo.findCommentById(reply._id);
    if (!populatedReply) {
      throw new AppError("Reply not found", 404);
    }

    return sendSuccess(
      res,
      { reply: populatedReply },
      201,
      "Reply created successfully"
    );
  };
}

export default CommentService;
