import { Router } from "express";
import UserModel from "../../database/models/user.model";
import RevokedTokenModel from "../../database/models/revoked-token.model";
import AuthRepository from "../../database/repositories/auth.repository";
import UserRepository from "../../database/repositories/user.repository";
import DatabaseRepository from "../../database/repositories/database.repository";
import AuthService from "./auth.service";
import * as authvalidator from "./auth.validator";
import validationMiddleware from "../../middlewares/validation.middleware";
import { authentication } from "../../middlewares/auth.middleware";

const authRepo = new AuthRepository(UserModel);
const userRepo = new UserRepository(UserModel);
const revokedTokenRepo = new DatabaseRepository(RevokedTokenModel);

const AuthServices = new AuthService(authRepo, userRepo, revokedTokenRepo);

const authRouter = Router();

authRouter.post(
  "/signup",
  validationMiddleware(authvalidator.registerSchema),
  AuthServices.register
);

authRouter.post(
  "/signin",
  validationMiddleware(authvalidator.loginSchema),
  AuthServices.login
);

authRouter.get(
  "/confirm-email",
  validationMiddleware(authvalidator.confirmEmailSchema),
  AuthServices.verifyEmail
);

authRouter.post(
  "/refresh-token",
  validationMiddleware(authvalidator.refreshAccessTokenSchema),
  AuthServices.refreshAccessToken
);

authRouter.post("/signout", authentication, AuthServices.logout);

export default authRouter;
