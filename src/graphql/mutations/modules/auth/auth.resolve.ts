import UserModel from "../../../../database/models/user.model";
import AuthRepository from "../../../../database/repositories/auth.repository";
import { ILoginDTO, IRigsterDTO } from "../../../../modules/auth/auth.dto";

const authRepo = new AuthRepository(UserModel);

export const authMutationResolvers = {
  signup: async (_: any, { input }: { input: IRigsterDTO }) => {
    const { email, password, phone, ...rest } = input;
    const exists = await authRepo.findByEmail(email);
    if (exists) {
      throw new Error("Email already registered");
    }

    const newUser = await authRepo.register({
      ...input,
      password,
      ...(phone && { phone }),
    });

    const { generateToken } = await import("../../../../utils/token.util");
    const verifyEmailToken = await generateToken(
      { id: newUser._id },
      Number(process.env.JWT_CONFIRM_EMAIL_EXPIRATION)
    );

    const verifyEmailLink = `${process.env.BASE_URL}/api/auth/confirm-email?token=${verifyEmailToken}`;

    const sendEmail = (await import("../../../../utils/send-email.util"))
      .default;
    await sendEmail(
      newUser.email,
      "Please verify your email",
      `<p>Hi,</p><p>Thank you for registering. Please click the link below to verify your email:</p><a href="${verifyEmailLink}">Verify Email</a>`
    );
    return {
      status: "success",
      message:
        "User registered successfully. Please check your email to verify your account.",
      statusCode: 201,
      data: { verifyEmailLink },
    };
  },

  signin: async (parent: any, { input }: { input: ILoginDTO }) => {
    const { email, password } = input;
    const user = await authRepo.findOne({ email });

    if (!user || !user.password) {
      throw new Error("Invalid email or password");
    }

    const { compare } = await import("../../../../utils/security/hash.util");
    const isValid = await compare(password, user.password);
    if (!isValid) {
      throw new Error("Invalid email or password");
    }

    if (!user.confirmEmail) {
      throw new Error("Email not verified");
    }

    const { randomUUID } = await import("crypto");
    const { generateToken } = await import("../../../../utils/token.util");

    const accessToken = await generateToken(
      { id: user._id, jti: randomUUID() },
      Number(process.env.JWT_ACCESS_EXPIRATION)
    );

    const refreshToken = await generateToken(
      { id: user._id, jti: randomUUID() },
      Number(process.env.JWT_REFRESH_EXPIRATION)
    );

    const result = { accessToken, refreshToken };
    return {
      status: "success",
      message: "Logged in successfully",
      statusCode: 200,
      data: result,
    };
  },
};
