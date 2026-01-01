import { Socket } from "socket.io";
import { verifyToken } from "../utils/token.util";
import type { JwtPayload } from "jsonwebtoken";
import UserRepository from "../database/repositories/user.repository";
import UserModel from "../database/models/user.model";
import type { IAuthSocket } from "../modules/gateway/gateway.interface";
import appError from "../common/errors/app.error";

const userRepo = new UserRepository(UserModel);

export const socketAuthMiddleware = async (
  socket: Socket,
  next: (err?: Error) => void
) => {
  const authHeader = socket.handshake.auth?.authorization;

  if (
    !authHeader ||
    (!authHeader.startsWith("Bearer ") && !authHeader.startsWith("USER "))
  )
    return next(new appError("Invalid authentication credentials"));

  const token = authHeader.split(" ")[1];

  if (!token) return next(new appError("Invalid authentication credentials"));

  const decoded = verifyToken(token) as JwtPayload;
  const user = await userRepo.findUser(decoded.id);

  if (!user) return next(new appError("Invalid authentication credentials"));

  (socket as IAuthSocket).credentials = {
    user: {
      _id: user._id.toString(),
      username: user.firstName + " " + user.lastName,
      email: user.email,
      profilePicture: user.profilePicture,
    },
    token,
    tokenType: "ACCESS",
  };

  next();
};
