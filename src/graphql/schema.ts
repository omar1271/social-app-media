import { GraphQLSchema, GraphQLObjectType } from "graphql";
import { authMutations, userMutations } from "./mutations/mutation";
import { userQueries, postQueries, chatQueries } from "./queries/query";

const RootQuery = new GraphQLObjectType({
  name: "Query",
  fields: {
    ...userQueries,
    ...postQueries,
    ...chatQueries,
  },
});

const RootMutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    ...authMutations,
    ...userMutations,
  },
});

export const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: RootMutation,
});
