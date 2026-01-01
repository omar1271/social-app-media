import { GetPostsInput, GetPostsResponse } from "../../../types/types";

export const postQueryFields = {
  getPosts: {
    type: GetPostsResponse,
    args: {
      input: { type: GetPostsInput },
    },
  },
};
