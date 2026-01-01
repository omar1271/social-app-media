import {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLInputObjectType,
  GraphQLEnumType,
  GraphQLList,
} from "graphql";

// ============= Enums =============
export const GenderEnum = new GraphQLEnumType({
  name: "Gender",
  values: {
    MALE: { value: "male" },
    FEMALE: { value: "female" },
  },
});

export const RoleEnum = new GraphQLEnumType({
  name: "Role",
  values: {
    USER: { value: "user" },
    ADMIN: { value: "admin" },
  },
});

const AvailabilityEnum = new GraphQLEnumType({
  name: "Availability",
  values: {
    PUBLIC: { value: "PUBLIC" },
    FRIENDS: { value: "FRIENDS" },
    ONLYME: { value: "ONLYME" },
  },
});

// ============= User Type =============
export const UserType: GraphQLObjectType = new GraphQLObjectType({
  name: "User",
  fields: () => ({
    _id: { type: new GraphQLNonNull(GraphQLString) },
    firstName: { type: new GraphQLNonNull(GraphQLString) },
    lastName: { type: new GraphQLNonNull(GraphQLString) },
    fullName: { type: GraphQLString },
    gender: { type: new GraphQLNonNull(GenderEnum) },
    email: { type: new GraphQLNonNull(GraphQLString) },
    role: { type: new GraphQLNonNull(RoleEnum) },
    phone: { type: GraphQLString },
    address: { type: GraphQLString },
    profilePicture: { type: GraphQLString },
    friends: { type: new GraphQLList(UserType) },
  }),
});

// ============= Auth Input Types =============
export const SignupInput = new GraphQLInputObjectType({
  name: "SignupInput",
  fields: {
    firstName: { type: new GraphQLNonNull(GraphQLString) },
    lastName: { type: new GraphQLNonNull(GraphQLString) },
    gender: { type: new GraphQLNonNull(GenderEnum) },
    birthDate: { type: new GraphQLNonNull(GraphQLString) },
    email: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) },
    confirmPassword: { type: new GraphQLNonNull(GraphQLString) },
    phone: { type: GraphQLString },
    address: { type: GraphQLString },
    role: { type: new GraphQLNonNull(RoleEnum) },
  },
});

export const SigninInput = new GraphQLInputObjectType({
  name: "SigninInput",
  fields: {
    email: { type: new GraphQLNonNull(GraphQLString) },
    password: { type: new GraphQLNonNull(GraphQLString) },
  },
});

// ============= Auth Response Types =============
const SignupData = new GraphQLObjectType({
  name: "SignupData",
  fields: {
    verifyEmailLink: { type: new GraphQLNonNull(GraphQLString) },
  },
});

export const SignupResponse = new GraphQLObjectType({
  name: "SignupResponse",
  fields: {
    status: { type: new GraphQLNonNull(GraphQLString) },
    message: { type: new GraphQLNonNull(GraphQLString) },
    statusCode: { type: new GraphQLNonNull(GraphQLInt) },
    data: { type: new GraphQLNonNull(SignupData) },
  },
});

const SigninData = new GraphQLObjectType({
  name: "SigninData",
  fields: {
    accessToken: { type: new GraphQLNonNull(GraphQLString) },
    refreshToken: { type: new GraphQLNonNull(GraphQLString) },
  },
});

export const SigninResponse = new GraphQLObjectType({
  name: "SigninResponse",
  fields: {
    status: { type: new GraphQLNonNull(GraphQLString) },
    message: { type: new GraphQLNonNull(GraphQLString) },
    statusCode: { type: new GraphQLNonNull(GraphQLInt) },
    data: { type: new GraphQLNonNull(SigninData) },
  },
});

// ============= User Profile Types =============
const PostType = new GraphQLObjectType({
  name: "Post",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: GraphQLString },
    createdBy: { type: UserType },
  },
});

const CommentType = new GraphQLObjectType({
  name: "Comment",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: GraphQLString },
    createdBy: { type: UserType },
  },
});

const GroupType = new GraphQLObjectType({
  name: "Group",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLString) },
    group: { type: GraphQLString },
    roomId: { type: GraphQLString },
  },
});

const FriendRequestType = new GraphQLObjectType({
  name: "FriendRequest",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLString) },
    status: { type: GraphQLString },
    createdBy: { type: UserType },
    sendTo: { type: UserType },
  },
});

const FriendRequestsData = new GraphQLObjectType({
  name: "FriendRequestsData",
  fields: {
    sent: { type: new GraphQLList(FriendRequestType) },
    received: { type: new GraphQLList(FriendRequestType) },
  },
});

const ProfileData = new GraphQLObjectType({
  name: "ProfileData",
  fields: {
    user: { type: new GraphQLNonNull(UserType) },
    friends: { type: new GraphQLList(UserType) },
    posts: { type: new GraphQLList(PostType) },
    comments: { type: new GraphQLList(CommentType) },
    groups: { type: new GraphQLList(GroupType) },
    friendRequests: { type: new GraphQLNonNull(FriendRequestsData) },
  },
});

