import type { Request, Response, NextFunction } from "express";
import UserRepository from "../../database/repositories/user.repository";
import { compare } from "../../utils/security/hash.util";
import { uploadToS3, deleteFromS3 } from "../../utils/multer/s3.util";
import AppError from "../../common/errors/app.error";
import sendSuccess from "../../common/responses/send-success";
import type { Model, Types } from "mongoose";
import type { IFriendRequest } from "../../database/models/friend-request.model";
import { IComment } from "../../database/models/comment.model";
import { IPost } from "../../database/models/post.model";
import { ChatModel } from "../../database/models/chat.model";

class UserService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly friendRequestModel: Model<IFriendRequest>,
    private readonly postModel: Model<IPost>,
    private readonly commentModel: Model<IComment>
  ) {}

  getProfile = async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    const user = await this.userRepo.findUserWithFriends(userId);
    if (!user) throw new AppError("User not found", 404);

    const posts = await this.postModel
      .find({ createdBy: userId, frozenAt: null })
      .populate("createdBy")
      .populate("tags");

    const comments = await this.commentModel
      .find({ createdBy: userId, frozenAt: null })
      .populate("createdBy")
      .populate("postId")
      .populate("tags");

    const groups = await ChatModel.find({
      participants: userId,
      group: { $exists: true },
    } as any);

    const sentRequests = await this.friendRequestModel
      .find({ createdBy: userId })
      .populate("sendTo");

    const receivedRequests = await this.friendRequestModel
      .find({ sendTo: userId })
      .populate("createdBy");

    return sendSuccess(
      res,
      {
        profile: {
          user,
          friends: user.friends || [],
          posts,
          comments,
          groups,
          friendRequests: {
            sent: sentRequests,
            received: receivedRequests,
          },
        },
      },
      200,
      "Profile retrieved successfully"
    );
  };

  updateProfile = async (req: Request, res: Response, next: NextFunction) => {
    const updatedUser = await this.userRepo.updateUser(req.user?.id!, req.body);

    if (!updatedUser) throw new AppError("User not found", 404);

    return sendSuccess(res, { user: updatedUser }, 200, "Profile updated");
  };

  updatePassword = async (req: Request, res: Response, next: NextFunction) => {
    const { oldPassword, password } = req.body;

    const user = await this.userRepo.findUser(req.user?.id!);
    if (!user) throw new AppError("User not found", 404);

    const isValid = await compare(oldPassword, user.password);
    if (!isValid) throw new AppError("Old password is not correct", 401);

    user.password = password;
    await user.save();

    return sendSuccess(res, {}, 200, "Password updated successfully");
  };

  uploadProfilePicture = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.file) throw new AppError("No file uploaded", 400);

    const user = await this.userRepo.findUser(req.user?.id!);
    if (!user) throw new AppError("User not found", 404);

    if (user.profilePicture) {
      const oldKey = user.profilePicture.split("/").slice(-2).join("/");
      await deleteFromS3(oldKey);
    }

    const key = `profile/${Date.now()}-${req.file.originalname}`;
    const s3Url = await uploadToS3(req.file.buffer, key, req.file.mimetype);

    user.profilePicture = s3Url;
    await user.save();

    return sendSuccess(
      res,
      { profilePicture: s3Url },
      200,
      "Profile picture updated successfully"
    );
  };

  sendFriendRequest = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const receiverObjectId = req.body.receiverId as unknown as Types.ObjectId;
    const userId = req.user?.id!;

    const receiver = await this.userRepo.findById(receiverObjectId);
    if (!receiver) throw new AppError("User not found", 404);

    if (userId.toString() === receiverObjectId.toString())
      throw new AppError("You cannot send friend request to yourself", 400);

    const isAlreadyFriend = await this.userRepo.checkIfFriends(
      userId,
      receiverObjectId
    );
    if (isAlreadyFriend) throw new AppError("You are already friends", 409);

    const existingRequest = await this.friendRequestModel.findOne({
      createdBy: userId,
      sendTo: receiverObjectId,
      status: "PENDING",
    });

    if (existingRequest)
      throw new AppError("Friend request already sent to this user", 409);

    const reverseRequest = await this.friendRequestModel.findOne({
      createdBy: receiverObjectId,
      sendTo: userId,
      status: "PENDING",
    });

    if (reverseRequest)
      throw new AppError(
        "This user has already sent you a friend request. Please accept it instead",
        409
      );

    const request = await this.friendRequestModel.create({
      createdBy: userId,
      sendTo: receiverObjectId,
      status: "PENDING",
    });

    return sendSuccess(
      res,
      { request },
      201,
      "Friend request sent successfully"
    );
  };

  acceptFriendRequest = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const userId = req.user?.id!;
    const requestId = req.params.requestId as unknown as Types.ObjectId;

    const friendRequest = await this.friendRequestModel.findById(requestId);
    if (!friendRequest) throw new AppError("Friend request not found", 404);

    if (friendRequest.sendTo.toString() !== userId.toString())
      throw new AppError("You are not authorized to accept this request", 403);

    if (friendRequest.status !== "PENDING")
      throw new AppError(
        `Friend request already ${friendRequest.status.toLowerCase()}`,
        400
      );

    friendRequest.status = "ACCEPTED";
    friendRequest.acceptedAt = new Date();
    await friendRequest.save();

    await this.userRepo.addFriend(userId, friendRequest.createdBy);
    await this.userRepo.addFriend(friendRequest.createdBy, userId);

    return sendSuccess(
      res,
      {
        request: friendRequest,
        message: "Friend request accepted successfully",
      },
      200,
      "Friend request accepted successfully"
    );
  };
}

export default UserService;
