import { authMutationFields } from "./modules/auth/auth.fields";
import { authMutationResolvers } from "./modules/auth/auth.resolve";
import { userMutationFields } from "./modules/user/user.fields";
import { userMutationResolvers } from "./modules/user/user.resolve";

const authMutations = {
  signup: {
    ...authMutationFields.signup,
    resolve: authMutationResolvers.signup,
  },
  signin: {
    ...authMutationFields.signin,
    resolve: authMutationResolvers.signin,
  },
};

const userMutations = {
  updateProfile: {
    ...userMutationFields.updateProfile,
    resolve: userMutationResolvers.updateProfile,
  },
};

export { authMutations, userMutations };
