import type { Request, Response, NextFunction } from "express";
import AuthRepository from "../../database/repositories/auth.repository";
import UserRepository from "../../database/repositories/user.repository";
import DatabaseRepository from "../../database/repositories/database.repository";
import * as authDto from "./auth.dto";
import AppError from "../../common/errors/app.error";
import { compare } from "../../utils/security/hash.util";
import { generateToken, verifyToken } from "../../utils/token.util";
import sendEmail from "../../utils/send-email.util";
import type { IRevokedToken } from "../../database/models/revoked-token.model";
import { randomUUID } from "crypto";
import type { JwtPayload } from "jsonwebtoken";
import sendSuccess from "../../common/responses/send-success";
import "dotenv/config";

class AuthController {
  constructor(
    private readonly AuthRepo: AuthRepository,
    private readonly UserRepo: UserRepository,
    private readonly RevokedTokenRepo: DatabaseRepository<IRevokedToken>
  ) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    const data: authDto.IRigsterDTO = req.body;
    const { email, password, phone } = data;

    const exists = await this.AuthRepo.findByEmail(email);
    if (exists) throw new AppError("Email already registered", 409);

    const newUser = await this.AuthRepo.register({
      ...data,
      password,
      ...(phone && { phone }),
    });

    const verifyEmailToken = await generateToken(
      { id: newUser._id },
      Number(process.env.JWT_CONFIRM_EMAIL_EXPIRATION)
    );

    const verifyEmailLink = `${process.env.BASE_URL}/api/auth/confirm-email?token=${verifyEmailToken}`;

    const subject = "Please verify your email";
    const htmlBody = `
  <p>Hi,</p>
  <p>Thank you for registering. Please click the link below to verify your email:</p>
  <a href="${verifyEmailLink}">Verify Email</a>
  <p>If you did not register, please ignore this email.</p>
`;
    await sendEmail(newUser.email, subject, htmlBody);

    return sendSuccess(
      res,
      { verifyEmailLink },
      201,
      "User registered successfully. Please verify your email."
    );
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    const { email, password }: authDto.ILoginDTO = req.body;

    const user = await this.AuthRepo.findOne({ email });

    if (!user || !user.password)
      throw new AppError("Invalid email or password", 401);

    const isValid = await compare(password, user.password);
    if (!isValid) throw new AppError("Invalid email or password", 401);

    if (!user.confirmEmail) throw new AppError("Email not verified", 403);

    const accessToken = await generateToken(
      { id: user._id, jti: randomUUID() },
      Number(process.env.JWT_ACCESS_EXPIRATION)
    );

    const refreshToken = await generateToken(
      { id: user._id, jti: randomUUID() },
      Number(process.env.JWT_REFRESH_EXPIRATION)
    );

    return sendSuccess(
      res,
      { accessToken, refreshToken },
      200,
      "Logged in successfully"
    );
  };

  verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.query.token as string;

    if (!token) throw new AppError("Verification token is required", 400);

    const decoded = verifyToken(token) as JwtPayload;
    const user = await this.UserRepo.findUser(decoded.id);

    if (!user) throw new AppError("User not found", 404);

    user.confirmEmail = new Date();
    await user.save();

    return sendSuccess(res, {}, 200, "Email verified successfully");
  };

  refreshAccessToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const { refreshToken } = req.body;

    if (!refreshToken) throw new AppError("Refresh token is required", 400);

    const decoded = verifyToken(refreshToken) as JwtPayload;
    const user = await this.UserRepo.findUser(decoded.id);

    if (!user) throw new AppError("User not found", 404);

    const newAccessToken = await generateToken(
      { id: user._id, jti: randomUUID() },
      Number(process.env.JWT_ACCESS_EXPIRATION)
    );

    return sendSuccess(
      res,
      { newAccessToken },
      200,
      "Access token refreshed successfully"
    );
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer "))
      throw new AppError("Unauthorized", 401);

    const token = authHeader.split(" ")[1] as any;
    const decoded = verifyToken(token) as any;

    await this.RevokedTokenRepo.create({
      jti: decoded.jti,
      userId: decoded.id,
      expiresAt: new Date(decoded.exp! * 1000),
    });

    return sendSuccess(res, {}, 200, "Logged out successfully");
  };
}

export default AuthController;
