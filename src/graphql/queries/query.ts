import { userQueryFields } from "./modules/user/user.fields";
import { userQueryResolvers } from "./modules/user/user.resolve";
import { postQueryFields } from "./modules/post/post.fields";
import { postQueryResolvers } from "./modules/post/post.resolve";
import { chatQueryFields } from "./modules/chat/chat.fields";
import { chatQueryResolvers } from "./modules/chat/chat.resolve";

const userQueries = {
  profile: {
    ...userQueryFields.profile,
    resolve: userQueryResolvers.profile,
  },
};

const postQueries = {
  getPosts: {
    ...postQueryFields.getPosts,
    resolve: postQueryResolvers.getPosts,
  },
};

const chatQueries = {
  getUserChat: {
    ...chatQueryFields.getUserChat,
    resolve: chatQueryResolvers.getUserChat,
  },
  getGroupChat: {
    ...chatQueryFields.getGroupChat,
    resolve: chatQueryResolvers.getGroupChat,
  },
};

export { userQueries, postQueries, chatQueries };
