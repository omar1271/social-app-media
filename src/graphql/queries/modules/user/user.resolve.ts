import { authenticateGraphQL } from "../../../middlewares/auth.graphql.middleware";
import UserModel from "../../../../database/models/user.model";
import UserRepository from "../../../../database/repositories/user.repository";

const userRepo = new UserRepository(UserModel);

export const userQueryResolvers = {
  profile: async (parent: any, { input }: any, context: any) => {
    const user = await authenticateGraphQL(context.req);
    const profile = await userRepo.findUser(user._id);
    if (!profile) {
      throw new Error("User not found");
    }
    return {
      status: "success",
      message: "Profile retrieved successfully",
      statusCode: 200,
      data: { profile },
    };
  },
};
