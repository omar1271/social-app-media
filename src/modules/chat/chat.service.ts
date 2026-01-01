import type { Request, Response, NextFunction } from "express";
import ChatRepository from "../../database/repositories/chat.repository";
import UserRepository from "../../database/repositories/user.repository";
import UserModel from "../../database/models/user.model";
import AppError from "../../common/errors/app.error";
import sendSuccess from "../../common/responses/send-success";
import { uploadToS3 } from "../../utils/multer/s3.util";
import { randomUUID } from "crypto";
import type { Types } from "mongoose";

class ChatService {
  private chatRepo: ChatRepository;
  private userRepo: UserRepository;

  constructor() {
    this.chatRepo = new ChatRepository();
    this.userRepo = new UserRepository(UserModel);
  }

  getUserChat = async (req: Request, res: Response, next: NextFunction) => {
    const currentUserId = req.user?.id!;
    const { userId } = req.params;

    const otherUserObjectId = userId as unknown as Types.ObjectId;

    const otherUser = await this.userRepo.findUser(otherUserObjectId);
    if (!otherUser) throw new AppError("User not found", 404);

    const chat = await this.chatRepo.findChatBetweenUsers(
      currentUserId,
      otherUserObjectId
    );

    return sendSuccess(
      res,
      { chat },
      200,
      chat ? "Chat retrieved successfully" : "No chat found"
    );
  };

  getGroupChat = async (req: Request, res: Response, next: NextFunction) => {
    const { groupId } = req.params;
    const groupObjectId = groupId as unknown as Types.ObjectId;

    const chat = await this.chatRepo.findGroupById(groupObjectId);
    if (!chat) throw new AppError("Group not found", 404);

    return sendSuccess(res, { chat }, 200, "Group chat retrieved successfully");
  };

  createGroup = async (req: Request, res: Response, next: NextFunction) => {
    const creatorId = req.user?.id!;
    const file = req.file;

    const participantIds = req.body.participants.map(
      (id: string) => id as unknown as Types.ObjectId
    );

    for (const participantId of participantIds) {
      const user = await this.userRepo.findById(participantId);
      if (!user) throw new AppError(`User not found: ${participantId}`, 404);
    }

    if (
      !participantIds.some(
        (id: Types.ObjectId) => id.toString() === creatorId.toString()
      )
    ) {
      participantIds.push(creatorId);
    }

    let groupImageUrl: string | undefined;
    if (file) {
      const key = `groups/${Date.now()}-${file.originalname}`;
      groupImageUrl = await uploadToS3(file.buffer, key, file.mimetype);
    }

    const roomId = randomUUID();

    const group = await this.chatRepo.createChat({
      participants: participantIds,
      messages: [],
      group: req.body.group,
      group_image: groupImageUrl,
      roomId,
      createdBy: creatorId,
    });

    return sendSuccess(res, { group }, 201, "Group created successfully");
  };

  // Real-time socket methods
  async sendMessage(
    senderId: Types.ObjectId,
    receiverId: string,
    content: string
  ) {
    const receiverObjectId = receiverId as unknown as Types.ObjectId;

    const receiver = await this.userRepo.findById(receiverObjectId);
    if (!receiver) throw new AppError("Receiver not found", 404);

    let chat = await this.chatRepo.findChatBetweenUsers(
      senderId,
      receiverObjectId
    );

    if (!chat) {
      chat = await this.chatRepo.createChat({
        participants: [senderId, receiverObjectId],
        messages: [],
        createdBy: senderId,
      });
    }

    const message = {
      content,
      createdBy: senderId,
    };

    const updatedChat = await this.chatRepo.addMessageToChat(chat._id, message);
    return updatedChat;
  }

  async sendGroupMessage(
    senderId: Types.ObjectId,
    groupId: string,
    content: string
  ) {
    const groupObjectId = groupId as unknown as Types.ObjectId;

    const group = await this.chatRepo.findGroupById(groupObjectId);
    if (!group) throw new AppError("Group not found", 404);

    const isParticipant = group.participants.some(
      (p: any) => p._id.toString() === senderId.toString()
    );
    if (!isParticipant)
      throw new AppError(
        "You are not authorized to send messages in this group",
        403
      );

    const message = {
      content,
      createdBy: senderId,
    };

    const updatedChat = await this.chatRepo.addMessageToChat(
      group._id,
      message
    );
    return updatedChat;
  }

  // Helper method for socket usage
  async findGroupById(groupId: string) {
    const groupObjectId = groupId as unknown as Types.ObjectId;
    const chat = await this.chatRepo.findGroupById(groupObjectId);
    return chat;
  }
}

export default ChatService;
