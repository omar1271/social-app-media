import { Router } from "express";
import ChatService from "./chat.service";
import { authentication } from "../../middlewares/auth.middleware";
import validationMiddleware from "../../middlewares/validation.middleware";
import * as chatValidator from "./chat.validator";
import createUploader from "../../utils/multer/multer.util";

const chatService = new ChatService();
const chatRouter = Router();
const upload = createUploader();

chatRouter.get(
  "/user/:userId/chat",
  authentication,
  validationMiddleware(chatValidator.getUserChatSchema),
  chatService.getUserChat
);

chatRouter.get(
  "/group/:groupId",
  authentication,
  validationMiddleware(chatValidator.getGroupChatSchema),
  chatService.getGroupChat
);

chatRouter.post(
  "/group/create-group",
  authentication,
  upload.single("group_image"),
  validationMiddleware(chatValidator.createGroupSchema),
  chatService.createGroup
);

export default chatRouter;
