import { Router } from "express";
import PostService from "./post.service";
import PostRepository from "../../database/repositories/post.repository";
import PostModel from "../../database/models/post.model";
import { authentication } from "../../middlewares/auth.middleware";
import validationMiddleware from "../../middlewares/validation.middleware";
import * as postValidator from "./post.validator";
import createUploader from "../../utils/multer/multer.util";
import commentController from "../comment/comment.controller";

const postRepo = new PostRepository(PostModel);
const postService = new PostService(postRepo);

const postRouter = Router();
const upload = createUploader();

postRouter.post(
  "/create-post",
  authentication,
  upload.array("attachments", 10),
  validationMiddleware(postValidator.createPostSchema),
  postService.createPost
);

postRouter.patch(
  "/:postId/like",
  authentication,
  validationMiddleware(postValidator.likeUnlikePostSchema),
  postService.likeUnlikePost
);

postRouter.put(
  "/update-post/:postId",
  authentication,
  upload.array("attachments", 10),
  validationMiddleware(postValidator.updatePostSchema),
  postService.updatePost
);

postRouter.get(
  "/get-posts",
  authentication,
  validationMiddleware(postValidator.getPostsSchema),
  postService.getPosts
);

postRouter.use("/:postId", commentController);

export default postRouter;
