import { authenticateGraphQL } from "../../../middlewares/auth.graphql.middleware";
import PostModel from "../../../../database/models/post.model";
import PostRepository from "../../../../database/repositories/post.repository";
import { IGetPostsDTO } from "../../../../modules/post/post.dto";

const postRepo = new PostRepository(PostModel);

export const postQueryResolvers = {
  getPosts: async (
    parent: any,
    { input }: { input: IGetPostsDTO },
    context: any
  ) => {
    const user = await authenticateGraphQL(context.req);
    const page = input?.page || 1;
    const limit = input?.limit || 10;
    const availability = input?.availability;

    const { posts, total } = await postRepo.getPostsWithAvailability(
      user._id,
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
    return {
      status: "success",
      message: "Posts retrieved successfully",
      statusCode: 200,
      data: result,
    };
  },
};
