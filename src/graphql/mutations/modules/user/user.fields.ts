import { GraphQLNonNull } from "graphql";
import {
  UpdateProfileInput,
  UpdateProfileResponse,
} from "../../../types/types";

export const userMutationFields = {
  updateProfile: {
    type: UpdateProfileResponse,
    args: {
      input: { type: new GraphQLNonNull(UpdateProfileInput) },
    },
  },
};
