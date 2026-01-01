import { authenticateGraphQL } from "../../../middlewares/auth.graphql.middleware";
import ChatService from "../../../../modules/chat/chat.service";
import { Types } from "mongoose";

const chatService = new ChatService();

export const chatQueryResolvers = {
  getUserChat: async (parent: any, { userId }: any, context: any) => {
    const user = await authenticateGraphQL(context.req);
    const userObjectId = userId as unknown as Types.ObjectId;
    const otherUser = await chatService["userRepo"].findUser(userObjectId);
    if (!otherUser) throw new Error("User not found");

    const chat = await chatService["chatRepo"].findChatBetweenUsers(
      user._id,
      userObjectId
    );
    return {
      status: "success",
      message: chat ? "Chat retrieved successfully" : "No chat found",
      statusCode: 200,
      data: { chat },
    };
  },

  getGroupChat: async (parent: any, { groupId }: any, context: any) => {
    const user = await authenticateGraphQL(context.req);
    const groupObjectId = groupId as unknown as Types.ObjectId;
    const chat = await chatService["chatRepo"].findGroupById(groupObjectId);
    if (!chat) {
      throw new Error("Group not found");
    }
    return {
      status: "success",
      message: "Group chat retrieved successfully",
      statusCode: 200,
      data: { chat },
    };
  },
};
