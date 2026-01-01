import type { Request, Response, NextFunction } from "express";
import PostRepository from "../../database/repositories/post.repository";
import { uploadToS3 } from "../../utils/multer/s3.util";
import AppError from "../../common/errors/app.error";
import sendSuccess from "../../common/responses/send-success";
import type { Types } from "mongoose";

class PostService {
  constructor(private readonly postRepo: PostRepository) {}

  createPost = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id!;
    const files = req.files as Express.Multer.File[] | undefined;

    const postData: any = {
      createdBy: userId,
      allowComments: req.body.allowComments,
      availability: req.body.availability,
    };

    if (req.body.content) postData.content = req.body.content;

    if (files && files.length > 0) {
      const uploadPromises = files.map(async (file) => {
        const key = `posts/${Date.now()}-${file.originalname}`;
        return await uploadToS3(file.buffer, key, file.mimetype);
      });

      const uploadedUrls = await Promise.all(uploadPromises);
      postData.attachments = uploadedUrls;
    }

    if (
      !postData.content &&
      (!postData.attachments || postData.attachments.length === 0)
    ) {
      throw new AppError("Please provide content or attachments", 400);
    }

    if (req.body.tags) {
      const tagsArray: string[] = Array.isArray(req.body.tags)
        ? req.body.tags
        : (req.body.tags as string).split(",").map((t: string) => t.trim());

      if (tagsArray.length > 0) {
        postData.tags = tagsArray.map(
          (tag: string) => tag as unknown as Types.ObjectId
        );
      }
    }

    const post = await this.postRepo.create(postData);

    const populatedPost = await this.postRepo.findPostById(post._id);
    if (!populatedPost) throw new AppError("Post not found", 404);

    return sendSuccess(
      res,
      { post: populatedPost },
      201,
      "Post created successfully"
    );
  };

  likeUnlikePost = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id!;
    const { postId } = req.params;
    const { action } = req.query as { action: string };

    const postObjectId = postId as unknown as Types.ObjectId;

    const post = await this.postRepo.findPostById(postObjectId);
    if (!post) throw new AppError("Post not found", 404);

    const hasLiked = post.likes?.some(
      (like) => like.toString() === userId.toString()
    );

    if (action === "LIKE") {
      if (hasLiked) {
        throw new AppError("You have already liked this post", 400);
      }
      const updatedPost = await this.postRepo.likePost(postObjectId, userId);
      if (!updatedPost) throw new AppError("Post not found", 404);

      const message = "Post liked successfully";
      return sendSuccess(res, { post: updatedPost }, 200, message);
    } else {
      if (!hasLiked) {
        throw new AppError("You have not liked this post yet", 400);
      }
      const updatedPost = await this.postRepo.unlikePost(postObjectId, userId);
      if (!updatedPost) throw new AppError("Post not found", 404);

      const message = "Post unliked successfully";
      return sendSuccess(res, { post: updatedPost }, 200, message);
    }
  };

  updatePost = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id!;
    const { postId } = req.params;
    const files = req.files as Express.Multer.File[] | undefined;

    const postObjectId = postId as unknown as Types.ObjectId;

    const post = await this.postRepo.findPostById(postObjectId);
    if (!post) throw new AppError("Post not found", 404);

    if (post.createdBy?._id.toString() !== userId.toString()) {
      throw new AppError("You are not authorized to update this post", 403);
    }

    const updateData: any[] = [{ $set: {} }];

    if (req.body.content) updateData[0].$set.content = req.body.content;
    if (req.body.allowComments) {
      updateData[0].$set.allowComments = req.body.allowComments;
    }
    if (req.body.availability) {
      updateData[0].$set.availability = req.body.availability;
    }

    if (files && files.length > 0) {
      const uploadPromises = files.map(async (file) => {
        const key = `posts/${Date.now()}-${file.originalname}`;
        return await uploadToS3(file.buffer, key, file.mimetype);
      });
      const uploadedUrls = await Promise.all(uploadPromises);
      updateData[0].$set.attachments = uploadedUrls;
    }

    if (req.body.tags) {
      const tagsArray: string[] = Array.isArray(req.body.tags)
        ? req.body.tags
        : (req.body.tags as string).split(",").map((t: string) => t.trim());
      updateData[0].$set.tags = tagsArray.map(
        (tag: string) => tag as unknown as Types.ObjectId
      );
    }

    const updatedPost = await this.postRepo.updatePostWithPipeline(
      postObjectId,
      userId,
      updateData
    );

    if (!updatedPost) throw new AppError("Post not found", 404);

    return sendSuccess(
      res,
      { post: updatedPost },
      200,
      "Post updated successfully"
    );
  };

  getPosts = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id!;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const availability = req.query.availability as string | undefined;

    const { posts, total } = await this.postRepo.getPostsWithAvailability(
      userId,
      availability,
      page,
      limit
    );

    const result = {
      posts,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    return sendSuccess(res, result, 200, "Posts retrieved successfully");
  };
}

export default PostService;
