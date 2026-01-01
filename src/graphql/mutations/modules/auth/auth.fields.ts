import { GraphQLNonNull } from "graphql";
import {
  SignupInput,
  SignupResponse,
  SigninInput,
  SigninResponse,
} from "../../../types/types";

export const authMutationFields = {
  signup: {
    type: SignupResponse,
    args: {
      input: { type: new GraphQLNonNull(SignupInput) },
    },
  },
  signin: {
    type: SigninResponse,
    args: {
      input: { type: new GraphQLNonNull(SigninInput) },
    },
  },
};
