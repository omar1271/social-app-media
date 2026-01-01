import { authenticateGraphQL } from "../../../middlewares/auth.graphql.middleware";
import UserModel from "../../../../database/models/user.model";
import UserRepository from "../../../../database/repositories/user.repository";
import { IUpdateProfileDTO } from "../../../../modules/user/user.dto";

const userRepo = new UserRepository(UserModel);

export const userMutationResolvers = {
  updateProfile: async (
    parent: any,
    { input }: { input: IUpdateProfileDTO },
    context: any
  ) => {
    const user = await authenticateGraphQL(context.req);
    const updatedUser = await userRepo.updateUser(user._id, input);
    if (!updatedUser) {
      throw new Error("User not found");
    }
    return {
      status: "success",
      message: "Profile updated successfully",
      statusCode: 200,
      data: { user: updatedUser },
    };
  },
};
