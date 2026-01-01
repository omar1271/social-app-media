import { Router } from "express";
import CommentService from "./comment.service";
import CommentRepository from "../../database/repositories/comment.repository";
import CommentModel from "../../database/models/comment.model";
import { authentication } from "../../middlewares/auth.middleware";
import validationMiddleware from "../../middlewares/validation.middleware";
import * as commentValidator from "./comment.validator";
import createUploader from "../../utils/multer/multer.util";

const commentRepo = new CommentRepository(CommentModel);
const commentService = new CommentService(commentRepo);

const commentRouter = Router({ mergeParams: true });
const upload = createUploader();

commentRouter.post(
  "/create-comment",
  authentication,
  upload.array("attachments", 10),
  validationMiddleware(commentValidator.createCommentSchema),
  commentService.createComment
);

commentRouter.post(
  "/:commentId/reply",
  authentication,
  upload.array("attachments", 10),
  validationMiddleware(commentValidator.replyCommentSchema),
  commentService.replyComment
);

export default commentRouter;
