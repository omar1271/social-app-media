import { Router } from "express";
import UserModel from "../../database/models/user.model";
import FriendRequestModel from "../../database/models/friend-request.model";
import UserRepository from "../../database/repositories/user.repository";
import UserService from "./user.service";
import createUploader from "../../utils/multer/multer.util";
import { authentication } from "../../middlewares/auth.middleware";
import validationMiddleware from "../../middlewares/validation.middleware";
import * as userValidator from "./user.validator";
import PostModel from "../../database/models/post.model";
import CommentModel from "../../database/models/comment.model";

const userRepo = new UserRepository(UserModel);

const UserServices = new UserService(
  userRepo,
  FriendRequestModel,
  PostModel,
  CommentModel
);

const userRouter = Router();
const upload = createUploader();

userRouter.get("/profile", authentication, UserServices.getProfile);

userRouter.post(
  "/profile-picture",
  authentication,
  upload.single("profile-picture"),
  validationMiddleware(userValidator.uploadProfilePictureSchema),
  UserServices.uploadProfilePicture
);

userRouter.put(
  "/update-profile",
  authentication,
  validationMiddleware(userValidator.updateProfileSchema),
  UserServices.updateProfile
);

userRouter.put(
  "/update-password",
  authentication,
  validationMiddleware(userValidator.updatePasswordSchema),
  UserServices.updatePassword
);

userRouter.post(
  "/friend-request/send",
  authentication,
  validationMiddleware(userValidator.sendFriendRequestSchema),
  UserServices.sendFriendRequest
);

userRouter.patch(
  "/friend-request/:requestId/accept",
  authentication,
  validationMiddleware(userValidator.acceptFriendRequestSchema),
  UserServices.acceptFriendRequest
);

export default userRouter;
