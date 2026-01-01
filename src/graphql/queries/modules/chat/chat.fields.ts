import { GraphQLNonNull, GraphQLString } from "graphql";
import {
  GetUserChatResponse,
  GetGroupChatResponse,
} from "../../../types/types";

export const chatQueryFields = {
  getUserChat: {
    type: GetUserChatResponse,
    args: {
      userId: { type: new GraphQLNonNull(GraphQLString) },
    },
  },
  getGroupChat: {
    type: GetGroupChatResponse,
    args: {
      groupId: { type: new GraphQLNonNull(GraphQLString) },
    },
  },
};