const ProfileResponseData = new GraphQLObjectType({
  name: "ProfileResponseData",
  fields: {
    profile: { type: new GraphQLNonNull(ProfileData) },
  },
});

export const ProfileResponse = new GraphQLObjectType({
  name: "ProfileResponse",
  fields: {
    status: { type: new GraphQLNonNull(GraphQLString) },
    message: { type: new GraphQLNonNull(GraphQLString) },
    statusCode: { type: new GraphQLNonNull(GraphQLInt) },
    data: { type: new GraphQLNonNull(ProfileResponseData) },
  },
});

// ============= Update Profile Types =============
export const UpdateProfileInput = new GraphQLInputObjectType({
  name: "UpdateProfileInput",
  fields: {
    firstName: { type: GraphQLString },
    lastName: { type: GraphQLString },
    gender: { type: GenderEnum },
    birthDate: { type: GraphQLString },
    phone: { type: GraphQLString },
    address: { type: GraphQLString },
  },
});

const UpdateProfileData = new GraphQLObjectType({
  name: "UpdateProfileData",
  fields: {
    user: { type: new GraphQLNonNull(UserType) },
  },
});

export const UpdateProfileResponse = new GraphQLObjectType({
  name: "UpdateProfileResponse",
  fields: {
    status: { type: new GraphQLNonNull(GraphQLString) },
    message: { type: new GraphQLNonNull(GraphQLString) },
    statusCode: { type: new GraphQLNonNull(GraphQLInt) },
    data: { type: new GraphQLNonNull(UpdateProfileData) },
  },
});

// ============= Chat Types =============
const MessageType = new GraphQLObjectType({
  name: "Message",
  fields: {
    content: { type: new GraphQLNonNull(GraphQLString) },
    createdBy: { type: UserType },
    createdAt: { type: GraphQLString },
  },
});

const ChatType = new GraphQLObjectType({
  name: "Chat",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLString) },
    participants: { type: new GraphQLList(UserType) },
    messages: { type: new GraphQLList(MessageType) },
    group: { type: GraphQLString },
    group_image: { type: GraphQLString },
    roomId: { type: GraphQLString },
    createdBy: { type: UserType },
  },
});

const GetUserChatData = new GraphQLObjectType({
  name: "GetUserChatData",
  fields: {
    chat: { type: ChatType },
  },
});

export const GetUserChatResponse = new GraphQLObjectType({
  name: "GetUserChatResponse",
  fields: {
    status: { type: new GraphQLNonNull(GraphQLString) },
    message: { type: new GraphQLNonNull(GraphQLString) },
    statusCode: { type: new GraphQLNonNull(GraphQLInt) },
    data: { type: new GraphQLNonNull(GetUserChatData) },
  },
});

const GetGroupChatData = new GraphQLObjectType({
  name: "GetGroupChatData",
  fields: {
    chat: { type: new GraphQLNonNull(ChatType) },
  },
});

export const GetGroupChatResponse = new GraphQLObjectType({
  name: "GetGroupChatResponse",
  fields: {
    status: { type: new GraphQLNonNull(GraphQLString) },
    message: { type: new GraphQLNonNull(GraphQLString) },
    statusCode: { type: new GraphQLNonNull(GraphQLInt) },
    data: { type: new GraphQLNonNull(GetGroupChatData) },
  },
});

// ============= Post Types =============
const FullPostType = new GraphQLObjectType({
  name: "FullPost",
  fields: {
    _id: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: GraphQLString },
    attachments: { type: new GraphQLList(GraphQLString) },
    availability: { type: AvailabilityEnum },
    likes: { type: new GraphQLList(UserType) },
    tags: { type: new GraphQLList(UserType) },
    createdBy: { type: UserType },
    createdAt: { type: GraphQLString },
  },
});

export const GetPostsInput = new GraphQLInputObjectType({
  name: "GetPostsInput",
  fields: {
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    availability: { type: AvailabilityEnum },
  },
});

const GetPostsData = new GraphQLObjectType({
  name: "GetPostsData",
  fields: {
    posts: { type: new GraphQLList(FullPostType) },
    total: { type: new GraphQLNonNull(GraphQLInt) },
    page: { type: new GraphQLNonNull(GraphQLInt) },
    limit: { type: new GraphQLNonNull(GraphQLInt) },
    totalPages: { type: new GraphQLNonNull(GraphQLInt) },
  },
});

export const GetPostsResponse = new GraphQLObjectType({
  name: "GetPostsResponse",
  fields: {
    status: { type: new GraphQLNonNull(GraphQLString) },
    message: { type: new GraphQLNonNull(GraphQLString) },
    statusCode: { type: new GraphQLNonNull(GraphQLInt) },
    data: { type: new GraphQLNonNull(GetPostsData) },
  },
});
